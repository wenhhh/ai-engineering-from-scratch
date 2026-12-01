# 错误处理器、节点超时与递归限制

> 失败的节点尝试会先交由 `RetryPolicy` 处理，耗尽后再交由 `error_handler`；超时也算作一次失败，而递归限制则负责叫停无限循环。

某个节点调用的外部服务挂了，你希望图先重试几次，不行再跳转到一个报错汇总节点；另一个节点卡死在迟迟不响应的请求上；还有个循环永远满足不了退出条件。LangGraph 为这三种情况各自提供了一项配置，且它们严格按固定顺序生效。

读完本节后，你将能够为节点配置重试策略、错误处理器与超时时间，并准确推算执行次数、设置合理的递归限制。

## 先走 RetryPolicy，再走错误处理器 {#s-error-handlers-node-timeouts-and-the-recursion-limit-retrypolicy-then-the-error-handler}

**RetryPolicy（重试策略）：** 控制失败节点如何重试的配置，包括最大尝试次数 `max_attempts`、重试间隔，以及决定哪些异常需要重试的 `retry_on`。

**错误处理器（Error handler）：** 在节点最后一次重试依然失败后运行的函数。它接收当前状态与一个 `NodeError`，并返回一个状态更新或 `Command`。

捕获套件中的 `flaky` 节点每次尝试都会抛出 `ValueError`。它配置了允许重试 `ValueError`、最多尝试 3 次的策略，以及一个跳转到 `report` 节点的错误处理器：

```listing
title: 同时配置了重试策略与错误处理器的节点
source: capture/s_graph.py
lang: python
---
    def handler(state, error: NodeError):
        return Command(update={"status": f"recovered from {error.node}: {error.error}"}, goto="report")

    g = StateGraph(S)
    g.add_node("flaky", flaky, retry_policy=RetryPolicy(max_attempts=3, initial_interval=0.0, jitter=False, retry_on=ValueError), error_handler=handler)
```

`compile` 会自动为该处理器添加一个名为 `__error_handler__flaky` 的节点。运行时节点一共尝试了三次，随后错误处理器接手并顺利走完了整张图：

```listing
title: 三次尝试后交由错误处理器收尾
source: capture/out/37-error-handler-timeout.txt
lang: json
---
{
  "status": "recovered from flaky: upstream failed on try 3",
  "attempts": 3
}

tries:
[
  1,
  2,
  3
]
```

注意 `max_attempts` 包含首次尝试本身。官方文档的 fault tolerance 页面写明了生效顺序：重试策略优先决定是否重跑，只有用尽所有次数后才会触发错误处理器 {{docs oss/python/langgraph/fault-tolerance}}。在 `StateGraph` 上调用 `set_node_defaults(error_handler=...)` 可以为所有节点统一指定默认处理器；捕获套件中另一个抛出 `KeyError` 的节点就自动走向了它，最终输出 `default handler: KeyError in boom`。

## 默认的 retry_on 不会重试 ValueError {#s-error-handlers-node-timeouts-and-the-recursion-limit-the-default-retry-on-does-not-retry-valueerror}

不带任何参数调用 `RetryPolicy()` 时，默认最多尝试 3 次：第二次前等待 0.5 秒，之后每次翻倍直至上限 128 秒，并附带随机抖动 {{code libs/langgraph/langgraph/types.py}}。它所用的默认 `retry_on` 规则是 `default_retry_on`，该函数会重试 `ConnectionError` 以及来自 `httpx` 和 `requests` 的 500–599 HTTP 状态错误（没有响应对象的 `requests.HTTPError` 也会重试）；而它**不会**重试 `ValueError`、`TypeError`、`ArithmeticError`、`ImportError`、`LookupError`、`NameError`、`SyntaxError`、`RuntimeError`、`ReferenceError`、`StopIteration`、`StopAsyncIteration` 以及其他 `OSError`；除此之外的其余异常均会重试 {{code libs/langgraph/langgraph/_internal/_retry.py}}。

捕获套件给 `flaky` 配了一个允许 2 次尝试但使用默认 `retry_on` 的策略，结果节点只跑了 1 次就直接抛错退出：

```listing
title: 默认 retry_on 下抛出 ValueError 的表现
source: capture/out/37-error-handler-timeout.txt
lang: text
---
raised builtins.ValueError: upstream failed on try 1

tries:
[
  1
]
```

