# A2A: o protocolo de agente a agente)

> O Google anunciou A2A em abril de 2025, e até abril de 2026, a regulamentação está localizada.https://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A é MCP(第 13 课) 横向补充:MCP é longitudinal(智能体  工具),A2A é对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越地结合MCP和A2A──Google Cloud em 20252026 anos para Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

Seu corpo inteligente precisa de mobilizar o corpo inteligente de outro sistema, como fazer? pode expor HTTP 端点、 definir o padrão JSON personalizado, e esperar que o outro entenda── cada corpo inteligente se torne uma integração personalizada──

A2A é usado para este protocolo de transferência geral de dados.

## 概念(Concept)

### Quatro elementos (Os quatro elementos)

**智能体卡片（Agent Card）。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `/.well-known/agent-card.json`JSON 文档,描述名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本) 、默认输入和输出媒体类型,以及认证要求(`securitySchemes`Com`securityRequirements`(­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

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

**任务（Task）。**工作单位, é um objeto de estado diferente do ciclo de vida:`TASK_STATE_SUBMITTED`→ `TASK_STATE_WORKING`→ `TASK_STATE_COMPLETED`- Não .`TASK_STATE_FAILED`- Não .`TASK_STATE_CANCELED` O cliente envia uma mensagem, o servidor cria essa tarefa, o cliente re-reuna consulta ou subscreve atualização.

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品带类型:每个部分携带 `text`- Não.`raw`- Não.`url`Ou `data`之一,并可标明其 `mediaType`, fazer diferentes modelos todos cidadãos iguais.

**不透明生命周期（Opaque lifecycle）。**A2A Não especifica o modo como resolver as tarefas.

### MCP/A2A 分工 ((A divisão MCP/A2A)

- **MCP**(第 13 课): Inteligência  工具── Inteligência através de JSON-RPC para ferramentas servidor read write,默认无状态──
- **A2A**O acordo é que os dois países têm um sistema inteligente que tem sua própria raciocínio.

A produção de sistemas multi-inteligentes utiliza os dois. A2A para os outros, em sua parte, utiliza o MCP  ferramentas, fazendo dois pontos de interesse claros.

### 发现流程 (fluxo de descoberta)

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

Estes são HTTP + JSON  rotas de ligação, cada pedido é transportado `A2A-Version: 1.0`❖ Em caso de erro,`SendMessage`O resultado é um resultado de uma análise de dados de um cliente.`configuration.returnImmediately`E imediatamente retoma a missão.

Também pode ser processado:`POST /message:stream`返回服务器发送事件(Servidor-Enviado Eventos,先返回 `task`, re-retorno `statusUpdate`Com`artifactUpdate`事件), e `/tasks/{id}:subscribe`Usado para reconectar tarefas no operário. Quando a tarefa entra em terminal, o fluxo de fechamento não existe.`final`- Não.

### 认证(Aut)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**OAuth2 ou não transparente令牌`httpAuthSecurityScheme`Ou `oauth2SecurityScheme`)。
- **双向 TLS（mTLS）**Organizando-se mutuamente`mtlsSecurityScheme`)。
- **API 密钥（API key）**: located request head、 querying parameter ou chave no cookie`apiKeySecurityScheme`)。

认证要求在智能体卡片中声明:`securitySchemes`命名各方案,`securityRequirements`Indicando quais são os programas que o cliente deve cumprir.

### Até 2026 já há 150 organizações (até abril de 2026)

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen) fornecer A2A 适配器──

### A2A's vantagens ((onde A2A ganha)

- **跨组织调用。**A empresa inteligente utiliza B empresa inteligente,... não há A2A, cada um precisa de um contrato de fixação...
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都 são cidadãos iguais。
- **长任务。**O ciclo de vida não transparente + rotina torna as tarefas de horas fáceis de processar.

### A2A's dificuldades (A2A está em dificuldades)

- **延迟敏感的微调用。**A2A  ciclo de vida é diferente, não é adequado para a adaptação de milímetros de corpo inteligente, deve ser usado diretamente com RPC.
- **进程内紧耦合智能体。**两者同处一个Python 进程时,A2A  HTTP 往返过繁重.
- **小团队。**                                                                                                                                                                                                                                                              

### A2A vs ACP, ANP, NLIP)

Em 2024-2026, surgiram várias regras relacionadas:

- **ACP**(IBM/Linux Foundation):A2A 前身, alcance更狭──
- **ANP**(Protocolo da Rede de Agentes):
- **NLIP**(Ecma naturale语言交互协议, Protocolo de Interação de Língua Natural, 2025 年 12 月标准化):

截至 2026 年 4 月,A2A é a maior adoção de acordos de partilha.

```figure
sw-agent-card-discovery
```

## 动手实现(Construir)

`code/main.py`Utilização `http.server`和 JSON, baseado em 1.0 HTTP+JSON 绑定实现最小A2A 服务器与客户端──服务器:

-  exposição `/.well-known/agent-card.json`- Não .
- 接收 `POST /message:send`- Não .
- 管理任务状态,
-  através `GET /tasks/{id}`- Voltar a entregar.

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`A notícia é:
- Round inquiries até terminar,
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它── você verá o processo completo: descoberta, submissão, consulta, entrega.

## 实际应用(Use It)

`outputs/skill-a2a-integrator.md`design A2A 集成: inteligência cartoons contêin­te, tarefa modelo, identificação escolha, fluxo ou rotatividade

## 交付成果(Enviá-lo)

检查清单:

- **固定规范版本。**A2A  ainda em desenvolvimento, cada `supportedInterfaces`条目都声明其  条目都声明其 `protocolVersion`, cliente é enviado`A2A-Version: 1.0`- Não.
- **幂等任务创建。**重复提交(网络重试) deve apenas produzir uma tarefa.`messageId`Vai-te embora.
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网, aplicação de normas de segurança na Web.
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(Exercícios)

1. 运行 `code/main.py`, confirmar que o cliente encontrou o servidor e não recebeu a entrega correta.
2. Por um servidor aumentar o segundo habilidade (como resumir), actualizar o cartão de inteligência, escrever em função de um tipo de habilidade de escolha de tarefas.
3.  realização `POST /message:stream`:以服务器发送事件(Servidor-Enviado Eventos) 应答(先发送 `task`, re-envio`statusUpdate`事件), e entra em terminal quando fecha o fluxo.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. Comparar a descoberta de cartões A2A com a MCP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `listTools`列举服务器能力── auto-descrição Qual é o balanço entre o corpo inteligente e a capacidade de pesquisa?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/): normas
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`Com`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): referência ao desenvolvimento e ao KDS
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1)A: MCP、ACP、A2A、ANP em relação ao
