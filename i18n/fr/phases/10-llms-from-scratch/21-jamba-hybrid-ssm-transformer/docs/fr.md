# Jamba:SSM et Transformer 混合架构(Hybrid SSM-Transformer)

> Le modèle spatial de l'État (State Space Model,SSM) diffère de celui du Transformer. Le modèle de l'espace de l'État (State Space Model,SSM) mettra les deux dans le même modèle: chaque modèle de 7 niveaux de Mamba avec 1 niveaux de Transformer, spécialiste de l'application mixte de blocs séparés (Mix of Experts,MoE), 256k de fenêtre de mise en place en un seul bloc de 80GB de GPU,Mamba-3ICLR 2026) par le biais de l'espace de référencement et de multiples entrées et sorties multi-entrées multi-sorties,MIMO) SSM.

**Type:** Learn
**Languages:** Python (stdlib, layer-mix calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型架构）、阶段 10 · 17（原生稀疏注意力）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Expliquer les trois composants fondamentaux du bloc de Jamba: transformateur de couche ∞ Mamba de couche et MoE, ainsi que 1: 7 ∞ séparation de couche utilisant le schéma de couche de MoE.
- Des explications de haut niveau sur la forme de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion
- 计算 Jamba 在 256k 上下文 下键值缓存(Key-Value Cache,KV Cache)
- Il s'agit d'une série de problèmes de gestion de la gestion des ressources humaines et de la gestion des ressources humaines.

## 问题(Le problème)

La complexité de l'attention augmente avec la longueur de la séquence, le modèle spatial de l'état est linéaire. Cette différence s'accumule en augmentant: 256 000 mots, transformateur Chaque tête de la matrice d'attention a 65 B 个元素; le statut de transmission de l'SSM est de taille fixe, sans rapport avec la longueur de la séquence.

纯SSM 模型(Mamba、Mamba-2) dans une petite échelle confusion (confusion) avec Transformer 相当, mais dans l'état de suivi (Tracking de l'état) tâche sur l'arrivée, certains sur la recherche de l'état (Retraction de l'état) classe aussi va échouer.

La solution directe est à la fois utilisée: préciser la mémoire de position importante utilisant le transformateur, utiliser le SSM, réajuster la proportion. Jamba est la première fois à une échelle de production à publier ce mixage: le total de 52B, le total de 256k, le total de 12B, le total de 80GB de GPU. Jamba 1.5 familiaux sera étendu au total de 398B, le total de 94B, le total de 94B, le total de Mamba-3 (ICLR 2026) est la meilleure base de base de SSM, qui peut être utilisée pour la reconstruction du modèle mixte.

Le thème de la formation est la formation de la formation et de la formation des cadres de pensée.

## 概念(Le concept)

### Une page pour comprendre le SSM

État                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `h`处理序列 `x_1, ..., x_N`- Le numéro de la liste:

```math
\begin{aligned}
h_t &= A h_{t-1} + B x_t \\
y_t &= C h_t
\end{aligned}
```

Chaque étape, l'état passe par la dynamique linéaire`A`演化,接收输入 `B x_t`, en sortant`C h_t`Il y a une autre.`A, B, C`Il faut apprendre.`y_t`Il suffit de le faire.`h_{t-1}`et `x_t`, pas besoin de plus tôt `x`◊内存恒定, chaque mot est défini par la complexité$O(1)$Il y a une autre.

La qualité est la clé.`A`Le système de calcul de la structure de la structure de l'équipe de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de`A, B, C`换为数据依赖参数,这就是选择性(Sélective) 的来源──Mamba-2(2024) 进一步简化结构,Mamba-3(2026) 另在特定位置加入复杂性──

关键性质: Pour le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage large, le modèle de langage grand, le modèle de langage grand, le modèle de langage grand, le modèle de langage grand, le système de langage grand, le système de langage grand, le système de langage, le système de langage, le système de langage, le système de langage, le système de langage, le langage, le langage, etc.

### Jamba 块(Le bloc de Jamba)

Jamba bloc selon deux niveaux de chiffres:

- `l`Attention à la proportion de Mamba.`l = 8`, c'est-à-dire chaque 7 couches de Mamba 配 1 couche Transformer, chaque groupe 7 Mamba + 1 Attention = 8 couches。
- `e`: MoE 频率。Jamba 使用 `e = 2`, à l'étape suivante:

块内层序列:

```
M  M  M  M  M  M  M  A    （7 层 Mamba + 1 层注意力（Attention））
|  M  |  M  |  M  |  M    （| 表示该位置应用 MoE）
```

Chaque bloc de Jamba contient 8 niveaux.

### Pourquoi l'adoption de 1:7 exemple

AI21  a réalisé une expérience de désintégration (Ablation): quelles sont les capacités d'attention et de mémoire de Mamba, par exemple, qui peuvent obtenir les meilleures capacités de mémoire de l'unité par paramètre confusion et de mémoire de l'unité dans l'évaluation de la durée ?

- Attention: 1:1: amélioration de la qualité, mais la mémoire et la vitesse varient.
- Attention trop peu de résultats.
- Le meilleur est de 1:7 ou 1:8

直观理解:Le transformateur est responsable de la mémorisation et du suivi des états, le traitement est effectué à bas coût.

### 位置编码(Codeur de position)

Le Mamba est basé sur le modèle mixte de Mamba, dont le niveau d'attention n'utilise pas de position rotative intégrée (Rotary Position Embedding, RoPE), car le SSM a fourni des informations de position.

### Le budget de mémoire)

Pour la forme de Jamba-1: 32 niveaux: 28 Mamba + 4 Attention, cachée: 4096,32 个注意力头:

- KV 缓存(仅注意力层):256k、BF16 下为 `2 * 4 * 32 * 128 * 256k * 2 = 16 GB`, seulement 4 niveaux de contribution de l'attention sont conservés. Jamba publié utilise 8 niveaux de GQA de KV, ce qui le réduit à 4 GB, soit le nombre dans le Jamba.
- SSM  état: chaque parole`28 * hidden * state_size`, mais chaque état de couche est grand, fixe, ne correspond pas à la longueur de la séquence.`28 * 4096 * 16 * 2 = 3.7 MB`Il y a une autre.

Pour la même dimension cachée ≈ 32 niveaux ≈ 32 têtes ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32 ≈ 32   ≈ 32 ≈ 32                                       `2 * 32 * 32 * 128 * 256k * 2 = 128 GB`△KV 缓存缩小 8 倍──即使对比大多数 2024年模型采用分组查询注意力(Grouped-Query Attention,GQA)(8) 基线(`2 * 32 * 8 * 128 * 256k * 2 = 32 GB`), avec 32 KV 头的 1:7 混合模型(16 GB) encore réduit de 2 倍──Jamba édité pour 4 GB, réduit de 8 倍──

C'est ce qu'AI21 dit:  un seul bloc de GPU de 80 Go  prend en charge 256k 上下文── complet MHA 纯变压器的 KV 缓存装不下; même GQA 基线也没有空间留给权重和激活,而Jamba 可以──

### Mamba-3:2026 基线 純SSM 純SSM 基线 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SSM 純SS 純SSM 純SSM 純SSM 純SSM 純SS 純SSM 純SS 純SS 純SSM 純SS)

Mamba-3(ICLR 2026,arXiv:2603.15569) pour la pureté de la SSM  introduction à trois projets:

1. **指数梯形离散化（Exponential-Trapezoidal Discretization）。**Utilisation d'une puissance de transmission plus forte pour remplacer Mamba-2 par l'utilisation de la méthode Euler pour la discrétion des données.`x_t`Faire une partie de l'extérieur.

2. **复数状态更新（Complex-Valued State Update）。**Mamba-3 Réintroduit de nouveau le nombre de fois, et le prix de l'intégration dépend des données de l'état, en récupérant la capacité de suivi de l'état de la perte du nombre de fois.

3. **多输入多输出投影（Multi-Input Multi-Output，MIMO）。**Utiliser la projection de valeur de la matrice pour remplacer les caractéristiques de la projection de volume.

Dans le cadre de la phase 1.5B, le taux de précision moyen de Mamba-3 est supérieur à 0,6 points de pourcentage par rapport au Gated DeltaNet; le MIMO est en hausse de 1,2 points, le total a augmenté de 1,8 points.

Mamba-3 n'a pas encore été utilisé pour la production à grande échelle de modèles mixtes, mais il est évident que la prochaine génération de modèles Jamba est la candidature de la partie SSM.

### 何时选择混合模型 (Quand atteindre un hybride)

混合模型在以下情况占优:

- 上下文足足长(64k以上), faire de la KV de la transformateur pure 缓存 devenir un fardeau.
- 任务同时涉及短程结构 (adaptation au SSM) 和长程回忆 (necessité de transformateur)
- J'espère que le KV de la transformateur est en stockage en lui-même.

混合模型在以下情况不占优:

- 上下文短(小于16k),SSM 开销没有价值,纯变压器即可──
- Les tâches nécessitent une attention entre toutes les positions, par exemple la profondeur de la réflexion et le cross-documentation.
- 扩展到万亿参数前沿模型──目前纯变压器+MLA+MoE(DeepSeek-V3 式) 在能力竞争中领先──

### 竞争格局(Le paysage concurrentiel)

| 模型 | 家族 | 规模 | 独特主张 |
|-------|--------|------|-------------|
| Mamba-2 | 纯 SSM | 3B | 线性时间、恒定内存 |
| Jamba | 混合 | 52B/12B | 80GB 上支持 256k |
| Jamba 1.5 Large | 混合 | 398B/94B | 企业级长上下文 |
| Mamba-3 | 纯 SSM | 1.5B（论文） | 恢复状态跟踪 |
| DeepSeek-V3 | 纯 Transformer + MoE | 671B/37B | 前沿能力 |

Le modèle mixte est un modèle qui occupe 256 000 points de département.

```figure
swiglu-ffn
```

## Utilisez-le

`code/main.py`Il est un calculateur de mémoire mixte. Il calculait:

- 目標上下文的 KV 缓存──
- SSM  état内存。
- Diverses formes de modèle sont présentes dans la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste N de la liste de ceux qui sont classés.

计算器支持:

- 纯变压器 基线,KV 缓存随 N 增长。
- Jamba 式 1:7 混合──
- 純SSM, 完全没有KV 缓存──

 La valeur de la forme publiée provient directement du Jamba-1 et du Jamba-1.5 论文,假想变体则通过外推得到──

Les points forts de l'intégration du Real Deployment:

- La production de plusieurs services de production est soutenue par Jamba 和 Mamba, mais il faut vérifier la version spécifique.
- 256k 上下文下,Jamba's内存优势体现为并发请求吞吐量──同样显存(Video RAM,VRAM)
- Le modèle indépendant Mamba-3 n'a pas encore été produit, il est actuellement en cours de recherche à 1,5 B.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-hybrid-picker.md` la mise en œuvre de la mise en œuvre de la stratégie de gestion des ressources humaines et des ressources humaines (en anglais seulement),

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, calculé 32 couches pur Transformer ([[Hidden dimension 4096、32 tête) 及相同形状 Jamba-1 混合模型在 256k 上下文的 KV 缓存──验证 AI21 论文声称的约8倍内存缩减──

2. 修改计算器,模拟 1:3 混合(4 Mamba: 1 Attention) и 1:15 混合(14 Mamba: 1 Attention) ―― dessiner KV 缓存随比例变曲线──什么比例下 KV 缓存等于SSM 状态内存?

3. Le projet de loi de la Mamba-2 a été adopté par l'AI21 en 1999 et a été adopté par la Commission européenne.

4. 計算 Jamba 1.5 Large(总参数 398B、激活参数 94B)隔层使用 MoE 的参数开销──与DeepSeek-V3(37B/671B) 的激活比例比较,解释为为 Jamba 架构使激活比例更高──

5. 阅读 Mamba-3 论文(arXiv:2603.15569) 第3节──用三句话解释复数状态更新为何等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态空间模型（State Space Model，SSM） | “固定状态递推” | 使用可学习递推 `h_t = A h_{t-1} + B x_t` 的层，每词元内存恒定 |
| 选择性 SSM（Selective SSM） | “Mamba 的技巧” | 数据依赖的 A、B、C 参数，以线性时间提供类似门控的选择性 |
| 注意力与 Mamba 比例（Attention-to-Mamba Ratio） | “多少注意力层” | Jamba 中 `l = 8` 表示每 7 层 Mamba 配 1 层注意力 |
| Jamba 块（Jamba Block） | “8 层组” | 1 层注意力 + 7 层 Mamba，交替位置应用 MoE |
| SSM 状态（SSM State） | “隐藏缓冲区” | 每层固定大小状态，在 Mamba 层替代 KV 缓存 |
| 256k 上下文（256k Context） | “Jamba 的代表性数字” | Jamba-1 可在单块 80GB GPU 容纳的序列长度，纯 Transformer 在此规模做不到 |
| Mamba-3 | “2026 年纯 SSM” | 当前最佳纯 SSM 架构，采用复数状态与 MIMO，可作为重建混合模型的基线 |
| 多输入多输出（Multi-Input Multi-Output，MIMO） | “多输入多输出” | Mamba-3 用矩阵值投影替代逐特征标量投影的创新 |
| 指数梯形离散化（Exponential-Trapezoidal Discretization） | “Mamba-3 递推” | 更有表达力的递推，涵盖 Mamba-2 欧拉法离散化 |
| 混合架构（Hybrid Architecture） | “混合注意力与 SSM” | 交错排列 Transformer 和 SSM 层的模型，Jamba 是生产范例 |

## 延伸阅读(Profondir la lecture)

- [Lieber 等人：Jamba，一种混合 Transformer-Mamba 语言模型（arXiv:2403.19887）](https://arxiv.org/abs/2403.19887)Le nombre de personnes concernées est de 256 000 à 256 000 en moyenne.
- [AI21：Jamba 1.5，大规模混合 Transformer-Mamba（arXiv:2408.12570）](https://arxiv.org/abs/2408.12570): expansion后的家族, 公开 398B/94B 和 12B/52B 版本。
- [Gu、Dao：Mamba，以选择性状态空间实现线性时间序列建模（arXiv:2312.00752）](https://arxiv.org/abs/2312.00752)Le Jamba La Basée sur la Sélection SSM
- [Dao、Gu：Mamba-2（arXiv:2405.21060）](https://arxiv.org/abs/2405.21060): simplification structurée de l'état de l'espace
- [Lahoti 等人：Mamba-3（arXiv:2603.15569，ICLR 2026）](https://arxiv.org/abs/2603.15569)Le nombre de personnes concernées est de 2026 à 2026 en moyenne.
- [Gu 等人：用结构化状态空间高效建模长序列（arXiv:2111.00396）](https://arxiv.org/abs/2111.00396)Le programme de formation de la formation professionnelle est un programme de formation professionnelle.
