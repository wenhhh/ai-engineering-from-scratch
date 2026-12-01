# InternVL3: prétraînement en mode multimodaux natif

> Avant InternVL3, chaque VLM ouvert suivait le même programme de trois étapes: prendre un LLM de texte entraîné sur plusieurs milliards de mots de texte, connecter un codeur visuel, redéfinir une partie de connexion. Cette pratique est efficace, mais générera une dette totale.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，训练语料混合器）
**Prerequisites:** 阶段 12 · 05、阶段 12 · 07（方案）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 解释事后 VLM 训练为何积累对齐债务,引用三种可测症状: catastrophe遗忘、回答漂移、视觉文本不一致──
- 描述 InternVL3 原生预训语料混合,以及文本: 交错: 描述比例的重要性──
- Comparer avec le M-RoPE de Qwen2-VL
- Il est également possible de détecter les données de la société en utilisant les données de la société.

## 问题(Le problème)

Après la formation de VLM, il est préférable de suivre un programme de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation

1. 结 LLM + 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编辑器
2. Il est également possible de faire des recherches sur les différents types de programmes de formation.
3. Les tâches à choisir sont déterminées.

Il y aura trois symptômes de la dette:

- L'équipe de la VLM a été chargée de la réalisation de la première phase de la VLM.
- 回答漂移(Répondre à la dérive) ―― Le même problème visuel change légèrement de langage, on obtient une réponse différente―
- 视觉文本不一致 (Visual-text inconsistency)  VLM 能正确描述图像, puis répondre à la question mais avec sa propre description contradiction──视觉词元不像文本那样参与LLM 内部一致性检查──

Les symptômes sont bien documentés. MM1.5 Section 4 a été quantifié, LLaVA-OneVision 消融

## 概念(Le concept)

### Pré-entraînement multimodaux natif)

InternVL3 à partir de zéro entraînement, le langage à partir du premier étape est le mode de vie original.

- 40% 纯文本数据(FineWeb、Proof-Pile-2 et ainsi de suite)
- 35% 交错图文数据(OBELICS、MMC4 风格)
- 20% 配对图像描述数据
- 5% 视频文本数据

视觉词元、文本词元和跨模态交互 从第一梯度步骤起就参与同损失──没有对齐预训,没有投影机结阶段,也没有需要恢复的灾难性遗忘──

Le modèle de base utilise un entraînement en phase unique, puis des instructions de modification, mais le modèle de base a déjà considéré les mots visuels comme un premier entrée et ne peut pas les comprendre.

### V2PE:可变视觉位置编码(V2PE (codation de position visuelle variable))

Le M-RoPE de Qwen2-VL utilise la distribution d'axes fixes.

- 文本词元使用一维位置 文本索引)
- 图像块使用二维位置
- 视频使用三维位置(时间、行、列)

Les trois parties partagent le même nombre de base de fréquences RoPE, mais la répartition des dimensions cachées de chaque segment est un paramètre appréciable, et non un partage fixe.

V2PE's消融声明是:相同计算量下,视频基准比M-RoPE 高 1-2个百分点──不是革命,但更简洁──

### 视觉分辨率路由器(routeur de résolution visuelle, ViR)

Il s'agit d'une mise en œuvre optimisée. Toutes les images n'ont pas besoin d'un code à résolution complète.

路由分三档:低分辨率(256 词元) 中等(576) 、高分辨率(2048+) ・・・ 60% des demandes de demande de production utilisées à faible ou moyen rang sont déjà suffisantes。

### 视觉语言解部署(Déploiement déconnecté Vision-Language, DVD)

服务大型VLM 时,视觉编码器每张图像运行一次,LLM 则为每输出词元自归运行.

Pour le modèle de codeur 8B + 400M, la capacité de déploiement de DVD est environ deux fois supérieure à celle de la mise en place.

### 单阶段与多阶段质量(qualité en une seule étape contre en plusieurs étapes)

InternVL3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

