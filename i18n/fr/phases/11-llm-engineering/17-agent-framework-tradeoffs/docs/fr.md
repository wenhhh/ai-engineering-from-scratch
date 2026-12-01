# 智能体框架权衡:图、角色与参与者编排(Tradeoffs du cadre d'agents  Graphique, rôle et orchestration des acteurs)

> Chaque cadre présente la même présentation: étude de la génération de l'intelligence, y compris le même problème: mode d'état et coordonnées de couches de conflit entre elles.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 16（LangGraph）
**Time:** 约 45 分钟

## 问题(Le problème)

Vous avez besoin de plusieurs fois de la tâche de MLL. Il peut être un assistant à plusieurs étapes de recherche: planification, recherche, résumé, citation; il peut aussi être un code d'examen: résoudre les différences, évaluer, modifier, vérifier; il peut aussi être un assistant à plusieurs étapes de la préparation de vols, de la rédaction de courriels et de la soumission de billets.

Trois jours plus tard, vous découvrez que l'abstraction du cadre présente des fuites (Leaky Abstraction)  L'équipe d'IAI fournit un rôle, mais  les chercheurs  ont besoin de mettre en place un plan structurel pour le donner à l'auteur  lorsque cet abstraction vous empêche  AutoGen  l'abstraction d'IAI entre les discussions, mais n'a pas un état, donc votre point de contrôle passe simplement par un journal de dialogue en séquence  Longgraph  fournit un état, vous demande de savoir ce que l'IAI fait avant de nommer chaque transfert  Il n'y a pas de nom d'abstraction d'IAI unique, mais lorsque vous essayez de faire émerger  Fanout  L'abstraction est difficile à adapter 

La solution n'est pas de choisir le meilleur cadre, mais de faire correspondre l'abstraction centrale du cadre à la structure du problème.

## 概念(Le concept)

![智能体框架矩阵：核心抽象与问题结构](../assets/framework-matrix.svg)

Les quatre cadres prévoient l'édition de 2026 et leur abstraction centrale n'est pas la même.

| 框架 | 核心抽象 | 最适合 | 最不适合 |
|-----------|------------------|----------|-----------|
| **LangGraph** | `StateGraph`：类型化状态、节点、条件边、检查点保存器（Checkpointer）。 | 具有显式状态和人类在环（Human-in-the-loop）中断的工作流；需要时间旅行（Time-travel）调试的生产智能体。 | 拓扑未知、松散且由角色驱动的头脑风暴。 |
| **CrewAI** | `Crew`：角色（目标、背景故事）、任务、流程（顺序或层级）。 | 具有简短线性或层级计划的角色扮演、人格驱动工作流。 | 超出团队轮次历史的状态需求；复杂分支。 |
| **AutoGen** | 成对的 `ConversableAgent`：两个或更多智能体轮流发言，直到满足退出条件。 | 思考从聊天中涌现的多智能体*对话*，例如教师与学生、提案者与批评者、执行者与审查者。 | 已知有向无环图（DAG）的确定性工作流；任何需要跨重启持久状态的场景。 |
| **Agno** | `Agent`：单个 LLM + 工具 + 记忆，可组合成团队。 | 快速构建单智能体和轻量团队；多模态能力强，且内置存储驱动。 | 具有自定义归约器（Reducer）、深层显式分支的图。 |

### 抽象的实际含义(Ce que signifie réellement "abstraction")

Le concept central du cadre est que vous décrivez l'architecture en peignant sur une planche blanche.

- **LangGraph**→ Vous dessinez un diagramme. Le point est un pas, le bord est un transfert. Chaque position est un objet de type.
- **CrewAI**→ Vous dessinez l'organisation de l'architecture. Chaque rôle a une description, par le gestionnaire délégué des tâches.
- **AutoGen**→ Tu dessines un passage Slack 私信── deux intelligents se font passer des messages, ils ont besoin d'un présentateur lorsqu'ils rejoignent un troisième── son modèle mental est le chat―
- **Agno**→ Vous dessinez un cadre suspendu à l'outil. Vous allez placer plusieurs cadres et les mettre en équipe. Son modèle mental est un corps intelligent à usage courant.

### 状态问题 (la question de l'État)

La plupart des cadres de choix sont inefficaces dans l'environnement de production, tout se produit dans la gestion de l'état.

