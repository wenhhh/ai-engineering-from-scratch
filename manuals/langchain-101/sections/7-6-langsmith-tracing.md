# LangSmith 追踪

> 在托管版 LangSmith API 上，开启追踪大约只给真实智能体运行增加了 6 ms；但传入 `enabled="local"` 时，依然会把每一条 LangChain 运行发送到服务端。

你打开追踪想搞清楚智能体为什么调错了工具。后来某天 LangSmith 接口宕机了，你的夜间批处理脚本在进程退出时卡住半天，甚至在接口挂起时干脆永远退不出来。于是你改成 `tracing_context(enabled="local")` 想把数据留在本地，结果客户端照样把所有智能体运行发往了你的云端账号。

读完本节后，你将能够正确开关追踪、读懂服务端保存的运行树（Run tree），并准确预测追踪的耗时代价、数据何时变得可读，以及怎样才能真正把追踪留在本地机器上。

## 追踪是如何开启的 {#s-langsmith-tracing-how-tracing-turns-on}

**追踪（Trace）：** 单次顶层调用产生的完整运行树。树中的每个节点（run）包含名称、运行类型、输入、输出、错误信息及其子运行。

**运行树（Run tree）：** `langsmith` 中的内存对象 `RunTree`，代表单次运行。客户端负责把每棵运行树发往 LangSmith API。

官方文档通过两个环境变量为 LangChain 开启追踪：`LANGSMITH_TRACING=true` 与 `LANGSMITH_API_KEY` {{docs langsmith/observability-quickstart}}；美国区域以外的账号还需设置 `LANGSMITH_ENDPOINT`。SDK 在每次调用时通过 `tracing_is_enabled()` 按以下优先级顺序判断 {{code src/langsmith/utils.py}}——注意每个进程首次读取环境变量后会缓存结果，因此务必在首次调用前设置好它们：

1. 当前 `tracing_context` 的显式取值（当其不为 `None` 时）。
2. 当存在活跃的父运行树时返回 True。
3. 通过 `langsmith.configure` 设置的全局值。
4. 环境变量 `LANGSMITH_TRACING_V2` 或 `LANGCHAIN_TRACING_V2`；若两者均未设置，则读取 `LANGSMITH_TRACING` 或 `LANGCHAIN_TRACING`。只有精确等于字符串 `true` 时才会开启追踪。

`langsmith` 本身就是 `langchain-core` 的依赖项，因此每个智能体环境里都自带了该 SDK。在未设置任何环境变量时，被 `traceable` 装饰的函数只是普通函数调用，不会生成任何运行树：

```listing
title: 关闭追踪时的 traceable 函数表现
source: capture/out/42-langsmith.txt
lang: json
---
{
  "tracing_is_enabled()": false,
  "result": {
    "answer": "value-for-alpha"
  }
}

get_current_run_tree() inside the call: None
```

放入 `tracing_context(enabled="local")` 后，同一个函数就会构建出运行树。捕获套件把这棵树交给 `on_end` 回调并记录了下来：子运行 `lookup` 共享其父运行的 trace ID，且其 `dotted_order` 也以父运行的顺序号开头：

```listing
title: 本地追踪中的子运行字段
source: capture/out/42-langsmith.txt
lang: json
note: 仅保留子运行的标识字段。
---
      "name": "lookup",
      "run_type": "tool",
      "id": "<uuid-2>",
      "trace_id": "<uuid-1>",
      "parent_run_id": "<uuid-1>",
      "dotted_order": "<dotted-time><uuid-1>.<dotted-time><uuid-2>",
```

## 服务端存储的运行树结构 {#s-langsmith-tracing-the-tree-that-the-server-stores}

