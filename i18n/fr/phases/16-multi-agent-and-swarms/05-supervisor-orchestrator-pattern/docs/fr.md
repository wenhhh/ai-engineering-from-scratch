# 监督者 / 编排者-工作者模式(Superviseur / Musée de l'orchestre-travailleur)

> Un groupe de leader intelligent responsable de la planification et du mandat, des spécialistes du travail effectuent des états-majors dans le contexte de la recherche en ligne. C'est le modèle qui se cache derrière la recherche en anthropologie.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problem)

Le seul intelligent a ensuite lu cinq articles dont le texte occupe la moitié de la page ci-dessous, puis a repris une théorie complète.

监督者模式解决这个点:领队智能体规划搜索,把每个子问题委派给工作者,最后综合结果――每个工作者获得自己的200k词元窗口为一个狭窄的问题――领队从不看原始论文,只看工作者摘要――

Le rapport de recherche sur la production anthropologique 系统, en évaluation interne de l'étude, a augmenté de 90,2% par rapport à un seul Opus 4 ⋅ le même article note que, dans la plupart des cas, le nombre de mots utilisés* ne peut expliquer que 80% de la différence de navigation ⋅ le nouveau système de chaque organe intelligent est le principal mécanisme ⋅

## 概念(Concept)

### 模式(Le modèle)

```
                 ┌──────────────┐
                 │   主智能体   │  规划、分解、
                 │  (Opus 4)    │  综合
                 └──┬────┬───┬──┘
                    │    │   │
            ┌───────┘    │   └───────┐
            ▼            ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ 工作者1 │  │ 工作者2 │  │ 工作者3 │
      │(Sonnet) │  │(Sonnet) │  │(Sonnet) │
      └─────────┘  └─────────┘  └─────────┘
         全新         全新         全新
         上下文       上下文       上下文
```

领队从不读原材料――直到领队综合时,工作者也看不到彼此工作――每条箭头都是携带有限范围的交付物品的交交交接――

### Pourquoi il gagne ?

Trois mécanismes:

1. **每个子智能体拥有全新上下文（Fresh context）。**Les travailleurs ne portent pas 40 000 mots de la consommation de l'équipe de planification, mais obtiennent 200 000 fenêtres pour un problème.
2. **通过提示词专门化。**Le terme de la formation est  décomposition et intégration, non  recherche ── pour chaque employeur  recherche de la variation X.
3. **并行性（Parallelism）。**工作者并发运行──壁钟时间(mural time) 大致为 `max(worker_times) + plan + synthesis`, et non `sum(worker_times)`Il y a une autre.

### 工程经验(les cours d'ingénierie,Anthropic 2025)

Anthropic 文章 a énuméré plusieurs expériences de production encore en vigueur jusqu'en 2026:

- **按查询复杂度调整投入（Scale effort）。**简单查询:一个智能体,3-10次工具调用──复杂查询:10 个以上智能体──必须由领队估计而不是调用者──
- **先广后窄。**Pour chaque problème, il faut creuser plus de travailleurs.
- **彩虹部署（Rainbow deployments）。**智能体长时间运行且有状态,传统蓝绿部署不适用──Anthropic 使用彩虹部署: vieille version acheve progressivement le travail de stockage, tout en introduisant progressivement une nouvelle version──
- **词元使用量占主导。**Les coûts de fonctionnement ne sont pas suffisants pour une seule opération.

### 图原生的转向 (La tournée du graphe)

LangGraph à l'origine fourni `langgraph-supervisor`库及 fonction de soutien supérieure `create_supervisor`◊2025年, LangChain 改为推直接通过工具调用实现监督者模式,因为工具调用能更好地控制*监督者看什么*,即上下文工程(Context engineering) ◊库仍然可用,但文档现在推工具调用形式──

### 故障模式 (Les modes d'échec)

- **领队为计划产生幻觉。**Si les problèmes de formation ne sont pas résolus, les travailleurs effectuent des recherches précises sur les objectifs erronés.
- **工作者过度探索。**                                                                                                                                                                                                                                                              
- **综合冲突（Synthesis conflicts）。**两个工作者回归矛盾事实──领队必须重新询问(增加一轮),或明确指出分歧──静默选择一方是最糟糕的失败:用户根本不知道曾有分歧──

### 何时不适合监督者 (Quand le superviseur est dans l'erreur)

