# Il y a aussi le "Multi-Head Attention".

> Une attention à apprendre une relation une fois, huit titres à apprendre huit titres à apprendre, sans frais supplémentaires, c'est plus que quelques titres.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（从零实现自注意力）
**Time:** ~75 分钟

## 问题(Le problème)

单个自注意头计算一个注意矩阵―― Cette矩阵 capture une relation, généralement la relation la plus réduite de perte sous le signal d'entraînement actuel―― si le principal prénom de la relation  共指 长距离章节关系                                                                                                                                                                                                                                

La solution du thèse Vaswani 2017 est:并行运行多重注意函数, chaque fonction utilise un Q、K、V 投影, un nouveau couplage, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau sort, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un nouveau départ, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre, un autre.$d_{\text{model}} / n_{\text{heads}}$Les résultats de la recherche ont été obtenus en France.

L'attention de plusieurs groupes est la configuration par défaut de tous les transformateurs de 2026 et le débat se pose uniquement sur le nombre de groupes utilisés, ainsi que sur la valeur et le fait de partager des projections, par exemple:

## 概念(Le concept)

![多头注意力的拆分、注意力计算与拼接](../assets/multi-head-attention.svg)

**拆分。**取形为 `(N, d_model)``X`, projection en forme moyenne `(N, d_model)`Il y a aussi des réactions négatives.`(N, n_heads, d_head)`, parmi lesquels $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$, à nouveau mis en place`(n_heads, N, d_head)`Il y a une autre.

**并行计算注意力。**Dans chaque tête, le fonctionnement se réduit en points de concentration.`(N, d_head)` Ces têtes traitent des espaces différents, ne communiquent pas entre elles pendant le calcul de l'attention

**拼接并投影。**Les têtes seront rassemblées.`(N, d_model)`, à la forme de`(d_model, d_model)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_o` Tout le monde passe`W_o`La mélange

**为什么有效。**Les différents types de mots peuvent être spécifiquement spécialisés, sans nécessité de se disputer pour leur capacité de signification.

**截至 2026 年的变体谱系：**

| 变体 | Q 头数 | K/V 头数 | 使用模型 |
|---------|---------|-----------|---------|
| 多头注意力（MHA） | N | N | GPT-2, BERT, T5 |
| 多查询注意力（MQA） | N | 1 | PaLM, Falcon |
| 分组查询注意力（GQA） | N | G（如 N/8） | Llama 2 70B, Llama 3+, Qwen 2+, Mistral |
| 多头潜在注意力（MLA） | N | 压缩为低秩 | DeepSeek-V2, V3 |

GQA est un schéma standard moderne, car il va réduire la valeur clé du cache.$N/G$Le K/V est réduit à un espace potentiel, calculé à nouveau, en fonction du volume de transport et de l'économie de stockage.

```figure
multihead-split
```

## 动手实现(Cachez-le)

### 第 1 步: Détachement de l'attention de tête unique déjà existante

取第 02 课的 `SelfAttention`, dans l'emballage extérieur un par un démolition /拼接操作。NumPy 实现见 `code/main.py`; logique comme suit:

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)  # (heads, n, d_head)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

Une fois, une fois, une fois, pas de cycle.`nn.MultiheadAttention`C'est ce qu'on fait à l'intérieur.

### 第 2 步:逐头运行缩放点积注意力(Étapes 2: exécuter à l'échelle des points-produit attention par tête)

Chaque tête obtient son propre Q、K、V 切片── attention devenir la méthode de multiplication de la masse:

```python
def mha_forward(X, W_q, W_k, W_v, W_o, n_heads):
    Q = X @ W_q
    K = X @ W_k
    V = X @ W_v
    Qh = split_heads(Q, n_heads)         # (heads, n, d_head)
    Kh = split_heads(K, n_heads)
    Vh = split_heads(V, n_heads)
    scores = Qh @ Kh.transpose(0, 2, 1) / np.sqrt(Qh.shape[-1])
    weights = softmax(scores, axis=-1)
    out = weights @ Vh                    # (heads, n, d_head)
    concat = combine_heads(out)
    return concat @ W_o, weights
```

Sur le vrai matériel,`Qh @ Kh.transpose(...)`C' est une fois `bmm`◊GPU 看到的是形状为 `(heads, N, d_head) × (heads, d_head, N) -> (heads, N, N)`Le nombre de volumes de production de la même quantité est multiplié par le nombre de volumes de production.

### 第 3 步:分组查询注意力变体(Étapes 3: Variante de l'attention groupée-question)

