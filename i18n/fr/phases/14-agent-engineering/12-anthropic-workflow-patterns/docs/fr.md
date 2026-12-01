# Les modèles de flux de travail de l'Anthropic: Simple Over Complex)

> Schluntz et Zhang ont distingué le flux de travail du système de gestion des ressources humaines (API) en termes de fonctionnement des ressources humaines (API) et de fonctionnement des ressources humaines (API).

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il est également possible de faire des recherches sur les différents types de systèmes de travail.
- Expliquer les différences entre les systèmes intelligents et les flux de travail, ainsi que leurs coûts de construction respectifs.
- Identifier les conditions de travail et les situations de travail.
- Utiliser le LLM écrit, en réalisant les cinq modes de la norme.

## 问题(Le problème)

Certains problèmes nécessitent une seule modification de fonction, l'équipe choisit un cadre multi-intelligents. Le prix est réel: le cadre augmente les niveaux, couvre les suggestions, cache le flux de contrôle, introduit une complexité précoce.

## 概念(Le concept)

### 工作流与智能体(Conditions de travail par rapport aux agents)

- **工作流（Workflow）。**通过预定义代码路径编排 LLM与工具──工程师掌握图──
- **智能体（Agent）。**LLM 动态指挥自己的工具,自行决定步骤――模型掌握图――

Les deux sont adaptés à des situations différentes. Le flux de travail est plus facile à trouver, mais il est plus difficile de le deviner.

### 增强型 LLM (Le LLM augmenté)

La base de 五种模式是: un LLM 接入三项能力,搜索(检索)、工具(行动)、记忆(持久化)。 n'importe quelle API 调用都可以使用它们──

### Les cinq modèles)

1. **提示词链（Prompt chaining）。**调用1的输出是调用2的输入. 调用2的输入. 调用2的输入. 调用2的输出是调用2的输入. 调用2的输入. 调用2的输出是调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入. 调用2的输入.

2. **路由（Routing）。**Le programme de formation professionnelle est un outil de formation professionnelle qui peut être utilisé dans des situations de traitement différent, comme le soutien, le remboursement, les défauts, les ventes.

3. **并行化（Parallelization）。**Il s'agit d'un projet de loi qui vise à améliorer la qualité de la vie des personnes et à améliorer la qualité de leur vie.

4. **编排器-执行器（Orchestrator-workers）。**L'équipe de rédaction de la série de programmes de recherche et de développement de l'équipe de rédaction de l'équipe de rédaction de la série de programmes de recherche et de rédaction de l'équipe de rédaction de l'équipe de rédaction de rédaction de l'équipe de rédaction de rédaction de l'équipe de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de ré

5. **评估器-优化器（Evaluator-optimizer）。**Une LLM  propose une réponse, une autre LLM  évaluer elle.

### 工作流何时优于智能体(Là où les flux de travail battent les agents)

- **可预测任务（Predictable tasks）。**Si on peut faire une liste de étapes, on devrait faire une liste.
- **成本受限任务（Cost-bound tasks）。**Le nombre de pas du flux de travail est limité, le nombre de pas du flux de travail est limité.
- **合规受限任务（Compliance-bound tasks）。**Le personnel de l'audit souhaite lire directement le tableau, plutôt que le déduire de son trajet.

### 智能体何时优于工作流(Là où les agents battent les flux de travail)

- **开放式研究（Open-ended research）。**La prochaine étape dépend du contenu de la prochaine étape.
- **长度可变任务（Variable-length tasks）。**Le travail peut durer de quelques minutes à quelques heures, le nombre de pas inconnus.
- **新领域（Novel domains）。**Il n'est pas clair si le travail est correct, d'abord exploré, ensuite consolidé.

### 配套的上下文工程(Le compagnon de l'ingénierie du contexte)

Façade vers l'IA 智能体的有效上下文工程(En génie contextuel efficace pour les agents de l'IA,Anthropic,2025) va être une forme de discipline adjacente:200k 窗口 est budget, pas un récipient.

```figure
workflow-chain
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation `ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`:顺序执行。
- `route(input, classifier, handlers)`:分类 + 分派。
- `parallel_vote(prompt, n, aggregator)`:运行 N 次并聚聚¬¬¬¬
- `orchestrator_workers(task, workers)`:编排器选择执行器。
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`Le cycle jusqu'à la traversée.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Chaque modèle imprime ses propres traces. Chaque modèle contient environ 10 à 15 lignes de code, tandis que le coût du cadre est de plusieurs milliers de lignes.

## 实际应用(Utilisez-le)

- La plupart des tâches utilisent directement l'API.
- 只有模式确实需要持久状态(LangGraph) 、参与者模型并发(AutoGen v0.4)
- Hope Reuse Claude Code's executive framework (Harness) sans se reconstruire lui-même, choisir Claude Agent SDK

## 交付成果(Envoyez-le)

`outputs/skill-workflow-picker.md`Selon la description des tâches, choisir un modèle adapté, contenir des décisions, ainsi que des méthodes de réconstruction de l'organisme intelligent en cas de manque de flux de travail.

## 练习(Les exercices)

1.  réaliser avec confiance value de cheminement 低于值 -> 升级给人工── 值应设在哪里?
2. Pour`parallel_vote`Comment se regroupe une partie du vote ?
3. Il va`evaluator_optimizer`改为多臂老虎机: Réservation de 2 sorties, éviter que les bons résultats de la dernière période soient couverts par les mauvais résultats de la dernière période.
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5. Choisissez une fonction de votre production, dessinez un plan de travail et des étapes de calcul.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(Profondir la lecture)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): 5 modes de travail
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)Le programme de formation est le plus important.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Il y a un état de fait où il vaut la peine de payer le coût.
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): mode de rédaction des produits
