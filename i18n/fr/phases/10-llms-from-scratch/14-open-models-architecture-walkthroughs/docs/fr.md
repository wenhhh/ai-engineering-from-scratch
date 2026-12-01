# 开放模型:架构详解(Modèles ouverts: Architecture Walkthroughs)

> Dans la quatrième classe, vous avez construit GPT-2 Small. Le modèle ouvert de 2026 ans est toujours de la même famille, il suffit de faire cinq modifications spécifiques: utiliser RMSNorm  substituer LayerNorm, SwiGLU  substituer GELU, RoPE  substituer le codage de position de formation, GQA ou MLA  substituer le MHA complet, et à grande échelle adopter un expert mélangé (Mixure-of-Experts, MoE) ⋅ vous avez déjà maîtrisé la couverture mathématique dont 95%.

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- 阅读 Llama 3、Mistral、Mixtral、Gemma 2、Qwen 2.5 和 DeepSeek-V3 的 config.json,并解释每个字段
-  pointant vers le modèle GPT-2 Small des modifications de la structure spécifique, et de la première nature
-  Basé uniquement sur la configuration, calculer les paramètres du modèle ouvert, la taille de la cache et la valeur de la cache activée
- En fonction de la limite de retard, de la mémoire et des capacités, le modèle ouvert approprié est choisi pour le déploiement de l'objectif.

## 问题(Le problème)

Dans la quatrième leçon, vous avez écrit avec 350 lignes de numpy un modèle de forme GPT-2 Llama 3 405B mais il y a 200 pages de rapport technique, vous avez intuitivement réalisé que les deux sont complètement différents, en fait non.

Ce cours est une différence comparative. Pour chaque famille de modèles ouverts principaux, nous avons précisément listé ce que GPT-2 a changé, pourquoi a-t-il changé, le prix est quoi. Après avoir lu, vous pouvez lire la nouvelle carte du modèle et la refléter dans votre esprit.

Le résultat réel est que lorsque Meta publie Llama 5 ou DeepSeek publie V4, vous n'avez pas besoin de réétablir un modèle cognitif.

## 概念(Le concept)

### Le noyau invariable)

Les propriétés auto-retour ouvertes ont les structures suivantes:

- 词元嵌入矩阵(Token Embedding Matrix,vocab_size x hidden_dim)
- N 个解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差。
- Finalement, la mise en œuvre est réalisée avec des projections à la taille de vocables, généralement avec des droits de partage intégrés.
- Il y a aussi des causes de la perte de l'entropie.

La structure est celle-ci, le reste est celui des options de conception.

### Six choix de conception réellement modifiés (Les six boutons qui se déplacent réellement)

Chaque modèle ouvert de 2024 à 2026 est en cours de répétion et choisit les six mêmes conceptions:

1. **归一化（Normalization）。**LayerNorm -> RMSNorm。
2. **位置编码（Positional Encoding）。**Le cours est ouvert à tous les étudiants.
3. **激活函数（Activation）。**GELU -> SwiGLU(or GEGLU)
4. **注意力头共享（Attention Head Sharing）。**MHA -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家。
6. **预归一化位置（Pre-norm Placement）。**Maintenir la pré-intégration, la réintégration ultérieure la reprise.

Les autres éléments, tels que le taux d'apprentissage, la proportion de données mixtes, la taille et la longueur des données, sont tous dans la configuration de formation, et non dans l'architecture.

### 选项 1:均方根归一化(Nob 1: RMSNorm)

层归一化 (LayerNorm) suivant la diminution de la valeur moyenne 除以标准差、缩放并平移──均方根归一化 (Rot Mean Square Normalization, RMSNorm) seulement conserver la réduction:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

Il est également utilisé dans les modèles modernes de l'ouverture.

代价:无――收益:少量吞吐量提升,代码更简单――

### 选项 2:旋转位置嵌入(Nob 2: RoPE)

Le GPT-2 est un modèle de formation qui est en train de se développer.

旋转位置嵌入(Rotary Position Embedding,RoPE,Su etc,2021) Avant le point de concentration, chaque Q et K 向量 selon les deux dimensions de la rotation pour injecter la position information。 l'angle de rotation est une fonction de détermination de la position, donc pas besoin d'apprendre, pas de problème de la rotation.

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

Llama、Mistral、Qwen、DeepSeek 和 Gemma 都使用 RoPE。Gemma 2 采用混合方式:多数层使用 RoPE,其他层使用局部滑动窗口注意力。

### 选项 3: Suisse 门控线性单元(Knob 3: SwiGLU)

