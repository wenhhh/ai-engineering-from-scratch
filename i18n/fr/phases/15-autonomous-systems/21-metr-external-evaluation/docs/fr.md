# METR 时间跨度与外部能力评估(METR Horizons temporels et évaluation des capacités externes)

> METR(original ARC Evals) est devenu indépendant à partir du 12 janvier 2023 501 ((c) 3) organisation à but non lucratif. Son temps de travail (Time Horizon) 1.1 基准 (janvier 2026)) est une corrélation logique entre la probabilité de réussite des tâches et le log (expert human completion time) qui s'adapte à une courbe de réussite de 50%.

**Type:** Learn
**Languages:** Python（标准库，逻辑斯蒂拟合时间跨度估计器）, TypeScript
**Prerequisites:** 阶段 15 · 01（长时程智能体，Long-horizon agents），阶段 15 · 19（负责任扩展政策，RSP）
**Time:** 约 60 分钟

## 问题(Le problème)

La pratique de la politique de développement (§ 19  20 课) dépend de la pertinence de la mesure de ses citations.

En 20242026 ans, de nombreux indicateurs de mesure de ce type sont définis par l'organisation d'évaluation externe METR. Cette organisation évalue le modèle avant-coureur, généralement dans les conditions d'un accord de confidentialité signé avec un laboratoire avant la publication du modèle, puis utilise un système d'évaluation publique.

Dans ce cours, une partie de la méthode de calcul du temps est de savoir pourquoi le temps est le plus haut niveau et non le plus bas niveau de prévision des performances de déploiement.

## 概念(Le concept)

### METR 背景(METR arrière-plan)

- 成立时间:2023 年 12 月(原 ARC Evals, décentralisée en 501 (c) 3) non-profit organisation)
- 范围: évaluer la capacité autonome du modèle avant la publication, généralement réalisée avant la publication.
- 合作实验室:Anthropic、OpenAI(20252026 année avec plusieurs évaluations de coopération)
- 代表性交付物:时间跨度 1.0(2025 年 3 月) 时间跨度 1.1(2026 年 1 月) 监控评估原型。

### 时间跨度拟合 (La période de l'horizon du temps s' ajuste)

方法(依据 METR 博客和论文):

1. 收集一套任务,覆盖专家完成时间从分钟级到小时级的范围──当前套件:HCAST(180多项任务)、RE-Bench(71项任务)、SWAA──
2. 让模型运行每项任务,记录成功或失败.
3. 拟合逻辑                                                                                                                                                                                                                                                             $P(\text{success})$Indiquer $\log(\text{expert completion time})$La fonction de la fonction
4. P (succès) = 0,5 时对应专家耗时,就是时间跨度──

La forme de la logique est adaptée, car la capacité et la difficulté des tâches se présentent généralement de plus en plus et tendent progressivement à la relation de la plateforme.

### Les chiffres de janvier 2026)

Selon le temps de transition 1.1:

- Claude Opus 4.6: jusqu'à la période de transition 1.1 (en 2026)
- Le temps de doublement des tâches de la classe HCAST: temps de transition 1.1 ((1 janvier 2026) du rapport après 2023: les résultats de la data complète sont d'environ 4,3 个月(130.8 天); ce chiffre est de 7 个月 environ provenant de la data complète de transition 1.0 pour 20192025; TH1.1 le complète avec le rapport numérique de complément après 2023:

Ces sont les chiffres spécifiques de la phase 15 de la suite de cours. Les RSP anthropiques v3.0 (n° 19) et les FSF DeepMind v3 (n° 20) les considéreront comme l'une des mesures de l'évaluation de la valeur.

### 基准套件 (suite de référence)

- **HCAST**Il est le principal ensemble de temps à travers le numérique.
- **RE-Bench**Le modèle de mesure de la capacité de l'apprentissage de l'IA à réaliser des travaux de recherche et développement de l'IA.
- **SWAA**: les tâches plus courtes; aident à la planification du temps à la basse extrémité de la courbe de la longueur de la courbe.

### 监控评估原型(Évaluations de suivi de prototypes)

Le travail de METR en 20252026 comprend l'évaluation de la surveillance du type: la surveillance des appareils pour détecter si le modèle est en train d'exécuter des tâches à côté des exigences des opérateurs; la surveillance des appareils pour contrôler la capacité de l'esprit intelligent. Ces évaluations sont directement liées aux mesures de protection contre les dommages de la OpenAI PF v2, ainsi qu'à la fraude de DeepMind FSF v3 à la surveillance de l'ensemble.

### Pourquoi le temps de transition est le plus haut ?

- **理想化的工具条件（Idealized tooling）**Les tâches de base sont de fournir un modèle de l'environnement de travail et de bons données.
- **没有真实后果（No real consequences）**Le modèle ne sera pas réellement chargé au client, la suppression de données réelles ou le contact avec de vraies personnes.
- **评估情境投机（Eval-context gaming）**Le rapport international sur la sécurité de l'IA en 2026 a enregistré ce phénomène avec des preuves concrètes.
- **未涵盖真实用户请求的差异（No legitimate user variance）**Les utilisateurs réels proposent des demandes de contenu en fonction du texte ci-dessous.

La déploiement est un autre chiffre plus bas; l'équipe doit mesurer sa répartition des tâches pour savoir combien il en est.

### External-évaluateur cas)

L'évaluation extérieure est donc importante, car le laboratoire a l'occasion d'optimiser ses propres indicateurs de rapport. L'indépendance du METR, c'est-à-dire en tant que 501 (c) 3) organisation à but non lucratif, méthode de déclaration publique ainsi que le travail de l'examen par l'équipe, est une mesure de réduction structurelle.

### 实践中如何使用时间跨度数字(Comment utiliser les nombres d'horizon dans la pratique)

- **作为能力筛选条件**Si le temps de transition du modèle est bien inférieur à celui des experts nécessaires à la tâche proposée, ne le mettez pas en ligne de manière autonome.
- **作为趋势指标**Le temps double vous dit que même si aucune nouvelle mesure de réduction n'est ajoutée, la pratique actuelle peut rester sûre pendant longtemps.
- **作为先验**Le temps de déploiement est simplement le point de départ.

```figure
a5-horizon-fit
```

## 动手使用(Utilisez-le)

`code/main.py`给定一组合成结果, pour le taux de réussite des tâches et $\log(\text{expert time})$Il montre également que lorsque les résultats changent, les situations sont évaluées pour un taux de réussite élevé.

## 交付成果(Envoyez-le)

`outputs/skill-horizon-interpretation.md`¢ examiner les déclarations de temps de l'entrepreneur et analyser les différences entre les déclarations de base et les réalités de déploiement ¢

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Confirmer que 50% de la durée de l'opération correspond à la valeur réelle des données synthétiques.

2. 阅读 METR's Time Spande 1.1 博文──: Découvrez les tâches spécifiques les plus fiables et les plus faibles, et expliquez pourquoi cette différence existe.

3. 阅读 METR's测量自主AI 能力资源──列出 HCAST's task categories──选择一个你会赋予更高权重的类别在生产任务中,并说明理由──

4. Dans le simulateur, l'introduction d'évaluations de situation: environ 20% des missions ratées seront transformées en réussites.

5. Utilisez votre propre liste de défauts de réparation ou un ensemble de tâches représentatives, concevez une évaluation interne du temps à travers les étapes.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| METR | “外部评估方” | 原 ARC Evals；自 2023 年 12 月起为独立 501(c)(3) 非营利组织 |
| 时间跨度（Time Horizon） | “能力度量” | 由逻辑斯蒂拟合得到、50% 可靠性下对应的专家任务时长 |
| HCAST | “METR 的主要套件” | 180 多项任务，跨度从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程” | 71 项机器学习研究工程任务，带人类基线 |
| SWAA | “短任务套件” | 校准时间跨度曲线的低端 |
| 翻倍时间（Doubling time） | “增长率” | 50% 时间跨度翻倍所需时间；按 HCAST 约为 7 个月 |
| 评估情境投机（Eval-context gaming） | “模型表现不同” | 已有记录的测试与部署之间的行为差距 |
| 上界（Upper bound） | “时间跨度是上限” | 基准时间跨度 > 负载下的部署可靠性 |

## 延伸阅读(Profondir la lecture)

- [METR — 测量自主 AI 能力的资源（Resources for Measuring Autonomous AI Capabilities）](https://metr.org/measuring-autonomous-ai-capabilities/) HCAST、RE-Bench、SWAA 规范──
- [METR — 测量 AI 完成长任务的能力（Measuring AI Ability to Complete Long Tasks）](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/) Initial temps transversale
- [METR — 时间跨度 1.1（Time Horizon 1.1，2026 年 1 月）](https://metr.org/research/) 当前数字与方法──
- [Epoch AI — METR 时间跨度基准（Time Horizons benchmark）](https://epoch.ai/benchmarks/metr-time-horizons)Je suis en train de suivre.
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) La mesure du METR à partir du point de vue interne du laboratoire 
