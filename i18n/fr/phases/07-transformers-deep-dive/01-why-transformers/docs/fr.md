# Pourquoi choisir Transformateur:RNN 的问题(Pourquoi Transformateurs  Les problèmes avec les RNN)

> RNN 逐个处理词元(Token),Transformer 同时处理所有词元──This one architecture选择改变了2017年后深度学习(Deep Learning,DL)的所有扩展曲线──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 · 09（序列到序列），阶段 5 · 10（注意力机制）
**Time:** ~45 分钟

## 问题(Le problème)

Avant 2017, les modèles de langages, traductions et séquences de voix les plus avancés du monde étaient le réseau de mémoire à court terme (LSTM) et le système de mémoire à court terme (Gated Recurrent Unit, GRU) et leur statut était équivalent à celui de l'imageNet.

Elles ont trois faiblesses mortelles.`t+1`需要词元 `t`La longueur d'une séquence de mots de 1,024 signifie qu'il faut effectuer 1,024 étapes en série sur une GPU de 1,000,000 fois de calcul de points de débit par cycle. Le matériel est conçu pour la longueur de la séquence, mais la longueur de la séquence augmente avec la longueur de la séquence.

梯度消失 (→ Gradients de disparition) signifie que les informations précédentes ont déjà été transformées en 50 phrases.

L'état caché de la largeur fixe signifie que, avant que le décodeur ne voie tout contenu, le décodeur doit compresser l'ensemble de la séquence source en un seul volume.

Le thème de 2017  Attention est tout ce dont vous avez besoin (Attention est tout ce dont vous avez besoin) propose un programme stimulant: éliminer complètement le cycle : faire en sorte que chaque position s'occupe de toutes les autres positions : utiliser une grande formation de multiplication de matrices plutôt que de 1,024 opérations en série :

En 2026, ce programme est devenu le principal de tous les modèles: langage: GPT-5 ‧Claude 4 ‧ Llama 4) ‧ vidéo ‧ ViT、 DINOv2、 SAM 3) ‧ sondage ‧ Sourire ‧ Biologie ‧ AlphaFold 3) ‧机器人 ‧ RT-2 ‧ Les mêmes modèles, les mêmes entrées et les mêmes.

## 概念(Le concept)

![RNN 串行计算与 Transformer 并行注意力对比](../assets/rnn-vs-transformer.svg)

**循环构成瓶颈。**RNN 计算 $h_t = f(h_{t-1}, x_t)$Chaque étape dépend de l'étape précédente, ne peut pas être$h_4$Il y a une autre$h_5$ Les GPU modernes possèdent plus de 10 000 cœurs de traitement, ce qui gaspille 99% des ressources de calcul des puces.

**注意力相当于广播。**Autosouciance (auto-attention)$(i, j)$计算 `output_i = sum_j(a_ij * v_j)`◊ Toute la N×N attention réaction passe par une seule masse réaction multiplicative remplie.

**加速并非固定倍数。**La différence est$O(N)$Avec $O(1)$En fait, le même matériel, N=512 时, Transformer Chaque tour entraîne rapidement 510 fois; la différence augmente avec la longueur de la séquence jusqu'à ce qu'elle frappe l'attention.$O(N^2)$Le flash attention résolut ce problème, voir le chapitre 12.

**Transformer 的代价。**Attention à la mémoire$O(N^2)$扩展──2K 上下文没有问题;128K 上下文则需要滑窗旋转位置嵌入(Rotary Position Embedding,RoPE) 外推、Flash Attention 分块或线性注意力变体──循环结构的时间和内存均为$O(N)$;Transformateur 权衡时间与内存, re passage并行收回时间成本──

**归纳偏置的变化。**RNN 假设局部性和近期信息更重要──Transformer ne fait pas ce genre de hypothèse, chaque position peut participer à l'attention── Transformer 需要更多数据才能训练好,但数据充足后能扩展更远──Chinchilla(2022) Il a été formalisé:

```figure
rnn-vs-parallel
```

## 动手实现(Cachez-le)

Il ne s'agit pas d'un réseau neuronal, mais d'un système numérique qui ressemble à un cœur de boîtier, vous permettant de ressentir la différence sur un ordinateur portable.

### 第 1 步:测量串行深度(Étapes 1: Mesurer la profondeur de série)

参见 `code/main.py` Nous construisons deux fonctions: une pour le code de la séquence pour la chaîne de complément, comme RNN; l'autre pour le code de la séquence pour la séquence de complément, comme l'attention, comme la propagation.

```python
def rnn_style(xs):
    h = 0.0
    for x in xs:
        h = 0.9 * h + x   # can't parallelize: h depends on previous h
    return h

def attention_style(xs):
    return sum(xs) / len(xs)  # every x is independent
```

