# 并行 / 群体 / 网络化架构(Parallèle / Architéctures en réseau)

> À l'opposé des surveillants, il n'y a pas de décideurs centraux. Les résultats de l'analyse sont clairement définis: les groupes sont adaptés à de nombreuses tâches indépendantes, mais ne sont pas adaptés à des tâches de planification cohérente.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`, `queue`), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）, Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problem)

Le surveillant peut s'étendre à plusieurs travailleurs, à quelques centaines. Le surveillant lui-même devient un bouteilleur: qui fait quoi chaque décision passe par un organe intelligent ?

Les structures de groupe sont transformées en conception. Les travaux ne sont plus effectués par les planificateurs centraux, mais les travailleurs prennent des tâches de la ligne commune.

## 概念(Concept)

### La forme

```
                ┌──── 共享队列 ───────┐
                │                      │
       ┌────────┼────────┐  ◄──────┬───┘
       ▼        ▼        ▼         │
     工作者   工作者   工作者   工作者
      A        B        C        D
       │        │        │         │
       └────────┴────────┴─────────┘
                 │
                 ▼
               结果池
```

无编排者──每个工作者重复:拉取任务、处理、写结果,并可将后续任务进入队──

### 群体何时适合 (Quand le swarm s'adapte)

- **大量独立任务。**抓取、转换、分类, les tâches ne dépendent pas les unes des autres.
- **耗时不同的工作。**Si certaines tâches prennent 100 ms, d'autres 10s, le groupe équilibre automatiquement la charge, le travailleur rapide prend la prochaine tâche; le surveillant doit prévoir le temps.
- **吞吐量优先于确定性。**关注总完成时间,而非严格顺序──

### 群体何时失败 (Quand le swarm échoue)

- **有序工作流。**La phase 3 nécessite la phase 2 de sortie, le groupe peut être en phase 2 avant de commencer la phase 3.
- **需要全局计划的任务。**Les problèmes de recherche complexes sont bénéfiques pour les planificateurs.
- **调试。**没有中心日志, encore une fois des travaux de rupture, réapprovisionnement en défauts et coûts élevés.

### Le nombre de personnes concernées est de 2511 216 86

Matrix est un thème qui va mener l'idée de groupe à la fin naturelle en 2025: le flux de contrôle et le flux de données sont des messages séquestrés dans des coordonnées distribuées. Il n'y a pas de coordonnateur central, la persistance des messages entraîne une erreur.

贡献是一种 programmation modèle:多智能体协调变成这个智能体订阅什么消息主题?, plutôt que监督者接着选选哪个智能体?──系统因此像发布/订阅(Pub/sub)事件网格──

### 图框架中的群体(Ramas dans les cadres graphiques)

LangGraph 2025 文档明确将群体架构列为多智能体模式之一:智能体是节点,边构构有环有图,任何节点都可从池中激活──工作者根据条件选择可用工作,而不是由监督者分配──

### 故障模式: faim et chaleur

Si tous les travailleurs prennent les tâches les plus rapides, les tâches longues seront toujours acquises, jusqu'à ce qu'il ne reste plus qu'eux.

缓解措施:
- 带显式老化 ()                                                                                                                                                                                                                                                           
- 工作者专门化: certains travailleurs ne reçoivent que des tâches longues.
- 背压(Retour-pression): limiter le nombre de tâches courantes dans la queue de répartition.

### Avec basé sur le contenu de la liaison (la liaison basée sur le contenu)

群体天然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由, 第 22 课) ⋅ 没有使用通用队列,而对于每种类型信息构建队列,专职工作者只订阅自己的类型: 专职工作者只订阅了自己的类型.

```figure
sw-work-stealing
```

## 动手实现(Cachez-le)

`code/main.py`实现从共享 `queue.Queue`拉取任务的4 工作者线程群群── tâches consommées différemment, avec rapidité et lenteur──演示对比:

- **串行基线：**Un employeur s'occupe de toutes les tâches.
- **固定分配：**Chaque tâche est préalablement attribuée à un travailleur spécifique, en mode de surveillance.
- **群体：**工作者 de la répartition des tâches 

Les groupes équilibrent automatiquement la charge; la répartition fixe des tâches de répartition est plus lente, ce qui rend les travailleurs plus rapides.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出显示各工作者任务数(群体分配不均但优优)和墙钟时间──

## 实际应用(Utilisez-le)

`outputs/skill-swarm-fit.md`评估 tâches doit être utilisé par le groupe ou le surveillant ∞ input pour l'indépendance des tâches ∞ consommer des différences de temps ∞ références ∞ références ∞

## 交付成果(Envoyez-le)

检查清单:

- **带老化的优先队列。**防止长任务 饥饿──
- **工作者幂等性（Idempotency）。**工作者中途崩时, tâches peuvent être prises plusieurs fois.
- **持久队列（Durable queue）。**Il est également possible de faire des recherches sur les données de la société.`queue.Queue`                                                                                                                                                                                                                                                              
- **按任务观测。**Chaque tâche a une identification de suivi, chaque employé en a un enregistrement.
- **背压。**Les effectifs augmentent rapidement à mesure que les travailleurs sont consommés, les producteurs diminuent.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Dans le cadre de la charge de travail, le groupe est plus rapide que le groupe de travail.
2. 增加优先队列变体(用 `queue.PriorityQueue`)。 en fonction de l'importance des tâches 字段分配优先级, observer si les tâches de faible priorité sont en train de subir une charge continue
3. 实现热点检测器:任一工作者处理任务超过最慢工作者 3x时记录日志―― cette description de la répartition des tâches de temps a-t-elle des caractéristiques ?
4. 阅读Matrix 论文(arXiv:2511.21686) résumé et section 3, soulignant un bénéfice concret (expandition) et un sacrifice (traçabilité, détermination)
5. Arrêter de mettre en œuvre des modifications pour contenir (type de tâche, charge utile) 元组的 `queue.Queue`Quelles règles de route sont raisonnables dans le cadre de tâches de construction spécifiques ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群体架构（Swarm architecture） | “去中心化智能体” | 工作者从共享队列拉取任务，无中心编排者。 |
| 事件总线（Event bus） | “智能体订阅主题” | 按类型或内容向工作者路由任务的消息代理。 |
| 饥饿（Starvation） | “任务从不运行” | 高优先级工作持续到达，使低优先级任务一直无人领取。 |
| 热点集中（Hot-spotting） | “一个工作者被淹没” | 大部分任务落到一个工作者的负载不均。 |
| 背压（Back-pressure） | “减慢生产者” | 队列满时通知上游停止生产的机制。 |
| 幂等工作者（Idempotent worker） | “可安全重跑” | 同一任务处理两次产生相同结果；工作者可能中途崩溃，因此必须如此。 |
| 持久队列（Durable queue） | “崩溃后仍存活” | 磁盘或复制存储支持的队列，工作者崩溃不会丢任务。 |
| Matrix 框架（Matrix framework） | “完全消息传递的群体” | 数据流和控制流都是分布式队列上的序列化消息。 |

## 延伸阅读(Profondir la lecture)

- [LangGraph 工作流与智能体：群体架构（Swarm Architecture）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): apparent support de groupe
- [Matrix：多智能体系统去中心化框架（A Decentralized Framework for Multi-Agent Systems）](https://arxiv.org/abs/2511.21686): complet
- [Anthropic 工程：Research 为何选监督者而非群体（why supervisor not swarm in Research）](https://www.anthropic.com/engineering/multi-agent-research-system): pourquoi cette décision a été prise
- [AutoGen v0.4 行为者模型文档（actor-model docs）](https://microsoft.github.io/autogen/stable/): événement motivateur réécrit, par rapport à v0.2 de GroupChat plus proche de groupe
