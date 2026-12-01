# 智能体的参与者模型:异步消息与带类型运行时(Le modèle d'acteur pour les agents  Messages asynchronous et types de temps d'exécution)

> Le modèle est actuellement en cours de maintenance, le Microsoft Agent Framework est le successeur de la production.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 描述参与者模型(Actor model):智能体即参与者,消息是唯一进程间通信(IPC)方式, chaque participant est séparé de son propre problème.
- Il est également possible de trouver des applications de connexion avec les utilisateurs de l'application.
-  expliquer pourquoi les messages seront transmis avec une compréhension , peut fournir故障隔离和自然并发
- Lorsque le programme est utilisé par Python, le processus d'évaluation du code intelligent est transféré à son niveau.

## 问题(Le problème)

La plupart des cadres intelligents sont synchrones: un intelligentiel produit, un autre consomme, tout est en train de se répéter.

La réponse d'AutoGen v0.4 est le modèle des participants. Chaque organisme intelligent est un participant possédant une boîte de réception privée. La communication est le seul moyen de communication, le fonctionnement sera livré et compris.

## 概念(Le concept)

### 参与者(Acteurs)

参与者拥有:

- En état privé, l'extérieur ne peut pas être directement visité.
- La liste des messages est la même que celle des messages.
-  traitement:`receive(message) -> effects`, l'effet peut être 回复发送给其他参与者创建新参与者更新状态停止自身──

Les deux participants ne peuvent partager leur mémoire, ils peuvent seulement envoyer des messages.

### 3 couches d'API

AutoGen v0.4 va être divisé en trois couches:

1. **Core。**Le cadre de participation de base, comprend`AgentRuntime`- Je suis là.`Agent`- Je suis là.`Message`- Je suis là.`Topic`                                                                                                                                                                                                                                                              
2. **AgentChat。**任务驱动的高层API, remplaçant v0.2 de ConversableAgent──包含 `AssistantAgent`- Je suis là.`UserProxyAgent`- Je suis là.`RoundRobinGroupChat`- Je suis là.`SelectorGroupChat`Il y a une autre.
3. **Extensions。**L'intégration de la technologie, y compris OpenAI, Anthropic, Azure, outils et mémoires.

### Pourquoi le découplage est important)

Dans la version 0.2, il est utilisé.`agent_a.chat(agent_b)`Il y aura un répit jusqu'à ce que l'agent revienne.`send(agent_b, msg)`Le message sera immédiatement retourné après avoir été envoyé dans la boîte de réception de l'agent_b, et livré plus tard au moment du déploiement.

- **故障隔离（Fault isolation）。**智能体 B 崩 不会使智能体 A 崩; lors de la prise en charge du B 处理器, re décider comment traiter, par exemple, enregistrer, reessayer, envoyer dans la file de file de l'assurance.
- **自然并发（Natural concurrency）。**De nombreuses nouvelles sont en cours de publication, et différents participants ont commencé à traiter leurs boîtes de réception.
- **适合分布式（Distribution-ready）。**Que le participant soit dans le même processus ou sur une autre machine, la boîte de réception + la transmission sont tous les mêmes.

### 拓(Topologies)

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行──
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览、代码执行、文件处理的参考多智能体团队, basé sur AgentChat 之之上──

### 可观测性 (Observabilité)

Introduction OpenTelemetry 支持──每条消息输出一个跨度(Spanish),工具调用按照 2026 年 OTel GenAI 语义约定(第 23 课) 携带`gen_ai.*`La nature

### 状态:维护模式(Status: mode de maintenance)

Début 2026, AutoGen v0.7.x est stable, utilisable pour la recherche et le prototype. Microsoft se concentrera sur le développement de produits ultérieurs à la production. Microsoft Agent Framework est lancé officiellement à la fin du premier trimestre de 2026.

```figure
actor-mailbox
```

## 动手实现(Cachez-le)

`code/main.py`实现标准库参与者运行时:

- `Message`:带类型载荷, contenant `sender`- Je suis là.`recipient`- Je suis là.`topic`- Je suis là.`body`Il y a une autre.
- `Actor`:带 `receive(message, runtime)`Le genre de l'abstraction.
- `Runtime`: contenant des cycles d'événements de répartition, de livraison, de disparition.
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单;两者交换消息直到达成共识──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示消息投递、un participant est en train de faire une erreur simulée tandis que l'autre ne s'est pas effondré, ainsi que les deux parties ont reçu une conclusion commune―

## 实际应用(Utilisez-le)

- **AutoGen v0.4/v0.7**(维护中): soutien stable à la recherche, au type et au mode multi-intelligents
- **Microsoft Agent Framework**: produire le rédacteur en chef, octobre 2025; utiliser le même modèle de participant dans les API mises à jour.
- **LangGraph 群体拓扑（Swarm topology）**(第 13 课): par le biais de partage des outils de communication pour réaliser des modèles similaires.
- **自定义参与者运行时（Custom actor runtime）**Il faut un transfert spécifique, comme NATS, RabbitMQ, GRPC.

## 交付成果(Envoyez-le)

`outputs/skill-actor-runtime.md`Pour déterminer la tâche de plusieurs instances intelligentes générant le plus petit nombre de participants lors de la mise en œuvre et du modèle de équipe, sélectionne RoundRobin ou Sélecteur.

## 练习(Les exercices)

1. 添加死信队列(Dead-letter queue,DLQ): le processeur jette des messages anormaux, va rater les messages pendant le temps, pour un contrôle artificiel.
2.  réaliser `SelectorGroupChat`: sélectionneur participant selon le statut de dialogue sélectionner qui traitement la suite de la nouvelle.
3. 添加分布式传输: utiliser JSON-over-HTTP  serveur pour remplacer le processus en ligne, permettant aux participants de fonctionner dans différents processus.
4. Pour chaque message connecté à l'OTel 跨度, ou sans opération de remplacement de réalisation  conformément au § 23                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                `gen_ai.agent.name`- Je suis là.`gen_ai.operation.name`Il y a une autre.
5. 阅读 AutoGen v0.4 架构文章──将玩具实现迁移到真实 `autogen_core`Qu'avez-vous oublié de ce qui est important pour la production ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(Profondir la lecture)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): Redesignation de l'article
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): le modèle de remplacement
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/):AutoGen 默认输出跨度──
