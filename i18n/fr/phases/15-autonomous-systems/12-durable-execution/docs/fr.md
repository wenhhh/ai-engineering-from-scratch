# 长时间后台智能体:持久执行(Agent de fond à long terme: Exécution durable)

> Le temps de production dans l'environnement est un temps de vie.`while True`循环持续运行──每次 LLM 调用都被封装为支持检查点、重试和重放活动(Activité)──Temporal of OpenAI Agents SDK 集集成于 2026 年 3 月正式全面可用(General availability,GA)──Claude Code Routines(Anthropic)`thread_id`Pour la plupart des entreprises, les résultats sont plus faciles à obtenir, mais les résultats doivent être réévalués de manière définie lors de la récupération.

**Type:** Learn
**Languages:** Python（标准库，最小持久执行状态机）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~60 分钟

## 问题(Le problème)

设想智能体运行四小时,调用三个工具,两次询问用户,发出四十次 LLM 调用,运行到一半,主机重启,会怎么样?

- 朴素 `while True`循环: TOTAL LOSS, FROM THE BACK TOOTH.
- 持久执行(Durable execution): depuis le dernier point de contrôle de récupération── déjà accompli activité non réécrite, et depuis le持久日志重放结果── déjà accompli LLM 调用不重复计费──

C'est le modèle que le moteur du flux de travail a livré pendant dix ans.

Le METR  observe un phénomène de dégradation de 35 minutes, le taux de réussite avec le temps de tâche à travers la quasi-seconde relation descendent. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes. Le METR  observe un phénomène de dégradation de 35 minutes.

## 概念(Le concept)

### 活动、工作流与重放(Activités, flux de travail et répétition)

- **工作流（Workflow）**La définition de l'ordre d'exécution de l'activité, la définition de la séquence d'exécution de l'activité, la définition des conditions d'attente et de l'attente.
- **活动（Activity）**: non déterminé, peut-être échoué unité de travail, comme LLM 调用、工具调用、文件写入、HTTP 请求──记录每个活动输入及完成后的输出──
- **事件日志（Event log）**Le système de gestion des données est un système de gestion de données qui permet de contrôler les données et les données.
- **重放（Replay）**: récupérer le temps de travail; réinitialiser le processus; réinitialiser le processus;

Ceci est similaire à React faisant face à la refonte DOM virtuelle, ou Git from submitting rebuild works tree shape the same ∙∙ la détermination de l'éditeur rend le coût de la répartition durable faible ∙

### LLM 调用为何适配(Pourquoi les appels LLM correspondent au modèle)

LLM 调用 présente les caractéristiques suivantes:
- 结果不确定(温度 > 0; même si la température est 0, différents résultats de la version du modèle peuvent également changer)。
- 成本高( déjà il y a des frais, aussi il y a des retards)
- Peut-être que vous avez perdu votre temps.
- Peut avoir des effets secondaires (en utilisant les outils de traitement)

C'est la caractéristique de l'activité. Chaque LLM doit être utilisé pour l'activité, afin d'obtenir des indices de réévitation des essais, de points de contrôle et de trajet de réémission.

### É`thread_id`Pour les points de contrôle de la clé (en ligne)

LangGraph, Microsoft Agent Framework, Cloudflare Durable Objects, Cloud Code Routines sont similaires à la même API:`thread_id`Ou égal prix identifier définir les séances, chaque état de transfert de la durée à la fin de l'expérience,

后端选择 est très important:

- **PostgreSQL**: support persévérance et enquête, reconduction des données restent conservées; est la sélection par défaut de LangGraph.
- **SQLite**: uniquement pour le développement local, le transfert vers d'autres hôtes perd les données de l'hôte original lorsqu'elles sont perdues.
- **Redis**: Rapidité, mais non affectée AOF/ Rapidité est temporaire.
- **Cloudflare Durable Objects**: transparent distribué, à une seule définition de la clé, existant de quelques heures à quelques semaines.

### 人工输入作为一等状态 (Input humain comme état de première classe)

