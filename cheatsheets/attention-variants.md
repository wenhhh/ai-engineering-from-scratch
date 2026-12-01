---
id: attention-variants
title: 注意力机制变体对比
code: AV
subtitle: 对比全注意力、滑动窗口、跨步稀疏、BigBird、差分注意力与原生稀疏注意力；涵盖计算开销、KV 缓存、代码与排查。
hue: 265
sources: phases/07-transformers-deep-dive/12-kv-cache-flash-attention, phases/07-transformers-deep-dive/15-attention-variants, phases/10-llms-from-scratch/16-differential-attention-v2, phases/10-llms-from-scratch/17-native-sparse-attention
source_hash: 2d7b00775e872f21
---

## 注意力变体横向对比
type: comparison
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md

| 变体 | 计算复杂度 | KV 缓存占用 | 相比全注意力的效果 |
|---|---|---|---|
| 全注意力（Full） | `O(N^2)` | 每层 `O(N)` | 基线水平 |
| SWA（窗口 1024） | N 乘以 W | 每层 `O(W)` | -0.1 ppl，搭配全局层表现优异 |
| 局部 + 跨步稀疏 | N 乘以 sqrt N | 混合形态 | 与 SWA 相近 |
| BigBird（局部+全局+随机） | 约 `O(N)` | 混合形态 | 2× 上下文长度下持平全注意力 |
| 原生稀疏（DeepSeek-V3.2） | N 乘以激活比例 | `O(N)` | 与全注意力相差在 0.05 ppl 内 |
| 差分注意力（Differential） | 2 倍 N 平方 | `O(2N)` | 困惑度改善 5% 至 10% |

## 各变体适用场景
type: tips
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md, phases/10-llms-from-scratch/16-differential-attention-v2/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md

- **全注意力**: 上下文约 16K 以内每层可用，或当检索召回质量高于一切时使用。
- **SWA + 全局层混排**: 超过 32K 的长上下文首选，这是 2026 年 32K 以上的默认配置。
- **稀疏块注意力**: 适合定制核函数与定制稀疏模式，常见于检索与音频模型。
- **差分注意力**: 当注意力沉没造成干扰时使用，如长上下文 RAG 与大海捞针测试。
- **从头采用 DIFF**: 目标有效上下文达 64k 以上的新训模型。
- **NSA**: 目标上下文达 64k 以上的预训练或继续预训练阶段。
- **勿强上 DIFF 或 NSA**: 已预训练的稠密模型，或上下文长度低于 16k 的场景。

## 掩码构建器实现
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/15-attention-variants/code/main.py, phases/07-transformers-deep-dive/15-attention-variants/docs/en.md

```python
def swa_mask(n, window):
    M = [[NEG_INF] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)  # window >= n 时退化为全因果掩码
        for j in range(lo, i + 1):
            M[i][j] = 0.0  # 0.0 表示可见关注，NEG_INF 表示屏蔽
    return M

def strided_mask(n, window, stride):  # 先建局部窗口，随后跨步连接：
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0  # 每隔 stride 个位置回溯设为 0.0

render(swa_mask(8, window=4), "sliding window (W=4)")
render(strided_mask(8, window=2, stride=3), "local (W=2) + strided (stride=3)")
```

