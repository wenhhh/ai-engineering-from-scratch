---
id: positional-encoding
title: 位置编码：正弦波、RoPE 与 ALiBi
code: PR
subtitle: 选型、构建并验证位置编码方案；横向对比正弦波、可学习、RoPE、YaRN 与 ALiBi（附 Python 实现）。
hue: 285
sources: phases/07-transformers-deep-dive/04-positional-encoding, phases/19-capstone-projects/32-token-positional-embeddings, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs
source_hash: c52bb51c4688d3d8
---

## 位置编码方案对比
type: comparison
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md

| 方案 | 作用位置 | 长度外推性 | 训练开销 | 代表模型 |
|---|---|---|---|---|
| 绝对正弦波 | 嵌入层，相加 | 差 | 免费 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 嵌入层，查表 | 无 | 极小 | GPT-2、GPT-3 |
| RoPE | 旋转 Q 与 K | 缩放后良好 | 免费 | Llama 2/3/4、Qwen 2/3、Mistral、DeepSeek-V3、Kimi |
| RoPE + YaRN | 旋转 Q 与 K | 极佳 | 微调阶段 | Qwen2-1M、Llama 3.1 128K |
| ALiBi | 注意力分数偏置 | 极佳 | 免费 | BLOOM、MPT、Baichuan |

## 各方案在计算图中的作用点
type: architecture
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md

```arch
node | ids | 1,1 | 词元 ID | (B, T) | client
node | tok | 2,1 | 词元嵌入 | (B, T, D) | store
node | abs | 3,1 | 叠加绝对位置 | 正弦波或可学习 | process
node | qk | 4,1 | Q 与 K | 按注意力头划分 | process
node | rope | 4,2 | RoPE | 旋转 Q 与 K | process
node | score | 3,2 | 注意力分数 | q dot k / sqrt d | process
node | alibi | 2,2 | ALiBi 偏置 | 减去 m_h 倍距离 | process
node | soft | 1,2 | Softmax | 再与 V 相乘 | process
edge | ids | tok | 查表
edge | tok | abs | 相加
edge | abs | qk | X
edge | qk | rope | 位置
edge | rope | score | 点积
edge | score | alibi | 叠加
edge | alibi | soft |
```

## 三种位置编码的代码实现
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/04-positional-encoding/code/main.py

```python
def sinusoidal_pe(n, d, base=10000.0):  # 叠加到词元嵌入上
    theta = pos / (base ** (2 * i / d))  # 每对维度 i 对应一个频率
    pe[pos][2 * i] = math.sin(theta)  # 偶数维使用正弦
    pe[pos][2 * i + 1] = math.cos(theta)  # 奇数维使用余弦
def apply_rope(x, pos, base=10000.0):  # 分别作用于 Q 与 K
    c = math.cos(theta)  # 与上方相同的旋转角 theta
    out[2 * i] = a * c - b * s  # 对第 i 对维度做二维旋转
    out[2 * i + 1] = a * s + b * c
def alibi_slopes(n_heads):  # 每个注意力头分配一个斜率
    return [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
row.append(-m * abs(i - j))  # 基于头斜率 m 的线性距离偏置
row.append(float("-inf"))  # 因果掩码且 j > i
```

## 代码中的核心任务
type: task-table
span: 2
from: phases/07-transformers-deep-dive/04-positional-encoding/code/main.py, phases/19-capstone-projects/32-token-positional-embeddings/code/main.py, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md

| 任务 | 代码 |
|---|---|
| 生成 n 个位置的正弦波表 | `sinusoidal_pe(n, d, base=10000.0)` |
| 旋转单个 Q 或 K 向量 | `apply_rope(x, pos, base=10000.0)` |
| 生成各头的 ALiBi 偏置矩阵 | `alibi_bias(n_heads, seq_len, causal=True)` |
| 可学习位置表（每位置一行） | `LearnedPositionalEmbedding(max_context_length, d_model)` |
| 固定正弦表注册为缓冲区 | `SinusoidalPositionalEmbedding(max_context_length, d_model)` |
| 相加词元嵌入与位置嵌入 | `EmbeddingComposer(token_emb, learned_pos)` |
| 邻近位置余弦相似度诊断 | `neighbour_cosine_curve(table, max_offset=8)` |
| 运行课程演示脚本 | `python3 code/main.py` |

## 验证 RoPE 相对位置性质
type: flow
from: phases/07-transformers-deep-dive/04-positional-encoding/code/main.py, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md

1. **采样向量**: 用 `rng.gauss(0, 1)` 生成维度 `d = 16` 的 `q` 与 `k`。
2. **施加旋转**: 用同一函数调用 `apply_rope(q, pq)` 与 `apply_rope(k, pk)`。
3. **计算点积**: 对间距相等的位置对 (3, 5)、(7, 9)、(100, 102)、(1024, 1026) 计算 `dot(q_rot, k_rot)`。
4. **验证结果**: 在浮点误差允许范围内，所有 gap=2 的位置对点积完全一致。
5. **基频扫描**: 在 `pos=4096` 与 `pos=4098` 处分别测试 base 为 10000、100000 与 1_000_000。
6. **解读规律**: 更大的 base 旋转更慢，可在不发生相位回绕的情况下支撑更长上下文。

