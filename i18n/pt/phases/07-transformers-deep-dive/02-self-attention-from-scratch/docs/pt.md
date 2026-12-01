# Desde o zero realizar auto-atenção (Self-Attention from Scratch)

> Atenção) Assim como um bloco de busca, cada palavra está em questão:

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Simplesmente usando NumPy desde zero para realizar um acréscimo de pontos de concentração de atenção (Scaled Dot-Product Self-Attention), incluindo consultas,
- 构建多头注意力(Multi-Head Attention) Layer, separação de atenção cabeça、并行计算注意力并拼接结果
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $\sqrt{d_k}$能避免 softmax 和
- 应用因果掩码(Causal Masking),将双向注意力转变为自归归(解码器式) atenção

## 问题(O problema)

循环神经网络 (RNN) (RNN) - sequência de processamento de palavras por palavra. Até o 50o 词元, a informação do 1o 词元 já foi comprimida 50 vezes.

O artigo de atenção de Bahdanau de 2014 propôs uma solução: deixar o descifrador rever a cada posição do codificador, e decidir quais são as posições importantes para os passos atuais. Mas a atenção ainda está no RNN. Em 2017, a atenção é tudo o que você precisa.

O próprio atenção faz com que cada posição da sequência esteja em uma única etapa de acompanhamento e que a atenção seja dada a todas as outras posições.

## 概念(O conceito)

### O analogia de busca de banco de dados)

Colocar atenção em uma base de dados de software

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

Cada palavra produz três átomos:
- **查询（Query，Q）**Estou à procura de quê?
- **键（Key，K）**O que é que eu contém?
- **值（Value，V）**Quando é escolhido, que informação posso fornecer?

查询与所有键的点积产生注意分数──分数高表示这个键匹配我的查询──这些分数给值分配权重,输出是值的加权和──

### Q、K、V 计算(Q, K, V Computação)

Cada palavra embutida em cada um dos três elementos é projetada através de três matrizes de pesos:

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

### A Matriz da Atenção

Depois de obter todos os termos Q、K、V 后, concentração de cada um dos elementos é uma matrizes:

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

Observar consulta por linha de varredura todas as chaves: cada linha dá a todas as palavras um fração, o softmax vai transformar o fração em peso, o valor do valor é o valor do aumento de peso misturado.

```figure
attention-matrix
```

### Por que é que é preciso escalonar?

É um grande número.$d_k$增长──若 $d_k = 64$O ponto de concentração pode atingir 10 pontos, e o ponto de concentração pode atingir 10 pontos.$\sqrt{d_k}$- Não.

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

Isso permite que o valor seja mantido no softmax e produzir uma escala eficaz.

### Softmax 将分数转为权重(Softmax Transforma as pontuações em Peso)

Softmax vai transformar o número original em distribuição de probabilidade por linha:

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

Agora cada palavra tem um grupo de peso, que significa que devemos investir muito atenção em cada palavra.

### 值的加权和(Suma ponderada dos valores)

A saída final de cada palavra é o valor de todos os vectores adicionados:

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(Pulseiro completo)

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

Utilize um formulário:

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(Construir)

```figure
iso-machine {"machine":"self-attention"}
```

### 第 1 步: desde zero implementar Softmax(Passo 1: Softmax a partir do zero)

Softmax vai transformar o valor lógico original (Logits) em probabilidade (概率) e subtrair o valor máximo que pode ser garantido de um número de valores de estabilidade (Logits).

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

### 第 2 步:缩放点积注意力(Étapes 2: Atenção escalada ponto-produto)

Função central recebe Q、K、V 矩阵, retornar atenção de saída e peso de矩阵。

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第 3 步:带学习投影的自注意力类(Passo 3: Classe de auto-atenção com projeções aprendidas)

Construir um módulo completo de auto-atenção, usando uma inicialização em acréscimo semelhante a Xavier Wq、Wk、Wv 权重矩阵──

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

### 第 4 步:在句子上运行(Passo 4: Execute em uma frase)

Para um artigo, "crear um modelo para integrar, observar o poder de atenção".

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

### 第 5 步: Use ASCII 热力图可视化注意力(Step 5: Visualizar a atenção com o heatmap ASCII)

A partir de agora, o sistema de controle de dados é mais rápido.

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

## 实际应用(Use It)

PyTorch `nn.MultiheadAttention` completar a função que construímos, também aumentou a divisão e a produção de projetos:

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

                                                                                                                                                                                                                                                              $d_k = d_{\text{model}} / n_{\text{heads}}$O modelo também se concentra em diferentes tipos de relações.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-attention-explainer.md`: através da base de dados procura de tipos de explicação de atenção

## 练习(Exercícios)

1. 修改 `scaled_dot_product_attention`, recebe um concejo de matrizes opcionais, em softmax, em que o concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo de um concejo (que de um concejo)
2. Desde zero realizando a atenção múltipla: vai Q、K、V   demolição `n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. Introdução de duas sentenças diferentes de igual comprimento na mesma AutoAttenção  Exemplo, comparar o modo de atenção.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读(Ler mais)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762):原始 Transformer 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/)O que é o "conjunto de um programa de televisão"?
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/):Please explain of Performance PyTorch  realizou
