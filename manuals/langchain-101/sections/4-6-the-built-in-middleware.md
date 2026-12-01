# 内置中间件全览

> `langchain` 1.5.0 自带 19 个内置中间件类，每个都建立在六个钩子中的一个或两个之上；官方文档还列出了另外 3 个，它们其实来自 Deep Agents。

你需要限制模型调用次数、为不稳定的工具加上重试，并在发出邮件前加上一道人工审核。这些能力在 `langchain.agents.middleware` 中都有现成的类，但其中好几个类的默认参数远没有名字听起来那么省心。

读完本节后，你将能够根据需求挑选合适的内置中间件，说出它使用哪个钩子以及最关键的默认参数，并快速定位到本手册中实测该中间件的章节。

## 固定版本下的 19 个类 {#s-the-built-in-middleware-the-19-classes-at-the-pin}

**内置中间件（Built-in middleware）：** `langchain` 包从 `langchain.agents.middleware` 导出的中间件类。

该模块一共导出了 50 个名称，其中 19 个是中间件类 {{code libs/langchain_v1/langchain/agents/middleware/__init__.py}}。下表列出了每一个类的钩子以及你必须了解的默认行为：

| 类名 | 使用的钩子 | 功能与关键默认值 | 对应章节 |
|---|---|---|---|
| `SummarizationMiddleware` | `before_model` | 用第二个模型生成摘要来替换旧消息。默认 `trigger=None`，因此从不触发。 | [5.5](#s-context-engineering-and-summarization) |
| `ContextEditingMiddleware` | `wrap_model_call` | 用 `ClearToolUsesEdit` 从请求中清理旧工具结果，但状态中仍保留它们。 | 本节 |
| `HumanInTheLoopMiddleware` | `after_model`, `wrap_tool_call` | 在指定工具执行前暂停等待人工决策。默认模式为 `batched`。 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| `ModelCallLimitMiddleware` | `before_model`, `after_model` | 按单次运行或单个线程限制模型调用次数。默认 `exit_behavior` 为 `end`。 | 本节 |
| `ToolCallLimitMiddleware` | `after_model` | 限制单个或全部工具的调用次数。默认 `exit_behavior` 为 `continue`。 | 本节 |
| `ToolRetryMiddleware` | `wrap_tool_call` | 失败后重试工具调用，默认对任何异常最多共尝试 3 次。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `ModelRetryMiddleware` | `wrap_model_call` | 模型调用出错后重试，默认最多共尝试 3 次。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `ModelFallbackMiddleware` | `wrap_model_call` | 当模型抛错时，依次调用列表中的下一个备用模型。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `ModelRefusalMiddleware` | `wrap_model_call` | 当回复包含拒绝内容块时，抛出 `ModelRefusalError`。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `ToolErrorMiddleware` | `wrap_tool_call` | 将工具内部异常转换为错误状态的 `ToolMessage`，必须传入 `on_error`。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| `PIIMiddleware` | `before_model`, `after_model` | 识别一种个人敏感数据并执行脱敏、掩码、哈希或拦截。默认仅检查输入。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| `ModelRouterMiddleware` | `before_agent`, `wrap_model_call` | 询问决策模型本次运行选用哪个模型。据发布说明，为 1.5.0 新增的 beta 功能。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| `AutoModeMiddleware` | `wrap_tool_call` | 询问决策模型某次工具调用是否有风险并予以拦截。据发布说明，为 1.5.0 新增的 beta 功能。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| `TodoListMiddleware` | `wrap_model_call`, `after_model` | 注入 `write_todos` 工具与提示词，并将待办列表保存在 `state["todos"]`。 | 本节 |
| `LLMToolSelectorMiddleware` | `wrap_model_call` | 每次模型调用前询问模型（默认为智能体自身模型）应绑定哪些工具。 | 本节，[4.4](#s-many-tools-and-the-tool-selector) |
| `LLMToolEmulator` | `wrap_tool_call` | 让模型虚构指定工具的返回结果用于测试，真实工具体不会执行。 | 本节 |
| `ProviderToolSearchMiddleware` | `wrap_model_call` | 将工具延迟加载交由 Anthropic 或 OpenAI 的服务端工具搜索处理。 | 本节 |
| `ShellToolMiddleware` | `before_agent`, `after_agent` | 注入 `shell` 工具并在每次运行期间维护一个 Shell 会话。默认直接在宿主机运行。 | 本节 |
| `FilesystemFileSearchMiddleware` | 无，仅添加工具 | 在指定根目录下注入 `glob_search` 与 `grep_search` 工具。 | 本节 |

[Figure](#fig-4-6) 按所使用的钩子对这 19 个类进行了分组。一个类使用什么钩子，就决定了它究竟作用于请求、结果还是步骤之间的状态。

```figure
id: fig-4-6
kind: tree
title: 按钩子分类的 19 个内置中间件类
claim: 10 个内置类仅包装模型或工具调用，8 个会添加自己的图节点，还有 1 个仅添加工具。
caption: 自根节点向下阅读。每个分支对应一类钩子，每个叶子是一个中间件类。在节点钩子分支下，类名下方列出了它使用的全部钩子。数据来自 libs/langchain_v1/langchain/agents/middleware（langchain==1.5.0）与 capture/out/09-middleware-order.txt。
```

## 文档列出了 22 个 {#s-the-built-in-middleware-the-documentation-lists-22}

预构建中间件文档页列出了 22 个与模型提供商无关的中间件 {{docs oss/python/langchain/middleware/built-in}}。其中 19 个正是上表中的类，另外 3 个是 `FilesystemMiddleware`、`SubAgentMiddleware` 和 `RubricMiddleware`，需要从 `deepagents` 导入。文档页虽然在代码示例里写了导入语句，但总览表并没有标注各自属于哪个包。本手册仅统计属于 `langchain` 的 19 个类，并将这处差异记录为冲突 D130。第 7.4 节会讲解 Deep Agents 中间件，本节末尾则实测了其中的 `RubricMiddleware`。

## 调用次数限制 {#s-the-built-in-middleware-call-limits}

`ModelCallLimitMiddleware` 通过 `run_limit` 限制单次运行的模型调用次数，通过 `thread_limit` 限制整个线程的累计次数。采用默认 `exit_behavior="end"` 时，超限后会直接返回一条 AI 消息替代下一次模型调用：

```listing
title: ModelCallLimitMiddleware(run_limit=1) 在一次模型调用后的输出
source: capture/out/11-mw-call-limits.txt
lang: json
note: 仅保留运行的最后一条消息，省略其前的工具调用与工具结果。
---
    "type": "AIMessage",
    "content": "Model call limits exceeded: run limit (1/1)",
```

改用 `exit_behavior="error"` 时，运行会抛出带着相同提示文本的 `ModelCallLimitExceededError`。由于线程级计数保存在检查点中，因此使用 `thread_limit` 时必须配置检查点器；在设置 `thread_limit=2` 的线程第三轮对话中，模型直接返回了 `Model call limits exceeded: thread limit (2/2)`。

`ToolCallLimitMiddleware` 用于限制工具调用次数。采用默认 `exit_behavior="continue"` 时，超出限制的那次调用会收到一条错误 `ToolMessage`，而同一批次中的其他调用仍会正常执行：

```listing
title: ToolCallLimitMiddleware(tool_name='add', run_limit=1) 遇到同消息两次调用时的输出
source: capture/out/11-mw-call-limits.txt
lang: json
note: 仅展示两条 ToolMessage，省略 ID 字段。
---
    "type": "ToolMessage",
    "content": "Tool call limit exceeded. Do not call 'add' again.",
    "name": "add",
…
    "tool_call_id": "<uuid-10>",
    "status": "error"
  },
  {
    "type": "ToolMessage",
    "content": "2",
    "name": "add",
…
    "tool_call_id": "<uuid-9>",
    "status": "success"
```

模型在同一条回复里请求了 `add(1, 1)`（`<uuid-9>`）和 `add(2, 2)`（`<uuid-10>`）。第二次调用被拦截，且错误消息排在了状态列表前面；不过模型最终还是靠自己的心算答出了 2 + 2 等于 4。

如果设为 `exit_behavior="end"`，运行会在该批处理结束后以 `Tool call limit reached: run limit exceeded (2/1 calls).` 停止；如果设为 `error`，则会抛出 `ToolCallLimitExceededError`。注意在 `continue` 模式下，模型后续依然可能继续请求该工具或者不调工具直接作答，因此若成本受限，务必同时叠加模型调用次数限制。

## 规划与上下文编辑 {#s-the-built-in-middleware-planning-and-context}

`TodoListMiddleware` 会注入 `write_todos` 工具及一段说明它的系统提示词，每次调用都会整体替换 `state["todos"]` 中的列表。捕获套件让 Qwen3 4B 先制定计划、执行加法，然后把计划标记为完成。模型依次调用了 `write_todos`、`add` 和又一次 `write_todos`，最终状态里保存了包含两项的清单：

```listing
title: 运行结束后 state["todos"] 中的内容
source: capture/out/17-mw-todo-context-editing.txt
lang: text
note: 仅展示输出状态中的 todos 键。
---
todos:
[
  {
    "content": "Understand the task: calculate 2 + 3",
    "status": "completed"
  },
  {
    "content": "Perform the addition: 2 + 3",
    "status": "completed"
  }
]
```

`ContextEditingMiddleware` 配合 `ClearToolUsesEdit` 会将发往模型请求中的旧工具结果替换为 `[cleared]`。套件在 `trigger=10`、`keep=1` 的设置下发送了三次工具结果，最终模型只看到了最新一条结果以及两个占位符：

```listing
title: 配置 ClearToolUsesEdit(trigger=10, keep=1) 后模型收到的消息
source: capture/out/17-mw-todo-context-editing.txt
lang: json
---
[
  "Add three pairs: 1 + 1, 2 + 2, and 3 + 3.",
  "",
  "[cleared]",
  "",
  "[cleared]",
  "",
  "result 6 result 6 result 6 result 6 result 6 "
]
```

模型依然答出了 2、4 和 6，因为原题本身就写出了这三对数字。由于这种编辑发生在 `wrap_model_call` 钩子中，它只改变发送给模型的请求，状态里依然完整保存着每一条工具结果，检查点体积也会照常增长。[第 5.5 节](#s-context-engineering-and-summarization)将其与摘要压缩方式进行了对比。

## 工具选择、模拟与服务端搜索 {#s-the-built-in-middleware-tool-selection-emulation-and-tool-search}

`LLMToolSelectorMiddleware` 会询问一个模型应当绑定哪些工具；如果不传 `model` 参数，它默认询问智能体自身的模型 {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:278}}。[第 4.4 节](#s-many-tools-and-the-tool-selector)实测了它对准确率与费用的影响。设置 `max_tools=1` 后，智能体模型在三个工具里只看到了一个。由于选择器在每次智能体模型调用前都要跑一遍，一次包含两次智能体模型调用的运行总计触发了四次模型调用：

```listing
title: 启用 LLMToolSelectorMiddleware(max_tools=1) 时智能体模型收到的调用
source: capture/out/18-mw-selection-emulation.txt
lang: json
note: 智能体模型的首次调用，原本绑定有 add、get_weather 与 send_email。
---
    "model": "agent",
    "call": 1,
    "messages": [
      "human: Weather in Pune?"
    ],
    "tools": [
      "get_weather"
    ]
```

`LLMToolEmulator` 会把列出的工具调用转发给一个模型，并用它生成的文本作为工具返回结果，真实工具体完全不执行。模拟器模型生成结果后，产出的 `ToolMessage` 内容为 `Email sent successfully to ops@example.com. 📩`。使用它时务必显式传入 `model`，因为其默认值是一个硬编码的 Anthropic 模型，不传时会发出已弃用警告 {{code libs/langchain_v1/langchain/agents/middleware/tool_emulator.py}}。

`ProviderToolSearchMiddleware` 要求底层模型提供商支持服务端工具搜索。在 `ChatOllama` 上它会抛出 `ValueError` 并提示 `but got 'ollama'; supported providers: anthropic, openai`。在没有待延迟工具时它会直接透传请求。本版本尚未在真实提供商上实测它，计划在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## Shell 与文件搜索 {#s-the-built-in-middleware-shell-and-file-search}

`ShellToolMiddleware` 会注入一个 `shell` 工具，在 `before_agent` 中启动一个 Shell 会话并在 `after_agent` 中关闭它。套件在两次运行中要求 Qwen3 4B 在工作区里执行一条命令，但模型一次都没能跑起来：它连续 13 次把本应传字符串的命令参数传成了字典对象，每次都被参数校验拦截：

```listing
title: 校验失败的 shell 工具调用
source: capture/out/19-mw-shell-files.txt
lang: json
note: 仅展示请求 ls 时第一条 ToolMessage 的内容。
---
    "content": "Error invoking tool 'shell' with kwargs {'command': {'command': 'ls'}} with error:\n command: Input should be a valid string\n Please fix the error and try again.",
```

随后模型反过来向用户抱怨说工具本身坏了。因此，在依赖任何中间件自带工具前，请务必先在你的目标模型上实测它能否正确调用。

在未指定 `execution_policy` 时，该中间件默认使用 `HostExecutionPolicy`，也就是直接以你当前的系统权限在宿主机上执行命令 {{code libs/langchain_v1/langchain/agents/middleware/shell_tool.py}}。如果希望隔离执行，可以选用 `DockerExecutionPolicy` 或 `CodexSandboxExecutionPolicy`。[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)专门讨论了其中的安全风险。

`FilesystemFileSearchMiddleware` 会在指定 `root_path` 下提供 `glob_search` 和 `grep_search` 工具，返回路径均以该根目录为起点；设置 `use_ripgrep=False` 时会使用纯 Python 搜索。在套件测试中，`glob_search` 查询 `**/*.py` 正常返回了 `/src/app.py`，但全部 8 次 `grep_search` 调用均告失败，因为模型把 `include` 参数传成了类似 `{'pattern': '*.py'}` 的对象。经历 10 次模型调用后模型放弃了尝试，并把责任推给了工具。

## RubricMiddleware：来自 Deep Agents 的评分中间件 {#s-the-built-in-middleware-rubricmiddleware-a-grader-from-deep-agents}

**RubricMiddleware：** `deepagents` 中的中间件，根据评分标准（Rubric）对智能体的回答进行打分。调用方通过状态键 `rubric` 传入评分标准；未传入时该中间件什么也不做 {{code libs/deepagents/deepagents/middleware/rubric.py}}。当智能体准备结束时，由一个评分模型读取完整交互记录并对每条标准给出结论。若结论为 `needs_revision`，智能体会被打回继续运行；达到 `max_iterations` 轮次后以 `max_iterations_reached` 结束。

**我们实测了**该中间件在首批基准测试中 Qwen3 8B 纯循环失败的 25 项任务上的效果。执行智能体为配置该中间件与 `max_iterations=3` 的 `create_agent`（Qwen3 8B），评分模型则使用 Mac 上第二个 Ollama 0.31.1 实例中的 Qwen3 14B。

评分标准包含四条：所有事实均来自工具结果；答案已以正确数值提交过一次；所有要求的修改均已落实；请求的每个部分都已完成。

每项任务运行一次。25 项任务的样本量较小，且专门挑自纯循环失败的任务。[Figure](#fig-4-6b) 展示了每一项运行的情况。

```figure
id: fig-4-6b
kind: chart
title: RubricMiddleware 在 Qwen3 8B 纯循环失败的 25 项任务上的表现
claim: Qwen3 14B 评分器在 14 次运行中给出了 satisfied 结论，但其中 12 次依然没有通过状态检查。
caption: 每一行代表一项任务。方块按顺序列出评分器的历次结论，下一列为真实状态检查结果，Calls 列统计执行智能体的模型调用次数。数据来自 capture/lab/bench2/summary-bench2.json。
```

最终只有 3 项任务通过：`r06`、`sql03` 与 `sql09`。有 12 次运行在第一轮就被评分器判为 `satisfied`，但其中 11 次实际上没通过状态检查。另有 11 次运行跑满了轮次上限，其中就包括 `r06`。

引入评分标准后，执行智能体的模型调用次数从 108 次涨到 173 次，提示词 Token 从 75,987 涨到 174,192；评分模型额外增加了 56 次调用与 113,851 个提示词 Token。三轮对话任务 `multi13` 在每一轮都触发了多轮打分，共耗费 9 次评分调用与 22 次执行调用。全部 25 项任务总耗时高达 16,841 秒（纯循环原本只需 446 秒），其中 11,379 秒花在了评分模型上。由于 Mac 当时处于共享使用状态，这些耗时仅作上限参考。

归根结底，评分器的上限取决于它背后的模型：14B 评分器把十几次实际失败的运行判成了满意。在依赖任何评分器结论前，务必先用真实的状态检查器去校准它。

```takeaways
- 使用 SummarizationMiddleware 时务必设置 trigger，否则默认配置永远不会触发摘要。
- 需要彻底兜底终止循环时，把 ToolCallLimitMiddleware 与 ModelCallLimitMiddleware 配对使用。
- 使用 ModelCallLimitMiddleware 的 thread_limit 时必须传入检查点器。
- 在非沙箱环境中启用 ShellToolMiddleware 时，务必更换默认的 HostExecutionPolicy。
- 从 deepagents（而非 langchain）导入 FilesystemMiddleware、SubAgentMiddleware 与 RubricMiddleware。
- 上线 RubricMiddleware 前先用状态检查器核验其准确性，14B 评分器放过了 12 次失败的运行。
```

Sources: 捕获输出与代码 capture/out/09-middleware-order.txt, capture/out/11-mw-call-limits.txt, capture/out/17-mw-todo-context-editing.txt, capture/out/18-mw-selection-emulation.txt, capture/out/19-mw-shell-files.txt, capture/s_middleware.py；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/middleware/built-in）；源码位置 libs/langchain_v1/langchain/agents/middleware（langchain==1.5.0）；实验记录 capture/lab/bench2/summary-bench2.json, capture/lab/bench2/runs/rubric.jsonl, capture/lab/bench2/logs/q-rubric.log, capture/lab/bench2/kit2/run2.py；libs/deepagents/deepagents/middleware/rubric.py（deepagents==0.7.38）。
