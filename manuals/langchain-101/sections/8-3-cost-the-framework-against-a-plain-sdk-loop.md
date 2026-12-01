# 成本对比：框架与裸 SDK 循环

> `create_agent` 相比裸循环每次模型调用仅增加约 5 ms 耗时且不增加 token，而 Deep Agents、未压缩的长线程和故障追踪端点则会显著抬高开销。

你们团队已经用 `openai` 客户端写好了一个稳定运行的裸循环。在迁移到 LangChain 之前，有人问起这会带来多少额外成本。答案由多个维度组成：单次调用耗时、token 数、请求体字节数、导入耗时、磁盘占用、检查点以及追踪。

学完本节后，你将能够说清技术栈每一层给单次运行带来的增量开销，并决定把成本花在何处。

## 成本总表 {#s-cost-the-framework-against-a-plain-sdk-loop-the-cost-sheet}

**我们实测了**下表的每一行数据，均在单台机器上完成，表中标明了具体机器与运行次数。Mac 是 10 核 64 GiB 内存的 Apple M1 Max，测试期间共享给其他任务。x86 服务器虚拟机配置为 32 vCPU 与 48 GiB 内存。两台机器硬件不同，因此只在同一行内比较数值，切勿跨行对比。

| 成本项 | 裸循环 | LangChain | 测试机器与次数 | 对应章节 |
|---|---|---|---|---|
| 一次包含三次 Qwen3 4B 调用的运行中，模型之外的耗时 | 25.1 ms（占运行的 1.3%） | `create_agent` 为 37.6 ms（2.3%），同轮次多出 15.6 ms | Mac，各 40 次运行 | 本节 |
| 该运行三次调用在 Qwen3 4B 上的提示 token | 261, 300, 340 | 相同 | Mac，各 40 次运行 | 本节 |
| 该运行三次调用在 Qwen3 4B 上的请求字节数 | 679, 936, 1,199 | 696, 948, 1,206 | Mac，各 40 次运行 | 本节 |
| 在 Qwen3 8B 上回答单个词的提示 token | 28 | `create_agent` 为 28，`create_deep_agent` 为 2,279 | Mac，各 3 次运行 | [7.4](#s-deep-agents-0-7) |
| 已写入字节码时的导入耗时 | `openai` 为 0.329 s | `create_agent` 与 `ChatOpenAI` 为 0.831 s | Mac，各 10 次运行 | [3.1](#s-install-and-the-package-map) |
| 安装体积 | 14 个包，26,356 KiB | 44 个包，54,312 KiB | Mac，各安装一次 | [3.1](#s-install-and-the-package-map) |
| `PostgresSaver` 单次检查点写入（5,000 步中最后 10 步的中位数） | 无 | 普通列表 148.65 ms，使用 `DeltaChannel` 为 1.13 ms | x86 服务器虚拟机，1 次运行 | [5.5](#s-context-engineering-and-summarization) |
| 开启追踪（对接本地录制器）时 Qwen3 4B 智能体运行的模型外耗时 | 无 | 26.3 ms（关闭追踪为 17.7 ms），占运行 0.5% | Mac，各 60 次交叉运行 | [7.6](#s-langsmith-tracing) |
| 单个中间件钩子每次执行的耗时 | 无 | 节点钩子 183 至 190 µs，包装钩子 45 至 50 µs，占真实 Qwen3 4B 运行的 0.2% 至 0.5% | x86 服务器虚拟机（负载 14 至 25），每格 20 次运行 | 本节 |

本节其余部分展开前两项以及最后一项的完整录制细节，其他章节未重复展示这些内容。[第 9.7 节](#s-workers-the-advisory-lock-and-cost) 根据实测 token 计算了整段客服对话的费用：在 Claude Haiku 5.5 上每 1,000 次对话为 $0.61。

## 单次运行耗时 {#s-cost-the-framework-against-a-plain-sdk-loop-time-per-run}

录制任务是一个需要依次调用 `add` 和 `multiply` 两个工具、共触发三次模型调用的问题。八个程序针对 Ollama 上的 Qwen3 4B 运行了该任务，其中五个走 `/v1` 路径，三个走原生路径。代理负责为每次模型调用计时。每次运行都得到了正确答案，且每个程序都以相同参数调用了相同的工具。

**模型外耗时（Time outside the model）：** 一次运行的挂钟时间减去其在代理处测得的模型调用时间。它也包含 HTTP 客户端与代理转发开销，因此裸循环同样会有这部分时间。

- **裸 `openai` 循环**：使用 `openai` 客户端、消息列表以及遍历工具调用的循环。
- **`ChatOpenAI.bind_tools` 循环**：同样的循环结构，仅将客户端替换为 `langchain-openai` 的模型对象。
- **`create_agent`**：使用 `ChatOpenAI` 和上述两个工具构建的智能体。
- **带 `InMemorySaver` 的 `create_agent`**：在同一个智能体上加上检查点器与线程 ID。
- **手写 `StateGraph`**：由模型节点、`ToolNode` 与 `tools_condition` 组成，手写还原 `create_agent` 的同款图结构。
- **原生路径程序**：裸 `ollama` 循环、搭配 `ChatOllama` 的 `create_agent`，以及搭配 `ChatOllama` 的手写 `StateGraph`，全部走 `/api/chat`。

```figure
id: fig-8-3
kind: chart
title: 一次包含三次 Qwen3 4B 调用的运行中的模型外耗时
claim: 在一次 1.8 秒的真实运行中，create_agent 的模型外耗时为 37.6 ms，裸 openai 循环为 25.1 ms，手写 StateGraph 为 36.7 ms。
caption: 每个点为 Mac 上的一次运行，每个程序按打乱轮次各运行 40 次，黑线为中位数。来自 capture/lab/summary/overhead-mac-real.json。
```

**我们实测了** Mac 上在 2 轮预热之后打乱顺序执行的 40 轮运行，每个程序共计 40 次。[图 8.4](#fig-8-3) 展示了每次运行的结果。每次运行在依次调用 `add(2, 3)` 和 `multiply(5, 4)` 后都返回了 20。裸循环的模型外耗时中位数为 25.1 ms，`bind_tools` 循环为 29.3 ms。`create_agent` 为 37.6 ms，带 `InMemorySaver` 时同样为 37.6 ms，手写 `StateGraph` 为 36.7 ms。与同一轮次的裸循环相比，它们分别增加了 6.6、15.6、12.2 和 11.5 ms。

在原生路径上，裸 `ollama` 循环的模型外耗时为 11.7 ms。使用 `ChatOllama` 的 `create_agent` 为 29.0 ms（多出 13.0 ms），手写 `StateGraph` 为 22.2 ms（多出 7.8 ms）。

分摊到每次模型调用，智能体层大约增加 4 到 5 ms 总耗时，其中 CPU 开销约 3 ms。在 `/v1` 路径上，模型外耗时占整个 1.7 到 2.0 秒运行的 1.3% 到 2.3%。受机器上其他负载影响，模型自身耗时在每次运行间会在 1.2 秒到 3.7 秒之间波动。因此对比时应看模型外耗时，而不是总挂钟时间。

## Token 与请求字节数 {#s-cost-the-framework-against-a-plain-sdk-loop-tokens-and-request-bytes}

框架有可能会悄悄增加 token：例如自带系统提示词、额外工具字段或模式定义。`create_agent` 并不会增加任何 token。**我们实测了** Mac 上代理为每次请求记录的 Ollama 返回用量，每个程序运行 40 次。一个程序的每次运行都包含完全相同的三次调用：

| 调用次序 | 裸循环：字节数、提示 token、补全 token | `create_agent`：字节数、提示 token、补全 token |
|---|---|---|
| 1 | 679, 261, 25 | 696, 261, 25 |
| 2 | 936, 300, 25 | 948, 300, 25 |
| 3 | 1,199, 340, 3 | 1,206, 340, 3 |

两次对比中，每次调用的 token 数完全一致。`create_agent` 的请求体仅在每次调用上长出 7 到 17 字节。

**我们捕获了**代理处两个程序的原始请求体（各 5 次运行），并逐次调用进行了对比。每一字节的差异都列在下面这份账本中：

```listing
title: create_agent 向每次请求额外添加的字节
source: capture/lab/last-two-mac/03-request-body-diff.txt
lang: text
note: 裁剪至每次请求的差异账本。其余字节为相同键值按不同顺序排列。
---
### request 1: a_plain_openai (679 B) vs c_create_agent (696 B), round 1, raw bodies as sent
…
  +15 B  "stream":false added
  +2 B  "temperature":0 -> "temperature":0.0
  ledger sum +17 B; measured +17 B
### request 2: a_plain_openai (936 B) vs c_create_agent (948 B), round 1, raw bodies as sent
…
  +15 B  "stream":false added
  +2 B  "temperature":0 -> "temperature":0.0
  +2 B  assistant turn 1: "content":"" -> "content":null
  +3 B  assistant turn 1: arguments {"a":2,"b":3} -> {"a": 2, "b": 3}
  -10 B  assistant turn 1: "index":0 dropped
  ledger sum +12 B; measured +12 B
### request 3: a_plain_openai (1199 B) vs c_create_agent (1206 B), round 1, raw bodies as sent
…
  +2 B  assistant turn 2: "content":"" -> "content":null
  +3 B  assistant turn 2: arguments {"a":5,"b":4} -> {"a": 5, "b": 4}
  -10 B  assistant turn 2: "index":0 dropped
  ledger sum +7 B; measured +7 B
```

`ChatOpenAI` 会加上 `"stream": false`，并把 temperature 写成浮点数，这部分在每次调用上固定占 17 字节。对于历史记录中此前的每次工具调用，它会发送 `"content": null`，而裸循环则是原样回显 Ollama 返回的空字符串。此外它在重新序列化参数时会加上空格，同时省去了裸循环从 `model_dump()` 复制来的 `"index": 0`。这部分每轮反而少了 5 字节。两者的工具模式作为 JSON 是等价的，只是字节排布不同：`create_agent` 会把 `"type": "object"` 写在 `"required"` 之后，并在每条消息中把 `"content"` 写在 `"role"` 之前。

请求头只有两个字段不同。LangChain 程序会发送 `x-stainless-raw-response: true`，因为 `ChatOpenAI` 通过 `with_raw_response` 调用客户端 {{code libs/partners/openai/langchain_openai/chat_models/base.py}}。而在录制到的请求中，它们也没有发送裸循环附带的 `x-stainless-read-timeout`。

Deep Agents 运行框架（harness）是唯一的例外。在 Qwen3 8B 上，`create_deep_agent` 每次调用比裸循环多发出 2,075 到 2,251 个提示 token。对于单个词的回答，这是裸循环 token 数的 81.4 倍；对于两次工具调用任务是 10.0 倍；对于文件任务是 9.1 倍。[第 7.4 节](#s-deep-agents-0-7) 与 [图 7.8](#fig-7-4) 展示了每次调用的具体数字。只有当你确实需要它的规划、文件操作或子智能体能力时，才值得支付这些 token。

[第 1.2 节](#s-do-you-need-langchain) 的任务测试集在更大规模上得出了相同结论。深度智能体发出的提示 token 是裸循环的 3.6 到 4.3 倍。在 Claude Haiku 5.5 上，这意味着每次调用多出约 3,570 个 token。提示词缓存（Prompt caching）会显著改变账单。在 Claude 上开启缓存后，深度智能体的费用是裸循环的 1.16 到 1.24 倍；而若无缓存按牌价计费，则是 3.10 到 3.14 倍。

## 导入耗时与磁盘占用 {#s-cost-the-framework-against-a-plain-sdk-loop-imports-and-disk}

对于 CLI 工具、测试运行和无服务器（serverless）处理函数而言，进程启动成本至关重要。[第 3.1 节](#s-install-and-the-package-map) 结合 [图 3.2](#fig-3-1b) 给出了导入时间。在字节码已写入磁盘的情况下，导入 `create_agent` 与 `ChatOpenAI` 的中位数耗时为 0.831 秒，而 `import openai` 仅需 0.329 秒。在无字节码的首次冷启动中，两者分别耗时 2.64 秒与 1.064 秒。安装体积大约翻倍：54,312 KiB 对比 26,356 KiB。

## 检查点 {#s-cost-the-framework-against-a-plain-sdk-loop-checkpoints}

除非某个通道（channel）只保存增量变更，否则检查点器在每一步都会写入完整状态。[第 5.5 节](#s-context-engineering-and-summarization) 结合 [图 5.12](#fig-5-5b) 展示了录制数据。在采用普通消息列表的 `PostgresSaver` 上，10 步时最后 10 次写入的中位数耗时为 2.88 ms。到了 5,000 步时，这一数字飙升到 148.65 ms。

一条 5,000 步的线程占用了 7,289 MB。而使用 `DeltaChannel`（每 100 步保存一次快照）时，写入耗时始终保持在 1.1 ms 左右，线程总占用仅为 81 MB。请对长线程做摘要压缩，并实测自己业务线程的步数规模。

## 追踪 {#s-cost-the-framework-against-a-plain-sdk-loop-tracing}

追踪会同时增加单次运行耗时与进程退出耗时。[第 7.6 节](#s-langsmith-tracing) 结合 [图 7.13](#fig-7-6) 测量了这两部分开销。面对立即响应的本地录制器，开启追踪给 Qwen3 4B 上 1.6 秒的智能体运行增加了 7.4 ms。在七个测试进程中有六个在首次被追踪运行期间花费了 83 到 243 ms 的模型外耗时。遇到故障的端点会让进程退出卡住 10 到 17 秒，而挂起无响应的端点甚至会让进程一直无法退出。

[第 9.4 节](#s-opentelemetry-spans-with-langsmith-off) 使用自建 OpenTelemetry span 来追踪服务。当 `LANGSMITH_TRACING` 为 false 或未设置时，录制器未收到任何请求。

## 中间件钩子 {#s-cost-the-framework-against-a-plain-sdk-loop-middleware-hooks}

每个中间件钩子要么在图中增加一个节点，要么在调用外层增加一层包装，如 [第 4.5 节](#s-middleware-hooks-and-their-order) 所示。节点钩子（如 `before_model`）在每次运行时都会给循环增加一步。包装钩子（如 `wrap_model_call`）只增加一次函数调用，不增加图节点。

**我们实测了**该项开销：在 x86 服务器虚拟机上用 Ollama 运行 Qwen3 4B。框架耗时定义为挂钟时间减去模型调用内部耗时。一次包含两次模型调用和一次工具调用的运行总耗时 2.61 秒，其中框架占 5.88 ms。测试组分别包含 1、10 或 20 个空操作中间件，打乱轮次后每组计时运行 20 次。每次运行均得到正确答案。单次钩子调用的开销计算方式为：中位数随中间件数量变化的斜率除以单次运行中该钩子的调用次数。

| 钩子 | 单次运行调用次数 | 每次调用开销 | 挂载 20 个中间件时的框架耗时 | 挂载 20 个时的图节点数 |
|---|---|---|---|---|
| `before_model` | 2 | 183 µs | 13.2 ms | 24 |
| `after_model` | 2 | 190 µs | 13.5 ms | 24 |
| `before_agent` | 1 | 187 µs | 9.6 ms | 24 |
| `wrap_model_call` | 2 | 45 µs | 7.7 ms | 4 |
| `wrap_tool_call` | 1 | 50 µs | 6.9 ms | 4 |

框架耗时占整次运行的比例在无中间件时为 0.2%，在挂载 20 个节点钩子时为 0.5%。当时系统平均负载达到 14 至 25，因为 Ollama 占满了所有 CPU 核心。因此请重点关注耗时占比以及节点钩子与包装钩子之间的倍率关系，而非绝对微秒数值。

**我们实测了**九种内置中间件配置：在同一个 x86 服务器虚拟机上搭配 Qwen3 4B 以相同方法进行，每组运行 20 次。前七组各包含单个中间件，一组包含五个 `PIIMiddleware` 实例，最后一组包含由五种中间件组成的栈。测试中均未触发任何实际动作：没有重试、没有触及上限、没有生成摘要、也没有触发中断。

| 中间件及配置 | 单次运行增加耗时 | 图节点数 |
|---|---|---|
| `ToolRetryMiddleware()` | 0.14 ms | 4 |
| `ModelRetryMiddleware()` | 0.15 ms | 4 |
| 带有永不触发条件的 `SummarizationMiddleware` | 0.36 ms | 5 |
| `ToolCallLimitMiddleware(run_limit=1000)` | 0.75 ms | 5 |
| 对实际运行工具不触发中断的 `HumanInTheLoopMiddleware` | 0.86 ms | 5 |
| `ModelCallLimitMiddleware(run_limit=1000)` | 1.30 ms | 6 |
| `PIIMiddleware("email", strategy="redact")` | 1.36 ms | 6 |
| 五个 `PIIMiddleware` 实例，每种类型一个 | 4.77 ms | 14 |
| 由摘要、PII、模型调用上限、工具重试和人工审核组成的栈 | 3.39 ms | 10 |

开销随图节点数量线性增长。重试类中间件采用包装方式，增加耗时不到 0.2 ms；而每个带图节点的中间件增加 0.4 到 1.4 ms。五个 PII 实例使一次 2.64 秒的 Qwen3 4B 运行增加了 4.8 ms，占比 0.4%。因此请按功能需求选用中间件，并在需要执行数千次高速调用的循环中避免使用节点钩子。

```takeaways
- 为 create_agent 在模型之外的开销预留每次模型调用约 5 ms 的预算，在本地模型运行中占比不到 3%。
- create_agent 发出的提示 token 数量与你的裸循环完全一致。
- 为工具能力而选用 Deep Agents 时务必开启提示词缓存，因为每次调用会多携带数千个 token。
- 当线程步数可能达到数千步时，使用 DeltaChannel 或摘要压缩。
- 对于 CLI 工具或无服务器处理函数等短生命周期进程，把导入耗时计入启动预算。
- 在开启追踪的进程退出前，调用 wait_for_all_tracers()。
- 当中间件需要在高速循环的每次调用上执行时，优先选择包装钩子而非节点钩子。
```

Sources: capture/lab/summary/overhead-mac-real.json, capture/lab/T01-overhead-mac-real/01-runs.jsonl, capture/lab/T01-overhead-mac-real/t01_real.py, capture/lab/T01-overhead-mac-real/mr_common.py, capture/lab/last-two-mac/02-request-bodies.jsonl, capture/lab/last-two-mac/03-request-body-diff.txt, capture/lab/last-two-mac/lt2_body_diff.py, capture/lab/last-two-mac/lt2_diff.py, capture/lab/last-two-mac/lt_common.py; capture/lab/bench/summary-mac.json, capture/lab/bench/runs/main.jsonl, capture/lab/bench/runs/cost-ledger.jsonl; capture/lab/summary/import-times-mac.json, capture/lab/summary/install-size-mac.json, capture/lab/summary/tokens-mac.json, capture/lab/summary/checkpoint-cost-x86.json, capture/lab/summary/tracing-mac-real.json; capture/lab/summary/middleware-x86.json, capture/lab/T11-middleware-cost-x86/01-cost.jsonl, capture/lab/T11-middleware-cost-x86/t11_real.py; capture/lab/summary/middleware-mac.json; langchain-openai 1.8.0 中的 libs/partners/openai/langchain_openai/chat_models/base.py。（本节来源）
