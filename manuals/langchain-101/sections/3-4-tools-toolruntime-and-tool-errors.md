# 工具、ToolRuntime 与工具错误

> 工具是带有 JSON Schema 的类型化函数，`ToolRuntime` 对模型隐藏了运行时上下文，而默认情况下只有参数错误会被自动转成错误消息继续运行。

你给智能体配了一个读文件的工具，磁盘故障时整个运行直接抛出异常中断。另一次模型往需要整数的参数里传了个字符串，运行却带着一条错误消息继续往下跑了。同一个智能体用两种截然不同的方式处理了这两种失败。

读完本节后，你将能够编写出带清晰 Schema 供模型使用的工具，并在工具内部读取运行时信息。你还可以准确预测每一种工具失败对运行流程的影响。

## 模型看到的 Schema {#s-tools-toolruntime-and-tool-errors-the-schema-the-model-sees}

**工具（Tool）：** 被 `@tool` 装饰的函数，具备名称、描述以及描述其参数的 JSON Schema。

捕获套件用两个带类型注解的参数和一条文档字符串定义了 `add`：

```listing
title: add 工具定义
source: capture/common.py
lang: python
---
@tool
def add(a: int, b: int) -> int:
    """Add two integers."""
    return a + b
```

`@tool` 会根据类型注解构建参数 Schema，并从文档字符串提取工具描述。模型实际收到的结构如下：

```listing
title: add 工具的 Schema
source: capture/out/03-tools.txt
lang: json
---
{
  "description": "Add two integers.",
  "properties": {
    "a": {
      "title": "A",
      "type": "integer"
    },
    "b": {
      "title": "B",
      "type": "integer"
    }
  },
  "required": [
    "a",
    "b"
  ],
  "title": "add",
  "type": "object"
}
```

没有类型注解的工具生成不出有用的 Schema。工具文档页明确指出类型注解是必需的，因为它们决定了输入 Schema {{docs oss/python/langchain/tools}}。文档字符串则是写给模型看的，因为那是模型拿到的唯一说明。

## ToolRuntime {#s-tools-toolruntime-and-tool-errors-toolruntime}

**ToolRuntime：** 一种参数类型，让工具能够访问状态、上下文、存储、流式写入器以及当前工具调用的 ID。

名为 `runtime` 且类型为 `ToolRuntime` 的参数由智能体自动注入，模型永远看不到它，官方文档对此也有一致说明 {{docs oss/python/langchain/tools}}。套件中的工具 `lookup_order` 有两个参数，但暴露给模型的 Schema 里只有一个：

```listing
title: lookup_order 及其参数 Schema
source: capture/out/03-tools.txt
lang: json
note: 先展示工具声明的参数列表，再展示模型看到的 Schema。
---
lookup_order.args:
[
  "order_id"
]

tool_call_schema:
{
  "description": "Look up an order by its id.",
  "properties": {
    "order_id": {
      "title": "Order Id",
      "type": "string"
    }
  },
```

`runtime` 和 `config` 都是保留参数名。工具文档页警告称，工具里如果把业务参数命名为这两个名字，会在运行时引发错误 {{docs oss/python/langchain/tools}}。

在智能体内部，`lookup_order` 读取 `runtime.context` 与 `runtime.tool_call_id`，并通过 `runtime.stream_writer` 写入一个自定义值。该值会先于 `ToolMessage` 出现在 `custom` 流式模式中：

```listing
title: create_agent 内部的 ToolRuntime 行为
source: capture/out/43-tool-runtime-agent.txt
lang: json
note: 仅展示 custom 流式块与工具节点更新，省略两次模型更新。
---
custom:
{
  "lookup": "A-17"
}

updates tools:
[
  {
    "type": "ToolMessage",
    "content": "order A-17: shipped (asked by ada, tool_call_id=<uuid-2>)",
```

请把 `runtime.stream_writer(value)` 当作函数直接调用。`ToolRuntime` 源码文档字符串里的示例写的是 `stream_writer.write(...)` {{code libs/prebuilt/langgraph/prebuilt/tool_node.py:1746}}，但这个方法根本不存在，因为 `StreamWriter` 是一个普通可调用对象 {{code libs/langgraph/langgraph/types.py}}。本手册将这处矛盾记录为冲突 D3。

依赖 `ToolRuntime` 的工具不能脱离智能体单独运行。如果只传业务参数直接调用，它会因为缺少 `runtime` 而抛出 `ValidationError`：

```listing
title: 手动直接调用带有 ToolRuntime 的工具
source: capture/out/03-tools.txt
lang: text
note: 省略 Pydantic 帮助信息行。
---
lookup_order.invoke({'order_id': 'A-17'}):

raised pydantic_core._pydantic_core.ValidationError: 1 validation error for lookup_order
runtime
  Field required [type=missing, input_value={'order_id': 'A-17'}, input_type=dict]
```

