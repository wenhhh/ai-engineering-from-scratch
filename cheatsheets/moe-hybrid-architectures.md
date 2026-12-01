---
id: moe-hybrid-architectures
title: 混合专家与混合架构
code: MH
subtitle: 路由器、专家网络、无辅助损失负载均衡、MLA、DeepSeek-V3 参数账与 Jamba SSM 混合架构及标准库计算器。
hue: 168
sources: phases/07-transformers-deep-dive/11-mixture-of-experts, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer
source_hash: 47145a3c1db1c893
---

## 单层 MoE 结构
type: architecture
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

```arch
node | tok | 1,1 | 词元隐状态 | 注意力与归一化后 | client
node | router | 2,1 | 路由器 | 单线性层 (N, E) | process
node | bias | 3,1 | scores + bias | 仅用于路由选择 | store
node | topk | 4,1 | Top-k 选择 | 每词元选 E 中 k 个 | process
node | shared | 1,2 | 共享专家 | 处理每个词元 | model
node | e1 | 2,2 | 路由专家 | SwiGLU FFN | model
node | e2 | 3,2 | 路由专家 | SwiGLU FFN | model
node | sum | 4,2 | 加权求和 | 门控取原始分数 | process
edge | tok | router |
edge | router | bias |
edge | bias | topk |
edge | topk | e1 |
edge | topk | e2 |
edge | e1 | sum |
edge | e2 | sum |
edge | shared | sum |
```

## 无辅助损失负载均衡循环
type: flow
from: phases/07-transformers-deep-dive/11-mixture-of-experts/code/main.py, phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md

1. **初始化**: `bias = [0.0] * n_experts`。目标使用量为 `n_tokens * top_k / n_experts`。
2. **路由选择**: 按 `scores + bias` 选出前 k 个专家。
3. **计算门控**: 对所选专家的原始分数做 softmax。
4. **统计频次**: `run_epoch` 统计每个专家被激活的次数。
5. **更新偏置**: 超出目标则 `bias[e] -= gamma`，低于目标则 `bias[e] += gamma`。
6. **迭代收敛**: 演示中使用 `gamma=0.15` 运行 10 轮迭代。
7. **均衡检验**: 熵值逐步上升并趋近均匀分布上限 `ln(n_experts)`。

## 路由器代码实现
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/11-mixture-of-experts/code/main.py

```python
def route(hidden, W_router, top_k, bias):
    E = len(W_router)
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(E)]
    biased = [s + b for s, b in zip(scores, bias)]   # 偏置仅改变专家选择
    top_idx = sorted(range(E), key=lambda i: -biased[i])[:top_k]
    chosen = [scores[i] for i in top_idx]   # 取原始分数，而非加偏置分数
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]   # softmax 门控权重之和为 1
    return top_idx, gates
```

## 课程计算器函数
type: task-table
from: phases/07-transformers-deep-dive/11-mixture-of-experts/code/main.py, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/code/main.py, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/code/main.py, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/code/main.py

| 任务 | 代码 |
|---|---|
| 打印 DeepSeek-V3 报告 | `print_report(name, cfg, ctx=131_072)` |
| 均衡专家负载偏置 | `update_bias(bias, usage, target, gamma=0.15)` |
| 计算路由均衡熵 | `entropy(counts)` |
| 分析任意 config.json | `analyze(name, config)` |
| 识别注意力机制类型 | `attention_scheme(config)` |
| 计算 DeepSeek-V3 总参数量 | `compute_totals(cfg, ctx=None)` |
| 计算混合架构 SSM 状态显存 | `ssm_state_bytes(cfg, bytes_per_elem)` |
| 计算混合架构 KV 缓存显存 | `kv_cache_bytes(cfg, ctx, bytes_per_elem)` |

## 核心计算公式
type: concepts
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md

- **MoE 参数量**: 总参数量为 $E \times$ FFN 规模，单词元激活参数为 $k \times$ FFN 规模。
- **稀疏度**: 激活参数除以总参数。DeepSeek-V3 为 37/671 ≈ 5.5%。
- **细粒度组合**: $\binom{256}{8} \approx 400$ 万亿种每词元专家组合。
- **KV 缓存**: `2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element`
- **MLA 缓存**: `num_layers * kv_lora_rank * max_seq_len * bytes_per_element`
- **SSM 递推**: $h_t = A h_{t-1} + B x_t$，$y_t = C h_t$，显存占用不随序列长度增长。
- **SwiGLU 宽度**: `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`
- **Jamba 配比**: `l = 8` 表示每 7 层 Mamba 配 1 层注意力；`e = 2` 表示每隔一层用 MoE。

## DeepSeek-V3 配置
type: annotated-code
lang: text
from: phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md

```text
hidden_size: 7168              # 嵌入隐层维度
intermediate_size: 18432       # 前 3 层的稠密 MLP 维度
moe_intermediate_size: 2048    # 每个路由专家的 MLP 维度
num_hidden_layers: 61          # 3 层稠密层 + 58 层 MoE 层
first_k_dense_layers: 3        # 初期使用稠密 MLP 保证稳定性
num_attention_heads: 128       # 查询头数
kv_lora_rank: 512              # 每词元每层的 MLA 潜向量秩
num_experts: 256               # 每块的路由专家总数
num_experts_per_tok: 8         # Top-8 路由激活
shared_experts: 1              # 常驻激活的共享稠密专家
mtp_module: 1                  # 预测 t+2，共 14B 参数
```

