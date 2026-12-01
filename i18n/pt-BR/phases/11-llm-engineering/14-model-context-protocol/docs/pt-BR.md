# 模型上下文协议(Modelo Protocolo de Contexto, MCP)

> MCP para AI hosts (Host) fornecer um acordo, para a descoberta e o uso de ferramentas, recursos e dicas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 区分 MCP 宿主、客户端(Cliente) 服务器(Servidor) 传输方式(Transporte) 和服务器原语(Servidor Primitivo) ⋅
- Construir contendo MCP 2026-07-28 requeridos dados de JSON-RPC
- Utilização `server/discover`检查版本、身份与能力──
- De ferramentas, recursos e proposições, retornarem resultados com tipo e tipo definidos de informação de cache.
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- Para o servidor escolher o estado de segurança, transmissão e aprovação.

## 问题(O problema)

Se não houver um acordo de partilha, cada anfitrião de IA deve escrever código personalizado para essas mesmas capacidades de descoberta, manipulação, erro, transmissão e autorização.

MCP reduz a matriz de integração. O servidor lança padrão de interface JSON-RPC. Os clientes que cumprem com o protocolo podem encontrar essa interface, exibir-a ao modelo ou usuário, usá-la e explicar o resultado, sem necessidade de escrever adaptadores para um servidor específico.

Há uma fronteira importante facilmente ignorada: MCP  padronização é comunicação ⋅ não determina qual ferramenta deve ser utilizada, não tornará o conteúdo incrível seguro, nem transformará o pedido sem estado em um estado de aplicação permanente ⋅ estas decisões são ainda da responsabilidade do seu hospedeiro e servidor ⋅

## 概念(O conceito)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(Os três servidores primitivos)

1. **工具（Tools）**É possível fazer uma operação. Cada ferramenta tem um nome:
2. **资源（Resources）**É conhecido como  através de URI 寻址且可供客户端读取的内容──
3. **提示词（Prompts）**É um modelo reutilizável que o hospedeiro pode mostrar ao usuário.

O host é uma aplicação de IA. Um cliente MCP dentro do host e um servidor comunicam.

### 无状态请求取代握手 (Respeitações sem estado substituem o aperto de mão)

MCP 2026-07-28 移除了 `initialize`和 `notifications/initialized`, também removeu o protocolo de sessão (sessão) ⋅ cada pedido está em`params._meta`Por exemplo, a descrição de um texto em inglês é:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {
        "name": "lesson-client",
        "version": "1.0.0"
      }
    }
  }
}
```

协议版本和客户端能力是必需项, recomendação de simultaneamente fornecer a qualidade de cliente.`_meta`、缺少必需字段或必需字段类型错误, todos pertencem ao formato err err errô, retornar inefficientes`-32602`)──Formação correta mas o servidor não suporta a versão`UnsupportedProtocolVersionError`(`-32022`O servidor não precisa recuperar o registro de negociação anterior, já pode processar as solicitações válidas.

Não-estado não significa que a aplicação nunca pode manter o estado, mas diz que o estado não pode se esconder em MCP  ligação ou `Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄 (Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每个请求仍必须检查授权──

### 发现与版本选择(Descoberta e seleção de versões)

Cada servidor moderno é realizado.`server/discover`, que resultou em publicação de versão apoiada, capacidade e servidor:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {},
      "resources": {},
      "prompts": {}
    },
    "ttlMs": 3600000,
    "cacheScope": "public",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "demo-server",
        "version": "1.0.0"
      }
    }
  }
}
```

O cliente pode usar diretamente outros métodos e processar erros de versão, mas descobrir que a operação faz com que a capacidade de exibição e seleção de versão fique clara.`-32022`de `UnsupportedProtocolVersionError`△ seus dados contêm servidor`supported`, e a versão modificada rejeitada`requested`- Não.

Em estándares de entrada e saída de estúdio,`server/discover`探测──发现结果,或可识别的现代错误 (por exemplo)`UnsupportedProtocolVersionError`), tudo indica que é um servidor moderno. Para não reconhecer erros ou ultra-hora de resposta ao protocolo moderno, permite-se voltar para 2025-11-25 `initialize`流程──o comportamento da versão antiga pertence ao código兼容, e não ao padrão padrão do protocolo moderno──

### 显式结果(Os resultados são explícitos)

2026-07-28 Todos os resultados do acordo central têm resultados .`resultType`- Não .

- `complete`Expressão operação já concluída.
- `input_required`Expressão do servidor precisa passar por várias rotas de volta de pedido (Multi Round-Trip Requests) mode re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re`tools/call`- Não.`resources/read`Ou `prompts/get`- Volta para trás.

对于省略 `resultType`Como resultado da versão anterior, o cliente deve ser visto como concluído.

 servidor deve estar em cada resultado `_meta`Contém`io.modelcontextprotocol/serverInfo` Esta identidade é declarada por um servidor, para exibir 日志 record e fazer análises, e não para tomar decisões de segurança.

Lista e leitura resultados também transportar `ttlMs`Com`cacheScope` De certeza`tools/list`排序配合新鲜度提示, fazer o cliente capaz de encontrar resultados seguros de cache,并提高提示词缓存 (Prompt Cache) 稳定性.`cacheScope: public`允许共享缓存;`private`O seu alcance será limitado a nível de uso.

### 线上消息格式与传输 (O formato de fio e transporte)

MCP  através de estúdio ou HTTP Streamable HTTP)传输 JSON-RPC 2.0──

- Pelicula incluem`jsonrpc`- Não.`id`- Não.`method`和 `params`- Não.
- 响应包含匹配                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `id`, bem como `result`Ou `error`- Não.
- 通知(Notificação) 没有 `id`Não espero resposta.

现代 Streamable HTTP 暴露一个接受 POST的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON对象,或一个限于该请求、以最终响应结束的服务器发送事件(Server-Sent Events,SSE)流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立的MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`Ou `Last-Event-ID`重放(Replay)。长时间持续的变更通知使用 `subscriptions/listen`POST, sua resposta como SSE 流保持開啟──

