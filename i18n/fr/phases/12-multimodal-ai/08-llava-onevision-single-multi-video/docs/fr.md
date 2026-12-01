# LLaVA-OneVision: un modèle pour le traitement de un seul graphique, un seul graphique et un seul modèle vidéo)

> LLaVA-OneVision (Li 等人, 2024 août) a été lancé par VLM dans le monde entier. Il a été créé un réseau de modèles indépendants: traitement de modèles simples LLaVA-1.5, Mantis、VILA, etc., ainsi que des modèles vidéo vidéo-LLaVA、Video-LLaMA, etc. Chaque modèle sur son propre fondement réussit, mais ne peut pas survivre à d'autres scénarios. LLaVA-OneVision, en passant par un programme de formation, permet de faire en sorte qu'un modèle soit à la pointe de trois scénarios.

**Type:** Build
**Languages:** Python, TypeScript（标准库，词元预算求解器 + 课程规划器）
**Prerequisites:** 阶段 12 · 05（LLaVA）、阶段 12 · 06（任意分辨率）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- Œuvres de conception et d'écriture Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de conception Œuvres de
- Arrêtez de vous inscrire dans un programme de formation de la technique de déplacement vidéo, éviter les catastrophes et l'oubli (oubli catastrophique)
- Expliquer pourquoi le modèle unifié des mêmes paramètres est meilleur que le modèle spécial lorsqu'il est correctement organisé.
- Il s'agit d'un rapport de trois facteurs:

## 问题(Le problème)

单图、多图和视频分别, des exigences différentes ont été formulées pour le modèle.

单图需要高分辨率词元 (environ 2880 个视觉词元), pour reconnaître OCR 和细节──

Il faut un tableau avec une résolution moyenne de plusieurs images (environ 576 mots par jour), pour que les images puissent être placées sur le tableau ci-dessous.

视频需要许多低分辨率(池化后每约196 词元),以捕捉时间动态──每样本预算:8-32 ,每 196 词元,总计1600-6200 词元──

Lorsqu'on entraîne un modèle indépendant, on peut choisir un budget.

UnVision 之前,默认答案是训练一个场景,忽略其他场景──视频-LLaVA 通过额外训练阶段为图像模型补充视频能力──LLaVA- NEXT 通过分块加入多图支持──没有哪个能妥善处理全部三种场景──

## 概念(Le concept)

### Le budget du jeton OneVision)

LLaVA-OneVision ne fixe pas un nombre précis de mots, mais équilibre le nombre maximal de mots visuels de chaque échantillon, permettant à trois scénarios de se situer dans la même zone entre environ 6 000 et 9 000 mots et d'adopter une distribution différente selon les scénarios:

- 单图:AnyRes-Max-9( le plus grand nombre de 9 块加 1 个基础视图), chaque 384x384 视图经 SigLIP SO400M 产生 729 个词元──上限:729 * (1 + 9) = 7290 个词元──
- 多图:每张图像分辨率为 384(不分块),不池化,729 词元──最多12 张图像 → 8748 词元──
- 视频: maximum 32 , résolution 384, adoption 2x2 双线性池化 → 每 196 词元──总计:32 * 196 = 6272 词元──

Cette distribution permettra de maintenir le volume total maximum dans le même niveau de quantité, en évitant une situation dominée par un contexte ou un degré.`code/main.py`Le programmeur utilise un budget scolaire plus petit de 4096 pour présenter la même logique d'équilibre.

### 三阶段课程 (Le programme de trois étapes)

LLaVA-OneVision 分三阶段 entraînement:

1. 单图监督微调(SFT,SI 阶段) ⋅ Toutes les données sont uniques, en haute résolution AnyRes 输入上训练,教授感知、OCR 和细粒度理解──使用LLaVA-NeXT 数据及 OneVision 专用单图数据──
2. Une vision SFT(OV 阶段) ――混合单图 + 多图 + 视频(均采样), selon la formation du budget, modèle de traitement de l'assemblage de la même forme──不重置权重, de la phase SI 继续──
3. 任务迁移 (Tasks transfer,TT 阶段) ∼ Continuer à utiliser le groupe de tâches cibles, généralement en fonction du produit et du poids des images ou des vidéos ∼ appartient à la déploiement de la tâche.

Le principal est le suivi des cours. Même si les données sont les mêmes, la vidéo ou le tableau de l'image ne sont pas aussi bons que les images.

### Pourquoi le programme de formation est efficace ?

单图训练建立感觉基础――图像块词元携带细粒度视觉特征,LLM学习将其与文本整合――多图和视频引入结构挑战,例如哪张图是哪张、什么先发生;没有扎实感觉基础,这些很难学会――

Si tous les scénarios sont combinés à partir de zéro, le modèle sera dépourvu de sensation sur la perception (environ un seul lot de données limitées), sur la structure (environ un grand nombre de données vidéo) et le modèle suivra le modèle de la conception de la conception, mais la compréhension visuelle sera faible.

