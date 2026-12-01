---
id: transformers-attention
title: Transformer 与注意力机制
code: TA
subtitle: 计算注意力、施加因果掩码、拆分多头、注入位置编码并堆叠模块。附课程 PyTorch 与 NumPy 实现。
hue: 12
sources: phases/07-transformers-deep-dive/02-self-attention-from-scratch, phases/07-transformers-deep-dive/03-multi-head-attention, phases/07-transformers-deep-dive/04-positional-encoding, phases/07-transformers-deep-dive/05-full-transformer, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling, phases/07-transformers-deep-dive/12-kv-cache-flash-attention, phases/07-transformers-deep-dive/13-scaling-laws, phases/07-transformers-deep-dive/14-build-a-transformer-capstone, phases/05-nlp-foundations-to-advanced/10-attention-mechanism, phases/19-capstone-projects/32-token-positional-embeddings, phases/19-capstone-projects/33-multihead-self-attention, phases/19-capstone-projects/34-transformer-block, phases/19-capstone-projects/35-gpt-model-assembly, phases/10-llms-from-scratch/04-pre-training-mini-gpt
source_hash: 06904d9e0a23754d
---

## Pre-LN 解码器模块
type: architecture
from: phases/19-capstone-projects/34-transformer-block/docs/en.md, phases/19-capstone-projects/34-transformer-block/code/main.py, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md

```arch
node | in | 1,1 | 输入嵌入 | token + pos, B, T, D
node | ln1 | 2,1 | LayerNorm 1 |
node | mha | 2,2 | 多头因果注意力 | Q, K, V 与掩码
node | r1 | 1,2 | 残差相加 | x + attn(ln1(x))
node | ln2 | 1,3 | LayerNorm 2 |
node | mlp | 2,3 | 逐位置 MLP | D -> 4D -> D
node | r2 | 2,4 | 残差相加 | x + mlp(ln2(x))
node | out | 1,4 | 末层 LN 与 LM 头 | logits B, T, 50257
edge | in | ln1 |
edge | ln1 | mha |
edge | mha | r1 |
edge | r1 | ln2 |
edge | ln2 | mlp |
edge | mlp | r2 |
edge | r2 | out | x 12
```

## 注意力前向传播
type: flow
from: phases/19-capstone-projects/33-multihead-self-attention/docs/en.md, phases/19-capstone-projects/33-multihead-self-attention/code/main.py

1. **qkv_proj**: 单个线性层将 `(B, T, D)` 映射为 `(B, T, 3 * D)`。
2. **Split**: 拆分为 Q、K、V，并重塑为 `(B, H, T, d_head)`。
3. **Scores**: `q @ k.transpose(-2, -1)` 得到形状 `(B, H, T, T)`。
4. **Scale**: 将注意力分数除以 `sqrt(d_head)`。
5. **Mask and softmax**: 未来位置填 `-inf`，沿键维度做 softmax。
6. **Weighted sum**: 计算 `weights @ V`，再合并多头回到 `(B, T, D)`。
7. **out_proj**: 用 `(D, D)` 线性层融合各注意力头信息。

## 张量形状速查
type: command-table
from: phases/19-capstone-projects/32-token-positional-embeddings/docs/en.md, phases/19-capstone-projects/33-multihead-self-attention/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/05-nlp-foundations-to-advanced/10-attention-mechanism/docs/en.md

| 张量 | 形状 |
|---|---|
| 词元 ID | `(B, T)`，int64 |
| 词元嵌入矩阵 | `(V, D)` |
| 注意力输入 | `(B, T, D)` |
| QKV 投影输出 | `(B, T, 3 * D)` |
| 单头 Q、K、V | `(B, H, T, d_head)`，`d_head = D // H` |
| 分数与注意力权重 | `(B, H, T, T)` |
| 输出 Logits | GPT-2 small 为 `(B, T, 50257)` |
| 交叉注意力权重 | `(batch, T_dec, T_enc)` |

## 核心公式
type: concepts
from: phases/07-transformers-deep-dive/02-self-attention-from-scratch/docs/en.md, phases/07-transformers-deep-dive/03-multi-head-attention/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

