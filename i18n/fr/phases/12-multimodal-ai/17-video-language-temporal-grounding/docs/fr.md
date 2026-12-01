# 视频语言模型:时间词元与定位(Modèles vidéo-langue: Tokens temporaires et gronde)

> 视频不是一叠照片──5 秒段包含因果序、动作动词和事件时刻,图像模型无法表达这些内容──Video-LLaMA(Zhang 等人,2023年6月) a lancé le premier modèle de langue ouvert vidéo doté de la capacité de la vidéo audience LLM)──VideoChat 和 Video-LLaVA 扩展了这种模式──到2025年,Qwen2.5VL's time to ZZ-RoPETime(M-RoPE-aligné) réduit les différences entre les modèles spécialisés de l'avant-garde.

**Type:** Build
**Languages:** Python（标准库，帧采样器 + 时间定位评估器）, TypeScript
**Prerequisites:** 阶段 12 · 08（LLaVA-OneVision）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi le code de position du temps peut être indépendant du codeur vidéo qui influence les performances du modèle de langage vidéo (VLM).
- Comparer le nombre de mots par seconde avec le taux de précision de positionnement, le taux de décalage et le taux d'événements
- 描述每片段 Q-former(Video-LLaMA) 、逐池化(Video-LLaVA) 和逐词元时间对齐 M-RoPE(Qwen2.5-VL) 的设计──
- 列出四个视频基准: VidéoMME、TempCompass、EgoSchema、Vidéo-MMMU。

## 问题(Le problème)

Le nombre de vidéos diffusées par le programme est de 1 800 ──en fonction de la taille de la vidéo de 1 minute de 30 FPS.

Il y a trois stratégies de réduction:

1. Pour les produits de la production, la production est basée sur le contenu de 1 à 8 FPS.
2. Pour chaque image, un bloc de mots doit être fortement accumulé (x3 ou 4x4).
3. 通过 Q-former 压缩,将16 片段作为输入,输出64 个词元──

Chaque poids est différent.

时间位置编码是另一个维度:模型如何知道第5 在第6 之前?选项包括简单一维时间旋转位置编码(RoPE,Video-LLaMA) 、学习式时间嵌入(Video-LLaVA) 和时间对齐 M-RoPE(Qwen2.5-VL,完整三维) 👇

## 概念(Le concept)

### Vidéo-LLaMA: chaque fragment Q-former + 音频分支(Vidéo-LLaMA: Q-former par clip + branche audio)

Le programme de formation en droit de l'homme est le premier à être ouvert en vidéo.

- É 2 FPS 采样 16 片段(即 8 秒)
- 逐 ViT 特征 -> 在全部 16 上执行交叉注意力的视频 Q-former -> 32 个可学习查询 -> LLM。
- Il est également connu pour avoir été le premier à avoir reçu une licence de musique en ligne.

优势:视听联合推理──弱点:片段长度固定,不支持任意时间定位──

### VidéoChat et Vidéo-LLaVA

Le vidéochat a gardé le même style que le vidéo-lama, mais a simplifié la structure. Le vidéo-lava, Lin et d'autres, ont été formés avec un même programme vidéo.

Les deux sont incapables de traiter les longs vidéos, tout est 8-16 系统。

### Qwen2.5-VL avec le temps pour M-RoPE(Qwen2.5-VL et M-RoPE aligné sur le temps)

Qwen2.5-VL conserve le M-RoPE de Qwen2-VL (en anglais: Qwen2.5-VL) et le M-RoPE de Qwen2-VL est incorporé dans le module Multimodal Rotary Position Embedding. Il a été nommé TMRoPE en anglais: Time axes avec une position absolue pour le temps.

Les différences clés avec Simple Time:

- Utilisez l'absence de temps, et non de l'index.
- 按词元旋转,而非按片段──每个视觉词元根据自己的时间独立旋转──
- 兼容动态率──如果这里按2 FPS、那里按4 FPS 采样,时间对齐 M-RoPE 原生支持这种不均间隔──

时间对齐 M-RoPE 支持猫在几秒跳起?                                                                                                                                                                                                                                                      

### 采样策略(stratégies de prélèvement de cadre)

均采样: dans tout le temps 内均采样 N ──简单,但会丢失运动峰值──

动态率(FPS dynamique): selon le mouvement de la force de l'adaptation de la prise de vue.

事件驱动:运行轻量检测器, 动作发生处增加采样──VideoAgent 使用该方式──

关键 + 上下文: dans le cadre de la scène et de ses voisins, plusieurs épisodes sont utilisés pour le cinéma.

### 逐池化(Poulings par cadre)

Il y a 172.800 mots en calcul à 1 FPS, donc il faut d'abord réduire le taux de conversion ou la mise en poche de chaque mot.

