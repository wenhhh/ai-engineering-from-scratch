# Attention à la réparation, recherche approfondie de la NSA)

> Les résultats de la recherche de l'analyse de l'attention sont les suivants: les résultats de la recherche de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de l'attention de

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 12 课（键值缓存、FlashAttention）、阶段 7 第 15 课（注意力变体）、阶段 10 第 16 课（差分注意力）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Expliquer les trois branches de l'Agence nationale de sécurité et les informations qu'elle capture.
- Expliquer à la NSA pourquoi il est possible de pratiquer l'entraînement de la vie, alors que la méthode de raréfaction de l'attention est utilisée uniquement pour la préconisation.
- Pour réduire la taille du bloc et choisir le top-k en pourcentage, calculer la quantité de calcul de l'attention totale par rapport à la quantité de calcul de l'attention totale par rapport à la quantité de 64k en haut et en bas.
- Utiliser Python 標準庫 dans une séquence de synthèse courte pour réaliser un ensemble de trois branches, vérifier les contrôles de poids et les comportements.

## 问题(Le problème)

La longueur du processus est N, l'attention totale est nécessaire à chaque étape.`O(N^2)`时间与 `O(N)`La valeur de la clé de stockage est de 64 kms, le nombre de mots et le coût de chaque million de mots sont principalement dirigés par l'attention.

稀疏注意力(Sparse Attention) est une réponse évidente. Les tentatives précédentes ont été divisées en deux catégories.

Origines: Rares notes de formation (Native Sparse Attention, NSA, Yuan, etc., DeepSeek, Beijing University, Washington University, ACL 2025) et deux autres: modèle apprenant pendant la formation préliminaire rare notes de formation, réadapté à l'algorithme du noyau, réalisé en raison de la réelle économie de calcul.

## 概念(Le concept)

### 三个并行分支(trois branches parallèles)

Pour chaque requête, l'Agence nationale de sécurité a mis trois points d'attention sur le stockage de la valeur clé:

1. **压缩分支（Compressed Branch）。**词元按大小 `l`Les blocs, généralement de 32 ou 64 blocs, sont compressés en un seul mot de résumé.

2. **选择分支（Selected Branch）。**Utiliser le nombre d'attentions de la branche de compression, identifier les blocs supérieurs les plus liés à la requête actuelle.

3. **滑动窗口分支（Sliding-window Branch）。**查询关注 récemment `W`个词元, généralement 512 , obtenir localement sur la base de la phrase.

Trois branches de sortie par le biais de la formation de la formation

```math
\text{out} = g_{\text{cmp}} \cdot \text{out}_{\text{cmp}} + g_{\text{sel}} \cdot \text{out}_{\text{sel}} + g_{\text{win}} \cdot \text{out}_{\text{win}}
```

`g_cmp, g_sel, g_win`Les PMP sont en charge de la sortie des PMP.

### Pourquoi est-ce "trainable natif")

选择 top-k 块是离散步骤,离散操作会中断梯度流 (gradient flow) ⋅往往稀疏注意力研究 ⋅往往稀疏注意力研究 ⋅往往稀疏注意力研究 ⋅往往往稀疏注意力研究 ⋅往往往稀疏注意力研究 ⋅往往往稀疏注意力研究 ⋅往往往往的反向传播 ⋅往往往的反向传播 ⋅往往往的反向传播 ⋅往往往的反向传播 ⋅往往往的反向传播 ⋅往往往的反向传播 ⋅往往的反向传播 ⋅往往的反向传播 ⋅往的反向传播 ⋅往的反向传播 ⋅往的反向传播 ⋅往的反向传播 ⋅往的反向传播 ⋅往的反向传播 ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                            

NSA contourne ce problème: la branche de compression elle-même est orientée vers une séquence complète, une attention à la grossièreté minuscule. Le top-k est simplement une attention à la plus haute concentration de la branche de compression, à choisir les petits blocs de compression. La échelle est de transmettre sa propre sortie à la branche de compression, plutôt que de passer par le bloc de sélection.`top_k`L'indexation ne possède pas de gradient: elle ne contrôle que les blocs qui sont insérés dans l'inventaire.

C'est pourquoi la NSA peut être utilisée pour la formation préliminaire de bout en bout.

### 硬件适配内核(Noyau aligné sur le matériel)

NSA interne nucléaire pour le GPU moderne Layer de conception de l'intérieur. L'extérieur de cycle selon GQA 组载入查询, cycle interne pour chaque groupe d'obtenir l'attribution rare KV 块, re en statique avec l'accès à l'accès statique Memory, SRAM) dans le calcul attention.

Rapport de thèse Triton 内核在 64k 解码时比 FlashAttention 快9倍,并加速随序列长度增长──前向和反向内核均已提供──

