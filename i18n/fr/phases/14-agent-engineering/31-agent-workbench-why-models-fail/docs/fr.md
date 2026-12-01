# 智能体工作台工程:有能力的模型为什么仍然失败(Ingénierie de bureau d'agent: Pourquoi les modèles capables échouent toujours)

>  Un modèle de capacité forte est insuffisant. Un modèle intelligent peut être utilisé pour fournir des instructions, des conditions, des tâches, des tâches, des tâches.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 区分模型能力与执行可靠性:
- 列出决定智能体能否交付的七项工作台支能力 (Périphériques de bureau)
- Dans les tâches de petit entrepôt, les instructions sont utilisées pour les opérations de travail.
- Le rapport de mode de production d'échec, qui traitera chaque défaut de capacité de soutien vers les symptômes qui en sont la cause.

## 问题(Le problème)

Vous allez mettre un modèle avant-gardiste dans un vrai entrepôt, exigeant une augmentation de l'entrée de l'école. Il ouvre quatre fichiers, écrivit un code qui semble raisonnable, déclare le succès et cesse.

Le modèle ne comprend pas Python, mais il ne comprend pas ce travail. Il ne sait pas ce qu'il faut accomplir. Il permet d'écrire dans quelles épreuves il a autorité, ainsi que comment il doit continuer.

Ce n'est pas une défaillance du modèle, mais une défaillance du travail.

## 概念(Le concept)

工作台是模型执行任务时处的操作环境, possède sept compétences:

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型── tu peux changer un modèle et conserver ces capacités, mais tu ne peux pas changer de manière volontaire ta capacité et conserver sa fiabilité──

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

Le cycle entier passe par le système de fichiers, sans dépendre de l'histoire.

### 工作台与提示词工程(Bureau de travail contre génie rapide)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作── la plupart sont appelés提示词工程问题智能体失败,实际是工作台失败──

### 工作台与框架(Place de travail par rapport au cadre)

Les deux sont nécessaires à la mise en œuvre de la stratégie de développement de l'entreprise.

### Du fondement de la conception, plutôt que du fabricant (en raison de la nature primitive, pas de la taxonomie du fournisseur)

À propos de l'élaboration de cadres de travail (Arnese Engineering)   文章很多──Addy Osmani、OpenAI、Anthropic、LangChain、MongoDB、HumanLayer、Augment Code、Thoughtworks、walkinglabs 精选列表, ainsi que les médiums et les nouvelles Hacker 文章, sont en cours de discussion. Elles ont un regard sur les limites, la portée et les mots de chaque cadre d'exécution.

暂时取消智能体标签──智能体运行是跨时间、进程和机器的计算──· Pour le rendre fiable, il faut des composants fondamentaux dont tout système de production a besoin──

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

现在将七项工作台支能力(Place de travail) Métrages à ces éléments de base.

- **指令**: stratégies et fonctions DATA── règles sont des fonctions de contrôle──路由器(`AGENTS.md`) est liée à la stratégie de lancement de la mise en œuvre.
- **状态**Le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de données est de 0,5% et le nombre de données de base de base est de 0,5% et le nombre de données de base de base est de 0,5% et le nombre de données de base de base est de 0,5% et le nombre de données de base est de 0,5% et le nombre de données de base est de 0,5% et de 0,5% respectivement.
- **范围**: chaque tâche autorise la stratégie.
- **反馈**: écrit dans le journal de la convocation de la ligne de travail. Chaque fois que la convocation est effectuée, elle est un enregistrement de longue durée.
- **验证**Une fonction. Pour ce qui est de l'entrée, elle est déterminante.
- **审查**: travailleurs indépendants, ont le droit de lire et de lire seulement les produits des constructeurs, ont le droit de rédiger seulement les rapports d'examen,
- **交接**: réunion fini du capteur émis record de durée, Next meeting start of the capteur

Le cycle de l'intelligence est lui-même un employeur: consommation de messages utilisateurs, résultats d'outils, chronologies, etc.

### 将流行模式译回基本构件(Des motifs en circulation, traduits en primitifs)

Chaque modèle de cadre d'exécution populaire peut être résumé dans ces huit éléments fondamentaux.

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

Chaque élément est un élément fondamental du système distribué de la communauté intelligente, qui a déjà été reconnu, et qui lui a été donné un nouveau nom.

### 证据究竟说明什么 (Ce que disent les reçus en fait)

 Le cadre d'exécution est essentiel au modèle La thématique de la société a aujourd'hui un soutien numérique.

- Terminal Bench 2.0:同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(LangChain,智能体执行框架剖析,Anatomie of an Agent Harness)
- Vercel: supprimer 80% des outils intelligents, taux de réussite de 80% à 100%
- Harvey: il n'y a que le cadre d'exécution qui est optimisé, le taux de réussite est multiplié par deux.
- 88% des entreprises de projets d'IA 智能体未能进入生产──失败集中运行时,而非推理(preprints.org,语言智能体执行框架工程,Harness Engineering for Language Agents,2026 年 3 月) ⋅
- Le rapport de recherche de base sur les trois cadres de sources ouvertes de l'année 2025 a pour objectif de réaliser des tâches à environ 50%; les résultats de l'étude WebAgent ont été obtenus en termes de longueur de page, passant de 40 à 50% à 10% en dessous, principalement en raison de cycles et de pertes d'objectifs illimités.

La conclusion est que l'économie de l'heure actuelle assume un rôle clé autour du modèle, et non à l'intérieur du modèle; les éléments fondamentaux de ces rôles sont ceux dont le système de production a toujours besoin.

### 厂商文章止步于何处(Là où les éditions des fournisseurs s'arrêtent à court terme)

Cette partie n'est pas obligatoire.

