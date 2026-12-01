# DualPipe 并行(DualPipe Parallélisme)

> DeepSeek-V3 est un processeur graphique de 2,048 blocs H800 (GPU) formé par des spécialistes mixtes, un mélange d'experts, un MoE distribué à différents niveaux.

**Type:** Learn
**Languages:** Python (stdlib, schedule simulator), Rust
**Prerequisites:** 阶段 10 · 05（分布式训练、FSDP、DeepSpeed）、阶段 10 · 14（开放模型架构与 MoE）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Il y a quatre composants du bloc de travail du double piquet avant/contre-versus, ainsi que des fenêtres qui se superposent.
- 解释大规模流水线气泡问题,区分实际工程与宣传语中的无气泡──
- Hand工追踪 8 个流水线并行(Pipeline Parallelism,PP) processus、16 个微批次(Micro-Batch) du DualPipe 调度, confirmer la juste inverse du flux pour remplir les espaces vides de temps de l'autre。
- 陈述 DualPipeV(Sea AI Lab,2025): le poids: supprimer la duplication du paramètre, au prix d'une petite boue de gaz au cours du processus de mise en place d'un expert non activé.

## 问题(Le problème)

Dans environ 2K blocs H800 GPU, vous rencontrerez trois bouteilles superposées:

1. **内存压力（Memory Pressure）。**Chaque bloc de GPU est une partie du modèle de sauvegarde.
2. **流水线气泡（Pipeline Bubbles）。**传统流水线并行(GPipe、1F1B) Laissez la GPU attendre cette phase d'entrée ou de gradience 时空🏼 Dans 8 个阶段, même en utilisant la régulation 1F1B, il est également possible d'avoir environ 12% du temps de la GPU consommé sur la bulle🏼
3. **跨节点全互连（Cross-Node All-to-All）。**Le MoE avec des spécialistes parallèles distribuera les spécialistes à chaque point. Chaque fois que le premier et le dernier sont connectés, le mot est envoyé à l'expert, et le résultat est de nouveau transmis.

Chaque problème a un système unique: un échelon de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de contrôle de la phase de commande de la phase de commande de la phase de commande de la phase de commande de la phase de commande de la phase de commande de la phase de commande de la phase de commande de commande de la phase de commande de commande de la phase de commande de commande de la phase de commande de commande de commande de la phase de commande de commande de commande de commande de la phase de commande de commande de commande de commande de la phase de commande de commande de commande de commande de commande de la phase de commande de commande de commande de commande de commande de la phase de commande de commande de commande de commande de commande de commande de la phase de commande de commande de commande de commande de commande de commande de la phase de commande de commande de commande de commande de commande de commande de commande de commande de commande de commande de la phase de commande de commande.

報告結果:流水線氣泡幾乎消除,DeepSeek-V3's 14.8T 词元訓練中 GPU utilization rate dépasse 95%──

## 概念(Le concept)

### 流水线并行回顾(Réchauffement du parallélisme du pipeline)

Le modèle N est distribué à P 个设备――设备 `i`保存层 `i * N/P .. (i+1) * N/P - 1` Les petits lots de l'appareil 0 vers le haut vers le haut vers le haut vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le bas vers le vers le bas vers le bas vers le bas vers le vers le bas vers le vers le vers le bas vers le bas vers le bas vers le bas vers le vers le bas vers le vers le bas vers le bas vers le bas vers le vers le bas vers le vers le bas vers le bas vers le vers le vers le bas vers le vers le bas vers le bas vers le vers le vers le bas vers le vers le vers le vers le vers le bas vers le bas vers le vers le bas vers le vers le vers le bas vers le bas vers le bas vers le vers le vers le vers le vers le vers le bas.

GPipe(Huang 等人,2019) une fois de régulation une petite partie, gaspilla la majeure partie du temps de la GPU ⋅1F1B(Narayanan 等人,2021) Se traduit par l'exécution de plusieurs petites portions de avant et contre direction.

DualPipe plus loin, sur cette base, ajouter deux idées:

### 思路 1:工作块分解(Idee 1: décomposition en morceaux)

Chaque bloc de travail est divisé en quatre parties:

- **注意力（Attention）。**Q/K/V 投影、注意力和输出投影──
- **全互连分发（All-to-All Dispatch）。**跨节点通信,将词元送往对应专家──
- **多层感知机（Multilayer Perceptron，MLP）。**Le MoE 专家计算。
- **全互连合并（All-to-All Combine）。**跨节点通信,将专家输出送回

Les blocs de travail inversés augmentent ces opérations dans leur version de gradient. DualPipe va compléter la mise en relation avec le calcul de l'attention du prochain bloc de travail, et compléter la mise en relation avec le MLP du bloc de travail suivant.

