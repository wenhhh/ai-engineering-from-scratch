# 零实现自注意力 (स्वयं का ध्यान शून्य से)

> ध्यान (attention) जैसे एक खोज तालिका, प्रत्येक शब्द में प्रश्न है कि मेरे लिए कौन महत्वपूर्ण है?

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  केवल NumPy से शून्य से प्राप्त करने के लिए संक्षिप्त बिंदु से  ध्यान से  स्केलेड डॉट-प्रोडक्ट सेल्फ-अटेंशन), जिसमें पूछताछ  कीव  मूल्य पर विचार और softmax  अधिक अधिकार  और
- 构建多头注意力(Multi-Head Attention) परत, डिवीजन ध्यान ध्यान头、并行计算注意力并拼接结果
-  ट्रैकिंग ध्यान केंद्रित रक्शंस कैसे शब्दों के संबंध को पकड़ने के लिए, व्याख्या क्यों अलग करने के लिए $\sqrt{d_k}$能避免 softmax 和
- 应用因果掩码(कारणात्मक मुखौटा),将双向注意力转变为自归归(解码器式) ध्यान

## 问题(प्रश्न)

循环神经网络 (RNN) ⇒ प्रतिशब्द संसाधित क्रम ⇒ 50 个词元 तक, प्रथम 个词元 की जानकारी 50 बार संपीड़ित हो चुकी है ⇒ लंबी दूरी पर निर्भरता को स्थिर आकार की छिपी हुई स्थिति में निचोड़ दिया गया है, यह बोतल ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒    ⇒ ⇒                                                                                                                                                                   

2014 के बहदानु के ध्यान के लेख में एक उपाय प्रस्तावित किया गया थाः प्रत्येक एडिटर की स्थिति को फिर से देखें, और यह तय करें कि वर्तमान चरणों के लिए कौन से स्थान महत्वपूर्ण हैं। लेकिन ध्यान अभी भी आरएनएन के ऊपर है। 2017 में ध्यान वह सब कुछ है जिसकी आपको आवश्यकता है। ध्यान वह सब है जिसकी आपको आवश्यकता है।

अपने ध्यान को क्रम में प्रत्येक स्थान पर एक साथ चलने वाले चरण में अन्य सभी स्थानों पर ध्यान केंद्रित करने में सक्षम बनाता है।

## 概念(कन्सेप्ट)

### 数据库查找类比(डेटाबेस खोज एनालॉग)

ध्यान कल्पना को सॉफ्ट डेटाबेस में खोजेंः

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

प्रत्येक शब्द उत्पन्न तीन स्तंभोंः
- **查询（Query，Q）**मैं क्या खोज रहा हूँ?
- **键（Key，K）**मैं क्या शामिल है?
- **值（Value，V）** जब मैं चुना जाता हूँ, तो मैं क्या जानकारी देता हूँ?

查询与所有键的点积产生注意分数──分数高表示这个键匹配我的查询──这些分数给值分配权重,输出是值的加权和──

### Q、K、V 计算(Q, K, V गणना)

प्रत्येक शब्द में सम्मिलित होते हैं, तीन प्रकार के पाठों के माध्यम से,

```text
输入嵌入（n 个词元的序列，每个词元为 d 维）：

  X = [x1, x2, x3, ..., xn]       形状： (n, d)

三个权重矩阵：

  Wq  形状： (d, dk)
  Wk  形状： (d, dk)
  Wv  形状： (d, dv)

投影：

  Q = X @ Wq    形状： (n, dk)      每个词元的查询
  K = X @ Wk    形状： (n, dk)      每个词元的键
  V = X @ Wv    形状： (n, dv)      每个词元的值
```

单个词元的示意如下:

```text
             Wq
  x_i ------[*]------> q_i    "我在找什么？"
       |
       |     Wk
       +----[*]------> k_i    "我包含什么？"
       |
       |     Wv
       +----[*]------> v_i    "我提供什么？"
```

### ध्यान शक्ति (ध्यान मैट्रिक्स)

 get सभी शब्दों के Q、K、V 后, ध्यान分数 एक रैंक का गठन करेंः

