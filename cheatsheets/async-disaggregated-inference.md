---
id: async-disaggregated-inference
title: 异步、Hogwild 与分离式推理
code: AD
subtitle: 共享、拆分、路由与卸载 KV 缓存；涵盖公式推导、拐点数值及各方案失效边界。
hue: 170
sources: phases/10-llms-from-scratch/22-async-hogwild-inference, phases/17-infrastructure-and-production/11-multi-region-kv-locality, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache
source_hash: d710e4cb426d0612
---

## 核心理念
type: concepts
from: phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md

- **预填充（Prefill）**: 对完整提示词做一次前向计算，属于计算密集型。
- **解码（Decode）**: 逐个生成 Token，每次需读取全部权重，属于显存带宽受限型。
- **Hogwild!**: 同一个 LLM 的 N 个副本同时向同一份共享 KV 缓存写入。
- **涌现协同**: 推理模型无需专门微调即可自发分工协作。
- **RoPE 旋转位置编码**: 位置编码表现为相对旋转，因此共享缓存条目始终有效。
- **分离式架构（Disaggregation）**: 拆分为预填充池与解码池，KV 状态在池间迁移。
- **缓存感知路由**: 将请求精准路由到持有该前缀缓存的副本实例。
- **KV 卸载**: 将 KV 缓存从 GPU 显存卸载至 CPU 内存乃至磁盘。

## 四种优化方案横向对比
type: comparison
span: 2
from: phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md

| 对比维度 | Hogwild! | 分离式推理 | 缓存感知路由 | LMCache |
|---|---|---|---|---|
| 核心机制 | N 个工作器共用一份 KV 缓存 | 预填充与解码部署在独立资源池 | 按前缀哈希匹配执行路由 | 跨引擎将 KV 存入 CPU 内存 + 磁盘 |
| 胜出场景 | 长程推理且并行度 p 较高 | 提示 >512 tokens 且输出 >200 tokens | 多副本间存在高频重复前缀 | KV 容量超出 HBM 显存上限 |
| 失效场景 | 短平快交互式对话 | 小规模集群（< 4 张 GPU） | 跨区域 RTT 大于省下的预填充耗时 | 短上下文（<1K tokens） |
| 实测数值 | p=0.7、N=4 时加速 1.8x | GB200 NVL72 跑 DeepSeek-R1 约 6x | 命中约 80 ms vs 未命中约 800 ms | 低负载下仅约 3-5% 开销 |
| 当前状态 | 研究阶段（2026 年 4 月） | Dynamo 1.0 GA、llm-d 0.5 | vLLM Router、llm-d router | vLLM 0.11.0 异步路径 |

## 分离式推理服务栈
type: architecture
from: phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md, phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md

```arch
node | client | 1,1 | 客户端 | 请求 | client
node | router | 2,1 | 路由器 | 缓存感知与 KV 事件 | process
node | prefill | 3,1 | 预填充池 | 计算密集 | gpu
node | decode | 3,2 | 解码池 | 带宽密集 | gpu
node | lmc | 2,2 | LMCache | CPU DRAM + Ceph/S3 | store
edge | client | router | 提示词
edge | router | prefill | 仅提示词
edge | prefill | decode | 经 NIXL 传 KV
edge | decode | lmc | 闲置 KV
edge | decode | client | 生成词元
```

## Hogwild! 单步执行流程
type: flow
from: phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md, phases/10-llms-from-scratch/22-async-hogwild-inference/code/main.py

1. **提示词**: 告知每个工作器自己是 N 个并发实例之一，注意避免重复劳动。
2. **工作器**: 读取整份共享缓存，包括其他工作器刚写入的 Token。
3. **工作器**: 察觉同伴已接手的分支，主动挑选不同的子目标推进。
4. **工作器**: 向共享缓存的下一个可用位置写入一个 Token。
5. **共享缓存**: 顺序完全由写入到达时间决定，不维护按工作器切分的索引。
6. **其他工作器**: 在各自紧接着的下一步中立刻看见该 Token。

## 代码中的代价模型
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/22-async-hogwild-inference/code/main.py, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/code/main.py

```python
def expected_speedup(T_serial: int, p: float, c: int, N: int,
                     steps_per_worker: int) -> float:
    parallel = T_serial * ((1 - p) + p / N) + c * N  # 阿姆达尔定律加协同开销
    return T_serial / parallel

def ms_disaggregated(prompt: int, output: int, use_rdma: bool = True) -> float:
    prefill_ms = prompt / PREFILL_TOK_PER_MS
    kv_bytes = prompt * KV_BYTES_PER_TOKEN_70B_FP8
    transport = NIXL_RDMA_GB_S if use_rdma else NIXL_TCP_GB_S
    transfer_ms = (kv_bytes / 1e9) / transport * 1000  # KV 传输税
    decode_ms = output / DECODE_TOK_PER_MS_DECODE_GPU  # 更快的专用解码池
    return prefill_ms + transfer_ms + decode_ms
```

## 运行模拟器
type: task-table
span: 2
from: phases/10-llms-from-scratch/22-async-hogwild-inference/code/main.py, phases/17-infrastructure-and-production/11-multi-region-kv-locality/code/main.py, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/code/main.py, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/code/main.py

