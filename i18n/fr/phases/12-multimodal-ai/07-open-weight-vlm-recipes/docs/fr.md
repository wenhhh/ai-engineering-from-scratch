# 开放权重 VLM 方案: réellement important facteur

> 20242026 année de libre accès VLM  littérature plein de consommation Tableau. Apple MM1 testé 13 compositions de codeurs d'images, de connecteurs et de données mixtes; Allen AI Molmo prouve une description artificielle détaillée supérieure à GPT-4V 蒸; Cambrian-1 a réalisé 20+ types de codeurs comparés; Idefics2 明确了五维设计空间; Prismatic VLMs comparent 27 types de programmes de formation sur la base contrôlée.

**Type:** Learn + lab
**Languages:** Python, TypeScript（标准库，消融表解析器 + 方案选择器）
**Prerequisites:** 阶段 12 · 05（LLaVA 基线）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- Il est également possible de créer des modèles de conception en fonction de la taille de l'image.
- 阅读 MM1 / Idefics2 / Cambrian-1 消融表,预测哪个调节项影响给定基准──
-  En fonction du budget et du groupe de tâches calculés, le nouveau système de VLM est utilisé pour la sélection des systèmes de codeur, de connecteur, de données et de résolution.
- 解释相同词元数下,为什么详细人工描述优于GPT-4V 蒸──

## 问题(Le problème)

La plupart des différences entre VLM et les VLM les plus avancés ne sont pas architecturales, mais plutôt données, résolution et choix de codeur.

L'utilisation de la description pour le pré-entraînement + LLaVA-Instruct-150k── comme base de ligne n'est pas incorrecte, mais la limite maximale de l'AMMU est d'environ 35%──

Le modèle de cette vague de 2024 (MM1、Idefics2、Molmo、Cambrian-1、Prismatic VLMs) a été réalisé de manière exhaustive.

## 概念(Le concept)

### 五维设计空间 (l'espace de conception à cinq axes)

Les idées2(Laurençon  et al., 2024) énumèrent ces dimensions:

