# 生产运行时:队列、事件与定时任务(Times de fonctionnement de la production: file d'attente, événement, cron)

> Le système intelligent de production fonctionne sous six formes: demande de réponse, flux, exécution, réaction, événement, fonctionnement.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 列出六种生产运行时形态,并为每种匹配框架或产品模式.
- Expliquer pourquoi il est important de s'attaquer à des tâches de longue durée.
- 描述事件驱动运行时及 Claude Managed Agents 适用场景──
- Expliquer pourquoi la perception est la base indispensable du corps intelligent à plusieurs étapes.

## 问题(Le problème)

Les problèmes de gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la

## 概念(Le concept)

### • demande de réponse

- En même temps, HTTP, l'utilisateur attend la finition.
-  seulement adapté à des tâches courtes, < 30 secondes 
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性: standard HTTP 访问日志与 OTel 跨度。

### - Je suis en train de faire une vidéo.

-  par SSE ou WebSocket 逐步输出──
- LiveKit est en train de se développer en vue de la mise en œuvre de WebRTC pour les voix et vidéos.
- 技术: cadre de traitement des flux de sortie, plus capable de traiter les SSE/WS
- 可观测性: chaque bloc de temps, le premier mot est retard, le dernier retard.

### 持久执行(Exécution durable)

- Chaque étape après l'état, établir un point de contrôle, récupérer automatiquement après une défaite.
- AutoGen v0.4  Le modèle participant va échouer à se séparer à un seul intelligent corps (§14 课) ⋅
- La capacité de différenciation centrale de LangGraph (§ 13 课)
- Le nombre d'étapes inconnus et de coûts de récupération élevés est indispensable à la réalisation.

### 队列式 / 后台 (basée sur la queue / arrière-plan)

- 作业进入队列,工作者领取, via Webhook ou publié les résultats de la recherche.
- Pour les cycles longs, les capacités intelligentes sont indispensables; selon l'annonce d'utilisation de l'Anthropic Computer, chaque tâche peut avoir de dizaines à des centaines de étapes.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现。
- 可观测性: rangée de rangées de profondeur ‧ par activité ‧ retard de distribution ‧ rangée de rangées de rangées ‧ DLC ‧

### 事件驱动(Événement-driven)

- 智能体订阅触发条件: 新邮件、PR 创建、定时任务触发──
- Claude Gestion des agents 开箱即用地覆盖此场景 (第 17 课)
- Les flux d'équipage de l'équipage (§ 15 课)
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行(Prévisionnel)

- 周期运行的 Cron 式智能体──
- Avec le prolongement de l'exécution, la mise en œuvre de la nuit de la défaite continue à se poursuivre au cours de la prochaine période.
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron。

### Modèle de déploiement de 2026

- **CrewAI Flows**: pour la production d'événements
- **Agno**: en sans état FastAPI 服务 Python 微服务。
- **Mastra**: par le biais de Express、Hono、Fastigation、Koa 服务器适配器嵌入──
- **Pipecat Cloud / LiveKit Cloud**Il est également un des principaux acteurs de la formation.
- **Claude Managed Agents**Le temps de travail est de 30 jours.

### 可观测性是必要基础 (la capacité d'observation est lourde)

无OpenTelemetry GenAI 跨度(第23 课) ainsi que Langfuse/Phoenix/Opik 后端(第24 课),就无法调试在第40步失败的多步骤智能体──生产中这不是可选项──它决定你是快速调试,还是增加日志后从头重放──

### Point d'échec de la production (où les temps de production ne fonctionnent pas)

- **形态选择错误（Wrong shape choice）。**Pour 5 minutes de sélection des tâches, demande de réponse.
- **没有死信队列（No DLQ）。**Les travailleurs de la ligne de travail n'ont pas de mécanisme de mort, ils ne réussissent pas leur travail et disparaissent.
- **不透明的后台工作（Opaque background work）。**Le système de surveillance ne fait pas de suivi avant que le rapport de l'utilisateur ne sache que le défaut.
- **跳过持久状态（Skipping durable state）。**Toutes les opérations qui dépassent 30 secondes et ne peuvent être tolérées pour recommencer à fonctionner, doivent être exécutées de manière continue.

```figure
wb-runtime-shapes
```

## 动手实现(Cachez-le)

`code/main.py`C'est une démonstration de la norme:

- Soyez attentif à la réponse.
- 流式处理器, utiliser générateur
- 带死信队列的队列式工作者──
- - Je suis un homme.
- C'est un référentiel.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条追踪展示不同形态处理相同任务的行为──同样智能体逻辑,不同外──第六种形态持久执行,特意放在第13课时 LangGraph 检查点讲解──

## 实际应用(Utilisez-le)

- **请求响应（Request-response）**: Chatting式用户体验──
- **流式（Streaming）**: à chaque fois.
- **持久执行（Durable）**Le temps de travail est de 10 jours.
- **队列（Queue）**Le nombre de personnes concernées est de 7 à 7 ans.
- **事件（Event）**: le réacteur intelligent
- **定时任务（Cron）**Le rapport de coûts, comme le rapport de mémoire, est également utilisé pour les travaux de révision.

## 交付成果(Envoyez-le)

`outputs/skill-runtime-shape.md`Pour choisir le mode de fonctionnement, et connecter les besoins de la capacité de perception.

## 练习(Les exercices)

1. Dans sa technique, le cycle de réaction est porté à toutes les six formes.
2. Pour les épreuves de la ligne de travail augmenter la ligne de travail.
3.  éditer 定时触发的评估智能体, évaluer chaque soir les 20 articles les plus importants de la journée 追踪──
4. 实现带背压(Backpressure) 流式输出: clientèle ralentir lorsqu'il suspend le système intelligent.
5. 阅读Claude Managed Agents 文档──何时会自托管长周期智能体转移到托管服务?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(Profondir la lecture)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):持久执行细节
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview):托管长时间异步
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use): Chaque tâche de plusieurs centaines à plusieurs centaines de étapes
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participant模型故障隔离
