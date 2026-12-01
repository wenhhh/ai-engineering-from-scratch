# De la réalisation de l'attention personnelle à partir de zéro)

> Attention) Comme un tableau de recherche, chaque mot est question de qui est important pour moi?

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- Simplement avec NumPy de zéro à réaliser une réduction de points de concentration de attention Scaled Dot-Product Self-Attention), comprenant des requêtes key value projection et softmax 加权求和
- 构建多头注意力(Multi-Head Attention) Layer, décomposer attention头、并行计算注意力并拼接结果
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $\sqrt{d_k}$能避免 softmax 和
- 应用因果掩码(Causal Masking),将双向注意力转变为自归归(解码器式) attention

## 问题(Le problème)

Le réseau neural récurrent (RNN) est un système de traitement de mots par mots. Le système de traitement de mots n'est pas encore en mesure de résoudre le problème.

Le thème de l'attention de Bahdanau 2014 propose une solution: faire en sorte que le décodeur revieille chaque position du codeur, et décider quelles positions sont importantes pour les étapes en cours. Mais l'attention est toujours ajoutée au RNN.

L'attention est donnée à chaque position de la séquence pour être concentrée sur toutes les autres positions à la fois en même temps.

## 概念(Le concept)

### Les données de recherche de base de données (Analogie)

Arrêtez de penser à la recherche de données:

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

Chaque mot génère trois émetteurs:
- **查询（Query，Q）**Je suis à la recherche de quoi ?
- **键（Key，K）**Qu'est-ce que je contiens ?
- **值（Value，V）**Quand on est élu, que vous donnez-vous ?

查询与所有键的点积产生注意分数──分数高表示这个键匹配我的查询──这些分数给值分配权重,输出是值的加权和──

### Q、K、V 计算(Q, K, V Computation)

Chaque mot est intégré dans un ensemble de trois mots.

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

### Attention: la matrice de l'attention

 get tous les mots de Q、K、V 后, attention分数 de composer une matrice:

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

 observation requête par ligne de scan Toutes les clés: chaque ligne donne à tous les mots un fractionnement, le softmax va transformer le fractionnement en poids, le volume des textes ci-dessus est le mélange de poids de valeur

```figure
attention-matrix
```

### Pourquoi faire des écailles ?

À la hauteur$d_k$增长──若 $d_k = 64$En effet, les points peuvent atteindre plusieurs dizaines, et la solution est de faire avancer le softmax dans la zone de disparition de la gradience.$\sqrt{d_k}$Il y a une autre.

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

Cela permet de maintenir la valeur dans la limite de la température efficace de la douceur maximale.

### Softmax 将分数转为权重(Softmax Transforme les scores en poids)

Softmax va transformer le nombre de points d'origine en répartition de probabilité par ligne:

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

Aujourd'hui, chaque mot a un groupe de poids, ce qui signifie qu'il faut accorder beaucoup d'attention à chaque autre mot.

### 值的加权和(Sum de valeurs pondérées)

La sortie finale de chaque mot est la valeur de tous les vecteurs de plus et:

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(Péducteur complet)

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

Uzal一行公式表示:

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(Cachez-le)

```figure
iso-machine {"machine":"self-attention"}
```

### 第 1 步: de zéro réaliser Softmax(Étapes 1: Softmax à partir de zéro)

Softmax va transformer la valeur logique originale en probabilité.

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

### 第 2 步:缩放点积注意力(Étapes 2: Attention de produit à l'échelle de la dot)

核心函数 recevoir Q、K、V 矩阵, retourner l'attention de sortie et le poids de la矩阵。

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第 3 步:带学习投影的自注意力类(Étapes 3: classe d'auto-attention avec des projections apprises)

Construire un module complet d'auto-attention, avec une élargissement similaire à Xavier initiale Wq、Wk、Wv 权重矩阵。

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

### 第4 步: dans la phrase

Pour une phrase, créer une image, observer l'attention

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

### 第 5 步: utiliser ASCII 热力图可视化注意力(Étapes 5: Visualiser l'attention avec une carte thermique ASCII)

Pour le récapitulatif, rapide, rapide, distribué.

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

## 实际应用(Utilisez-le)

PyTorch de `nn.MultiheadAttention` achever notre fonction de construction, en plus d'augmenter la division et la production de projections:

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

关键区别在于:多头注意力并行运行多头注意力函数, chaque fonction utilise sa propre taille $d_k = d_{\text{model}} / n_{\text{heads}}$Les résultats sont ensuite complétés.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-attention-explainer.md`: à travers la base de données, recherche de type d'explication

## 练习(Les exercices)

1. 修改 `scaled_dot_product_attention`, recevoir une matrice de masque optionnelle, dans softmax avant de déterminer la position pour négatif sans fin ((c'est le mode de travail de masque de l'inconvénient)
2. De la réalisation de la multitude d'attention: va Q、K、V 拆为 `n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. Pour les deux phrases de même longueur, entrez la même phrase.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读(Profondir la lecture)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762): origine Transformer 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/): une description complète de l'architecture
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/): avec une explication de la réalisation de PyTorch