1. 图像编码器(Codeur d'image) ――CLIP ViT-L/14、SigLIP SO400m/14、DINOv2 ViT-g/14、InternViT-6B── différentes blocs d'image du codeur de taille、 résolution et objectif de formation préalable diffèrent。
2. 连接器(Connecteur) ――MLP(2-4 层)、Q-Former(32 查询 + 交叉注意力)、Percepteur 重采样器(64 查询)、C-Abstractor(卷积 + 双线性池化)。
3. Le modèle de langue (Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5。
4. Les données de formation sont fournies par les équipes de formation et de formation.
5. Résolution de la résolution (Résolution) ⋅ Fixé 224/336/448 ⋅ AnyRes ⋅ original

Chaque VLM produit une sélection sur chaque dimension. La plupart des différences sont expliquées par la dimension 1⁄4, et non par le choix du connecteur.

### 维度 1:编码器优于连接器(Axe 1: encodeur > connecteur)

MM1 第 3.2 节 表明: de CLIP ViT-L/14 换为 SigLIP SO400m/14,MMMU 提升 3+ 个百分点;连接器 de MLP 换为 Perceiver 重采样器,提升不到 1 个百分点──Idefics2 复现结果:SigLIP > CLIP;相同词元数下,Q-Former ≈ MLP ≈ Perceiver──

Le système de codeur de vision cambrienne est en cours de développement en 2024. Il s'agit d'un système de codeur de vision cambrienne qui est en cours de développement en 2024.

Le codeur par défaut de VLM est SigLIP 2 SO400m/14, utilisé pour les caractéristiques de langage et d'émotion, parfois avec DINOv2 ViT-g/14 caractéristiques avec le cluster de vision spatiale de Cambrien.

### 维度 2: connecteur design差别不大(Axe 2: conception du connecteur est un lavage)

MM1、Idefics2、Prismatic 和 MM-Interleaved ont tous obtenu la même conclusion: le nombre de mots visuels fixes, l'architecture du connecteur n'affecte presque pas les résultats.

Le nombre de mots est vraiment important. Plus de vues sont importantes.

La comparaison entre Q-Former et MLP est un problème de coûts, mais pas de qualité: quel que soit le résolution de l'image, Q-Former va limiter les mots à 32-64; MLP 输出全部图像块词元──高分辨率输入下, Q-Former 省 LLM 上下文;低分辨率下,差异可视为噪音──

### 维度 3:LLM 规模决定上限(Axe 3: La taille de la LLM fixe le plafond)

Dans chaque article de VLM, le LLM va doubler de 7B à 13B, tout en augmentant de 2 à 4 points de MMMU à 70B, la plupart des bases tendent à être en train de se développer.

C'est la raison pour laquelle Qwen2.5-VL-72B et Claude Opus 4.7 ont été très populaires: le modèle de langage est très grand.

### 维度 4: données, détaille de l'artisanat description优于蒸(Axe 4: données  détails des légendes humaines sur la distillation)

Molmo + PixMo(Deitke 等人,2024) est un ouvrage que tout le monde devrait lire en 2024.

Molmo-72B sur tous les 11 piliers a battu Llama-3.2-90B-Vision. La différence provient de la qualité de la description, et non de la structure.

PartageGPT4V(Chen 等人,2023)和 Cauldron(Idefics2) également suivre ce raisonnement,混合人工与GPT-4V 描述──趋势明确:面向 2026年前沿,描述密度 > 描述数量 > 蒸便利性──

### 维度 5:分辨率 et son调度 ((Axe 5: résolution et son horaire)

Idéfics2 消融结果:384 -> 448 提升 1-2 个百分点;通过图像分断(AnyRes) de 448 -> 980, sur le基准 OCR 再提升 3-5 个百分点── entraînement de résolution fixe dans le moyen et même taux de précision positionner sur la période de la plateforme; progressivement améliorer la résolution(de 224 开始,以 448 或原生分辨率结束) entraînement plus rapide, rendement final plus élevé──

Cambrian-1 a étudié le poids de la résolution et des mots: sous la quantité de calcul fixe, on peut choisir plus de mots à résolution plus basse, ou moins de mots à résolution plus élevée.

2026 Programme de production: phase 1 en formation de résolution fixe 384; phase 2 en utilisant des missions OCR à haute résolution de 1280 personnes.

### La comparaison prismatique contrôlée)

Les VLM prismatiques (Karamcheti et autres, 2024) contrôlent toutes les dimensions.

- Chaque image visuelle est représentée par une différence de 60%
- 编码器选择解释 environ 20%
- 连接器架构解释约5%──
- 其他所有因素 (数据混合、调度器、学习率) expliquer le reste d'environ 15%

C'est juste une brève analyse, mais c'est la réponse la plus claire de la littérature à ce qu'il faut avant de se fondre.

### Un choix pour 2026)

Selon les preuves, le programme VLM de mise en œuvre par voie d'ouverture de nouveaux projets de 2026:

- 编码器:带 NaFlex 的原生分辨率 SigLIP 2 SO400m/14;若需要分割/依据关联(Grounding), avec DINOv2 ViT-g/14 拼接以获取密集特征──
- 连接器:作用于图像块词元的两层 MLP──除非词元受限,否则跳过Q-Former──
- LLM: Qwen2.5 / Llama-3.1 / Gemma 2, selon le but延迟选择;重成本选 7B,重质量选 70B。
- Date:PixMo + ShareGPT4V + Cauldron, réapprovisionnement des tâches spécifiées Date de commande:
- Résolution: 动态 长边最小 256、最大 1280 像素)
- 调度: étape 1 à l'aide de projecteurs), étape 2 à l'aide de micro-modèles, étape 3 à l'aide de micro-modèles spécifiques

Chaque sélection par défaut peut être tracée jusqu'à la fin de ce cours.

```figure
l5-vlm-recipe-knobs
```

## 实际应用(Utilisez-le)

`code/main.py`Il a coordonné MM1 et Idefics2 消融表的精简版,让你查询:

-  à déterminer le budget X et les tâches Y, quelles sont les solutions à suivre ?
-  Dans 7B Llama 上将 SigLIP 换成 CLIP, prévue MMMU 差异是多少?
- Pour obtenir une réponse de confiance de 80%, quelle dimension doit-on d'abord dissiper ?

output est une liste des programmes de différences de base prévue, ainsi que des suggestions de pré-découplement 

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-vlm-recipe-picker.md` donner un ensemble de tâches à des objectifs, un budget de calcul et un objectif de retard, il produit un programme complet, un programme complet, un programme de programmation, un système de connexion, un système de gestion de données, une combinaison de données, une régulation de résolution, et il est utilisé pour chaque choix de référence en fonction de la correspondance de la gestion de la gestion de projet.

## 练习(Les exercices)

1. Le budget de la formation 2B LLM est fixé à 50 millions de dollars, quel éditeur a gagné ?

2. Cambrian-1 发现,拼音 DINOv2 + SigLIP 在视觉中心基准上优于单独使用任一,但在MMMU上没有增加信号――预测哪些基准升升,哪些保持不变――

3. L'objectif est de créer une interface mobile de l'application 2B LLM 智能体── sélectionner des éditeurs, des connecteurs, des résolutions et des données mixtes── utilisant des données spécifiques pour chaque sélection──

4. Molmo fournit 4B et 72B modèle.

5. Œuvre d'un tableau de fusion, en 7B VLM, la différenciation entre la qualité des données mixtes et la qualité des éditeurs.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 消融（Ablation） | “调整一个旋钮” | 多次训练仅在设计空间的一个维度上不同，其他所有因素保持不变 |
| 连接器（Connector） | “桥接器” / “投影器” | 将视觉编码器输出映射到 LLM 词元空间的可训练模块（MLP、Q-Former、Perceiver） |
| 详细人工描述（Detailed human caption） | “密集描述” | 多句人工撰写的描述（通常 80-300 词元），比网页替代文字更丰富 |
| 蒸馏（Distillation） | “GPT-4V 描述” | 由更强专有 VLM 生成的训练数据；方便，但容易继承幻觉 |
| AnyRes / 动态分辨率（dynamic res） | “高分辨率路径” | 通过分块或 M-RoPE 输入大于编码器原生分辨率的图像 |
| 分辨率渐增（Resolution ramp） | “课程式训练” | 从低分辨率开始并逐渐提高的训练调度，加快对齐学习 |
| 视觉中心基准（Vision-centric bench） | “CV-Bench / BLINK” | 强调细粒度视觉感知，而非语言密集推理的评估 |
| PixMo | “Molmo 的数据” | Allen AI 的 712K 张密集描述图像数据集；将人工语音转录为密集描述 |

## 延伸阅读(Profondir la lecture)

- [McKinzie 等人：MM1（arXiv:2403.09611）](https://arxiv.org/abs/2403.09611)
- [Laurençon 等人：Idefics2 /《构建 VLM 时的重要因素（What matters building VLMs）》（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Deitke 等人：Molmo 与 PixMo（arXiv:2409.17146）](https://arxiv.org/abs/2409.17146)
- [Tong 等人：Cambrian-1（arXiv:2406.16860）](https://arxiv.org/abs/2406.16860)
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)