## 主流模型对比
type: comparison
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md

| 维度 | Llama 3 70B | Mixtral 8x7B | DeepSeek V3 | Jamba |
|---|---|---|---|---|
| 架构家族 | 稠密 Transformer | MoE Transformer | MoE Transformer | Mamba + 注意力 + MoE |
| 总参数 / 激活 | 70B / 70B | 47B / 13B | 671B / 37B | 52B / 12B |
| 专家配置 | 无 | 8 选 2 | 256 选 8 + 1 共享 | 隔层启用 MoE |
| 注意力机制 | GQA (64/8) | GQA | MLA | 每 7 层 Mamba 配 1 层 |
| 上下文窗口 | 128k | 32k | 128k | 单张 80GB GPU 支持 256k |

## 显存占用数值
type: concepts
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md

- **Llama 3 8B（128k 上下文）**: KV 缓存占 17.2 GB，BF16 权重占 16 GB。
- **DeepSeek-V3（128k 上下文）**: MLA 缓存仅 7.6 GB，同等 GQA 基线需 30.5 GB。
- **32 层（256k 上下文）**: 全量 MHA 需 128 GB；Jamba 1:7 仅缓存 4 个注意力层，占 16 GB。
- **Jamba SSM 状态**: 共占 3.7 MB，不随序列长度增长。
- **671B FP16 权重**: 约需 1.3 TB 显存，所有专家需常驻 GPU。
- **MTP 模块**: 在 671B 基础上增加 14B 参数，额外开销仅 2.1%。

## 计算器默认值
type: defaults
from: phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/code/main.py, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `kv_lora_rank` | 512 | 配置未指定时使用的 MLA 潜向量维度 |
| `activation` | gelu | `swiglu` 与 `geglu` 会增加一个门控矩阵 |
| `norms_per_layer` | 2 | RMSNorm 每层 `h`，LayerNorm 每层 `2 * h` |
| `head_dim` | hidden_size / num_attention_heads | Gemma 2 9B 显式设为 256 |
| `layer_types` | full_attention | 未指定时默认每层均缓存完整上下文 |
| `rope_theta` | 10k | Llama 3 将其放大至 500k |

## 故障排查
type: troubleshooting
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 90% 词元涌向同一专家 | 路由器负载失衡 | 在损失函数之外更新各专家偏置 |
| 高负载下模型质量下降 | 容量溢出导致丢弃词元 | 改用偏置均衡，避免丢弃词元 |
| 主任务损失变差 | 辅助负载均衡损失干扰梯度 | 改用无辅助损失（aux-loss-free）方案 |
| 偏置扭曲了输出预测 | 直接用加偏置后的分数算门控 | 始终使用原始 `scores` 计算门控 |
| 多卡部署时延迟过高 | 跨卡 All-to-All 专家通信开销 | 低延迟敏感服务避免使用 MoE |
| KV 缓存比权重还大 | 长上下文下使用全量 MHA | 改用 GQA 或 MLA |
| 混合模型上下文检索失效 | 注意力层占比过低（如 1:15） | 提高注意力层比例至 1:7 或 1:8 |
| 参数统计少了 525M | 未计入解绑定的语言模型头 | 读取配置中的 `tie_word_embeddings` |

## 各类设计的选用时机
type: tips
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

- 追求前沿模型质量且希望降低单词元推理成本时选用 MoE。
- 拥有充足显存与专家并行（EP）基础设施时选用 MoE。
- 端侧部署、单用户低延迟场景或 7B 以下小模型不要用 MoE。
- 64k 以上长上下文或受限于单卡显存预算时选用混合架构。
- 16k 以下短上下文或需要全位置任意交互注意力时不要用混合架构。
- 参数规模超过 ~13B 时应使用 GQA 或 MLA。
- 查看滑动窗口配置时，先核对全注意力层与滑动窗口层的比例。

## 缩写词表
type: glossary
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md

- **MoE**: 混合专家模型。每块含 N 个 MLP，路由器为每个词元选出 top-k。
- **GQA**: 分组查询注意力。G 组 Q 头共享同一组 K 和 V。
- **MQA**: 多查询注意力。所有查询头共享单一 K 和 V。
- **MLA**: 多头潜在注意力。将 K 和 V 压缩进共享低秩潜空间。
- **MTP**: 多词元预测。预测 $t+2$，相当于免费的投机解码草稿。
- **SSM**: 状态空间模型。具备固定大小隐状态的递推结构。
- **MIMO**: 多输入多输出。Mamba-3 采用的矩阵值投影。

## 常见问题
type: qa
from: phases/07-transformers-deep-dive/11-mixture-of-experts/docs/en.md, phases/10-llms-from-scratch/20-deepseek-v3-walkthrough/docs/en.md, phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer/docs/en.md

- **为什么偏置只影响选择阶段？** 这样可以在纠偏负载均衡的同时不干扰预测输出。
- **共享专家有什么作用？** 负责捕获通用共性知识，路由专家则专注于领域特化。
- **为什么 DeepSeek-V3 前 3 层是稠密层？** 浅层跳过路由器以保持训练早期稳定。
- **为什么 Jamba 采用 1:7 比例？** 注意力层负责精确召回，Mamba 层以低成本处理主体序列。
- **万亿参数规模下哪种架构胜出？** 纯 Transformer + MLA + MoE（DeepSeek-V3 范式）。
