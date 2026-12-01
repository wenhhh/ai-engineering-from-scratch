# Réflexion: langue forte

> Il faut des milliers de tentatives et de GPU pour corriger un mode de défaillance. Réflexion. Shinn et d'autres, NeurIPS 2023) réaliser cette tâche en langage naturel: après chaque tentative échouée, le corps intelligent écrit et réfléchit, entre dans la mémoire épisodique.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 02（ReWOO）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il est également possible de trouver des solutions à la question de la réflexion, en particulier en ce qui concerne les actions de l'acteur.
- Utilisation de la base de normes pour réaliser avec deux évaluateurs, un réflexe et un reprise de la réflexion.
- Pour une tâche déterminée, choisir des critères (échelle) ∞ démarrage (début) ∞ hérétique (évaluation) ∞ auto-évaluation (auto-évaluation) ∞ source (en anglais) ∞
- Expliquer pourquoi les linguistes renforcés sont capables de détecter les erreurs de RL basées sur des échelles qui nécessitent des milliers d'essais pour les corriger.

## 问题(Le problème)

智能体执行任务失败了―― selon la méthode standard RL, vous allez refaire des milliers d'essais―calculation de la échelle―actualisation du poids―, ce qui est à la fois coûteux et lent, tandis que la plupart des producteurs de smartphones n'ont pas de budget pour effectuer des entraînements en cas de défaillance.

