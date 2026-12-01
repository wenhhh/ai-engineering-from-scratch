# Du sim-to-real transfert à la réalité

> Dans la simulation, la formation est une stratégie qui échoue sur le matériel, c'est de se rappeler la stratégie de la simulation.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 08（PPO），阶段 2 · 10（偏差 / 方差）
**Time:** 约 45 分钟

## 问题(Le problème)

訓練真足机器人缓慢、危险且昂贵──双足机器人需要数百万训练回合才能学会走路;真足机器人哪怕摔倒一次,也可能损坏硬件──仿真提供无限次重置、确定性复现、并行环境,而且不会造成物理损坏──

Mais l'imagerie n'est pas précise. L'axe de frottement est plus grand que la valeur décrite par le modèle MuJoCo, le facteur présente des effets indétectables de l'objectif, le moteur a 99% de l'imagerie négligeant les retards, les écarts et les écarts.**现实差距（Reality Gap）**, c'est-à-dire la différence systémique entre la répartition simulée et la répartition réelle, est le problème central de la déploiement de l'apprentissage de l'ordinateur.

Vous avez besoin* de suivre la simulation vers la réelle répartition de la répartition de la réelle répartition de la réelle réelle.

## 概念(Le concept)

![三种仿真到现实范式：域随机化、域适应、系统辨识](../assets/sim-to-real.svg)

**域随机化（Domain Randomization，DR）。**Tobin 等(2017) Peng 等(2018) a proposé  dans l'entraînement tout le potentiel de simulation différent de l'environnement simulé par des vrais robots: la qualité, le facteur de friction, la proportion des machines  minuscules  Proportionnel-Dérivé, PD) augmentation  Sensor noise, position des images  lumière, texture, modèle de contact 

- **优点：**Il n'y a pas besoin de données réelles.
- **缺点：**La surdépendance est généralement utilisée mais elle est trop prudente.

**系统辨识（System Identification，SI）。**訓練前使用真实数据拟合真实参数──若能测量真实机器人机械臂关节摩擦,就将它填入真实器,再训练预期这些参数值的策略──需要接触真实系统,但能直接缩小现实差距──

- **优点：**訓練目標精确、噪音低──
- **缺点：**策略看不到剩余模型错误; de petits effets non identifiés, tels que la zone de décès électronique, entraînent toujours l'échec de la déploiement.

**域适应（Domain Adaptation）。**En simulation, il est possible de réutiliser une petite quantité de données réelles.

- **现实—仿真—现实（Real2Sim2Real）：**Avec le vrai chemin de l'apprentissage$f(s, a, z) - f_{\text{sim}}(s, a)$Il n'y a pas besoin de beaucoup de données réelles pour réduire la différence.
- **观测适应（Observation Adaptation）：**Avec des types de techniques d'apprentissage, comme la génération de images à la cartographie de images du réseau adverse génératif (GAN), l'entraînement transforme l'observation réelle en stratégie d'observation de style réel.

**特权学习 / 教师—学生（Privileged Learning / Teacher-Student）。**Miki 等(2022,ANYmal 四足机器人) a proposé──在仿真中训练能访问特权信息的*enseignants*, tels que frottement réel, altitude de terrain, unité de mesure de l'héritage (IMU)漂移──蒸出只看真实传感器观测的*学生*──学生学会从历史推断特权特征,从而适应不同的物理参数──

**大规模并行仿真（Massively Parallel Simulation）。**En 2024, Isaac Lab, Mujoco MJX, Brax, et tous les autres équipements de la GPU peuvent fonctionner sur un seul GPU. Le PPO est équipé de 4 096 appareils de forme humaine, avec un nombre de jours de formation qui peut être recueilli pendant plusieurs années.

**2026 年实际方案，以四足行走为例：**

1. Les échanges de données sont effectués à grande échelle, à la mesure du poids, de la friction, de l'augmentation des charges, de la charge dans le domaine de l'action.
2. Utiliser des stratégies d'apprentissage des enseignants, y compris des cartes de paysages, des vitesses de corps, des valeurs réelles.
3. De la stratégie du professeur à l'étudiant, l'étudiant utilise uniquement le sens de l'organisme, comme le codeur de la jambe.
4. C'est le cas de la première version de la série.
5. 部署, dans 10 以上环境零样本测试――, lorsque vous échouez, utilisez un PPO avec une sécurité limitée pour faire quelques minutes de réalisme environnemental

