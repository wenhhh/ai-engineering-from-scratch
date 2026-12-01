# 完整变压器:编码器与解码器(全变压器 编码器 +解码器)

> 注意力是主要角落,残差,归结,前网络和交叉注意力等其他部分,使它能够深度堆积的支结构.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题问题问题

单一注意层是特征提取器,而不是模型. 每层一次矩阵乘法不足以提供语言任务所需的容量.

2017年瓦斯瓦尼的论文整合了六项设计决策,将一个注意层变成可堆叠的模块.

本课讲解这副骨架――后课分别细化:第06课讲编码器,第07课讲解码器,第08课讲编码器解码器――

## 概念:概念

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### 六个组成部分 (六个部分)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE(现代) 或正弦编码(经典) 注入位置──
2. **自注意力（Self-Attention）。**每个位置关注其他所有位置.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机:`W_2 · activation(W_1 · x)`默认扩展比例为4×──
4. **残差连接（Residual Connection）。** `x + sublayer(x)`没有它,超过6层后层就会消失.
5. **层归一化（Layer Normalization）。** `LayerNorm`或现代的`RMSNorm`稳定残差流――
6. **交叉注意力（Cross-Attention，仅解码器）。**查询来自解码器,键和值来自编码器输出.

观察向量流经一个模块:注意力跨位置混合信息,残差将其向前传递,FFN 执行变换,归结保持流的稳定──

```figure
transformer-block
```

### 编码器模块,供BERT、T5 编码器使用(编码器块 (BERT,T5编码器使用))

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

编码器是双向的,没有掩盖,所有的位置都能看到所有的位置.

### 解码器模块,供 GPT、T5 解码器使用(解码器块 (由 GPT,T5解码器使用))

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

解码器每块有三个子层.中间的交叉注意力是编码器流向解码器的唯一位置.

### 前置与后置归一化 (前规则对后规则)

原始论文涉及的比较是`x + sublayer(LN(x))`与`LN(x + sublayer(x))`△后置归结在2019年前后失去青,因为没有精细预热就难以训练深层网络──前置归结(子层*之前*应用`LN`) 是2026年默认方案:Llama、Qwen、GPT-3+、Mistral 都使用它.

### 2026 年的现代化模块 (现代化模块)

瓦斯瓦尼 2017 使用 LayerNorm 与 ReLU──现代技术将两者都替换──生产模块的实际配置如下:

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归归一化(根平均方体正常化,RMSNorm) 删除LayerNorm的平均值中心化,少一次减法,节省计算,且实测至少同样稳定──在Llama、PaLM 和 Qwen 论文中,SwiGLU(`Swish(W1 x) ⊙ W3 x`困惑度稳定改善约0.5点.

### 参数量(参数数数量)

对于`d_model = d`、FFN 扩展比例为`r`的一个模块:

- 鱼类`4 · d²`投影的时间
- 鱼类:`3 · d · (r · d)`≈ ≈`3rd²`
- 归一化:可忽略

在`d = 4096, r = 2.6, layers = 32`总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数,加上约1B的嵌入层和输出头参数(128K词表 × 4096,非共享权重),总计接近公布的8B──真实模型使用GQA(更小的K 和 V 投影) 与更宽的FFN(`r = 3.5`),将从注意力转移到FFN,但总量仍然接近8B──

## 动手实现(建立它)

### 第1步:基础模块(第一步:建筑块)

使用第3课的微型`Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`减平均值,除标准差.
- `rms_norm(x, eps=1e-6)`平均值不减:除以均根,不减均值.
- `gelu(x)`与`silu(x) * W3 x`没有什么可言.
- `ffn_swiglu(x, W1, W2, W3)`,我知道.
- `encoder_block(x, params)`与`decoder_block(x, enc_out, params)`,我知道.

完整连接见`code/main.py`,我知道.

### 第2步:连接两层编码器与两层解码器(第二步:连接一个2层编码器和一个2层解码器)

将模块堆叠,将编码器输出传入解码器的每个交叉注意力层――在输出投影前添加最终层归结――

```python
def encode(tokens, params):
    x = embed(tokens, params.emb) + sinusoidal(len(tokens), params.d)
    for block in params.encoder_blocks:
        x = encoder_block(x, block)
    return x

def decode(target_tokens, encoder_out, params):
    x = embed(target_tokens, params.emb) + sinusoidal(len(target_tokens), params.d)
    for block in params.decoder_blocks:
        x = decoder_block(x, encoder_out, block)
    return x
```

### 第3步:在玩具示例上执行前向传播(步骤3:在玩具示例上运行前)

输入 6 个词元的源序列和 5 个词元的目标序列.`(5, vocab)`◎不进行训练,本课关注结构而不是损失.

### 第4步:换入RMSNorm与SwiGLU(步骤4:换成RMSNorm +SwiGLU)

将LayerNorm 和 ReLU-FFN 替换为RMSNorm 和 SwiGLU,确认形状仍然匹配――一次函数替换即可完成2026年式现代化――

## 实际应用 (使用它)

鱼/TF 的参考实现是`nn.TransformerEncoderLayer`,我知道.`nn.TransformerDecoderLayer`△但大多数2026年生产代码自行实现模块,因为:

- 闪光注意力在注意力内部调调,而不是通过`nn.MultiheadAttention`,我知道.
- 标准库参考实现没有GQA/MLA。
- 鱼的默认配置不是

拥抱脸的`transformers`有值得阅读的清晰参考模块:`modeling_llama.py`是2026年典型的仅解码器模块,约500 行,值得一遍阅读.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

仅解码器在语言领域胜出,因为它扩展最直接,兼顾理解与生成.

## 交付成果(发送它)

参见`outputs/skill-transformer-block-reviewer.md`◎该技能对照 2026年默认配置审查新变压器 模块实现,标出缺失部分 ◎前置归结,RoPE、RMSNorm、GQA、FFN 扩展比例)

## 练习(练习)

1. **简单。**在`d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算编码_区块的参数──实现模块,并使用 `sum(p.numel() for p in block.parameters())`验证.
2. **中等。**从后置归结换到前置归结――初始化两者,随机输入下测量堆积12层后的激活范数――后置归结应爆炸,前置归结应保持有界限――
3. **困难。**在玩具复制任务上实现四层编码器解码器逆序复制`x`后,损失是否降低?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 模块（Block） | “一个 Transformer 层” | 归一化、注意力、归一化、FFN 的堆叠，外包残差连接。 |
| 残差（Residual） | “跳跃连接” | 输出 `x + f(x)`，使梯度能流过深层堆叠。 |
| 前置归一化（Pre-norm） | “先归一化，而非后归一化” | 现代方案 `x + sublayer(LN(x))`，无需复杂预热即可训练更深网络。 |
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 除以均方根，少一次操作，实测稳定性相同。 |
| SwiGLU | “大家都换用的 FFN” | `Swish(W1 x) ⊙ W3 x → W2`，语言模型困惑度优于 ReLU/GELU。 |
| 交叉注意力（Cross-attention） | “解码器如何看到编码器” | Q 来自解码器、K/V 来自编码器输出的 MHA。 |
| FFN 扩展比例（FFN expansion） | “中间 MLP 有多宽” | 隐藏大小与 d_model 之比，通常为 4（LayerNorm）或 2.6（SwiGLU）。 |
| 无偏置（Bias-free） | “去掉 +b 项” | 现代技术栈在线性层省略偏置；困惑度略有改善，模型更小。 |

## 延伸阅读(进一步阅读)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745)深层网络中前置归结为何优于后置归结为何.
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)没有任何问题.
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202)们都在着.
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 年典型仅解码器模块──
