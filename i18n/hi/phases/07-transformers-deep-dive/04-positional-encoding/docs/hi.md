# 位置编码:正弦、RoPE、ALiBi(स्थिति एन्कोडिंग  संधि, RoPE, ALiBi)

> ध्यान शक्ति के साथ परिवर्तन नहीं होता है। कोई स्थान संकेत नहीं होता है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题(प्रश्न)

缩放点积注意力无法感知顺序──注意力矩阵 `softmax(Q K^T / √d) V`द्वारा दो दो समानताएँ गणना।`X`ध्यान के अंदर कोई तंत्र नहीं है।

शब्दबैक मॉडल के लिए यह कोई कमी नहीं है, लेकिन भाषा, कोड, ध्वनि, वीडियो आदि की क्रमबद्धता से अर्थपूर्ण सामग्री के लिए यह घातक समस्या है।

 समाधान किसी न किसी तरह से इम्बेड इनपॉजिशन में है तीन समय के उत्तर इस प्रकार हैंः

1. **绝对正弦编码（Absolute sinusoidal）**(वस्वनी,2017) 将位置的`sin/cos`इसमें शामिल किया गया है। सरल, बिना सीखने की आवश्यकता है, लेकिन प्रशिक्षण की लंबाई से परे प्रभाव भिन्न है।
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**(Su,2021) ・ के अनुसार स्थान अनुपात के कोण पर घूर्णन Q、K 向量, सीधे में बिंदु积中编码* के संबंध में* स्थान──2026 मुख्य प्रवाह方案──
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**(Press, 2022) ◊ पूरी तरह से एम्बेड ऑपरेशन से बाहर निकलना, प्रत्येक ध्यान के लिए दूरी पर

截至2026年, लगभग सभी前沿 खुला मॉडल सभी RoPE:Llama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi── अल्पसंख्यक长上下文模型 ALiBi अथवा इसके आधुनिक परिवर्तनों का उपयोग करते हैं──绝对正弦编码已成为历史方案──

## 概念(कन्सेप्ट)

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(पूर्ण संक्षिप्त)

预计算形为 `(max_len, d_model)` के स्थिर रक्छा `PE`:

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

फिर ध्यान में ध्यान पूर्वक गणना`X' = X + PE[:N]` प्रत्येक आयाम भिन्न आवृत्ति के खण्डन तरंगों का होता है, मॉडल से चरण मोड सीखना `max_len`इस पर विफलता: मॉडल ने केवल 02047 की स्थिति देखी है, कोई जानकारी नहीं बता रही है कि 2048 की स्थिति कैसे होगी।

### 旋转位置嵌入 (RoPE)

旋转 Q、K向量,而不是嵌入──对对维度 $(2i, 2i+1)$:

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

            `pos_k`                                                                                                                                                                                                                                                              $q'_m \cdot k'_n$ सिर्फ के बारे में $(m - n)$का फ़ंक्शन── यहां तक कि घूर्णन से भी,**注意力分数也只取决于相对距离** यह एक चौंकाने वाली बात है

扩展 RoPE:可以缩放 `base`(NTK 感知方法、YaRN、LongRoPE), बिना पुनः प्रशिक्षण के即可外推至更长上下文──Llama 3 इस प्रकार से 8K 扩展至 128K 上下文──

### 线性偏置注意力 (ALiBi)

跳过嵌入技巧, सीधे ध्यान के लिए

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

उनमें से $m_h$                                                                                                                                                                                                                                                              $1 / 2^{8h/H}$近词元得到提升,远词元受到惩罚──没有训练时间成本──论文显示,其长度外推优于正弦编码,在原训练长度上与RoPE 相当──

### 2026 साल कैसे चुनें (What to pick in 2026)

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

RoPE 胜出 है क्योंकि यह संरचना को बदलने की जरूरत नहीं है, ध्यान में सम्मिलित किया जा सकता है, स्थान के सापेक्ष कोड कर सकते हैं, और `base`超参数长上下文微调 प्रदान करते हैं स्पष्ट विनियमन साधनों

