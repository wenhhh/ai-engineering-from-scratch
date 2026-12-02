# 通信协议(İletişim Protokolleri)

> 无法说同一种语言的智能体 (Agent) değil bir takım, ama虚空喊话的陌生人──

**Type:** Build
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Lesson 16.01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 实现 MCP 工具发现调用,让智能体能使用外部服务器暴露的工具
-  A2A  Akıllı Cards ve görev noktaları oluşturun, bir akıllı Cards HTTP üzerinden diğer bir görevlendirmeye çalışsın
- MCP'yi (MCP) (A2A) (智能体间通信) (ACP) (Enterprise Auditing) ve ANP'yi (Decentralization Trust) karşılaştırın.
- Aynı sistemde bağlantı kurmak için çok sayıda protokol, akıllı vücutların MCP'yi bulma araçlarını A2A'ya gönderme görevlerini yapmasını sağlar.

## 问题(Problem)

Sistemleri birden fazla akıllı organizmaya ayırdın: araştırmacılar, düzenleyiciler, değerlendirmeciler.

İlk olarak düşüneceğimiz deneme çok doğrudan: bir parça yazıya geri dönerken, araştırmacı, bir parça yazıya geri dönerken, bir parça yazmayı başarırken, bir parça yazmayı başarırken, bir parça yazmayı başarmaz.

Bu iletişim anlaşması sorunu. Paylaşılan bir bilgi alışveriş anlaşması olmadan, çok zeki bir sistem zayıf ve denetlenemez.

AI Ekoloji, sorunları çözmek için dört protokol verdi:

- **MCP**Kullanımlı ziyaret
- **A2A**Akıllı bedenler arasında işbirliği yaparak
- **ACP**İşletme denetimi için kullanılır
- **ANP**Merkezsizliğe ve güvenceye yönelik

Bu ders bu protokolleri derinlemesine inceleyecek.

## 概念(Konsep)

### 协议全景(Prokol Manzarası)

Bu dört anlaşmayı farklı bir aşama olarak görerek, her aşama farklı bir soruya cevap verir:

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

 Onlar rekabetçi değil, farklı sorunları farklı seviyelerde çözmektedir.

### MCP (Çözüm)

阶段 13 已深入介绍 MCP──简要回顾:MCP 标准化 LLM 连接外部工具和数据源的方式──它是一种**客户端-服务器（Client-server）**协议,由智能体 (客户端) 发现并调用服务器暴露的工具──

```mermaid
sequenceDiagram
    participant Agent as 智能体（客户端）
    participant MCP1 as MCP 服务器<br/>（数据库、API、文件）

    Agent->>MCP1: 列出工具
    MCP1-->>Agent: 工具定义
    Agent->>MCP1: 调用工具 X
    MCP1-->>Agent: 结果
```

MCP**智能体到工具（Agent-to-tool）**Bilgisayarın birbirleriyle iletişim kurmasına izin vermemek için sorumlu değil.

### 智能体间协议(Agent2Agent Protokolü,A2A)

**创建者：**Google(现归 Linux Foundation 管理,名称为 `lf.a2a.v1`)
**规范版本：**1.0.1
**问题：**Özerk akıllı vücutlar birbirleriyle nasıl işbirliği yaparlar?

A2A yönünde**对等智能体协作（Peer-to-peer agent collaboration）**A2A'da diğer akıllı cihazlara bağlanacak.**智能体卡片（Agent Card）**Diğer akıllı kuruluşlar bunu bulup, görüşmeler yaparak ve görevlerini yerine getirerek kullanıyor.

#### A2A 如何工作(A2A Nasıl Çalışır)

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

#### Gerçek Akıllı Kişiler Kartı

Aşağıda gerçekte gösterilen A2A 智能体卡片,通過 `GET /.well-known/agent-card.json`提供:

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
- **技能（Skills）**Bu nedenle, bu uygulamaların tümü, kendi bilgisayarlarının ve bilgisayarlarının kullanımına yönelik olarak kullanılabilir.
- **supportedInterfaces**列出多种协议绑定──一个智能体可以同时支持JSON-RPC、REST 和 gRPC──
- **安全（Security）**机内置于卡片:`securitySchemes`Her bir programın adı,`securityRequirements`Önemli olan uygulamaların belirlenmesi.

#### 任务生命周期 (Task Hayat Çikli)

任务是A2A'nın çekirdek çalışma birimidir,                                                                                                                                                                                                                                                       `TASK_STATE_`Önceki:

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

Bütün 8 种状态如下规范也定义为哨兵值`UNSPECIFIED`, burada provinciye):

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