### 思路 2: double direction调度(Idee 2: planification bidirectionnelle)

La phase P-1 est également réceptionnée par les deux parties en phase P-1.

Pour cette raison, appareil `i`Il faut en même temps conserver la couche de la ligne de l'eau.`i`Et la couche arrière`P - 1 - i`C'est le sens du DualPipe: chaque appareil conserve deux copies de la couche de modèle nécessaire, dans chaque direction une. Dans la dimension DeepSeek-V3, le coût de copie paramétrique est doublé.

Le point clé est que, dans une direction, le courant avant et l'inverse se recoupent dans une autre direction, en même temps que le courant de régulation unique, pour éliminer la boue.

### Hand工追踪调度 (un calendrier suivi à la main)

考虑 P = 4 个进程(Rank) 、8 个微批次,分为 4 个正向和 4 个逆向──时间从左向右推进,各行为设备进程──

```
           时间（Time）→
进程 0:  F1 F2 F3 F4  F5R F6R F7R F8R  B1 B2 B3 B4  ...
进程 1:     F1 F2 F3  F4/F5R F6R F7R   B1 B2 ...
进程 2:        F1 F2  F3/F5R F4/F6R    B1 ...
进程 3:           F1  F2/F5R F3/F6R    ...
```

F4/F5R indique: processus 1 dans le même temps, en même temps d'exécuter les petits lots de 4 de l'avant direction de la ligne de débit de gauche à droite) et les petits lots de 5 de l'avant direction de la droite à gauche ().

交叉流在进程 2 较早重叠,在进程 0 和 P-1 最晚重叠──调度中稳定的阶段,每个进程都将 X 方向的前向与 Y 方向的反向重叠──计算持续繁忙,前向所需的全部互连分发藏在反向计算内,全部互连合并藏在前向计算内,气泡被挤出──

### 气泡核算 (comptabilité à la bulle)

标准 1F1B 流水线气泡, c'est-à-dire le temps de chaque processus gaspillé:

```
bubble_1F1B = (P - 1) * forward_chunk_time
```

La mise à niveau de la bulle zéro réduit les bulles de gaz, mais ne s'est pas réduite à zéro. DualPipe, au cours de la phase de stabilisation, lorsque le nombre de petits lots peut être doublé par la profondeur de la ligne de débit, la bulle est réduite à zéro.

La propagande affirme que la boue est sans boue; la signification technique est que la boue ne se développe pas avec le nombre de séries.

### DualPipeV 改进(DualPipeV  le raffinement)

Sea AI Lab (en 2025) a découvert que, non à des fins de communication, la duplication par deux paramètres est un gaspillage. DualPipeV va être double-injecté en pente pour une configuration en V, il suffit d'un seul paramètre.

权衡如下:

| 特性 | DualPipe | DualPipeV | 1F1B | Zero Bubble |
|---------|---------|-----------|------|------------|
| 每设备参数副本数 | 2 | 1 | 1 | 1 |
| 气泡随微批次数的变化 | 恒定 | 小幅增长 | 增长 | 增长 |
| 计算与通信重叠 | 完全 | 部分 | 极少 | 部分 |
| 适用情形 | EP 密集的 MoE | 稠密模型或轻量 EP | 基线 | 任意流水线 |

### Pour 14,8T 词元训练的意义(Ce que cela signifie pour une course de jetons 14,8T)

DeepSeek-V3 est utilisé sur 2 048 blocs de GPU H800 et consomme environ 2,8 M de GPU. Il est utilisé à partir de 1 F1B.

Pour les entraînements à petite échelle (moins de 1k de GPU), DualPipe est trop complexe: les bulles de gaz sont plus petites par rapport au coût total, les entraînements de modèles secrets sont également très rares à rencontrer des capacités interconnectées.

### Dans la technique, où il est dans la pile)

- avec**完全分片数据并行（Fully Sharded Data Parallel，FSDP）**互补(阶段 10 · 05) ・・・FSDP 将模型参数分片到各进程,DualPipe 调度跨进程计算,两者可以组合──
- 兼容 **ZeRO-3**Les dossiers de statut de la copie de deux copies doivent être en accord avec le dossiers de la ZeRO.
- Œuvrer à la réforme des**自定义全互连内核（Custom All-to-All Kernels）**DeepSeek's open source内核是参考实现

```figure
expert-capacity
```

## Utilisez-le

`code/main.py`Il est un appareil de réception.`(P, n_micro_batches, schedule)`, imprimé 1F1B、Zero Bubble、DualPipe 和 DualPipeV taux d'utilisation de chaque étape stable.

