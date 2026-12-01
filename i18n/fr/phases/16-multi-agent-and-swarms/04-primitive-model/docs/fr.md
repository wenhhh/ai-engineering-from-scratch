# 多智能体原语模型 (Le modèle primitif multi-agent)

> 只有四种原语(Primitive):智能体(Agent) 交接(Handoff) 共有状态(Shared state) 和编排者(Orchestrator) ⋅ elles sont张成四维设计空间,2026年推出主要多智能体框架(AutoGen、LangGraph、CrewAI、OpenAI Agents SDK、Microsoft Agent Framework) sont parmi eux.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problem)

Chaque six mois, un nouveau cadre multi-intelligents est publié: AutoGen 2023, CrewAI 2024, LangGraph 2024 et OpenAI Swarm 2025, Google ADK 2025, Microsoft Agent Framework RC en février 2026. Chaque communiqué de presse se déclare être un véritable abstrait.

个个学习会让你疲于奔命――API 看起来不同,文档对智能体的定义不一致――一个框架把共享内存叫做黑板 (黑板) ,另一个叫做消息池 (消息池) ,第三个叫做州图──你开始怀疑这个领域只是在反复折──

Il n'est pas ainsi. Sous le signe de la publicité, les quatre langues originales sont stables.

## 概念(Concept)

### Les quatre primitifs)

1. **智能体（Agent）**: système提示词加工具列表──无状态; chaque opération commence par le système提示词和当前消息历史开始──
2. **交接（Handoff）**Le contrôle est transféré d'un organe intelligent à un autre par un mécanisme structuré, c'est-à-dire le retour à l'utilisation ou à la mise en place d'un nouvel organe intelligent.
3. **共享状态（Shared state）**:: à disposition de plusieurs intelligents readership (à écrire parfois) de la structure de données, comme la pile de messages, le tableau noir, le stockage de valeurs clés, la mémoire de volume, etc.
4. **编排者（Orchestrator）**Le groupe de l'architecture est composé de:

C'est tout le design space. Chaque cadre est utilisé pour choisir la valeur de chaque élément.

### Comment chaque cadre 2026 le cartographiera)

| 框架 | 智能体 | 交接 | 共享状态 | 编排者 |
|-----------|-------|---------|--------------|--------------|
| OpenAI Swarm / Agents SDK | `Agent(instructions, tools)` | 工具返回 Agent | 调用者负责 | LLM 的下一次交接调用 |
| AutoGen v0.4 / AG2 | `ConversableAgent` | GroupChat 中的发言者选择器 | 消息池 | 选择函数（LLM 或轮询） |
| CrewAI | `Agent(role, goal, backstory)` | `Process.Sequential / Hierarchical` | 串联 Task 输出 | 管理者 LLM 或静态顺序 |
| LangGraph | 节点函数 | 图边 + 条件 | `StateGraph` 归约器（Reducer） | 图本身，确定性 |
| Microsoft Agent Framework | 智能体 + 编排模式 | 依模式而定 | 线程 / 上下文 | 依模式而定 |
| Google ADK | 智能体 + A2A 卡片 | A2A 任务 | A2A 交付物 | 宿主决定 |

La différence de surface est grande, mais la surface inférieure est la même avec quatre dimensions.

### Pourquoi ça compte ?

Après le début de la période, le framework comparé devient simplement simple:

- Le code de la loi est-il encore en cours de rédaction ?
- 共享状态包含完整历史(GroupChat), ou encore投影视图(StateGraph 归约器)?
- 智能体能修改彼此提示词(CrewAI 管理者), ou seulement pouvoir communiquer(Swarm)?

Ces trois problèmes peuvent être résolus dans un cadre de sélection de problèmes, 80% du jugement. Vous ne cherchez plus le meilleur cadre multi-intelligents, mais commencez à vous intéresser à la conception de l'axe de coordonnées.

### 无状态的洞见 (Le discernement de l' apatrid)

À l'exception du mode de partage, chaque langue originale est sans état.**系统中唯一有状态的事物就是共享状态。**Toutes les failles à prendre en compte sont ici: mémories intoxications, 15ème cours)

藏藏共享状态的框架(Swarm) 把问题推向调调用者──将其集中的框架(Langgraph 检查点、AutoGen 消息池) 让状态可检查,但把协调成本转移到共享状态实现──

### 单个原语的剖析(Anathomie d'une seule primitive)

#### 智能体(Agent)

```
Agent = (system_prompt, tools, model, optional_name)
```

没有记忆,没有状态――系统提示词和工具两者智能体相同的可以互换――看似属于每个智能体的状态,实际上都在共享状态或交互协议中――

#### - Je suis en train de faire une demande.

```
Handoff = (from_agent, to_agent, reason, payload)
```

3 types de réalisation:

- **函数返回（Function return）**Il s'agit d'un modèle OpenAI Swarm, un modèle de roulement de l'intelligence.
- **图边（Graph edge）**:LangGraph──边是声明式的,LLM 产出一个值,条件根据此选择下一节点──
- **发言者选择（Speaker selection）**Le groupe AutoGen Chat。 sélection fonction(有时本身就是LLM 调用)

#### 共享状态(État partagé)

```
SharedState = { messages: [], artifacts: {}, context: {} }
```