任务 once entering terminal state) onalmaz, artık mesaj almaz.`contextId`Yeni bir görev oluşturun.

#### 传输格式(Wire Format)

A2A JSON-RPC 2.0 kullanıyor.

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

### 智能体通信协议 (Agent İletişim Protokolü, ACP)

**创建者：**IBM / BeeAI
**规范版本：**0.2.0(OpenAPI 3.1.1)
**状态：**Linux Foundation'da A2A'ya dahil olmak üzere
**问题：**智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智

ACP**企业协议（Enterprise protocol）**                                                                                                                                                                                                                                                              **不**JSON-LD kullanıyor. OpenAPI tarafından tanımlanan doğrudan REST/JSON API'si sayesinde.**轨迹元数据（TrajectoryMetadata）**Bu cevapların her biri, bu cevapların oluşturulması için gereken detayları taşıyabilir.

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

#### AKT'de Akıllı Organlar Bulma (AKT'de Akıllı Organlar Bulma)

ACP'ler dört keşif yöntemini tanımladı:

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

**智能体清单（AgentManifest）**A2A'nın akıllı kartlarından daha basit:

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

#### 运行生命周期 (Hayat döngüsü)

Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uyg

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

#### 轨迹元数据(TrajectoryMetadata): audit轨迹(Audit Trail)

Bu, AKP'nin önemli bir farkıdır. Her haber bölümünde, akıllı bedenin ne yaptığını doğru göstermek için veri bulunur:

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

Bu, denetlenmiş endüstriler için çok değerlidir. Her cevapla birlikte kanıtlanabilir bir tavsiyede bulunur: hangi araçları kullanıldığını, hangi girişleri kullandığını, hangi çıkışları aldığını, artık kara kutu olmadığını gösterir.

AKT'nin kaynaklara ait olan destekleri**引用元数据（CitationMetadata）**- ...

```json
{
  "kind": "citation",
  "start_index": 0,
  "end_index": 47,
  "url": "https://weather.gov/sf",
  "title": "NWS San Francisco Forecast"
}
```

### 智能体网络协议(Agent Network Protocol,ANP)

**创建者：**开源社区(由高威长发起)
**仓库：** [github.com/agent-network-protocol/AgentNetworkProtocol](https://github.com/agent-network-protocol/AgentNetworkProtocol)
**问题：**Çeşitli organizasyonların akıllı organları merkezi yetkisi olmadan nasıl birbirlerine güvenirler?

ANP**去中心化身份协议（Decentralized identity protocol）**, W3C üzerinden 去中心化标识符(Decentralized Identifier,DID) 和端到端加密(End-to-end şifreleme,E2EE) 建立信任──A2A 通过已知端点发现智能体,而ANP 允许智能体使用密码学证明身份──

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

#### DID 文档的真实结构(DID Belgeler, Gerçek Yapı)

ANP 使用名为 `did:wba`(Web-Based Agent) 的自定义 DID 方法──DID `did:wba:example.com:user:alice`解析为 `https://example.com/user/alice/did.json`- ...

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
- 强制**密钥分离（Key separation）** Signalama anahtarı: Secp256k1)
- **`humanAuthorization`**Bu anahtarların kullanımı için öncelikle belirgin bir insan onayına ihtiyaç vardır.
- **`keyAgreement`**密钥用于HPKE 端到端加密(RFC 9180)。
- **service**部分链接到智能体描述文档(Agent Description) 💚

#### ANP 中的信任如何工作(ANP'de Güven Nasıl Çalışır)

ANP **不**kullanın. İncedi: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İtiraf: İt: İtiraf: İt: İtiraf: İt: İtiraf: İt: İtiraf: İt: İt: İt: İt: İt: İtiraf: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt: İt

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
2. **DID 密码学签名**验证智能体身份 (Bilişim)
3. **最小信任原则（Principle of least trust）**Sadece en az bir sınırlama veriliyor.

没有基于流言(gossip) 的信任传播或 PageRank 评分──你通过每个智能体的 DID 直接验证它──

#### 元协议协商(Meta-Protokol müzakere)

Bu ANP'nin en yeni özelliği. Farklı ekosistemlerden gelen iki akıllı vücutla karşılaştığında, önceden belirlenmiş bir veri biçimi gerekmez, doğal dille görüşülebilir:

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

智能体来回交交涉(最多10轮),直至就式达成,再动态生成处理该式的代码──状态值为 `negotiating`- Evet.`rejected`- Evet.`accepted`- Evet.`timeout`- Evet.

Bu, daha önce hiç karşılaşmamış iki akıllı vücutın, kimsenin önceden tanımladığı ortak bir modü olmadığı, kendiliğinden iletişim biçimini belirleyebildiği anlamına gelir.

