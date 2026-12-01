# LLaVA avec instruction visuelle

> LLaVA(4 mois de 2023) est l'architecture multi-modèle la plus copiée dans le monde. Il utilise deux niveaux de MLP pour remplacer BLIP-2 Q-Former, avec des mots simples pour remplacer l'attention du contrôle de la flamingo, et utilise GPT-4 en fonction de la description du texte purement générée 158k de formation de données de données de la vision en rotation.

**Type:** Build
**Languages:** Python, TypeScript（标准库，投影器 + 指令模板构建器）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 11（LLM 工程，LLM Engineering：指令微调）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 构建两层多层感知机(MLP)投影机,将 ViT 图像块嵌入(1024 维)映射到LLM 嵌入维度(4096 维)
- LLaVA 两阶段方案:(1) dans 558k 描述对上对齐投影机;(2) dans 158k 轮数据 GPT-4 生成进行视觉指令微调(Visual instruction tuning)
- 构构包含图像词元占位符、系统提示词和用户/assistant轮次的 LLaVA 形式提示词──
- 解释为何尽管Q-Former 在词元预算上占优,社区仍从Q-Former 转向MLP──

## 问题(Le problème)

Le Q-Former du BLIP-2 (article 12.03) réduira l'image à 32 mots.

La première est que Q-Former peut être entraîné, mais sa perte n'est pas la tâche finale.

Deuxièmement, Q-Former a besoin de 188 millions de paramètres; dans la taille de 2023 de la LLaVA, il faut se conformer à l'objectif LLM 协同设计。

LLaVA's Answer Simple is Surprising: Prenez les 576 blocs d'images de ViT, laissez chaque passage à travers deux niveaux de MLP`1024 → 4096 → 4096`), re-envoyeront tous les 576 个入 LLM 输入序列──没有瓶,没有针对特殊目标的阶段 1 预训,只使用直接的LM 损失训练MLP──

Le deuxième point de vue de LLaVA est d'utiliser des données de commande de production GPT-4 en texte pur.

Le résultat est un test ouvert sur 8 A100 en une journée, sur MMMU, qui a battu le VLM de Flamingo et livré des points d'expansion communautaires.

## 概念(Le concept)

### 架构(L'architecture)

LLaVA-1.5 de taille 7B:
- 视觉编码器:CLIP ViT-L/14 @ 336(阶段 1 结,阶段 2 可选解)
- 投影器(Projector): adoption de GELU 激活的两层 MLP,`1024 → 4096 → 4096`Il y a une autre.
- LLM:Vicuna-7B v1.5(13B 变体使用Vicuna-13B;后来的分支转向Llama-3.1-8B)

图像 + 文本提示词的前向传播:

```
img -> ViT -> 576 个 1024 维图像块
patches -> MLP -> 576 个 4096 维词元
prompt: system + "<image>" 占位符 + 用户问题
用 576 个投影后的词元替换 <image> 词元
将完整序列输入 LLM
解码响应
```

图像占据 LLM 上下文的 576 个词元──上下文为 2048 时,留给文本 1472 个词元; 上下文为 32k 时, this point occupancy can almost be ignored──

### 阶段 1:投影器对齐(Étape 1: alignement du projecteur)

结 ViT,结 LLM, 结, 训练两层 MLP──数据集是558k 个图像描述对LAION-CC-SBU)──损失在投影后的图像词元条件下,对描述进行语言建模──

L'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de l'équipe de formation de l'équipe de formation de l'équipe de l'équipe de formation de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de formation de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de la direction de l'équipe de la direction de l'équipe de la direction de la direction de la direction de la direction de la direction de la direction de la direction de la direction de la direction de la direction

### 阶段 2: vidéo instruction

解投影器 (still available training) ――解 LLM (normalment full volume, parfois avec LoRA) 』

在指令数据──Liu 等人 通过以下方式生成:
1. Je suis en train de faire une photo de la photo.
2. 提取文本描述(5 条人工描述 + 边界框列表)
3. Utiliser trois suggestions pour GPT-4:
   - Pour les images:  générer une section de dialogue entre les utilisateurs et les assistants autour de cette image.
   - 详细描述:对图像做丰富、详细的描述──
   - 复杂推理:  poser une question nécessitant une analyse de l'image, puis la répondre.
4. Pour ce qui est de la mise en œuvre de la politique de sécurité, il est nécessaire de prendre en compte les mesures prises en vue de la mise en œuvre de la politique de sécurité.

Le processus n'est pas directement lié à l'image, il est seulement utilisé pour la description du texte.

### Pourquoi la communauté a-t-elle copié ce schéma ?

- 无需调节阶段 1 Perte particulière, usage complet de LM 损失。
- L'entraînement du projecteur ne prend que quelques heures, pas quelques jours.
- Il faut juste refaire des projets, et remplacer le LLM.
- Le coût de la recréation de données dans de nouveaux domaines est faible.

### LLaVA-1.5 avec LLaVA-NeXT

LLaVA-1.5(2023 年 10 月) 新增:
- Il est également possible de modifier le code de l'application.
- Mieux que le système de conseils.
- Utilisation de deux niveaux de MLP 投影器 pour remplacer le premier niveau de ligne unique, et utilisation de 336px de CLIP ViT-L/14(576 个词元) pour remplacer 224px(256 个词元)。
- Un autre type de changement dans le thème est le LLaVA-NeXT.

LLaVA-NEXT(2024 年 1 月) 新增:
- AnyRes: va être une image haute résolution coupée en 336x336 coupe des blocs composés de 2x2 ou 1x3 网格, ajouter un 张全局低分辨率缩略图.
- 混合 ShareGPT4V(高质量 GPT-4V 描述)
- En plus de la formation de la formation en droit, il est possible de faire des études de droit en ligne.

