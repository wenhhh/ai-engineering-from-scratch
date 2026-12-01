# Expansion de la production: rangées, points de contrôle et durée de vie

> Le système multi-intelligents est étendu à des milliers de fonctionnalités, nécessitant**持久化执行（durable execution）**Le long graphe est un exemple de référence: chaque étape après la mise en œuvre, selon le tableau de bord.`thread_id`写入检查点(默认使用 Postgres); le processus de travail se déroule en rupture de l'ordre du jour, le processus de travail se rétablit par un autre processus de travail, le système intelligent peut s'endormir à l'infini, attendre l'entrée artificielle,**MegaAgent**(arXiv:2408.09955) Pour chaque équipe de producteurs et de consommateurs de projets intelligents, avec trois types de situations:**纤程 / 异步（Fiber/async）**优于每任务一线程:线程 99% of the time空等待代币,纤程在I/O 时协作式让出执行权──相反观点:Ashpreet Bedi'sScaling Agentic Software主张,在载证明需要更多组件前,只用**FastAPI + Postgres，不加其他东西**Les concepts simples peuvent aller plus loin que prévu. Le cours de construction de l'architecture de contrôle de point de contrôle de duration, avec des lignes de travail de transformation de l'état par corps intelligent, des étapes différentes et des lignes par rapport à la présentation, et de mise en œuvre de la simple mise en œuvre des principes pratiques.

**Type:** Learn + Build
**Languages:** Python (stdlib, `asyncio`, `sqlite3`), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problem)

Le modèle original de plusieurs smartphones fonctionne sur un seul ordinateur, trois smartphones partagent un cycle d'événements de mémoire.

- 智能体有时运行数小时(长期研究、 les gens dans le circuit attendant)
- 工作进程会崩, redémarrer l'état perdu.
- Le niveau de charge de la valeur maximale est 10 fois supérieur à la valeur moyenne, il faut une expansion du niveau.
- Les utilisateurs doivent payer pour le fonctionnement de leur système de gestion de données.

Le cycle d'événements de mémoire ne peut traiter aucun problème.

1. 带检查点工作流引擎(Temporal、Langgraph 运行时)
2. 带状态存储的消息队列(Postgres + SQS/RabbitMQ)
3. 行动者模型框架(MegaAgent pour chaque organisme intelligent qui établit un producteur consommateur)
4. Autonomie et développement de l'entreprise

Ce cours est une version micro de chaque programme.

## 概念(Concept)

### 持久化执行模式(Exécution durable, le modèle)

持久化执行引擎在每步(LangGraph est appelé super步) 后持久化完整程序状态──崩时:

```
工作进程在步骤中途崩溃
  -> 租约超时
  -> 另一个工作进程接手 thread_id
  -> 从最后的检查点恢复
  -> 不产生重复副作用
```

成立条件:

- **可序列化状态（Serializable state）。**Toutes les fonctions de connexion de base de données actives ne peuvent être sauvegardées et récupérées.
- **确定性恢复（Deterministic resume）。** donner le même état et l'entrée, le même effet d'action  ou LLM 调用交给外部确定性预言机) 
- **幂等副作用（Idempotent side effects）。**Il faut utiliser les outils de réparation ou de réparation.

LangGraph dans chaque superétape après la rédaction du point de contrôle; Temporal dans chaque activité après la rédaction; Restate Using Events Traceau de journée;.

### Chaque étape de contrôle (un point de contrôle par étape)

Dans le langgraph, chaque organe intelligent possède un seul système.`thread_id`; l'état est le type de dictionnaire; chaque super pas vers le point de contrôle écrit une ligne;. au moment du rétablissement, le point de contrôle dernier est le point de rétablissement, et non le point de départ;.`interrupt()`Attendre l'entrée artificielle; le processus de travail est maintenu en cours de fonctionnement et libéré.

C'est une conception de production de référence pour le mois d'avril 2026.

### L'équipe de méga-agent pour chaque agent

ArXiv:2408.09955  décrit une expérience à grande échelle:

```
智能体 i：
  state ∈ {Idle, Processing, Response}
  in_queue   <- 发给智能体 i 的消息
  out_queue  -> 回复 + 副作用

协调者：
  组内聊天（同组智能体）
  组间管理员聊天（高层路由）
```

∆ deux niveaux coordonnent le dialogue entre les groupes pour maintenir une étroite, le dialogue entre les groupes pour maintenir une étroite, ce qui est un modèle de maintien des coûts de ligne à l'échelle de milliers d'organismes intelligents.

### 异步与每任务一线程(Async vs thread-per-job)

LLM 调用受 I/O 限制──等下一个代币线程 99% du temps est dans l'air.

纤程(Python `asyncio`Allez les routines, rouille`tokio`En effet, les changements de conception et de conception de l'entreprise peuvent être considérés comme des changements de conception.

Exception: traitement ultérieur à la CPU (en utilisant des techniques de mise en place et de mise en œuvre de la CPU) nécessite encore des processus ou des processus.

### Le point de vue de Bedi est opposé à celui de Bedi.

Scaling Agentic Software(Ashpreet Bedi,2026) pense que la plupart des équipes sont en charge de la mise à l'échelle de l'échelle et ont déjà fait des travaux de conception.

- Rapide et postgrés.
- Chaque fois que le corps intelligent fonctionne à la même manière, il utilise le même état.
- - Je suis là.`pg_notify`Ou simplement de la cellule 工作进程执行后台任务──
- Dans l'application code, il est possible de réessayer la stratégie.

Lorsque le système intelligent fonctionne moins de 100 fois, la taille de la tâche est contrôlable, ce qui est généralement tout ce dont il faut.

Principe: lorsque des problèmes spécifiques sont rencontrés dans une structure simple qui ne peut être résolue, il est nécessaire d'adopter un cadre d'exécution durable.

### 恰好一次语义(C'est exactement une fois la sémantique)

Pour payer des frais de fonctionnement, il faut une fois de plus effectuer des opérations de paiement.

- **每次运行一个去重键（Dedup key per run）。**Il est utilisé pour les effets secondaires.
- **发件箱模式（Outbox pattern）。**Les effets secondaires sont d'abord inscrits dans la liste, puis exécutés par un processus indépendant.
- **补偿事务（Compensating transactions）。**Les effets secondaires réussissent, mais lorsque les dossiers de suivi sont inscrits, réglez la compensation.

Ce sont des modèles d'ingénierie de base de données, non LLM spéciaux.

### 彩虹部署 (Renbow déploiement)

Le système de recherche de plusieurs codes de l'Anthropic utilise 彩虹部署: plusieurs codes de code sont déployés et déployés, éviter que chaque déploiement de code soit terminé.

C'est la pratique standard du système de longue durée; le point d'adaptation pour l'année 2026 est que le système intelligent est durable pendant plusieurs heures, le cycle de déploiement doit donc être compatible.

### 典型生产检查清单(La liste de contrôle de la production canonique)

- 持久化状态(检查点、快照,或发件箱 + 可重放日志)
-  autres effets secondaires 
- Pour le LLM, il est nécessaire de fournir des cours de formation à niveau I/O.
- Au moins une fois, je me suis remise à nouveau.
- Pour un état de travail chargé d'adopter Rainbow / 金丝雀部署
- 可观测性: par voie intelligente, par voie auditive, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation, par voie de réévaluation.

```figure
sw-checkpoint-replay
```

## 动手构建(Cachez-le)

`code/main.py`实现:

- `CheckpointStore`: en SQLite pour le dernier bout, en ligne ID pour le jour de contrôle de la clé, chaque étape supplémentaire une ligne,
- `run_with_checkpoint(agent, thread_id)`Le deuxième processus de travail a été réalisé à partir du dernier point de contrôle.
- `AgentQueue`:逐智能体的无力 / Processing / Response 状态机,带小型工作队列──
- `demo_async_vs_threads()`: séparément par async et par voie de fonctionnement 500 个并发模拟LLM 调用, rapport le temps réel et l'estimation de la valeur maximale de l'inventaire.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:模拟崩后检查点恢复成功;异步版本在 < 1 秒内处理 500 并发调用;线程版本需要几秒,且每个并发单元使用内存高出若干数级.

## 实际使用(Use It)

`outputs/skill-scaling-advisor.md`Pour la définition de la mise en œuvre, le programme de mise en œuvre propose:FastAPI + Postgres、LangGraph 运行时、Temporal或自定义──en fonction du chargement、 de la demande de conservation de l'état et du déploiement de la fréquence校准──

## 交付上线(Viaillez le faire)

典型生产加固:

- **从简单开始（Start simple，Bedi 原则）。**Utilisez FastAPI + Postgres, jusqu'à ce que la mesure prouve qu'elle a échoué.
- **优化前先全面埋点（Instrument everything before optimizing）。**                                                                                                                                                                                                                                                              
- **副作用采用发件箱模式（Outbox pattern for side effects）。**¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦    ¦ ¦     ¦                                                                                                                                                                                                         
- **彩虹部署（Rainbow deploys）。**Le déploiement de l'intelligence mobile est en cours.
- **遇到以下具体问题时，采用持久化执行引擎（Adopt durable-execution engines，Temporal / LangGraph / Restate）：**长达一小时的人在回路等待、跨区域协调、复杂重试 / 补偿策略──
- **I/O 层采用异步（Async for the I/O layer）。**线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线程 线 线程 线程 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线 线     线 线             线                                                                                

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Confirmer que le point de contrôle est rétabli; mesurer les différences entre les étapes et les lignes de transmission.
2.  réaliser**发件箱（outbox）**Pour chaque outil, il est nécessaire de faire une mise en œuvre indépendante.
3. 模拟**彩虹部署（rainbow deploy）**Deux versions sont en cours de fonctionnement; chaque route est composée de deux nouveaux fichiers; confirme que les fichiers en cours sur l'ancienne version ne sont pas interrompus.
4. Dans la version FastAPI + Postgres, qui est le plus long de la fonctionnalité de fonctionnement ?
5. 阅读MegaAgent(arXiv:2408.09955) 第3节──其两层协调──组内 + 组间管理员聊天) est évidente──画出如何将其映射到具有两类队列的消息队列──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 持久化执行（Durable execution） | “持久化程序状态” | 引擎在每个超步后写入状态；崩溃恢复具有确定性。 |
| 超步（Super-step） | “事务边界” | 检查点之间的工作单元。LangGraph 术语。 |
| thread_id | “智能体运行标识符” | 绑定检查点与恢复逻辑的键。 |
| 幂等性（Idempotency） | “可安全重试” | 重复副作用产生的结果与执行一次相同。 |
| 发件箱模式（Outbox pattern） | “解耦副作用” | 将意图写入表；由独立执行器执行并标记完成。 |
| 至少一次投递（At-least-once delivery） | “可能重复” | 消息队列语义；去重键使消费者实现有效一次。 |
| 彩虹部署（Rainbow deploy） | “版本重叠” | 长时工作负载期间，多个运行时版本并发存在。 |
| 异步纤程（Async fiber） | “协作式让出” | 用户态并发；对于受 I/O 限制的负载，比线程便宜。 |
| 检查点（Checkpoint） | “状态快照” | 超步边界处的序列化状态，是恢复的关键。 |

## 延伸阅读(Profondir la lecture)

- [LangChain：生产级深度智能体背后的运行时（The runtime behind production deep agents）](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents):LangGraph 运行时设计。
- [MegaAgent](https://arxiv.org/abs/2408.09955): Chaque équipe de producteurs de l'intelligence; milliers de collaborateurs coordonnent les deux niveaux de l'intelligence.
- [Matrix](https://arxiv.org/abs/2511.21686)Le système de coordination est un cadre de décentralisation.
- [Temporal 文档（docs）](https://docs.temporal.io/)Le projet de loi de la Commission sur les mesures de protection des consommateurs
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Le projet de loi sur la protection des données (LIC) est une initiative de la Commission européenne.