## 默认值与关键数值
type: defaults
from: phases/07-transformers-deep-dive/04-positional-encoding/code/main.py, phases/19-capstone-projects/32-token-positional-embeddings/code/main.py, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `base` | `10000.0` | 正弦波与 RoPE 的基础底数 |
| `rope_theta` | `500000.0` | Llama 3 8B 从 10k 放大后的底数 |
| `causal` | `True` | `alibi_bias` 会屏蔽 `j > i` 的未来位置 |
| `DEFAULT_INIT_STD` | `0.02` | 可学习位置表初始化标准差 |
| `max_offset` | `8` | `neighbour_cosine_curve` 最大偏移量 |
| `max_context_length` | `128` | `DemoConfig` 默认上下文长度 |
| `d_model` | `64` | 可试设为 32 观察频带变化 |
| GPT-2 可学习表长度 | 1024 | 第 1025 个位置会越界报错 |

## 用 RoPE 扩展长上下文
type: concepts
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

- **base**: RoPE 频率缩放底数，增大它即可在推理时扩展上下文窗口。
- **NTK-aware**: 从 4K 扩展到 16K+ 时将 `base` 缩放到 `base * (scale_factor)^(d/(d-2))`。
- **YaRN**: 按维度插值以保持注意力熵稳定，Llama 3.1 128K 采用此方案。
- **LongRoPE**: 用进化搜索为每个维度寻找最优缩放因子，Phi-3-Long 采用此方案。
- **位置插值（PI）**: 按扩展倍数缩小位置索引，随后微调 1–5B 词元。
- **实践成果**: Llama 3 借助 RoPE 缩放将上下文从 8K 成功扩展到 128K。

## 需读取的模型配置字段
type: command-table
from: phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/code/main.py, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md

| 配置字段/标签 | 含义 |
|---|---|
| `rope_theta` | RoPE 基础旋转频率 |
| `max_position_embeddings` | 预训练支持的最大上下文长度 |
| `model.config.rope_scaling` | 缩放类型与倍数因子（例如 yarn） |
| `"position": "rope-yarn"` | 计算器中 Qwen 2.5 72B 的位置方案 |
| `"position": "rope-sliding"` | Gemma 2 9B 采用的 RoPE 加滑动窗口层 |
| `"position": "learned"` | GPT-2 Small 的 1024 位可学习表 |
| `sliding_window` | 滑动窗口层关注的最近 W 个词元 |
| `layer_types` | 标明哪些层为全注意力、哪些为滑动窗口 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/32-token-positional-embeddings/code/main.py, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/code/main.py, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `seq_len <n> exceeds max_context_length <L>` | 输入长度超出位置表上限 | 调大 `max_context_length` |
| `d_model must be even for sinusoidal` | `d_model` 为奇数 | 将 `d_model` 设为偶数 |
| `token and positional embeddings must share d_model` | 两张嵌入表宽度不一致 | 使用相同的 `d_model` 构建两者 |
| 打乱词元顺序后输出完全不变 | 模型缺少位置信号 | 添加位置编码方案 |
| 可学习位置模型超出训练长度即报错 | 越界位置在表中无对应行 | 改用支持缩放的 RoPE |
| 正弦位置编码超过 `max_len` 效果崩塌 | 未在长位置上训练过 | 改用 RoPE 或 ALiBi |
| 相同距离的 RoPE 点积却不相等 | 只旋转了 Q 或只旋转了 K | 对 Q 和 K 都调用 `apply_rope` |
| RoPE 长上下文质量退化 | base 过小导致相位发生回绕 | 调大 `base` 或改用 YaRN |

## 各方案适用时机
type: tips
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

- 新建解码器大模型首选 RoPE（Llama、Mistral、Qwen、DeepSeek、Gemma 均采用）。
- 需要扩展上下文且能承担一轮微调时选用 RoPE + YaRN。
- 最看重长度外推性且希望零额外嵌入参数时选用 ALiBi。
- 需要无参数的输入位置表时用正弦波；在前沿模型中已属历史方案。
- 仅在有严格固定上下文上限时使用可学习绝对位置（如 GPT-2）。
- 在注意力计算步骤施加 RoPE 与 ALiBi，而非加在输入端。

## 常见问题
type: qa
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md, phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs/docs/en.md

- **为什么注意力机制需要位置信息？** 因为自注意力对序列顺序不敏感，打乱 `X` 的行只会得到打乱后的输出行。
- **为什么说 RoPE 是相对位置编码？** 因为点积结果在每对维度上只取决于位置差乘以 theta 的余弦值。
- **位置编码该相加还是拼接？** 相加。这样可以保证维度 `D` 在整张网络中保持不变。
- **参数开销有多大？** 可学习表增加 `max_context_length * D` 参数，正弦波零额外参数。
- **为什么 RoPE 最终胜出？** 无需改动网络架构、天然编码相对位置，且提供可调节长上下文的 `base` 旋钮。
- **初始化时可学习位置表与正弦表有何不同？** 可学习表的邻近位置呈随机分布，而正弦表呈现平滑衰减。