```figure
rope-explorer
```

## 动手实现(यह निर्माण)

### 第 1 步:正弦编码(चरण 1: sinusidal एन्कोडिंग)

参见 `code/main.py`核心是4 行计算:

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

पहले ध्यान स्तर से पहले, इसे एम्बेड में जोड़ना होगा

### 第 2 步:将 RoPE 应用于 Q、K(चरण 2: RoPE Q, K पर लागू किया जाता है)

RoPE में Q、K 上就地操作──对对对维度:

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

关键是对位置 $m$की स्थिति$n$के के एक ही फ़ंक्शन पर उपयोग करते हैं।$\cos((m-n) \cdot \theta_i)$कारणों ः ध्यान बिना अतिरिक्त लागत के स्थान के प्रति सीखने योग्य है।

### 第 3 步:ALiBi 斜率与偏置(चरण 3: ALiBi ढलान और पूर्वाग्रह)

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

`bias[h]`आगे बढ़कर`h``(seq_len, seq_len)`ध्यान शक्ति अनुपात पर, पुनः लागू सॉफ्टमैक्स

### 第 4 步:验证 RoPE का सापेक्ष दूरी प्रकृति(चरण 4: RoPE के सापेक्ष दूरी गुण की पुष्टि करें)

                                                                                                                                                                                                                                                              `a, b`, पहले按 `(pos_a, pos_b)`旋转,再按 `(pos_a + k, pos_b + k)`旋转── दो बिंदुओं को एक साथ होना चाहिए। यह रोपी के अर्थ में हैः यह पूर्ण विकृति के प्रति अपरिवर्तित है, केवल सापेक्ष अंतर महत्वपूर्ण है।

## 实际应用(इसे उपयोग करें)

PyTorch 2.5+ `torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`या `xformers`, ध्यान में内核 में RoPE को लागू करना

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**4K से 16K+ तक विस्तार `base`重新缩放为 `base * (scale_factor)^(d/(d-2))`
- **YaRN。**अधिक बुद्धिमान की सम्मिलित मूल्य, लंबे समय तक ध्यान रखना
- **LongRoPE。**माइक्रोसॉफ्ट ने 2024 में प्रस्तावित किया, उन्नत खोज के साथ प्रत्येक आयाम संक्षिप्त कारक का चयन करें।
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置, पुनः प्रयोग 15B 个词元微调, परिणाम अप्रत्याशित地好──

## 交付成果(जहाज यह)

参见 `outputs/skill-positional-encoding-picker.md` इस कौशल को लक्ष्य पर आधारित निम्न की लंबाई, आवश्यकताओं और प्रशिक्षण बजट पर आधारित, नए मॉडल के लिए कोडिंग रणनीति का चयन करें

## 练习(अनुশীলन)

1. **简单。**`max_len=512, d=128`下将正弦 `PE`矩阵绘制为热力图──确认维度索引越大,条纹越宽的模式──
2. **中等。**实现 NTK 感知 RoPE 缩放──长度 256 के क्रम क्रम प्रशिक्षण लघु भाषा मॉडल, 长度 1024 下分别启用与禁用缩放进行测试,测量困惑度──
3. **困难。**एक ही ध्यान के मॉड्यूल में ALiBi तथा RoPE को प्राप्त करना।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762):原始正弦编码──
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864): रोपे 论文。
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409). . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071): अग्रिम रोपे 缩放方法──
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595)मेटा के लामा 2 长上下文论文──
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753):Phi-3-Long प्रयोग की Microsoft विधि, भी व्यावहारिक अनुप्रयोग भाग में उद्धृत किया गया है
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py): विभिन्न प्रकार के रोपे संकुचित कार्यक्रमों (默认、线性、动态、YaRN、LongRoPE、Llama-3) के उत्पादन स्तरों को प्राप्त करना