```figure
f3-reality-gap
```

## 动手实现(Cachez-le)

Le code de ce cours est la mise en place de la méthode de formation dans le monde de la mise en œuvre de la méthode de formation dans le monde de la mise en œuvre de la méthode de formation dans la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique de la pratique.

### 第 1 步:参数化仿真(Étapes 1: sim parallégé)

```python
def step(state, action, slip):
    if rng.random() < slip:
        action = random_perpendicular(action)
    ...
```

`slip`Dans les vrais robots, il peut résister à l'élastique, à la qualité, à l'augmentation des gains de l'électroménager ou à toute modification de la réalité par rapport à la réalité.

### 第 2 步: utiliser DR 训练(Étapes 2: entraîner avec DR)

Chaque cycle commence à prendre forme.`slip ~ Uniform[0.0, 0.4]`, entraînement PPO、Q 学习或其他算法,重复许多回合──

### Étape 3: évaluer le niveau de déplacement réel sur le niveau de zéro échantillon

Dans le`slip ∈ {0.0, 0.1, 0.2, 0.3, 0.5, 0.7}`Évaluation de la formation et de l'éducation`0.5`et `0.7`Les techniques de formation en dehors du système de formation en DR doivent être approchées de la meilleure, les techniques de formation en dehors du système de formation en DR doivent être très fragiles.

### 第 4 步: avec un étroit éventail de formation comparer

另训一个仅使用 `slip = 0.0`La stratégie, dans le même.`slip`扫描范围评估──真实滑移一旦 > 0, nous devrions voir une baisse significative de la performance──

## - Je suis en train de vous dire.

- **随机化过多。**Dans le`slip ∈ [0, 0.9]`La formation supérieure, rendra la stratégie extrêmement dégoûtante, le meilleur chemin ne tente pas.
- **随机化过少。**Le domaine de formation est trop restreint, la stratégie est totalement impossible à généraliser.
- **参数空间识别错误。**随机化错误对象, par exemple la vraie différence est la machine retardée, mais la différence est automatiquement la machine colorée, DR est inefficace.
- **特权信息泄漏。**Le professeur décide de l'ensemble du processus, sans dépendre uniquement de l'observation, peut rendre l'étudiant incapable de suivre.
- **仿真到仿真迁移失败。**La stratégie de mise en œuvre de la mise en œuvre de la stratégie de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en en œuvre de la mise en œuvre de la mise en en en en en en en en en en en en en en œuvre de mise en en en en en en en en en en.
- **没有真实安全包络。**策略有效在仿真和现实中,但没有底层安全屏障,仍可能损坏硬件──加入速度、力矩和关节限制在非学习型控制器中──

## 实际应用(Utilisez-le)

2026: La technologie de l'information est mise à jour

| 领域 | 技术栈 |
|--------|-------|
| 足式移动（ANYmal、Spot、人形机器人） | Isaac Lab + DR + 特权教师 / 学生 |
| 操作（灵巧手、抓取放置） | Isaac Lab + DR + 视觉 DR-GAN |
| 自动驾驶 | CARLA / NVIDIA DRIVE Sim + DR + 真实数据微调 |
| 无人机竞速 | RotorS / Flightmare + DR + 在线适应 |
| 手指 / 手内操作 | OpenAI Dactyl，前所未有规模的 DR |
| 工业机械臂 | MuJoCo-Warp + SI + 少量真实数据微调 |

Toutes les tâches de contrôle à grande échelle suivent un même flux de travail: le mieux adapté à la réalité, le plus inadéquat à la réalité, la formation de stratégies à grande échelle, la mise en œuvre de mesures de sécurité, la mise en place de barrières de sécurité.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-sim2real-planner.md`- Le numéro de la liste:

```markdown
---
name: sim2real-planner
description: 为给定机器人与任务规划仿真到现实迁移流水线，覆盖 DR、SI 与安全。
version: 1.0.0
phase: 9
lesson: 11
tags: [rl, sim2real, robotics, domain-randomization]
---