- LangChain intelligent corps cadre d'exécution anatomie(Anatomie d'un agent Harness) Résolue le cadre de mise en œuvre central:提示词、工具、子、沙箱、编排、记忆、技能、子智能体, ainsi que le cycle
- Addy Osmani 智能体执行框架工程 (Agent Harness Engineering) donne le`Agent = Model + Harness`Et le modèle de la roue, mais ne décrit pas le cadre d'exécution de quoi il est constitué.
- L'Anthropic 和 OpenAI ont discuté de ces capacités de financement le plus en profondeur, mais sont restées dans leur propre fonctionnement.
- agent_harness 书籍将执行框架视为配置对象(Jaymin West智能体工程,Agentic Engineering,第6章), l'une des phrases les plus puissantes est que le cadre d'exécution est la principale frontière de sécurité du système de l'intelligence.
- Les informations de hackers sont de retour en arrière. Le cadre d'exécution de l'appareil intelligent devrait être situé à l'extérieur de la boîte à sable.

无需反对任何文章,也能看到缺点: elles sont en train d'écrire une description de l'expérience utilisateur d'un système déjà existant, nous sommes en train de construire un système.`AGENTS.md`Il y a aussi des équipes manquantes.

Ainsi, dans d'autres endroits, on entend parler de  cadre d'exécution  quand on doit le traduire en composants fondamentaux.  Proposition et règle sont des stratégies et des fonctions, 脚手架 est en cours de fonctionnement, 护 est une autorisation et une validation, 子 est un déclencheur, 記憶 est une session de duration, Ralph Loop est un réintégration, 子智能体 est un employé, 沙箱 est un calcul de surface. 词汇会变, 工程不会工作. 台 est orienté vers l'expérience utilisateur du corps intelligent; 经受下轮厂商概念重塑的执行框架, 则是正确连接的函数, 工作者, 触发器, 运行时间, 队列, 持续和策略.

```figure
wb-seven-surfaces
```

## 动手实现(Cachez-le)

`code/main.py`Pour le même type de dépôt, les tâches sont effectuées deux fois: d'abord avec des instructions, puis avec sept capacités de support.

仓库任务刻意保持小规模:为单文件快API 式处理器添加输入试,并写一个通过测试──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`, ainsi que les résultats de la mise en œuvre de l'unité de travail.

Le sujet est un micro-type de règles, l'accent est mis sur la capacité de paiement et non sur le modèle. Dans le reste du cours, vous allez reconstruire chaque capacité de paiement en un produit réel et réutilisable.

## 实际应用(Utilisez-le)

Il y a en réalité trois endroits où il y a des travailleurs, même si personne ne les appelle ainsi:

- **Claude Code、Codex、Cursor。** `AGENTS.md`et `CLAUDE.md`Il est possible de faire des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandes, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements, des commandements.
- **LangGraph、OpenAI Agents SDK。**检查点和会话存储是状态支能力,交接就是交接支能力──
- **真实仓库的 CI。**测试、代码检查和类型检查是验证;PR 模板是交接;CODEOWNERS是审查──

Le travail est une conception qui définit ces capacités et les rend réutilisables, plutôt que de permettre à chaque équipe de les retrouver.

## 交付成果(Envoyez-le)

`outputs/skill-workbench-audit.md`Il est possible de transférer des compétences, de vérifier les capacités de l'entrepôt existant, de signaler la défaillance, la disponibilité ou l'état de santé.

## 练习(Les exercices)

1. 选择已运行智能体的仓库,为七支能力从0(缺失) 到2(健康)评分──
2. 扩展 `main.py`La seule chose qui est nécessaire pour le succès de la campagne est de faire des efforts pour obtenir un succès.
3. Pour augmenter la capacité de paiement de ses produits, explique pourquoi il ne peut pas être inclus dans les sept existants.
4. Un autre système de rédaction de fichiers, reprendre le script.
5. Le modèle de la mise en œuvre des 5 types de faillites de l'industrie est présenté en 7 types de capacités.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(Profondir la lecture)

Les données suivantes seront considérées comme des points de données, et non comme des pouvoirs. Chaque partie est une partie de système.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)- Le numéro de la liste:`Agent = Model + Harness`Avec des modèles de routine, les infrastructures sont moins
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)Les éléments suivants sont:
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/):Codex  Team sur la perception de la capacité de fonctionnement autour de la
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/): le cycle de l'intelligence se conclut autour de la fonction de la réaction.`while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)Capacité de paiement de longue période dans un temps de fonctionnement spécifique
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)Application de conception
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness):运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html): indication (→ précédents) et sensors (→ précédents)
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents): ne sont pas des problèmes de modèle, mais des problèmes de configuration
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)Le taux de dépistage est de 80% à 100%.
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents)Le débat est le premier.
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/):运行时问题重重于模型问题

书籍、论文和参考实现:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses)Les résultats de la recherche ont été publiés dans le cadre de la recherche sur les données de sécurité.
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756)Expression de l'éducation et de la pratique
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering): couvre le texte ci-dessous, évaluation, observation, sélection de listes de lecture
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering)Une autre liste de choix, couvrant les outils, évaluations, mémoires, PCM, droits
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness): intégré cadre d'exécution ouvert du corps intelligent

值得阅读分歧而非共识的 Hacker News 讨论:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675): 主张将授权作为独立平面

Le cours interne de l'éducation

- 第 14 阶段 · 23:OpenTelemetry GenAI 约定,传感器文献指向的可观测性层
- Section 14 阶段 · 26: 7 compétences de conception pour résoudre les défaillances
- 第 14 阶段 · 27: insérer des conseils sur les éléments de base de la stratégie de défense
- Section 14 阶段 · 29: production运行时(队列、事件、定时任务), qui est le point de départ de la formation dans la mise en œuvre
