# 具身视觉语言动作模型:RT-2、OpenVLA、π0、GR00T(VLAs incorporés: RT-2, OpenVLA, π0, GR00T)

> La première fois que le modèle a été mis en œuvre sur le site Web, RT-2 (Google DeepMind, juillet 2023) introduit le modèle de lecture de l'alimentation et de la cuisine sur les machines de cuisine. RT-2 va se démarquer en mots-clés, en utilisant les données réseau et les données de l'activité de l'ordinateur.

**Type:** Learn
**Languages:** Python（标准库，动作分词器 + VLA 推理骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 15（自主系统，作为参考）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 描述动作词元化:离散分箱编码(RT-2) 、FAST 高效动作词元、连续流匹配动作(π0)。
- Expliquer pourquoi la capacité de conserver les connaissances générales dans le réseau et les données des robots peut être transférée vers de nouvelles tâches.
- Dans le même mécanisme, la mise en place d'un système de gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion des ressources.
- 介绍 Open X-Embodiment 数据集, ainsi que son rôle en tant que RT-X 训练语料的作用──

## 问题(Le problème)

Depuis les années 70, l'objectif de l'étude est de créer des machines qui peuvent faire des affaires en fonction de l'ordre naturel.

Les défis particuliers de la VLA:

1. 动作空间连续(关节角度、力) 且高维(7 liberté de l'armée + 3 liberté 爪 = 以 30 Hz 输出 10 dimensions espace)
2. 机器人专属训练数据稀缺――Open X-Embodyment 约有1M 条轨迹;网络图文数据有5B+──
3. La fréquence de contrôle est importante. Le cycle de contrôle de 30 Hz signifie que chaque mouvement ne fait que 33 ms.
4. Sécurité. Une erreur de conduite peut endommager des équipements.

## 概念(Le concept)

### 动作词元化(Tokenization des actions (RT-2))

RT-2: mettre chaque section dans un code de mots. La portée de chaque section est de 256 mots.

Dans les données mixtes, les modèles PaLM-X VLM:

- 网络图文对(描述生成、VQA)
- 机器人示范,以词元表示动作──

模型看拿起红色方块(语言)→ 图像(视觉)→ 10 词元动作序列(离散关节目标)。

RT-2 论文中的推理频率 est de 3-5 Hz, limité à VLM 自归解码。

### OpenVLA: open 7B 参考模型(OpenVLA  la référence 7B ouverte)

OpenVLA (Kim et autres) est un programme RT-2 ouvert à la charge.

Dans le cadre de la formation du système X, les équipes de formation X-Embodiment sont équipées de 22 équipements.

 Suggestion: la quantité de l'A100 atteint 4-5 Hz, suffisant pour effectuer une opération à grande vitesse, mais insuffisante pour contrôler la fréquence élevée.

### FAST 分词器:更快的动作解码(FAST tokenizer  décode d'action plus rapide)

Pertsch 等人(2024) indiquent un taux de dégagement de la boîte à sous faible: la plupart des mouvements se concentrent sur un petit bloc de la boîte à sous.

30 步动作轨迹变化为大约10 快速词元,而不是300 散分箱词元──:

### π0 avec des actions de correspondance des flux

Le groupe de recherche de l'intelligence physique (en anglais) a été créé en octobre 2021 par le groupe de recherche de l'intelligence physique (en anglais) et de l'intelligence physique (en anglais).

- Petit mouvement de changement de machine à lire VLM état caché, à travers tout le flux de flux (Réctifié)
- 动作头使用流匹配损失训练;VLM 预训练保持不变──
- 推理: environ 5 étapes de sortie de la séquence de mouvement complète, réalisée en réalité à 50 Hz 控制──

π0 的主张: sur une large échelle de tâches d'exploitation dépassant OpenVLA et Octo, la forme de continuation d'exploitation a conservé la simplicité de la dissociation et de la destruction.

π0.5 和 π0-FAST est la croissance de la croissance.

### GR00T N1: face à un humain en forme de machine (double système)

NVIDIA GR00T N1(2025 年 3 月)面向人形机器人构建(>30自由度,全身):

- Système 2: VLM de grande taille 读取场景和指令,以约1 Hz 产生高层子目标──
- 系统 1: petit changement de tête d'action, en fonction de l'objectif de générer des couches inférieures de 50 à 100 Hz 关节指令──

Cette décomposition de Kahneman s'oppose à la rapidité de pensée: système 2 规划, système 1 行动── avantages de la différence: le plan de VLM ne s'arrête pas à la rapidité de contrôle; système 1 maintient la petite taille et réduit le retard──

GR00T N1.7 ((2025 année de fin) a amélioré la taille des données pour étendre la taille.

### Le corps X ouvert

Il s'agit de données de formation. RT-X (en anglais) a rassemblé 22 données, couvrant 22 types d'organismes.

- ALOHA / Bridge V2 / Droid / RT-2 Cuisine / Tableau de langue。
- Chaque échantillon: état de l'ordinateur, la séquence de photos, les instructions, les mouvements)
- 训练数据规范:统一动作空间、归一化关节范围、调整摄像头图像尺寸──

OpenVLA et π0 dans Open X-Embodiment.

### 联合微调与仅机器人训练(Co-fine-tuning contre robot seulement)

联合微调将网络 VQA 数据与机器人轨迹混合──比例很重要:VQA 太多,模型会忘动作;机器人数据太多,模型会失去通用知识──

Le ratio RT-2 est d'environ 1:1. Le ratio réseau et les données d'ordinateur d'OpenVLA est d'environ 0.5:1.

La différence entre les techniques de formation des robots et les techniques de formation des robots est que les robots ne peuvent pas résister à la distribution des commandes.

### Sécurité et limites d'action)

Chaque VLA de production est équipée:

- La force ne peut pas dépasser la réglementation.
- La vitesse est limitée.
- 工作空间边界 (末端执行器 ne peut pas quitter la table)
- Pour la nouvelle mission, l'humanité doit être approuvée.

Ces contrôles existent dans le VLA.

```figure
mm-action-tokens
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- 实现 256 分箱动作词元化与反词元化──
- 勾勒 Basé sur le DCT + 量化 FAST 分词器──
- Comparer le nombre de mots de chaque étape de l'action.
- 打印 RT-2 → OpenVLA → π0 → GR00T 的演进概览──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-vla-action-format-picker.md` donner des tâches à l'ordinateur (opération, navigation, contrôle total), dans le cas où il est possible de choisir entre un système de distribution + RT-2、FAST + OpenVLA、流匹配 + π0 ou deux systèmes + GR00T

## 练习(Les exercices)

1. 10 bras de la liberté à 30 Hz  contrôler 52.256 mots de la boîte de séparation de la boîte de composition par seconde

2. FAST 词元化 30 步轨迹压缩到约10 词元――如果轨迹包含高频运动 (exemple:

3. Le volume de débit est de 5 Hz par rapport à celui de la résolution de la résolution de la résolution de débit de la résolution de débit de la résolution de débit de débit de la résolution de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de dé

4. Système 1 / 系统 2 拆分对应 Kahneman── propose une méthode qui pourrait aider à différencier les deux pieds de marche du système 3?)──

5. 阅读Open X-Embodiment 第4 partie concernant le contenu de l'organisation de données collectives.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| VLA | “视觉-语言-动作” | 接收图像与指令、输出动作命令的模型 |
| 动作词元化（Action tokenization） | “离散分箱” | 将连续关节目标在每维量化为 256 个分箱，每个对应一个词表 ID |
| FAST 分词器（FAST tokenizer） | “频域动作词元” | DCT + 量化，将 30 步轨迹压缩为约 10 个词元 |
| 联合微调（Co-fine-tune） | “混合网络与机器人数据” | 同时在网络 VQA 数据和机器人示范上训练，以保留通用知识 |
| 流匹配动作头（Flow-matching action head） | “π0 连续输出” | 通过整流流输出 50 步动作序列的小型变换器 |
| 系统 1 / 系统 2（System 1 / System 2） | “双系统控制” | 大型 VLM 慢速规划，小型动作头快速行动；GR00T 模式 |
| Open X-Embodiment | “RT-X 数据集” | 包含 1M 条轨迹的跨机器人数据集，作为训练语料 |

## 延伸阅读(Profondir la lecture)

- [Brohan 等人：RT-2（arXiv:2307.15818）](https://arxiv.org/abs/2307.15818)
- [Kim 等人：OpenVLA（arXiv:2406.09246）](https://arxiv.org/abs/2406.09246)
- [Black 等人：π0（arXiv:2410.24164）](https://arxiv.org/abs/2410.24164)
- [NVIDIA：GR00T N1（arXiv:2503.14734）](https://arxiv.org/abs/2503.14734)
- [Open X-Embodiment 合作组：RT-X（arXiv:2310.08864）](https://arxiv.org/abs/2310.08864)
