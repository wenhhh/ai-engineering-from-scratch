# A2A: el protocolo de agente a agente)

> Google anunció A2A en abril de 2025; hasta abril de 2026, la normativa se encuentra en elhttps://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A es MCP(第 13 课) 横向补充:MCP es longitudinal(智能体  工具),A2A es对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越多地结合MCP和A2A──Google Cloud en 20252026 años para Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

Su cuerpo inteligente necesita utilizar el cuerpo inteligente de otro sistema, ¿cómo hacerlo? puede exponer HTTP 端点、 definir el modelo JSON personalizado, y esperar que el otro lo entienda―

A2A es utilizado para este protocolo de transmisión general de la red. El estándar de descubrimiento, modelo de tareas, transmisión y entrega de objetos.

## 概念(Concepto)

### Cuatro elementos (Los cuatro elementos)

**智能体卡片（Agent Card）。** en el`/.well-known/agent-card.json`El documento JSON describe nombre, habilidades,`supportedInterfaces`(端点 URL、协议绑定、协议版本) 、默认输入和输出媒体类型,以及认证要求(`securitySchemes`Con`securityRequirements`(¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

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

**任务（Task）。**工作单位, es un objeto de estado diferente con un ciclo de vida:`TASK_STATE_SUBMITTED`¿ Qué es esto ?`TASK_STATE_WORKING`¿ Qué es esto ?`TASK_STATE_COMPLETED`- ¿ Qué ?`TASK_STATE_FAILED`- ¿ Qué ?`TASK_STATE_CANCELED` Cliente envía una noticia, servidor crea la tarea, cliente vuelve a consultar o actualizar suscripciones.

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品带类型:每个部分携带 `text`¿Qué es esto?`raw`¿Qué es esto?`url`O `data`之一,并可标明其 `mediaType`, hacer diferentes modelos todos ciudadanos iguales.

**不透明生命周期（Opaque lifecycle）。**A2A no especifica el modo de resolver las tareas.

### MCP/A2A 分工(La división MCP/A2A)

- **MCP**(第 13 课): Inteligente cuerpo  工具── Inteligente cuerpo a través de JSON-RPC para el servidor de herramientas
- **A2A**: Inteligente  Inteligente  Por el contrario, ambos tienen sus propias ideas.

Produce sistemas multi-inteligentes que utilizan ambos sistemas simultáneamente.

### 发现流程 (flujo de descubrimiento)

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

Estos son HTTP + JSON  enlazados en el camino, cada solicitud se lleva `A2A-Version: 1.0`En el caso de la seguridad,`SendMessage`Se bloqueará hasta que la tarea entre en estado final o interrupción, por lo que se establecerá la configuración de la ronda de clientes.`configuration.returnImmediately`¡Equipo de trabajo!

También se puede procesar:`POST /message:stream`返回服务器发送事件(Servidor-Enviado Eventos,先返回 `task`, vuelve .`statusUpdate`Con`artifactUpdate`事件), y `/tasks/{id}:subscribe`Usado para volver a conectar tareas en el operativo. Cuando las tareas entran en el terminal, el operativo se cierra.`final`标志──

### 认证(Auto)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 o no transparente令牌`httpAuthSecurityScheme`O `oauth2SecurityScheme`)。
- **双向 TLS（mTLS）**: organizarse mutuamente como`mtlsSecurityScheme`)。
- **API 密钥（API key）**: se encuentra en la página de solicitud, en la página de consulta o en la cookie`apiKeySecurityScheme`)。

认证要求在智能体卡片中声明:`securitySchemes`命名各方案,`securityRequirements`Indicando qué soluciones deben cumplirse los clientes.

### Para el 2026 ya habrá 150 organizaciones más para abril de 2026)

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework也支持,多数主要框架(LangGraph、CrewAI、AutoGen) proporcionar A2A 适配器──

### A2A tiene ventajas (A2A gana)

- **跨组织调用。**A company intelligent body调用 B company intelligent body── no hay A2A, cada uno necesita un acuerdo de personalización──
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都 es un ciudadano igual。
- **长任务。**La transparencia del ciclo de vida + la rotación hace que las tareas de horas sean fáciles de manejar.

### A2A 的困难场景(Donde A2A lucha)

- **延迟敏感的微调用。**A2A  ciclo de vida es diferente, no se adapta a la adaptación de los cuerpos inteligentes de mil segundos, debe utilizarse directamente con RPC.
- **进程内紧耦合智能体。**两者同处一个Python 进程时,A2A  HTTP 往返过繁重.
- **小团队。**规范有实际开销, puramente interno inteligentes no necesariamente necesita ser tan formal.

### A2A vs ACP, ANP, NLIP)

En el período 2024-2026 se han establecido varias normas relacionadas:

- **ACP**(IBM/Linux Foundation):A2A 前身, alcance más estrecho
- **ANP**(Protocolo de red de agentes): enfoque en la detección, descentralización y prioridad.
- **NLIP**(Ecma naturale语言交互协议, Protocolo de Interacción de Lenguaje Natural, 2025: 12 月标准化):

截至 2026 年 4 月, A2A es el más utilizado de los pactos de parentesco.

```figure
sw-agent-card-discovery
```

## 动手实现(Construirlo)

`code/main.py`Uso `http.server`Y JSON, basado en 1.0 HTTP+JSON  Binding implementar el mínimo A2A  servidor y cliente.

-  exposición `/.well-known/agent-card.json`¿ Qué ?
- 接收 `POST /message:send`¿ Qué ?
- 管理任务状态,
-  Por el `GET /tasks/{id}`返回交付物品── en el mismo lugar.

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`La noticia,
- Runa de preguntas hasta que se complete,
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它── usted verá el proceso completo: encontrar, enviar, hacer consultas, entregar objetos──

## 实际应用(Use It)

`outputs/skill-a2a-integrator.md`设计 A2A 集成: inteligentes carteles contenido 任务模式 认证选择 流式或轮询

## 交付成果(Envío)

检查清单:

- **固定规范版本。**A2A  sigue en desarrollo, cada uno `supportedInterfaces`条目都声明其                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `protocolVersion`, cliente entonces envío `A2A-Version: 1.0`¿Qué es eso?
- **幂等任务创建。**重复提交(网络重试) sólo debe producirse una tarea.`messageId`¿Qué pasa?
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网, aplicación de las normas de seguridad web.
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirma que el cliente ha encontrado que el servidor no ha recibido la entrega correcta.
2. Por lo tanto, el servidor según las partes de la información se ejecuta en el modo en que se utiliza.
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `POST /message:stream`:以服务器发送事件(Servidor-Enviado Eventos) 应答(先发送 `task`, re-enviar`statusUpdate`事件), y entrar en terminal cuando cierra el flujo. ¿Cómo debe cambiar el cliente?
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. Comparar la tarjeta de A2A con la tarjeta de MCP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `listTools`¿Qué balance hay entre la capacidad del servidor y la capacidad de investigación?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)El código de la ley
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`Con`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): en referencia a la realización y el KDS
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1)Por ejemplo, el consumo de energía en el mercado de la Unión Europea (UAE) se reduce a un 50% en el período de referencia.