一次 LangChain 运行会生成更深的树：每个图节点对应一条 chain 运行，每次模型调用与工具调用各对应一个叶子节点。[第 1.3 节](#s-one-create-agent-run)已经画过单轮智能体对话的这棵树。

**我们实测了**从 Mac 向托管版 LangSmith API（免费版新账号）上报后的服务端运行树。智能体为 `create_agent` 搭配 Ollama 上的 Qwen3 4B 及单个工具 `add`。我们用客户端把云端存下的一条追踪回读下来，里面共有 7 条运行，名称与本地记录器收到的完全一致：

| 运行名称 | 类型 | 父节点 | 标签 | token 数 |
|---|---|---|---|---|
| `LangGraph` | chain | 无 | 无 | 574 |
| `model` | chain | `LangGraph` | `graph:step:1` | 278 |
| `ChatOllama` | llm | `model` | `seq:step:1` | 278 |
| `tools` | chain | `LangGraph` | `graph:step:2` | 0 |
| `add` | tool | `tools` | `seq:step:1` | 0 |
| `model` | chain | `LangGraph` | `graph:step:3` | 296 |
| `ChatOllama` | llm | `model` | `seq:step:1` | 296 |

根节点汇总了全部 token（545 输入与 29 输出）。根节点、每次 `model` 运行与每次 `llm` 运行上都记录了 `first_token_time`。由于服务端没有 Ollama 模型的单价信息，所有运行上的 `total_cost` 均为 null。

`llm` 运行的元数据里保存着 `ls_provider`、`ls_model_name`、`ls_temperature` 以及所属节点的 `langgraph_*` 键；客户端还会把 `LANGSMITH_PROJECT` 和 `LANGSMITH_TRACING` 复制进每条运行的元数据中；`extra.runtime` 则记录了 SDK 与各依赖库版本号以及当前机器的平台字符串。

LangSmith 网页端界面展示的正是这棵树。[图](#fig-7-6d)重绘了下文计时的 30 次托管 API 追踪运行中的一次：智能体请求了 `add(a=305, b=18)` 并在 6.13 秒内给出回答 323，其中两次模型调用分别耗时 3.33 秒与 2.79 秒，工具调用不到 0.01 秒。

```figure
id: fig-7-6d
kind: tree
title: LangSmith 追踪视图中的单次智能体运行
claim: Qwen3 4B 的单次 create_agent 运行呈现为带 6 个子运行的 LangGraph 根节点，两次模型调用占据了 6.13 秒中的 3.33 秒与 2.79 秒。
caption: 左侧从顶部向下阅读运行树，右侧为根运行的输入输出消息。根据托管免费版界面的截图重绘，对应运行为 capture/lab/T21-langsmith-account-mac/02-e1-timing.jsonl 的第 58 行。
```

## enabled="local" 依然会发送 LangChain 运行 {#s-langsmith-tracing-the-value-local-sends-langchain-runs}

`tracing_context` 的 `enabled` 参数接受 `True`、`False`、`None` 以及字符串 `"local"` {{code src/langsmith/run_helpers.py}}。`langsmith.configure` 的文档字符串解释了这四个值 {{code src/langsmith/run_trees.py}}：`True` 表示追踪并上传，`False` 表示关闭追踪，`None` 表示读取环境变量，而 `"local"` 表示追踪但仅将数据留在本地。`langsmith` 自身的 `traceable` 装饰器遵守了这一承诺——只有当该值为 `True` 时才会上传 {{code src/langsmith/run_helpers.py}}。

然而 LangChain 代码并不遵守它。`langchain-core` 的回调管理器在查询 `tracing_is_enabled()` 时，把任何真值（truthy）都当作开启上传 {{code libs/core/langchain_core/callbacks/manager.py}}！由于字符串 `"local"` 在 Python 中为真，管理器照样挂载了 `LangChainTracer`，然后由它把每条运行发往服务端 {{code libs/core/langchain_core/tracers/context.py}}。[图](#fig-7-6c)追踪了这两条截然不同的执行路径。

```figure
id: fig-7-6c
kind: sequence
title: tracing_context(enabled="local") 究竟保留了什么、又发送了什么
claim: local 上下文中的 traceable 函数会把运行树留在本地，而同一上下文中的智能体却发出了 14 个 HTTP 请求；只有 enabled=False 配合 collect_runs 才完全不发送请求。
caption: 从上到下按行阅读。第 1、2 行是 traceable 函数，第 3 至 5 行是同一上下文中的智能体，第 6、7 行是关闭追踪并收集运行的智能体。数据源自 capture/out/42-langsmith.txt。
```

捕获套件在一个自定义客户端的本地追踪上下文中运行了一轮智能体，该客户端的 HTTP 会话只记录请求而不实际发出：

```listing
title: tracing_context(enabled="local") 内的一轮智能体运行
source: capture/out/42-langsmith.txt
lang: json
note: 先是 traceable 运行触发的请求，随后是智能体运行触发的请求。
---
HTTP requests the client received for the traceable runs:
{}
…
HTTP requests the client received, by method and path:
{
  "PATCH /runs/<run-id>": 7,
  "POST /runs": 7
}
```

**我们实测了**同一用例在 Mac 上对真实托管 API 的表现（`langsmith` 0.14.17 与 `langchain-core` 1.8.0）：进程配置了 API 密钥与项目名，未设置 `LANGSMITH_TRACING`。我们在 `"local"` 上下文中运行了三次智能体，每次智能体内部又调用一次 `traceable` 函数。结果全部 21 条 LangChain 运行通过 7 次 multipart POST 发上了服务器，服务器还为此新建了项目 `aiefs-lc101-local`；只有那三个 `traceable` 函数没有上传任何内容：

```listing
title: enabled="local" 下三次智能体运行在服务端实际存储的结果
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "agent_runs": 3,
  "env": [
   "LANGSMITH_API_KEY",
   "LANGSMITH_PROJECT"
  ],
  "multipart_posts": 7,
  "project": "aiefs-lc101-local",
  "project_created": true,
  "stored_runs": {
   "chain LangGraph": 3,
   "chain model": 6,
   "chain tools": 3,
   "llm ChatOllama": 6,
   "tool add": 3
  },
  "traceable_name": "t21_local_traceable",
  "traceable_stored": 0
```

因此，就算在真实账号上，`"local"` 也根本留不住任何智能体追踪数据。我们已向 `langchain-ai/langchain` 提交了 issue #41870。

**我们实测了**更早先的另一个对照用例：在 Mac 上搭配本地记录器，不设 endpoint、不设密钥，并且显式设置 `LANGSMITH_TRACING=false`——智能体在本地上下文中依然尝试连接默认托管地址（我们替换了 HTTP 层，因此请求未真正发出本机）：

```listing
title: 无任何环境配置时本地智能体尝试发出的请求
source: capture/lab/summary/tracing-mac-real.json
lang: json
---
   "case": "local:agent:patched-requests",
   "env": [
    "LANGSMITH_TRACING"
   ],
   "local_trees": 0,
   "request_count": 4,
   "requests": [
    "GET https://api.smith.langchain.com/info",
    "POST https://api.smith.langchain.com/runs/multipart",
    "POST https://api.smith.langchain.com/runs/multipart",
    "POST https://api.smith.langchain.com/runs/multipart"
   ],
   "tracing_is_enabled": "local"
```

也就是说，哪怕进程完全没有配置密钥，它依然会往外发请求；即使把智能体包在 `traceable` 里面也没用，因为底下的 LangChain 运行照发不误。

## 怎样才能真正把追踪留在本地机器上 {#s-langsmith-tracing-what-keeps-a-trace-on-your-machine}

在当前固定版本下，只要追踪处于开启状态，没有任何环境变量或 `enabled` 取值能阻止 LangChain 运行外发。请改用以下四种做法之一：

- **对 LangChain 代码关闭追踪。** 用 `tracing_context(enabled=False)` 包住调用。由于上下文取值在优先级顺序中排第一，它会压过外层的 `"local"` 上下文和所有环境变量。仅仅不设 `LANGSMITH_TRACING` 是不够的，因为 `LANGSMITH_TRACING_V2`、`LANGCHAIN_TRACING_V2` 或外层上下文仍可能打开追踪。
- **在内存中收集运行数据。** 使用 `langchain_core.tracers.context` 中的 `collect_runs()`，它会挂载一个内存收集器，无论追踪开启还是关闭都能收下所有已完成的运行。
- **自建私有服务端。** 将 `LANGSMITH_ENDPOINT` 指向你本机或内网自部署的 LangSmith 服务。这样运行虽然离开进程，但仍留在你自己的基础设施内。
- **仅把 `"local"` 用于纯 `traceable` 函数。** 只有当函数内部不调用任何 LangChain 代码时，它才会把运行树保留在本地。

捕获套件在一个外层 `"local"` 上下文里关闭追踪并配合收集运行（collect_runs）运行了智能体，成功收齐了运行且客户端未收到任何请求：

```listing
title: tracing_context(enabled=False) 搭配 collect_runs
source: capture/out/42-langsmith.txt
lang: json
---
collect_runs().traced_runs:
[
  "llm ChatOllama",
  "tool add",
  "llm ChatOllama",
  "chain LangGraph"
]

HTTP requests the client received:
{}
```

`traced_runs` 按各个回调树完成的先后顺序保存着顶层运行，其中 `LangGraph` 运行将其节点运行作为子运行保存在内部；而 HTTP 客户端什么请求也没有收到。

## 追踪给单次运行带来了多少开销 {#s-langsmith-tracing-what-tracing-costs-a-run}

LangSmith 产品页面宣称，SDK 在后台发送追踪数据，应用性能永远不受影响 {{site langchain.com/langsmith/observability}}。

**我们实测了** Mac 上同一进程内交替执行 30 次开启追踪与 30 次关闭追踪（直连托管 API）的智能体运行耗时。每次运行都回答正确。我们统计的是“模型之外的耗时”，即总挂钟时间减去 Ollama 报告的两次回复耗时，并剔除了首次开启追踪那轮（它在模型之外花了 121 ms）：

- **关闭追踪：** 模型之外的中位耗时为 10.9 ms。
- **开启追踪：** 模型之外的中位耗时为 16.9 ms。
- **两者差值：** 中位数相差 5.9 ms。基于 10,000 次自助法（bootstrap）重采样的 95% 置信区间为 3.5 到 8.6 ms。

总挂钟时间中位数在关闭时为 11.66 秒、开启时为 11.78 秒。批跑期间还有另一个智能体在共用同一个 Ollama 模型，导致模型自身耗时出现数秒波动，因此不要直接对比总挂钟时间。

**我们实测了**此前针对即时响应的本地记录器的开销测试：单进程交替跑了 122 次（奇偶次分别开关追踪），剔除前 2 次预热后，每种条件各保留 60 次运行。[图](#fig-7-6)展示了每次运行的结果。

```figure
id: fig-7-6
kind: chart
title: 关闭与开启追踪时单次智能体运行在模型之外的耗时
claim: 启用追踪使模型之外的中位耗时从 17.7 ms 升至 26.3 ms（配对差值 7.4 ms），平均到七条被追踪运行上每条约 1.1 ms。
caption: 每个圆点代表 Mac 上的一次智能体运行，每种条件各 60 次，在同一进程内交替执行，黑线为中位数。接收端为即时响应的本地记录器。数据源自 capture/lab/summary/tracing-mac-real.json。
```

面对本地记录器时，开启追踪在配对运行中增加了 7.4 ms，与面对托管 API 时的 5.9 ms 十分接近。相对于动辄几秒的模型调用，6 ms 确实很小，但它绝不是零；而且短命进程的第一次调用还要付出一笔更高的冷启动开销。

在本地记录器测试中，七个开启追踪的进程里有六个在首次运行时于模型之外花了 83 到 243 ms——因为客户端需要在首次追踪时启动后台线程并向服务端请求配置。

我们还设了第三组条件，设置 `LANGCHAIN_CALLBACKS_BACKGROUND=false`，在三个进程中各对着记录器跑了 21 次。官方文档称设为 `false` 会让回调同步等待 {{docs langsmith/trace-with-langchain}}，但 `langchain-core` 1.8.0 与 `langsmith` 0.14.17 中没有任何代码读取这个环境变量！整个生态里只有两个地方提到它：`langgraph-cli` 在 deploy 命令中将其列为保留变量 {{code libs/cli/langgraph_cli/deploy.py:76}}（在 0.4.43 wheel 包中位于第 71 行），`langgraph-api` 0.18.0 为其 JS worker 将它设为 `true` {{code langgraph_api/js/remote.py:119}}——没有任何 Python 代码读取它。

因此第三组实际上跑的是与正常开启追踪完全相同的代码。由于各组运行在独立进程中且当时系统负载在 4.6 到 27.5 之间，我们不对它们的耗时差作任何解读。冲突登记表已将这处文档与代码的不一致记录为 D111。

## 追踪何时变得可读 {#s-langsmith-tracing-when-a-trace-becomes-readable}

`invoke` 返回时，服务端其实还没有收到追踪数据。客户端是在后台线程里发送运行的，服务端也是异步落库。

**我们实测了**针对托管 API 的 30 次追踪运行中的可读延迟：每次 `invoke` 返回后，脚本每隔 0.25 秒调用一次 `read_run` 轮询根运行（轮询频率加上每次读取本身的网络耗时决定了采样分辨率，因此以下数字为估计值）：

| 事件 | 中位数 | p90 | 最大值 |
|---|---|---|---|
| 根运行可读 | 1.46 s | 2.06 s | 3.57 s |
| 根运行已包含结束时间与输出 | 5.63 s | 7.78 s | 10.49 s |

没有任何一次轮询超时。如果你的自动化测试需要在运行结束后立刻读取刚生成的追踪，一定要主动等待——请轮询根运行的结束时间字段，并至少留出 10 秒的等待预算。

## 客户端实际发送了什么请求 {#s-langsmith-tracing-what-the-client-sends}

**我们实测了**上述 30 次托管 API 追踪运行发出的全部 HTTP 请求：客户端只发送了 `POST /runs/multipart`，每次追踪运行恰好发 3 个 POST 请求，每个请求都收到 202 状态码；全程没有任何 `PATCH` 或 `POST /runs` 请求。唯一多出来的请求是两个 `GET /info`，进程里的两个客户端实例各发了一次：

```listing
title: 30 次追踪运行发往托管 API 的 HTTP 请求汇总
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "requests": {
   "GET /info 200": 2,
   "POST /runs/multipart 202": 90
  },
  "responses_with_rate_limit_headers": 0,
```

每个 POST 请求都带有 `Content-Encoding` 以及 `X-Pre-Compressed-Size`、`X-Post-Compressed-Size` 响应头/请求头。当服务端的 `/info` 开启支持时，客户端会自动使用 zstd 压缩载荷 {{code src/langsmith/_internal/_background_thread.py:572}} {{code src/langsmith/client.py:3599}}；托管端 `/info` 确实将 `zstd_compression_enabled` 设为了 true。此外，没有任何响应携带限流响应头。

官方文档的 usage 页面说 SDK 最多会把同一会话的 100 条运行打包成一个 API 请求 {{docs langsmith/usage-and-billing}}。但在搭配本地记录器与真实模型时，由于客户端会在模型仍在推理期间就把手头已有的运行先发出去，每个 POST 实际只装了 1 到 4 条运行（多数为 3 或 4 条）；只有当人为把记录器响应拖慢到每次 2 秒时，单个 POST 才积攒到最多 18 条运行。

捕获套件通过设置 `auto_batch_tracing=False` 关闭了批处理，因此套件输出中显示每条运行对应一次 `POST /runs` 与一次 `PATCH`；默认客户端不会发送那种形状的请求。

## 当服务端接口发生故障时 {#s-langsmith-tracing-when-the-endpoint-fails}

同一份 LangSmith 产品页面还声称，即使 LangSmith 发生故障，你的智能体依然能够照常运行 {{site langchain.com/langsmith/observability}}，而追踪文档则警告进程可能会在所有追踪发送完毕前就退出 {{docs langsmith/trace-with-langchain}}。

**我们实测了** Mac 上针对本地记录器各种故障状态下的表现（因为本地记录器可以按需模拟故障，而托管 API 不能）：每个状态运行一个包含 50 次 Qwen3 4B 智能体运行的进程（共 350 条追踪运行）。[图](#fig-7-6b)展示了最后一次运行结束到进程实际退出之间的等待时间。

```figure
id: fig-7-6b
kind: chart
title: 不同服务端状态下从最后一次运行结束到进程退出的等待秒数
claim: 在所有情况下每次智能体运行都正常返回了答案，但返回失败的接口把进程退出拖延了 9.9 到 17.1 秒，而挂起的接口则让进程永远无法退出。
caption: 每个圆点代表 Mac 上包含 50 次 Qwen3 4B 智能体运行的单个进程，圆点上方的分数表示成功送达服务端的追踪运行数。挂起接口用箭头表示，因为我们在第 300 秒强行杀死了该进程。数据源自 capture/lab/summary/tracing-mac-real.json。
```

- **智能体运行本身：** 在所有情况下，全部 50 次智能体运行都返回了正确答案且没有抛出任何异常。关于“业务运行不受影响”的宣传在这一层面成立。
- **服务端完全宕机（拒绝连接）：** 进程在退出时卡住等待了 9.9 秒，350 条运行一条也没有送到。
- **服务端返回 500：** 客户端算上重试共发了 132 个 POST，进程退出等待了 17.1 秒；350 条运行虽然都发到了服务端，但全被拒收。
- **服务端接受连接但永不响应（挂起）：** 进程再也没有自己退出。我们在第 300 秒（最后一次智能体运行结束后 208 秒）手动杀死了它；截至当时，共有 50 条运行分 6 个相同内容的 POST 发了出去。
- **服务端响应缓慢：** 每次请求耗时 2 秒时，进程退出等了 3.7 秒，全部 350 条运行最终都安全送达。

在当前固定版本下，进程退出时会主动等待追踪队列清空，因此文档里“进程可能来不及发完就退出”的警告在正常服务端下并不会发生；相反，代价转移到了**进程退出等待**上——短生命周期脚本、测试套件或 Serverless 处理函数都得白白卡在退出阶段。建议在你自己可控的时机显式调用 `langchain_core.tracers.langchain` 中的 `wait_for_all_tracers()`：实测调用它之后，退出阶段仅耗时 0.4 秒，而主动刷新本身在正常记录器上耗时 68 ms，在慢速记录器上耗时 4.0 秒。

## 账号接口上报的配额与限制 {#s-langsmith-tracing-the-limits-that-the-account-reports}

客户端会从 `GET /info` 读取批处理参数，同时服务端也在那里公开了自己的各类限制。**我们实测了**免费版新账号从托管 API 的 GET 接口收到的配置返回值：

```listing
title: 托管 API 的 GET /info 返回的批处理配置与限制
source: capture/lab/summary/langsmith-account-mac.json
lang: json
note: 上半部分为批处理配置，下半部分为实例特性标志。
---
  "batch_ingest_config": {
   "scale_down_nempty_trigger": 4,
   "scale_up_nthreads_limit": 16,
   "scale_up_qsize_trigger": 1000,
   "size_limit": 100,
   "size_limit_bytes": 20971520,
   "use_multipart_endpoint": true
  },
…
   "max_longlived_ttl_days": 180,
   "per_project_retention_enabled": false,
   "trace_tier_duration_days": {
    "longlived": 400,
    "shortlived": 14
   },
   "trace_tree_max_runs": 1000,
```

- **单批上限：** 单次 POST 最多携带 100 条运行和 20 MiB 数据，客户端默认使用 multipart 接口。
- **单棵追踪树上限：** 单条追踪最多容纳 1,000 条运行，长时间循环的深度智能体有可能会撞上这个上限。
- **数据保留期：** 新追踪默认属于系统设定的 `shortlived` 层级。`/info` 显示该层级保留 14 天，`longlived` 为 400 天；而 `max_longlived_ttl_days` 标志写着 180（允许范围显示为 30 到 400），我们尚未确认实际生效的是哪一个值。按项目独立配置保留期当前为关闭状态。
- **速率限制：** 没有任何响应带有速率限制头；`/usage-limits` 返回空列表，组织对象的速率限制字段均为 null。
- **套餐容量：** 免费版组织仅允许 1 个工作区和 1 个用户身份。

此外，`GET /sessions` 在响应头中返回了 `deprecation` 标记与 2027 年 7 月 1 日的 `sunset` 日期，并指明替代接口为 `/api/v2/sessions`；SDK 也警告 `list_runs` 将在 2027 年 1 月 31 日后弃用，`read_run` 在源码中也有相同标记 {{code src/langsmith/client.py:4063}}。任何读取或列举运行记录的代码都需要在此之前迁移到新接口。本次测试发送的数据量远未触及上述任何配额上限。

```takeaways
- 当必须把 LangChain 追踪留在本机而不外发时，用 tracing_context(enabled=False) 包住代码。
- 无需 LangSmith 服务端而在内存中收集智能体运行记录时，使用 collect_runs。
- 在脚本或请求处理函数退出前，显式调用 wait_for_all_tracers()。
- 测试代码要读取自己的追踪时，先轮询等待根运行出现结束时间。
- 要预期每个新进程的首次追踪运行会在模型之外多花约 120 ms 的初始化时间。
- 为开启追踪的任务或定时脚本设置进程级超时，因为挂起的追踪接口会让进程在退出时无限卡死。
```

Sources: capture/s_integrations.py, capture/out/42-langsmith.txt; capture/lab/summary/langsmith-account-mac.json, capture/lab/T21-langsmith-account-mac/02-e1-timing.jsonl, capture/lab/T21-langsmith-account-mac/02-e1-timing-requests.jsonl, capture/lab/T21-langsmith-account-mac/03-e1-tree.jsonl, capture/lab/T21-langsmith-account-mac/03b-e1-local.json, capture/lab/T21-langsmith-account-mac/01-account-probe.json, capture/lab/T21-langsmith-account-mac/_scripts/t21_e1_trace.py, capture/lab/T21-langsmith-account-mac/_scripts/t21_probe.py; capture/lab/summary/tracing-mac-real.json, capture/lab/TRC-tracing-mac-real/04-interleave-summary.jsonl, capture/lab/TRC-tracing-mac-real/03-latency-summary.jsonl, capture/lab/TRC-tracing-mac-real/01-failure-summary.jsonl, capture/lab/TRC-tracing-mac-real/02-tracing-context-local.jsonl, capture/lab/TRC-tracing-mac-real/trc_child_real.py, capture/lab/TRC-tracing-mac-real/trc_driver.py; src/langsmith/utils.py、src/langsmith/run_helpers.py、src/langsmith/run_trees.py、src/langsmith/client.py 与 src/langsmith/_internal/_background_thread.py（langsmith v0.14.17）; libs/core/langchain_core/callbacks/manager.py、libs/core/langchain_core/tracers/context.py 与 libs/core/langchain_core/tracers/langchain.py（langchain==1.5.0）; libs/cli/langgraph_cli/deploy.py（langgraph 1.2.22）; langgraph_api/js/remote.py（langgraph-api 0.18.0）; docs.langchain.com（docs 提交 04d4d4a：langsmith/observability-quickstart、langsmith/trace-with-langchain、langsmith/usage-and-billing）; 产品页面 www.langchain.com/langsmith/observability（读取于 2026-11-14）; issue langchain-ai/langchain#41870。