- **注意力**: $\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V$。
- **单头宽度**: $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$。
- **因果掩码**: $M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}$。
- **正弦位置偶数维**: $PE_{(pos, 2i)} = \sin\left(pos / 10000^{2i / d_{\text{model}}}\right)$。
- **正弦位置奇数维**: $PE_{(pos, 2i+1)} = \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)$。
- **RoPE 旋转角**: $\theta_i = \text{base}^{-2i / d_{\text{head}}}$，点积只依赖相对位置 $(m - n)$。
- **ALiBi 偏置**: $\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|$。
- **数值稳定 Softmax**: $\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$。

## 代码中的任务函数
type: task-table
from: phases/19-capstone-projects/33-multihead-self-attention/code/main.py, phases/19-capstone-projects/32-token-positional-embeddings/code/main.py, phases/07-transformers-deep-dive/03-multi-head-attention/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/code/main.py

| 任务 | 代码 |
|---|---|
| 施加因果上三角掩码 | `scores.masked_fill(mask_slice == 0, float("-inf"))` |
| 沿键维度求 Softmax | `F.softmax(scores, dim=-1)` |
| 合并多头张量 | `x.transpose(1, 2).contiguous().view(b, t, h * dh)` |
| 叠加词元与位置嵌入 | `x = tok + pos.unsqueeze(0)` |
| 填充正弦位置编码表 | `pe[:, 0::2] = torch.sin(angle)` |
| 对 Q 与 K 施加旋转编码 | `apply_rope(x, pos, base=10000)` |
| 带 GQA 的融合注意力内核 | `scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)` |
| 绑定输入与输出头权重 | `self.lm_head.weight = self.tok_embed.weight` |

## MultiHeadSelfAttention 前向代码
type: annotated-code
lang: python
from: phases/19-capstone-projects/33-multihead-self-attention/code/main.py

```python
self.qkv_proj = nn.Linear(d_model, 3 * d_model, bias=True)  # 单次矩阵乘算 Q、K、V
causal_mask = torch.tril(torch.ones(max_context_length, max_context_length))
self.register_buffer("causal_mask", causal_mask, persistent=False)  # 不参与梯度更新
qkv = self.qkv_proj(x)                          # (B, T, 3D)
q, k, v = qkv.chunk(3, dim=-1)                  # 拆分为三个 (B, T, D) 视图
q = self._split_heads(q)                        # (B, H, T, d_head)
k = self._split_heads(k)
v = self._split_heads(v)
scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(self.d_head)
mask_slice = self.causal_mask[:t, :t]           # 截取左上角 (T, T)
scores = scores.masked_fill(mask_slice == 0, float("-inf"))
weights = F.softmax(scores, dim=-1)             # 每行权重之和为 1
context = self._merge_heads(torch.matmul(weights, v))  # (B, T, D)
out = self.out_proj(context)                    # 跨头信息融合投影
```