### 计算预算 (Le budget de calcul)

Pour faire`N`Pour la longueur du processus,`l`Pour le bloc de taille,`k`Pour le nombre de choix,`w`Pour la vitre,`b`Pour choisir un bloc de taille, il est généralement égal à`l`Il y a une autre.

- 压缩分支: chaque enquête `O(N/l)`- Je suis un homme.`O(N * N / l)`Il y a une autre.
- 选择分支: chaque enquête `O(k * b)`- Je suis un homme.`O(N * k * b)`Il y a une autre.
- 滑动分支: chaque enquête `O(w)`- Je suis un homme.`O(N * w)`Il y a une autre.

总计:`O(N * (N/l + k*b + w))`Il y a une autre.

- Je suis là .`N = 64k, l = 64, k = 16, b = 64, w = 512`, pour chaque enquête`1000 + 1024 + 512 = 2536 keys`, l' attention totale est pour`64000 keys`, calculée à 25 fois.

- Je suis là .`N = 128k, l = 64, k = 16, b = 64, w = 512`, pour chaque enquête`2000 + 1024 + 512 = 3536 keys`, l' attention totale est pour`128000 keys`, en diminuant 36 fois, le bénéfice augmente avec la longueur de la séquence, c'est l'objectif central.

### Comparer avec d'autres méthodes

| 方法 | 可微 | 真实推理加速 | 远距离召回 |
|--------|---------------|----------------------|-------------------|
| 仅滑动窗口 | 是 | 是 | 失败 |
| 跨步 / 块稀疏 | 是 | 是 | 部分 |
| KV 剪枝（H2O、StreamingLLM） | 不适用，推理时方法 | 是 | 部分 |
| MoBA（Moonshot） | 部分 | 是 | 良好 |
| NSA | 是，原生可微 | 是，64k 时 9 倍 | 与完整注意力相当 |

Le MoE est un concept de formation de base qui est essentiellement le même que le MoBA.

```figure
sliding-window-attention
```

## 动手实现(Cachez-le)

`code/main.py`Dans la séquence de synthèse courte, réaliser trois branches,并 montrer:

- 压缩MLP:为教学清晰,使用简单平均值池化(Mean Pooling)基线;真实NSA 使用可学习MLP。
- Le top-k de la sélection de blocs est entraîné par le comprimé.
- Récemment`w`Attention à la vitre de glissement
- - Je suis en train de le faire.
- Comparé à la quantité d'impression calculée par l'attention totale.

### 第 1 步:将词元压缩为块(Étapes 1: compresser les jetons en blocs)

```python
def compress(K, l):
    n = len(K)
    n_blocks = (n + l - 1) // l
    out = []
    for b in range(n_blocks):
        start, end = b * l, min((b + 1) * l, n)
        block = K[start:end]
        summary = [sum(row[d] for row in block) / len(block) for d in range(len(K[0]))]
        out.append(summary)
    return out
```

### Section 2 步: comprimée分支注意力

Pour la requête et la compression, le code de la compression est utilisé comme un signal de sélection.

### 第 3 步: sélection de bloc de haut en bas

选择分数最高 `k`个压缩块的索引,载入其原始未压缩词元,再计算注意力──

### Section 4 步:滑动窗口注意力(Étapes 4: Attention à la fenêtre coulissante)

取最近 `w`个词元, à leur fonctionnement attention standard.

### 第 5 步:门控与组合(Étape 5: porte + combinaison)

Pour la requête, le petit MLP pour l'entrée est divisé en trois portes, le contrôle des charges, et le contrôle des charges.

### 第 6 步: calcul de la quantité de calcul

 imprimer les clés et le total des questions concernées par chaque section, avec une attention totale `N`Pour les autres, le nombre de personnes concernées est de 1024`l = 32, k = 4, w = 128`时,NSA                                     `32 + 128 + 128 = 288`L'attention totale est de 1024 points, réduite de 3,5 fois.

## 实际应用(Utilisez-le)

La NSA a été utilisée pour DeepSeek 自身长上下文预训流水线──截至2026年4月,公开推理集成状态为:

- **DeepSeek 内部**Le programme de recherche est basé sur la recherche de données et de données.
- **vLLM**: sont en train de développer une expérience de l'Agence nationale de sécurité (NSA) pour DeepSeek-V3.x.
- **SGLang**Le programme de production de l'Agence nationale de sécurité a été publié.
- **llama.cpp / CPU**: non supportée; en termes de CPU, la décomposition interne n'est pas valable

适合使用 NSA:

- objectif sur la liste des programmes de formation supérieure à 64 000 et calculer le budget de formation préalable ou continue
- La mise en place de la recherche en profondeur est une priorité pour la sécurité nationale.

