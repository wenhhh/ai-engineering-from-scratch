# 编排模式:监督者、群体与层级式(Pétons d'orchestration: superviseur, épaule, hiérarchique)

> Dans le cadre de l'année 2026, quatre modes de rédaction sont récurrents: surveillant et travailleur, groupe / point à point, niveau de travail, débat. Les recommandations de l'anthropique sont:

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 25（多智能体辩论）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- L'équipe de rédaction a présenté quatre modèles de rédaction et leurs conditions d'application.
- 描述 2026 年 LangChain 的建议:基于工具调用监督,与监督者库的比较──
- Expliquer les principes de l'anthropie et comment elle est liée à la sélection.
-  basé sur le même scénario LLM, en utilisant la bibliothèque standard pour réaliser quatre modes

## 问题(Le problème)

Les équipes ne disposent pas encore de besoins précis, elles doivent d'abord adopter de nombreux modèles intelligents.

## 概念(Le concept)

### 监督者与工作者 (travailleur-surveillant)

- Le centre de la route LLM va assigner des tâches à des spécialistes intelligents.
- Il décide de revenir à son propre cycle, de se connecter à un spécialiste ou de terminer.
- 专家之间不直接交流,所有路由都经过监督者──

Pour le cadre: Longgraph `create_supervisor`、Anthropic 编排器与工作者、CrewAI 层级流程(Prozès hiérarchique)

**2026 年 LangChain 建议：**通过直接工具调用实现监督, plutôt que d'utiliser `create_supervisor` Ce qui donne un contrôle plus précis sur le sous-projet, c'est à vous de décider ce que chaque spécialiste va voir.

### 群体 / 点对点(Groupe / paire à paire)

- 智能体 通过共享工具 接口 直接交接──
- Il n'y a pas de routeur central.
- Je suis plus jeune que le surveillant.
- Il est plus difficile d'analyser, car il n'y a pas de point de contrôle unique.

Pour le cadre de gestion: Longgraph 群体拓,OpenAI Agents SDK 交接(当所有智能体都可交给其他所有智能体时)

### 层级式 (hiérarchique)

- 监督者管理子监督者,子监督者管理工作者。
- Dans LangGraph, réalisé pour un ensemble de diagrammes, dans CrewAI, réalisé pour un ensemble de diagrammes.
- Il peut être étendu à un grand nombre de corps intelligents, le prix étant de transport et de complexité.

需要它的条件: 单个监督者的上下文预算不能容纳所有专家的描述──

### 辩论 (débat)

- Il a été créé par le gouvernement de la République de Suède pour la première fois en 2011.
- 严格说更接近验证而不是编排, mais le cadre entre les réunions le classera en tant que top选择.

### Les équipes autonomes et les flux déterministes)

L'Equipage d'Afrique du Sud va officiellement distinguer deux modes de déploiement:

- **Flow**L'événement déterminé est un facteur d'automatisation.
- **Crew**: basé sur le rôle de l'autonomie de la collaboration

Il est indépendant des quatre modes ci-dessus, mais peut être reflété dans le champ: flux habituellement utilisé par un surveillant ou un élève; équipage habituellement utilisé par un surveillant de l'équipement de gestion de la gestion de la gestion de projet.

### Les conseils de l'anthropique

Le succès dans le domaine de la maîtrise de la loi ne consiste pas à construire les systèmes les plus complexes, mais à construire des systèmes adaptés à leurs besoins.

决策顺序:

1. 单个智能体 + 工作流模式 (第12 课), de là à là.
2. 监督者与工作者: il y a 24 postes spécialisés
3. 群体: la clarté du processus est plus importante que la retardation.
4. 层级式: seulement lorsque le budget est insuffisant sur les surveillants.
5. Débat: le taux de précision est plus important que le coût.

### 模式的失效点(Là où ce modèle va mal)

- **拓扑优先思维（Topology-first thinking）。**⇒ Il n'est pas encore clair quelles sont les questions à résoudre par le multi-intelligents, mais on peut dire d'abord que nous avons besoin de plusieurs multi-intelligents ──
- **群体中的往返交接（Bouncing handoffs in swarm）。**A -> B -> A -> B。应使用跳数计计器。
- **虚假层级（Fake hierarchy）。**Il n'y a que deux véritables équipes, mais parce que les entreprises sont à trois niveaux.

```figure
orchestration-pattern
```

## 动手实现(Cachez-le)

`code/main.py`L'utilisation de la bibliothèque standard permet de réaliser les quatre modes suivants:

- `Supervisor`Le système de transport est un système de transport.
- `Swarm`: par le biais de la communication directe réalisation de point à point de coopération.
- `Hierarchical`Le directeur de l'établissement
- `Debate`Il est également possible de faire une demande de règlement.

Chaque mode de traitement des mêmes trois objectifs: remboursement, défauts, vente, structure de suivi,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:逐模式追踪与操作数──监督者最清晰,群体最短,层级式最深,辩论最昂贵──

## 实际应用(Utilisez-le)

- **LangGraph**Pour les surveillants et les élèves
- **OpenAI Agents SDK**: sera lié comme outil, en utilisant la structure des surveillants.
- **CrewAI Flow**: pour le processus de détermination de la production
- **自定义实现（Custom）**: pour le débat ou pour le contrôle précis.

## 交付成果(Envoyez-le)

`outputs/skill-orchestration-picker.md`选择一种拓并实现它──

## 练习(Les exercices)

1. 移除路由器,将监督者与工作者转换为群体──
2. Il peut capturer A->B->A 往返?
3. Pour les 12 domaines spécialisés, la construction de systèmes à deux niveaux ne fonctionne pas.
4. Dans la production, les travaux sont chargés de analyser quatre modes: quels sont les indicateurs de retard, de coût, de précision et de réglage qui sont les plus efficaces ?
5. 阅读Anthropic构建有效智能体(Construire des agents efficaces)  Le processus de production sera-t-il cartographié en quatre modes?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者与工作者（Supervisor-worker） | “路由器 + 专家” | 中央 LLM 分派给专家；专家互不交流 |
| 群体（Swarm） | “点对点” | 通过共享工具直接交接，没有中央路由器 |
| 层级式（Hierarchical） | “监督者的监督者” | 为大量智能体构建嵌套子图 |
| 辩论（Debate） | “提议者 + 批评” | 并行提议者、交叉批评（第 25 课） |
| 基于工具调用的监督（Tool-call-based supervision） | “不用库的监督者” | 通过直接工具调用实现监督者，控制上下文 |
| Crew | “自主团队” | CrewAI 基于角色的协作模式 |
| Flow | “确定性工作流” | CrewAI 事件驱动的生产模式 |

## 延伸阅读(Profondir la lecture)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): 5 modes, intelligence et flux de travail
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)Les élèves sont invités à participer à la réunion.
- [CrewAI 文档](https://docs.crewai.com/en/introduction)- Le débit
- [Du 等，心智社会（Society of Minds，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325): mode de débat