Le MLP du GPT-2`x -> gelu(xW1 + b1) -> (...)W2 + b2`✿Swish 门控线性单元(Swish Gated Linear Unit,SwiGLU,Shazeer,2020) sera activé et remplacé par la porte contrôlée:

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

Pour les deux projections, la taille cachée est généralement configurée pour faire correspondre le nombre total de paramètres à l'original.`ff_dim = 4 * hidden`,SwiGLU en utilisant `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`Il y a une autre.

### 选项 4: attention力头共享(Nœud 4: Attention Head Sharing)

GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**Chacun a son propre projet.

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头共享一个K 和一个V──键值缓存缩小数_heads 倍,典型模型可缩小12至32倍──困难基准上的准确性略有下降──

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**Le programme est de taille:$G$组,组内共享一个K 和一个V──Llama 3 8B 使用 32 个Q 头和 8 个KV 头($G=8$), la valeur de la cache de clé est donc réduite de 4 fois par rapport à la MHA complète.

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**La résistance à la projection est un facteur de la résistance à la recherche de la résistance à la recherche de la résistance à la recherche de la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la résistance à la

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

Pour les modèles de plus de 13B, GQA ou MLA sont en fait devenus des choix indispensables.

### 选项 5:混合专家(Knob 5: mélange d'experts)

密 MLP pour chaque mot activation de tous les paramètres。 MoE MLP Chaque bloc contient K 个专家, ainsi que pour chaque mot sélectionner top-k 专家(habituellement top-2) du routeur(Router)。 seulement le pouvoir de participer au pouvoir de l'expert sélectionné de ce mot avant de se propager。

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

L'attraction est: on peut avoir 64 spécialistes de 7B, le nombre total de paramètres est important, mais chaque mot ne fonctionne que 2 d'entre eux, donc chaque mot ne comporte que la quantité de calcul avec le modèle de 7B.

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点: la même quantité de calcul, plus de paramètres, plus de capacité.

### 选项 6: retenir pré归一化(Knob 6: Reste pré-normaire)

Le premier modèle de transformateur est mis en place dans chaque sous-niveau après l'application de la couche de recrutement.

### 逐模型差异比较(Modèle par modèle Diff)

La mise en œuvre de ces mesures est une priorité.

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU 或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B 以上普遍使用GQA,除非由MLA 替代──高端模型的差异在MoE──

### 阅读 config.json(Lire une config.json)

Llama 3 8B  Configuration:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

Chaque épisode est à la hauteur de ce que vous avez accompli.
Une nouvelle configuration a ajouté plusieurs paragraphes qui modifient les résultats du calcul, de sorte que le calculateur les lit pendant l'existence de ces paragraphes:

- `head_dim`: quand il n' est pas égal à `hidden_size / num_attention_heads`时显式设置──Gemma 2 9B's Hid Hidden Dimension est de 3584 头号为 16,但 `head_dim`Pour 256, son Q  projection est donc 3584 x 4096, et non pas quadruple.
- `tie_word_embeddings`Llama 3 8B n'a pas de pouvoir partagé, si on ne compterait qu'une seule fois l'intégration, on perdrait 525M de paramètres.
- `layer_types`Avec `sliding_window`: quelles niveaux se concentrent sur la totalité du texte, quelles niveaux se concentrent uniquement sur le dernier W 个词元。

- `hidden_size`Il est en train de se faire remarquer.
- `intermediate_size`Le MLP est le plus connu dans le monde.
- `num_hidden_layers`Il est très profond.
- `num_attention_heads`Le nombre de personnes.
- `num_key_value_heads`:KV 头数(GQA)
- `max_position_embeddings`: entraînement sur la longueur de la ligne
- `rope_theta`Le même type de référencement est utilisé pour la mise en œuvre de la méthode de référencement.
- `rms_norm_eps`: valeur de la stabilité des paramètres
- `vocab_size`:词元数量──

                                                                                                                                                                                                                                                              `code/main.py`Il y a une autre.

### 激活内存预算(budget de mémoire d'activation)

参数 dépasse plusieurs milliards de personnes, activation de valeur dominante entraînement内存──使用梯度检查点(Gradient Checkpointing)

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

Llama 3 8B, batch size 1, séquence de longueur 8192, BF16,32 层, dimension cachée 4096: utilisation du point de contrôle avec une valeur activée de 8 Go, non utilisée pour 40 Go. C'est la raison principale de FlashAttention et attention à l'ordre du cercle.

### 键值缓存预算(KV Budget de cache)

La plupart des propositions suivantes:

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

Llama 3 8B,128k 上下文,BF16, tête_dim = cachée / num_heads = 128:
Chaque séquence est faite de`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`Il y a une autre.