Réflexion ((Shinn 等人, arXiv:2303.11366) a changé une question: si le corps intelligent ne pense qu'à lui-même pourquoi il a échoué, il va refaire cette pensée en propositions, il va faire quoi ?

Le résultat est: sur ALFWorld, il dépasse ReAct et d'autres lignes de base non modifiées; sur HotpotQA, il est meilleur que ReAct; sur la génération de code HumanEval/MBPP, il a atteint le meilleur niveau de l'époque.

## 概念(Le concept)

### Les trois composants)

```
行动者（Actor）：生成轨迹（ReAct 风格循环）
评估者（Evaluator）：为轨迹评分，可采用二元判定、启发式或自我评估
自我反思者（Self-Reflector）：用自然语言撰写针对失败的反思
```

Récupérer une structure de données:

```
情景记忆（Episodic Memory）：此前反思的列表，放在下一次试验的提示词开头
```

Si le nombre d'expériences est faible, le réflexeur se génère, par exemple: 我选错了工具, parce que je mets le problème à l'erreur dans la question X, alors que la question réelle est Y── réflexion dans la mémoire de l'état.

### 三类评估器(Trois types d'évaluateurs)

1. **标量（Scalar）**L'ALFM a réussi ou a échoué, l'HumanEval a réussi à réussir ou à échouer.
2. **启发式（Heuristic）**Le système de gestion de la route est un système de gestion de la route qui est en train de fonctionner.
3. **自我评估（Self-evaluated）**Il est nécessaire de faire preuve de la même capacité et de la même capacité.

La pratique standard de 2026 est l'utilisation mixte: avec des signaux de marque sur les marques, sans évaluation de soi, à nouveau avec des règles de démarrage comme ligne de sécurité.

### Pourquoi ça se généralise)

La réflexion est un nouveau algorithme, non comme on dit, mais comme on dit, c'est un modèle nommé.

- Letta 的休眠时计算 (第08 课): Independen智能体反思过去的对话,并写入记忆块 (Block de mémoire)
- Claude Code `CLAUDE.md`/ 保存记忆模式:将反思记录为经验,前置到未来会话──
- Pro-flux de travail `/learn-rule`命令:将纠正意见记录为显式规则──
- Pour les résultats de l'analyse, il faut un temps pour passer à un point de révision.

Elles viennent toutes du même savoir: la capacité d'expression des langues naturelles suffit à supporter ce que j'ai appris de l'échec, et elles seront transmises à la suite.

### 何时有效,何时无效(Quand ça marche et quand ça ne marche pas)

La réflexion est valable dans les conditions suivantes:

- Il y a des signes de défaillance évidents, tels que le test échoué, l'erreur d'outil ou l'erreur de réponse.
- 任务类别可复现, c'est-à-dire qu'on peut encore poser le même type de questions.
- Réfléchissez à l'opportunité d'améliorer le parcours, soit le budget de l'action est suffisant.

Réflexion dans les cas suivants n'a pas aidé:

- Le premier est un succès.
- 失败 provenant de l'extérieur, tels que la rupture du réseau 工具损坏;反思 网络断断对未来运行没有帮助
- Le réflexe devient la superstition, c'est-à-dire la création et la conservation d'histoires pour une opération instable qui se produit parfois.

La rattrapage de la mémoire est une évolution de la mémoire: une réflexion continue accumulée, dont certaines sont passées ou erronées; avec l'augmentation de la zone de réaction, la réaction est aussi plus lente.

```figure
react-trace
```

## 动手实现(Cachez-le)

`code/main.py`Réflexion: générer une liste contenant 3 éléments, et le total égal à la valeur cible. Les acteurs sortent une liste de candidats, évaluent le résultat de l'examen, et écrivent une ligne de description de la situation.

组件 comme suit:

- `Actor`: voir réflexion après-midi amélioration de la stratégie de scripting
- `Evaluator.binary()`: juger si l'objectif est atteint, retourné par le biais ou échoué.
- `SelfReflector`Il y a aussi une série de tests de dépistage.
- `EpisodicMemory`:带 TTL 语义的有界列表──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示三次试点――试点1 失败并保存反思;试点2 看到反思后有所改进,但仍失败;试点3 成功──与不使用反思的基线运行比较,后者始终停留在试点1的答案──

## 实际应用(Utilisez-le)

LangGraph va réfléchir comme un modèle de point de fourniture.`/memory`命令和 pro-workflow `/learn-rule`Le système de réflexion de l'agent ouverte (SDK) ne fournit pas directement de réflexion; vous pouvez utiliser un mécanisme de protection auto-défini ((Guardrail) pour refuser le trajet en fonction du nombre de particules, réutiliser la mémoire de la rétention de la réflexion à travers le fonctionnement.`Session`- Je le construis.

## 交付成果(Envoyez-le)

`outputs/skill-reflexion-buffer.md`创建并维护情景缓冲区,支持反思记录、TTL 和去重 (Deduplication) ⋅ En cas de défaillance ou de classation de tâches, il peut produire des réflexions vraiment utiles à la prochaine expérience, plutôt que de penser à un point de plus petit niveau 🏼

## 练习(Les exercices)

1. Le second évaluateur sera transformé en évaluateur de la distance de retour de l'indicateur de volume, pour mesurer la distance de l'objectif.
2. Le TTL de l'expérience sera mis en place pour 10 fois. Après cela, l'expérience de l'expérience sera-t-elle utile ou nuisible ?
3. 实现启发式评估器: si la même action se répète, alors la tentative est marquée comme un logement. Comment interagit-elle avec le réflexeur-soi ?
4. Utilisation sans regard à l'opinion des opposants à l'actionnement Réflexion, au moins besoin comment faire réflexion, pour forcer l'opinion des opposants à la réflexion ?
5. 阅读反思论文 第4节关于AlfWorld的内容──从概念上复现成功率提高130%的结果: Comparé à ReAct ordinaire, quelle est la différence clé ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Reflexion | “自我纠错” | Shinn 等人于 2023 年提出，包含行动者、评估器、自我反思器与情景记忆 |
| 语言强化（Verbal reinforcement） | “无梯度学习” | 将自然语言反思前置到下一次试验的提示词 |
| 情景记忆（Episodic memory） | “按任务保存的反思” | 针对某一任务类别，保存先前反思的有界缓冲区 |
| 标量评估器（Scalar evaluator） | “二元成功信号” | 来自真实参照的通过、失败信号或数值分数 |
| 启发式评估器（Heuristic evaluator） | “基于模式的检测器” | 预定义故障特征，如循环卡住、步数过多 |
| 自我评估器（Self-evaluator） | “LLM 为自己的轨迹当裁判” | 没有真实参照时的弱信号后备方案，应结合以工具为依据的验证 |
| 记忆腐化（Memory rot） | “过时反思” | 情景缓冲区被过时条目填满，通过压缩或 TTL 修复 |
| 休眠时反思（Sleep-time reflection） | “异步自我反思” | 在关键执行路径之外运行自我反思器，使主智能体保持快速响应 |

## 延伸阅读(Profondir la lecture)

- [Shinn 等人，Reflexion：采用语言强化学习的语言智能体（Language Agents with Verbal Reinforcement Learning，arXiv:2303.11366）](https://arxiv.org/abs/2303.11366)Le thème de la rédaction de l'article
- [Letta，休眠时计算（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)Le réflexe de la production dans l'environnement
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):将情景缓冲区作为上下文的一部分管理──
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Le modèle de réflexion