Il suffit de modifier la projection de la clé et de la valeur.`n_heads`- Je suis en train de le faire.`n_kv_heads < n_heads`组,再重复以匹配:

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)       # (kv_heads, n, d_head)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)      # (n_heads, n, d_head)
```

推理时, ça peut économiser la mémoire, parce que KV 缓存 seulement conservé `n_kv_heads`份,而非 `n_heads`份──Llama 3 70B Utilisation de 64 têtes de requête et 8 têtes de KV, le stockage est réduit de 8 fois──

### 第 4 步:探测各头学到的内容(Étapes 4: enquêter sur ce que chaque tête a appris)

Pour une phrase de 4 pages, imprimez chaque page.`(N, N)`Attention à la réaction. Une partie de l'espace est une partie du cycle.

## 实际应用(Utilisez-le)

PyTorch 中的一行版本:

```python
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=512, num_heads=8, batch_first=True)
```

GQA de PyTorch 2.5+

```python
from torch.nn.functional import scaled_dot_product_attention

# scaled_dot_product_attention auto-dispatches Flash Attention on CUDA.
# For GQA, pass Q of shape (B, n_heads, N, d_head) and K,V of shape
# (B, n_kv_heads, N, d_head). PyTorch handles the repeat.
out = scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)
```

**用多少个头？**Règles d'expérience du modèle de production de 2026:

| 模型规模 | d_model | n_heads | d_head |
|------------|---------|---------|--------|
| 小型（~125M） | 768 | 12 | 64 |
| 基础型（~350M） | 1024 | 16 | 64 |
| 大型（~1B） | 2048 | 16 | 128 |
| 前沿型（~70B） | 8192 | 64 | 128 |

`d_head` Pratiquement 64 ou 128, il mesure un facteur de réduction $\sqrt{d_{\text{head}}}$Les résultats de la recherche ont été très positifs.

## 交付成果(Envoyez-le)

参见 `outputs/skill-mha-configurator.md` Cette compétence est basée sur le budget paramétrique, la longueur des séquences et l'objectif de déploiement, pour le nouveau Transformer numéro de titres numéro de titres KV et stratégie de projection

## 练习(Les exercices)

1. **简单。**取 `code/main.py`Centre de gestion des ressources humaines, fixé `d_model=64`,将 `n_heads`De 1 à 16 ⋅ dessiner un modèle à un seul niveau de micro-type en perte de synthèse de réplication ⋅ plus de titres amélioreront l'efficacité ⋅ entreront dans la période de plateforme, ou entraîneront-ils des dommages ?
2. **中等。**实现 MQA(Tous les requêtes partagent un KV 头) ―― mesure du nombre de paramètres par rapport au MHA complet 减少多少,并计算 N=2048 时推理 KV 缓存缩小多少──
3. **困难。**实现微型多头潜在注意力:将 K、V 压缩为为为`r`La différence entre la quantité de l'information et la quantité de l'information est de 1 pbp.`r`Pourquoi faire de la cache moins de 1/8 de la MHA complète ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 头（Head） | “单个注意力回路” | 维度为 $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$ 的一组 Q/K/V 投影，拥有独立注意力矩阵。 |
| d_head | “头维度” | 每头隐藏宽度；生产环境中几乎总是 64 或 128。 |
| 拆分/合并（Split / combine） | “重塑技巧” | 注意力前后的 `(N, d_model) ↔ (n_heads, N, d_head)` 重塑与转置。 |
| W_o | “输出投影” | 拼接各头后应用的 `(d_model, d_model)` 矩阵，各头在此混合。 |
| 多查询注意力（MQA） | “一个 KV 头” | 单个共享 K/V 投影，KV 缓存最小，但有一定质量损失。 |
| 分组查询注意力（GQA） | “Llama 2 以来的默认方案” | 使用 `n_kv_heads < n_heads`，通过重复来匹配 Q。 |
| 多头潜在注意力（MLA） | “DeepSeek 的技巧” | K、V 压缩为低秩潜变量，在计算注意力时解压。 |
| 归纳头（Induction head） | “上下文学习背后的回路” | 检测先前出现的内容并复制其后续内容的一对头。 |

## 延伸阅读(Profondir la lecture)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.2.2](https://arxiv.org/abs/1706.03762): origine: préférence
- [Shazeer（2019）：快速 Transformer 解码：一个写入头就够了（Fast Transformer Decoding: One Write-Head is All You Need）](https://arxiv.org/abs/1911.02150):MQA 论文。
- [Ainslie 等（2023）：GQA：从多头检查点训练广义多查询 Transformer 模型（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints）](https://arxiv.org/abs/2305.13245): Comment transformer MHA en GQA après l'entraînement
- [DeepSeek-AI（2024）：DeepSeek-V2 技术报告（DeepSeek-V2 Technical Report）](https://arxiv.org/abs/2405.04434):MLA, ainsi que sa cache-in-memory sont meilleures que MHA/GQA.
- [Olsson 等（2022）：上下文学习与归纳头（In-context Learning and Induction Heads）](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)Le mécanisme: observation de ce que l'on fait réellement.