8B 权重采用BF16为16GB──单一 128k 序列的键值缓存就大于权重── Cette pression de la mémoire propulse la recherche sur la quantification de la GQA、MLA 和 de la valeur clé缓存──

La formule suppose que chaque couche de la liste est conservée dans l'ensemble du processus.

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

Spark-X2.5 4B Chaque couche d'attention est en combinaison avec trois couches de fenêtres$W = 512$):36 couches comprennent 9 couches de l'attention complète et 27 couches de fenêtres glissantes. Dans ses 1M de mots, chaque séquence dans BF16 est d'environ 38,7 GB.

### 各模型的优势场景(Quand chaque modèle gagne)

- **单张 80GB GPU，不用 MoE**Le système de gestion des ressources humaines est un système de gestion des ressources humaines.
- **单节点（8 张 80GB），大容量**Llama 3 70B ⋅ Qwen 2.5 72B ⋅ 密开放模型中最高能力──
- **最强开放能力，接受 MoE 复杂度**: Profonde recherche V3、Mixtral 8x22B。 unité activ activée浮点运算能力最佳。
- **长上下文需求**Le projet de loi sur les droits de l'homme est un projet de loi qui vise à améliorer la qualité de la vie des personnes vivant dans le monde.
- **低延迟服务**Le nombre de personnes concernées est de 2,9 B.
- **小内存预算下的长上下文**Le modèle de fenêtre à glisser-déposer est un modèle de fenêtre à glisser-déposer.

```figure
rmsnorm-vs-layernorm
```

## 动手实现(Cachez-le)

Le code de ce cours est un calculateur. Il est donné à chaque configuration, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, en fonction de chaque composant, à chaque composant, à chaque composant, à chaque composant, à chaque composant, en fonction de chaque composant, en fonction de chaque composant.

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑 GQA 缩减,并配置指定时使用显式 `head_dim`L'écriture de la page de référence est la même que celle de la page de référence de la page de référence de la page de référence.

Pour le modèle, le total des paramètres est en parfaite harmonie avec le total des paramètres du modèle: Llama 3 8B = 8,030,261,248, Gemma 2 9B = 9,241,705,984, Spark-X2.5 4B = 4,112,079,360;; Qwen 2.5 72B = 819,200, c'est exactement l'exercice 1.

实现见 `code/main.py`Il y a une autre.

## 实际应用(Utilisez-le)

Utilisation de l'écriture de Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数远超密模型,活跃参数却往往更小──

Pour les deux, le script imprime la valeur de clé nécessaire réellement à la mise en cache, ainsi que l'hypothèse que chaque couche soit pour toute l'attention nécessaire à la mise en cache.

Ensuite, entrez la configuration de votre modèle local, lisez le résumé, et jugez si votre GPU peut l'accueillir.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-open-model-picker.md` donner un objectif de déploiement (GPU type, appartenance, durée, budget) et des objectifs (en termes de processus de déploiement), elle propose un modèle ouvert, un programme de quantification de la classe 11, ainsi que des recommandations de la classe 12, et décrit clairement les bases de la sélection des six éléments de l'architecture.

## 练习(Les exercices)

1. De HuggingFace 阅读 Qwen 2.5 72B 配置, de zéro calcul de la valeur totale de la valeur de la valeur HF  报告值比较, trouver la source de la valeur de la différence, par exemple la taille de la valeur totale  KV 共享系数等──

2. DeepSeek V3 utilise 256 spécialistes ‧top-8 路由‧ calcul actives spécialistes occupent la proportion de spécialistes, et avec Mixtral 8x7B ‧ 8 选 2 比较── de rare疏25% 转向更密集的稀疏3%), que signifie la capacité de chaque opération de flotage ?

3. 計算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存──FP8 为 BF16 的一半──单个8张H100节点(每张80GB,共640GB,减权重内存)能够并行服务多少序列?

4. Gemma 2 交换使用完整注意力与滑动窗口注意力层──如果一半层使用4096 词元滑动窗口而非完整上下文,写出键值缓存公式──总上下文为8k时能节省多少内存?

5. Trouver un modèle ouvert à court terme avant-goût publié après la rédaction de ce cours, identifier lequel de ses six concepts a été choisi, s'il est introduit dans le septième.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(Profondir la lecture)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)Llama 3 Famille de l'architecture et de l'entraînement
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)L'équilibre de charge sans aide et 671B MoE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088): MoE 开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864): RoPE 论文
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202):SwiGLU、GeGLU 等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245):GQA 论文
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118): intégralité et attention à la glissade mixte, pré-régulier et post-régulier
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115)Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé Résumé: Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Rés