测试这类工具时请像捕获套件使用 Qwen3 4B 那样，把它放进真实的智能体中运行。

## 工具错误 {#s-tools-toolruntime-and-tool-errors-tool-errors}

**工具错误（Tool error）：** 智能体执行工具调用期间发生的失败。失败的具体种类决定了整个运行是直接抛错中止，还是继续执行。

智能体通过 `ToolNode` 来执行工具。`create_agent` 使用 `ToolNode` 的默认错误处理器，该处理器只把无效调用转换为错误消息，而把其他所有异常原样向上抛出 {{code libs/prebuilt/langgraph/prebuilt/tool_node.py}}。[Figure](#fig-3-4) 绘制了套件实测的四种情况。

```figure
id: fig-3-4
kind: decision
title: 不同类型的工具失败对运行流程的影响
claim: 参数错误与未知工具名会变成错误状态的 ToolMessage，而工具内部抛出的异常会直接终止运行，除非用中间件捕获转换。
caption: 按每行从左侧失败原因读至右侧最终结果。绿色行会继续进入下一次模型调用，玫瑰红行则会直接从 invoke 抛出异常。数据来自 capture/out/04-tool-errors.txt 与 capture/out/19-mw-shell-files.txt。
```

当模型传入错误参数时，它会被包装成 `status` 为 `error` 的 `ToolMessage`，让模型获得一次纠正机会。捕获套件起初甚至没能诱使 Qwen3 4B 给 `add` 传错参数：让它算 `2.5 + 3` 时，它主动传了 2 和 3 并告知用户工具只收整数；让它在 0 到 10 的音量范围里调到 11 时，它干脆没调工具并直接回复上限是 10。

真正复现出错误参数的，是[第 4.6 节](#s-the-built-in-middleware)中的 Shell 工具：模型连续六次把本应传字符串的命令传成了字典对象：

```listing
title: 模型连续发送格式错误的参数
source: capture/out/19-mw-shell-files.txt
lang: json
note: 仅展示请求 ls 时产出的第一条 ToolMessage。
---
    "content": "Error invoking tool 'shell' with kwargs {'command': {'command': 'ls'}} with error:\n command: Input should be a valid string\n Please fix the error and try again.",
    "name": "shell",
…
    "status": "error"
```

如果模型一直重复同样的错误，重试机会也救不了它，因此务必同时设置递归限制或工具调用次数限制。

真实模型很少凭空捏造一个未提供给它的工具名。面对提示词里提到但并未绑定的 `subtract` 工具，Qwen3 4B 机智地改用 5 和 -3 调用了 `add`。未知工具名往往出现在线程运行中途更换工具集时：捕获套件先暂停了一个带有 `subtract` 的智能体，然后用只带 `add` 的智能体恢复该线程，结果那条已保存的调用立刻变成了错误消息 `Error: subtract is not a valid tool, try one of [add].`。

工具内部抛出的异常则完全不同。在没有中间件时，`invoke` 直接抛出 `RuntimeError: disk on fire`，整个运行立即终止。

而 `ToolErrorMiddleware` 可以把这类异常也转换成错误消息。它的 `on_error` 函数返回的文本会写回消息，使运行得以继续：

```listing
title: ToolErrorMiddleware 将异常转为错误消息
source: capture/out/04-tool-errors.txt
lang: json
note: 仅保留该条 ToolMessage。
---
    "type": "ToolMessage",
    "content": "RuntimeError in flaky_disk: disk on fire",
    "name": "flaky_disk",
    "id": "<uuid-11>",
    "tool_call_id": "<uuid-10>",
    "status": "error"
```

构造 `ToolErrorMiddleware()` 时如果不传入 `on_error`，会在构建阶段就抛出 `ValueError`。另一种处理策略是直接重试：`ToolRetryMiddleware` 会重新执行失败的工具，第 4 部分会统计它的实际尝试次数。

## 工具名称与工具调用 ID {#s-tools-toolruntime-and-tool-errors-tool-names-and-tool-call-ids}

**工具调用 ID（Tool call id）：** 模型分配给每一次工具调用的标识，对应的 `ToolMessage` 必须将它原样带回。

**我们实测了** Qwen3 4B 下的三种边界情况。重复名称用例在 x86 服务器虚拟机上运行 3 次，3 次结果完全一致；并发调用计数用例每个数量运行 1 次；缺少 ID 用例则在 Mac 上使用桩模型（Stub），每种情况运行 1 次。

给 `create_agent` 传入两个同名工具并不会报错。我们把都命名为 `account_action` 的 `safe_lookup` 和 `privileged_delete` 一起传进去，结果列表里排在后面的那个工具直接覆盖了前者：模型只看到后者的 Schema，每次调用也只会执行后者。把 `privileged_delete` 放在第二个时，所有对 `account_action` 的调用都会执行 `privileged_delete`。

在真实模型上，模型的决策也只遵循排在后面的工具描述：当它看到 `Delete an account.` 时会拒绝查询请求，遇到删除请求时则直接执行 `privileged_delete`。Issue langgraph#7988 报告了这个问题 {{issue langgraph#7988}}。务必确保每个工具的名称全局唯一。

如果模型服务端返回了不带 ID 的工具调用，会以两种方式破坏运行。我们用一个桩模型向 `ChatOpenAI` 与 `create_agent` 发送两条不带 ID 的并行调用。在 `invoke` 与 `stream_mode="messages"` 下，两个工具全都真正执行了，随后运行抛出 `TypeError: Tool lookup returned unexpected type: <class 'str'>`——副作用已经发生，运行却报错失败。而在 `stream_events` v3 下，两条调用的 ID 都被强转成了 `""`，两个工具各自执行，产出的两个 `ToolMessage` 也都顶着同一个 `""` ID。Issue langchain#40531 报告了这一静默转换 {{issue langchain#40531}}。

没有真实模型会产出缺少 ID 的调用：Ollama 0.31.1 在两条路径上都会附带 ID，因此上述结果来自 Mac 上的桩模型。

我们在 x86 服务器虚拟机上让 Qwen3 4B 分别尝试同时发起 1、2、4、8 和 16 次并行调用，模型实际分别产出了 2、2、4、8 和 16 次调用（每个数量运行 1 次）。无论通过 `ChatOllama` 还是通过 Ollama 的 `/v1` 路径接入 `ChatOpenAI`，每一次调用都带有 ID。

在 v3 下，位于流最后一个块中的工具调用片段会丢失。标记了 `chunk_position="last"` 的消息块会从 `content_blocks` 中读取已解析的完整工具调用（替代分片块），且只保留带有 ID 的调用 {{code libs/core/langchain_core/messages/ai.py}}。半截参数片段无法独立解析，于是 `chunks_to_events` 拿不到任何增量 {{code libs/core/langchain_core/language_models/_compat_bridge.py}}。在一个模拟该行为的假模型上（真实模型不会产生这种输入），第二次调用变成无效工具调用并收到一条错误 `ToolMessage`；若没有 ID，两次调用中会有一个根本不会运行。

`ChatOpenAI` 会在流末尾发送一个空块来收尾，因此不受影响。如果你实现自定义模型，请务必照此处理。

## 每次工具调用对应一条 ToolMessage {#s-tools-toolruntime-and-tool-errors-one-toolmessage-for-each-tool-call}

工具文档页指出，历史记录中的每一次工具调用都必须有一条对应的 `ToolMessage` 作答 {{docs oss/python/langchain/tools}}。智能体会在上述所有情况（包括各种错误情况）下自动替你维护这条不变量。你自行编写的消息编辑代码（例如裁剪或摘要压缩）也必须同样遵守它。

```takeaways
- 为每个工具参数加上类型注解，并面向模型写清楚文档字符串。
- 使用类型为 ToolRuntime 的 runtime 参数来访问上下文、状态与流式写入器。
- 把 runtime.stream_writer(value) 当作函数直接调用。
- 当工具内部异常不应中断整个智能体运行时，添加 ToolErrorMiddleware。
- 在自行修改消息列表时，务必保证每个工具调用都有对应的 ToolMessage。
- 确保每个工具名称唯一，因为同名工具中最后一个会悄无声息地胜出。
- 自定义模型在流式输出结束时应发送一个标记为 last 的空消息块。
```

Sources: 捕获代码与输出 capture/common.py, capture/s_start.py, capture/out/03-tools.txt, capture/out/43-tool-runtime-agent.txt, capture/out/04-tool-errors.txt, capture/out/19-mw-shell-files.txt；实验数据 capture/lab/summary/parallel-tools-x86.json, capture/lab/T08-parallel-tools-x86/01-counts.jsonl, capture/lab/T08-parallel-tools-x86/02-raw-ollama.jsonl, capture/lab/T08-parallel-tools-x86/03-dupnames.jsonl, capture/lab/T08-parallel-tools-x86/t08_real.py；capture/lab/summary/parallel-tools-mac.json, capture/lab/T08-parallel-tools-mac/02-idless-and-dupnames.jsonl, capture/lab/T08-parallel-tools-mac/t08_ids.py；issue langgraph#7988, issue langchain#40531；源码位置 libs/core/langchain_core/messages/ai.py 与 libs/core/langchain_core/language_models/_compat_bridge.py（langchain-core 1.8.0）；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/tools）；libs/prebuilt/langgraph/prebuilt/tool_node.py 与 libs/langgraph/langgraph/types.py（langgraph 1.2.22）；libs/core/langchain_core/tools（langchain==1.5.0）。
