# 基于角色的智能体团队:角色、任务、执行过程(Équipes d'agents basées sur le rôle  Roles, tâches, processus)

> Les équipes sont les principales parties de la stratégie de développement de l'IAC. Les équipes sont les principales parties de l'IAC.

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Décrire les quatre éléments fondamentaux de l'Equipage: l'Agent, la tâche, l'Equipage, le processus, ainsi que leurs propres responsabilités.
- 区分顺序式 (sequentielle) 分层式 (hierarchical) 和计划中的共识式 (consensus) 执行过程,为每种工作负载选择一种――
- 区分自主,basé sur les rôles, Crew et événement driven, détermination Flow, expliquer les suggestions de production dans le document
- - Je suis là.`@tool`装饰器和 `BaseTool`                                                                                                                                                                                                                                                              
- Déclarer les quatre types de mémoires de CrewAI, ainsi que leur utilisation.
- Utilisez Python pour réaliser un groupe de chercheurs, écrivains, éditeurs, générer des reportages.
- 识别 CrewAI's four types de défauts:提示词膨胀、管理者 LLM 额外成本、脆弱交接、将 Crew 直接用于生产──

## 问题(Le problème)

 La collaboration autonome semble être une bonne idée dans la présentation, mais par la suite le rapport client est manquant, vous avez besoin de références de détermination; les questions financières demandées par l'équipe de LLM 路由的团队每次运行花多少钱; les employés doivent savoir quelle équipe est en retard à 3 heures du matin 

La formation de l'équipe de la LLM ne peut répondre à ces questions clairement.

La division de l'Equipage d'Activité (CrewAI) reflète clairement ce poids: l'Equipage est utilisé pour l'exploration de la collaboration de rôles; le flux est utilisé pour le processus de production piloté par des événements, contrôlé par des codes et vérifiable.

## 概念(Le concept)

### Quatre éléments fondamentaux

L'interface de l'équipage de l'AI n'est pas grande.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`◊ Backstory) ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊     ◊ ◊    ◊ ◊     ◊                                                                                                                                                             
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`❖ Unité de travail réutilisable`expected_output`C'est une affaire.`context`列出输出见见传入的上游任务──`output_pydantic`强制结构化形态──
- **团队（Crew）。**容器, responsable `agents`Liste de`tasks`Liste de`process`, ainsi que le choix`memory`+ `verbose`+ `manager_llm`- Je suis là.
- **执行过程（Process）。**执行策略,包含 Sequentielle, Hiérarchique, Consensus, décision de fonctionnement,

智能体不能直接看到彼此──任务引用智能体, Crew 为任务排序, Processus décide par qui choisit la prochaine tâche──完整心智模型就是如此──

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。New version可能重命名或合并执行过程类型; dépendant de la forme spécifique, veuillez vérifier [CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes)Il y a une autre.

### 顺序式、分层式与共识式(Sequentielle contre Hiérarchique contre Consensus)

- **顺序式（Sequential）。**任务按声明顺序运行──任务 N 的输出可作为 `context`供任务 N+1 使用──成本最低、最可预测, s'applique à des situations de séquence fixe──
- **分层式（Hierarchical）。**管理者智能体通过额外 LLM 调用在专门智能体之间路由──CrewAI 根据你的 `manager_llm`Configuration ou configuration par défaut Créer un gestionnaire. Le gestionnaire choisit chaque tour de la prochaine tâche, et peut refuser ou rediriger.
- **共识式（Consensus）。**En cours de planification, l'API publique  n'a pas encore été mise en œuvre  documentation pour le futur sur la base du processus d'exécution du vote  conserver ce nom, ne pas dépendre actuellement 

En plus de la mise en œuvre de la méthode de gestion de l'entreprise, le coût des mots de la méthode de gestion de l'entreprise peut augmenter jusqu'à trois fois, mais seulement en fonction du temps nécessaire.

### 团队与流程(Équipes contre flux)

Il s'agit d'un cadre de référence qui sera mis en œuvre en priorité en 2026.

- **团队（Crew）。**L'autonomie du programme de formation professionnelle, le cadre de sélection de la formation en cours de fonctionnement, l'adaptation à la recherche, le projet de projet, ainsi que le cheminement lui-même font également partie de la réponse.
- **流程（Flow）。**L'événement que vous contrôlez est le moteur.`@start`- Je suis en train de faire une petite promenade.`@listen(topic)`标记另一步发发发这个主题时触发的步骤──每一步都是普通Python,内部可调用Crew──适合生产,可观察、可测试、确定性──

