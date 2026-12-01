# 可扩展监督与弱到强泛化 (surveillance à grande échelle et généralisation faible à forte)

> Burns 等人(OpenAI Superalignment,弱到强泛化,Weak-to-Strong Generalization,2023) propose une mise en place de l'étude par intérim sur le problème du super-super-super-齐(superalignment: utiliser des étiquettes de micro-régulation générées par des modèles moins faibles. Si le modèle fort peut être correctement généralisé à partir du modèle faible imparfait, l'approche de l'égalisation de la mesure de la capacité humaine actuelle peut être étendue au système super humain.

**Type:** Learn
**Languages:** Python (stdlib, W2SG gap simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 18 · 10（AI 控制（AI Control））、阶段 09（强化学习基础（RL foundations））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 定义可扩展监督和弱到强泛化,并解释它们如何互补──
- 描述 Burns 等人's Experiment Setup, à savoir l'utilisation de l'étiquette GPT-2
- 解释 performance gap recovery rate (Récupération de la différence de performance, RPG) indicateur et son contenu de mesure
- Il y a trois principaux mécanismes de surveillance extensible, à savoir le débat, la récompense de retour et la décomposition des tâches, et il y a un avantage.

## 问题(Le problème)

Jusqu'à présent, chaque type de surveillance technique de la phase 18 est supposé être capable d'évaluer le comportement du modèle. Lorsque le modèle dépasse les capacités humaines, le surveillance devient un faible coupling.

Burns  et d'autres ont traduit cela en un ensemble de preuves exploitables: avec des modèles faibles, les modèles forts ont conservé beaucoup de capacités sous la surveillance faible. Ce n'est pas une solution super-parfaite, mais nous permet de mesurer les indicateurs de progression.

## 概念(Le concept)

### W2SG:Settings des brûleurs et autres personnes (The Burns et al. Setup)

- 弱模型:GPT-2 级别──
- 强模型:GPT-4 级别──
- 目標:强模型 GPT-4 在任务上的能力上限──

步骤:
1. 获取弱模型在任务上的零样本(Zero-shot) pré测──
2. Dans les données de l'étiquette modèle faible,
3. 测量微调后强模型的准确率──

基线包括弱模型自身的准确率, ainsi que le modèle fort en référence aux étiquettes de référence.

差距指标为性能差距恢复率 (PGR) = (finement réglé - faible) / (plafond - faible) ・PGR 为 1.0弱监督完全弥补了差距;PGR 为 0 表示弱监督没有帮助。

### Burns et autres personnes实证发现(Burns et al. résultats empiriques)

Dans le traitement de la langue naturelle (NLP), le RPG est toujours correct: un modèle fort peut être généralisé, dépassant les erreurs du superviseur faible.

Les brûleurs  et autres indiquent les limites suivantes:
- Les faibles et les puissants sont des différences de capacité, et non des différences de taille. Les faibles modèles sont déjà parfaits. Les vrais super-humains peuvent être comparés par les humains, mais les différences de capacités des deux parties sont beaucoup plus grandes.
- La généralisation du modèle fort peut être plus due à l'expérience de la tâche que à la restauration de la réalité.
- Le potentiel de connaissance du modèle de l'incitation est le seul problème réel, la mesure du RPG est une expérience concrète réalisée.

### 可扩展监督的三种机制(Surveillance évolutive: trois mécanismes)

- **辩论（Debate，Irving 等，2018）。**两个 U 例为相反立场辩论,弱评判者作出决定――假设是: trouver une vraie réponse convaincante, est plus facile que de trouver une erreur convaincante――20242025年近期研究 ((Khan等、Michael等) montre que le débat a parfois aidé, parfois non, si il est efficace dépend de la structure de l'opération――
- **递归奖励建模（Recursive Reward Modeling，Leike 等，2018）。**U  aider l'homme à former U + 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- **任务分解（Task Decomposition，Christiano、Shlegeris、Amodei，2018）。**递归地将困难任务分解成可由人类检查的子任务―― This假设任务可分解――

Chaque mécanisme a pris des hypothèses sur la cohérence des structures ou composants intermédiaires des tâches.

### Pourquoi la surveillance évolutive et la surveillance W2SG sont complémentaires)

可扩展监督提高监督者实际提供的信号质量──
Le W2SG complète les écarts de signaux imparfaits que le surveillant peut fournir.

Le débat aide à la généralisation faible à forte,arXiv:2501.13124) va combiner les deux: le protocole de débat fournira de meilleurs étiquettes faibles, reutilise ces étiquettes entraîner un modèle fort.

### 组织变动(Le drame organisationnel)

Jan Leike  quitter OpenAI  rejoindre Anthropic 后,OpenAI 超级联队于 2024年 5 月解散──可扩展监督、W2SG 和自动化对齐研究等方向, continuer à avancer dans les laboratoires de recherche et d'études en Anthropic 及学术, y compris MATS(第28 课)、Redwood(第10 课)、Apollo(第8 课) 及 METR(第28 课) ─ la structure de l'organisation a changé, les problèmes de recherche n'ont pas changé。

### Dans la phase 18, où cela s'inscrit dans la phase 18,

Le programme de recherche et de développement de l'UE est un outil de recherche et de développement qui permet de mieux comprendre les besoins et les besoins des pays en développement.

```figure
scalable-oversight
```

## 实际应用(Utilisez-le)

`code/main.py`Dans les tâches de synthèse, il est possible de simuler W2SG 微调── un faible marqueur avec un taux d'exactitude de 70%, avec une erreur structurelle; un modèle fort est limité à 95% sur la capacité des marqueurs de référence.

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-w2sg-pgr.md` En définissant le système de surveillance, il identifie les faibles, les modèles forts et la qualité de surveillance, et calcule ou exige la fourniture de PGR.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Rapport faible_exactitude = PGR de 0,60、0,70、0,80 时, expliquer la forme de la courbe de PGR ⋅

2. Modifier le marqueur faible, en le rendant structurellement erroné, par exemple, en une catégorie d'entrée spécifique, le RPG augmentera, diminuera ou restera inchangé?

3. 阅读 Burns 等人 2023 论文 第 4.3 节的NLP 任务──复现置信度辅助损失的直觉: quand un modèle fort est plus clair que l'étiquette faible, qui prend le vent ?

4. Pour la conception de tâches de logiciel, le débat est combiné à un protocole de surveillance extensible de la décomposition des tâches.

5. Il est important de comprendre que les données de référence sont des données de référence, et que les données de référence sont des données de référence.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩展监督（Scalable oversight） | “让监督者更强” | 提高监督者评估更强模型能力的机制 |
| 弱到强泛化（W2SG） | “弱者监督强者” | 在弱标签上微调强模型，并测量恢复的能力 |
| 性能差距恢复率（PGR） | “恢复的性能差距” | (fine-tuned - weak) / (ceiling - weak)；1.0 表示完全弥补，0 表示无帮助 |
| 辩论（Debate） | “两个 U 实例争辩” | 弱评判者在两个 U 辩护者之间作出选择的可扩展监督机制 |
| 递归奖励建模（RRM） | “递归奖励建模” | U 帮助训练 U+1 的奖励模型，监督者能力跟随 U |
| 任务分解（Task decomposition） | “由人类检查的子任务” | 递归地将困难任务拆成可由人类验证的子任务 |
| 超级对齐（Superalignment） | “对齐超人 AI” | 研究如何对齐人类无法直接评估的模型 |

## 延伸阅读(Profondir la lecture)

- [Burns 等：弱到强泛化（Weak-to-Strong Generalization，OpenAI 2023）](https://openai.com/index/weak-to-strong-generalization/)Le projet de loi de la Commission sur les droits de l'homme
- [Irving、Christiano、Amodei：通过辩论实现 AI 安全（AI safety via debate，arXiv:1805.00899）](https://arxiv.org/abs/1805.00899)Le mécanisme de débat:
- [Leike 等：通过奖励建模实现可扩展智能体对齐（Scalable agent alignment via reward modeling，arXiv:1811.07871）](https://arxiv.org/abs/1811.07871)Le prix de retour
- [Khan 等：与更有说服力的大语言模型辩论会带来更真实的答案（Debating with More Persuasive LLMs Leads to More Truthful Answers，arXiv:2402.06782）](https://arxiv.org/abs/2402.06782):2024 关于更强辩论者的实证研究──
- [Lang 等：辩论有助于弱到强泛化（Debate Helps Weak-to-Strong Generalization，arXiv:2501.13124）](https://arxiv.org/abs/2501.13124):2025 将辩论与W2SG 结合的研究──