## 默认值与关键数字
type: defaults
from: phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/19-capstone-projects/34-transformer-block/code/main.py, phases/07-transformers-deep-dive/03-multi-head-attention/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/code/main.py, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md, phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 正弦与 RoPE 底数 | 10000 | 扩展更长上下文时需调大 RoPE 底数 |
| `mlp_expansion` | 4 | MLP 维度从 D 升至 4D 再降回 D |
| `d_head` | 64 | 生产模型常用 64 或 128 |
| 权重初始化标准差 | 0.02 | 应用于线性层与嵌入层权重 |
| 残差投影层缩放 | 1 / sqrt(2 * num_layers) | 应用于 `out_proj` 与 `fc2` |
| GPT-2 small `d_model` | 768 | 12 头、12 层、总参数约 124M |
| 每层每词元 KV 字节数 | `2 * n_kv_heads * d_head * dtype_size` | 计入所有 KV 头与 K、V 两份 |
| 算力最优词元参数比 | 20 | Chinchilla 最优每参数词元数 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/33-multihead-self-attention/code/main.py, phases/19-capstone-projects/33-multihead-self-attention/docs/en.md, phases/19-capstone-projects/34-transformer-block/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md, phases/05-nlp-foundations-to-advanced/10-attention-mechanism/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `d_model` 与 `n_heads` 报 `ValueError` | D 不能被 H 整除 | 选用能整除 D 的头数 H |
| `seq_len` 超出 `max_context_length` | 输入长度 T 大于预设掩码 | 截断保留最后 `context_length` 个词元 |
| 模型在预测下一词时作弊 | 忘记施加因果掩码 | 将上三角区域掩码为 `-inf` |
| Softmax 输出 `inf` 或 `NaN` | 对过大的数直接求 `exp` | 计算前先减去每行最大值 |
| 训练完全停滞不收敛 | 注意力分数未经缩放 | 除以 `sqrt(d_head)` |
| 深层堆叠网络训练发散 | 残差主干上使用了 Post-LN | 改用 Pre-LN 结构 |
| 权重绑定没有省下任何参数 | 复制了张量而非共享引用 | 直接将两者赋为同一参数对象 |
| 超出训练长度后输出崩坏 | 位置编码无法外推 | 改用增大底数缩放的 RoPE |

## 术语缩写
type: glossary
from: phases/07-transformers-deep-dive/03-multi-head-attention/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md

- **MHA**: 多头注意力（Multi-Head Attention），N 个查询头配 N 个 K/V 头。
- **MQA**: 多查询注意力（Multi-Query Attention），所有查询头共享一组 K/V 投影。
- **GQA**: 分组查询注意力（Grouped-Query Attention），更少的 K/V 头分组复制匹配 Q。
- **MLA**: 多头潜在注意力（Multi-head Latent Attention），将 K 与 V 压缩至低秩潜在空间。
- **RoPE**: 旋转位置编码（Rotary Position Embeddings），按位置旋转 Q 与 K 向量。
- **ALiBi**: 线性偏置注意力（Attention with Linear Biases），对注意力分数施加距离线性惩罚。
- **RMSNorm**: 均方根层归一化，省去均值中心化步骤的 LayerNorm。
- **KV cache**: 缓存在显存中的历史前缀词元 K、V 张量。

## 常见问答
type: qa
from: phases/07-transformers-deep-dive/02-self-attention-from-scratch/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/04-positional-encoding/docs/en.md, phases/07-transformers-deep-dive/03-multi-head-attention/docs/en.md, phases/07-transformers-deep-dive/12-kv-cache-flash-attention/docs/en.md

- **为什么要除以 sqrt(d_k)？** 较大维度的点积方差大，会使 Softmax 饱和并导致梯度消失。
- **为什么掩码中填入 -inf？** 因为 $\exp(-\infty) = 0$，保证未来位置分配到的权重严格为零。
- **为什么要叠加位置信息？** 自注意力本身具有排列不变性，打乱词序输出集合不变。
- **为什么现代模型偏爱 GQA？** 可按 $N/G$ 倍大幅削减 KV 缓存显存，同时几乎保留全部质量。
- **Flash Attention 是近似计算吗？** 不是，它通过维护滑动的 `(max, sum)` 统计量实现严格等价分块。

## 实践提示
type: tips
from: phases/19-capstone-projects/33-multihead-self-attention/docs/en.md, phases/19-capstone-projects/33-multihead-self-attention/code/tests/test_attention.py, phases/19-capstone-projects/34-transformer-block/docs/en.md, phases/19-capstone-projects/35-gpt-model-assembly/docs/en.md, phases/05-nlp-foundations-to-advanced/10-attention-mechanism/docs/en.md

- 单元测试验证注意力权重每行之和严格等于 1。
- 单元测试验证修改未来词元绝不会改变过去位置的输出。
- 随机初始化时预期交叉熵损失应接近 $\log(V)$。
- 装配好模型后逐层核对参数总数是否与参考模型吻合。
- 在 Softmax 之后与第二个 MLP 线性层之后两处放置 Dropout。
- 切勿直接把注意力权重图当作模型推理归因的证明。