Au moins, elle contient une liste de messages, généralement comprenant des éléments structurés (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Structured Delivery Objects) (en anglais: Langgraph: Langiogramme) et une mémoire externe (en anglais: MCP: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium: Langium Langium: Langium Langium: Langium Langium Langium Langium Langium Langium Langium Langium Langium Langium Langium Langium Langium Langium L

Il y a deux types de champs:**完整消息池（Full pool）**, chaque intelligent voit toutes les nouvelles;**投影（Projected）**Les projets peuvent être élargis, mais nécessitent un modèle de conception préalable.

#### 编排者(Orchestrateur)

```
Orchestrator = ({state, last_speaker}) -> next_agent
```

4 formes:

- **静态（Static）**:图在构建时固定(Langgraph 确定性模式、CrewAI Sequential)
- **LLM 选择（LLM-selected）**Le groupe de travail de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de l'équipe de formation de l'équipe de l'équipe de l'équipe de formation de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de la formation de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de la formation de l'équipe de la formation de la formation de l'équipe de la formation de la formation de la formation de l'équipe de la formation de la ligne de la ligne de l'équipe de la ligne de la ligne de l'équipe de la ligne de la ligne
- **交接驱动（Handoff-driven）**Il est également le premier à avoir fait une décision.
- **队列驱动（Queue-driven）**Les travailleurs sont exclus de la liste de travail, sans aucun autre intervenant apparent.

### 框架间的变化(Quels changements entre les cadres)

Après la détermination du langage initial, les décisions de conception restantes sont:

- **记忆策略（Memory strategy）**: état temporaire ou encore de contrôle de longue durée
- **安全边界（Safety boundary）**Qui peut le faire ?
- **成本核算（Cost accounting）**: chaque organe intelligent's词元预算。
- **可观测性（Observability）**: suivi, maintenir l'état afin de le rétablir.

Tout cela peut être réalisé sur le langage original, il n'y a pas de nouveau langage original.

```figure
a5-primitive-radar
```

## 动手实现(Cachez-le)

`code/main.py`Il existe environ 150 langues originales Python. Il n'y a pas de véritable LLM. Chaque organe intelligent est une stratégie de scripting.

文件导出:

- `Agent`: contenant le nom, le système de suggestions, les outils, les stratégies et les données de la fonction.
- `Handoff`: retourner à la fonction du nouveau intelligent.
- `SharedState`Je suis sûr que tu es là.
- `Orchestrator`: trois variantes, à savoir:`StaticOrchestrator`- Je suis là.`HandoffOrchestrator`- Je suis là.`LLMSelectorOrchestrator`Je suis désolé.

演示用三种编排者运行同一条三智能体流水线(研究 → 写作 → 评审),最后印印消息池──可以看,输出差异仅取决于*谁选择下一位*; chaque fois que le système de gestion est utilisé, le système de gestion est identique à celui de la distribution.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: trois fois le rédacteur en chef, chaque mode une fois, chacun imprimant une nouvelle série de messages.

## 实际应用(Utilisez-le)

`outputs/skill-primitive-mapper.md`Il est nécessaire de lire les compétences de la cartographie en quatre langues et de revenir à la cartographie en quatre langues.

## 交付成果(Envoyez-le)

采用新框架之前,写出它的原语映射──若写不出来,要么文档不完整,要么框架正在发明第五种原语(很少见,先检查是否只是未见的共享状态变体)──

Pour les nouveaux membres de la communauté, il est nécessaire de mettre en place un programme de mise à niveau de l'API.

## 练习(Les exercices)

1. Utiliser différentes stratégies intelligentes `code/main.py`Trois fois, observez comment les organisateurs choisissent de modifier les fonctionnalités de l'organisation.
2. 实现第四种编排者:智能体轮询共享状态领取工作的队列驱动模式――
3. Pour la première fois, je vais faire une vidéo.https://docs.langchain.com/oss/python/langgraph/workflows-agents）重写为四原语形式。哪些LangGraph 抽象一一对应, quels sont les emballages faciles ?
4. 阅读 OpenAI Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents）。指出Swarm 让哪种原语最易用,哪种又推给调用者──
5. Dans le tableau, on trouve un cadre de partage totalement caché. Il est clair que les êtres intelligents ont besoin de coordination entre eux.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “带工具的 LLM” | `(system_prompt, tools, model)` 三元组，无状态。 |
| 交接（Handoff） | “控制权转移” | 指明下一智能体和可选有效载荷的结构化调用。三种实现：函数返回、图边、发言者选择。 |
| 共享状态（Shared state） | “记忆”/“上下文” | 多智能体系统唯一有状态的部分，即消息池或黑板。 |
| 编排者（Orchestrator） | “协调者” | 决定谁接着运行的一方：静态图、LLM 选择器、交接驱动或队列驱动。 |
| 原语（Primitive） | “抽象” | 每个框架参数化的四个维度之一，不是框架特性。 |
| 消息池（Message pool） | “共享聊天历史” | 保存完整历史的共享状态，易理解但扩展性差。 |
| 投影状态（Projected state） | “限定范围的视图” | 共享状态中面向特定角色的视图。可扩展，需要模式设计。 |
| 发言者选择（Speaker selection） | “谁接着说” | 由函数（通常为 LLM）从群组中选出下一智能体的编排模式。 |

## 延伸阅读(Profondir la lecture)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents — Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): Exposé le plus clair sur la mise en relation
- [AutoGen 稳定版文档（AutoGen stable docs）](https://microsoft.github.io/autogen/stable/):GroupChat + 发言人选择是 LLM 选择式编排的参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): Le tableau de bord et l'état de partage du routeur basé sur le routeur
- [CrewAI 简介（CrewAI introduction）](https://docs.crewai.com/en/introduction): rôle, objectif, contexte, histoire, processus
- [AG2，社区延续的 AutoGen（community AutoGen continuation）](https://github.com/ag2ai/ag2)Microsoft va transférer la version 0.4 dans la gamme de générations AutoGen v0.2 qui est toujours active après la maintenance