正因如此，你为不稳定外部服务加的重试策略默认不会去无谓地重试解析错误——这通常正是你想要的行为。由于 `KeyError` 继承自 `LookupError`，它同样不会被默认重试。如果你确实需要重试特定异常，请在 `retry_on` 中显式列出这些异常类。

每次重试都会从头重跑整个节点。fault tolerance 页面提醒：失败那次尝试产生的状态写入会被丢弃，但节点内部已经执行的外部副作用却无法撤回 {{docs oss/python/langgraph/fault-tolerance}}。因此每个副作用都要带上幂等键。第 1.1 节展示了这种幂等键在崩溃测试中的实际作用。

## 节点超时 {#s-error-handlers-node-timeouts-and-the-recursion-limit-node-timeouts}

**节点超时（Node timeout）：** 传入 `add_node` 的 `timeout` 参数（单位为秒），用于限制异步节点单次尝试的运行时间；超时后该次尝试会以 `NodeTimeoutError` 失败。

捕获套件中的异步节点 `slow` 休眠 2 秒，同时设置了 0.05 秒的超时。调用 `ainvoke` 时立即抛出超时异常：

```listing
title: 异步节点超出运行超时时间
source: capture/out/37-error-handler-timeout.txt
lang: text
---
raised langgraph.errors.NodeTimeoutError: Node 'slow' exceeded its run timeout of 0.050s (elapsed: <seconds>).
```

