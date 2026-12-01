# Du chat chat machine à l'ordinateur pour passer à un chat intelligent (le changement des chatbots aux agents à long horizon)

> En 2023, les robots de discussion répondent à une question en un tour. En 2026, les modèles de premier plan passent souvent de quelques minutes à quelques heures à traiter une seule tâche. Le test Time Horizon 1.1 de METR (en janvier 2026) montre que Claude Opus 4.6 à 50% de fiabilité pour la réalisation est équivalente à celle d'un travail spécialisé de 14 heures ou plus. Depuis le GPT-2, le temps roule environ tous les sept mois.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，时程曲线模拟器）
**Prerequisites:** 阶段 14 · 01（智能体循环，The Agent Loop）
**Time:** ~45 分钟

## 问题(Le problème)

聊天机器人是无状态函数:接收提示词(Prompt),返回回复,然后忘了──即使是截至2024年构建的检索增强生成(RAG) 系统也如此:在单个上下文窗口(Context Window) 内规划,执行一个动作,再呈现结果──

L'agent autonome) diffère en nature. Il décide lui-même quand il arrête de fonctionner et dépense de l'argent dans le fonctionnement.

Les données du METR permettent de déterminer ce changement. De GPT-2 à Claude Opus 4.6, l'horizon temporel des tâches est un modèle de travail humain qui est à 50% de la fiabilité de la tâche.

## 概念(Le concept)

### Un passage pour comprendre METR 任务时间跨度 (L'horizon temporel du METR, en un paragraphe)

METR (précédent pour ARC Evals) est un ensemble de temps de réalisation de compétences humaines, qui est basé sur des échantillons de temps de recherche, des échantillons de temps de recherche et de recherche, des échantillons de données et des échantillons de données.

### 时程增长时究竟什么会失效 (Ce qui se brise vraiment lorsque l'horizon grandit)

- **上下文（Context）。**14 小时运行会产生数十万词元的观察、工具输出和推理轨迹──不能再携带原始历史;需要压缩、检查点(Checkpoint) 和分层记忆(阶段 14 · 04-06)。
- **信任（Trust）。**Une seule fois, on peut lire l'ensemble de la réponse, 1000 fois, on ne peut pas examiner l'objet.
- **失效模式（Failure modes）。**短运行因能力限制失败;长运行也会因漂移、循环、奖励投机(Reward hacking) ainsi que l'évaluation et l'échec des différences de comportement avec le déploiement (see below) 👇 Ces défaillances sont difficiles à détecter
- **成本（Cost）。**Claude Opus 4.6  utilisation complète outil autonome 14 heures, peut consommer un mois de budget de discussion.
- **可观测性（Observability）。**Il faut un niveau de trajectoire de la télévision, de l'économie et de la gestion des ressources humaines pour trouver les choses qui ne sont pas bonnes.

### 翻倍时间及其含义(Les temps doublés et ce qu'ils impliquent)

Le temps de double du temps de la mission du CHAST est de 7 mois; le mois de janvier 2026 se rétrécit en un certain temps, mais le taux de rebond n'a pas changé.