- **LangGraph。**类型化状态`TypedDict`Ou modèle piidantique) 、逐字段归约器, ainsi que l'unité de contrôle des points de conservation (SQLite、Postgres、Redis) ⋅ capacité de récupération、中断和时间旅行自然具备──*
- **CrewAI。** état par`context`字段以字符串形式 entre les tâches, ou par`output_pydantic`结构化传递──没有开箱即便使用的每团队持久存储; si le groupe doit se rétablir après le redémarrage, vous devez le faire vous-même.
- **AutoGen。**status est chat historique et définition utilisateur `context`                                                                                                                                                                                                                                                              
- **Agno。**- Je suis là.`storage=`Pour les données de base, le système de données est utilisé pour les données de base.`Agent`, dialogue conversation et user memory se perpétuent automatiquement. C'est un stockage de conversations, et non un enregistrement de points de vue complet.

### 分支问题 (la question de la branche)

Chaque corps intelligent avec une certaine complexité est divisé.

- **LangGraph**Vous avez besoin de savoir comment le calcul de la structure de Python est effectué.
- **CrewAI**Le modèle de niveau est déterminé par le gestionnaire, le modèle de ordre est déterminé par vous pendant la construction.
- **AutoGen**Le nombre de personnes qui ont été interrogées par le porte-parole est de 22 à 25 ans.`GroupChatManager`选择下一位发言人; vous pouvez écrire à la main `speaker_selection_method`Mais il est bien décidé par le LLM.
- **Agno**Le groupe a un coordonnateur, un routeur, un co-auteur, et le développeur est responsable de la mise en œuvre de ces modèles.

### 可观测性问题 (la question de l'observabilité)

- **LangGraph**Le système de suivi est également disponible dans les différents pays de la région.
- **CrewAI**Depuis la fin de l'année 2025, OpenTelemetry est une capacité de premier ordre, et s'intègre avec Langfuse, Phoenix, Opik, AgentOps.
- **AutoGen**Par le passé`autogen-core`集成 OpenTelemetry;AgentOps 和 Opik 提供连接器── 追踪粒度是每条智能体消息,而不是每节点──
- **Agno**:内置 `monitoring=True`标记和 OpenTelemetry 导出器; 与Langfuse 紧密集成提供会话追踪──

### 成本与延迟(Cost et latence)

Les quatre cadres augmentent les coûts de production, y compris la logique du cadre, les expériences et la séquestration. Les coûts de production vont de bas à haut.`GroupChatManager`C'est aussi ça. Langgraph, c'est à toi de l'écrire.`llm.invoke`Les dépenses locales de consommation de l'Agno sont inférieures à celles des autres États membres.

Lorsque le coût de fonctionnement est important, la priorité est d'utiliser un routage explicite, par exemple LangGraph et AutoGen.`speaker_selection_method`Il est préférable de choisir le chemin de la loi.

### 互操作性(Interopérabilité)

- **LangGraph** **LangChain**Les outils, les examinateurs et les LLM, fournissent un MCP adaptateur, seront utilisés comme un MCP serveur.
- **CrewAI** 工具继承 `BaseTool`Les outils de langage sont adaptés à l'accès.`allow_delegation=True`实现团队间委派 (Délégation)
- **AutoGen**- Je suis là.`FunctionTool`Package de Python à utiliser; il existe un MCP 适配器──其智能体间交互模式与AG2 生态紧密合──
- **Agno**- Je suis là.`@tool`装饰器或BaseTool 子类;MCP 适配器; outils partagés entre les êtres intelligents et les équipes

## 技能(La compétence)

> Tu peux expliquer pourquoi un cadre s'adapte à un problème intellectuel.

构建前检查清单:

1. **画出结构。**C'est un type de type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, un type de travail, etc.
2. **决定谁选择分支。**开发者决定 → LangGraph;经理智能体决定 → CrewAI 层级模式;聊天中涌现 → AutoGen;工具调用决定 → Agno。
3. **检查状态需求。**Est-ce que le temps de travail est nécessaire pour effectuer un travail de rétablissement?
4. **检查成本预算。**LLM 选择路由会在每轮消耗额外词元──如果智能体每天运行数千次,优先使用显式路由──
5. **计入框架开销。**Chaque cadre est une dépendance supplémentaire. Si la tâche est de ne faire que deux LLM et un outil, écrivez 30 pages en Python pur.

Avant de pouvoir dessiner des diagrammes, des structures organisationnelles, des discussions ou des cadres intelligents, ne vous précipitez pas à utiliser un cadre. Ne choisissez pas un cadre qui vous oblige à résister à son modèle d'état, afin de réaliser les besoins réels.

## 决策矩阵 (La matrice de décision)