文档在 2026年的生产建议是: de Flow 开始――autonomie vaut son coût, alors que dans le Flow 步骤内部`Crew.kickoff()`调用接入 Crew──Flow 提供审计轨迹,Crew 提供探索能力──应组合,而不是二选一──

### 工具集成(Integration des outils)

给代理 提供工具有三种方式――选择适用最简单的方式――

1. **`@tool` 装饰器。**Pour les autres, les fonctions sont les plus adaptées à la fonction de l'aide à la formation.

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**基于类型工具,具有显式参数结构定义 (Schema),并支持异步执行和重试――当工具需要保存客户端、缓存等状态,或需要结构化参数时使用──

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**L'équipage fournit le premier adaptateur:`SerperDevTool`- Je suis là.`FileReadTool`- Je suis là.`DirectoryReadTool`- Je suis là.`CodeInterpreterTool`- Je suis là.`RagTool`- Je suis là.`WebsiteSearchTool`Une fois d'importation, une fois de connexion.

结构化输出使用Pydantic──在Task 上传入 `output_pydantic=MyModel` Création d'un projet de recherche et de développement de l'entreprise`expected_output`字符串使用──自由文本输出适合草稿, structuralisée输出才能供下游 Flow 消费──

### 记忆子(Les crochets de mémoire)

L'équipage peut utiliser quatre types de souvenirs en même temps.

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 récente version`Memory`Le système routière tout contenu, le système enveloppe ces quatre types de stockage. Le modèle de conception ci-dessous est toujours en place, mais la nouvelle version des interfaces open class peut être reçue en un seul.`Memory`Entrée; 当前 API[CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory)Il y a une autre.

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存储量数据库,默认Chroma,可替换──按与当前任务的相似性检查──
- **实体记忆（Entity）。**Chaque facteur physique, par exemple, utilise un ensemble d'entreprises, plutôt que des indices de similitude, à travers le transport et la conservation.
- **上下文记忆（Contextual）。**Dans le cadre de la mise en place de la mise en service, l'agent doit être capable de récupérer des souvenirs, et non de les précharger.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `memory=True`Ou selon le type de configuration activée. Le niveau de base utilise le fournisseur de mise en place que vous avez configuré, OpenAI par défaut, remplaçable par un cadre local.

### 基于角色的团队何时适用 (Quand les équipes basées sur le rôle s'adaptent)

- Trois à six êtres intelligents, ayant des rôles et des flux de travail de collaboration, tels que le projet, l'évaluation, la planification, le réchauffement de la tête.
- La MLL est une voie de valeur pour le jugement de l'étape suivante, en fonction de la hiérarchie.
- 团队更愿意阅读  Je suis là pour vous`role + goal + backstory`Il s'agit d'une situation qui ne se définit pas par un tableau.

### 何时不适用 (Quand ils ne le font pas)

- 严格排序的确定性 DAG──使用LangGraph(第 13 课)──图形态才是合适抽象,Le rôle de l'équipe d'expression augmente la résistance──
- 亚秒级延迟预算──hierarchical 增加往返, même séquentielle 也要序列化包含背景故事和先前输出的提示词──
- 单智能体循环──跳过框架,智能体循环(第 1 课)加工具注册表更短──

Le groupe est composé de deux groupes de musiciens, composant de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musiciens, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique, de musique,

