# Attention Variants  Fenêtre coulissante, épargne, différentielle)

> 完整注意力像一圆,每个词元看到所有词元,内存为此付费;;三种变体改变圆形,收回一半成本;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(Le problème)

 Total attention au coût de la mémoire par rapport à la longueur de la séquence $O(N^2)$, calcul du coût pour$O(N^2)$Llama 3 70B Chaque couche a 160 milliards d'attentions, redouble de 80 couches.$O(N^2)$激活内存, mais ne change pas le coût des calculs, chaque mot est toujours occupé par tous les autres mots.

Trois types de variables modifiant la réaction de l'attention:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**Chaque mot se concentre uniquement sur le domaine voisin fixe, et non sur le domaine complet.$O(N \cdot W)$, parmi lesquels $W$Il est utilisé pour la Gemma 2/3 Mistral 7B
2. **稀疏/分块注意力（Sparse / block attention）。**Je ne peux pas le faire.`(i, j)`Pour le long, le reste est un transformateur rare.
3. **差分注意力（Differential attention）。**Il est également possible de faire une analyse de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de

Ces méthodes peuvent être communes. Le modèle de 2026 est souvent utilisé en combinaison: la plupart des niveaux SWA-1024, chaque 5ème niveau est un système complet d'attention, une minorité de différences de niveau de nettoyage.

## 概念(Le concept)

### 滑动窗口注意力(Attention à la fenêtre coulissante (SWA))

La position$i$Les enquêtes sont uniquement concernées$[i - W, i]$(因果 SWA) ou $[i - W/2, i + W/2]$(双向) ∼窗口外词元在分数矩阵中设为 $-\infty$Il y a une autre.

```
完整因果：             滑动窗口（W=4）：
位置 0-7               位置 0-7，W=4
    0 1 2 3 4 5 6 7        0 1 2 3 4 5 6 7
0 | x                0 |  x
1 | x x              1 |  x x
2 | x x x            2 |  x x x
3 | x x x x          3 |  x x x x
4 | x x x x x        4 |    x x x x
5 | x x x x x x      5 |      x x x x
6 | x x x x x x x    6 |        x x x x
7 | x x x x x x x x  7 |          x x x x
```

- Je suis là .$N = 8192$- Je suis là.$W = 1024$时, la répartition des matrices est attendue à 1024 × 8192 个非零行, diminution de 8 倍──

**SWA 缩小 KV 缓存。**Chaque couche doit être conservée .$W$Le nombre de données de l'équipe de répartition de données est de 12 à 12 fois.

**质量代价。**纯SWA Transformer 难以处理长距离检索――解决办法是交错SWA与完整注意力层――Gemma 3 用 5:1 的SWA:全局比例――Mistral 7B 使用因果SWA 堆叠,信息经重叠窗向前流动:每层将有效感受野扩展$W$- Je suis passé .`L`层后可关注之前 `L × W`Je suis un homme.

### 稀疏/分块注意力(Sparse / Bloc Attention)

预先选择  référencement`N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元, re关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$计算同时捕捉局部与长距离关系──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, attentif à toutes les positions et attentif à toutes les positions) avec des connexions rares et fréquentes.
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。**Apprendre à apprendre`(Q, K)`Les blocs qui sont importants dans le nucléaire sont plus que des blocs, et peuvent être intégrés à FlashAttention.

稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意 稀疏注意力 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 

### 差分注意力(Attention différentielle (transformateur DIFF, 2024))

Arrêt de l'attention (attention) Sink) Problème:softmax 强制每行和为 1, ne veut pas particulièrement se concentrer sur n'importe quel contenu des mots va mettre le poids sur le premier ou les quelques premiers mots, saisir cette capacité devrait être distribué à la vraie contenu.

差分注意力通过计算**两张**Attention à ce que vous puissiez faire:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

Parmi eux $\lambda$A1 捕捉真内容权重, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A2 捕捉汇聚点, A3 捕捉汇聚点, A3 捕捉重重, A3 捕捉重重, A3 捕捉重重, A3 捕捉重重, A3 捕捉重重, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捉, A3 捕捕捕捕捕捕捕捕, 捕, 捕捕, 捕, 捕捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕, 捕

Microsoft 2024 rapport: la confusion a diminué de 5 à 10%, la même durée de formation a été appliquée à 1,5 à 2 fois, le taux de dépistage des données est plus précis.

### 变体比较(Variante Comparison)

| 变体 | 计算量 | KV 缓存 | 相较完整注意力的质量 | 生产用途 |
|---------|---------|----------|-----------------|----------------|
| 完整注意力 | $O(N^2)$ | 每层 $O(N)$ | 基线 | 各模型默认层 |
| SWA（窗口 1024） | $O(N \cdot W)$ | 每层 $O(W)$ | 困惑度 -0.1，配合全局层效果好 | Gemma 2/3, Phi-3-Long |
| 局部与跨步稀疏 | $O(N \cdot \sqrt{N})$ | 混合 | 类似 SWA | OpenAI 稀疏 Transformer、Longformer |
| BigBird（局部、全局、随机） | 近似 $O(N)$ | 混合 | 2× 上下文时匹敌完整注意力 | 早期长上下文 BERT |
| 原生稀疏（DeepSeek-V3.2） | $O(N \cdot \text{active fraction})$ | $O(N)$ | 困惑度差距在 0.05 以内 | DeepSeek-V3.2，2025 |
| 差分 | $O(2 \cdot N^2)$ | $O(2N)$ | 困惑度 -5% 至 -10% | DIFF Transformer、2026 年早期模型 |

```figure
gqa-kv-sharing
```

## 动手实现(Cachez-le)

参见 `code/main.py`Ou encore Rust 移植 version `code/main.rs` Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson` réaliser un comparateur de couverture de cause, en montrant la totalité, la SWA, le local et les étapes, la différence d'attention dans la séquence de jouets.