| 问题结构 | 首选框架 | 原因 |
|---------------|---------------------|-----|
| 具有类型化状态、人工审批且长时间运行的工作流 DAG | LangGraph | 一等状态、检查点保存器、中断和时间旅行。 |
| 角色分工明确的研究或写作流水线 | CrewAI 顺序模式，或 LangGraph 子图 | CrewAI 中按任务分配角色很容易表达；分支复杂后用 LangGraph 扩展。 |
| 提案者与批评者，或教师与学生对话 | AutoGen | 双智能体聊天是其原生结构。 |
| 具有工具、会话和记忆的单智能体 | Agno | 配置最精简，内置存储和记忆。 |
| 带归约器的数千路并行扇出 | LangGraph + `Send` | 四者中唯一提供一等并行分派 API 的框架。 |
| 快速原型，不想绑定框架 | 纯 Python + 供应商 SDK | 不使用框架就是最快的框架。 |

```figure
l5-framework-fit
```

## 练习(Les exercices)

1. **简单。**针对同一任务研究人类学总部,撰写一个200 词简报并引用来源,分别使用LangGraph (规划,搜索,写作,引用四节点) 和CrewAI (研究员,作者,编辑三个角色) 实现.
2. **中等。**Utilisation de l'AutoGen.`GroupChat`加入) 和 Agno(具有 `search_tools`- Je suis là.`write_tools`Etant donné que les données de l'équipe de gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la
3. **困难。**构建决策树脚本 `pick_framework.py`,接收简短问题描述,JSON 为 `{has_typed_state, has_roles, has_dialogue, has_parallel_fanout, needs_resume}`, retourner à la recommandation et à la raison de la phrase.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编排（Orchestration） | “智能体如何协调” | 决定下一个运行哪个节点、角色或智能体的层。 |
| 持久状态（Durable state） | “重启后恢复” | 在进程终止后仍保留的状态，附着于检查点或会话存储。 |
| LLM 选择路由（LLM-selected routing） | “让模型决定” | 规划器 LLM 每轮选择下一步；灵活，但每次决策都消耗词元。 |
| 显式路由（Explicit routing） | “开发者决定” | Python 函数或静态边选择下一步；成本低且可审计。 |
| 团队（Crew） | “CrewAI 团队” | 将角色、任务和流程（顺序或层级）绑定成单个可运行对象。 |
| 群聊（GroupChat） | “AutoGen 的多智能体聊天” | 具有发言者选择器、由 N 个智能体参与的受管理对话。 |
| 团队（Team，Agno） | “多智能体 Agno” | 在一组智能体上采用路由、协调或协作模式。 |
| 状态图（StateGraph） | “LangGraph 的图” | 类型化状态、节点、条件边和检查点保存器的抽象。 |

## 延伸阅读(Profondir la lecture)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)Le système de contrôle de l'information est un système de contrôle de l'information.
- [CrewAI 文档（documentation）](https://docs.crewai.com/)Les équipes sont les équipes, les flux, les flux, les agents, les tâches et les processus.
- [AutoGen 文档（documentation）](https://microsoft.github.io/autogen/):ConversationAgent, Groupe Chat, équipe et outils
- [Agno 文档（documentation）](https://docs.agno.com/):Agent,équipe, flux de travail, stockage et mémoire
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): ne dépend pas du cadre de la base de modèles, y compris les instructions, les chaînes, les routes, les synonymes, les éditeurs et les travailleurs, les évaluateurs et les optimisateurs.
- [Yao 等，《ReAct：协同推理与行动》（ReAct: Synergizing Reasoning and Acting，ICLR 2023）](https://arxiv.org/abs/2210.03629): chaque cadre de cycle de l'emballage
- [Wu 等，《AutoGen：通过多智能体对话实现下一代 LLM 应用》（AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation，2023）](https://arxiv.org/abs/2308.08155)Le projet de conception de l'AutoGen
- [Park 等，《生成式智能体：人类行为的交互式模拟》（Generative Agents: Interactive Simulacra of Human Behavior，UIST 2023）](https://arxiv.org/abs/2304.03442)Le rôle de l'équipe est de la personnalité de l'équipe.
- 阶段 11 · 16 Langgraph): cette classe est utilisée pour comparer les cadres de base.
- 阶段 11 · 19(Réflexion): Peut naturellement être projeté sur LangGraph, mais plus difficile à réaliser sur le modèle de CrewAI―
- 阶段 11 · 22(生产可观测性,Production observability): peu importe le cadre choisi, comment pour lui ajouter l'observation