| 任务 | 代码 |
|---|---|
| Hogwild! 单工作器基线 | `run_hogwild(n_workers=1, step_budget=200, target_per_category=100, coordination_weight=0.8)` |
| Hogwild! 双工作器运行 | `run_hogwild(n_workers=2, step_budget=200, target_per_category=100, coordination_weight=0.8)` |
| 扫描协同开销权重 | `for cw in (0.0, 0.2, 0.5, 0.8, 1.0):` |
| 对比三种路由策略 | `for strategy in ("ROUND_ROBIN", "REGIONAL", "GLOBAL"):` |
| 同址部署请求耗时 | `ms_colocated(prompt, output)` |
| 基于 TCP 的分离式耗时 | `ms_disaggregated(prompt, output, use_rdma=False)` |
| 对比三种 KV 卸载配置 | `for cfg in ("NATIVE_ONLY", "CPU_OFFLOAD", "LMCACHE"):` |

## 模拟器常量默认值
type: defaults
from: phases/17-infrastructure-and-production/11-multi-region-kv-locality/code/main.py, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/code/main.py, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `CACHE_HIT_MS` | 80 | 前缀命中驻留缓存时的 TTFT |
| `CACHE_MISS_MS` | 800 | 冷预填充未命中时的 TTFT |
| `REPLICAS_PER_REGION` | 4 | 共设三个区域 |
| `PREFILL_TOK_PER_MS` | 40.0 | 单张 GPU 预填充吞吐 |
| `KV_BYTES_PER_TOKEN_70B_FP8` | 125_000 | 70B FP8 每 Token 的 KV 字节数 |
| `NIXL_RDMA_GB_S` | 100 | RDMA 传输速率 |
| `NIXL_TCP_GB_S` | 10 | TCP 回退传输速率 |
| `KV_BLOCK_TOKENS` | 16 | 每个 KV 块容纳的 Token 数 |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md, phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 前缀缓存命中率跌至 8% | 使用了轮询（Round-robin）负载均衡 | 改用基于前缀哈希的缓存感知路由器 |
| 故障切换后副本无法启动 | 缺少分词器或量化配置文件 | 维护三文件容灾清单（DR manifest） |
| 拆分后分离式推理反而更慢 | 提示词过短，KV 传输税得不偿失 | 对小于 512 tokens 的提示词采用同址混部 |
| 相同 2K 提示词反复重新预填充 | HBM 达 100% 触发抢占驱逐 | 启用 LMCache 或原生 CPU 卸载 |
| 跨区域路由拉高了 TTFT | 跨区往返耗时高达 440 ms | 将路由严格限制在区域内部 |
| 欧盟请求被路由至 us-east-1 | 路由器忽略了数据驻留策略 | 按数据驻留区域隔离拆分路由器 |
| Hogwild! 加速比小于 1 | 多个工作器在重复做同一件事 | 改用具备自发分工能力的推理模型 |
| Hogwild! 加速不足 1.3 倍 | 协同同步开销占主导 | 退回单工作器模式执行 |

## 技术选型建议
type: tips
from: phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md, phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md

- 需要托管在编排层之上的完整方案时选用 Dynamo。
- 需要 Kubernetes 原生基础设施原语时选用 llm-d。
- 单个引擎面临 HBM 显存压力时使用原生 CPU 卸载。
- 多个引擎需要跨实例共享前缀缓存时使用 LMCache。
- Hogwild! 仅限单节点内使用；跨节点通信延迟会彻底毁掉收益。
- 只有当 2 个工作器实测加速超过 1.5 倍时，才考虑将 Hogwild! 扩到 N=4。

## 常见问题
type: qa
from: phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md, phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md

- **KV 传输耗时大概是多少？** 在 70B FP8 下经 NIXL 传输 4K 提示词的 KV 约需 20-80 ms。
- **Hogwild! 能和投机解码叠加吗？** 可以，二者加速比相乘：3x 与 1.8x 叠加可得 5.4x。
- **为什么必须同时最小化预填充加网络耗时？** 跨区域路由会增加 440 ms 往返延迟，需权衡其是否超过缓存命中省下的预填充时间。
- **是什么导致了 32% 的容灾切换失败？** 遗漏分词器（Tokenizer）或量化配置文件。
- **混部同址部署到底浪费了多少资源？** 约 20-40% 的 GPU 时间消耗在不匹配的硬件瓶颈上。

## 术语表
type: glossary
from: phases/17-infrastructure-and-production/17-disaggregated-prefill-decode/docs/en.md, phases/17-infrastructure-and-production/11-multi-region-kv-locality/docs/en.md, phases/10-llms-from-scratch/22-async-hogwild-inference/docs/en.md

- **NIXL**: Dynamo 的 KV 传输层，优先走 RDMA/InfiniBand，不支持时回退 TCP。
- **RTT**: 网络往返时延；美欧间约 75 ms，美亚太间约 220 ms。
- **p**: 工作负载中可并行化部分的比例。
- **c**: 每个工作器引入的协同开销（以 Token 计）。
- **UCCL**: llm-d 0.5 所采用的网络传输层。