给定机器人平台、任务及可用真实硬件时间，输出：

1. 现实差距清单。按预期影响排序列出疑似来源，包括接触、感知、执行延迟、视觉。
2. DR 参数。精确列表、范围、分布；根据真实测量论证各范围。
3. SI 步骤。需要测量哪些参数，以及测量方法。
4. 教师 / 学生划分。教师使用哪些特权信息，学生使用哪些观测。
5. 安全包络。底层限制、急停、备用控制器。

缺少 (a) 零样本仿真变体测试、(b) 安全屏障、(c) 回滚计划中的任一项，都拒绝部署。若 DR 范围宽于实测真实变化幅度的 3 倍，标记为可能过度随机化。
```

## 练习(Les exercices)

1. **简单。**Dans le monde de l'éducation, le niveau de formation est de 0,0.$\text{slip} \in \lbrace 0.0, 0.1, 0.3, 0.5 \rbrace$Évaluation, dessin et rédaction de la courbe des changements.
2. **中等。**采样 `slip ~ Uniform[0, 0.3]`train DR Q 学习智能体, utiliser la même analyse de la portée de l'évaluation .
3. **困难。** réalisation du programme: à partir de slip=0.0 , chaque stratégie atteint 90% de l'optimisation, en élargissant la portée de la DR ⋅ par rapport à la ligne de base fixe de la DR ⋅ atteignant slip=0.3 ⋅ capacité de l'échantillon

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 现实差距（Reality Gap） | “仿真到现实的差异” | 训练与部署之间物理 / 感知的分布偏移。 |
| 域随机化（DR） | “跨随机仿真训练” | 训练时随机化仿真参数，使策略泛化。 |
| 系统辨识（SI） | “测量现实并拟合仿真” | 估计真实物理参数，设置仿真以匹配。 |
| 域适应（Domain Adaptation） | “用真实数据微调” | 仿真训练后进行少量真实环境微调，可适应观测或动力学。 |
| 特权信息（Privileged Info） | “教师的真值” | 只有仿真拥有的信息，学生必须从观测历史推断。 |
| 教师 / 学生（Teacher/Student） | “将特权信息蒸馏到可观测信息” | 教师训练时走捷径，学生学习在没有捷径时模仿。 |
| 自动域随机化（ADR） | “自动扩大随机化” | 随策略改进扩大 DR 范围的课程。 |
| 现实到仿真（Real2Sim） | “用真实数据缩小差距” | 学习残差，使仿真模仿真实轨迹。 |

## 延伸阅读(Profondir la lecture)

- [Tobin 等（2017）：用于深度神经网络从仿真迁移到现实的域随机化](https://arxiv.org/abs/1703.06907): original DR 论文, pour les appareils
- [Peng 等（2018）：通过动力学随机化实现机器人控制从仿真到现实的迁移](https://arxiv.org/abs/1710.06537)Le défi de la défense est de:
- [OpenAI 等（2019）：用机械手解魔方](https://arxiv.org/abs/1910.07113):Dactyl, ADR à grande échelle
- [Miki 等（2022）：学习野外四足机器人的稳健感知移动](https://www.science.org/doi/10.1126/scirobotics.abk2822)Le professeur de l'année:
- [Makoviychuk 等（2021）：Isaac Gym，用于机器人学习的高性能 GPU 物理仿真](https://arxiv.org/abs/2108.10470)Le projet de loi de la Commission sur les mesures de lutte contre la pollution de l'air et de la pollution de l'air devrait être adopté par le Conseil européen.
- [Akkaya 等（2019）：自动域随机化](https://arxiv.org/abs/1910.07113):ADR 课程方法──
- [Sutton 与 Barto（2018）：第 8 章，表格方法的规划与学习](http://incompleteideas.net/book/RLbook2020.pdf)Le modèle de construction de la structure de l'eau est basé sur la construction de la structure de la structure de l'eau.
- [Zhao、Queralta 与 Westerlund（2020）：机器人深度强化学习中的仿真到现实迁移综述](https://arxiv.org/abs/2009.13303): imitation à la réalité des méthodes et des résultats
