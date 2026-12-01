# 模型上下文协议(Modelo de Protocolo de Contexto, MCP)

> MCP para AI hosthost (host) proporcionar un único protocolo, para el descubrimiento y la utilización de herramientas, recursos y sugerencias.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分 MCP 宿主、客户端(Cliente)、服务器(Servidor)、传输方式(Transporte) y服务器原语(Servidor Primitivo)。
- Construir que contenga MCP 2026-07-28 requerido para los datos de JSON-RPC
- Uso `server/discover`检查版本、身份与能力── también se puede utilizar para la evaluación de los datos.
- De los instrumentos, recursos y sugerencias, los resultados de la información de caché son de tipo y tipo definidos.
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- Por el servidor seleccionar el estado de seguridad, transmisión y aprobación de los límites.

## 问题(El problema)

Su aplicación necesita funciones de consulta de base de datos, operaciones de calendario y lectura de documentos. Si no hay un acuerdo compartido, cada anfitrión de IA debe escribir código personalizado para estas mismas capacidades.

MCP se ha reducido a esta matriz de integración. El servidor ha publicado un estándar de interfaz JSON-RPC. Los clientes que cumplen con el protocolo pueden encontrar esa interfaz, mostrarla al modelo o usuario, utilizarla y explicar el resultado, sin necesidad de escribir adaptadores para un servidor específico.

Hay un límite importante fácilmente ignorado: MCP  Estandarización es comunicación ⋅ no decide qué herramientas se deben utilizar, no hará que el contenido de confianza sea seguro, ni convertirá la solicitud de no estado en un estado de aplicación permanente ⋅ Estas decisiones siguen siendo responsabilidad de su anfitrión y servidor ⋅

## 概念(El concepto)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(Los tres servidores primitivos)

1. **工具（Tools）**Es un movimiento que se puede utilizar. Cada herramienta tiene un nombre, un descriptor, un esquema de JSON.
2. **资源（Resources）**Es un nombre, por medio de URI 寻址且可供客户端读取的内容──
3. **提示词（Prompts）**Es un modelo de uso repetible que el anfitrión puede mostrar al usuario.

宿主就是AI 应用──un cliente MCP dentro del host y una comunicación de servidor──传输层 entre ambos lleva mensajes JSON-RPC 消息──

### 无状态请求取代握手(Las solicitudes sin estado reemplazan el apretón de manos)

MCP 2026-07-28 移除了 `initialize`Y `notifications/initialized`, también se ha eliminado el protocolo de sesiones (sesión) ⋅ cada solicitud está en `params._meta`En el siguiente texto se explica lo que se requiere de esta solicitud:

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

