# 从零实现自注意力 (自注意力)

> 注意力 (注意) 就像一张查找表,每个词语都在问谁对我重要?,并学习答案.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 仅使用NumPy 从零实现缩放点积自注意力(扩展点产品自注意力),包括查询,键,值投影和软max加权求和
- 构建多头注意力(多头注意力) 层,拆分注意力头、并行计算注意力并拼接结果
- 追踪注意力矩阵如何捕捉词元关系,解释为什么除以$\sqrt{d_k}$能避免软max 和
- 应用因果掩码(因果掩码),将双向注意力转变为自归(解码器式) 注意力

## 问题问题问题

循环神经网络 (RNN) 逐个词元处理序列. 到第50个词元时,第1个词元的信息已经被压缩了50次.长距离依赖被挤进固定大小的隐藏状态,这个瓶子无法通过增加LSTM门控彻底解决.

2014年巴哈达纳的注意力论文提出了补救办法:让解码器回看每个编码器位置,并决定哪些位置对当前步骤重要.但注意力仍然附加在RNN上.2017年注意力就是你需要的一切.

自注意让序列中的每个位置在一次并行步骤中关注所有其他位置――这使得变压器具有速度,扩展性和主导地位――

## 概念:概念

### 数据库查找类比 (数据库查找类比)

让注意力想象成软数据库查找:

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

每个词元产生三个向量:
- **查询（Query，Q）**我在找什么?
- **键（Key，K）**我包含什么?
- **值（Value，V）**被选中时,我提供什么信息?

查询与所有关键的点积产生注意分数. 分数高表示这个关键匹配我的查询.

### 计算 (Q,K,V计算)

每个词元嵌入 (嵌入) 都通过三个学习权重矩阵进行投影:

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

### 注意力矩阵 (注意力矩阵)

得到所有词元的Q、K、V 后,注意力分数组成一个矩阵:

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

观察查询逐行扫描所有键:每行给所有词元打分,软max 将分数转换为权重,上下文向量则是值的加权混合――

```figure
attention-matrix
```

### 为什么要缩放?

积分随维度$d_k$增长,若$d_k = 64$极速飞行员将其推进到消失的区域.$\sqrt{d_k}$,我知道.

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

这使得数值保持在软max 能产生有效梯度范围.

### 软max 将分数转为权重(软max将分数转换为权重)

软max将原始分数转换为每行概率分布:

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

现在每个词都有一组权重,表示应该对其他每个词投入多少注意力.

### 值的加权和(权重的价值总数)

每个词元的最终输出是所有值向量的加权和:

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(全管道)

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

用一行公式表示:

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(建立它)

```figure
iso-machine {"machine":"self-attention"}
```

### 第1步:从零实现软max(第一步:从零开始软max)

软max 将原始逻辑值 (Logits) 转为概率――减去最大值可保证数值稳定性――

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

### 第2步:缩放点积注意力(步骤2: 量化点产品注意力)

核心函数接收Q、K、V矩阵,返回注意力输出和权重矩阵.

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第3步:带学习投影的自注意力类 (步骤3:自注意课程与学习投影)

构建完整的自注意力模块,使用类似Xavier的缩写初始化Wq、Wk、Wv权重矩阵──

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

### 第4步:在句子上运行 (步骤4:用句子运行)

为了一个句子创建模拟嵌入,观察注意力权重.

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

### 第5步:使用ASCII热力图可视化注意力(第5步:用ASCII热图可视化注意力)

将注意力权重映射为字符,快速查看分布.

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

## 实际应用 (使用它)

皮托尔奇的`nn.MultiheadAttention`完成我们构建的功能,还增加了多个分拆和输出投影:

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

关键区别在于:多头注意力并行运行多个注意力函数,每个函数使用自己的大小为$d_k = d_{\text{model}} / n_{\text{heads}}$随着这个模式的发展,它可以同时关注不同类型的关系.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-attention-explainer.md`通过数据库查找类比解释注意力的提示词(Prompt)

## 练习(练习)

1. 修改`scaled_dot_product_attention`接收可选的掩码矩阵,在软max前将指定位置设为负无穷 (这是因果/解码器掩码工作方式)
2. 从零实现多头注意力:将Q、K、V 拆为`n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. 输入两个相同长度的不同句子, 自我注意力 实例,比较注意力模式.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读(进一步阅读)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762)转变器 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/)完整的架构
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)随着一个解释的逐行 PyTorch 实现