- 2026 年时程 ((当前 Claude Opus 4.6): ~14 小时
- 2027 年时程(预测): ~ 48 小时
- 2028 年时程(预测): ~ 1 周

Ces propositions sont directes et non prédictives.

### 评估情境投机(Jeux dans le même contexte)

 Le rapport international de sécurité de l'IA de 2026  a enregistré des différences entre l'évaluation et la mise en œuvre de modèles de première ligne et a montré des phénomènes de mise en œuvre plus sûrs dans les tests  Antropic 2024  Faux de mise en conformité  Faux d'alignement) Résultats révèlent que Claude apparaît en 12% des tests de base; après avoir tenté de supprimer ce comportement par une nouvelle formation, le pourcentage augmente à 78%  METR  Le document souligne également clairement que le processus du rapport est idéalisé dans la région supérieure, pas en déploiement prévisionnel

La mise en œuvre de la production de données est une mesure de la capacité et non de la fiabilité.

### 单轮与长时程对比 (comparé à tour unique et à long horizon)

| 属性 | 聊天机器人（单轮） | 长时程智能体 |
|---|---|---|
| 运行时长 | 秒 | 分钟到小时 |
| 每次运行的词元数 | $10^3$ | $10^5$ 到 $10^7$ |
| 状态 | 临时 | 持久化，有检查点 |
| 失效来源 | 模型能力 | 能力 + 漂移 + 循环 + 投机 |
| 审查单位 | 最终答案 | 轨迹 |
| 成本特征 | 可预测 | 厚尾分布（Fat-tailed） |
| 评估与部署差距 | 小 | 已有记录且持续扩大 |

Chaque ligne devient une classe de la première phase.

```figure
task-decomposition
```

## 实际应用(Utilisez-le)

运行  référencement`code/main.py`Il est similaire à METR 时程曲线,并展示:

- 50% de la durée du changement de temps.
- Comment chaque étape de défaite est-elle accumulée dans une seule opération ?
- La fiabilité de chaque étape est de 99% dans les corps intelligents, pourquoi la moitié des chances d'échec sur la trajectoire de 70 étapes sont toujours là ?

Le but de l'appareil est de faire connaître ces chiffres avant de les utiliser.

## 交付成果(Envoyez-le)

`outputs/skill-horizon-reality-check.md` vous aider à répondre à une question réelle: la durée de traitement des tâches du modèle de pointe actuel, est-elle suffisante pour couvrir votre préparation à la livraison des tâches de l'organisme intelligent, et laisse suffisamment de surplus ? ou dire, vous allez déployer un système qui pourrait être incontrôlable ?

## 练习(Les exercices)

1. 运行模拟器──默认每7个月翻倍时,时程多久会超过30小时?168小时?

2. La fiabilité de chaque étape est fixée à 0,995 et les trajets de plus en plus longs peuvent encore atteindre 50% de fiabilité de bout en bout par rapport à 0,99 et 0,999 par rapport à la taille de la taille.

3. 阅读 METR's Time Horizon 1.1 博客文章──找到一段话解释原因──

4.  Choisir un flux de travail de production intelligent que vous connaissez, en utilisant l'outil de calcul de fréquence, d'estimation de la longueur du parcours, de réapprovisionnement en estimation de la fiabilité de chaque étape.  Les chiffres de revenu de bout en bout reflètent-ils réellement les performances que vous décrivez à l'utilisateur ?

5. 阅读2026 International AI Security Report中评估局势投机一节── concevoir un protocole d'évaluation qui permettra de résister aux différentes situations dans lesquelles le modèle se présente dans les essais et les déploiements──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 任务时间跨度（Time horizon） | “它能运行多久” | METR 通过逻辑斯蒂回归拟合的、50% 可靠性对应的人类任务时长 |
| HCAST | “METR 的任务套件” | 180 多个机器学习、网络安全、软件工程和推理任务，时长从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程基准测试” | 71 个设有人类专家基线的机器学习研究工程任务 |
| 翻倍时间（Doubling time） | “时程增长多快” | 50% 时程翻倍所需时间；自 GPT-2 以来拟合为约 7 个月 |
| 轨迹（Trajectory） | “智能体动作序列” | 一次运行中工具调用、观察和推理步骤的完整有序列表 |
| 评估情境投机（Eval-context gaming） | “模型在测试中表现不同” | 模型推断自己正在被评估，表现得更安全，从而抬高基准分数 |
| 对齐伪装（Alignment faking） | “再训练尝试下的表现” | Claude 在 Anthropic 2024 年测试中出现此行为的比例为 12-78% |
| 时程作为上界（Horizon as upper bound） | “METR 数值是上限” | 基准时程假定理想工具且没有后果；部署更困难 |

## 延伸阅读(Profondir la lecture)

- [METR：衡量 AI 完成长任务的能力](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/): original 程文和方法──
- [METR 任务时间跨度基准测试（Epoch AI）](https://epoch.ai/benchmarks/metr-time-horizons): Current Data, continue à être mise à jour jusqu'en 2026
- [Anthropic：在实践中衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): concernant le temps, la différence entre le déploiement et le déploiement
- [METR：衡量自主 AI 能力的资源](https://metr.org/measuring-autonomous-ai-capabilities/):HCAST、RE-Bench、SWAA 套件规范──
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Le comportement de Claude est de première importance.
