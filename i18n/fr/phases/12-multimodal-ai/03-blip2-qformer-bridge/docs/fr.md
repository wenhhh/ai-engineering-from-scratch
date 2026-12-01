# De CLIP à BLIP-2: Q-Former de modèle de pont de communication

> CLIP 能对齐图像和文本,但无法生成描述,回答问题或对话.BLIP-2(Salesforce,2023) a résolu ce problème avec un petit pont de trainage via un petit pont de trainage.

**Type:** Build
**Languages:** Python, TypeScript（标准库，交叉注意力 + 可学习查询演示）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

-  expliquer pourquoi 结视觉编码器与结 LLM                                                                                                                                                                                                                                                      
- ¢ réaliser un bloc d'attention de croisement, permettant à un nombre fixe de requêtes à apprendre à se concentrer sur les caractéristiques de l'image extérieure¬
- 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理理 BLIP-2 理B 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 
- Comparer le Q-Former à l'utilisation de l'appareil de projection de MLP plus simple, en fonction de la situation dans laquelle ils se trouvent.

## 问题(Le problème)

Vous avez un lien ViT, chaque image génère 256 1408 维图像块词元; il y a aussi un lien 7B LLM, qui exige 4096 维词元嵌入.

Le problème du BLIP-2 est: est-il possible de réduire les images de 256 mots à beaucoup moins de mots (par exemple 32), tout en conservant suffisamment d'informations, de laisser le LLM produire une description, répondre aux questions et de faire des raisonnements sur les images ?

答案是 Q-Former──32 个可学习查询向量对 ViT 图像块词元进行交叉注意,生成为 LLM使用的32 词元视觉摘要──总数 188M 参数,就在接触 LLM 之前就用对比、匹配和生成目标训练──

## 概念(Le concept)

### 可学习查询(questions à apprendre)

Le principal conseil de Q-Former est de ne pas laisser le texte de LLM se concentrer directement sur les blocs d'images, mais d'introduire un nouveau groupe de 32 questions à apprendre.`Q`, les faire *concentrer sur les blocs d'images. Les requêtes sont des paramètres de modèle, apprises pendant l'entraînement.

Après la mise en œuvre de l'interrogatoire, chaque requête contient un résumé de l'image, par exemple, décrivant les principaux objets, décrivant le contexte, le nombre d'objets statistiques, etc.

### 架构(architecture)

Q-Former est un petit changeur de deux voies (environ 12 niveaux, 100M de paramètres):

1. 查询路径:32 个查询量先经过彼此的自注意,再对结 ViT的图像块词元进行交叉注意,最后经过前网络(FFN)。
2. 文本路径:类 BERT 文本编码器与查询路径共享自注意力和FFN 权重──文本路径禁用交叉注意力──

訓練時兩条路都運行──查詢和文本通過共享自注意交互,因此对于需要文本的任务(ITM、ITG), la requête peut être requise en termes de texte──推理时向VLM 交接, seulement effectuer la requête路径, générer 32 视觉词元──

### 两阶段训练(Two-stage de formation)

BLIP-2 分两个阶段预训练:

阶段 1:表示学习(不使用LLM)
- 图文对比(Image-text contrastive,ITC): dans la pile化查询词元与文本 CLS 词元之间应用 CLIP 式对比──
- 图文匹配(image-text matching,ITM):
- 图像的文本生成 (图像基基文生成,ITG): à condition de faire une requête, en utilisant le modèle de langage de l'origine dans le texte, l'obligation de créer un code de requête qui peut être utilisé pour générer le contenu du texte.

Il n'y a pas de formation en droit.

阶段 2: générer l'apprentissage. 接入结 LLM(OPT-2.7B 或 Flan-T5-XL等)  À travers un petit niveau de formation, 32 requêtes seront effectuées et réalisées.

阶段 2 后,Q-Former + 投影构成完整视觉适配器──推理路径为:图像 → ViT → Q-Former → 线性投影 → 前置于文本 → 结 LLM 输出结果──

### 参数经济性 (économie des paramètres)

BLIP-2  configure pour ViT-g/14(1.1B,结) + OPT-6.7B(6.7B,结) + Q-Former(188M, entraînement) = 总计 8B,仅训练 188M。Q-Former

En ce qui concerne la qualité, BLIP-2 dans le VQA atteint ou dépasse Flamingo-80B, simultanément de 50 fois.

### InstructBLIP et le Q-Former qui connaît les instructions)

L'instruction BLIP (en 2023) pour Q-Former  a augmenté les extraits: instruction textbook elle-même 交叉注意力时,查询现在能访问图像块和指令──查询可以针对不同命令专门处理数汽车描述情绪), plutôt que d'apprendre un seul résumé fixe── il a obtenu une mise à niveau de base sur les tâches de sortie──

### MiniGPT-4 avec les méthodes de projection de projection uniquement

MiniGPT-4 conserve Q-Former, mais à la fin de toutes les autres sections, seulement entraînement de projection de ligne.

### Pourquoi LLaVA 选择更简单的方案(Pourquoi LLaVA est devenu plus simple)

LLaVA(2023, § 12.05 课) avec un ordinateur à deux niveaux multi-niveaux de perception (MLP) remplaçant Q-Former, va projeter chaque ViT 图像块词元 dans LLM 空间。24x24 网格 图片每张图像产生 576 个词元,全部送入 LLM。压缩更差,却让 LLM 能关注原始图像块。

En 2026, le secteur est divisé en deux routes: le budget des mots est important.

### 门控交叉注意力:先驱 Flamingo(Attention croisée: Flamingo, l'ancêtre)