- **串行任务。**Si le deuxième pas nécessite vraiment le premier pas de sortie, il ne sera pas rentable.
- **简单查询。**单智能体处理更快、更便宜──创建工作者前,让领队先检查投入规模──
- **严格确定性。**监督者采用 LLM 选择式委派派──审计/重放比适应性更重要时,静态图更合适──

```figure
supervisor-hierarchy
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation `threading`实现管理三个并行工作者的监督者──领队把查询拆成子问题,工作者分别并发处理,再由领队综合──不使用真实LLM,工作者以脚本模拟获取资料并生成摘要──

关键结构:

- `Lead.plan(query)`La question sera décomposée en trois questions.
- `Worker.run(sub_q)`返回模拟摘要(生产中可替换为任意工具使用智能体)
- `Lead.run(query)`En ligne, les travailleurs initiés, attendant la fin du processus, le résultat réintégré.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果──您可以看到墙钟时间收益:三个时间耗时0.3秒工作者完成在0.35秒内,而不是0.9秒──

## 实际应用(Utilisez-le)

`outputs/skill-supervisor-designer.md`Recevoir des requêtes des utilisateurs, générer des modèles de surveillance: Leader Team System提示词、工作者角色、子问题分解规则、综合模板──construire un nouveau type de système intelligent 之前使用它──

## 交付成果(Envoyez-le)

Liste des contrôles effectués par le Ministère de la Santé:

- **模型搭配（Model pairing）。**Le groupe utilise le modèle de l'opus`o3`级), travailleurs utilisent des modèles plus rapides, plus abordables,`o4-mini`)。
- **工作者超时。**≈ 2 fois plus de temps de travail seront arrêtés; le nombre de travailleurs réduit la réétablissement, ou il manque aussi.
- **每个工作者的词元上限。**硬限制 (par exemple, 10 fois plus de dépenses de production) peut empêcher les travailleurs de perdre leur budget.
- **可观测性（Observability）。**Le programme de suivi des équipes de direction, le processus de régularisation et de consolidation des outils de chaque employé, est la base de la régularisation des affaires.
- **彩虹发布（Rainbow rollout）。**Le système intelligent en cours de fonctionnement a besoin d'un changement de version progressif, plutôt que d'un changement de version.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, re-réinitialiser la direction pour créer 5 travailleurs au lieu de 3 travailleurs, observer le temps de la montre. Dans cette démonstration, le nombre de travailleurs à combien, la création de vente dépasse les épargne ?
2. 实现工作者超时: Terminer un employé de plus de 0,5 seconde, faire en sorte que l'ensemble des résultats restants de l'équipe soit réalisé.
3. Pour une équipe de direction générale augmenter le contrôle des conflits: si deux travailleurs retournent à la réponse contradictoire, la équipe de direction souligne la différence plutôt que la sélection d'une partie.
4. 阅读Anthropic Research 系统工程文章,列出这个简化演示要投入生产需要采用三项实践──
5. Comparer LangGraph avec l'ancienne version `create_supervisor`Pourquoi l'anthropique est-il uniquement orienté vers l'ensemble des étapes de transmission, et non vers le travail original?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者（Supervisor） | “领队智能体” | 负责规划、委派和综合的编排智能体，不亲自执行工作。 |
| 工作者（Worker） | “子智能体” | 由监督者调用、范围狭窄并拥有独立上下文窗口的聚焦智能体。 |
| 编排者-工作者（Orchestrator-worker） | “监督者模式” | 同一事物的不同名称，2026 年文献中两者都有使用。 |
| 全新上下文（Fresh context） | “干净窗口” | 工作者上下文从自身系统提示词和分配的问题开始，不含领队历史。 |
| 彩虹部署（Rainbow deployment） | “渐进发布” | 长时间运行的有状态智能体需要按版本排空存量再替换，而非蓝绿部署。 |
| 词元主导（Token dominance） | “上下文是变量” | 据 Anthropic，研究评估 80% 的方差来自总词元用量，而非模型选择。 |
| 调整投入（Scale effort） | “智能体数量匹配复杂度” | 领队估计查询难度，据此创建 1 个或 10 个以上工作者。 |
| 综合冲突（Synthesis conflict） | “工作者意见不一” | 两个工作者返回矛盾事实；领队必须呈现分歧，而非静默选一方。 |

## 延伸阅读(Profondir la lecture)

- [Anthropic 工程：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): référence de production du mode de surveillance
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): désormais recommandé
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): ancienne bibliothèque de secours, encore en production en 2026
- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): basé sur la communication