Pour les hypothèses de dette, on peut mesurer: pour chaque unité obtenue, InternVL3-8B 损失文本基准分数(MMLU、GSM8K) inférieur à Qwen2.5-VL-7B。 Le modèle est plus général, car l'entraînement est un seul, et non divisé en deux parties。

### Les résultats de l'enquête ont été obtenus en fonction des résultats obtenus.

InternVL3.5(2025 年 8 月) élargir ce programme.

InternVL-U(2026)加入统一一生成:在同一骨干网络之上通过MMDiT 输出头生成图像──U代表理解 + 生成(U代表理解 + 生成) ,追求转移式统一模型(第 12.13 课)──同一原生预训骨干网络支持理解头与生成头──

### Précédent de l'éducation initiale

Précédent:

- 計算── 零訓練 新VLM 的成本與訓練文本 LLM 相同, nécessite plusieurs millions de GPU 小時── 事後适配重复使用既有LLM 权重,节省大部分成本──
- Les données sont disponibles en ligne et sont disponibles en ligne.
- 基础 LLM 复用──原生预训练 abandonné ultérieurement directement remplacé par la nouvelle option de LLM──事后方式只需重新训练适配器,就能将 Llama-3.1 换成 Llama-4──

Le jugement de InternVL3 est: la dette est plus chère que la perte de redevance.

```figure
l5-native-pretrain
```

## 实际应用(Utilisez-le)

`code/main.py`Il est un mélangeur de langage et un mélangeur de langage.

- 接收目标语料比例 ((文本%、交错%、描述%、视频%), calculer le nombre de étapes prévisées de chaque modèle
- Pour un groupe de requêtes, le nombre moyen de mots est de 30%.
- Selon le rapport de la Codificateur et du MLL 浮点运算量 DvD 吞吐量估算──
- Il est également possible de comparer les résultats de la formation initiale avec les résultats de la formation initiale.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-native-vs-posthoc-auditor.md` donner un plan de formation VLM, il doit être examiné pour sélectionner la manière de vivre ou de vivre, marquer le risque de dette, et recommander une proportion de matériel.

## 练习(Les exercices)

1.  estimation de la différence de taille de calcul entre le VL3-8B et le VLV-OneVision-7B.

2. InternVL3  rapport 40% 文本 / 35% 交错 / 20% 描述 / 5% 视频──若目标任务以视频为主,提出新比例,并论证为何基础模型仍需要大量文本和描述数据──

3. Lire la section 4 du MM1.5 sur le contenu de l'oubli.

4. ViR va transférer 60% du trafic vers un code de résolution basse. Quelles requêtes seront mal transférées, c'est-à-dire que des requêtes à haute résolution seront transférées vers une résolution basse?

5. Le DVD va réduire la capacité de production plutôt que d'augmenter la capacité de production.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 原生多模态预训练（Native multimodal pretraining） | “一起从零训练” | 文本 + 图像 + 视频词元从第 1 步起参与损失，而非事后添加 |
| 对齐债务（Alignment debt） | “事后代价” | 向冻结 LLM 添加视觉导致的、可测量的文本技能与回答一致性退化 |
| V2PE | “可变视觉位置编码” | 按模态学习位置编码分配，是 InternVL3 对 M-RoPE 的后继方案 |
| ViR | “分辨率路由器” | 编码前逐查询选择最低所需分辨率的小分类器，节省推理词元 |
| DvD | “解耦部署” | 视觉编码器在一个 GPU，LLM 在另一个，通过流交接；大型 VLM 吞吐量翻倍 |
| InternVL-U | “统一理解 + 生成” | 2026 年后续模型，为原生预训练骨干网络增加图像生成头 |
| 交错语料（Interleaved corpus） | “OBELICS / MMC4” | 按自然阅读顺序包含文本和图像的文档，是原生预训练原料 |

## 延伸阅读(Profondir la lecture)

- [Chen 等人：InternVL 1（arXiv:2312.14238）](https://arxiv.org/abs/2312.14238)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
- [InternVL3.5（arXiv:2508.18265）](https://arxiv.org/abs/2508.18265)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Zhang 等人：MM1.5（arXiv:2409.20566）](https://arxiv.org/abs/2409.20566)