```text
Scores = Q @ K^T    形状： (n, n)

              k1    k2    k3    k4    k5
        +-----+-----+-----+-----+-----+
   q1   | 2.1 | 0.3 | 0.1 | 0.8 | 0.2 |   <- q1 对各个键的关注程度
        +-----+-----+-----+-----+-----+
   q2   | 0.4 | 1.9 | 0.7 | 0.1 | 0.3 |
        +-----+-----+-----+-----+-----+
   q3   | 0.2 | 0.6 | 2.3 | 0.5 | 0.1 |
        +-----+-----+-----+-----+-----+
   q4   | 0.9 | 0.1 | 0.4 | 1.7 | 0.6 |
        +-----+-----+-----+-----+-----+
   q5   | 0.1 | 0.3 | 0.2 | 0.5 | 2.0 |
        +-----+-----+-----+-----+-----+

每一行：一个词元对整个序列的注意力
```

观察查询逐行扫描所有键: प्रत्येक पंक्ति सभी शब्दों को打分,softmax 将分数转换为权重,上下文向量则是值的加权混合──

```figure
attention-matrix
```

### क्यों छोटा करना है?

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $d_k$增长──若 $d_k = 64$, बिंदुओं को दस तक पहुंच सकता है, नरम अधिकतम को गायब क्षेत्र में धकेल सकता है।$\sqrt{d_k}$

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

यह संख्यात्मक मान को नरम अधिकतम के भीतर बनाए रखने के लिए प्रभावी डिग्री का उत्पादन कर सकता है।

### सॉफ्टमैक्स 将分数转为权重( सॉफ्टमैक्स स्कोर को वजन में बदल देता है)

सॉफ्टमैक्स मूल अंक संख्या प्रति पंक्ति की संभावना वितरण में परिवर्तित करेगाः

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

अब प्रत्येक शब्द का एक समूह है, जो अन्य प्रत्येक शब्द पर कितना ध्यान देना चाहिए।

### 值的加权和(वजनित मानों का योग)

प्रत्येक शब्द का अंतिम आउटपुट सभी मानों के गुणों और गुणों का है:

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(पूरी पाइपलाइन)

```mermaid
flowchart LR
  X["X（输入）"] --> Q["Q = X · Wq"]
  X --> K["K = X · Wk"]
  X --> V["V = X · Wv"]
  Q --> S["Q · Kᵀ / √dk"]
  K --> S
  S --> SM["softmax"]
  SM --> WS["加权和"]
  V --> WS
  WS --> O["输出"]
```

उपयोग करें

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(यह निर्माण)

```figure
iso-machine {"machine":"self-attention"}
```

### 第 1 步: शून्य से सॉफ्टमैक्स को प्राप्त करना

Softmax मूल तर्कात्मक मूल्य (लॉग) को概率 में परिवर्तित करेगा।

```python
import numpy as np

def softmax(x):
    shifted = x - np.max(x, axis=-1, keepdims=True)
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)

logits = np.array([2.0, 1.0, 0.1])
print(f"logits:  {logits}")
print(f"softmax: {softmax(logits)}")
print(f"sum:     {softmax(logits).sum():.4f}")
```

### 第 2 步:缩放点积注意力(चरण 2: स्केल किया गया बिंदु-उत्पाद ध्यान)

核心 फ़ंक्शन Q、K、V 矩阵 को प्राप्त करता है, ध्यान आउटपुट और वजन矩阵 को लौटता है

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第3 步:带学习投影的自注意力类(चरण 3: सीखने वाली प्रक्षेपणों के साथ स्व-ध्यान वर्ग)

् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ्

```python
class SelfAttention:
    def __init__(self, d_model, dk, dv, seed=42):
        rng = np.random.default_rng(seed)
        scale = np.sqrt(2.0 / (d_model + dk))
        self.Wq = rng.normal(0, scale, (d_model, dk))
        self.Wk = rng.normal(0, scale, (d_model, dk))
        scale_v = np.sqrt(2.0 / (d_model + dv))
        self.Wv = rng.normal(0, scale_v, (d_model, dv))
        self.dk = dk

    def forward(self, X):
        Q = X @ self.Wq
        K = X @ self.Wk
        V = X @ self.Wv
        output, weights = scaled_dot_product_attention(Q, K, V)
        return output, weights
```

