---
id: inference-optimization
title: 推理优化：KV 缓存、量化与批处理
code: IO
subtitle: KV 缓存、量化、连续批处理与投机采样。汇总核心公式、调度器常数以及拖累延迟的常见误区。
hue: 200
sources: phases/07-transformers-deep-dive/12-kv-cache-flash-attention, phases/10-llms-from-scratch/11-quantization, phases/10-llms-from-scratch/12-inference-optimization, phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding, phases/17-infrastructure-and-production/08-inference-metrics-goodput, phases/17-infrastructure-and-production/09-production-quantization
source_hash: 24eabbf93445b948
---

## 推理流水线
type: architecture
from: phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py

```arch
node | req | 1,1 | 请求 | 排队与到达 | client
node | pc | 1,2 | PrefixCache | 共享前缀树 | store
node | admit | 2,1 | 准入控制 | 空闲 KV 块 | process
node | kv | 2,2 | KVCache | 每 Token K 与 V | store
node | pre | 3,1 | 预填充 | 分块提示词 | gpu
node | dec | 3,2 | 解码 | 每步生成 1 Token | gpu
edge | req | admit | 到达
edge | pc | pre | 复用前缀
edge | admit | pre | 有空闲块
edge | pre | dec | 提示词完成
edge | dec | kv | 追加
edge | kv | dec | 读取
```

## 单步解码流程
type: flow
from: phases/10-llms-from-scratch/12-inference-optimization/code/main.py

1. **写入**: `kv_cache.update` 为每一层存入新生成的 K 与 V。
2. **读取**: 缓存返回截至当前序列长度的所有 K、V 切片。
3. **注意力计算**: `scaled_dot_product_attention` 在已缓存前缀上计算。
4. **步进**: 单 Token 解码时，调用 `kv_cache.advance(1)` 推进长度指针。

## 在线 Softmax 核心更新
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py

```python
new_m = max(m, *scores)                      # 维护滑动最大值
if m == float("-inf"):
    exp_old = 0.0
else:
    exp_old = math.exp(m - new_m)            # 按新最大值重缩放旧累加和
exp_new = [math.exp(sc - new_m) for sc in scores]
s = s * exp_old + sum(exp_new)               # 更新在线分母累加和
```

## 常用任务速查
type: task-table
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py, phases/10-llms-from-scratch/12-inference-optimization/code/main.py

| 任务 | 代码 |
|---|---|
| 计算 KV 缓存字节数 | `kv_cache_bytes(N, n_layers, n_heads_kv, d_head, dtype=2)` |
| 分块计算注意力输出 | `tiled_softmax_dot(q, Ks, Vs, tile=4)` |
| 模拟连续批处理调度 | `simulate_continuous_batching(requests, batch_size)` |
| 缓存共享提示词前缀 | `PrefixCache(max_entries=1000)` |
| 执行投机采样解码 | `speculative_decode(draft_model, target_model, context, num_speculative=5)` |
| 检查显存容量预算 | `memory_budget(config, gpu_memory_gb)` |

## 默认值
type: defaults
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py, phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `kv_cache_bytes` 的 `dtype` | 2 | 每个数值字节数（fp16 或 bf16） |
| `tiled_softmax_dot` 的 `tile` | 4 | 每个分块包含的 Key 数量 |
| `PrefixCache` 的 `max_entries` | 1000 | 前缀树节点数量上限 |
| `num_speculative` | 5 | 每轮草稿模型推测的 Token 数 |
| `DraftModel` 的 `acceptance_rate` | 0.8 | 模拟时的平均接收率 |
| `CHUNK_SIZE` | 512 | 分块预填充每片的 Token 数 |
| `KV_BLOCK_SIZE` | 16 | 每个 KV 物理块容纳的 Token 数 |
| `KV_BLOCKS_AVAILABLE` | 1800 | 教学模拟器的 KV 块总预算 |

## 核心公式
type: concepts
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py, phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/10-llms-from-scratch/11-quantization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py

- **KV 缓存字节数**: `2 * N * n_layers * n_heads_kv * d_head * dtype`。
- **单 Token KV 开销**: 2 个张量乘以层数、KV 头数、头维度与元素字节数。
- **在线最大值 Softmax**: 输出与全量 Softmax 数学等价，但显存只驻留一个分块。
- **KV 块数估算**: 总 Token 数除以块大小后向上取整。
- **量化缩放因子**: 绝对最大值除以整数表示范围的最大值。

## 故障排查
type: troubleshooting
from: phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 前缀缓存查询命中为 0 | 开头几个 Token 不一致导致匹配中断 | 保证共享前缀从首个 Token 起完全一致 |
| 前缀树停止插入新条目 | 已达到 `max_entries` 上限 | 调高 `max_entries` 容量 |
| 批次中部分槽位长期空转 | 静态批处理必须等最长输出结束 | 切换为连续批处理（continuous batching） |
| 长提示词阻塞其他请求解码 | 预填充未开启分块 | 启用分块预填充以按 `CHUNK_SIZE` 切分 |
| 开启投机采样反而更慢 | 草稿模型接收率过低 | 启用前先实测目标分布上的接收率 |
| 模型无法装入显存 | 权重体积超出可用 GPU 显存 | 应用量化压缩或增加并行 GPU |

## 术语表
type: glossary
from: phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py

- **KV 缓存**: 缓存历史 Token 的 Key 与 Value 向量，避免每步重复计算。
- **预填充（Prefill）**: 在生成第一个输出 Token 前并行处理完整输入提示词。
- **解码（Decode）**: 逐自回归步每次生成一个新输出 Token。
- **TTFT**: 首字延迟（Time to first token），在预填充阶段结束时确定。
- **ITL**: 词元间延迟（Inter-token latency），相邻输出 Token 之间的间隔时间。

## 常见问题
type: qa
from: phases/10-llms-from-scratch/12-inference-optimization/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py, phases/17-infrastructure-and-production/08-inference-metrics-goodput/code/main.py

- **为什么要缓存 K 和 V？** 每次解码只需直接读取历史 K、V，无需重算整个前缀。
- **为什么静态批处理很浪费？** 同一批里较短的请求必须空等最长输出彻底结束。
- **为什么要做分块预填充？** 避免一条超长提示词的预填充把其他请求的解码卡死。
- **为什么不同压测工具测出的 TPOT 不一致？** 有的工具把 TTFT 算进了均值，而另一类工具将其剔除。

## 实用技巧
type: tips
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput/code/main.py, phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py, phases/10-llms-from-scratch/12-inference-optimization/code/main.py

- 关注 P99 尾延迟而非平均值，逐条校验请求是否同时满足三项 SLO 上限。
- 由调度器常数直接推导分块大小与所需 KV 块数量。
- 确保跨请求的共享系统提示词前缀逐字节完全一致。
- 调大最大批大小前，先对照显存预算核验 KV 缓存峰值占用。