### LLaVA-OneVision

Le programme de formation est basé sur la conception de l'image et de la vidéo.

### Avec Q-Former

| | Q-Former（BLIP-2） | MLP（LLaVA） |
|---|---|---|
| 每张图像的视觉词元 | 32 | 576（基础）或约 2880（AnyRes，2x2 网格） |
| 可训练参数 | 188M + LM | ~22M（7B）+ LM |
| 阶段 1 损失 | ITC+ITM+ITG | 仅 LM |
| LLM 替换 | 需要重新训练 | 最少量重新训练即可替换 |
| 多图像 | 不便 | 自然支持（拼接） |
| 视频 | 不便 | 自然支持（逐帧拼接） |
| 词元预算 | 小 | 大 |

Le programme de formation de la Fédération de l'Europe (Fédération de l'Europe) a été lancé en juin dernier par le gouvernement de l'Union européenne (UE) pour financer la croissance économique et sociale de l'Union européenne (UE).

### 提示词格式 (le format de la demande)

```
一个好奇的人类与人工智能助手之间的对话。助手会对人类的问题给出有帮助、详细且礼貌的回答。USER: <image> 详细描述这张图像。ASSISTANT: 图像展示了……
```

`<image>`Il est intéressant de noter que le nombre de mots en ligne est un peu plus élevé que celui de la formation.

### 参数经济性 (économie de paramètres)

LLaVA-1.5-7B 参数明细:
- C'est le cas de la première phase de la phase 2 de la phase 2 de la phase 3.
- 投影器(2 个线性层): environ 22M 可训练参数──
- Llama-7B:7B:
- 总计:7.3B 参数──阶段 2 可训练部分:完整 7B + 22M 投影器──

阶段 2 训练成本:8xA100 上约20小时──这是关键数字:一天、一个节点、可复现──这是LLaVA 广泛传播的原因──

```figure
mm-llava-projector
```

## 实际应用(Utilisez-le)

`code/main.py`实现:

1. 纯Python 两层 MLP 投影器(玩具规模维度为 16 → 32 → 32)
2. 提示词构建流水线:系统提示词 + 将 `<image>`替换为 N 个投影词元 + 用户轮次 + 助手生成占位符──
3. 可视化 576 词元视觉块在LLM 上下文中的占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-llava-vibes-eval.md` Donné un point de contrôle familial de LLaVA, il exécute une évaluation directe de 10 points de l'expression (Vibes-eval) 条: 3 条 description 条 VQA 条 条 条 条 推理 条 条 条 rejet,并报告便于人类阅读的评分表── ce n'est pas un test de base, mais une évaluation de la bonne connexion du projecteur avec le LLM 烟测 (Smoke test) ⋅

## 练习(Les exercices)

1. 计算 `1024 → 4096 → 4096` 2 niveaux                                                                                                                                                                                                                                                             

2.  Construire un  refuser scénario de LLaVA 提示词:图像包含私人个体──写出预期助手回答──为什么LLaVA 应在零样本情况下拒绝,又需要什么训练数据强化这种拒绝?

3. 阅读 LLaVA-NeXT 博客的 AnyRes 部分──计算 1344x672 图像在 AnyRes 下的视觉词元数,与 336x336 时的基础 576 词元比较──

4. LLaVA 阶段 1 投影器使用描述上的 LM 损失训练──如果跳过阶段 1,直接进入阶段 2(视觉指令微调),会怎样?引用

5. LLaVA-Instruction-150k Utilisation de GPT-4 et COCO  description de l'instruction de production  pour les nouveaux domaines de la médecine  X lumière  images satellites), description des quatre étapes de l'instruction de production  pour chaque étape, quelles sont les questions qui peuvent survenir ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 投影器（Projector） | “MLP 桥接器” | 采用 GELU 的两层 MLP，将 ViT 维度映射为 LLM 维度 |
| 图像词元（Image token） | “<image> 占位符” | 推理前被 N 个投影视觉词元替换的提示词标记 |
| 视觉指令微调（Visual instruction tuning） | “LLaVA 阶段 2” | 使用 GPT-4 生成的（图像、指令、回答）三元组训练 |
| 阶段 1 对齐（Stage 1 alignment） | “投影器预训练” | 冻结 ViT 和 LLM，使用描述上的 LM 损失训练投影器 |
| AnyRes | “多裁剪分块” | 将高分辨率图像切成瓦片网格，并拼接每块的视觉词元 |
| LLaVA-Instruct | “GPT-4 生成” | 使用 COCO 描述 + GPT-4 合成的 158k 个指令—回答对 |
| 视觉编码器冻结（Vision encoder freeze） | “锁定骨干网络” | CLIP 权重在阶段 1 不更新，有时阶段 2 也不更新 |
| ShareGPT4V | “更好的描述” | GPT-4V 生成的 1M 条密集描述，用于更高质量对齐 |
| 视觉问答（VQA） | “Visual question answering” | 回答关于图像的自由形式问题的任务 |
| Prismatic VLMs | “设计空间论文” | Karamcheti 2024 年的消融实验，系统测试投影器和数据选择 |

## 延伸阅读(Profondir la lecture)

- [Liu 等人：《视觉指令微调（Visual Instruction Tuning）》（arXiv:2304.08485）](https://arxiv.org/abs/2304.08485)Le thème de la loi est:
- [Liu 等人：《通过视觉指令微调改进基线（Improved Baselines with Visual Instruction Tuning）》（arXiv:2310.03744）](https://arxiv.org/abs/2310.03744):LaVA-1.5
- [Chen 等人：ShareGPT4V（arXiv:2311.12793）](https://arxiv.org/abs/2311.12793):密集描述数据集──
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865): design space消融──
- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)Il y a aussi des photos.
