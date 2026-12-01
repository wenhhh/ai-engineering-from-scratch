# 使用 langchain.mcp 接入 MCP

> `MCPAdapter` 能把 MCP 服务器的工具转换为 LangChain 工具，拒绝非 URL 形式的字符串参数，并在服务器崩溃时直接中止整次运行。

你为自己的问题追踪系统找到了一个现成的 MCP 服务器，想把它的工具接进智能体。网上搜到的示例全都在从 `langchain_mcp_adapters` 导入 `MultiServerMCPClient`；结果你把它和 `langchain[mcp]` 装进同一个环境后，pip 把 `mcp` 降级到了新版适配器不兼容的旧版本。

读完本节后，你将能够使用 `langchain.mcp` 把 MCP 工具加载到智能体中，预测工具报错、慢工具与服务器崩溃分别会对运行造成什么影响，为适配器补上缺失的超时配置，并处理向用户征询输入的 MCP 服务器。

## 包结构与 beta 警告 {#s-mcp-with-langchain-mcp-the-package-and-its-beta-warning}

**MCP 适配器（MCP adapter）：** `langchain.mcp` 中的 `MCPAdapter` 类。它通过 FastMCP 连接 MCP 服务器，并将服务器暴露的工具包装为 LangChain 工具返回。

`langchain` 1.4.0 新增了 `langchain.mcp`，用于取代已归档的 `langchain-mcp-adapters` 包 {{docs oss/python/releases/changelog}}。通过安装可选依赖组 `langchain[mcp]` 即可引入它（要求 `fastmcp` 4.0.11 或更高版本）；捕获套件解析安装的版本为 `fastmcp` 4.2.0 与 `mcp` 2.3.0。每个进程首次导入时会打印一次 beta 警告：

```listing
title: 导入 langchain.mcp 时的警告
source: capture/out/40-mcp.txt
lang: text
---
warning LangChainBetaWarning: `langchain.mcp` is in beta. It is actively being worked on, so the API may change.
```

该模块导出三个公开名称：`MCPAdapter`、`MCPToolArtifact` 与 `as_langchain_tool`。切勿把旧适配器装进同一环境：`langchain-mcp-adapters` 0.3.2 要求 `mcp` 低于 2.0 {{code langchain-mcp-adapters pyproject.toml}}，而 `fastmcp` 4.2.0 依赖 `mcp` 2.3.0；在装有旧适配器的环境中，依赖解析器被迫选择了 `mcp` 1.30.0。

## 从服务器接入智能体 {#s-mcp-with-langchain-mcp-from-a-server-to-an-agent}

捕获套件在同一进程内构建了一个名为 `calc` 的 FastMCP 服务器，并直接把服务器对象传给 `MCPAdapter`。进程内服务器无需端口，也不会拉起子进程。调用 `list_tools()` 会为每个 MCP 工具返回一个对应的 LangChain 工具：

```listing
title: list_tools 返回的三个工具之一
source: capture/out/40-mcp.txt
lang: json
note: 仅展示第一个工具，divide 与 stats 已节略。
---
  {
    "name": "multiply",
    "description": "Multiply two integers.",
    "args": {
      "a": {
        "type": "integer"
      },
      "b": {
        "type": "integer"
      }
    },
    "response_format": "content_and_artifact"
  },
```

每个工具的 `response_format` 都设为 `content_and_artifact`。模型只能看到由文本块列表构成的 content；工具成功执行时，服务器返回的结构化结果会留在 artifact 里，供你的业务代码读取而对模型不可见：

```listing
title: multiply 返回的 ToolMessage
source: capture/out/40-mcp.txt
lang: json
---
    "type": "ToolMessage",
    "content": [
      {
        "type": "text",
        "text": "42",
        "id": "lc_<uuid-5>"
      }
    ],
    "name": "multiply",
    "id": "<uuid-6>",
    "tool_call_id": "<uuid-2>",
    "status": "success",
    "artifact": {
      "structured_content": {
        "result": 42
      }
    }
```

`langchain.mcp` 没有提供读取 MCP resources 或 prompts 的专用 API，迁移指南也将这两项列为不支持 {{docs oss/python/migrate/langchain-mcp-adapters}}。捕获套件通过底层 FastMCP 客户端 `adapter.client` 读取了一个资源，拿到了 `calc server: multiply, divide, stats`。

## 字符串目标必须是 URL {#s-mcp-with-langchain-mcp-a-string-target-must-be-a-url}