### karşılaştırma, değiştirilmiştir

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

### 如何协同工作(Birlikte Nasıl Çalışırlar)

Bu anlaşmalar birbirini kapsamıyor, gerçek işletme sistemleri aynı anda çeşitli türleri kullanıyor:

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

- **MCP**Her akıllı vücut kendi aletlerine bağlanmalıdır
- **A2A**处理内外智能体 arasındaki işbirliği
- **ACP**Bu nedenle, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu, bu süreçte, bu, bu süreçte, bu, bu, bir parçası, bir parçası, bir parçası, bir parçası, bir diğer diğer diğer diğer diğer diğer, diğer diğer, diğer diğer diğer, da, diğer diğer diğer diğer diğer diğer diğer, için, bir diğer diğer diğer diğer, bir diğer, daha da, daha fazla değerlendiriyor.
- **ANP**Senin kontrolün altında olmayan akıllı bedenler için kimlik doğrulama

```figure
swarm-message-bus
```

## 动手实现(Build It)

### 第 1 步:核心消息类型(Core Mesaj Türleri)

Her çok akıllı sistem mesaj biçiminden başlar. Gerçek protokol ile kullanılan içerik türleri tanımlanır:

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

Dikkat:`MessagePart`Gerçek A2A ve ACP  kuralları ile aynı şekilde birçok modoldaki destekle­lenmektedir.`text`- Evet.`data`Ya da`url`) bölüklerin türünü karar verdi, kullanımı sona erdi.`kind`Etiketler:`TrajectoryEntry`捕获推理链,对应 ACP's TrajectoryMetadata

### 第 2 步:A2A 智能体卡片与注册表(A2A Ajan Kartı ve Kayıt)

Gerçek A2A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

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

Bu basit isimden kapasiteyi haritalama kadar çok daha zengin bir yöntemdir. Gerçek A2A 规范支持的方式 gibi, beceri etiketleri 輸入 MIME 类型或名称发现智能体──

### 第 3 步:A2A 任务生命周期(A2A görev yaşam döngüsü)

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

Gerçek A2A görev yaşam döngüsünü gerçekleştirmek için:`TASK_STATE_SUBMITTED`- Evet.`TASK_STATE_WORKING`- Evet.`TASK_STATE_INPUT_REQUIRED`Son olarak son durumuna girdi.`statusUpdate`ile`artifactUpdate`事件の異步生成器, SSE 流承载の包装形式と一致する──

### 第4 步:ACP 风格的审计轨迹(ACP-Style Audit Trail)

İletişim ve yol izleme:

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

Her akıllı vücut tarafından gerçekleştirilen her bir işlem, tam bir denetim maddesi oluşturur: giriş nedir, çıkış nedir, ve ikisi arasında tam bir araç kullanımı ve düşünme adımları tarzı.

### 第5 步:ANP 风格的身份验证(ANP-Style Kimlik Doğrulama)

DID'ye dayalı kimlik ve doğrulama mekanizması oluşturmak:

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

Bu, gerçek ANP'ye karşı bir kimlik modeli: Zeki bir vücut DID  dosyası, tanıtım, anahtar danışmanlığı ve insan yetkisi kullanımı için açıklı anahtarlara sahiptir.`IdentityRegistry`模拟 DID 解析(生产中应通过 HTTP 从智能体域名获取)

### 第 6 步:协议网关(Protocol Gateway)

Dört protokolü birleştirmek:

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

Bir kez kullanıldığında dört şey yapılır:
1. **ANP**: DID 签名验证调用者身份 (DID) ile yapılan
2. **A2A**: hedef tespit akıllı vücut并检查能力
3. **ACP**: Gelişmiş yolculuğu gerçekleştirmek için
4. **A2A**: Tam yaşam döngüsünü takip etme görevini oluşturmak

### 第7 步:连接全部组件(Wire It All Together)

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

## 常见故障 (Neler yanlış gidiyor)

协议解决顺利执行的路径──生产中还出现以下问题:

**模式漂移（Schema drift）。**智能体 A 发布卡片,声明输出 `application/json`, ama versiyonlar arasında JSON  modu değişir. B 旧形式解析,無效成果を獲得します.`version`İşte bu yüzden.

**违反状态机约束。**智能体处理器 üretimi `TASK_STATE_COMPLETED`status update, again trying to produce more delivered items── görev değişmez, kod kalıcı olarak bırakılıyor, yeniliyor veya bırakılıyor──修复:产出前检查终态──上述`TaskManager`Son halinden geçiyor.`break`Bu kuralları zorla uygulamak.

