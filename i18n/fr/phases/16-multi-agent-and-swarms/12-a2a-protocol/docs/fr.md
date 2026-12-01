# A2A: le protocole "Agent-à-agent")

> Google a annoncé A2A en avril 2025, et les règles sont en vigueur en avril 2026.https://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A est MCP(第 13 课) 横向补充:MCP est longitudinal(智能体  工具),A2A est对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越多地结合MCP和A2A──Google Cloud en 20252026 ans pour Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problem)

Votre corps intelligent doit utiliser un autre système, comment faire ?

A2A est utilisé pour ce protocole de transmission générale de communication.

## 概念(Concept)

### Les quatre éléments)

**智能体卡片（Agent Card）。**      `/.well-known/agent-card.json`JSON 文档, description名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本) 、默认输入和输出媒体类型, ainsi que les exigences de certification(`securitySchemes`Avec `securityRequirements`)──通过读取卡片完成发现──

```http
GET /.well-known/agent-card.json HTTP/1.1
Host: agent.example.com
```

```json
{
  "name": "code-review-agent",
  "description": "Reviews Python and TypeScript code.",
  "version": "1.0.0",
  "supportedInterfaces": [
    {
      "url": "https://agent.example.com",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {"streaming": false, "pushNotifications": false},
  "securitySchemes": {
    "bearer": {"httpAuthSecurityScheme": {"scheme": "Bearer"}}
  },
  "securityRequirements": [{"schemes": {"bearer": {"list": []}}}],
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["application/json"],
  "skills": [
    {
      "id": "review-python",
      "name": "Review Python",
      "description": "Reviews Python code.",
      "tags": ["code-review", "python"]
    },
    {
      "id": "review-typescript",
      "name": "Review TypeScript",
      "description": "Reviews TypeScript code.",
      "tags": ["code-review", "typescript"]
    }
  ]
}
```

**任务（Task）。**工作单位, est un objet en état différent ayant un cycle de vie:`TASK_STATE_SUBMITTED`- Je suis là.`TASK_STATE_WORKING`- Je suis là.`TASK_STATE_COMPLETED`- Je suis là .`TASK_STATE_FAILED`- Je suis là .`TASK_STATE_CANCELED` Client envoyer une nouvelle, serveur créer cette tâche, client revoir ou souscrire à l'actualisation.

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物带类型:每个部分携带 `text`- Je suis là.`raw`- Je suis là.`url`Ou `data`之一,并可标明其 `mediaType`, faire des différences de mode sont tous des citoyens égaux.

**不透明生命周期（Opaque lifecycle）。**A2A non spécifique à la tâche de résolution de la tâche.

### Le MCP/A2A 分工(La fraction MCP/A2A)

- **MCP**(第 13 课): Smart body  工具── intelligent body par JSON-RPC à un serveur d'outils
- **A2A**Les deux parties ont des raisonnements propres.

Les deux systèmes sont utilisés simultanément.

### 发现流程 (Flow de découverte)

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 智能体服务器
    C->>S: GET /.well-known/agent-card.json
    S-->>C: 智能体卡片 JSON
    C->>S: POST /message:send (returnImmediately)
    S-->>C: task, TASK_STATE_SUBMITTED
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_WORKING
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_COMPLETED, artifacts
```

Ce sont des routes HTTP + JSON, liées à chaque requête.`A2A-Version: 1.0`Dans le cas contraire,`SendMessage`L'interruption de la tâche est donc définie en fonction de la situation de l'interruption ou de l'arrêt de la tâche.`configuration.returnImmediately`Pour reprendre immédiatement la tâche.

Il est également possible de le traiter:`POST /message:stream`返回服务器发送事件(Serveur-Envoyé événements,先返回 `task`, Revenir à nouveau`statusUpdate`Avec `artifactUpdate`事件), et `/tasks/{id}:subscribe`Utilisé pour reconnecter les tâches du système de gestion.`final`Le signe.

### 认证(Auteur)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 ou non transparent令牌`httpAuthSecurityScheme`Ou `oauth2SecurityScheme`)。
- **双向 TLS（mTLS）**: Organisation mutuelle de preuve de identité`mtlsSecurityScheme`)。
- **API 密钥（API key）**: situé dans le titre de la requête, paramètre de requête ou clé du cookie`apiKeySecurityScheme`)。

认证要求在智能体卡片中 déclarations:`securitySchemes`名称 de chaque programme,`securityRequirements`Indication des critères à respecter par le clientèle.

### En 2026, il y aura plus de 150 organisations (environ 150 organisations d'ici avril 2026)

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen) fournir un A2A 适配器──

### A2A des avantages (où A2A gagne)

- **跨组织调用。**A company intelligent body调用 B company intelligent body── no A2A, chaque personne a besoin de conventions de personnalisation──
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口。
- **类型化交付物。**视频结果、结构化 JSON、音频都 est un citoyen égal。
- **长任务。**Le cycle de vie transparent + la rotation rend les tâches de quelques heures faciles à gérer.

### A2A's difficulté de scène (où A2A lutte)

- **延迟敏感的微调用。**A2A  cycle de vie est différent, ne convient pas à la mise en place de la RPC,
- **进程内紧耦合智能体。**Dans le processus Python, le HTTP d'A2A est trop lourd.
- **小团队。**La réglementation est réelle, le pur intelligentiel interne n'a pas besoin d'être officiel.

### A2A et ACP, ANP, NLIP

En 2024-2026, plusieurs règles ont été adoptées:

- **ACP**(IBM/Linux Foundation):A2A 前身, champ de champ est plus restreint.
- **ANP**(Protocole de réseau d'agents): focalisation sur les autres détections, décentralisation prioritaire
- **NLIP**(Ecma Naturalspråk交互协议, Protocole d'interaction linguistique naturel, 2025: standardisation du 12 mois): naturalspråk内容类型──

截至 2026 年 4 月, A2A est l'adoption de la plupart des contrats de même nature.

```figure
sw-agent-card-discovery
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation `http.server`Et JSON, basé sur 1.0 HTTP+JSON  Binding réaliser le minimum A2A  serveur et clientèle  serveur:

-  exposé `/.well-known/agent-card.json`- Je suis désolé .
- 接收 `POST /message:send`- Je suis désolé .
- 管理任务状态,
- - Je suis là.`GET /tasks/{id}`Retour à la livraison.

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`Je vous en prie,
- Ronde de la question jusqu'à la fin,
- Je suis en train de faire une livraison.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──你会看到完整流程:发现、提交、轮询、交付物──

## 实际应用(Utilisez-le)

`outputs/skill-a2a-integrator.md`design A2A 集成: contenu de carte de l'équipe 任务模式 认证选择 流式或轮询

## 交付成果(Envoyez-le)

检查清单:

- **固定规范版本。**A2A  est toujours en cours de développement, chacun `supportedInterfaces`条目都声明其 `protocolVersion`, clientèle                           `A2A-Version: 1.0`Il y a une autre.
- **幂等任务创建。**Réponse: Résumé du projet de loi`messageId`Je suis en train de pleurer.
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网, appliquer des mesures de sécurité Web standard
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirmer que le client a trouvé le serveur et a reçu la vraie livraison.
2. Pour le serveur augmenter les compétences secondaires (comme le résumé), mettre à jour les cartes intelligentes, rédiger des tâches par type de compétences de sélection de clients.1.0
3.  réaliser `POST /message:stream`:以服务器发送事件(Serveur-Envoyé événements) 应答(先发送 `task`, à nouveau envoyé`statusUpdate`事件), et entre dans le terminal, quand il se ferme.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. Comparer la découverte de cartes A2A avec la découverte de cartes MCP`listTools`列举服务器能力──auto-décrire quel est le rapport entre l'intelligence et la capacité de recherche ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| A2A | “智能体到智能体” | 跨系统调用其他智能体的对等协议，Google 2025。 |
| 智能体卡片（Agent Card） | “智能体名片” | `/.well-known/agent-card.json` 中描述技能、`supportedInterfaces`、认证的 JSON。 |
| 任务（Task） | “工作单位” | 有生命周期的异步有状态对象，完成后产出交付物。 |
| 交付物（Artifact） | “结果” | 类型化输出：文本、结构化 JSON、图像、视频、音频，媒体是一等公民。 |
| 不透明生命周期（Opaque lifecycle） | “如何解决归智能体管” | 客户端看到状态转换，服务器自由选择框架/工具。 |
| 发现（Discovery） | “找到智能体” | `GET /.well-known/agent-card.json` 返回卡片。 |
| MCP 与 A2A（MCP vs A2A） | “工具与对等方” | MCP 纵向智能体 ↔ 工具，A2A 横向智能体 ↔ 智能体。 |
| ACP / ANP / NLIP | “兄弟协议” | 相邻规范，2026 年 A2A 采用最多。 |

## 延伸阅读(Profondir la lecture)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/): normes de réglementation
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`Avec `specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): en référence à la réalisation et au KDD
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1)Les résultats de l'enquête ont été obtenus en fonction des résultats obtenus.