### 无需服务器主动发起请求的客户端输入(Inpútua do cliente sem solicitações iniciadas pelo servidor)

旧修订版允许服务器通过流发送 `sampling/createMessage`- Não.`roots/list`Ou `elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会回归`resultType: input_required`,并至少包含 `inputRequests`Ou `requestState`之一── 客户端收集所请求的输入, usando o novo ID JSON-RPC 和对应的 `inputResponses`重试原方法; se fornecido `requestState`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`inputRequests`, Re-tentar em tempo de espera`inputResponses`- Não.

根目录(roots)、采样(Sampling) 和日志(Logging) função ainda pode ser usada, mas já foi abandonada, portanto, a nova implementação não deve adotá-los──现有 Roots或 Sampling 请求在 MRTR 的 `inputRequests`In-transmissão, absolutamente incapaz de ser um servidor independente até o cliente JSON-RPC solicitações.

```figure
mcp-nxm-collapse
```

## 动手构建(Construir)

### 第 1 步:注册服务器接口 (registrar uma superfície de servidor)

Apesar das alterações no contrato de solicitação, o registro é muito simples:

```python
server = MCPServer("demo-server")

@server.tool(
    "add",
    "Add two integers.",
    {
        "type": "object",
        "properties": {
            "a": {"type": "integer"},
            "b": {"type": "integer"}
        },
        "required": ["a", "b"]
    }
)
def add(a: int, b: int) -> dict:
    return {"sum": a + b}
```

随课程提供 `code/main.py`实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (envelope) 实现实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装的信息封装 (envelope) 实现实现实现实现协议处理交付给SDK――而不是把协议处理交付给SDK――

### 第 2 步:为每个请求附加元数据(anunciar metadados a cada pedido)

```python
def request(method, params=None):
    body_params = dict(params or {})
    body_params["_meta"] = {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
            "name": "demo-client",
            "version": "1.0.0"
        }
    }
    return {
        "jsonrpc": "2.0",
        "id": 1,
        "method": method,
        "params": body_params
    }
```

Não deixe que este valor de dados esteja presente em objetos conectados. O servidor irá testá-lo em cada pedido.

### 第 3 步:可在列举前执行发现 (opcionalmente descobrir antes da listagem)

调用 `server/discover`, seleccionar a versão apoiada, re-re-utilizar `tools/list`Se já conheces a versão não podes processá-la.`-32022`, também pode ser usado diretamente .`tools/list`- Não.

演示按名称排序返回工具列表,并附加 `ttlMs`- Não.`cacheScope`- Não.`resultType`和服务器身份──工具调用返回已完成且不可缓存的结果, pois sua saída pode depender do estado atual──

### 第 4 步:将同一请求映射到HTTP(mapa da mesma solicitação para HTTP)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `tools/call`POST incluindo com JSON-RPC Peliculão para responder a pedido:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`As petições devem ser`_meta`Uma versão de acordo.`Mcp-Method`, e com`method`Um pouco.`tools/call`- Não.`resources/read`和 `prompts/get`需要 `Mcp-Name`, cujo valor deve ser diferente de equiparamento nomeação, recurso URI ou indicação de nome de palavra.`-32020`de `HeaderMismatch`- Não.

### 第 5 步: implementar medidas de segurança fora do estado do protocolo

- Para cada HTTP Solicitações de Licenciamento e Público (Public)
- A partir de agora, o servidor local será ligado ao local host e será transmitido através do HTTP.`Origin`- Não.
- Marcação de instrumentos para modificação do estado`destructiveHint: true`,并要求宿主批准──
- 显式传递目录和文件范围, não depende das raízes abandonadas.
- O recurso e a ferramenta de saída são considerados dados incríveis.
- Utilize stdio 时,将标准输出(stdout) especializado em JSON-RPC; diagnóstico informações

## Use It)

Em Buscar:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

Primeiro relatório de trabalho`2026-07-28`de `demo-server` Então, inspecção `MCPClient.request`Vai ser reedificado para cada vez .`_meta`❖ Mover os dados de uma solicitação, observador servidor rejeita-o ❖

## 交付成果(Enviá-lo)

`outputs/skill-mcp-server-designer.md`Transformar o domínio de negócios em MCP sem estado 设计――其验收门要求具备发现结果、逐请求元数据策略、顺序确定并包含缓存信息的列表、显然状态句柄、传输请求头、授权和审批规则――

## Continuar a mergulhar profundamente no MCP

Este curso apresenta um protocolo modelo.

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md) abrangendo o modo de entrada fechado, o conteúdo estruturado, o modo de produção de dados, a opacidade das páginas, a plena autorização, bem como a distinção entre erros de protocolo e erros no domínio das ferramentas.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(Idempotency)、背压(Backpressure)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、制品来源、不可变版本固定、运行时漂移、Registro 状态、准入证据和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)incluem amostras de ouro e registros de comunicação de antitempos  estrita distinção de protocolo versão 

Quando o servidor atravessar a equipa ou a fronteira de confiança, por favor, aprenda estes cursos em ordem.

## 练习(Exercícios)

1. 添加 `subtract`工具,确认 `tools/list`Ainda segundo a letra.
2. 移除协议版本键,验证返回无效参数(Params inválidos,`-32602`)──Reenvio em formato de versão válida mas não apoiada `2025-11-25`,验证返回 `-32022`, confirmam`requested`回传该修订版本,并从 `supported`中选择版本──
3. Para criar operações adicionar servidor gerado `draftId`, então, exigir uma operação nova deve levar esse parâmetro. Explicar por que é o estado de aplicação, e não o acordo.
4. Retorno do usuário necessária para confirmar`input_required` Usar um novo ID `inputResponses`条目和原样  条目 e origem`requestState`重试原调用, não construir servidor automático para o cliente JSON-RPC
5. 勾勒兼容两时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应, apenas se houver erros ou ultra-horais não reconhecíveis permitidos para retornar `initialize`- Não.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型上下文协议（MCP） | “LLM 的工具协议” | 用于服务器发现、工具、资源、提示词和扩展的 JSON-RPC 协议 |
| 宿主（Host） | “AI 应用” | 拥有模型和 UI，并挂载一个或多个 MCP 客户端 |
| 客户端（Client） | “连接器” | 代表宿主使用 MCP 与一个服务器通信 |
| 无状态 MCP（Stateless MCP） | “没有会话” | 每个请求携带版本和能力；协议状态不以连接为键保存 |
| `server/discover` | “能力探测” | 公布版本、能力和身份的必需服务器方法 |
| `resultType` | “结果状态” | 将结果标记为 `complete` 或 `input_required` |
| 状态句柄（State handle） | “工作流 ID” | 服务器生成、作为普通参数传递的应用标识符 |
| 可流式 HTTP（Streamable HTTP） | “远程传输” | 一个 POST 端点，返回 JSON 或限定于请求的 SSE 响应 |
| 多轮往返请求（MRTR） | “询问并重试” | 将输入请求嵌入结果，然后重试原操作 |

## 延伸阅读(Ler mais)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