**信任解析失败。**A 试试验证 B'nin DID, ancak B'nin domen adı servis机, DID'yi elde edemiyor 文档。你选择故障放行(Fayl open,接受未验证智能体),还是故障拒绝(Fayl closed,全部拒绝)?ANP 根据最小信任原则建议故障拒绝。

**轨迹膨胀。**ACP 轨迹日志 işlevleri güçlü, ancak satışları yüksek. 200 kez yapılan çalışmalar için karmaşık akıllı kuruluşlar büyük bir denetim programı oluşturur.

**发现惊群（Discovery thundering herd）。**50 个智能体启动时同时查询 `GET /agents`▽修复:为卡片缓存设置生存时间 (TTL),错开发现间隔,或用推送式注册代替轮询──

## 实际应用(Use It)

### Gerçek gerçekleştirim (Gerçek uygulamalar)

**A2A**Google'ın en büyüğü.[官方规范](https://github.com/google/A2A)Linux Foundation'da Python ve TypeScript SDK mevcuttur.

**ACP**A2A'ya giriyorum. IBM'in.[BeeAI 项目](https://github.com/i-am-bee/acp)ACP'nin REST'in önceliği için bir alternatif oluşturulması, ancak bu süreçte verilerin kavramı A2A'da kullanılıyor.

**ANP**En güçlü deney.[社区仓库](https://github.com/agent-network-protocol/AgentNetworkProtocol)Python SDK'yi sağlamak için (AgentConnect) ⋅ Yeni bir fikir var.

**MCP**已在阶段 13 介绍──若需要智能体使用工具,MCP就是标准──

### 选择合适协议(Tam protokolü seçmek)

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

## 交付成果(Gemiş Yap)

本课产 出:
- `code/main.ts`Dört protokol modüsünün tam gerçekleşmesi
- `outputs/prompt-protocol-selector.md`: help为系统选择协议的提示词

## 练习(Eğitimler)

1. **多跳任务委派（Multi-hop task delegation）。**扩展 `TaskManager`, akıllı vücut işleyicisine diğer akıllı vücut komisyon görevlerine izin verir. Araştırmacı görevleri alır, arama ve özet görevlerini iki özel akıllı vücutla bölür, ikisini tamamlamak için bekler, sonuçları kendi teslimatlarına birleştirir.

2. **流式审计轨迹。**修改 `AuditableRunner`Bu, bir süre sonra da bir süre sonra gerçekleşecek olan bir gelişme şeklinde gerçekleşecek.`AuditEntry`更新──使用生成审计快照的异步生成器──

3. **DID 轮换（DID rotation）。**Çı`IdentityRegistry`增加密钥轮换──智能体应能发布更新密钥的新 DID 文档,同时维护 `previousDid`引用──验证人应在宽限期内同时接受当前密钥与当前一密钥的签名──

4. **协议协商。**ANP'nin iki akıllı vücut değişimi, seçim biçimini içerir.`protocolNegotiation`消息(如我支持 JSON-RPC与我偏好 REST) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) ) )  )                                                                                                                                                                                                           `TaskManager`Ya da`AuditableRunner`- Evet.

5. **限流发现。**添加 `RateLimitedRegistry` ambalaj cihazı, yapılandırılabilir TTL 缓存智能体卡查询,并限制每秒发现查询的数量──模拟100智能体启动时互相发现的惊惊群,测量差──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Google A2A 规范（Google A2A specification）](https://github.com/google/A2A):官方规范和 SDK(v1.0.1,Linux Vakfı)
- [IBM/BeeAI ACP 规范（IBM/BeeAI ACP specification）](https://github.com/i-am-bee/acp): OpenAPI 3.1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- [智能体网络协议（Agent Network Protocol）](https://github.com/agent-network-protocol/AgentNetworkProtocol)DID'nin kimliği, E2EE'nin anlaşması ve anlaşma üzerine kurulu.
- [模型上下文协议文档（Model Context Protocol docs）](https://modelcontextprotocol.io/):Antropik'in MCP 规范(阶段 13 已介绍)
- [W3C 去中心化标识符（W3C Decentralized Identifiers）](https://www.w3.org/TR/did-core/)ANP: Dependence Identity Standards
- [RFC 9180（HPKE）](https://www.rfc-editor.org/rfc/rfc9180)E2EE'nin şifreleme programına yönelik ANP:
- [FIPA 智能体通信语言（FIPA Agent Communication Language）](http://www.fipa.org/specs/fipa00061/SC00061G.html)Modern Akıllı Cilt Sözleşmesi