La proposition est ensuite présentée à la Commission. La proposition est ensuite présentée à la Commission.

### La dégradation de 35 minutes)

METR observe que chaque classe de cerveau intelligent qui reçoit des mesures sur une durée de fonctionnement supérieure à ~35 minutes, la fiabilité diminue. Le temps de tâche double, le taux d'échec est environ quadruple. La durée de fonctionnement ne peut pas résoudre ce problème, mais il suffit de permettre au cerveau intelligent de fonctionner jusqu'à sa fiabilité insuffisante pour le temps de fonctionnement. La pratique la plus sûre est de: mettre en place un point de contrôle sur la base de l'exécution de durée de vie, de demander une confirmation artificielle lors de la réinitialisation de l'exécution.

### 何时持久执行不是正确答案 ((Lorsque l'exécution durable est la mauvaise réponse)

- 短短几分钟无人工输入运行,开销 > 收益──
- 严格只读的信息检索──
- L'exigence de validité est de réaliser des tâches à la fin dans une seule fenêtre de texte ci-dessous, par exemple, certaines tâches de calcul ‧ génération unique ‧.

```figure
memory-consolidation
```

## 实际应用(Utilisez-le)

`code/main.py`Utilisation de Python 标准库 pour réaliser le moteur d'exécution minimum de durée, support:

- `@activity`装饰器,将输入输出记录到 JSON 事件日志──
- 串联活动工作流函数──
- `run_or_replay(workflow, event_log)`函数,重放已完成活动而不重执行──

驱动程序模拟三活动工作流,中途崩,展示(a) simple tentative de ré-exécution de l'ensemble de l'activité, avec(b) ré-exécution de la seule opération de l'activité manquante

## 交付成果(Envoyez-le)

`outputs/skill-durable-execution-review.md`审查拟议长时间 L'état de l'entrée en vigueur de la mise en œuvre de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'état de l'ét

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ observer le nombre de fois d'exécution des activités de réessayer et de réessayer, différences.

2. Le moteur de jouets sera modifié pour une utilisation précise.`thread_id`◊ 模拟共享引擎的两个发发会话,确认事件日志不冲突──

3. 选引擎中的一个活动,引入不确定性,例如在工作流决策中读取实际时钟时间──展示重放分歧,解释真机如何处理(副注,`Workflow.now()`L'approvisionnement en ressources

4. 阅读 LangChain 文章, listing each state of operation and its coverage of failure mode, répertorie chaque état de pérennité de la production de profondeur de l'intelligence derrière le fonctionnement du corps.

5. Pour 6 heures de programmation autonome des tâches de conception de point de contrôle stratégies: Où sont les points de contrôle? Comment se déroule-t-il?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 工作流（Workflow） | “智能体脚本” | 确定性编排代码，可从事件日志重放 |
| 活动（Activity） | “一个步骤” | 非确定单元（LLM/工具调用），前后记录日志 |
| 事件日志（Event log） | “后端存储” | 每次状态转移的持久记录 |
| 重放（Replay） | “恢复” | 重跑工作流，已完成活动返回日志结果而不重执行 |
| 检查点（Checkpoint） | “存档点” | 以 thread_id 为键的持久状态，恢复取最新 |
| thread_id | “会话键” | 界定持久状态范围的标识符 |
| 35 分钟退化（35-minute degradation） | “可靠性衰减” | METR：成功率随时程近似二次下降 |
| 非确定性（Non-determinism） | “重放漂移” | 实际时钟、随机数、LLM 输出，必须注册为副作用 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop)Le budget, la réforme et la réforme des ressources humaines
- [Microsoft：Agent Framework 人在回路与检查点](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop):RequestInfoEvent 形态。
- [LangChain：生产深度智能体背后的运行时](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents): spécifique à la mise en œuvre
- [OpenAI Agents SDK + Temporal 集成（Trigger.dev 公告）](https://trigger.dev):LLM 调用活动形态。
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Je suis désolé.
