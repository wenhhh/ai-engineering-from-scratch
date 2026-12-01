# 百万词元上下文中的长视频理解(Vidéo compréhension à long terme dans un contexte de millions de mots)

> 1 heure、24 FPS de vidéo 4K par le biais de blocs d'images divisés et intégrés, produira environ 6 millions de mots. 2 heures de transcription de programmes diffusés ont environ 30 000 mots. Une partie complète de Blu-ray, même en utilisant une compression de forte concentration, a également des centaines de milliers de mots. Google Gemini 1.5 (mars 2024) a ouvert cette époque avec 1000 millions de mots.

**Type:** Build
**Languages:** Python（标准库，大海捞针模拟器 + 智能体式检索路由器）, TypeScript
**Prerequisites:** 阶段 12 · 17（视频时间词元）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 計算不同率和池化配置 下长视频的视觉词元总数──
- 解释四条扩展路径:直接扩大上下文(Gemini 1.5)、环形注意力(LWM)、词元压缩(LongVILA / Video-XL)、智能体式检索(VideoAgent)。
- Dans le cadre de la mise en œuvre de la stratégie de recherche, le projet de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de l'équipe de recherche de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de l'économie de développement de développement de développement de développement de développement de développement de développement de l'économie de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de développement de
- Pour 30 minutes vidéo design grand-marché à poignées de test,并测量特定分钟位置的召回率──

## 问题(Le problème)

采用 Qwen2.5-VL de gros blocs d'images, en 384 original résolution, un seul 约有729 个词元。 utiliser 3x3 池化后,每为81 个词元。30 分钟片段按1 FPS 采样 = 1800  = 145,800 个词元。2025年开放 VLM 勉强可以处理──若为2 FPS,则有291,600 个词元,只有最大的下文才能容纳──

2 heures de film en 1 FPS en dessous de 583 000 mots. Il dépasse la plupart des modèles ouverts de 2026, nécessitant une gamme plus forte de Gemini 2.5 Pro.

Il en est résulté quatre voies d'expansion:

## 概念(Le concept)

### 路径 1: directement扩大上下文(Path 1: Context brut (Gemini 1.5, Claude Opus))

Avec plus de matériel pour résoudre les problèmes, le texte sera étendu à plusieurs millions de mots, en un seul temps, en calculant tout le contenu.

Gemini 1.5 Pro 发布时支持 1M 词元; Gemini 1.5 Ultra 达到 10M; Gemini 2.5 Pro 能可靠处理数小时视频──论文(arXiv:2403.05530) a enregistré un taux de réaction de l'aiguille de la mer de 99,7% dans la gamme d'environ 9,5M 词元──

工程实现:带储层次结构 (局部 + 全局 + 稀疏) 定制注意力实现,加上混合专家 (MOE) 专家路由,以提高长上下文效率──完整细节未开,也未开源──

### 路径 2:环形注意力(Path 2: Attention aux anneaux (LWM, LongVILA))

L'attention en forme de cercle sera répartie sur une longue séquence de périphériques composés, chaque périphérique conservant un bloc. Chaque périphérique selon le modèle en forme de cercle sera envoyé un bloc à l'appareil suivant, l'attention du calcul local se regroupe, ce qui permet d'obtenir l'attention de tout le séquence.

LWM (Liu et autres, 2024) a utilisé cette méthode pour former 1M 词元上下文模型. La mémoire de chaque appareil s'est étendue au fur et à mesure que le bloc de stockage est conservé, augmentant ainsi la capacité de l'appareil à se développer en ligne.

LongVILA(arXiv:2408.10188) va utiliser ce modèle pour VLM──1400 视频、每 192 个词元 = 268k 上下文, en utilisant 8 路并行的环形注意力训练──

### 路径 3:词元压缩(Path 3: Compression des jetons (Vidéo-XL, LongVA))

Il est plus facile de faire une forte contraction avant de voir le processus en LLM.

Vidéo-XL(arXiv:2409.14485) utilisant un résumé visuel: chaque fragment de N  contient un résumé  mots, pour ce N  exécuter l'attention.

LongVA 通过长上下文迁移技术将 LLM 上下文从200k 扩展到2M──先在长上下文文文文上训练,再通过共享表示迁移到长上下文视频──

Le modèle sait généralement ce qui s'est passé, mais parfois il manque de précision.

### 路径 4:智能体式检索(Path 4: Réservation de l'agent (VideoAgent))

Non pas le vidéo complet dans LLM, mais le vidéo vidéo en base de données, en utilisant LLM 查询它.

Je suis un homme de la famille de l'épouse.