协议版本和客户端能力是必需项, sugerir al mismo tiempo proporcionar la identidad de cliente.`_meta`、 falta de elementos necesarios o elementos necesarios tipo de error, todos pertenecen a formato error, regresar sin efectos`-32602`)──Formación correcta pero el servidor no respalda la versión `UnsupportedProtocolVersionError`(El artículo`-32022`El servidor no necesita recuperar el registro de consulta anterior, ya que puede procesar las solicitudes válidas.

无状态 no significa que la aplicación nunca pueda mantener el estado, sino que el estado no puede ocultarse en MCP 连接或 `Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄(Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每请求仍必须检查授权──

### 发现与版本选择(Descubrimiento y selección de versiones)

Cada servicio moderno se realiza.`server/discover`, que se publicó como versión compatible, capacidad y servidor:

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

客户端 puede recurrir directamente a otros métodos y tratar errores de versión, pero descubrir que la operación hace que la capacidad de mostrar y seleccionar versiones sea evidente.`-32022`de la `UnsupportedProtocolVersionError`△ sus datos contienen servidor`supported`, y la versión modificada rechazada`requested`¿Qué es eso?

En el estándar de entrada y salida de estudio, el uso de los clientes de dos épocas`server/discover`探测──发现结果,或可识别的现代错误 (por ejemplo) `UnsupportedProtocolVersionError`), todo indica que este es el servidor moderno.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `initialize`流程──la vieja versión del comportamiento pertenece al código兼容, y no al método estándar del protocolo moderno──

### 显式结果(Los resultados son explícitos)

2026-07-28 Cada resultado del acuerdo central tiene resultados .`resultType`¿Qué es esto ?

- `complete`Se ha completado la operación.
- `input_required`El servidor necesita realizar una re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-`tools/call`¿Qué es esto?`resources/read`O `prompts/get`- ¡Vuelve a hacerlo!

对于省略  por el que se trata`resultType`El resultado de la versión anterior, el cliente debe ser visto como terminado.

 servidor debe en cada resultado `_meta`Encuentra`io.modelcontextprotocol/serverInfo` Esta identidad es declarada por el servidor, para mostrar 日志记录和调试, y no para tomar decisiones de seguridad.

列表和读取结果 también llevar `ttlMs`Con`cacheScope` de seguridad`tools/list`排序配合新鲜度提示, hacer que el cliente pueda encontrar resultados seguros de caché,并提高提示词缓存 (Prompt Cache) 稳定性.`cacheScope: public`允许共享缓存;`private`Se utilizará el alcance limitado en el uso en el texto siguiente.

### 线上消息格式与传输 (el formato de cable y el transporte)

MCP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

- Pío que incluya`jsonrpc`¿Qué es esto?`id`¿Qué es esto?`method`Y `params`¿Qué es eso?
- 响应含匹配                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `id`, así como`result`O `error`¿Qué es eso?
- 通知(Notificación)没有 `id`No esperamos respuesta.

现代 Streamable HTTP 暴露一个接受 POST的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON对象,或一个限于该请求、以最终响应结束的服务器发送事件(Server-Sent Events,SSE)流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立的MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`O `Last-Event-ID`重放(Replay)。长时间持续的变更通知使用 `subscriptions/listen`POST, su respuesta como SSE 流保持开放──

### 无需服务器主动发起请求的客户端输入(Inputs del cliente sin solicitudes iniciadas por el servidor)

旧修订版允许服务器通过流发送 `sampling/createMessage`¿Qué es esto?`roots/list`O `elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会回归`resultType: input_required`,并至少包含 `inputRequests`O `requestState`之一──客户端收集所请求的输入, utilizando el nuevo ID JSON-RPC 和对应的 `inputResponses`重试原方法; si se ofrece `requestState`, entonces se transmite su valor.`inputRequests`, volver a intentarlo`inputResponses`¿Qué es eso?

根目录(Roots)、采样(Sampling) 和日志(Logging) función todavía se puede utilizar, pero ya ha sido abandonada, por lo tanto, la nueva realización no debe adoptarlos──现有 Roots或 Sampling 请求在 MRTR 的 `inputRequests`Introducción, absolutamente imposible como servidor independiente hasta el cliente JSON-RPC Pedido.

```figure
mcp-nxm-collapse
```

## 动手构建(Construirlo)

### Sector de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de

                                                                                                                                                                                                                                                              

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

随课程提供 `code/main.py`实现 también registró recursos y sugerencias.

### Sección 2: Para cada solicitud adjuntar datos (metadatos)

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

No sólo mantenga este valor de datos en el objeto conectado. El servidor lo probará en cada solicitud.

### Sección 3: Puede realizarse antes de la listación

调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `server/discover`, seleccionar la versión de apoyo, volver a utilizar `tools/list`Si ya sabes la versión no se puede tratar.`-32022`, también puede ser directamente adaptado `tools/list`¿Qué es eso?

演示按名称排序返回工具列表,并附加 `ttlMs`¿Qué es esto?`cacheScope`¿Qué es esto?`resultType`Y el servidor como un servidor.

### 第 4 步:将同一请求映射到HTTP(mapa la misma solicitud a HTTP)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `tools/call`POST contenido con JSON-RPC petición de objeto para responder a la petición:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`La petición debe estar`_meta`Enlace de la versión. Cada JSON-RPC petición debe incluir`Mcp-Method`, y con`method`Sólo un poco.`tools/call`¿Qué es esto?`resources/read`Y `prompts/get`需要  necesidad`Mcp-Name`, su valor debe ser diferente de la combinación de herramientas, nombre de recurso URI o nombre de palabra de la información.`-32020`de la `HeaderMismatch`¿Qué es eso?

### Sección 5 步: Implementar medidas de seguridad fuera del estado del protocolo

- Para cada HTTP Solicitud de la Autoridad y el público (Audiencia)
- Se puede conectar el servidor local a un host local y hacer un análisis de HTTP en streaming.`Origin`¿Qué es eso?
- Para la modificación del estado de la herramienta de marcado `destructiveHint: true`,并要求主批准──
- 显式传递目录和文件范围, no depende de las raíces abandonadas.
- Los recursos y herramientas de producción se consideran datos increíbles.
- Utilización de estudio 时,将标准输出(stdout) especializado en JSON-RPC; diagnóstico de información

## Usar el método

En el libro de clases:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

Primera línea debe reportarse`2026-07-28`de la `demo-server` Luego inspeccion `MCPClient.request`Se reutiliza para cada reedificación.`_meta` Mover los datos de una solicitud, el servidor de observación lo rechazó.

## 交付成果(Envío)

`outputs/skill-mcp-server-designer.md`Convierte el ámbito de negocio en un MCP sin estado 设计── sus recepciones  Requisito de tener resultados detectados ‧ estrategias de datos por solicitud ‧ orden determinado y contenido de la lista de información de caché ‧ expreso estado de la dirección ‧ transmisión de la solicitud ‧ autorización y aprobación ‧ reglas ‧

## Continuar en profundidad en el MCP (continuar con el MCP Deep Dive)

Este curso presenta el protocolo modelo. La etapa 13 se dividirá en cuatro fronteras de producción en cursos independientes de construcción y verificación:

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md) abarcar el modelo de entrada cerrado, el contenido estructurado, la diferencia entre los errores de protocolo y los errores de herramienta en el ámbito de los datos de base, la opacidad de las páginas, la plena autorización, y la
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(Idemotency)、背压(Backpressure)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、产品来源、不可变版本固定、运行时漂移、Registro 状态、准入证据和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)incluye muestras de oro y registros de comunicación de antisequio  versiones de protocolo de distinción estricta  periodes  SDK  diferencias de prueba  ejemplares  desagreción  salud  y publicación  roll

Cuando el servidor cruce el equipo o la frontera de confianza, por favor, aprenda estos cursos en orden.

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `subtract`工具, confirmación `tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(Params inválido,`-32602`)¬Reenvío en formato correcto pero no soportado `2025-11-25`,验证返回 `-32022`, confirmar `requested`回传该修订版本,并从 `supported`La versión de la selección.
3. Para crear operaciones añadir servidores generados `draftId`, entonces se requiere una operación actualizada debe llevar el parámetro. Explicar por qué es el estado de aplicación, y no el acuerdo.
4. Desde la necesidad de confirmación del usuario herramienta de regreso `input_required` Usar una nueva identificación  uno `inputResponses`条目和原样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `requestState`重试原调用, no se autoconstruye el servidor hasta el cliente JSON-RPC de la solicitud.
5. 勾勒兼容两个时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应, sólo se permite regresar en caso de que aparezca un error o una sobresaída de tiempo.`initialize`¿Qué es eso?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