Nous avons mesuré la séquence de 100 000 éléments au maximum.$O(N)$, utilisez un seul CPU 流水线── même dans le Python pur, la longueur ≥ 1000 时注意式归约也更快,因为 Python `sum()`Il n'y a pas de détail à chaque étape.

### 第 2 步:计算理论操作数(Étapes 2: compter les opérations théoriques)

两个算法都执行 N 次加法──区别是*依赖深度*: 下一步开始前必须串行执行多少次操作──RNN深度 = N──注意力采用树形归约时深度 = log(N),采用并行扫描时为1──决定 GPU 时间是深度,而不是操作数──

### 第 3 步:实测长序列扩展情况(Étapes 3: échelle empirique sur de longues séquences)

Nous imprimons des graphiques, des images et des images.$O(N)$差距── Dans le Mac notebook de 2026 , moins de 1000 éléments sont en séquence rapide à mesurer; 100 000 éléments sont présentés en analyse linéaire claire── en se développant à 16 384 mots Transformer, et comparé à 12 niveaux LSTM d'équivalence, nous pouvons comprendre pourquoi le temps d'entraînement réel est devenu un obstacle en 2016.

## 实际应用(Utilisez-le)

2026 année encore adaptée à la sélection RNN

| 情形 | 选择 |
|-----------|------|
| 流式推理，每次一个词元，恒定内存 | RNN 或状态空间模型（State-Space Model，SSM），如 Mamba、RWKV |
| 极长序列（>1M 个词元），注意力内存爆炸 | 线性注意力、Mamba 2、Hyena |
| 没有矩阵乘法加速器的边缘设备 | 深度可分离 RNN 的每瓦浮点运算性能仍占优 |
| 其他情形（训练、批量推理、最大 128K 上下文） | Transformer |

Mamba等 état spatial model (SSM) est en fait une RNN structurée par paramétrage, et possède deux avantages:$O(N)$Les techniques de sélection de la sélection de la sélection de la sélection de la sélection sont utilisées pour la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de la sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sélection de sé

## 交付成果(Envoyez-le)

参见 `outputs/skill-architecture-picker.md` Cette compétence, en fonction de la longueur, du volume et du budget de formation, est utilisée pour la sélection de la structure des problèmes de nouvelle séquence.

## 练习(Les exercices)

1. **简单。**取 `code/main.py`Le centre`rnn_style`, le volume de l'état caché est remplacé par la longueur 64 de l'état caché est le volume, la nouvelle mesure, la série de vente avec la longueur de l'état caché est augmenté combien ?
2. **中等。**Utilisation pure Python pour réaliser le suivi et le suivi de l'analyse de Hillis-Steele.
3. **困难。**La longueur de la séquence est de 64 à 65 536, mesurant le temps passé à dessiner et à expliquer la forme de la courbe.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 循环（Recurrence） | “RNN 是串行的” | 步骤 `t` 依赖步骤 `t-1` 的计算，迫使时间轴上的执行串行化。 |
| 串行深度（Serial depth） | “计算图有多深” | 相互依赖操作的最长链；即使硬件无限，它也约束实际耗时。 |
| 注意力（Attention） | “让词元相互观察” | 加权和 $\sum_j a_{ij} v_j$，其中 $a_{ij}$ 来自位置 $i$ 与 $j$ 的相似度分数。 |
| 上下文窗口（Context window） | “模型能看到多少” | 注意力层可接收的输入位置数；二次内存成本随此值扩展。 |
| 归纳偏置（Inductive bias） | “架构内置的假设” | 对数据形态的先验；卷积神经网络（Convolutional Neural Network，CNN）假设平移不变性，RNN 假设近期信息更重要。 |
| 状态空间模型（State-space model） | “有代数支撑的 RNN” | 通过结构化状态空间矩阵参数化循环，以支持并行训练。 |
| 二次瓶颈（Quadratic bottleneck） | “上下文为何昂贵” | 注意力内存相对于序列长度为 $O(N^2)$；Flash Attention 隐藏的是常数，而非扩展规律。 |

## 延伸阅读(Profondir la lecture)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)Le processus de traitement des langues naturelles (NLP) est un processus de traitement des langues naturelles.
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural MT by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Attention, alors que j'étais en RNN.
- [Hochreiter、Schmidhuber（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf): original LSTM 论文,留作参考。
- [Gu、Dao（2023）：Mamba：选择性状态空间的线性时间序列建模（Mamba: Linear-Time Sequence Modeling with Selective State Spaces）](https://arxiv.org/abs/2312.00752)Le modèle de cycle pour Transformer