超时被视为一次失败尝试，因此同样会先过重试策略，最后才交给错误处理器。为同一节点加上错误处理器后，最终 `status` 中记录了 `NodeTimeoutError: Node 'slow' exceeded its run timeout of 0.050s (elapsed: <seconds>).`，而图顺利跑到了终点。[图](#fig-6-8)画出了节点失败后的完整流转路径。

```figure
id: fig-6-8
kind: decision
title: 节点尝试失败后的处理路径
claim: 每次失败尝试（包括超时）都会先经由 retry_on 判断，只有在最后一次尝试用尽后才会进入 error_handler，否则直接向调用方抛出异常。
caption: 从顶部的失败尝试向下阅读。每个灰色方框代表一次判断，箭头旁标明了捕获套件的实际去向，玫红色方框表示直接逸出 invoke 的异常。数据源自 capture/out/37-error-handler-timeout.txt。
```

超时参数仅适用于异步节点。源码会拒绝在同步节点上设置超时，因为从外部无法强行中断同步 Python 函数 {{code libs/langgraph/langgraph/_internal/_timeout.py}}。捕获套件目前尚未录制这条拒绝报错，相关捕获将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## 递归限制 {#s-error-handlers-node-timeouts-and-the-recursion-limit-the-recursion-limit}

**递归限制（Recursion limit）：** 达到多少步后抛出 `GraphRecursionError` 的步数上限。无论某一步里同时跑了多少个节点，Pregel 循环每走一步都只算作 1 步。

在配置中设置 `recursion_limit=5` 后，一个循环在跑完五步后抛出了如下错误：

```listing
title: 超出递归限制的循环报错
source: capture/out/38-recursion-limit.txt
lang: text
---
raised langgraph.errors.GraphRecursionError: Recursion limit of 5 reached without hitting a stop condition. You can increase the limit by setting the `recursion_limit` config key.
For troubleshooting, visit: https://docs.langchain.com/oss/python/langgraph/errors/GRAPH_RECURSION_LIMIT
```

不同组件里的默认限制有三个截然不同的数值，极易混淆：

| 所在位置 | 默认值 | 由什么决定 |
|---|---|---|
| 已编译的 `StateGraph` | 10007 | `langgraph` 中的 `DEFAULT_RECURSION_LIMIT`，或环境变量 `LANGGRAPH_DEFAULT_RECURSION_LIMIT` |
| `create_agent` 构建的图 | 9999 | `create_agent` 绑定在其图上的配置 |
| `langchain-core` 的 runnable 配置 | 25 | `langchain_core` 中的 `DEFAULT_RECURSION_LIMIT` |

graph API 页面说明该默认值自 `langgraph` 1.1.4 起为 10,007（1.0.6 至 1.1.3 之间为 10,000）{{docs oss/python/langgraph/graph-api}}。许多过时的资料仍说图默认限制是 25——在当前固定版本下，25 只是 `langchain_core` runnable 配置的默认值，图根本不会用它 {{code libs/core/langchain_core/runnables/config.py}}。另外，务必把 `recursion_limit` 放在配置字典的顶层，而不要放进 `configurable` 里面 {{docs oss/python/langgraph/graph-api}}。本手册将这组数值差异记录为冲突 D105，而 Agent Server 上的限制见[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy)。

**我们实测了**无模型纯循环图在 Mac 上的各个默认值（每种情况运行一次）：普通循环在 10007 步停下；设置环境变量为 25 或直接传入 `recursion_limit=25` 后，均在 25 步停下。

接着我们在 x86 服务器虚拟机上用 Qwen3 4B 测试智能体：提示模型不断调用工具直到工具返回 finished（但工具永远不会返回该值）。在 `recursion_limit=25` 下，智能体在 3 次中有 3 次刚好发起了 13 次模型调用；在 `recursion_limit` 为 101 时发起了 51 次；若不设限，实验脚本在运行到 1200 s 时强制叫停，此时已经发起了 121 次模型调用。[图](#fig-6-8b)展示了全部运行数据。

```figure
id: fig-6-8b
kind: chart
title: 触发 GraphRecursionError 前执行的步数
claim: 普通图默认在 10007 步停止，而智能体的每步对应一次模型调用或一次工具调用，因此 25 步上限最多允许 13 次模型调用。
caption: 每个圆点代表一个测试用例，横轴采用对数刻度。纯图数据测自 Mac，智能体数据测自 x86 服务器虚拟机上的 Qwen3 4B；标签注明了用例名称及实际模型调用次数。数据源自 capture/lab/summary/recursion-mac.json 与 capture/lab/summary/recursion-x86.json。
```

也就是说，智能体的每一轮对话占两步：`model` 占一步，`tools` 占一步。由单次模型回复触发的多个并行工具调用会作为同一个 `tools` 步骤中的多个任务一起执行 {{code libs/langchain_v1/langchain/agents/factory.py}}。因此，需要 `n` 轮顺序工具调用外加一次最终回答的智能体，至少需要 `2n + 1` 步。

## RemainingSteps 剩余步数 {#s-error-handlers-node-timeouts-and-the-recursion-limit-remainingsteps}

**RemainingSteps：** 一种可声明为状态键的托管值（managed value）。LangGraph 会自动用距离递归限制还剩的步数填充它，节点与路由函数都可以直接读取。

捕获套件的循环在 `remaining_steps` 小于等于 2 时主动路由到 `END`。传入 `recursion_limit=5` 运行时，图在 `n` 等于 3 时优雅退出，没有抛出任何异常。当你希望长循环在撞上限前主动给出一个部分结果而非直接崩溃时，就非常适合使用它。

```takeaways
- 若需要重试 ValueError 或 RuntimeError，务必在 retry_on 中显式指定异常类型，因为默认策略会跳过它们。
- 配置一个将流程导向故障汇报节点的 error_handler。
- 为耗时不确定的异步节点设置 timeout，并由重试策略将其当作一次失败尝试处理。
- 每次运行时在配置字典的顶层设置 recursion_limit。
- 为需要 n 轮串行工具调用的任务预留至少 2n + 1 步。
- 在循环节点中读取 RemainingSteps，以便在触发异常限制前主动收尾退出。
```

Sources: capture/s_graph.py, capture/out/37-error-handler-timeout.txt, capture/out/38-recursion-limit.txt; capture/lab/summary/recursion-mac.json, capture/lab/T17-claims-mac/01-recursion-limit.jsonl, capture/lab/summary/recursion-x86.json, capture/lab/T17-claims-x86/01-claims.jsonl, capture/lab/T17-claims-x86/02-nolimit.jsonl; libs/langgraph/langgraph/types.py、libs/langgraph/langgraph/_internal/_retry.py、libs/langgraph/langgraph/_internal/_timeout.py、libs/langgraph/langgraph/_internal/_config.py 与 libs/langgraph/langgraph/graph/state.py（langgraph 1.2.22）; libs/core/langchain_core/runnables/config.py 与 libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/fault-tolerance、oss/python/langgraph/graph-api）。