ordre de cours permet au modèle d'acquérir la capacité de perception d'abord à partir de la phase SI, puis de l'obtenir à partir de la phase OV la capacité de composition et de calcul du temps, tout en conservant les deux.

### 跨场景涌现技能(Émergentes compétences en scénarios croisés)

LLaVA-OneVision 论文报告三项涌现能力:

1. La conception de plusieurs caméras de conduite est une pratique qui consiste à utiliser plusieurs images et vidéos séparément; la conception de plusieurs caméras de conduite est une pratique qui exige la compréhension de la scène de conduite.
2. 标记集提示──用户使用编号标记图中对象,模型推理标记3 相对标记7 正在做什么── entraînement ne fait plus de marque ni de marque, mais passe par l'espace en fonction de la relation avec le tableau 更多引用的组合学会──
3. iPhone 截图智能体── utilisateur fournit iPhone 屏幕截图, exigences de planification la prochaine fois cliquez── modèle entraîné par UI 截图、 utilisateur flux de travail vidéo et de nombreux dessins, ainsi généralisé à l'utilisation de l'écran intelligent──

Ces tâches ne sont pas directement formées, mais sont issues de la structure composée du programme.

### 视觉词元池化(Pour le regroupement des jetons visuels)

词元预算要求池化. OneVision 在二维图像块网格上使用双线性插值. Interpolation bilatérale.

Chaque scène est elle-même un superparamètre.

### LLaVA-OneVision-1.5

L'expérience de la LLaVA-OneVision-1.5 est en cours de développement.

### Comparé à Qwen2.5-VL

Qwen2.5-VL(第 12.09 课)选择不同──它使用M-RoPE 和动态 FPS,取代固定池化──预算随输入扩展:1 分钟视频比 5 秒视频使用更多词元──LLaVA-OneVision 固定预算,调整池化──两者都有效,在可配置性和可预测性之间做出不同权衡──

```figure
l5-onevision-budget
```

## 实际应用(Utilisez-le)

`code/main.py`Pour un programme et un budget VLM  OneVision     Plan de cours et de budget                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

- Pour chaque scène, la résolution est répartie, les facteurs et les nombres sont répartis.
-  Inspecter chaque scénario 
- 報告预期词元数、LLM 浮点运算量(FLOPs), ainsi que les cas où les mots ne sont pas disponibles。
- 打印逐阶段训练调度──

Utilisez-le pour planifier une petite modification de OneVision ou pour vérifier si le coût de chaque demande de la déploiement VLM est raisonnable.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-onevision-budget-planner.md` Donner une distribution des tâches et un budget de chaque échantillon, il produit des facteurs de résolution, de mise en place de la formation, de la vidéo, du nombre de cours et du poids de la phase de cours.

## 练习(Les exercices)

1. 产品支持 80% 单图、10% 多图(2-4 张图像) 、10% 视频(8-16 ) 。设计词元预算──不做重度多图处理节省出的额外预算,应放在哪里?

2. L'étude LLaVA-OneVision Section 4.3 节 (涌现能力)  propose un cours possible, mais le quatrième épisode de l'étude n'a pas été rapporté.

3. 交换课程顺序:先多图,再单图,最后视频──预测哪些基准会下降,以及原因──

4. Le rapport de thèse de la formation vidéo de base par échantillon ne prend que 8 ── peut-il être généralisé à 30 secondes de vidéo de la période de réflexion ?

5. Pour une image de 24x24 blocs bilignéniés, la mise en pile à 12x12 est une réduction de 2 fois de chaque dimension, ce qui réduit le nombre de mots à un quart.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| OneVision 场景（OneVision scenario） | “单图、多图或视频” | 统一 VLM 处理的三种输入形状之一；跨场景保持预算平衡 |
| 词元预算（Token budget） | “每样本多少词元” | LLM 在每个训练/推理样本中看到的视觉词元总数，LLaVA-OneVision 中上限约为 6k 到 9k |
| 课程（Curriculum） | “训练顺序” | 为涌现迁移而选择的阶段顺序：单图 → 多图 → 视频 |
| 双线性池化（Bilinear pooling） | “缩减词元” | 对二维图像块网格应用双线性插值，在保留局部性的同时减少词元数 |
| 涌现技能（Emergent skill） | “没训练过，仍能做到” | 由于课程组合而在推理时出现、没有匹配训练数据的能力 |
| AnyRes-k | “k 图块设置” | k 个固定分辨率子图块加一张缩略图，典型 $k \in \lbrace 4, 9 \rbrace$ |
| 任务迁移（Task transfer） | “跨场景泛化” | 通过共享骨干网络，将单图学到的技能应用于视频，反之亦然 |

## 延伸阅读(Profondir la lecture)

- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)
- [LLaVA-OneVision-1.5：完全开放框架（Fully Open Framework）（arXiv:2509.23661）](https://arxiv.org/abs/2509.23661)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Lin 等人：VILA（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