### Selon la forme de la dépendance)

 indépendamment de LangChain, prend en charge Python 3.10 à 3.13, utilise `uv`△ nombre de symboles[crewAIInc/crewAI](https://github.com/crewAIInc/crewAI), Rapport rapide jusqu'en 2026-05──AWS Bedrock  intégré avec des documents; le rapport de base des fabricants, sur la charge de travail de questions et réponses, a une accélération évidente par rapport à LangGraph, mais les méthodes, y compris les ensembles de données, les matériels, les indicateurs d'évaluation, ne sont pas publiques, de sorte que les chiffres des fabricants de cadre ne peuvent servir que de référence de direction──

### C'est un modèle qui va mal.

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**Dans les cinq équipes de 5 intelligents, chaque intelligents a 2000 mots de contexte, sera utilisé pour la première fois avant de se décomposer sur le budget suivant.
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**En effet, les équipes de cinq tâches ont donc 10 fois au lieu de 5 fois, les tâches de gestion sont également accompagnées d'une liste complète de tâches et de résultats précédents.
- **脆弱交接（Brittle handoffs）。** tâche N  `expected_output`Il s'agit d'un détail, la mission N+1 sera considérée comme `context`J'ai essayé de résoudre trois chapitres, mais le LLM est devenu quatre, je viens juste de commencer à travailler.`output_pydantic`,使任务 N+1 读取带类型对象, plutôt que自由文本──
- **将 Crew 直接用于生产（Crew-as-prod）。**Liberté de forme Crew  sans flux  emballage on livraison production, output change grand 、 impossible de retourner, personnel de valeur ne peut pas comparer les différences entre le succès et le succès de la conduite.

```figure
ae-crew-vs-flow
```

## 动手实现(Cachez-le)

`code/main.py` réaliser deux versions ordinaires de Python, ainsi que trois équipes intelligentes.

结构如下:

- L'équipe de l'équipage`Agent`- Je suis là.`Task`Les données
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为 `context`串联传递──
- `HierarchicalCrew.kickoff(topic)`添加管理员 代理, chaque tour de sélection Next一个专门智能体, jusqu'à ce que done时停止──
- `Flow`包含 `@start`- Je suis là.`@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 CrewAI 的 `@tool`形态:
- `Memory`包含 `short_term`- Je suis là.`long_term`- Je suis là.`entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串──无网络,确定性运行──

具体演示:研究者、写作者、编辑组成团队,生成关于2026年智能体工程的简报──研究者拉取模拟来源,写作者起草,编辑精简──同一团队通过流动 运行,展示确定性形态──

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过 `context`串联输出;分层团队由管理者选择研究员、写作者、编辑,最后done;流程以明显主题 `researched`- Je suis là.`drafted`- Je suis là.`edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

Le personnel peut être modifié, le gestionnaire peut être réorganisé; le flux est fixe.

## 实际应用(Utilisez-le)

- **CrewAI Flow**Même le flux n'est qu'un pas, la régularisation.`Crew.kickoff()`Il fournit encore des limites auditives.
- **CrewAI Crew（Sequential）**Il est utilisé pour des travaux de collaboration dans un ordre précis, en particulier dans les cycles de première et d'examen.
- **CrewAI Crew（Hierarchical）**Il est utilisé pour les sorties dépendantes de la route et il existe quatre ou plusieurs cas d'organismes intelligents spécialisés.
- **LangGraph**(第 13 课) Pour une rééducation continue, une réorganisation stricte,
- **AutoGen v0.4**(§ 14 课) Pour le modèle participant并发和故障隔离──
- **OpenAI Agents SDK**(Leçon 16) Pour les produits qui ont besoin de communication et de mécanismes de protection à l'intention de l'OpenAI.
- **Claude Agent SDK**(sixième 17e classe) Pour les produits de stockage de l'intelligence et de la conversation.

## 交付成果(Envoyez-le)

`outputs/skill-crew-or-flow.md`Pour choisir le Crew ou le Flow, il faut construire le minimum de réalisations.

## Les pièges

- **将背景故事视为装饰（Backstory as flavor）。**Il affecte le produit. Chaque test intelligent a trois variables, la différence existe réellement.
- **跳过 `expected_output`。**Si chaque tâche n'a pas de contrat précis, les membres du personnel ne peuvent recevoir que le contenu de la formation.
- **记忆始终开启（Memory always-on）。**Les mémoires de longue durée sont écrites par jour, la base de données de volume augmente, le bruit de recherche augmente.
- **管理者提示词偏移（Manager prompt drift）。**Le terme de l'administrateur de la hiérarchie est "invisible" et "invisible".
- **Crew 中的工具副作用（Tool side effects in Crews）。**Le nombre de membres de l'équipage qui utilisent des outils peut dépasser l'espérance.

## 练习(Les exercices)

1. Le flux de données est plus prévisible et la lecture des parties enregistrées est en revanche réduite.
2. Pour que le groupe ajoute des souvenirs physiques, que les faits clients soient maintenus.
3. 实现 Hierarchical 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑――追踪重试――
4. Pour le modèle de la page de recherche`BaseTool`  `@tool`装饰器版本比较轨迹形态──
5. Pour éditer les tâches`output_pydantic=Brief`, parmi lesquels `Brief`包含 `title`- Je suis là.`summary`- Je suis là.`sections` Faire en sorte que la tâche de l'auteur de l'écriture soit produite une fois en format erroné JSON, dans le trajet de l'essai de la CrewAI.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实 `crewai`Quelles garanties ont été éliminées ?
7. Pour réellement utiliser le système d'exploitation de l'agent ou de la langue de l'agent, quelle est la version standard de la version standard ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(Profondir la lecture)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction)Le concept et la production proposées
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows)Les événements`@start`- Je suis là.`@listen`Il y a une autre.
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)- Le numéro de la liste:`@tool`- Je suis là.`BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory)Le récit de la première partie de la série est:
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Il y a aussi des gens qui ont des problèmes de santé.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Le programme est en cours de rédaction.