**目标（Target）：** `MCPAdapter` 的第一个参数。它可以是 `http`/`https` URL、指向脚本文件的 `Path` 对象、FastMCP 传输对象、进程内 `FastMCP` 服务器、`MCPConfig` 字典，或者 `fastmcp.Client` 实例。

传入目标的类型决定了传输方式：`Path` 会通过 stdio 拉起本地脚本子进程，而 `str` 必须是 `http` 或 `https` URL。只要传入其他任何字符串，构造适配器时就会立即报错：

```listing
title: 传入指向本地文件的字符串时的报错
source: capture/out/40-mcp.txt
lang: text
---
MCPAdapter('server.py'):

raised builtins.ValueError: MCP target 'server.py' is not a valid URL. To run a local MCP server over stdio, ask for it explicitly with `Path('server.py')`, a `fastmcp` transport, or an `MCPConfig` — a bare string is read as a URL so that it cannot silently become a subprocess.
```

这项检查由 `_validate_url_target` 在构造 FastMCP 客户端前执行 {{code libs/langchain_v1/langchain/mcp/adapter.py}}。它同样拒绝 `file://` URL，因为协议头不是 `http` 或 `https`。

官方文档的 MCP 页面曾警告，传入指向现有 `.py` 或 `.js` 文件的字符串会把该文件作为子进程启动 {{docs oss/python/langchain/mcp}}——那说的是 `fastmcp.Client` 本身的行为，同一段紧接着也说明 `MCPAdapter` 会拒绝这种字符串。我们的实测结果与这两点完全吻合。

在 Mac 上，我们向 `MCPAdapter` 传入了三种指向真实存在服务器脚本的字符串：相对路径、绝对路径与 `file://` URL。三者全部抛出 `ValueError` 且未启动任何进程；而直接把同一相对路径传给 `fastmcp.Client` 时则确实拉起了脚本（实验脚本屏蔽了警告，未做记录）。可见，只有当你自己先用字符串构造出 `fastmcp.Client` 再传给适配器时，才会踩中这个静默启动子进程的风险。

来自配置或模型的目标通常是字符串。保持它为字符串，适配器就只会走 HTTP 访问；只有当你在自己的代码里明确要启动本地服务时，才显式写 `Path("server.py")`。

## 错误、超时与崩溃 {#s-mcp-with-langchain-mcp-errors-timeouts-and-crashes}

**MCP 工具错误（MCP tool error）：** `isError` 设为 true 的工具返回结果。当 FastMCP 服务器中的工具抛出 `ToolError` 或其他异常时，就会发回该结果。

适配器会把 MCP 工具错误转换成 `status` 为 `error` 的 `ToolMessage` {{code libs/langchain_v1/langchain/mcp/tools.py}}。模型能够读到服务器返回的错误文本，运行也会继续往下走。捕获套件让 Qwen3 4B 在同一次回复里调用 `multiply`、`divide` 和 `stats`，其中除数为零的 `divide` 抛出了 `ToolError`，模型随后向用户汇报了各项结果并说明除法报错 `division by zero`：

```listing
title: 工具异常转换为错误状态的 ToolMessage
source: capture/out/40-mcp.txt
lang: json
---
    "type": "ToolMessage",
    "content": [
      {
        "type": "text",
        "text": "division by zero",
        "id": "lc_<uuid-7>"
      }
    ],
    "name": "divide",
    "id": "<uuid-8>",
    "tool_call_id": "<uuid-3>",
    "status": "error"
```

传输层故障则是另一回事：它不是 `ToolException`，因此会跳过错误处理逻辑直接向智能体外部抛出异常。文档也有同样结论：服务器内部工具报错会交回模型，而传输或会话故障会直接抛错 {{docs oss/python/langchain/mcp/tools}}。由于进程内服务器无法模拟进程崩溃，我们在 Mac 上搭起真实服务器实测了其余场景。

**我们实测了**上述各类故障：环境为 Mac（Apple M1 Max、10 核、64 GiB 内存），版本为 `langchain` 1.5.0 与 `fastmcp` 4.2.0。FastMCP 服务器分别以 stdio 和 Streamable HTTP 方式运行，每种情况执行一次。[图](#fig-7-3)展示了每种故障的结果。

```figure
id: fig-7-3
kind: decision
title: 各类 MCP 故障对运行流程的影响
claim: 工具自身报错会变成错误 ToolMessage 并继续运行，但默认没有超时限制来拦住慢工具，且服务器崩溃会直接中止运行。
caption: 按行从左侧故障情形向右阅读到右侧结果。绿色行会继续进入下一轮模型调用，灰色行持续等待，玫红色行直接抛出异常。数据源自 capture/lab/summary/mcp-mac.json。
```

- **工具内部抛错：** 工具内抛出 `ToolError` 或普通 `RuntimeError` 都会变成 `status` 为 `error` 的 `ToolMessage`。在 `create_agent` 中，运行正常继续进入下一次模型调用。
- **慢工具：** `MCPAdapter` 仅接收 target 参数，自身没有任何超时设置 {{code libs/langchain_v1/langchain/mcp/adapter.py}}。一个休眠 2 秒的工具最终耗时 2.0 秒正常返回。若要设置上限，请自行构造 `fastmcp.Client(target, timeout=1)` 并传给适配器：一个休眠 5 秒的工具在 1.0 秒时抛出了 `MCPError: Request 'tools/call' timed out`，且同一客户端上的后续调用仍可正常工作。
- **stdio 传输下崩溃：** 服务器在工具调用中途执行 `os._exit(3)`。该次调用在 0.01 秒内抛出 `MCPError: Connection closed`，整个智能体运行也随之以该异常终止；下一次调用会自动重新拉起服务器，重启耗时 1.66 秒。
- **HTTP 传输下崩溃：** 直接调用工具抛出 `RemoteProtocolError`。此后的智能体运行以及后续每一次调用都抛出 `RuntimeError: Client failed to connect`，因为没有任何机制会帮你自动重启 HTTP 服务器。

服务器崩溃会直接结束整次运行，模型根本看不到错误消息——正如[第 3.4 节](#s-tools-toolruntime-and-tool-errors)所展示的，本地工具抛出非工具异常时也会同样直接终止运行。当外部服务器可能宕机时，请在自己的业务代码里给智能体调用加上重试包装，并从检查点恢复执行；注意服务器有可能先写完数据库再在返回前崩溃，因此务必只重试幂等工具，或者为写操作传递持久化幂等键。

## 单次调用的传输开销 {#s-mcp-with-langchain-mcp-the-cost-of-a-call}

**我们实测了** Mac 上两种传输方式各自连续调用 50 次 `add` 工具的耗时（`langchain` 1.5.0）。原始汇总文件记录了每 50 次调用的中位数与第 95 百分位耗时，未保留单次明细。测试期间笔记本同时跑着其他任务，因此这些数字应视为耗时上限。

| 传输方式 | 未打开适配器会话的中位数 | 第 95 百分位 | 在 `async with adapter` 内的中位数 | 第 95 百分位 |
|---|---|---|---|---|
| stdio | 9.5 ms | 27.3 ms | 5.9 ms | 15.0 ms |
| Streamable HTTP（流式 HTTP） | 24.7 ms | 52.5 ms | 10.7 ms | 19.6 ms |

stdio 服务器在首次 `list_tools` 时启动了一次（耗时 1.54 秒），之后所有调用都复用了同一个子进程。当智能体需要发起多次工具调用时，请用 `async with` 包裹整次智能体运行，让会话在多次调用间保持开启。

已归档的旧适配器表现则大相径庭。我们在单独环境中以 `langchain-mcp-adapters` 0.3.2 搭配 `mcp` 1.30.0 针对同一个服务器跑了相同测试：

```listing
title: langchain-mcp-adapters 0.3.2 下的服务器启动次数
source: capture/lab/T12-mcp-mac/03-adapters-launch-count.txt
lang: text
note: 节选了统计结果中的第 1、第 3 与第 4 行。
---
Server launch markers in T12/_marks after the langchain-mcp-adapters 0.3.2 run: 57.
02 stdio: 1 (get_tools) + 3 single calls + 50 timed calls + crash + call after crash = 56 stdio launches, plus 1 HTTP server process = 57.
So langchain-mcp-adapters 0.3.2 starts one stdio subprocess per tool call (MultiServerMCPClient without an explicit session).
```

旧适配器每次 stdio 工具调用都要重新拉起一个子进程，50 次调用的中位耗时高达 1,887 ms；而在 HTTP 模式下服务器中途崩溃时调用干脆永远不返回，脚本在 40 秒后才强行掐断。沿用旧适配器的老代码会同时背负这两种隐患，请尽快迁移至 `langchain.mcp`。

## 信息征询、结构化错误与进度通知 {#s-mcp-with-langchain-mcp-elicitation-structured-errors-and-progress}

**信息征询（Elicitation）：** MCP 服务器在工具执行期间向用户请求补充输入（例如填写一个单字段表单）的交互机制。

`MCPAdapter` 会为它自己构造的每个客户端自动配置好信息征询处理；如果传入的是你自己的客户端，它会通过 `client.new()` 复制一份并装配处理器，但若该客户端原本就带有 `elicitation_handler` 则保持原样 {{code libs/langchain_v1/langchain/mcp/adapter.py:173-187}}。当服务器返回 `InputRequiredResult` 提问时，适配器会调用 LangGraph 的 `interrupt()` 把问题抛出来 {{code libs/langchain_v1/langchain/mcp/elicitation.py:311-364}}。这样一来，MCP 工具也能像[第 6.4 节](#s-interrupt-and-resume)的审批那样暂停智能体运行。

**我们实测了**上述交互边缘场景：环境为 Mac（无模型），版本为 `langchain` 1.5.0、`fastmcp` 4.2.0、`mcp` 2.3.0 与 `langgraph` 1.2.22。每个用例在独立新进程中运行 3 次，且所有用例 3 次运行结果完全一致。主要运行采用进程内服务器，并选取其中五个用例在 Streamable HTTP 上复测。服务器工具 `ask_name` 请求填写一个表单字段 `name`，默认适配器协商的协议版本为 `2026-07-28`。

在配备 `InMemorySaver` 的 `create_agent` 中运行时，流程停在了 `__interrupt__`，状态中的 `next` 为 `tools`，中断值标明了工具名与各项请求细节：

```listing
title: MCP 信息征询触发的中断值
source: capture/lab/summary/mcp-edges-mac.json
lang: json
note: requested_schema 字段的详细模式已节略。
---
       "value": {
        "requests": [
         {
          "key": "name",
          "message": "What is your name?",
          "mode": "form",
          "requested_schema": {
…
        "tool_name": "ask_name",
        "type": "mcp_elicitation"
       }
```

恢复时传入一个 `Command`，在其 `responses` 字典里按请求键提供回答：

```listing
title: 三种答复动作及恢复调用写法
source: capture/lab/T20-mcp-edges-mac/t20_mcp.py
lang: python
---
                    action = {"accept": {"action": "accept", "content": {"name": "Ada"}}, "decline": {"action": "decline"}, "cancel": {"action": "cancel"}}
…
                    out = await agent.ainvoke(Command(resume={"responses": {"name": action[which]}}), cfg)
```

- **接受（Accept）：** 无论进程内还是 HTTP，工具都返回成功状态的 `ToolMessage`（包含问候语），运行正常结束。
- **拒绝（Decline）与取消（Cancel）：** 服务器收到对应动作后自行选择了答复文本 `no name (decline)` 或 `no name (cancel)`，适配器并不会因为取消动作而强行终止调用。
- **恢复的代价：** 回答一次提问时，服务器上的 `ask_name` 实际上运行了 3 次。因为在恢复时适配器会从第一轮开始重新调用该工具 {{code libs/langchain_v1/langchain/mcp/elicitation.py:318-320}}。因此，需要向用户提问的 MCP 工具必须在做任何实质工作之前先发起提问。
- **无检查点器：** 流虽然吐出了 `__interrupt__`，但运行直接无报错结束，且没有任何检查点可供恢复。
- **在图之外调用：** 直接对工具调用 `ainvoke` 会抛出 `KeyError: '__pregel_scratchpad'`，因为 `interrupt()` 需要读取正在运行的图配置 {{code libs/langgraph/langgraph/types.py:1030}}。它不是 `ToolException`，因此不会变成错误 `ToolMessage`。
- **自定义处理器：** 把自带 `elicitation_handler` 的 `fastmcp.Client` 传给 `MCPAdapter` 时，问题会由你自己的处理器当场答复：处理器运行 1 次、工具直接成功返回，且完全不触发中断——两个协议版本与 HTTP 传输均如此。
- **旧版协议服务器：** 在 `2025-11-25` 协议下，调用 `ctx.elicit` 的服务器无法从默认适配器拿到任何答复，工具最终返回错误状态的 `ToolMessage`，智能体继续进入下一轮模型调用。具体报错文本见[错误速查表](#s-ref-errors)。

另外两个直接调用的场景则从工具抛出了 `MCPError`，而非返回错误 `ToolMessage`：在 `2026-07-28` 协议下将无处理器的 `fastmcp.Client` 交给 `as_langchain_tool` 会抛出 `Elicitation not supported`（旧版协议客户端通过 `ctx.elicit` 询问时则以同一文本返回错误 `ToolMessage`）；旧版协议连接去调用返回 `InputRequiredResult` 的工具时也会直接抛错，因为该返回类型仅存在于 `2026-07-28`。我们仅在智能体之外运行了这两个抛错用例——如前所述，任何非 `ToolException` 异常都会直接终止智能体运行。

**错误结果上的结构化内容。** issue langchain#40471 报告指出，错误响应会丢失其 `structuredContent` {{issue langchain#40471}}。当我们的服务器工具返回带文本 `quota exceeded, retry in 30 s` 与结构化载荷的 `is_error` 结果时，`fastmcp` 的原始返回同时保留了两者，但适配器产出的 `ToolMessage` 只留下了文本：

```listing
title: 同一条错误结果经由适配器与原生 fastmcp 返回的对比
source: capture/lab/summary/mcp-edges-mac.json
lang: json
note: 第一条事件是 ToolMessage，第二条是 fastmcp.Client.call_tool 的原始返回。
---
      {
       "artifact": null,
       "status": "error",
       "step": "direct",
       "text": [
        "quota exceeded, retry in 30 s"
       ],
       "type": "ToolMessage"
      },
      {
       "is_error": true,
       "step": "raw-fastmcp",
       "structured_content": {
        "code": 429,
        "retry_after": 30
       },
```

原因在于 `_convert_call_tool_result` 会在构造 artifact 之前就先针对错误结果抛出异常 {{code libs/langchain_v1/langchain/mcp/tools.py:168-179}}，随后错误处理器只提取内容文本块返回 {{code libs/langchain_v1/langchain/mcp/tools.py:104-117}}。同一个响应若不带 `is_error` 就能保留 artifact；这种丢失在两个协议版本及 HTTP 下完全一致。因此，如果服务器只在结构化载荷里放 `retry_after`，你的代码将什么也读不到——务必让服务器把关键信息也写进返回文本里。

**进度通知（Progress）。** 某服务器工具上报了三次进度。使用默认适配器时，没有任何进度信息传回调用方；在智能体中开启 `stream_mode="custom"` 同样产出 0 个数据块，说明进度不会变成流事件。而把配置了进度处理器的 `fastmcp.Client(target, progress_handler=...)` 传给适配器后，无论是进程内、HTTP 还是智能体内部，都完整收到了全部 3 次进度上报。和超时控制一样，接收进度也必须靠你亲自构建并传入自定义客户端。

本版尚未录制 OAuth、URL 模式的信息征询以及单轮多条输入请求，这些内容列在[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)中。

```takeaways
- 安装 langchain[mcp]，并从同一环境中移除旧的 langchain-mcp-adapters。
- 远程服务器传入 URL 字符串，本地脚本必须显式传入 Path 对象。
- 通过自己构造带超时的 fastmcp.Client 来设置超时，因为 MCPAdapter 本身没有超时参数。
- 要预期服务器崩溃会直接向运行外抛错，需在自己的代码里为智能体调用包一层重试。
- 仅能从成功 ToolMessage 的 artifact 中读取 MCP 结构化结果，因为错误结果会将其丢弃。
- 为使用 MCP 工具的智能体配置检查点器，以便支持需要征询用户输入的工具恢复运行。
- 当需要接收服务器进度汇报时，传入自带 progress_handler 的 fastmcp.Client。
- 在整次智能体运行外围用 async with 保持适配器会话开启。
```

Sources: capture/s_integrations.py, capture/out/40-mcp.txt; capture/lab/summary/mcp-mac.json, capture/lab/T12-mcp-mac/01-langchain-mcp.jsonl, capture/lab/T12-mcp-mac/02-langchain-mcp-adapters-0.3.2.jsonl, capture/lab/T12-mcp-mac/03-adapters-launch-count.txt, capture/lab/T12-mcp-mac/00-venv-adapters-freeze.txt; capture/lab/summary/mcp-edges-mac.json, capture/lab/T20-mcp-edges-mac/01-mcp-edges.jsonl, capture/lab/T20-mcp-edges-mac/t20_mcp.py, capture/lab/T20-mcp-edges-mac/t20_server.py; libs/langchain_v1/langchain/mcp/adapter.py、libs/langchain_v1/langchain/mcp/elicitation.py、libs/langchain_v1/langchain/mcp/tools.py 与 libs/langchain_v1/pyproject.toml（langchain==1.5.0）; libs/langgraph/langgraph/types.py（langgraph 1.2.22）; issue langchain#40471; langchain-mcp-adapters 0.3.2 的 pyproject.toml（cc0f2843）; docs.langchain.com（docs 提交 04d4d4a：oss/python/releases/changelog、oss/python/langchain/mcp、oss/python/langchain/mcp/tools、oss/python/migrate/langchain-mcp-adapters）。