1. Le programme de formation en droit
2. LLM Soyez attentif à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatifs à la recherche de documents relatives à la recherche de renseignements relatifs à la recherche sur les documents relatives relatives à la recherche de la recherche sur les droits de l'accès.
3. 工具返回匹配片段的时间──
4. LLM  travers VLM 阅读这些片段──
5. L'organisation de la LLM répond à des questions ou à des demandes de renseignements ultérieurs.

C'est ainsi que le LLM est utilisé comme modèle de l'intelligence.

### Les critères de référence de l'aiguille dans un tas de foin)

标准长上下文测试: insérer une image ou un marqueur de texte unique dans la vidéo à tout moment, puis proposer une requête à laquelle le marqueur doit se souvenir pour répondre.

Indications:不同视频长度和标记位置 下 Recall@k。

Le nombre de personnes qui ont été appelées à l'emploi dans le secteur de la santé a augmenté de 95,9%, ce qui représente un taux de croissance de plus de 90%.

En 2+ heures de vidéo, le VideoAgent peut rivaliser ou surpasser le modèle original, car tant que l'outil est assez bon, le test peut trouver la racine.

### 选择哪条路径(Quel chemin choisir)

Pour le taux de précision de la demande, il est possible de choisir Qwen2.5-VL-72B.

对于30分钟至1小时内容:Open方案使用LongVILA或Video-XL;闭源方案使用Gemini 2.5 Pro──质量门很重要,前沿要求应选闭源──

Pour 2+ 小时内容: utiliser VideoAgent ou similaire à un mode de recherche.

### Modèle de production de 2026

实践中, production长视频流水线 adoption du schéma mixte:

1. Pour l'ensemble du vidéos, le taux de participation est de 100 000 mots.
2. Résumé de l'intégralité de la série
3. Si l'utilisateur pose des questions détaillées, effectuer un examen intelligent en résumé pour l'indexation.

Il combine le traitement du texte direct sur la compréhension globale avec l'examen des détails locaux.

```figure
mm-video-token-budget
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- 計算不同率與池化配置, de 1 分鐘到3 小時視频的词元预算──
- 模拟大海捞针测试: dans le temps voulu插入标记, poser des questions, calculer le taux de réaction
- 包含智能体式检索路由模拟器, choisir des parties spécifiques à envoyer dans le VLM.

运行预算表,体会规模差距──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-long-video-strategy-planner.md` En raison de la complexité de la durée et de la complexité de la requête, il est préférable de choisir entre la diffusion directe, la compression et la diffusion intelligente, et de calculer la durée de retard et la qualité.

## 练习(Les exercices)

1. 45 minutes de conférence, 1 FPS, par jour 81 mots.

2. 设计大海捞针测试: en quelques minutes, insérer le marqueur.

3. En 1 heure vidéo comparer directement l'utilisation de Qwen2.5-VL-72B(80k 上下文) avec VideoAgent(Claude 3.5 + 检索) ・・・

4. L'accumulation de l'attention en forme de cercle est augmentée par la longueur de la séquence, tandis que la quantité totale de l'attention est maintenue à deux reprises.

5. Qu'est-ce que vous avez trouvé sur le taux de réaction de 1M et 10M ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接扩大上下文（Brute context） | “只是更多词元” | 将 LLM 上下文扩展到数百万词元，一次处理所有内容 |
| 环形注意力（Ring attention） | “LWM 式并行” | 每台设备保存分块并轮转的分布式注意力模式 |
| 词元压缩（Token compression） | “摘要词元” | 在 LLM 前通过可学习压缩器减少每片段的词元 |
| 大海捞针（Needle-in-haystack） | “NIH 测试” | 在随机位置插入独特标记，测试时要求模型回忆 |
| 智能体式检索（Agentic retrieval） | “LLM 作为查询规划器” | LLM 请求检索工具查找相关片段，通过 VLM 阅读并组织答案 |
| VideoAgent | “视频检索模式” | 典型的智能体式检索设计：问题 -> 工具 -> 片段 -> 答案 |

## 延伸阅读(Profondir la lecture)

- [Gemini 团队：Gemini 1.5（arXiv:2403.05530）](https://arxiv.org/abs/2403.05530)
- [Liu 等人：LWM / RingAttention（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Xue 等人：LongVILA（arXiv:2408.10188）](https://arxiv.org/abs/2408.10188)
- [Shu 等人：Video-XL（arXiv:2409.14485）](https://arxiv.org/abs/2409.14485)
- [Wang 等人：VideoAgent（arXiv:2403.10517）](https://arxiv.org/abs/2403.10517)
