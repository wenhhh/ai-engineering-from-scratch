# 位置编码:正弦、RoPE、ALiBi(位置编码 突状,ROPE,ALiBi)

> 注意力具有置换不变性――没有位置信号时",猫坐在床上"与"猫坐在床上"产生相同输出――三种算法解决这个问题,各自对位置的含义做出不同的选择――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题问题问题

缩放点积注意力无法感知顺序――注意力矩阵`softmax(Q K^T / √d) V`由两相似度计算.`X`,输出也以同样的方式打乱.注意力内部没有关心位置的机制.

对于词袋模型来说,这不是缺陷,但对于语言,代码,音频,视频等等序列的内容,这是致命的问题.

解决方案是以某种方式向嵌入式注入位置.

1. **绝对正弦编码（Absolute sinusoidal）**现在,我在里着.`sin/cos`简单,无需学习,但超出训练长度后的外推效果差异.
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**根据位置比例的角度旋转 Q、K 向量,直接在点积中编码*相对*位置──2026年的主流方案──
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**根据各个头脑的注意力分数的距离,

截至2026年,几乎所有前沿开放模型都使用RoPE:Llama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi──少数长上下文模型使用ALiBi或其现代变体──绝对正弦编码已成为历史方案──

## 概念:概念

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(绝对突弦形)

预计算形状为`(max_len, d_model)`固定矩阵`PE`其他:

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

然后在注意力前计算`X' = X + PE[:N]`△每维度是不同频率的正弦波,模型从相位模式学习读取位置──超过`max_len`模型只看到02047的位置,没有信息告诉它2048的位置会如何.

### 旋转位置嵌入 (RoPE)

旋转Q、K向量,而不是嵌入.$(2i, 2i+1)$其他:

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

对于位置`pos_k`关键应用相同的旋转.$q'_m \cdot k'_n$变成了关于$(m - n)$函数──即使旋转由绝对位置决定,**注意力分数也只取决于相对距离**这是一个巧妙的处境.

扩展 可缩放`base`没有必要重新训练即可外推至更长上下文──Llama 3 用这种方式从8K 扩展到128K 上下文──

### 线性偏置注意力

跳过嵌入技巧,直接对注意力分数加偏置:

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

其中$m_h$率是各个个单独的斜率,例如$1 / 2^{8h/H}$△近词元得到提升,远词元受到惩罚. 没有训练时间成本. 论文显示,其长度外推优于正弦编码,在原训练长度上与RoPE相当.

### 2026年如何选择?2026年选择什么?

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

由于它不需要改变结构,所以可以嵌入注意力,可以编码相对位置,而且`base`超参数长期下文微调提供了明确的调节手段.

```figure
rope-explorer
```

## 动手实现(建立它)

### 第1步:正弦编码(第一步:突状编码)

参见`code/main.py`△核心是4 行计算:

```python
def sinusoidal(N, d):
    pe = [[0.0] * d for _ in range(N)]
    for pos in range(N):
        for i in range(d // 2):
            theta = pos / (10000 ** (2 * i / d))
            pe[pos][2 * i]     = math.sin(theta)
            pe[pos][2 * i + 1] = math.cos(theta)
    return pe
```

在第一层注意力之前,将它添加到嵌入矩阵.

### 第2步:将RoPE应用于Q、K(步骤2:RoPE应用于Q,K)

,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

关键是对位置$m$和位置$n$它们的积分在每个坐标上得到$\cos((m-n) \cdot \theta_i)$由于,注意力不需要额外成本即可学习相对位置.

### 第3步:ALiBi斜率与偏置

```python
def alibi_bias(n_heads, seq_len):
    # slope_h = 2 ** (-8 * h / n_heads) for h = 1..n_heads
    slopes = [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
    bias = []
    for m in slopes:
        row = [[-m * abs(i - j) for j in range(seq_len)] for i in range(seq_len)]
        bias.append(row)
    return bias  # add to attention scores before softmax
```

将`bias[h]`加入到头`h`的`(seq_len, seq_len)`注意力分数矩阵上,再应用软max──

### 第4步:验证 RoPE 的相对距离性质(步骤4:验证 RoPE 的相对距离性质)

取两个随机向量`a, b`首先按`(pos_a, pos_b)`旋转,再按`(pos_a + k, pos_b + k)`旋转――两次积在浮点差异内必须一致――这正是RoPE的意义:它对绝对偏移不变,只有相对间距重要――

## 实际应用 (使用它)

火 2.5+ 在`torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`或`xformers`,在注意力内核中应用RoPE──

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**从4K扩展到16K+时,将`base`重新缩放为`base * (scale_factor)^(d/(d-2))`,我知道.
- **YaRN。**更智能插值,保留长上下文中的注意力.
- **LongRoPE。**微软在2024年提出,用进化搜索选择各维度缩小因子.
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置,再使用15B个词元微调,效果是意料地好.

## 交付成果(发送它)

参见`outputs/skill-positional-encoding-picker.md`△根据目标下文长度,外推需求和训练预算,为新模型选择编码策略.

## 练习(练习)

1. **简单。**在`max_len=512, d=128`下将正弦`PE`矩阵绘制为热力图――确认维度索引越大,条纹越宽的模式――
2. **中等。**实现NTK 感知 RoPE 缩放――使用长度 256 的序列训练微型语言模型,在长度 1024 下分别启用和禁用缩放进行测试,测量困惑度――
3. **困难。**在同一注意力模块中实现ALiBi和RoPE──使用长度512的序列在复制任务上训练4层变压器,测试时外推推至2048年,比较退化程度──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 位置编码（Positional encoding） | “告诉注意力顺序” | 添加到嵌入或注意力中、用于编码位置的任何信号。 |
| 正弦编码（Sinusoidal） | “最初的方案” | 将几何频率上的 `sin/cos` 加入嵌入；不能外推。 |
| 旋转位置嵌入（RoPE） | “旋转嵌入” | 按位置相关角度旋转 Q、K；点积编码相对距离。 |
| 线性偏置注意力（ALiBi） | “线性偏置技巧” | 向注意力分数添加 $-m \cdot \lvert i-j \rvert$；无需嵌入，外推出色。 |
| base | “RoPE 的调节参数” | RoPE 中的频率缩放量；增大它可在推理时扩展上下文。 |
| NTK 感知（NTK-aware） | “RoPE 缩放技巧” | 重缩放 `base`，避免上下文扩展时高频维度被挤压。 |
| YaRN | “更精巧的方案” | 逐维度插值与外推，保留注意力熵。 |
| 外推（Extrapolation） | “超出训练长度仍有效” | 位置方案能否在超出训练所见 `max_len` 后继续提供正确输出？ |

## 延伸阅读(进一步阅读)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762),我很喜欢你.
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864)们的生活
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409)没有什么可做.
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071)缩放方法:前沿 RoPE
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595)长上下文论文──
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753)微软的使用方法,也在实际应用部分引用.
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py)实现各类RoPE缩放方案的生产阶段:
