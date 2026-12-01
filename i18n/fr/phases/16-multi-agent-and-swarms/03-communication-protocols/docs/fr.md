# 通信协议 (Procôles de communication)

> 无法说同一种语言的智能体 (Agent) n'est pas un groupe, mais un étranger qui crie à la vérité.

**Type:** Build
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Lesson 16.01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

-  Implementation des outils de détection et de réparation des MCP, permettant à l'intelligence humaine d'utiliser des outils d'exposition des serveurs externes
-  Construire une carte A2A  carte de l'intelligence et des tâches, faire un corps intelligent peut passer par HTTP vers un autre mandat de travail
- Comparer les MCP (outils de communication) A2A (intelligence) AACP (entreprise) Audit) et ANP (decentralisation de la confiance), expliquer leurs problèmes de résolution
- En même temps, il est possible de connecter plusieurs protocoles dans le même système, de permettre à l'intelligence humaine de détecter des outils MCP, de déployer des tâches A2A.

## 问题(Le problème)

Vous avez divisé le système en plusieurs corps intelligents: chercheurs, éditeurs, évaluateurs. Ils peuvent tous faire leur travail, mais maintenant vous devez les faire vraiment communiquer entre eux.

Le premier essai que je pense est direct: transmettre des chaînes. Le chercheur retourne à un grand passage du texte, le rédacteur fait tout son possible pour résoudre.

C'est le problème du protocole de communication. Sans un protocole d'échange d'informations partagé, les systèmes multi-intelligents deviennent vulnérables, impossibles à vérifier et ne peuvent pas s'étendre à une minorité d'intelligents que vous écrivez personnellement.

L'IA écosystème a fourni quatre protocoles, séparément pour résoudre différents problèmes:

- **MCP**Utilisé pour les visites
- **A2A**Utilisé pour le savoir-faire
- **ACP**Pour l'entreprise auditable
- **ANP**Utilisé pour décentraliser l'identité et la confiance

Ce cours va approfondir ces accords. Vous allez lire les vrais formats de transmission de chaque norme, construire des réalisations exploitables, et connecter les quatre à un système unifié.

## 概念(Le concept)

### 协议全景(Le paysage du protocole)

Pour que ces quatre protocoles soient considérés comme différents, chacun répond à une question différente:

```mermaid
flowchart TD
  ANP["ANP：智能体如何信任陌生方？<br/>去中心化身份（DID）、E2EE、元协议"]
  A2A["A2A：智能体如何围绕目标协作？<br/>智能体卡片、任务生命周期、流式传输、协商"]
  ACP["ACP：智能体如何在可审计系统中交流？<br/>运行、轨迹元数据、会话连续性"]
  MCP["MCP：智能体如何使用工具？<br/>工具发现、执行、上下文共享"]

  style ANP fill:#f3e8ff,stroke:#7c3aed
  style A2A fill:#dbeafe,stroke:#2563eb
  style ACP fill:#fef3c7,stroke:#d97706
  style MCP fill:#d1fae5,stroke:#059669
```

Elles ne sont pas des relations de compétition, mais des solutions à différents niveaux.

### MCP reconsidérer

阶段 13 已深入介绍 MCP──简简回顾:MCP 标准化 LLM 连接外部工具和数据源的方式── c'est une méthode**客户端-服务器（Client-server）**协议,由智能体 (客户端) 发现并调用服务器暴露的工具──

```mermaid
sequenceDiagram
    participant Agent as 智能体（客户端）
    participant MCP1 as MCP 服务器<br/>（数据库、API、文件）

    Agent->>MCP1: 列出工具
    MCP1-->>Agent: 工具定义
    Agent->>MCP1: 调用工具 X
    MCP1-->>Agent: 结果
```

MCP est**智能体到工具（Agent-to-tool）**Les gens ne sont pas responsables de la communication entre eux.

### 智能体间协议(Agent2Agent Protocol,A2A)

**创建者：**Google(现归 Linux Foundation 管理, nommé `lf.a2a.v1`)
**规范版本：**1.0.1
**问题：**Comment les organismes intelligents autonomes peuvent-ils coopérer entre eux, négocier et déléguer des tâches ?

A2A est face à face**对等智能体协作（Peer-to-peer agent collaboration）**Le protocole MCP permettra de connecter un appareil intelligent à un outil, A2A permettra de connecter un appareil intelligent à un autre appareil intelligent.**智能体卡片（Agent Card）**, d'autres organismes intelligents ont découvert qu'ils ont consulté et confié leurs tâches à leurs commissaires.

#### A2A 如何工作(Comment fonctionne l'A2A)

```mermaid
sequenceDiagram
    participant Client as 客户端智能体
    participant Remote as 远程智能体

    Client->>Remote: GET /.well-known/agent-card.json
    Remote-->>Client: 智能体卡片（技能、模式、安全）

    Client->>Remote: POST /message:send (returnImmediately)
    Remote-->>Client: 任务（TASK_STATE_SUBMITTED 或 TASK_STATE_WORKING）

    alt 轮询（Polling）
        Client->>Remote: GET /tasks/{id}
        Remote-->>Client: 任务状态 + 交付物
    else 流式传输（Streaming）
        Client->>Remote: POST /message:stream
        Remote-->>Client: SSE: statusUpdate
        Remote-->>Client: SSE: artifactUpdate
        Remote-->>Client: SSE: statusUpdate TASK_STATE_COMPLETED，流关闭
    end
```

#### Une carte de l'agent réel.

La vidéo suivante est une vidéo de la série A2A 智能体卡片, 通过 `GET /.well-known/agent-card.json`提供:

```json
{
  "name": "Research Agent",
  "description": "Searches documentation and summarizes findings",
  "version": "1.0.0",
  "supportedInterfaces": [
    {
      "url": "https://research-agent.example.com/a2a/v1",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    },
    {
      "url": "https://research-agent.example.com/a2a/rest",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "1.0"
    }
  ],
  "provider": {
    "organization": "Your Company",
    "url": "https://example.com"
  },
  "capabilities": {
    "streaming": true,
    "pushNotifications": false
  },
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["text/plain", "application/json"],
  "skills": [
    {
      "id": "web-research",
      "name": "Web Research",
      "description": "Searches the web and synthesizes findings",
      "tags": ["research", "search", "summarization"],
      "examples": ["Research the latest changes in React 19"]
    },
    {
      "id": "doc-analysis",
      "name": "Documentation Analysis",
      "description": "Reads and analyzes technical documentation",
      "tags": ["docs", "analysis"],
      "inputModes": ["text/plain", "application/pdf"],
      "outputModes": ["application/json"]
    }
  ],
  "securitySchemes": {
    "bearer": {
      "httpAuthSecurityScheme": {
        "scheme": "Bearer",
        "bearerFormat": "JWT"
      }
    }
  },
  "securityRequirements": [{ "schemes": { "bearer": { "list": [] } } }]
}
```

需要注意的要点:
- **技能（Skills）**Pour chaque élément, il existe un identifiant, un étiquetteur et un support pour les entrées et sorties de type MIME.
- **supportedInterfaces**Un seul organisme intelligent peut également prendre en charge JSON-RPC, REST et gRPC.
- **安全（Security）**机机内置于卡片:`securitySchemes`Nom de chaque programme,`securityRequirements`Indiquer quelles sont les solutions à utiliser.

#### 任务生命周期 (Tâche cycle de vie)

任务是 A2A's central work unit, selon le bon état de flux défini.`TASK_STATE_`Il est en train de mourir.

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED
    SUBMITTED --> WORKING
    WORKING --> INPUT_REQUIRED: 需要更多信息
    INPUT_REQUIRED --> WORKING: 客户端发送数据
    WORKING --> COMPLETED: 成功
    WORKING --> FAILED: 错误
    WORKING --> CANCELED: 客户端取消
    SUBMITTED --> REJECTED: 智能体拒绝

    COMPLETED --> [*]
    FAILED --> [*]
    CANCELED --> [*]
    REJECTED --> [*]

    note right of COMPLETED
        终态不可变。
        后续请求创建新任务，
        仍属于相同 contextId。
    end note
```

Toutes les 8 types de conditions sont les suivantes:`UNSPECIFIED`, ici dans la province):

| 状态 | 是否终态？ | 含义 |
|---|---|---|
| `TASK_STATE_SUBMITTED` | 否 | 已确认，尚未处理 |
| `TASK_STATE_WORKING` | 否 | 正在处理 |
| `TASK_STATE_INPUT_REQUIRED` | 否 | 智能体需要客户端提供更多信息 |
| `TASK_STATE_AUTH_REQUIRED` | 否 | 需要身份认证 |
| `TASK_STATE_COMPLETED` | 是 | 成功结束 |
| `TASK_STATE_FAILED` | 是 | 因错误结束 |
| `TASK_STATE_CANCELED` | 是 | 完成前取消 |
| `TASK_STATE_REJECTED` | 是 | 智能体拒绝任务 |

任务一一进入终态 (Terminal state) 就不可变,不再接收消息──后续请求会在同一个 `contextId`Je vais créer une nouvelle mission.

#### 传输格式(Format de fil)

A2A utilise JSON-RPC 2.0:

**客户端发送消息：**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "msg-001",
      "role": "ROLE_USER",
      "parts": [{ "text": "Research React 19 compiler features" }]
    },
    "configuration": {
      "acceptedOutputModes": ["text/plain", "application/json"],
      "historyLength": 10
    }
  }
}
```

**智能体以任务响应：**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "task": {
      "id": "task-abc-123",
      "contextId": "ctx-xyz-789",
      "status": {
        "state": "TASK_STATE_COMPLETED",
        "timestamp": "2026-03-27T10:30:00Z"
      },
      "artifacts": [
        {
          "artifactId": "art-001",
          "name": "research-results",
          "parts": [{
            "data": {
              "findings": [
                "React 19 compiler auto-memoizes components",
                "No more manual useMemo/useCallback needed",
                "Compiler runs at build time, not runtime"
              ]
            },
            "mediaType": "application/json"
          }]
        }
      ]
    }
  }
}
```

**通过 SSE 流式传输：**
```text
POST /message:stream HTTP/1.1
Content-Type: application/a2a+json
A2A-Version: 1.0

data: {"task":{"id":"task-123","contextId":"ctx-123","status":{"state":"TASK_STATE_WORKING"}}}

data: {"statusUpdate":{"taskId":"task-123","contextId":"ctx-123","status":{"state":"TASK_STATE_WORKING","message":{"messageId":"msg-002","role":"ROLE_AGENT","parts":[{"text":"Searching documentation..."}]}}}}

data: {"artifactUpdate":{"taskId":"task-123","contextId":"ctx-123","artifact":{"artifactId":"art-1","parts":[{"text":"partial findings..."}]},"append":true,"lastChunk":false}}

data: {"statusUpdate":{"taskId":"task-123","contextId":"ctx-123","status":{"state":"TASK_STATE_COMPLETED"}}}
```

### 智能体通信协议 (CCP)

**创建者：**IBM / BeeAI
**规范版本：**0.2.0(OpenAPI 3.1.1)
**状态：**Je suis en fondation Linux
**问题：**Comment communiquer dans des conditions de suivi complet, de suivi des traces et de suivi des conversations ?

ACP est**企业协议（Enterprise protocol）** Différentes des nombreuses déclarations de l'ACP **不**Utilisez JSON-LD. Il est défini par OpenAPI comme une API REST/JSON directe.**轨迹元数据（TrajectoryMetadata）**: chaque réponse intelligente peut être portée pour générer cette réponse en détail.

```mermaid
sequenceDiagram
    participant Client as 客户端
    participant ACP as ACP 智能体
    participant Audit as 审计日志

    Client->>ACP: POST /runs (mode: sync)
    ACP->>ACP: 处理请求……
    ACP->>Audit: 记录轨迹：<br/>推理 + 工具调用
    ACP-->>Client: 响应 + TrajectoryMetadata
    Note over Audit: 记录每一步：<br/>tool_name, tool_input,<br/>tool_output, reasoning
```

#### Acquisition d'actifs dans les pays ACP

L'ACP a défini quatre méthodes de détection:

```mermaid
graph LR
    A[智能体发现] --> B["运行时发现<br/>GET /agents"]
    A --> C["开放发现<br/>.well-known/agent.yml"]
    A --> D["注册表发现<br/>集中式目录"]
    A --> E["嵌入式发现<br/>容器标签"]

    style B fill:#dbeafe,stroke:#2563eb
    style C fill:#d1fae5,stroke:#059669
    style D fill:#fef3c7,stroke:#d97706
    style E fill:#f3e8ff,stroke:#7c3aed
```

**智能体清单（AgentManifest）**Plus simple que les cartes intelligentes A2A:

```json
{
  "name": "summarizer",
  "description": "Summarizes documents with source citations",
  "input_content_types": ["text/plain", "application/pdf"],
  "output_content_types": ["text/plain", "application/json"],
  "metadata": {
    "tags": ["summarization", "RAG"],
    "framework": "BeeAI",
    "capabilities": [
      {
        "name": "Document Summarization",
        "description": "Condenses long documents into key points"
      }
    ],
    "recommended_models": ["llama3.3:70b-instruct-fp16"],
    "license": "Apache-2.0",
    "programming_language": "Python"
  }
}
```

#### 运行生命周期 (Run Lifecycle)

Utilisation ACP运行(Run) 而非任务(Task) ── une fois une opération est une fois un intelligent corps exécuté, avec trois modes:

| 模式 | 行为 |
|---|---|
| `sync` | 阻塞。响应包含完整结果。 |
| `async` | 立即返回 202。轮询 `GET /runs/{id}` 获取状态。 |
| `stream` | SSE 流。智能体工作时触发事件。 |

```mermaid
stateDiagram-v2
    [*] --> created
    created --> in_progress
    in_progress --> completed: 成功
    in_progress --> failed: 错误
    in_progress --> awaiting: 需要输入
    awaiting --> in_progress: 客户端恢复
    in_progress --> cancelling: 取消请求
    cancelling --> cancelled

    completed --> [*]
    failed --> [*]
    cancelled --> [*]
```

#### 轨迹元数据(TrajectoryMetadata): audit轨迹(La piste d'audit)

C'est la principale différence entre les ACP. Chaque partie du message peut contenir des données, montrant exactement ce que les êtres intelligents ont fait:

```json
{
  "role": "agent/researcher",
  "parts": [
    {
      "content_type": "text/plain",
      "content": "The weather in San Francisco is 72F and sunny.",
      "metadata": {
        "kind": "trajectory",
        "message": "I need to check the weather for this location",
        "tool_name": "weather_api",
        "tool_input": { "location": "San Francisco, CA" },
        "tool_output": { "temperature": 72, "condition": "sunny" }
      }
    }
  ]
}
```

Il est très précieux pour l'industrie réglementée. Chaque réponse est accompagnée d'une chaîne de raisonnements prouvables: quels outils ont été utilisés, quels types d'entrées ont été utilisés, quels types de sorties ont été reçus, ne sont plus des boîtes noires.

ACP et soutien à l'origine de l'appartenance**引用元数据（CitationMetadata）**- Le numéro de la liste:

```json
{
  "kind": "citation",
  "start_index": 0,
  "end_index": 47,
  "url": "https://weather.gov/sf",
  "title": "NWS San Francisco Forecast"
}
```

### 智能体网络协议 (PROTOCOL du réseau des agents, ANP)

**创建者：**开源社区(由 GaoWei Chang 发起)
**仓库：** [github.com/agent-network-protocol/AgentNetworkProtocol](https://github.com/agent-network-protocol/AgentNetworkProtocol)
**问题：**Comment les êtres intelligents d'une organisation différente peuvent-ils se faire confiance sans autorité centrale ?

ANP est**去中心化身份协议（Decentralized identity protocol）**, par le biais du W3C 去中心化标识符(DID) et du bout au bout加密(End-to-end cryptation,E2EE) établir la confiance。A2A 通过已知端点发现智能体,而ANP 允许智能体使用密码学证明身份。

ANP 分三层:

```mermaid
graph TB
    subgraph Layer3["第 3 层：应用协议"]
        AD[智能体描述文档]
        DISC[发现端点]
    end
    subgraph Layer2["第 2 层：元协议"]
        NEG[AI 驱动的协议协商]
        CODE[动态代码生成]
    end
    subgraph Layer1["第 1 层：身份与安全通信"]
        DID["did:wba (W3C DID)"]
        HPKE[HPKE E2EE - RFC 9180]
        SIG[签名验证]
    end

    Layer3 --> Layer2
    Layer2 --> Layer1

    style Layer1 fill:#d1fae5,stroke:#059669
    style Layer2 fill:#dbeafe,stroke:#2563eb
    style Layer3 fill:#f3e8ff,stroke:#7c3aed
```

#### DID 文档的真实结构(DID Documents, Structure réelle)

ANP 使用名为 `did:wba`(Agent basé sur le Web)`did:wba:example.com:user:alice`解析为 `https://example.com/user/alice/did.json`- Le numéro de la liste:

```json
{
  "@context": [
    "https://www.w3.org/ns/did/v1",
    "https://w3id.org/security/suites/jws-2020/v1",
    "https://w3id.org/security/suites/secp256k1-2019/v1"
  ],
  "id": "did:wba:example.com:user:alice",
  "verificationMethod": [
    {
      "id": "did:wba:example.com:user:alice#key-1",
      "type": "EcdsaSecp256k1VerificationKey2019",
      "controller": "did:wba:example.com:user:alice",
      "publicKeyJwk": {
        "crv": "secp256k1",
        "x": "NtngWpJUr-rlNNbs0u-Aa8e16OwSJu6UiFf0Rdo1oJ4",
        "y": "qN1jKupJlFsPFc1UkWinqljv4YE0mq_Ickwnjgasvmo",
        "kty": "EC"
      }
    },
    {
      "id": "did:wba:example.com:user:alice#key-x25519-1",
      "type": "X25519KeyAgreementKey2019",
      "controller": "did:wba:example.com:user:alice",
      "publicKeyMultibase": "z9hFgmPVfmBZwRvFEyniQDBkz9LmV7gDEqytWyGZLmDXE"
    }
  ],
  "authentication": [
    "did:wba:example.com:user:alice#key-1"
  ],
  "keyAgreement": [
    "did:wba:example.com:user:alice#key-x25519-1"
  ],
  "humanAuthorization": [
    "did:wba:example.com:user:alice#key-1"
  ],
  "service": [
    {
      "id": "did:wba:example.com:user:alice#agent-description",
      "type": "AgentDescription",
      "serviceEndpoint": "https://example.com/agents/alice/ad.json"
    }
  ]
}
```

需要注意的要点:
- 强制**密钥分离（Key separation）** Signe de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de la clé de
- **`humanAuthorization`**Il est nécessaire d'utiliser ces clés pour obtenir une confirmation de la personne (Biolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognolognologn
- **`keyAgreement`**密钥用于HPKE 端到端加密(RFC 9180)。
- **service**部分链接到智能体描述文档(Description de l'agent)

#### Comment fonctionne la confiance dans l'ANP)

ANP **不**Il est également un des principaux acteurs de la société de l'information.

```mermaid
sequenceDiagram
    participant A as 智能体 A
    participant Domain as 智能体 A 的域名
    participant B as 智能体 B

    A->>B: HTTP 请求 + DID + 签名
    B->>Domain: 获取 DID 文档（HTTPS）
    Domain-->>B: DID 文档 + 公钥
    B->>B: 用公钥验证签名
    B-->>A: 签发访问令牌
    A->>B: 后续请求使用令牌
    Note over A,B: 信任 = TLS 域名验证<br/>+ DID 签名验证<br/>+ 最小信任原则
```

信任有三个来源:
1. **域名级 TLS**验证 DID 文档的托管主机
2. **DID 密码学签名**验证 être intelligent
3. **最小信任原则（Principle of least trust）** Seuls les droits minimaux sont accordés

没有基于流言(gossip) 的信任传播或 PageRank 评分──你通过每个智能体的DID 直接验证它──

#### 元协议协商(Méta-protocole de négociation)

C'est la dernière caractéristique de l'ANP. Lorsqu'il rencontre deux êtres intelligents de différents écosystèmes, il n'est pas nécessaire de préétablir un format de données, il peut être consulté en langage naturel:

```json
{
  "action": "protocolNegotiation",
  "sequenceId": 0,
  "candidateProtocols": "I can communicate using:\n1. JSON-RPC with hotel booking schema\n2. REST with OpenAPI 3.1 spec\n3. Natural language over HTTP",
  "modificationSummary": "Initial proposal",
  "status": "negotiating"
}
```

```mermaid
sequenceDiagram
    participant A as 智能体 A
    participant B as 智能体 B

    A->>B: protocolNegotiation (candidateProtocols)
    B->>A: protocolNegotiation（反提案）
    A->>B: protocolNegotiation (accepted)
    Note over A,B: 智能体动态生成代码<br/>处理约定格式。<br/>最多 10 轮，随后超时。
```

智能体来回交交涉(maximum 10 轮), jusqu'à ce que le format soit convenu, une nouvelle génération de processus de traitement du code du format.`negotiating`- Je suis là.`rejected`- Je suis là.`accepted`- Je suis là.`timeout`Il y a une autre.

Cela signifie que deux êtres intelligents qui ne se sont jamais vus auparavant, sans avoir besoin de définir de mode de partage, peuvent déterminer eux-mêmes le mode de communication.

### Pour la première fois, le nombre de personnes concernées est de 0,5%

| | MCP | A2A | ACP | ANP |
|---|---|---|---|---|
| **创建者** | Anthropic | Google / Linux Foundation | IBM / BeeAI | 社区 |
| **规范格式** | JSON-RPC | JSON-RPC / REST / gRPC | OpenAPI 3.1（REST） | JSON-RPC |
| **主要用途** | 智能体到工具 | 智能体到智能体 | 智能体到智能体 | 智能体到智能体 |
| **发现机制** | 工具列表 | `/.well-known/agent-card.json` | `GET /agents`、`/.well-known/agent.yml` | `/.well-known/agent-descriptions`、DID 服务端点 |
| **身份** | 隐式（本地） | 安全方案（OAuth、mTLS） | 服务器级 | W3C DID（`did:wba`）与 E2EE |
| **审计轨迹** | 不适用 | 基础（任务历史） | TrajectoryMetadata（工具调用、推理） | 未正式规定 |
| **状态机** | 不适用 | 9 种任务状态 | 7 种运行状态 | 不适用 |
| **流式传输** | 不适用 | SSE | SSE | 与传输无关 |
| **独有特性** | 工具模式 | 智能体卡片 + 技能 | 轨迹审计记录 | 元协议协商 |
| **最适合** | 工具与数据 | 动态协作 | 受监管行业 | 跨组织信任 |
| **状态** | 稳定 | 稳定（v1.0） | 正在并入 A2A | 积极开发中 |

### 如何协同工作(Comment ils travaillent ensemble)

Ces accords ne s'interdisent pas, les systèmes d'entreprise réels utilisent simultanément plusieurs types:

```mermaid
graph TB
    subgraph org["你的组织"]
        RA[研究智能体] <-->|A2A| CA[编码智能体]
        RA -->|MCP| SS[搜索服务器]
        CA -->|MCP| GS[GitHub 服务器]
        AUDIT["所有智能体响应都携带<br/>ACP TrajectoryMetadata"]
    end

    subgraph ext["外部（通过 ANP 验证 DID）"]
        EA[外部智能体]
        PA[合作方智能体]
    end

    RA <-->|ANP + A2A| EA
    CA <-->|ANP + A2A| PA

    style org fill:#f8fafc,stroke:#334155
    style ext fill:#fef2f2,stroke:#991b1b
    style AUDIT fill:#fef3c7,stroke:#d97706
```

- **MCP**Connecter chaque organe intelligent à son outil
- **A2A** traitement de la coopération entre les intelligents internes et externes
- **ACP**En réponse à la mise en œuvre de l'accord, la Commission a décidé de mettre en place un programme de révision des données.
- **ANP**Pour des êtres intelligents qui ne sont pas sous votre contrôle, fournir une vérification d'identité.

```figure
swarm-message-bus
```

## 动手实现(Cachez-le)

### 第 1 步: type de message de base

Chaque système multi-intelligent commence par le format de message.

```typescript
import crypto from "node:crypto";

type MessageRole = "ROLE_USER" | "ROLE_AGENT";

type MessagePart =
  | { text: string }
  | { data: unknown; mediaType: string }
  | { url: string; filename: string; mediaType: string };

type TrajectoryEntry = {
  reasoning: string;
  toolName?: string;
  toolInput?: unknown;
  toolOutput?: unknown;
  timestamp: number;
};

type AgentMessage = {
  id: string;
  role: MessageRole;
  parts: MessagePart[];
  trajectory?: TrajectoryEntry[];
  replyTo?: string;
  timestamp: number;
};

function createMessage(
  role: MessageRole,
  parts: MessagePart[],
  replyTo?: string
): AgentMessage {
  return {
    id: crypto.randomUUID(),
    role,
    parts,
    replyTo,
    timestamp: Date.now(),
  };
}

function textMessage(role: MessageRole, text: string): AgentMessage {
  return createMessage(role, [{ text }]);
}
```

Attention !`MessagePart`Les données structurées sont les mêmes que celles de l'A2A et de l'ACP.`text`- Je suis là.`data`Ou `url`) a décidé de ne plus utiliser le type de morceaux.`kind`- Je suis là.`TrajectoryEntry` capturer la chaîne de réflexion, à la trajectorie des ACP

### 第 2 步:A2A 智能体卡片与注册表(A2A Carte et registre de l'agent)

Construire un mécanisme de détection des êtres intelligents conforme aux normes de la réalité A2A:

```typescript
type Skill = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  inputModes: string[];
  outputModes: string[];
};

type AgentInterface = {
  url: string;
  protocolBinding: string;
  protocolVersion: string;
};

type AgentCard = {
  name: string;
  description: string;
  version: string;
  supportedInterfaces: AgentInterface[];
  capabilities: {
    streaming: boolean;
    pushNotifications: boolean;
  };
  defaultInputModes: string[];
  defaultOutputModes: string[];
  skills: Skill[];
};

class AgentRegistry {
  private cards: Map<string, AgentCard> = new Map();

  register(card: AgentCard) {
    this.cards.set(card.name, card);
  }

  discoverBySkillTag(tag: string): AgentCard[] {
    return [...this.cards.values()].filter((card) =>
      card.skills.some((skill) => skill.tags.includes(tag))
    );
  }

  discoverByInputMode(mimeType: string): AgentCard[] {
    return [...this.cards.values()].filter(
      (card) =>
        card.defaultInputModes.includes(mimeType) ||
        card.skills.some((skill) => skill.inputModes.includes(mimeType))
    );
  }

  resolve(name: string): AgentCard | undefined {
    return this.cards.get(name);
  }

  listAll(): AgentCard[] {
    return [...this.cards.values()];
  }
}
```

Comme pour la façon de soutenir les règles de la réalité A2A, vous pouvez saisir des étiquettes de compétences, des types de MIME ou des noms de recherche intelligents.

### 第 3 步:A2A 任务生命周期(A2A Task Lifecycle)

构建完整的任务状态机:

```typescript
type TaskState =
  | "TASK_STATE_SUBMITTED"
  | "TASK_STATE_WORKING"
  | "TASK_STATE_INPUT_REQUIRED"
  | "TASK_STATE_AUTH_REQUIRED"
  | "TASK_STATE_COMPLETED"
  | "TASK_STATE_FAILED"
  | "TASK_STATE_CANCELED"
  | "TASK_STATE_REJECTED";

const TERMINAL_STATES: TaskState[] = [
  "TASK_STATE_COMPLETED",
  "TASK_STATE_FAILED",
  "TASK_STATE_CANCELED",
  "TASK_STATE_REJECTED",
];

type TaskStatus = {
  state: TaskState;
  message?: AgentMessage;
  timestamp: number;
};

type Artifact = {
  id: string;
  name: string;
  parts: MessagePart[];
};

type Task = {
  id: string;
  contextId: string;
  status: TaskStatus;
  artifacts: Artifact[];
  history: AgentMessage[];
};

type TaskEvent =
  | { statusUpdate: { taskId: string; status: TaskStatus } }
  | {
      artifactUpdate: {
        taskId: string;
        artifact: Artifact;
        append: boolean;
        lastChunk: boolean;
      };
    };

type TaskHandler = (
  task: Task,
  message: AgentMessage
) => AsyncGenerator<TaskEvent>;

class TaskManager {
  private tasks: Map<string, Task> = new Map();
  private handlers: Map<string, TaskHandler> = new Map();
  private listeners: Map<string, ((event: TaskEvent) => void)[]> = new Map();

  registerHandler(agentName: string, handler: TaskHandler) {
    this.handlers.set(agentName, handler);
  }

  subscribe(taskId: string, listener: (event: TaskEvent) => void) {
    const existing = this.listeners.get(taskId) ?? [];
    existing.push(listener);
    this.listeners.set(taskId, existing);
  }

  async sendMessage(
    agentName: string,
    message: AgentMessage,
    contextId?: string
  ): Promise<Task> {
    const handler = this.handlers.get(agentName);
    if (!handler) {
      const task = this.createTask(contextId);
      task.status = {
        state: "TASK_STATE_REJECTED",
        timestamp: Date.now(),
        message: textMessage("ROLE_AGENT", `No handler for ${agentName}`),
      };
      return task;
    }

    const task = this.createTask(contextId);
    task.history.push(message);
    task.status = { state: "TASK_STATE_SUBMITTED", timestamp: Date.now() };

    this.processTask(task, handler, message).catch((err) => {
      task.status = {
        state: "TASK_STATE_FAILED",
        timestamp: Date.now(),
        message: textMessage("ROLE_AGENT", String(err)),
      };
    });
    return task;
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  cancelTask(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task || TERMINAL_STATES.includes(task.status.state)) return false;
    task.status = { state: "TASK_STATE_CANCELED", timestamp: Date.now() };
    this.emit(taskId, {
      statusUpdate: { taskId, status: task.status },
    });
    return true;
  }

  private createTask(contextId?: string): Task {
    const task: Task = {
      id: crypto.randomUUID(),
      contextId: contextId ?? crypto.randomUUID(),
      status: { state: "TASK_STATE_SUBMITTED", timestamp: Date.now() },
      artifacts: [],
      history: [],
    };
    this.tasks.set(task.id, task);
    return task;
  }

  private async processTask(
    task: Task,
    handler: TaskHandler,
    message: AgentMessage
  ) {
    task.status = { state: "TASK_STATE_WORKING", timestamp: Date.now() };
    this.emit(task.id, {
      statusUpdate: { taskId: task.id, status: task.status },
    });

    try {
      for await (const event of handler(task, message)) {
        if (TERMINAL_STATES.includes(task.status.state)) break;

        if ("statusUpdate" in event) {
          task.status = event.statusUpdate.status;
        }
        if ("artifactUpdate" in event) {
          const update = event.artifactUpdate;
          const existing = task.artifacts.find(
            (a) => a.id === update.artifact.id
          );
          if (existing && update.append) {
            existing.parts.push(...update.artifact.parts);
          } else {
            task.artifacts.push(update.artifact);
          }
        }
        this.emit(task.id, event);
      }
    } catch (err) {
      task.status = {
        state: "TASK_STATE_FAILED",
        timestamp: Date.now(),
        message: textMessage("ROLE_AGENT", String(err)),
      };
      this.emit(task.id, {
        statusUpdate: { taskId: task.id, status: task.status },
      });
    }
  }

  private emit(taskId: string, event: TaskEvent) {
    for (const listener of this.listeners.get(taskId) ?? []) {
      listener(event);
    }
  }
}
```

Dans la réalisation de la vraie A2A  mission cycle de vie:`TASK_STATE_SUBMITTED`- Je suis là.`TASK_STATE_WORKING`- Je suis là.`TASK_STATE_INPUT_REQUIRED`, puis entre dans le terminal.`statusUpdate`Avec `artifactUpdate`事件的异步生成器, correspondant au format d'emballage de l'ESS 流承载

### Section 4 步:ACP 风格的审计轨迹(ACP-Style Audit Trail)

Pour la communication de la trace:

```typescript
type AuditEntry = {
  runId: string;
  agentName: string;
  input: AgentMessage[];
  output: AgentMessage[];
  trajectory: TrajectoryEntry[];
  status: "created" | "in-progress" | "completed" | "failed" | "awaiting";
  startedAt: number;
  completedAt?: number;
  sessionId?: string;
};

class AuditableRunner {
  private log: AuditEntry[] = [];
  private handlers: Map<
    string,
    (input: AgentMessage[]) => Promise<{
      output: AgentMessage[];
      trajectory: TrajectoryEntry[];
    }>
  > = new Map();

  registerAgent(
    name: string,
    handler: (input: AgentMessage[]) => Promise<{
      output: AgentMessage[];
      trajectory: TrajectoryEntry[];
    }>
  ) {
    this.handlers.set(name, handler);
  }

  async run(
    agentName: string,
    input: AgentMessage[],
    sessionId?: string
  ): Promise<AuditEntry> {
    const entry: AuditEntry = {
      runId: crypto.randomUUID(),
      agentName,
      input: structuredClone(input),
      output: [],
      trajectory: [],
      status: "created",
      startedAt: Date.now(),
      sessionId,
    };
    this.log.push(entry);

    const handler = this.handlers.get(agentName);
    if (!handler) {
      entry.status = "failed";
      return entry;
    }

    entry.status = "in-progress";
    try {
      const result = await handler(input);
      entry.output = structuredClone(result.output);
      entry.trajectory = structuredClone(result.trajectory);
      entry.status = "completed";
      entry.completedAt = Date.now();
    } catch (err) {
      entry.status = "failed";
      entry.trajectory.push({
        reasoning: `Error: ${String(err)}`,
        timestamp: Date.now(),
      });
      entry.completedAt = Date.now();
    }
    return entry;
  }

  getFullAuditLog(): AuditEntry[] {
    return structuredClone(this.log);
  }

  getAuditLogForAgent(agentName: string): AuditEntry[] {
    return structuredClone(
      this.log.filter((e) => e.agentName === agentName)
    );
  }

  getAuditLogForSession(sessionId: string): AuditEntry[] {
    return structuredClone(
      this.log.filter((e) => e.sessionId === sessionId)
    );
  }

  getTrajectoryForRun(runId: string): TrajectoryEntry[] {
    const entry = this.log.find((e) => e.runId === runId);
    return entry ? structuredClone(entry.trajectory) : [];
  }
}
```

Chaque fois que le système intelligent exécute, il génère un audit complet: input is what, output is what, ainsi qu'un outil complet entre les deux, utilisation et détail des étapes de suivi.

### Section 5 步:ANP 风格的身份验证(ANP-Style Identity Verification)

Construire un mécanisme d'identification et de vérification basé sur le DID:

```typescript
type VerificationMethod = {
  id: string;
  type: string;
  controller: string;
  publicKeyDer: string;
};

type DIDDocument = {
  id: string;
  verificationMethod: VerificationMethod[];
  authentication: string[];
  keyAgreement: string[];
  humanAuthorization: string[];
  service: { id: string; type: string; serviceEndpoint: string }[];
};

type AgentIdentity = {
  did: string;
  document: DIDDocument;
  privateKey: crypto.KeyObject;
  publicKey: crypto.KeyObject;
};

class IdentityRegistry {
  private documents: Map<string, DIDDocument> = new Map();

  publish(doc: DIDDocument) {
    this.documents.set(doc.id, doc);
  }

  resolve(did: string): DIDDocument | undefined {
    return this.documents.get(did);
  }

  verify(did: string, signature: string, payload: string): boolean {
    const doc = this.documents.get(did);
    if (!doc) return false;

    const authKeyIds = doc.authentication;
    const authKeys = doc.verificationMethod.filter((vm) =>
      authKeyIds.includes(vm.id)
    );

    for (const key of authKeys) {
      const publicKey = crypto.createPublicKey({
        key: Buffer.from(key.publicKeyDer, "base64"),
        format: "der",
        type: "spki",
      });
      const isValid = crypto.verify(
        null,
        Buffer.from(payload),
        publicKey,
        Buffer.from(signature, "hex")
      );
      if (isValid) return true;
    }
    return false;
  }

  requiresHumanAuth(did: string, operationKeyId: string): boolean {
    const doc = this.documents.get(did);
    if (!doc) return false;
    return doc.humanAuthorization.includes(operationKeyId);
  }
}

function createIdentity(domain: string, agentName: string): AgentIdentity {
  const did = `did:wba:${domain}:agent:${agentName}`;
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");

  const publicKeyDer = publicKey
    .export({ format: "der", type: "spki" })
    .toString("base64");

  const keyId = `${did}#key-1`;
  const encKeyId = `${did}#key-x25519-1`;

  const document: DIDDocument = {
    id: did,
    verificationMethod: [
      {
        id: keyId,
        type: "Ed25519VerificationKey2020",
        controller: did,
        publicKeyDer,
      },
      {
        id: encKeyId,
        type: "X25519KeyAgreementKey2019",
        controller: did,
        publicKeyDer,
      },
    ],
    authentication: [keyId],
    keyAgreement: [encKeyId],
    humanAuthorization: [],
    service: [
      {
        id: `${did}#agent-description`,
        type: "AgentDescription",
        serviceEndpoint: `https://${domain}/agents/${agentName}/ad.json`,
      },
    ],
  };

  return { did, document, privateKey, publicKey };
}

function signPayload(identity: AgentIdentity, payload: string): string {
  return crypto
    .sign(null, Buffer.from(payload), identity.privateKey)
    .toString("hex");
}
```

Le modèle de personnalité de l'ANP est celui qui se rapporte à la réalité: le corps intelligent possède des documents, des certifications, des clés et des clés distinctes.`IdentityRegistry`模拟 DID 解析(生产中应通过 HTTP 从智能体域名获取)

### 第 6 步:协议网关(Protocol Gateway)

Il y a quatre protocoles connectés au système unifié:

```mermaid
graph LR
    REQ[传入请求] --> ANP_V{ANP：验证 DID}
    ANP_V -->|有效| A2A_D{A2A：发现智能体}
    ANP_V -->|无效| REJECT[拒绝]
    A2A_D -->|找到| ACP_A[ACP：审计运行]
    A2A_D -->|未找到| REJECT
    ACP_A --> A2A_T[A2A：创建任务]
    A2A_T --> RESULT[任务 + 审计条目]

    style ANP_V fill:#d1fae5,stroke:#059669
    style A2A_D fill:#dbeafe,stroke:#2563eb
    style ACP_A fill:#fef3c7,stroke:#d97706
    style A2A_T fill:#dbeafe,stroke:#2563eb
```

```typescript
class ProtocolGateway {
  private registry: AgentRegistry;
  private taskManager: TaskManager;
  private auditRunner: AuditableRunner;
  private identityRegistry: IdentityRegistry;

  constructor(
    registry: AgentRegistry,
    taskManager: TaskManager,
    auditRunner: AuditableRunner,
    identityRegistry: IdentityRegistry
  ) {
    this.registry = registry;
    this.taskManager = taskManager;
    this.auditRunner = auditRunner;
    this.identityRegistry = identityRegistry;
  }

  async delegateTask(
    fromDid: string,
    signature: string,
    targetAgent: string,
    message: AgentMessage,
    sessionId?: string
  ): Promise<{ task: Task; audit: AuditEntry } | { error: string }> {
    if (!this.identityRegistry.verify(fromDid, signature, message.id)) {
      return { error: "Identity verification failed" };
    }

    const card = this.registry.resolve(targetAgent);
    if (!card) {
      return { error: `Agent ${targetAgent} not found in registry` };
    }

    const audit = await this.auditRunner.run(
      targetAgent,
      [message],
      sessionId
    );
    const task = await this.taskManager.sendMessage(targetAgent, message);

    return { task, audit };
  }

  discoverAndDelegate(
    fromDid: string,
    signature: string,
    skillTag: string,
    message: AgentMessage
  ): Promise<{ task: Task; audit: AuditEntry } | { error: string }> {
    const candidates = this.registry.discoverBySkillTag(skillTag);
    if (candidates.length === 0) {
      return Promise.resolve({
        error: `No agents found with skill tag: ${skillTag}`,
      });
    }
    return this.delegateTask(
      fromDid,
      signature,
      candidates[0].name,
      message
    );
  }
}
```

网关在一次调用中完成四件事:
1. **ANP**: par le biais de la DID 签名验证调用者身份
2. **A2A**: trouver objectif intelligent et capacité de vérification
3. **ACP**: pour le processus d'exécution du dossier d'audit
4. **A2A**Créer une mission de suivi de cycle de vie complet

### 第7 步:连接全部组件(C' est tout ensemble)

```typescript
async function protocolDemo() {
  const registry = new AgentRegistry();
  registry.register({
    name: "researcher",
    description: "Searches and summarizes findings",
    version: "1.0.0",
    supportedInterfaces: [
      {
        url: "https://researcher.local/a2a/v1",
        protocolBinding: "JSONRPC",
        protocolVersion: "1.0",
      },
    ],
    capabilities: { streaming: true, pushNotifications: false },
    defaultInputModes: ["text/plain"],
    defaultOutputModes: ["text/plain", "application/json"],
    skills: [
      {
        id: "web-research",
        name: "Web Research",
        description: "Searches the web",
        tags: ["research", "search", "summarization"],
        inputModes: ["text/plain"],
        outputModes: ["application/json"],
      },
    ],
  });
  registry.register({
    name: "coder",
    description: "Writes code from specs",
    version: "1.0.0",
    supportedInterfaces: [
      {
        url: "https://coder.local/a2a/v1",
        protocolBinding: "JSONRPC",
        protocolVersion: "1.0",
      },
    ],
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["text/plain", "application/json"],
    defaultOutputModes: ["text/plain"],
    skills: [
      {
        id: "code-gen",
        name: "Code Generation",
        description: "Generates code",
        tags: ["coding", "generation"],
        inputModes: ["text/plain", "application/json"],
        outputModes: ["text/plain"],
      },
    ],
  });

  const taskManager = new TaskManager();
  const auditRunner = new AuditableRunner();

  const researchTrajectory: TrajectoryEntry[] = [];

  taskManager.registerHandler(
    "researcher",
    async function* (task, message) {
      yield {
        statusUpdate: {
          taskId: task.id,
          status: {
            state: "TASK_STATE_WORKING" as const,
            timestamp: Date.now(),
          },
        },
      };

      researchTrajectory.push({
        reasoning: "Searching for React 19 documentation",
        toolName: "web_search",
        toolInput: { query: "React 19 compiler features" },
        toolOutput: {
          results: ["react.dev/blog/react-19", "github.com/react/react"],
        },
        timestamp: Date.now(),
      });

      researchTrajectory.push({
        reasoning: "Extracting key findings from search results",
        toolName: "doc_analysis",
        toolInput: { url: "react.dev/blog/react-19" },
        toolOutput: {
          summary:
            "React 19 compiler auto-memoizes, no manual useMemo needed",
        },
        timestamp: Date.now(),
      });

      yield {
        artifactUpdate: {
          taskId: task.id,
          artifact: {
            id: crypto.randomUUID(),
            name: "research-results",
            parts: [
              {
                data: {
                  findings: [
                    "React 19 compiler auto-memoizes components",
                    "No more manual useMemo/useCallback needed",
                    "Compiler runs at build time, not runtime",
                  ],
                  sources: ["react.dev/blog/react-19"],
                },
                mediaType: "application/json",
              },
            ],
          },
          append: false,
          lastChunk: true,
        },
      };

      yield {
        statusUpdate: {
          taskId: task.id,
          status: {
            state: "TASK_STATE_COMPLETED" as const,
            timestamp: Date.now(),
          },
        },
      };
    }
  );

  auditRunner.registerAgent("researcher", async () => ({
    output: [
      textMessage("ROLE_AGENT", "React 19 compiler auto-memoizes components"),
    ],
    trajectory: researchTrajectory,
  }));

  const identityRegistry = new IdentityRegistry();

  const coderIdentity = createIdentity("coder.local", "coder");
  const researcherIdentity = createIdentity("researcher.local", "researcher");

  identityRegistry.publish(coderIdentity.document);
  identityRegistry.publish(researcherIdentity.document);

  const gateway = new ProtocolGateway(
    registry,
    taskManager,
    auditRunner,
    identityRegistry
  );

  console.log("=== Protocol Demo ===\n");

  console.log("1. Agent Discovery (A2A)");
  const researchAgents = registry.discoverBySkillTag("research");
  console.log(
    `   Found ${researchAgents.length} agent(s):`,
    researchAgents.map((a) => a.name)
  );

  console.log("\n2. Identity Verification (ANP)");
  const message = textMessage("ROLE_USER", "Research React 19 compiler features");
  const signature = signPayload(coderIdentity, message.id);
  const verified = identityRegistry.verify(
    coderIdentity.did,
    signature,
    message.id
  );
  console.log(`   Coder DID: ${coderIdentity.did}`);
  console.log(`   Signature verified: ${verified}`);

  console.log("\n3. Task Delegation (A2A + ACP + ANP)");
  const result = await gateway.delegateTask(
    coderIdentity.did,
    signature,
    "researcher",
    message,
    "session-001"
  );

  if ("error" in result) {
    console.log(`   Error: ${result.error}`);
    return;
  }

  console.log(`   Task ID: ${result.task.id}`);
  console.log(`   Task state: ${result.task.status.state}`);
  console.log(`   Artifacts: ${result.task.artifacts.length}`);

  console.log("\n4. Audit Trail (ACP)");
  console.log(`   Run ID: ${result.audit.runId}`);
  console.log(`   Status: ${result.audit.status}`);
  console.log(`   Trajectory steps: ${result.audit.trajectory.length}`);
  for (const step of result.audit.trajectory) {
    console.log(`     - ${step.reasoning}`);
    if (step.toolName) {
      console.log(`       Tool: ${step.toolName}`);
    }
  }

  console.log("\n5. Full Audit Log");
  const fullLog = auditRunner.getFullAuditLog();
  console.log(`   Total runs: ${fullLog.length}`);
  for (const entry of fullLog) {
    const duration = entry.completedAt
      ? `${entry.completedAt - entry.startedAt}ms`
      : "in-progress";
    console.log(`   ${entry.agentName}: ${entry.status} (${duration})`);
  }
}

protocolDemo().catch((err) => {
  console.error("Protocol demo failed:", err);
  process.exitCode = 1;
});
```

## 常见故障(Ce qui ne va pas)

协议解决顺利执行的路径── production entraîne également les problèmes suivants:

**模式漂移（Schema drift）。**智能体 A 发布卡片, déclaration输出 `application/json`, mais entre les versions JSON  mode change. B  selon l'ancien format de résolution, obtenir des résultats inefficaces.`version`C'est pour cette raison.

**违反状态机约束。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `TASK_STATE_COMPLETED`status update, encore tenter de produire plus de livraison ⋅ tâche est inévitable, code sera silencieusement abandonné ⋅ mise à jour ou abandon ⋅ réaction: production`TaskManager`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `break`强制执行该规则──

**信任解析失败。**A 试试验证 B's DID, mais B's域名服务机,无法获取 DID 文档──你选择故障放行──不开,接受未验证智能体),还是故障拒绝──不闭,全部拒绝?

**轨迹膨胀。**Le système de gestion des trajets ACP est très efficace, mais sa consommation est élevée.

**发现惊群（Discovery thundering herd）。**50 个智能体 en cours de mise en œuvre`GET /agents`◊修复:为卡片缓存设置生存时间 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de vivre,TTL),错开发现间隔,或用推送式注册代替轮询 (Temps de faire une réflexion sur le sujet)

## 实际应用(Utilisez-le)

### Réellement réalisé

**A2A**Le plus mature de Google[官方规范](https://github.com/google/A2A)Dans la Fondation Linux, il existe des logiciels Python et TypeScript.

**ACP**Je suis en train de faire une mise en place d'A2A... IBM.[BeeAI 项目](https://github.com/i-am-bee/acp)La création d'un programme de remplacement ACP à la priorité REST est toutefois en train d'être adoptée par le mode A2A.

**ANP**La plus forte expérience.[社区仓库](https://github.com/agent-network-protocol/AgentNetworkProtocol)提供Python SDK(AgentConnect) ――元协议协商概念确有新意, mérite d'être pris en compte dans le cadre de la déploiement intelligent de l'organisation.

**MCP**已在阶段 13 介绍. 若需要智能体使用工具,MCP就是标准.

### 选择合适协议 (en choisissant le bon protocole)

```mermaid
graph TD
    START{智能体是否需要<br/>使用工具？}
    START -->|是| MCP_R[使用 MCP]
    START -->|否| TALK{智能体是否需要<br/>相互交流？}
    TALK -->|否| NONE[无需<br/>协议]
    TALK -->|是| AUDIT{合规是否需要<br/>审计轨迹？}
    AUDIT -->|是| ACP_R[A2A + ACP<br/>轨迹模式]
    AUDIT -->|否| ORG{所有智能体都<br/>在你的组织内？}
    ORG -->|是| A2A_R[A2A<br/>智能体卡片 + 任务]
    ORG -->|否| INFRA{是否共享<br/>基础设施？}
    INFRA -->|是| BROKER[A2A + 消息代理]
    INFRA -->|否| ANP_R[ANP + A2A<br/>DID 验证]

    style MCP_R fill:#d1fae5,stroke:#059669
    style A2A_R fill:#dbeafe,stroke:#2563eb
    style ACP_R fill:#fef3c7,stroke:#d97706
    style ANP_R fill:#f3e8ff,stroke:#7c3aed
    style BROKER fill:#e0e7ff,stroke:#4338ca
```

## 交付成果(Envoyez-le)

Le programme de formation
- `code/main.ts`: 4 types de protocoles
- `outputs/prompt-protocol-selector.md`: aider pour le système de sélection de protocoles

## 练习(Les exercices)

1. **多跳任务委派（Multi-hop task delegation）。**扩展 `TaskManager`, permet au processeur d'organes intelligents de déléguer des tâches à d'autres organismes intelligents. Le chercheur reçoit des tâches, les répartit en deux tâches spéciales, les attends, les réunit dans leur propre matériel.

2. **流式审计轨迹。**修改 `AuditableRunner`Le processus de production est en cours de développement et est en cours de développement.`AuditEntry`更新── utiliser générer audit 快照的异步生成器──

3. **DID 轮换（DID rotation）。**Pour`IdentityRegistry`增加密钥轮换──智能体应能发布更新密钥的新 DID 文档,同时维护 `previousDid`引用── le vérificateur doit accepter la signature de la clé actuelle et de la clé précédente dans un délai de grande durée──

4. **协议协商。**实现 ANP's元协议概念── deux échanges intelligents contenant le format candidat `protocolNegotiation`消息(如我支持 JSON-RPC与我偏好 REST) )                                                                                                                                                                                                                                                   `TaskManager`Ou `AuditableRunner`Il y a une autre.

5. **限流发现。**添加 `RateLimitedRegistry` emballage, selon la configuration TTL  cache carte de carte de corps intelligent,并限制每秒的发现查询数──模拟100智能体启动时互相发现的惊惊群,测量差异──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型上下文协议（Model Context Protocol，MCP） | “AI 工具协议” | 供智能体发现并使用工具的客户端-服务器协议。面向智能体到工具，而非智能体到智能体。 |
| A2A | “Google 的智能体协议” | Linux Foundation 下的智能体对等协作协议。通过智能体卡片发现，具有 9 状态任务生命周期，经 SSE 流式传输，支持 JSON-RPC、REST、gRPC 绑定。 |
| ACP | “企业智能体消息传递” | IBM/BeeAI 面向智能体运行的 REST API，带有 TrajectoryMetadata：每个响应携带完整推理链和工具调用。正在并入 A2A。 |
| ANP | “去中心化智能体身份” | 社区协议，使用 `did:wba`（DID）提供密码学身份，使用 HPKE 提供 E2EE，并为素未谋面的智能体提供 AI 驱动的元协议协商。 |
| 智能体卡片（Agent Card） | “智能体名片” | 位于 `/.well-known/agent-card.json` 的 JSON 文档，描述技能、支持的 MIME 类型、安全方案和协议绑定。 |
| 去中心化标识符（Decentralized Identifier，DID） | “去中心化 ID” | W3C 标准，提供可通过密码学验证、托管在智能体自有域名上的身份。ANP 使用 `did:wba` 方法。 |
| 轨迹元数据（TrajectoryMetadata） | “审计回执” | ACP 为每个智能体响应附加推理步骤、工具调用及其输入输出的机制。 |
| 元协议（Meta-protocol） | “智能体协商如何交流” | ANP 的做法：智能体用自然语言动态约定数据格式，再生成处理这些格式的代码。 |
| 任务（Task） | “工作单位” | A2A 的有状态对象，从提交到完成追踪工作。进入终态后不可变。 |

## 延伸阅读(Profondir la lecture)

- [Google A2A 规范（Google A2A specification）](https://github.com/google/A2A):官方规范和 SDK(v1.0.1, Fondation Linux)
- [IBM/BeeAI ACP 规范（IBM/BeeAI ACP specification）](https://github.com/i-am-bee/acp): OpenAPI 3.1  prévisions de la mise en œuvre et du suivi des données
- [智能体网络协议（Agent Network Protocol）](https://github.com/agent-network-protocol/AgentNetworkProtocol): basé sur l'identité de la DID, E2EE,
- [模型上下文协议文档（Model Context Protocol docs）](https://modelcontextprotocol.io/): MCP de l'Anthropic 规范(阶段 13 已介绍)
- [W3C 去中心化标识符（W3C Decentralized Identifiers）](https://www.w3.org/TR/did-core/): ANP Les critères de dépendance
- [RFC 9180（HPKE）](https://www.rfc-editor.org/rfc/rfc9180):ANP utilisé pour le schéma de cryptage E2EE
- [FIPA 智能体通信语言（FIPA Agent Communication Language）](http://www.fipa.org/specs/fipa00061/SC00061G.html)Le modèle de l'éducation moderne