Situation inappropriée:

- Le modèle de formation de l'attention précoce est déjà déployé, sans formation continue, on ne peut pas modifier l'Agence nationale de sécurité.
- En plus de 16 000 livres, les ventes sont supérieures à la consommation.
- Le premier lot de l'équipe de communication est en retard.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-nsa-integrator.md` donner une définition des spécifications de formation, générer des programmes d'intégration de la NSA: blocs de compréhension en taille, de haut en bas, de fenêtres de glissement, de fenêtres de contrôle de la PLM, de largeur, de sélection nucléaire, ainsi que des évaluations de la structure suffisantes pour prouver des modifications raisonnables de la structure spécifique.

## 练习(Les exercices)

1. Dans 1024 词元合成序列上运行 `code/main.py` utiliser trois groupes pré-sélection `(l, k, w)`, imprimer le calcul de quantité. Pour trouver le minimum de nombre de requêtes, tout en conservant une attention relativement complète dans les tests de l'aiguille de la mer, 95% de la prévision du taux de réaction.

2. Remplacer le compresseur de pile de valeur moyenne par un petit MLP, à deux niveaux, dimension cachée 32 ⋅ entraîner sur une tâche de synthèse de la valeur moyenne du bloc de signal, la mesure de la distance de confusion entre les données laissées sur la base de pile de valeur moyenne par rapport à la ligne de base ⋅

3. 实现门控 MLP,以查询为输入,输出三个标量――展示合理行为:随机查询时近似均加权,命中远远块时主要加权选择分支――

4. 计算支持 NSA's 70B 模型在 128k 上下文的键值缓存预算,8 KV 头、头维度 128、BF16──与完整注意力和MLA相比,第10阶段第14课已显示MLA 数值──找出 NSA 细粒度分支键值缓存等于完整注意力时序列长度──

5. 阅读 NSA 论文(arXiv:2502.11089) 第4节, using三句话解释为什么复用压缩分支注意力分数做顶-k 选择,而不是单独计算路由分数──答案必联系梯度流──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 压缩分支（Compressed Branch） | “粗粒度视图” | 对块平均键计算注意力，每查询 $O(N/l)$ 个键，提供全局上下文 |
| 选择分支（Selected Branch） | “Top-k 块” | 对压缩分支分数最高的 `k` 个块进行细粒度注意力 |
| 滑动窗口（Sliding Window） | “局部上下文” | 对最近 `W` 个词元计算注意力，捕获短程模式 |
| 原生可训练性（Native Trainability） | “开着稀疏做预训练” | 稀疏模式在预训练中学习，而非推理时外挂 |
| 压缩块大小 l（Compression Block Size l） | “粗粒度视图的组大小” | 合成一个摘要的词元数，通常 32-64 |
| Top-k | “保留哪些块” | 读取原始词元的压缩块数量，通常 16 |
| 滑动窗口 W（Sliding Window W） | “局部注意力半径” | 通常 512，更短损害局部连贯性，更长浪费计算 |
| 分支门控（Branch Gate） | “如何混合三路” | 逐位置 MLP 输出，为三个分支贡献加权 |
| 硬件适配（Hardware Alignment） | “内核友好的稀疏” | 选择使实际 GPU 内核能兑现理论加速的稀疏模式 |
| DeepSeek 稀疏注意力（DSA） | “NSA 后继” | Deepseek Sparse Attention，DeepSeek 技术谱系中 NSA 之后的架构 |

## 延伸阅读(Profondir la lecture)

- [Yuan 等：《原生稀疏注意力：适配硬件且可原生训练的稀疏注意力》（arXiv:2502.11089，ACL 2025 最佳论文）](https://arxiv.org/abs/2502.11089): original
- [《DeepSeek-V3 技术报告》（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437): NSA 面向的架构家族
- [Moonshot AI：《MoBA：面向长上下文大语言模型的混合块注意力》（arXiv:2502.13189）](https://arxiv.org/abs/2502.13189): étude, attention sur l'application du MoE
- [Beltagy 等：《Longformer：长文档 Transformer》（arXiv:2004.05150）](https://arxiv.org/abs/2004.05150): origines du mouvement des fenêtres
- [Xiao 等：《StreamingLLM：使用注意力汇聚点的高效流式语言模型》（arXiv:2309.17453）](https://arxiv.org/abs/2309.17453)Le programme de réforme de la loi sur les droits de l'homme
- [Dao 等：《FlashAttention-2》（arXiv:2307.08691）](https://arxiv.org/abs/2307.08691)L'Agence nationale de la sécurité nucléaire a dépassé 64 000 heures.