La valeur du simulateur est de: modifier le nombre de P et de petits lots, observer comment le taux de bulles de 1F1B augmente, tandis que DualPipe ne va pas.

Précédents de l'intégration:

- 选择能整除微批次的流水线并行深度──
- 确保专家并行网格(Mesh) support双向全互连──DeepSeek 内核可作为参考──
- 首次使用预计要花一周调试调调本身, état记录细节繁──
-  Le taux d'utilisation de la GPU par le processus de surveillance, et non seulement le taux de référence,  Les bénéfices de DualPipe proviennent de la réduction du temps de retard du processus 🏻

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-dualpipe-planner.md` Donner des instructions à un groupe de règles de formation (GPU, numéros, toponymes, connexions et modèles), elle propose des stratégies de fluctuation des lignes de transport, des algorithmes de régulation et des proportions de bulles prévues pour la taille de l'objectif.

## 练习(Les exercices)

1. Utilisation `(P=8, micro_batches=16, schedule=dualpipe)`et `(P=8, micro_batches=16, schedule=1f1b)`运行  référencement`code/main.py` calculer la différence de taux d'utilisation de la GPU, exprimée en un nombre de GPU de 1 million de mots par entraînement

2. Le dessin`(P=4, micro_batches=8, schedule=dualpipe)`La régularisation des températures est la première fois que les bulles de gaz ne sont pas observées.

3. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 图 5── trouver une fenêtre de superposition du DualPipe avant vers le travail dans le bloc, expliquer la façon dont la régulation le cache──

4. Le calcul du double-pipe en 70B 密模型、P=8 流水线阶段, ainsi que le 671B MoE 模型、P=16 阶段, détermine le ratio de deux fois plus de débit en MoE: la plupart des débités appartiennent à des spécialistes, déjà divisés en un plus grand groupe EP。

5. Pour comparer les deux types de régulateurs à double sens de la chimère de 2021, le paragraphe 3.4 de l'article de référence indique que la chimère ne possède pas deux caractéristiques spécifiques.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线气泡（Pipeline Bubble） | “各进程空闲时间” | 流水线阶段等待输入或梯度而浪费的 GPU 周期 |
| 一前向一反向（One Forward One Backward，1F1B） | “默认流水线调度” | 交错执行一次前向和一次反向，是 DualPipe 对比的基线 |
| Zero Bubble | “Sea AI Lab 2023” | 将反向拆为 B（输入梯度）和 W（权重梯度），几乎填满流水线 |
| DualPipe | “DeepSeek-V3 调度” | 双向流水线加计算通信重叠，气泡不随微批次数增长 |
| DualPipeV | “减半” | V 形改进，去掉两倍参数复制，代价是气泡稍大 |
| 工作块（Chunk） | “流水线工作单元” | 一个微批次经过一个流水线阶段的一次前向或反向 |
| 全互连分发（All-to-All Dispatch） | “把词元送给专家” | 将词元路由到指定 MoE 专家的跨节点通信 |
| 全互连合并（All-to-All Combine） | “取回专家输出” | MLP 后收集专家输出的跨节点通信 |
| 专家并行（Expert Parallelism，EP） | “专家分布在各 GPU” | 将 MoE 专家分片到各进程，让不同 GPU 保存不同专家 |
| 流水线并行（Pipeline Parallelism，PP） | “层分布在各 GPU” | 将模型层分片到各进程，是 DualPipe 调度的维度 |
| 气泡比例（Bubble Fraction） | “浪费的 GPU 时间” | (bubble_time / total_time)，DualPipe 将其推向零 |

## 延伸阅读(Profondir la lecture)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437），第 3.3.2 节和图 5](https://arxiv.org/abs/2412.19437):DualPipe  principal référence
- [DeepSeek：DualPipe GitHub 仓库](https://github.com/deepseek-ai/DualPipe): ouverture à la réalisation, contenant DualPipeV
- [Qi 等人：零气泡流水线并行（arXiv:2401.10241，Sea AI Lab 2023）](https://arxiv.org/abs/2401.10241)Une bulle zéro.
- [Sea AI Lab：去掉 Dual 后，DualPipe 可以更好](https://sail.sea.com/blog/articles/63)Le projet de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de
- [Narayanan 等人：PipeDream / 1F1B（arXiv:1806.03377，2018–2021）](https://arxiv.org/abs/1806.03377)Le double-pipe à la 1F1B
- [Huang 等人：GPipe（arXiv:1811.06965，2018）](https://arxiv.org/abs/1811.06965)Le problème de la pollution de l'air:
