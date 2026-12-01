# 将指示遵循作为对齐信号 (voir l'article suivant)

> 后续对基于人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反是反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反

**Type:** Learn
**Languages:** Python (stdlib, toy three-stage pipeline), TypeScript
**Prerequisites:** 阶段 10 · 06（监督微调（SFT））、阶段 10 · 07（人类反馈强化学习（RLHF））、阶段 10 · 08（直接偏好优化（DPO））
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Expliquer les trois phases de l'instructionGPT 流水线, ainsi que la fonction de perte utilisée pour chaque phase:
- Expliquer pourquoi le modèle 1.3B de l'instruction de micro-régulation a survécu à l'évaluation des préférences humaines de 175B GPT-3:
- Il est également possible de décrire la situation de la société dans laquelle les gens sont confrontés.
- 描述对齐税 (taxation de l'alignement), ainsi que les méthodes PPO-ptx utilisées par Ouyang et d'autres pour le réduire.

## 问题(Le problème)

预训语言模型会补充全文,而不是回答问题──向GPT-3 提出编写一个反转列表的Python 函数,你常常会得到另一个提示词(Prompt),因为大部分内容的训练分布是后面接着更多网页文的网页文本──模型完成了自己的任务,但这个任务本身就不对――

Les différents laboratoires de recherche sérieuse sur ce problème utilisent les préférences humaines comme indicateur de résolution de la question. L'évaluateur voit deux compléments et choisit un meilleur, puis le modèle de récompense est le jugement de l'évaluateur.

## 概念(Le concept)

### 阶段 1:监督微调 (réglage fin supervisé, SFT)

收集提示词与回答对, dont la réponse devrait être un contenu écrit par un homme de bonne volonté. Ouyang et d'autres ont utilisé les 13k 个提示词 来自标注员和 OpenAI API.

La modification apportée par le SFT est que le modèle répond maintenant à la question, et ne continue pas à écrire la question.

### 阶段 2: modèle de récompense

Pour chaque mot de suggestion, de SFT 模型中采样 K 个补全结果, par les étiquetteurs pour les ranger.`y_w`- Je ne sais pas .`y_l`Pour une meilleure comparaison, on utilise les défauts suivants:

```math
L_{\text{RM}} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)
```

C'est ce que Bradley-Terry a fait pour la perte de préférence par paire.

 La taille du modèle de récompense est très petite: pour 175B de l'InstructionGPT,6B, on en a déjà assez.

### 阶段 3:带 KL 惩罚的 PPO(PPO avec une pénalité KL)

定义以下目标函数:

```math
J(\pi) = \mathbb{E}_{x \sim D,\, y \sim \pi(\cdot \mid x)} \big[ r(x, y) \big] - \beta \, \mathrm{KL}\big(\pi(\cdot \mid x) \,\|\, \pi_{\text{SFT}}(\cdot \mid x)\big)
```

Utiliser le PPO maximiser cet objectif.`pi`偏离 SFT 策略过远──没有这个项,优化器就会找到对抗样本 (en anglais: opposing sample) : ces strings sont très bons dans le modèle de récompense, parce que le modèle de récompense ne les a jamais vus, et non parce que les humains les préfèrent réellement──

Le nombre de K.L.`beta`C'est le superparamètre le plus important de la RLHF. Il conduit à des récompenses, et il est impossible de dépasser les améliorations de la SFT.

### 对齐税 (taxe d'alignement)

Après avoir passé le RLHF, le modèle a été mieux préféré par les humains, mais il a connu une dégradation de la performance dans les tests de base standard (BENCHMARK) SquAD、HellaSwag 和 DROP. Ouyang et d'autres l'ont appelé "zui tax", et ont utilisé PPO-ptx pour résoudre: confondre le niveau de formation préalable avec les objectifs de formation de renforcement, afin que le modèle n'oublie pas comment exécuter les tâches qui ne lui ont jamais apporté de récompense.

```math
J_{\text{ptx}}(\pi) = J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}} \big[ \log \pi(x) \big]
```

Le PPO-ptx est devenu la pratique standard.

### 结果(Le résultat)

Dans environ 70% des cas, les étiquetteurs préfèrent 1.3B de l'instructionGPT ((SFT + RM + PPO-ptx), plutôt que 175B de base GPT-3― pour les suggestions de test cachées provenant du flux de production, ce décalage s'agrandit également― ce chiffre se traduit par deux points:

1. L'alignement) et la capacité (capacité) sont de différentes dimensions.
2. 能力下限由基础模型决定──你不能通过RLHF 让基础模型知道它从未见过的事实──

### Pourquoi est-ce que c'est le point de référence de la phase 18 ?

Chaque critique de la suite de cours est dirigée sur une partie de cette ligne de flux, y compris l'optimisation des préférences directes, l'optimisation des préférences directes, la DPO, la troisième classe)                                                                                                                                                                                                                                    