3x3 双线性池化将每缩小至64个词元 -> 5 分钟共19200个词元──这是大多数任务的合适折中点──

Pour les détails spatiaux plus peu importants, il est possible d'utiliser un plus fort accumulation de données.

### Les quatre critères de référence vidéo)

- VidéoMME: Compréhension globale du vidéo, couverture courte, moyenne, longue vidéo.
- TempCompass: 细粒度时间推理, 之前 / 后问题──
- EgoSchema:长时域第一人称视频──
- Vidéo-MMMU:多模态、多学科视频问题──

完整的视频 VLM 评估应覆盖四者──它们强调不同维度:TempCompass 专注顺序,EgoSchema 专注 3+ 分钟推理,VideoMME 跨越多种时长──

### 定位输出格式(Formats de sortie de fond)

时间定位的输出格式:

- Liberativtext:猫大大大4秒跳起──易解,但不精确──
-  Structured JSON:`{"event": "jump", "start": 4.1, "end": 4.3}`◊ Qwen2.5VL  pour ce type d'entraînement
- 基于词元:特殊的 `<time>4.1</time>`Le modèle vidéo utilise cette méthode; tandis que le modèle Qwen2.5VL code le temps dans l'ID de position M-RoPE, et le donne sous forme de texte ou JSON.

Le format JSON de Qwen2.5VL peut être directement résolu.

### 2026 年最佳实践(2026 meilleures pratiques)

Pour le VLM de 2026:

- 编码器:SigLIP 2 或原生分辨率 ViT, et LLM 中配合时间对齐 M-RoPE(Qwen2.5-VL)
- 采样:动态率(根据运动选择 1-4), définir le maximum数上限──
- 逐池化:3x3 双线性──
- 输出: contenant le temps et l'événement 字段的结构化 JSON。
- 基准: tâche générale avec VideoMME + TempCompass;长时域 avec EgoSchema。

```figure
video-temporal-patches
```

## 动手使用(Utilisez-le)

`code/main.py`包含:

-                                                                                                                                                                                                                                                               
-  simplification Time Location Assessor: donné à l'événement T de l'événement et modèle de sortie, dans la capacité de différence évaluer le taux de précision.
- Pour les autres, il est important de noter que les données de l'entreprise sont disponibles pour les utilisateurs.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-video-vlm-frame-planner.md` donner des tâches de surveillance, d'identification des mouvements, de dépôt de temps, de résumé, elle choisit des échantillons, des éléments de stockage, des formats de sortie et des taux de précision prévus.

## 练习(Les exercices)

1. Pour 3 minutes, la sélection moyenne ou le taux d'échantillonnage est variable.

2.  Temps à Z M-RoPE  spécifiquement augmenté quels sont les capacités simples de temps de mise en place de table ne peuvent pas fournir?

3. 编写 VLM 可以学习输出时间定位 JSON 模式──包含错误情况──

4. Pourquoi est-ce mieux que de séparer l'entraînement de l'émetteur-rédacteur d'images et de l'émetteur-rédacteur de vidéos ?

5. Selon le classement des PME vidéo, jusqu'en 2026, quelle est la différence entre le modèle ouvert le plus fort et le modèle propriétaire le plus fort ? Combien d'entre eux sont attribués au code de temps plutôt qu'à l'échelle de la LLM de base ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 时间定位（Temporal grounding） | “带时间定位的答案” | VLM 输出事件发生的具体时间戳范围 |
| 时间对齐 M-RoPE（Time-aligned M-RoPE） | “TMRoPE” | 时间轴跟随绝对时间戳的三维旋转位置编码；Qwen2.5-VL 将其用于视频，Qwen2.5-Omni 将其音视频形式命名为 TMRoPE |
| 动态帧率（Dynamic FPS） | “运动感知采样” | 高运动片段采更多帧，静态片段采更少帧 |
| 帧池化（Frame pooling） | “逐帧空间压缩” | 在进入 LLM 前，通过双线性插值减少每帧图像块 |
| 视频 Q-former（Video Q-former） | “片段压缩器” | 将 N 帧映射为 K 个可学习查询的交叉注意力瓶颈 |
| VideoMME | “视频基准” | 全面的短、中、长视频基准，包含 2500+ 个样本 |

## 延伸阅读(Profondir la lecture)

- [Zhang 等人：Video-LLaMA（arXiv:2306.02858）](https://arxiv.org/abs/2306.02858)
- [Li 等人：VideoChat（arXiv:2305.06355）](https://arxiv.org/abs/2305.06355)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Qwen 团队：Qwen2.5-VL（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Lin 等人：VILA-1.5（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
