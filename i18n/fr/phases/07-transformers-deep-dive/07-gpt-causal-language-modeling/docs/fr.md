# GPT:因果语言建模(GPT  Modélisation du langage de cause)

> BERT regarde les deux côtés, GPT juste regarder le passé.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT）
**Time:** ~75 分钟

## 问题(Le problème)

语言模型回答一个问题:给定前 `t-1`个词元,第 `t`Quelle est la probabilité de la distribution des mots ? En suivant ce signal, on peut obtenir chaque mot pour générer un modèle de texte.

Pour suivre une formation de bout en bout sur toute la séquence, chaque position doit être prédite uniquement par la position précédente.

Il est possible de trouver un élément de base dans le même système.`-inf`Après ces positions se transforment en 0, chaque position ne peut se concentrer que sur sa propre position et sur celle précédente.

GPT-1 (en 2018) ‒ GPT-2 (en 2019) ‒ GPT-3 (en 2020) ‒ GPT-4 (en 2023) ‒ GPT-5 (en 2025) ‒ Claude、 Lama、 Qwen、 Mistral、 DeepSeek、 Kimi, sont tous des transformateurs avec un seul cycle de transformation de base.

## 概念(Le concept)

![因果掩码形成三角注意力矩阵](../assets/causal-attention.svg)

### Le masque

给定长度为 $N$                 $N \times N$La réaction:

```math
M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}
```

Dans le softmax`M`Ajout à la concentration initiale$\exp(-\infty) = 0$, le poids de la position couverte est de zéro.

实现成本: une fois `torch.tril()`调用──计算耗时:纳秒── sur l'ensemble du domaine:无处不在──

### 三角形从何而来(D'où vient le triangle)

Il n'est pas mystérieux que l'attention soit la troisième amélioration de la moyenne précédente, tandis que le triangle ne fait que transformer la limite de la moyenne en une matrice.

**阶段 1：前缀平均。**Le résumé de la liste des résultats:$i$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $0 \ldots i$La valeur moyenne de la circulation est de`out[i] = X[:i+1].mean(0)`: le même calcul peut être effectué une fois par une même matrice:

```python
import numpy as np

A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

$A$La première$i$ comportement $[1/(i+1), \ldots, 1/(i+1), 0, \ldots, 0]$◊ Le zéro est la causalité de la ligne de l'angle.

**阶段 2：学习权重。**均平均认为每个过去词元同样相关──用学习到的分数矩阵 `S`│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │  │ │                                           `-inf`- Je suis en train de faire une petite histoire.`exp(-inf) = 0`- Le numéro de la liste:

```python
def softmax(x, axis):
    e = np.exp(x - np.max(x, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)

S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
out = A @ X
```

Les mêmes triangles, les mêmes lignes, les mêmes matrices, les mêmes matrices, les mêmes multiples.`-inf`Le masquerode n'est pas un nouveau mécanisme, il s'agit simplement de transformer le zéro élément de la phase 1 en softmax.

**阶段 3：内容相关权重。**阶段 2 中,`S`En train de fixer: peu importe le contenu du mot, position 7 à position 3 ont le même poids.`S = Q @ K.T / sqrt(d_k)`其他部分不变,掩码、softmax、矩阵乘法完全相同──

Trois étapes, un invariable: la ligne des trois côtés est multipliée par la séquence.

```figure
mask-derivation
```

### Il y a aussi des techniques de formation et de formation.

- En train, pour tout le monde.`(N, d_model)`序列做一次前向传播,计算 N 个交叉损失(每位置一个),求和并反向传播──沿序列并行,因此GPT 训练能够扩展:一次GPU 计算可处理单批 1M 个词元──

推理时逐词元生成──输入 `[t1, t2, t3]`Je l' ai reçu .`t4`, enregistreur`[t1, t2, t3, t4]`Je l' ai reçu .`t5`, enregistreur`[t1, t2, t3, t4, t5]`Je l' ai reçu .`t6` Key value缓存  KV Cache,第 12 课)`t1…tn`Le coût de la traduction est le même que celui de la production, et le code est également la cause du retard de tous les grands modèles linguistiques.

### 损失:错位一个词元(La perte  changement par changement)

给定词元 `[t1, t2, t3, t4]`- Le numéro de la liste:

- 输入:`[t1, t2, t3]`
- 目标:`[t2, t3, t4]`

Pour chaque position`i`计算 `-log P(target_i | inputs[:i+1])`, requiert et, c'est obtenir le croisement de l'ensemble du processus.

Chaque modèle de transformateur que vous avez entendu est un train de perte.

### 解码策略(Des stratégies de décoding)

Après l'entraînement, le choix est plus important que ce que les gens imaginent.

| 方法 | 作用 | 使用时机 |
|--------|--------------|-------------|
| 贪心（Greedy） | 每步取最大值位置 | 确定性任务、代码补全 |
| 温度（Temperature） | 逻辑值除以 T 后采样 | 创作任务；T 越高，多样性越强 |
| Top-k | 仅从概率最高的 k 个词元采样 | 去掉低概率尾部 |
| Top-p（核采样，Nucleus Sampling） | 从累计概率 ≥ p 的最小集合采样 | 2020 年后的默认方案，适应分布形状 |
| Min-p | 保留满足 `p > min_p * max_p` 的词元 | 2024 年后使用；比 top-p 更擅长排除长尾 |
| 推测解码（Speculative decoding） | 草稿模型提出 N 个词元，大模型验证 | 相同质量下延迟降低 2–3 倍 |

En 2026, la température de coupe de 0,7 min est la valeur raisonnable du modèle de puissance ouverte.

### GPT 配方为何有效(Qu'est-ce qui a fait fonctionner la "recipe GPT")

1. **仅解码器。**无编码器开销, attention à chaque étape avec FFN。
2. **扩展。**124M → 1.5B → 175B → 万亿──Chinchilla 扩展定律 (第13 课) vous dire comment花计算预算──
3. **上下文学习（In-Context Learning）。**Environ 6B13B 时涌现, le modèle n'a pas besoin de modifications, il est possible de suivre quelques exemples de modèle.
4. **RLHF。**基于 les préférences humaines, le modèle de formation initiale sera transformé en assistant de discussion.
5. **前置归一化、RoPE 与 SwiGLU。**让大规模训练保持稳定──

Depuis le GPT-2, la structure centrale n'a pas beaucoup changé. Des progrès intéressants se sont produits dans les formations de données, de taille et de post-training.

```figure
causal-mask
```

## 动手实现(Cachez-le)

### 第 1 步:因果掩码(Étapes 1: le masque de causalité)

参见 `code/main.py`, il faut une ligne:

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

En plus de la concentration, c'est le mécanisme.

### 第 2 步:两层类 GPT 模型(Étape 2: un modèle GPT à deux couches)

堆叠两个解码器模块(带掩码自注意力与FFN,没有交叉注意力)。添加词元嵌入、位置编码和反嵌入(Unembedding),后者与词元嵌入矩阵共享权重,这是GPT-2 以来的标准技巧──

### 第 3 步:端到端下一词元预测(Étapes 3: prédiction du prochain jeton, de bout en bout)

Dans le tableau de 20 mots, pour chaque position générer une valeur logique, il faut effectuer un contrôle de la rationalité.

### 第4 步:采样(Étapes 4: prélèvement d'échantillons)

实现贪心、温度、top-k、top-p、min-p──对固定提示词分行并比较输出──一个采样函数约10 行──

## 实际应用(Utilisez-le)

PyTorch 惯用写法 de l'année 2026:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")
tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")

prompt = "Attention is all you need because"
inputs = tok(prompt, return_tensors="pt")
out = model.generate(
    **inputs,
    max_new_tokens=64,
    temperature=0.7,
    top_p=0.9,
    do_sample=True,
)
print(tok.decode(out[0]))
```

 interne `generate()`执行前向传播,取最终位置逻辑值,采样下一词元并追加,然后重复──所有生产大语言模型推理技术(vLLM、TensorRT-LLM、llama.cpp、Ollama、MLX) ont réalisé le même cycle, et ont effectué une grande optimisation:

**GPT 与 BERT，各用一行解释：**GPT 预测 $P(x_t \mid x_{<t})$,BERT 预测 $P(x_{\text{masked}} \mid x_{\text{unmasked}})$                                                                                                                                                                                                                                                              

## 交付成果(Envoyez-le)

参见 `outputs/skill-sampling-tuner.md` Cette compétence est nécessaire pour la sélection des paramètres de nouvelles tâches de production, et indique quand déterminer le code de résolution.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, vérification softmax 后因果注意力矩阵为下三角──抽查第 3 行, elle ne devrait avoir de pouvoir que dans la 03 列──
2. **中等。**实现宽度为 4束搜索(Beam Search) ―― 在 10 个短提示词上比较beam-4与贪心的困惑度──束搜索总能胜出吗?
3. **困难。**实现推测解码: générer un projet avec un modèle à deux niveaux de type micro, un modèle à six niveaux de validation.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 因果掩码（Causal mask） | “三角形” | 向注意力分数添加上三角 `-inf` 矩阵，使位置 `i` 只看到位置 `≤ i`。 |
| 下一词元预测（Next-token prediction） | “损失” | 每个位置上，模型分布相对于真实下一词元的交叉熵。 |
| 自回归（Autoregressive） | “每次生成一个” | 将输出反馈为输入；只有训练时并行，生成时不并行。 |
| 逻辑值（Logits） | “softmax 前的分数” | 语言模型头在 softmax 前的原始输出，采样基于这些值。 |
| 温度（Temperature） | “创造力旋钮” | 逻辑值除以 $T$；$T \to 0$ 为贪心，$T \to \infty$ 为均匀分布。 |
| Top-p | “核采样” | 将分布截断为概率和 $\ge p$ 的最小集合，再从剩余部分采样。 |
| Min-p | “比 top-p 更好” | 保留满足 `p ≥ min_p × max_p` 的词元；截断阈值随分布尖锐程度适应。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本模型提出 N 个词元，大模型并行验证。 |
| 教师强制（Teacher forcing） | “训练技巧” | 训练时输入真实的前一词元，而非模型预测，是序列到序列语言模型的标准做法。 |

## 延伸阅读(Profondir la lecture)

- [Radford 等（2018）：通过生成式预训练改进语言理解（Improving Language Understanding by Generative Pre-Training）](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf):GPT-1:
- [Radford 等（2019）：语言模型是无监督多任务学习者（Language Models are Unsupervised Multitask Learners）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf):GPT-2:
- [Brown 等（2020）：语言模型是少样本学习者（Language Models are Few-Shot Learners）](https://arxiv.org/abs/2005.14165):GPT-3 avec le cours de littérature supérieure
- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)Le thème de la rédaction de la lettre
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):typ因果语言模型参考代码──