```figure
al-instruct-pipeline
```

## 实际应用(Utilisez-le)

`code/main.py`Utiliser des données de préférence de jouets pour simuler ces trois étapes. La base de la stratégie est égale à une pièce de monnaie qui est placée en position de contrepoids dans {A, B, C}. La première phase du SFT est basée sur 200 suggestions. La deuxième phase est basée sur 500 composants pour le modèle de récompense Bradley-Terry. La troisième phase consiste à mettre en œuvre une mise à jour simplifiée du PPO et à ajouter des punitions à la stratégie du KL.

需要观察的内容:

- Comparer`beta = 0.1`Avec `beta = 0.0`时的奖励轨迹──
-  observer $\mathrm{KL}(\pi \Vert \pi_{\text{SFT}})$随训练步数的变化──
- Comparé à la distribution finale des mouvements et aux préférences des étiquetteurs.

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-instructgpt-explainer.md` Donner une description ou un résumé de l'article de la RLHF, il identifiera quelles étapes de ces trois étapes seront modifiées, quelles sont les pertes utilisées par chaque étape, et s'il existe des règles de KL 惩罚 ou equivalence (Régulateur) 

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ la mise en place `beta = 0.0`, rapport exécutant 200 fois PPO 更新后的动作分布──用一段话解释寻模行为──

2. Modifier le modèle de récompense, en lui permettant d'avoir une position de +0,5 pour l'action B, en utilisant des défauts de récompense.`beta = 0.1`运行 PPO──KL 惩罚能否阻止策略利用这个偏置? 当 `beta`Combien de temps cette utilisation a-t-elle commencé à apparaître ?

3. 阅读 Ouyang 等人的论文(arXiv:2203.02155)图 1──分别运行 1、5、20、100次 PPO 更新,并相对 SFT 模型测量偏好,复现标注员偏好曲线──

4. 论文第 4.3 节报告,1.3B's InstructGPT dans environ 70% des cas a gagné 175B's GPT-3── Pourquoi le taux de victoire sur les mots de production caché, sera-t-il plus élevé que les mots de production écrits par les étiquetteurs eux-mêmes?

5. Dans les mêmes données de préférence, le PPO perdra son lieu de dépôt (étape 10 · 08)  Comparer le dépôt de stratégie finale (par rapport au KL) et au prix final (par rapport au KL) de la SFT  En même temps que le prix, quel type de dépôt de stratégie est plus important ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 监督微调（SFT） | “指令微调” | 第 1 阶段：在提示词与回答对上使用交叉熵进行微调 |
| 奖励模型（Reward model） | “RM” | 以（提示词，回答）为输入的标量回归器，在成对标签上使用 Bradley-Terry 损失训练 |
| Bradley-Terry | “成对偏好损失” | $-\log \sigma(r_w - r_l)$；将成对排序转化为二分类 |
| KL 惩罚（KL penalty） | “正则化项” | `beta * KL(pi \|\| pi_SFT)`，使强化学习策略保持在 SFT 锚点附近 |
| PPO-ptx | “混入预训练的 PPO” | 将一部分预训练对数似然加入 PPO 目标，以抵消对齐税 |
| 对齐税（Alignment tax） | “RLHF 性能退化” | RLHF 之后，在非 RLHF 目标的标准基准测试上出现的性能下降 |
| 标注员偏好（Labeler preference） | “真实值” | 人类排序的样本；奖励模型是它的统计代理，而不是“人类价值观”的统计代理 |

## 延伸阅读(Profondir la lecture)

- [Ouyang 等：通过人类反馈训练语言模型遵循指令（Training language models to follow instructions with human feedback，arXiv:2203.02155）](https://arxiv.org/abs/2203.02155):InstructGPT 论文, est la base de tous les flux de l'eau RLHF 后续
- [Stiennon 等：从人类反馈中学习摘要生成（Learning to summarize from human feedback，arXiv:2009.01325）](https://arxiv.org/abs/2009.01325): utiliser RLHF pour les études de premier plan générées par résumé
- [Christiano 等：从人类偏好中进行深度强化学习（Deep reinforcement learning from human preferences，arXiv:1706.03741）](https://arxiv.org/abs/1706.03741)Description formalisée de l'apprentissage de la force à base de préférences.
- [Bai 等：使用 RLHF 训练有帮助且无害的助手（Training a Helpful and Harmless Assistant with RLHF，arXiv:2204.05862）](https://arxiv.org/abs/2204.05862)Les résultats de la recherche ont été obtenus en 2006 et ont été publiés en 2007.