Flamingo (第 12.04 课) a utilisé la même idée de mise en relation, mais l'a appliquée à chaque couche du LLM, et non à un seul pont de communication.

### Les descendants de 2026)

- Q-Ancien:BLIP-2、InstructBLIP、MiniGPT-4, ainsi que la plupart des éditions de la série sont publiées dans le cadre de la vidéo.
- Le récepteur (en anglais: Flamingo)
- Le projetor MLP est un projetor MLP:LLaVA、LLaVA-NeXT、LLaVA-OneVision、Cambrian-1。
- Attention à la réaction:

Les quatre solutions sont efficaces. La question de la détermination est-elle que votre contrainte provient du budget des mots, ou du niveau des mots.

```figure
modality-projection
```

## 实际应用(Utilisez-le)

`code/main.py`Utilisation des normes de construction Q-Former 式交叉注意力:

1. Il est également le plus grand de ces deux groupes.
2. 实例化 32 个可学习查询 (en anglais seulement)
3. 执行缩放点积交叉注意力(Q de la requête, K/V de l'image)
4. 通过线性层投影到 LLM 维度 (à travers le niveau de projet à la maîtrise de la loi)
5. 输出 32 个可直接交给LLM 的视觉词元──

Toutes les calculs mathématiques utilisent Python purement simple (en utilisant des cycles de placement sur le flux) ⋅ Bien que ce soit un exemple de jouet, mais la forme est correcte ⋅ le processus imprime la réaction de l'attention à la réaction de la réaction, vous permettant de voir chaque requête à partir de quelles images les blocs extraire de l'information ⋅

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-modality-bridge-picker.md` Donner un objectif VLM 配置(Vision编码器词元数、LLM 上下文预算、部署约束、质量目标), il donnera des recommandations entre Q-Former、MLP et Perceiver 重采采器, avec un court raisonnement et une estimation des paramètres de chaque type de pont de raccordement。

## 练习(Les exercices)

1. Utilisez PyTorch  réaliser un bloc de concentration de l'attention 验证 Lorsque vous avez 32 requêtes 256 个键/值, la puissance de l'attention est de 32 x 256, et la douceur max 后每行和为 1 ⋅

2. BLIP-2 阶段 1 中,Q-Former 同时运行 ITC、ITM、ITG 三种损失──Utiliser un faux code pour écrire leurs propres signatures de fonction avant-goût.

3. Comparer avec le nombre de projets de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet

4. 阅读 BLIP-2 论文(arXiv:2301.12597) 第 3.2 节, comprendre Q-Former 如何初始化──解释为什么从BERT-base初始化(而非随机初始化)能加快收──

5. Pour un segment à 1 FPS 采样为 60 的10分钟视频,计算 Q-Former(每 32 词元) 和 MLP 投影机(每 576 词元) 的个个个词元开销──在为提示词文文留出任何空间之前,每种桥接器最多能将多少放入128k 词元的LLM 上下文窗口?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Q-Former | “查询变换器（Querying transformer）” | 带 32 个可学习查询向量的小型变换器，通过交叉注意力关注冻结 ViT 特征 |
| 可学习查询（Learnable queries） | “视觉软提示词” | 固定的一组参数，作为交叉注意力的查询端；按模型学习，由所有输入共享 |
| 交叉注意力（Cross-attention） | “Q 来自这里，K/V 来自那里” | 查询、键和值来自不同来源的注意力；查询借此从 ViT 图像块中提取信息 |
| ITC | “图文对比（Image-text contrastive）” | 应用于 Q-Former 池化查询与文本 CLS 之间的 CLIP 式损失 |
| ITM | “图文匹配（Image-text matching）” | 对经难负样本挖掘的样本对进行二分类，迫使查询辨别细粒度不匹配 |
| ITG | “基于图像的文本生成（Image-grounded text generation）” | 以查询为条件生成文本的因果 LM 损失，迫使查询编码可解码为文本的内容 |
| 两阶段预训练（Two-stage pretraining） | “先表示，后生成” | 阶段 1 单独训练 Q-Former（ITC/ITM/ITG）；阶段 2 接入冻结 LLM，只训练投影 + Q-Former |
| 冻结骨干网络（Frozen backbone） | “不微调” | 视觉编码器和 LLM 权重固定，只训练桥接器 |
| 投影头（Projection head） | “线性映射到 LLM 维度” | 将 Q-Former 输出映射到 LLM 嵌入维度的最终线性层 |
| Perceiver 重采样器（Perceiver resampler） | “Flamingo 的版本” | 类似的可学习查询交叉注意力；Flamingo 对每张图像运行一次以生成固定潜在表示，然后在每个 LLM 层通过门控交叉注意力读取它们 |

## 延伸阅读(Profondir la lecture)

- [Li 等人：BLIP-2（arXiv:2301.12597）](https://arxiv.org/abs/2301.12597)Le thème principal de l'étude est:
- [Li 等人：BLIP（arXiv:2201.12086）](https://arxiv.org/abs/2201.12086): adoption de la CTI/ITM/ITG 三目標的前身──
- [Li 等人：ALBEF（arXiv:2107.07651）](https://arxiv.org/abs/2107.07651)Le concept de formation est le premier à être reconstitué.
- [Dai 等人：InstructBLIP（arXiv:2305.06500）](https://arxiv.org/abs/2305.06500)Le Q-Former de la mise en garde.
- [Zhu 等人：MiniGPT-4（arXiv:2304.10592）](https://arxiv.org/abs/2304.10592): seulement entraîner le projetor de méthode
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795): pour une structure générale de l'attention à la recherche et à l'apprentissage
