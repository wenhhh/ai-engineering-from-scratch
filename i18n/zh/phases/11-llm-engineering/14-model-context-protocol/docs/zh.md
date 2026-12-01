# 模型上下文协议 (模型文本协议,MCP)

> 作为AI主机,MCP提供统一协议,用于发现和调用工具,资源和提示词――2026-07-28 修订版使该协议无状态:能力与版本上下文随着每个请求传递,而不再依赖于连接的握手.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 区分 MCP 宿主、客户端(客户) 、服务器(服务器) 、传输方式(运输) 和服务器原语(服务器原始) 。
- 构建包含MCP 2026-07-28所需的元数据的JSON-RPC 请求.
- 使用 `server/discover`检查版本、身份与能力──
- 从工具、资源和提示词返回具有明确类型和缓存信息的结果.
- 解释现代无状态MCP 如何与手握时代的服务器互操作――
- 为服务器选择安全状态,传输和审批边界.

## 问题问题问题

您的应用需要数据库查询,日历操作和文件阅读功能. 如果没有共享协议,每个AI主机都必须为这些相同的能力编写定制的发现,调用,错误,传输和授权接码.

协议符合的客户端可以发现该接口,将其展示给模型或用户,调用并解释结果,而无需针对特定服务器编写适配器 (Adapter) .

有一个重要边界很容易被忽视:MCP 标准化是通信. 它不决定哪个工具应调用,不会使不可信的内容变得安全,也不会使无状态请求变成持久的应用状态. 这些决策仍然由您的宿主和服务器负责.

## 概念:概念

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(三个服务器原始人)

1. **工具（Tools）**是可调用动作──每个工具都名称、描述、JSON Schema 输入和处理函数(Handler)。
2. **资源（Resources）**通过URI寻址可供客户端读取的内容.
3. **提示词（Prompts）**是主机可向用户展示的可复用模板.

宿主就是AI应用. 宿主内部的一个MCP客户端和一个服务器通信.

### 无状态请求取代握手(无状态请求取代握手)

移除了`initialize`和 `notifications/initialized`会议也移除了协议级会议.`params._meta`中携带解释该请求所需的上下文:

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

协议版本和客户端能力是必需项,建议同时提供客户端身份――缺少`_meta`、缺少必需字段或必需字段类型错误,都属于格式错误,返回无效参数(不有效参数,`-32602`字符串会返回 服务器不支持的版本`UnsupportedProtocolVersionError`(`-32022`服务器无需恢复前面的协商记录,就能处理有效请求.

无状态并不意味着应用永远无法维护状态,而是说状态不能隐藏在MCP 连接或`Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄 (Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每个请求仍必须检查授权──

### 发现与版本选择 (发现和版本选择)

每个现代服务器都实现了`server/discover`结果公布支持版本,能力和服务器身份:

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

客户端可以直接调用其他方法并处理版本错误,但发现操作使显示能力和版本选择变得明确.`-32022`的`UnsupportedProtocolVersionError`△其数据包含服务器修订版本数组 `supported`已被拒绝的修改版`requested`,我知道.

在标准输入输出 (studio) 传输上,兼容两个时代的客户端使用`server/discover`探测――发现结果,或可识别的现代错误`UnsupportedProtocolVersionError`),都表明这是现代服务器. 对于无法识别现代协议响应的错误或超时,允许回到2025-11-25年.`initialize`流程──旧版本行为属于兼容代码,而不是现代协议的默认路径──

### 显式结果(结果是明确的)

2026-07-28 中核协议的每一个结果都有`resultType`其他:

- `complete`表示操作已完成.
- `input_required`表示服务器需要通过多轮往返请求 (多轮往返请求) 模式进行一次往返.`tools/call`,我知道.`resources/read`或`prompts/get`返回它.

对于省略`resultType`客户端必须视为完成.

服务器应在每个结果中`_meta`中包含`io.modelcontextprotocol/serverInfo` 服务器自行声明此身份,用于显示日志记录和调试,而不是安全决策.

列表和读取结果还携带`ttlMs`与`cacheScope`△确定性`tools/list`排序配合新鲜度提示,使客户端能够安全缓存发现结果,并提高提示词缓存的稳定性.`cacheScope: public`允许共享缓存;`private`将重复使用范围限于调用上下文内.

### 线上消息格式与传输 (电缆格式和运输)

通过工作室或可流式 HTTP (可流式 HTTP) 传输 JSON-RPC 2.0──

- 请包含`jsonrpc`,我知道.`id`,我知道.`method`和 `params`,我知道.
- 响应包含匹配的`id`及`result`或`error`,我知道.
- 通知(通知) 没有`id`没有回应.

现代流媒体HTTP 暴露一个接受POST的端点――每条JSON-RPC消息各自使用一次POST――请求 POST 收到一个JSON对象,或一个限于该请求、以最终响应结束的服务器发送事件(服务器发送事件,SSE) 流――已接受通知 POST 收到没有响应的HTTP 202;本核心修订版未通过流媒体HTTP发送的客户端到服务器通知定义――

没有独立的MCP GET流、DELETE 会话端点、`Mcp-Session-Id`或`Last-Event-ID`重放(重播) ――长时间持续变更通知使用 `subscriptions/listen`作为 SSE 流保持开放.

### 无需服务器主动发起请求的客户端输入(客户端输入没有服务器启动的请求)

旧修订版允许服务器通过流发送`sampling/createMessage`,我知道.`roots/list`或`elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会返回`resultType: input_required`并至少包含`inputRequests`或`requestState`之一──客户端收集所请求的输入,使用新的JSON-RPC ID 和对应的 `inputResponses`重试原方法;如果提供了`requestState`没有,则原样回传其价值.`inputRequests`试一次就省略`inputResponses`,我知道.

根目录(根) 采样(样本) 和日志(登录) 功能仍然可使用,但已被放弃,因此新实现不应采用它们──现有根或样本 请求在 MRTR 的`inputRequests`内传递,绝不能作为独立的服务器到客户端 JSON-RPC 请求.优先使用显式文件或目录参数,资源URI、服务器配置,以及与模型供应商直接集成.

```figure
mcp-nxm-collapse
```

## 动手构建(建造它)

### 第1步:注册服务器接口 (注册服务器接口)

尽管请求契约 (请求合同) 发生了变化,注册仍然很简单:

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

随课程提供`code/main.py`实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (封面),而不是把协议处理交给SDK――

### 第2步:为每一个请求附加元数据 (附加元数据)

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

不要只把这个元数据放在连接对象中.服务器会在每个请求上验证它.

### 第3步:可在列举前执行发现 (可在列表前选择发现)

调用`server/discover`选择受支持的版本,再调用`tools/list`,如果你已经知道版本并能处理`-32022`直接调用`tools/list`,我知道.

演示按名称排序返回工具列表,并附加 `ttlMs`,我知道.`cacheScope`,我知道.`resultType`和服务器身份――工具调用返回已完成且不可缓存的结果,因为其输出可能取决于当前状态――

### 第4步:将同一请求映射到HTTP(将同一请求映射到HTTP)

远程`tools/call`包含与JSON-RPC的请求对应的请求头:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`要求必须与`_meta`中的版本一致.每个JSON-RPC请求都必须包含.`Mcp-Method`且与`method`只有一个.`tools/call`,我知道.`resources/read`和 `prompts/get`需要`Mcp-Name`缺少必需请求头或值不匹配时,返回HTTP 400,并带有错误码为`-32020`的`HeaderMismatch`,我知道.

### 第5步:在协议状态之外实施安全措施

- 对于每一个HTTP请求的受众
- 将本地服务器绑定到本地主机,并将流式HTTP上校验证`Origin`,我知道.
- 为修改状态的工具标记`destructiveHint: true`并要求主持人批准.
- 显式传递目录和文件范围,不依赖已被废弃的根.
- 将资源和工具输出视为不可信的数据.
- 使用studio 时,将标准输出 (stdout)专用于JSON-RPC;诊断信息写入stderr。

## 使用方法 (使用它)

在本课目录中运行:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

第一行应报告已发现协议版本为`2026-07-28`的`demo-server`然后检查`MCPClient.request`它们每次都会重建.`_meta`△移动某个请求的元数据,观察服务器拒绝它.

## 交付成果(发送它)

`outputs/skill-mcp-server-designer.md`转化业务领域为无状态MCP 设计――其验收门要求具有发现结果,对请求的数据策略,顺序确定并包含缓存信息的列表,显然的状态句柄,传输请求头,授权和审批规则――

## 继续深入MCP(继续MCP深入潜水)

本课介绍协议模型―― 第13阶段将四个生产边界分为独立的建设和验证课程:

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)涵盖封闭输入模式,结构化内容,路由元数据,不透明分页,补充权限以及协议错误与工具领域错误的区别.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(独立性)、背压(反压)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、产品来源、不可变版本固定、运行时漂移、登记处状态、准入证和回滚――
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)涵盖黄金样本与反例通信记录,严格区分协议版本时代,SDK 差异测试,代理证据,脱敏,健康门和发布回滚.

当服务器跨越团队或信任边界时,请顺序学习这些课程.

## 练习(练习)

1. 添加`subtract`工具,确认`tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(不有效参数,`-32602`◎ 发送重发形式正确但不支持的版本`2025-11-25`验证返回`-32022`确认`requested`回传该修订版本,并从 `supported`中选择版本──
3. 为创建操作添加服务器生成`draftId`解释为什么这是应用状态,而不是协议会话.
4. 从需要用户确认的工具返回 `input_required`使用新身份证`inputResponses`条目和原样`requestState`重试原调用,不要自行构建服务器到客户端的JSON-RPC 请求.
5. 勾勒兼容两个时代的工作室客户端.将结果或可识别的现代错误视为现代协议响应,只允许在出现无法识别的错误或超时时回归.`initialize`,我知道.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