### 第 1 步:完整因果掩码基线(Étapes 1: masque causal complet (baseline))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第07 课基线,下三角,对角线上权重为零──

### 第 2 步:滑动窗口因果掩码(Étapes 2: masque causal de la fenêtre coulissante)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

Il n' y a qu' un seul paramètre.`window`Il y a une autre.`window >= n`时恢复完整因果注意力;`window = 1`时每词元只关注自己──

### 第 3 步:局部与跨步稀疏掩码(Étapes 3: masque local + masque rare à pas)

```python
def strided_mask(n, window, stride):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0
    return M
```

`stride`Les élèves sont les plus nombreux à avoir accès à la musique.

### 第 4 步:差分注意力(Étapes 4: attention différentielle)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

双注意力计算, selon le facteur mixte à apprendre à réduire.

### 第 5 步:KV 缓存大小(Étapes 5: Tailles de cache KV)

Dans le$N = 131072$时印各变体每层缓存――SWA与稀疏变体减少10100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用(Utilisez-le)

Modèle de production de 2026:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

PyTorch 2.5+ de FlexAttention 接收掩码 fonction:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

Il est compilé pour auto-définir Triton 内核──常见模式速度距离 FlashAttention-3 不超过 10%,掩码函数则是Python 可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**Toutes les couches de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la terre sont de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la surface de la terre.
- **SWA 与全局混合：**长上下文(>32K), entraînement et recommandation de limitation de stockage.
- **稀疏分块注意力：**Autodéfinition de la base de données, mode de définition, pour le contrôle, le son, etc.
- **差分注意力：**Attention à la pollution causée par les charges de dommages, par exemple:

## 交付成果(Envoyez-le)

参见 `outputs/skill-attention-variant-picker.md`◊ Cette compétence en fonction de la longueur de l'objectif, de la demande de formation et de la situation de calcul, pour le nouveau modèle, choisir l'attention à développer.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py` vérification `window=4`Le SWA mettra en zéro les 4 derniers mots de chaque ligne .`window=n`Il est également possible de faire une analyse de la situation.
2. **中等。**Réalisation sur la base de la pratique globale de la 07e classe`window=1024`En effet, la SWA, en petit shakespeare, entraîne 1000 étapes.
3. **困难。**Dans le modèle de pratique intégrée, la Gemma-3 est réalisée à 5:1 niveaux mixte, c'est-à-dire à 5 niveaux SWA、1 niveaux de la totalité du monde.
4. **困难。**¢ réaliser chaque année ¢$\lambda$Les résultats de la recherche sont les suivants:

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 滑动窗口注意力（SWA） | “局部注意力” | 每查询关注最近 $W$ 个词元，KV 缓存缩为 $O(W)$。 |
| 有效感受野（Effective receptive field） | “模型能回看多远” | 窗口 $W$、$L$ 层的 SWA 堆叠最多覆盖 $L \times W$ 个词元。 |
| Longformer / BigBird | “局部、全局、随机” | 带少量始终参与注意力的全局词元的稀疏模式，是早期长上下文方案。 |
| 原生稀疏注意力（Native Sparse Attention） | “DeepSeek 的内核技巧” | 学习块级稀疏性，在内核层跳过零块并保持质量。 |
| 差分注意力（Differential attention） | “两张图，一张用来相减” | DIFF Transformer 从第一张图减去可学习 $\lambda$ 乘第二张图，消除注意力汇聚点。 |
| 注意力汇聚点（Attention sink） | “权重流到词元 0” | Softmax 归一化强制行和为 1，无信息查询将权重倒向位置 0。 |
| FlexAttention | “用 Python 写掩码” | PyTorch 2.5+ API，将任意掩码函数编译为 FlashAttention 式内核。 |
| 层类型混合（Layer type mix） | “SWA 与全局 5:1” | 堆叠中交错稀疏与完整注意力，以更低内存保持质量。 |

## 延伸阅读(Profondir la lecture)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150)Le mot "slip" est un mot qui signifie "slip" ou "slip"
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062)Je suis en train de vous dire:
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)La situation de l'OpenAI est différente de celle de l'OpenAI.
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)Une seule fois, il y a eu une autre fois.
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786)Le programme de formation est actuellement accepté.
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258)Le transformateur DIFF
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089)Le détail de la recherche de profondeur V3.2
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/): en application réelle, l'API peut être utilisée pour masquer le mode.