## 基于 FlexAttention 实现 SWA
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)  # 窗口 1024 的因果掩码

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)  # 自动编译为 Triton 核函数
```

## NSA：三分支架构
type: architecture
from: phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/code/main.py

```arch
node | q | 1,2 | Query | 每个位置一个 | client
node | cmp | 2,1 | 压缩分支 | 块均值，N/l 个键 | process
node | sel | 2,2 | 选择分支 | top-k 块，k*l 个键 | process
node | win | 2,3 | 滑动窗口 | 最近 W 个词元 | process
node | kv | 3,2 | KV 缓存 | 细粒度词元 | store
node | gate | 4,2 | 门控融合 | sigmoid，3 个权重 | model
edge | q | cmp | 注意力
edge | cmp | sel | top_k_blocks
edge | q | win | 注意力
edge | kv | sel | 加载块
edge | sel | gate | out_sel
edge | cmp | gate | out_cmp
edge | win | gate | out_win
```

## Flash Attention 分块循环
type: flow
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py

1. **外层循环**: 将一块约 128 × 128 的 Q 分块加载进 SRAM。
2. **内层循环**: 依次将每一块 K 分块与 V 分块加载进 SRAM。
3. **SRAM 计算**: 计算局部得分矩阵 `S_tile = Q_tile @ K_tile^T`。
4. **SRAM 归约**: 跨分块在线维护动态 `(max, sum)` 统计量。
5. **SRAM 重缩放**: 用 `exp_old` 重新缩放旧输出并加上当前块贡献。
6. **写回 HBM**: 将最终 `O_tile` 写回 HBM，每个分块仅访问一次 HBM。
7. **结果特性**: 与标准注意力逐比特等价，显存复杂度从 O(N^2) 降至 O(N)。

## 代码常用操作
type: task-table
from: phases/07-transformers-deep-dive/15-attention-variants/code/main.py, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/code/main.py, phases/10-llms-from-scratch/16-differential-attention-v2/code/main.py, phases/10-llms-from-scratch/17-native-sparse-attention/code/main.py

| 任务 | 代码 |
|---|---|
| 构建 SWA 因果掩码 | `swa_mask(n, window)` |
| 构建局部加跨步掩码 | `strided_mask(n, window, stride)` |
| 统计有效参与计算的单元数 | `count_nonmasked(M)` |
| 计算 KV 缓存字节数 | `kv_cache_bytes(N, n_layers, n_heads_kv, d_head, dtype=2)` |
| Flash 风格分块 softmax | `tiled_softmax_dot(q, Ks, Vs, tile=4)` |
| 计算单行注意力信噪比 | `snr(weights_row, signal_pos)` |
| 对比 DIFF V1 与 V2 参数量 | `compute_param_diff(hidden=4096, n_heads=32, kv_heads=8)` |
| 计算 NSA 每查询访问的键数 | `count_nsa(N, l, k, W)` |

## 关键数字参考
type: defaults
from: phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md, phases/07-transformers-deep-dive/15-attention-variants/docs/en.md, phases/07-transformers-deep-dive/15-attention-variants/code/main.py, phases/10-llms-from-scratch/16-differential-attention-v2/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| Llama 3 70B 每层每 Token KV | 4096 bytes | 80 层、8 个 KV 头、fp16 |
| Llama 3 70B 32K 上下文 KV | 10 GiB | 采用 8 个 KV 头的 GQA |
| Gemma 3 层配比 | 5:1 SWA:global | 局部滑动窗口 window=1024 |
| SWA 在 128K 上下文的压缩比 | 128× | 窗口 1024，仅保留最近 W 个词元 |
| Gemma-3 混排 KV 节省 | ~6x | 相比纯全注意力方案 |
| DIFF `lambda_init` | 0.8 | 按每个注意力头独立学习 |
| NSA 滑动窗口 `W` | 512 | 64k 下取 `l = 64, k = 16`，节省 25x |
| NSA 在 128k 下的键数 | 3536 keys | 相比全注意力减少 36x |

## 故障排查
type: troubleshooting
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md, phases/10-llms-from-scratch/16-differential-attention-v2/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| SWA 模型在长距检索上失效 | 缺少全局注意力层 | 按 5:1 比例穿插全注意力层 |
| 注意力权重大量泄流至第 0 词元 | softmax 引发注意力沉没（Sink） | 改用差分注意力（Differential） |
| 超过 32k 后出现“中间迷失” | softmax 噪声基底随 N 增大而抬升 | 从头训练 DIFF 或在 Q 上挂载 LoRA |
| DIFF V1 解码速度慢于基线 | Value 缓存被重复加载了两次 | 升级至 DIFF V2 |
| 70B 以上模型训练后期不稳定 | V1 使用了按头独立的 RMSNorm | 升级至移除该归一化的 V2 |
| 对稠密预训练模型直接套用 NSA | 未经稀疏适配无法直接改造 | 进行足够步数的继续预训练 |
| 上下文低于 16k 时 NSA 无加速 | 三分支调度开销占主导 | 直接使用全注意力 |
| 推理期临时稀疏化提速微弱 | 模型训练时未学会走稀疏路由 | 在训练阶段原生引入稀疏注意力 |

## 常见问题
type: qa
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md, phases/10-llms-from-scratch/16-differential-attention-v2/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md

- **Flash Attention 减少了计算量吗？** 没有，它省掉的是激活显存；每个 Token 依然与所有前置 Token 做注意力计算。
- **为什么 NSA 是端到端可训练的？** 梯度通过压缩分支的得分回传，`top_k` 只负责挑选要加载哪些细粒度块。
- **为什么 DIFF 在 128k 下的收益远大于 4k？** 噪声基底随上下文长度持续累积，在 4k 短文本下原本就很小。
- **DIFF V2 兼容 GQA 吗？** 兼容；V2 只增加 Q 头数量，不增加 KV 头数量。
- **1024 词元下取 l=32、k=4、w=128 时 NSA 访问多少键？** 32 + 128 + 128 = 288 个键，减少 3.5 倍。

## 术语表
type: glossary
span: 2
from: phases/07-transformers-deep-dive/15-attention-variants/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md, phases/10-llms-from-scratch/17-native-sparse-attention/docs/en.md

- **SWA**: 滑动窗口注意力（Sliding Window Attention），每个查询只关注最近的 W 个词元。
- **感受野（Receptive field）**: 堆叠 L 层窗口为 W 的 SWA 后，理论感受野可达 L × W 个词元。
- **注意力沉没（Attention sink）**: softmax 行和恒为 1，导致无信息查询把多余权重倾倒在位置 0 上。
- **NSA**: 原生稀疏注意力（Native Sparse Attention），端到端学习块级稀疏性，核函数直接跳过零块。
- **DSA**: DeepSeek 稀疏注意力，NSA 的后续演进版本。
- **HBM**: 高带宽显存，在 H100 上带宽约为 3 TB/s。
- **SRAM**: 每个 SM 内的片上高速缓存，带宽约为 30 TB/s。