### 第 4 步:在句子上运行(चरण 4: इसे एक वाक्य पर चलाएं)

एक वाक्य में, ध्यान के अधिकार को ध्यान में रखते हुए,

```python
sentence = ["The", "cat", "sat", "on", "the", "mat"]
n_tokens = len(sentence)
d_model = 8
dk = 4
dv = 4

rng = np.random.default_rng(42)
X = rng.normal(0, 1, (n_tokens, d_model))

attn = SelfAttention(d_model, dk, dv, seed=42)
output, weights = attn.forward(X)

print("Attention weights (each row: where that token looks):\n")
print(f"{'':>6}", end="")
for token in sentence:
    print(f"{token:>6}", end="")
print()

for i, token in enumerate(sentence):
    print(f"{token:>6}", end="")
    for j in range(n_tokens):
        w = weights[i][j]
        print(f"{w:6.3f}", end="")
    print()
```

### 第 5 步: ASCII के साथ 热力图可视化注意力(चरण 5: ASCII हीटमैप के साथ ध्यान को दृश्यमान करें)

ध्यान शक्ति पुनःचित्रण वर्णों में, शीघ्र查看分布

```python
def ascii_heatmap(weights, tokens, chars=" ░▒▓█"):
    n = len(tokens)
    print(f"\n{'':>6}", end="")
    for t in tokens:
        print(f"{t:>6}", end="")
    print()

    for i in range(n):
        print(f"{tokens[i]:>6}", end="")
        for j in range(n):
            level = int(weights[i][j] * (len(chars) - 1) / weights.max())
            level = min(level, len(chars) - 1)
            print(f"{'  ' + chars[level] + '   '}", end="")
        print()

ascii_heatmap(weights, sentence)
```

## 实际应用(इसे उपयोग करें)

पिटॉर्च की `nn.MultiheadAttention` हमने निर्माण कार्य को पूरा किया, हमने कई अलग-अलग और आउटपुट प्रोजेक्ट्स को बढ़ायाः

```python
import torch
import torch.nn as nn

d_model = 8
n_heads = 2
seq_len = 6

mha = nn.MultiheadAttention(embed_dim=d_model, num_heads=n_heads, batch_first=True)

X_torch = torch.randn(1, seq_len, d_model)

output, attn_weights = mha(X_torch, X_torch, X_torch)

print(f"Input shape:            {X_torch.shape}")
print(f"Output shape:           {output.shape}")
print(f"Attention weight shape: {attn_weights.shape}")
print(f"\nAttn weights (averaged over heads):")
print(attn_weights[0].detach().numpy().round(3))
```

关键区别在于:多头注意力并行运行多头注意力函数, प्रत्येक फ़ंक्शन अपने स्वयं के आकार का उपयोग करता है $d_k = d_{\text{model}} / n_{\text{heads}}$Q、K、V 投影, इसके बाद拼接结果── यह मॉडल को एक ही समय में विभिन्न प्रकार के संबंधों पर ध्यान केंद्रित करने देता है──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-attention-explainer.md`: डेटाबेस के माध्यम से खोजें क्लासेस व्याख्या ध्यान देने के लिए सुझाव शब्द( शीघ्र)

## 练习(अनुশীলन)

1. 修改 `scaled_dot_product_attention`, स्वीकार करने के लिए चयनित छिपा हुआ रैंक, softmax में पूर्व निर्धारित स्थान के लिए नकारात्मक अनंत सेट होगा ((यह कारण /解码器 छिपा हुआ काम करने का तरीका है)
2.                                                                                                                                                                                                                                                               `n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. एक ही लंबाई के दो अलग-अलग वाक्य में प्रवेश करना SelfAttention  उदाहरण, ध्यान मोड की तुलना करें  कौन से परिवर्तन होते हैं? कौन से नहीं होते हैं?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读( आगे पढ़ना)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762):原始 ट्रांसफार्मर 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/): पूर्ण संरचना का उत्कृष्ट दृश्यात्मक व्याख्या
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/): साथ ही व्याख्या के प्रति चरण PyTorch 实现
