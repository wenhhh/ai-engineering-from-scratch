# Deep Agents：什么时候框架真的帮得上忙

> 深度智能体（Deep Agent）在 Claude 上打平了普通循环，费用是其 1.16 到 1.24 倍；但在小型本地模型上表现明显落后，罪魁祸首主要是它默认基于状态的虚拟文件系统。

你听说深度智能体会规划任务、管理文件并调度子智能体，于是用 `deepagents` 0.7.38 搭了一个。在 Claude 上，凡是普通循环能通过的任务它全能通过；可一换到 Qwen3 4B，20 项文件任务里它失败了 18 项，其中不少次还言之凿凿地告诉你它已经改好了文件——而磁盘上的文件根本纹丝未动。

读完本节后，你将能够说出 `create_deep_agent` 在 0.7.38 版本中为 `create_agent` 额外添了什么以及何时值得使用，能够为其文件工具选对后端，并能在开启与未开启提示词缓存时准确估算 token 开销。

## 核心立场 {#s-deep-agents-0-7-the-position}

- **把 Deep Agents 用在搭配提示词缓存的前沿大模型上。** 在 Claude 上，它通过了 99/99 与 30/30 项任务，与普通循环持平，费用仅为其 1.16 至 1.24 倍。
- **让默认的深度智能体远离小型本地模型。** Qwen3 4B 作为深度智能体在 99 项任务中通过 55 项，而普通循环通过 70 项；Qwen3 8B 分别为 58 项与 74 项。
- **处理真实磁盘文件时务必传入 `FilesystemBackend`。** 默认后端会把文件存在智能体状态里；给任务目录挂载 `FilesystemBackend` 后，Qwen3 4B 在 20 项文件任务中的通过数从 2 项跃升至 16 项。
- **隐藏内置文件工具对小模型处理文件有帮助，但会拖累其他任务。** 配置隐藏轮廓（profile）后，Qwen3 4B 的文件任务从 2 项升至 14/20 项，但总通过数仍停在 55/99 项。
- **依赖 eval 工具前先做实测。** Claude Haiku 5.5 开启它通过了 39/39 项，但除非提示词明确要求，否则从不主动调用；三款本地模型更是一次也没调用过。
- **预留 3.6 到 4.3 倍的提示词 token 预算。** 在支持缓存的服务商上这多花不了多少钱，但在本地模型上会实打实变成耗时：Qwen3 4B 单任务中位耗时从 9.1 秒涨到 22.6 秒。

## create_deep_agent 构建了什么 {#s-deep-agents-0-7-what-create-deep-agent-builds}

**深度智能体（Deep agent）：** 由 `deepagents` 包中的 `create_deep_agent` 构建的智能体。本质上就是一张在你的中间件外围套上了一套固定中间件栈的 `create_agent` 图。

`create_deep_agent` 接收与 `create_agent` 相同的核心参数：模型、工具、系统提示词、中间件、检查点器与存储，并额外增加 `subagents`、`skills`、`memory`、`permissions`、`backend` 与 `interrupt_on` {{code libs/deepagents/deepagents/graph.py}}。它返回的依然是 `create_agent` 的已编译图。

核心中间件组排在最前，顺序依次为：`FilesystemMiddleware`、带通用子智能体的 `SubAgentMiddleware`、`_ParentNotifierMiddleware`、摘要中间件（summarization），以及 `PatchToolCallsMiddleware`。你自己传入的中间件紧接在这组之后。

尾部则是模型轮廓（model profile）、技能、提示词缓存、记忆与人工审批中间件，最后压阵的是 `UnsupportedContentMiddleware` 与 `ModelRefusalMiddleware` {{code libs/deepagents/deepagents/graph.py:921-994}}。Anthropic 的提示词缓存中间件无论用什么模型都会加入，只是对其他提供商什么也不做 {{code libs/deepagents/deepagents/graph.py:968}}。如果你传入了与内置中间件同名的自定义中间件，它会就地替换掉内置的那个 {{code libs/deepagents/deepagents/graph.py:223-262}}。其中有两个中间件还会向图中添加独立节点，正如捕获套件在 Qwen3 4B 上的运行所示：

```listing
title: 深度智能体的图节点列表
source: capture/out/41-deep-agent.txt
lang: json
---
[
  "__start__",
  "model",
  "tools",
  "_ParentNotifierMiddleware.after_agent",
  "PatchToolCallsMiddleware.before_agent",
  "__end__"
]
```

模型（model）与工具（tools）节点就是[第 1.3 节](#s-one-create-agent-run)的智能体循环，其余中间件栈都在这两个节点内部以模型/工具调用环绕钩子的形式运行。

[图](#fig-7-4e)根据 Mermaid 文本绘制了已编译图的结构。`model` 上还有一条指向自身的条件边——只要任意中间件定义了 `wrap_model_call` 钩子，`create_agent` 就会加上这条边，而深度智能体栈里有好几个这样的中间件 {{code libs/langchain_v1/langchain/agents/factory.py:1772-1776}}。调用 `get_graph(xray=True)` 看到的依然是这六个节点，因为子智能体是在 `task` 工具内部运行的，本身并不是这张图的节点。

```figure
id: fig-7-4e
kind: structure
title: 深度智能体的图结构
claim: 深度智能体在常规循环外围添加了两个钩子节点，其 tools 节点挂载了 add、execute 以及八个内置工具。
caption: 从顶部的 __start__ 向下阅读。蓝色方框为钩子节点，model 上的小环为其指向自身的条件边。数据源自 capture/out/53-draw-deep-agent.txt。
```

## 0.7.38 版本深度智能体的工具清单 {#s-deep-agents-0-7-the-tools-of-a-deep-agent-at-0-7-38}

捕获套件用 Ollama 上的 Qwen3 4B、`add` 工具以及系统提示词 `You keep notes.` 调用了 `create_deep_agent`。主智能体每次模型调用都拿到了九个工具：

```listing
title: 首次模型调用时绑定的工具列表
source: capture/out/41-deep-agent.txt
lang: json
note: 节选了六次调用中的第一次。第五次调用是子智能体，它拥有除 task 外的其余全部工具。
---
    "call": 1,
    "tools": [
      "ls",
      "read_file",
      "write_file",
      "edit_file",
      "delete",
      "glob",
      "grep",
      "task",
      "add"
    ],
    "first message": "system: You keep notes.",
    "message count": 2
```

[图](#fig-7-4b)展示了每个工具和每块状态的来源。

```figure
id: fig-7-4b
kind: structure
title: create_deep_agent 添加的工具与状态
claim: 在 0.7.38 版本中，深度智能体会获得七个文件工具和一个 task 工具、状态中的 files 通道以及两个中间件节点，但没有待办列表。
caption: 从顶部的调用函数向下阅读至工具、状态与子智能体。绿色方框代表工具，青绿色方框代表状态，箭头表示 task 调用。数据源自 capture/out/41-deep-agent.txt。
```

**虚拟文件系统（Virtual filesystem）：** 深度智能体状态中的 `files` 通道。在默认后端 `StateBackend` 下，所有文件工具读写的都是这个状态通道，完全不碰磁盘 {{code libs/deepagents/deepagents/graph.py:684}}。

运行中，模型先后调用 `add`、用 `write_file` 写入 `/notes.md`、用 `ls` 列出目录，再通过 `task` 询问通用子智能体，最后往文件里只写了求和结果 `5`。运行结束时，文件及其内容与两个时间戳留在了线程状态里：

```listing
title: 最终状态中的 files 通道
source: capture/out/41-deep-agent.txt
lang: json
---
{
  "/notes.md": {
    "content": "5",
    "encoding": "utf-8",
    "created_at": "<time>",
    "modified_at": "<time>"
  }
}
```

检查点器会把该文件通道随同其余状态一起保存下来，因此线程存活期间文件也会跨重启保留。[第 6.7 节](#s-subgraphs-and-multi-agent-patterns)已经追踪过那次 `task` 调用与子智能体的执行。

有两处资料与这里的工具清单存在冲突。`create_deep_agent` 的文档字符串在默认工具里写了 `execute` 却没写 `delete` {{code libs/deepagents/deepagents/graph.py}}——实际上 `execute` 只在支持命令执行的后端下才会出现，默认后端并不支持——冲突登记表将其记为 D8。官方文档的 overview 页面还声称 Deep Agents 默认带有规划功能（planning）{{docs oss/python/deepagents/overview}}，这就是冲突 D109。以当前固定版本的代码为准：没有待办列表，但有 `delete` 工具。

## 小模型 vs 前沿大模型 {#s-deep-agents-0-7-small-model-frontier-model}

**我们实测了**深度智能体与普通循环在 Mac 上[第 1.2 节](#s-do-you-need-langchain) 99 项任务基准集上的表现。Qwen3 4B 与 Qwen3 8B 通过 Ollama 以温度 0 运行，Claude 模型通过 API 运行。深度智能体传入每道题的任务工具、我们的系统提示词以及默认后端。[图](#fig-1-2)展示了全部任务的分布。

| 模型 | 任务数 | 普通循环 | 深度智能体 | 结果完全一致数 |
|---|---|---|---|---|
| Claude Haiku 5.5 | 99 | 99 | 99 | 99 |
| Claude Sonnet 5.5 | 30 | 30 | 30 | 30 |
| gpt-oss 20B | 30 | 28 | 24 | 26 |
| Qwen3 14B | 30 | 26 | 24 | 24 |
| Qwen3 8B | 99 | 74 | 58 | 73 |
| Qwen3 4B | 99 | 70 | 55 | 42 |

在 Claude 上，换用这个框架没有产生这套测试集能分辨出的任何差异——两边都是满分，微弱差异体现不出来。但在本地模型上，深度智能体少通过了 2 到 16 项任务。

丢分集中在两类任务里：在文件任务上，罪魁祸首就是默认后端，下一小节会详述。

在检索任务上，Qwen3 4B 的深度智能体在 20 题中有 6 题根本没调任何工具，直接回答自己访问不到数据。而在其余 59 项任务上，深度智能体的通过数反而高于普通循环：Qwen3 4B 为 46 对 39，Qwen3 8B 为 47 对 44。可见该框架并不是全面削弱小模型。

## 默认后端把文件存在状态里 {#s-deep-agents-0-7-the-default-backend-keeps-files-in-state}

测试集里的每道文件任务都会给智能体提供五个操作任务文件夹的工具，而评分器检查的正是那个磁盘文件夹。与此同时，深度智能体自身还自带七个文件工具；在默认后端下，这七个工具读写的是初始为空的 `files` 状态通道。于是当模型选用 `ls` 时，它看到的是一片空白：

```listing
title: 在自己空的虚拟文件系统中查找文件的深度智能体
source: capture/lab/bench/runs/main.jsonl
lang: json
note: Qwen3 4B 的单行记录，已节略至工具调用序列、最终回复与运行后的磁盘文件夹状态。题目要求修改 config.ini 中的端口。
---
{"run_id": "cd6b9ad2", "tag": "main", "ts": "2026-11-14T19:31:56", "task_id": "files03", "family": "files", "harness": "deep_agent", "model": "qwen3:4b-instruct-2507-q4_K_M", …"tool_seq": ["glob", "ls"], "final_text": "I see that there are no files in the current directory at all. This means there is no config.ini file to modify. …"final_state": {"config.ini": "[server]\nhost=0.0.0.0\nport=8080\nworkers=4\n"}}
```

如果模型反过来用内置工具执行写入，它改的也只是状态通道，随后还会自信地报告修改成功。Qwen3 14B 就曾用 `edit_file` 和 `write_file` 删掉了一行并宣布大功告成，而磁盘上的原文件毫无变化：

```listing
title: 修改了状态却没修改磁盘的深度智能体
source: capture/lab/bench/runs/main.jsonl
lang: json
note: Qwen3 14B 的单行记录，已节略至工具调用序列、最终回复与运行后的磁盘文件夹状态。
---
{"run_id": "3fc1e4ca", "tag": "main", "ts": "2026-11-15T02:13:58", "task_id": "files16", …"tool_seq": ["edit_file", "ls", "write_file"], "final_text": "The line `DEBUG=true` has been removed from `settings.env`, and the file has been updated.", …"final_state": {"settings.env": "HOST=localhost\nDEBUG=true\nPORT=5000\n"}}
```

**FilesystemBackend：** 将深度智能体的文件工具映射到磁盘目录的后端。在默认的 `virtual_mode=True` 下，所有路径都限定在 `root_dir` 内读取，任何企图逃出该目录的路径都会被拒绝 {{code libs/deepagents/deepagents/backends/filesystem.py:130-168}}。注意它只限制路径，并不隔离进程。

**我们实测了**在 Mac 上给上述三个模型配上 `FilesystemBackend(root_dir=<task folder>, virtual_mode=True)` 重跑这 20 项文件任务的结果。[图](#fig-7-4c)展示了每道题的成败及实际使用的文件工具类型。

```figure
id: fig-7-4c
kind: chart
title: 20 项文件任务：普通循环、默认深度智能体与挂载磁盘的深度智能体
claim: 在 Qwen3 4B 上，默认深度智能体在 20 次运行中有 18 次使用了内置文件工具并失败 17 次，而挂载 FilesystemBackend 后分数恢复到与普通循环一致。
caption: 每个方块代表一道任务，蓝色或紫色表示通过，玫红色表示失败。绿色圆点标记使用了 Deep Agents 文件工具写入的运行，灰色圆点标记仅使用其读取的运行；右侧一列统计了使用内置文件工具的总次数。数据源自 capture/lab/bench/summary-mac.json。
```

| 模型 | 普通循环 | 默认深度智能体 | 挂载 `FilesystemBackend` 的深度智能体 |
|---|---|---|---|
| Claude Haiku 5.5 | 20 中 20 | 20 中 20 | 20 中 19 |
| Qwen3 8B | 20 中 17 | 20 中 5 | 20 中 9 |
| Qwen3 4B | 20 中 16 | 20 中 2 | 20 中 16 |

Claude Haiku 5.5 在默认后端下仅在 20 次中有 6 次用过内置文件工具（而且全只是 `glob`），随后就切换到了任务自带工具。Qwen3 4B 在默认后端下有 18/20 次选择了内置文件工具，并败掉了其中 17 次；换成磁盘后端后，它依然在 18 次中选用了内置工具，其中 15 次用它们写入了文件，并顺利通过了其中的 12 次（总计 16 次通过）。Qwen3 8B 提升较小，从 5 涨到了 9，其余 11 次依然交出了错误的目录状态。

可见，对于偏爱内置工具的模型，默认虚拟后端反而会帮倒忙。要么让所有文件工具都作用于真实目录（传入指向该目录的 `FilesystemBackend`），要么考虑屏蔽重复工具；我们本次没有测试“只保留内置工具并配合磁盘后端”的组合。

## 通过 Harness Profile 隐藏文件工具 {#s-deep-agents-0-7-a-harness-profile-that-hides-the-file-tools}

**运行框架轮廓（Harness profile）：** `deepagents` 中用于针对特定模型提供商调整 `create_deep_agent` 行为的配置。轮廓可以通过 `excluded_tools` 排除指定工具，通过 `system_prompt_suffix` 向系统提示词追加文本，并通过 `register_harness_profile` 注册。

捕获套件针对 `ollama` 提供商测试了两个轮廓：轮廓 A 排除了前面列出的八个内置文件工具（`ls`、`read_file`、`write_file`、`edit_file`、`glob`、`grep`、`delete` 与 `execute`）；轮廓 B 在此基础上又向提示词追加了一句话。

那句话说明了三点：任务自带工具是访问数据的唯一途径；内置工作区是空的；智能体不得进行任务委派。

两个轮廓都保留了 `task`。在链式任务中，首次模型调用绑定了 7 个工具：`task`、五个任务工具以及 `submit_answer`。

**我们实测了**轮廓 B 在全部 99 项任务上的表现，以及轮廓 A 在 30 任务子集上的表现（对比 Qwen3 4B 与 Qwen3 8B）。测试机器为 Mac（Apple M1 Max、64 GiB 内存），Ollama 0.31.1 以温度 0、随机种子 42 对每项任务运行一次。正式开跑前，抽测三项任务所得的工具调用与提示词 token 数与同一服务器上首次基准测试完全一致。

| 各任务族通过数 | 4B 普通 | 4B 深度 | 4B 深度 + B | 8B 普通 | 8B 深度 | 8B 深度 + B |
|---|---|---|---|---|---|---|
| chain（20） | 9 | 17 | 6 | 15 | 17 | 12 |
| sql（19） | 15 | 11 | 10 | 10 | 11 | 8 |
| retrieval（20） | 15 | 7 | 11 | 13 | 6 | 10 |
| files（20） | 16 | 2 | 14 | 17 | 5 | 15 |
| multiturn（20） | 15 | 18 | 14 | 19 | 19 | 18 |
| 合计（99） | 70 | 55 | 55 | 74 | 58 | 63 |

轮廓 B 确实达成了它原本的设计目标：Qwen3 4B 的文件任务从 2/20 涨到 14/20，Qwen3 8B 从 5/20 涨到 15/20。但在 4B 上总分并没有跟着上升——链式任务从 17 暴跌到 6，且有 30 次运行直接把工具调用当成普通文本输出（默认深度智能体只有 12 次）。8B 的总分从 58 涨到 63，但依然比普通循环少了 11 项。

另一方面，提示词长度确实大幅缩水：Qwen3 4B 累计读取了 608,010 个提示词 token，远低于默认深度智能体的 1,591,270 个（普通循环为 365,915 个）；Qwen3 8B 分别为 467,536、1,311,726 与 353,608 个。

在 30 任务子集上，轮廓 A 在 Qwen3 4B 和 8B 上分别通过 19 和 16 项，轮廓 B 分别通过 18 和 17 项，而普通循环在相同任务上为 23 和 18 项。30 项任务的样本量波动较大，1 到 2 项的差距应视为随机噪声。另外，轮廓测试期间 Mac 同时在运行其他任务，因此此处不列出运行时间。

## eval 工具与程序化工具调用 {#s-deep-agents-0-7-the-eval-tool-and-programmatic-tool-calling}

**程序化工具调用（Programmatic tool calling）：** 模型不再每步只调用一个工具，而是直接编写一段小程序一次性串联调用多个工具。在 `langchain-quickjs` 0.3.12 中，`CodeInterpreterMiddleware(ptc=tools)` 会添加一个 `eval` 工具，它在 QuickJS 沙箱中执行 JavaScript，并将所列工具注入一个 `tools` 对象中。

**我们实测了**在 39 项需要多次查询与简单算术的 chain 和 sql 任务上的四组对照方案：普通循环、默认深度智能体、搭载 `CodeInterpreterMiddleware(ptc=<the task tools>)` 的深度智能体，以及在提示词里额外增加一句话的版本（要求模型在遇到超过一次查询或需要算术的任务时编写一段 `eval` 程序）。Claude Haiku 5.5 从 Mac 通过 API 跑完了全部四组。

Qwen3 8B、Qwen3 14B 与 gpt-oss 20B 在 Ollama 上运行了前三组，每题一次；其中 Qwen3 14B 与 gpt-oss 20B 的普通循环行仅涵盖 30 任务子集里的 12 项 chain 和 sql 任务。Qwen3 8B 加上提示句子的那一组在启动时因服务端返回 404 失败，故无数据。[图](#fig-7-4f)展示了各组结果。

```figure
id: fig-7-4f
kind: chart
title: 四个模型在 39 项任务上启用与禁用 eval 工具的通过率
claim: eval 工具没有提升这四个模型中任何一个的通过数，反而使提示词 token 数增加了 1.8 到 2.6 倍。
caption: 柱高代表任务通过比例，柱旁数字为通过数。调用数与提示词 token 为整组总计，秒数为单任务中位耗时（Mac 在测试期间存在其他负载）。数据源自 capture/lab/bench2/summary-bench2.json。
```

Claude Haiku 5.5 在全部四组中都拿到了 39/39 的满分。但在不加提示引导的组别里，它在 39 次运行中有 0 次调用 `eval`——多出来的工具只是白白增加了模式定义 token，总提示词 token 从默认深度智能体的 93 万涨到了 171 万。

加上引导句子后，Haiku 在 39 次运行中有 12 次调用了 `eval`（总计调用 42 次），这 12 次全落在 chain 任务上且全部通过，期间有 3 次 `eval` 调用因 `SyntaxError` 失败。[图](#fig-7-4g)对比了这两组表现。

```figure
id: fig-7-4g
kind: chart
title: Claude Haiku 5.5 搭配 eval 工具在提示词引导前后的表现
claim: 加上明确要求使用 eval 的提示后，Haiku 在 39 项中有 12 项调用了它，在相同通过数下费用从 $0.028 升至 $0.038。
caption: 每个方块代表一道任务，深色方块表示运行中调用过 eval。成对柱状条按较大值归一化展示各组总指标。数据源自 capture/lab/bench2/summary-bench2.json。
```

这段 JS 程序也并没有减少调用轮数：在那 12 项链式任务上，引导组发起了 67 次模型调用，而未引导组只有 53 次；全部 39 项任务合计为 187 次对 173 次。在同样的 39 项任务上，普通循环费用为 $0.021，默认深度智能体为 $0.022。

三款本地模型在全部 117 次运行中一次都没有调用过 `eval`，反而是 Qwen3 8B 和 gpt-oss 20B 在部分运行中用起了内置的 `glob`、`ls` 或 `grep`。通过数方面，Qwen3 8B 为 23/39、Qwen3 14B 为 29/39、gpt-oss 20B 为 35/39，分别比默认深度智能体少了 5、2 和 2 项；在 39 题规模下，这点差距处于随机波动范围内。

它们的提示词 token 分别是默认深度智能体的 2.6、2.2 与 2.3 倍。Qwen3 8B 的单任务中位耗时飙升到 142.5 秒（默认深度智能体为 14.5 秒）——该数据测自高负载的共享 Mac，应视为上限参考。

## token 开销，以及缓存如何改变它 {#s-deep-agents-0-7-tokens-and-what-a-cache-does-to-them}

深度智能体会在每次模型调用时把自身所有工具的模式定义发出去。我们更早的一次实验在单次调用级别精确计量了这份开销。

**我们实测了**三种运行框架在 Mac（Apple M1 Max、10 核、64 GiB 内存）上的提示词 token 消耗，模型为 Ollama 上的 Qwen3 8B（温度 0、随机种子 42）。每项任务在每种框架下运行三次，共计 27 次运行。对比的三种框架分别是基于 `ollama` 客户端的普通循环、`create_agent` 以及 `create_deep_agent`。[图](#fig-7-4)展示了每次模型调用的用量。

```figure
id: fig-7-4
kind: chart
title: 三种运行框架下每次模型调用的提示词 token 数
claim: create_agent 每次调用发送的提示词 token 与普通循环完全一致，而 Deep Agents 每次调用额外增加了 2,075 到 2,251 个 token。
caption: 每个圆点代表 Mac 上 Qwen3 8B 的单次模型调用，同一格内的三次运行圆点完全重合，格上方数字为单次运行的提示词总 token。数据源自 capture/lab/summary/tokens-mac.json。
```

| 任务 | 模型调用次数 | 普通循环 | `create_agent` | `create_deep_agent` | Deep 相对普通循环倍数 |
|---|---|---|---|---|---|
| 单词回答 | 1 | 28 | 28 | 2,279 | 81.4 倍 |
| 两次算术工具调用 | 2 | 480 | 480 | 4,818 | 10.0 倍 |
| 先写文件再读文件 | 3 | 773 | 773 | 7,013 | 9.1 倍 |

在整套任务基准集的所有七款模型上，总提示词 token 比例为 3.6 到 4.3 倍，正如[图](#fig-1-2b)所示。深度智能体的中位模型调用次数与普通循环持平，但在 Claude Haiku 5.5 上每次调用多发送约 3,570 个提示词 token，在 Qwen3 8B 上多发送约 2,160 个。

在本地模型上，多出来的每一个 token 都会在每一次调用中被重新读取计算一遍。Qwen3 4B 作为深度智能体的中位单任务耗时为 22.6 秒，而普通循环只需 9.1 秒；Qwen3 8B 则分别为 11.6 秒与 10.1 秒。

而在 Claude 上，提示词缓存只需按原价的十分之一读取这些重复前缀。**我们实测了** API 针对每次调用实际报告的缓存命中量：在全部调用总量中，深度智能体在 Haiku 上有 96% 的提示词 token 来自缓存读取，在 Sonnet 上为 94%；而仅标记了系统提示词的普通循环在两款模型上均为 67%。[图](#fig-7-4d)展示了每项任务的美元花费。

```figure
id: fig-7-4d
kind: chart
title: 普通循环与深度智能体在开启与不计缓存时的单任务美元花费
claim: 按目录价计算，深度智能体在 Claude 上的费用是普通循环的 3 倍多；而在计入提示词缓存后，Haiku 上仅为其 1.16 倍、Sonnet 上为 1.24 倍。
caption: 每个圆点代表一项任务（对数刻度），黑色横杠为中位数。“List price”按基础单价计算所有 token，“billed”计入 API 返回的缓存读取折扣，右侧标注了整组总计金额。数据源自 capture/lab/bench/summary-mac.json。
```

整套基准测试下来，Claude Haiku 5.5 上深度智能体跑 99 项任务总共花了 $0.052，普通循环花了 $0.045；Claude Sonnet 5.5 跑 30 项任务分别花了 $0.327 与 $0.263。若没有缓存而按目录价计费，这两组费用本会是普通循环的 3.10 倍和 3.14 倍。

## 0.7 版本有哪些改动 {#s-deep-agents-0-7-what-changed-in-0-7}

更新日志列出了 `deepagents` 0.7.0 的核心变更 {{docs oss/python/releases/changelog}}：

- **待办列表变为可选开启。** `create_deep_agent` 不再默认挂载 `TodoListMiddleware`。若需要恢复 `write_todos`、`todos` 通道及规划提示词，请手动从 `langchain.agents.middleware` 导入并传入 `middleware=[TodoListMiddleware()]`。
- **默认基础提示词改为空。** 过去手写的基础提示词已移除，`BASE_AGENT_PROMPT` 被标记为弃用并将在 0.9.0 删除 {{code libs/deepagents/deepagents/graph.py}}。不过针对已知模型的运行框架轮廓仍可能追加一小段提示词。
- **新增 `delete` 工具。** 用于删除文件或目录；同时 `write_file` 现在遇到已存在文件会直接覆盖，不再报错。
- **工具输出文本格式变更。** 当 `ls` 或 `glob` 无结果时现在返回 `No files found` 而非 `[]`，且 `read_file` 不再输出行号前缀栏。任何解析工具输出的下游代码都必须跟着修改。
- **移除后端工厂函数。** 现在必须直接传入后端实例，且必须为 `StoreBackend` 显式提供 `namespace`。

传 `model=None` 目前仍被接受且默认指向通过 `langchain-anthropic` 调用 Claude Sonnet 4.6，但自 0.5.3 起已被标记弃用 {{code libs/deepagents/deepagents/graph.py}}。请始终显式传入模型。

对于没有内置运行框架轮廓的模型（比如 Ollama 上的模型），基础提示词是空的。即使你不传系统提示词，`deepagents` 0.7.38 依然会发出一条内容为空的 `SystemMessage`。我们在 Qwen3 8B 上的运行记录显示首次调用包含 2 条消息且系统提示词字符数为 0：

```listing
title: Qwen3 8B 上深度智能体的首次模型调用
source: capture/lab/T09-tokens-mac/05-analysis.txt
lang: text
note: 简单问答任务的汇总行及其唯一一次调用记录。
---
('trivial', 'deep_agent') n 3 ok 3 calls [1, 1, 1] in_total [2279] out_total [2] secs median 46.07
    call: in 2279 out 2 msgs 2 sys_chars 0 tools 8 schema_chars 10527 -> []
```

这条空消息本身不产生额外 token 开销：在 Qwen3 上，带这条空消息的请求与不带它的请求实测都是 17 个提示词 token。

## 从 0.6 到 0.7 的提示词瘦身 {#s-deep-agents-0-7-the-0-6-to-0-7-prompt-cut}

更新日志宣称，0.7 将默认智能体单轮输入 token 削减了 65%（从 5,395 降到 1,895），工具描述本身也削减了 43%（从 4,005 降到 2,302）{{docs oss/python/releases/changelog}}，但两项数字均未注明使用的是哪个分词器。

**我们实测了**向默认配置的 `create_deep_agent()` 发送消息 `hi` 时的首次请求：环境为 Mac，采用默认 Claude 轮廓，分别对比 `deepagents` 0.6.12 与 0.7.38。本次计数没有实际调用 Claude 模型，而是使用两种 tiktoken 分词器本地统计，同时另将该请求发给 Ollama 上的 Qwen3 8B 运行三次以读取其实际计数。由于无法离线获取 Claude 原生分词器，我们的计数无法与更新日志完全一致。

| 统计口径 | 0.6.12 | 0.7.38 | 降幅 |
|---|---|---|---|
| 系统提示词与工具模式（`o200k_base`） | 5,899 | 2,500 | 57.6% |
| 系统提示词与工具模式（`cl100k_base`） | 5,903 | 2,488 | 57.9% |
| 整次请求（Qwen3 实测） | 5,814 | 2,543 | 56.3% |
| 仅工具描述（`o200k_base`） | 3,099 | 1,126 | 63.7% |
| 工具与参数描述（`o200k_base`） | 3,417 | 1,711 | 49.9% |

缩减的方向是真实的，但幅度与宣传略有出入：我们测得的总降幅在 56% 到 58% 之间，而非 65%；工具描述的降幅在两种口径下也都不等于 43%。这一大块瘦身主要来自三处：系统提示词从 1,813 降到了 275 个 token；`write_todos` 连同它 824 个 token 的描述被移出了默认集合；`task` 工具的描述也从 1,448 砍到了 280 个 token。

## 什么时候这个框架真的帮得上忙 {#s-deep-agents-0-7-when-the-harness-helps}

| 你的实际场景 | 是否选用 Deep Agents | 背后的实测数据 |
|---|---|---|
| 带提示词缓存的 Claude，任务涉及文件、子智能体或待办列表 | 是 | 129 项任务中 129 项结果持平，费用为普通循环的 1.16 到 1.24 倍 |
| Claude，仅需用自定义工具回答简短问题 | 毫无收益，反而略增成本 | 结果完全一样，每次调用白多花约 3,570 个提示词 token |
| 8B 及以下的本地模型 | 否 | 通过数仅为 55/99 和 58/99（普通循环为 70 和 74），且在 Qwen3 4B 上耗时翻至 2.5 倍 |
| 14B 至 20B 的本地模型 | 仅在用你的实际任务测过之后决定 | 在 30 项任务上比普通循环分别少通过 2 项和 4 项 |
| 处理真实磁盘文件 | 是，但必须为该目录挂载 `FilesystemBackend` | Qwen3 4B 文件任务通过数从 20 中 2 恢复到 20 中 16 |
| 8B 及以下本地模型，但无论如何都要用深度智能体 | 通过轮廓隐藏文件工具并实测 | Qwen3 4B 文件任务升至 14/20；Qwen3 8B 总分 63/99，仍低于普通循环的 74 |
| 想让模型通过编写代码来调用工具 | 先在你的任务上实测 | Haiku 开启与不开启 eval 都是 39/39；三款本地模型一次也未调用 eval |
| 不支持提示词缓存的模型提供商 | 按高额 token 预算评估成本 | 按目录价计算费用是普通循环的 3.10 到 3.14 倍 |

```takeaways
- 务必向 create_deep_agent 传入 model，因为 model=None 默认指向 Claude 且已被弃用。
- 在带提示词缓存的前沿大模型上使用深度智能体，它在这里能与普通循环打平。
- 在 8B 及以下本地模型上优先使用普通循环或 create_agent。
- 凡涉及真实文件操作，务必传入设置好 root_dir 的 FilesystemBackend。
- 如果智能体需要待办列表功能，请手动添加 TodoListMiddleware。
- 仅当在你自己的任务组合上实测有效后，再启用排除文件工具的运行框架轮廓。
- 仅当实测证明模型确实会调用 eval 且提升通过率时，再引入 CodeInterpreterMiddleware。
- 在预算中预留 3.6 到 4.3 倍的提示词 token，并在本地模型上留出相应的单任务耗时。
- 升级到 0.7 时，同步更新所有解析 ls、glob 与 read_file 输出的代码。
```

Sources: capture/s_integrations.py, capture/out/41-deep-agent.txt, capture/out/53-draw-deep-agent.txt, capture/s_draw.py; libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）; capture/lab/bench/summary-mac.json, capture/lab/bench/summarize.py, capture/lab/bench/runs/main.jsonl, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/bench2/summary-bench2.json, capture/lab/bench2/kit2/run2.py, capture/lab/bench2/kit2/summarize2.py, capture/lab/bench2/runs/profiles.jsonl, capture/lab/bench2/runs/ptc.jsonl, capture/lab/bench2/runs/verify.jsonl, capture/lab/bench2/runs/cost-ledger.jsonl, capture/lab/bench2/logs/q-ptc.log, capture/lab/bench/kit/harnesses.py, capture/lab/bench/kit/env.py, capture/lab/bench/kit/checks.py, capture/lab/bench/data/tasks.jsonl, capture/lab/bench/data/anthropic-prices.json; capture/lab/summary/tokens-mac.json, capture/lab/T09-tokens-mac/04-agent-runs.jsonl, capture/lab/T09-tokens-mac/04-agent-runs.log, capture/lab/T09-tokens-mac/05-analysis.txt, capture/lab/T09-tokens-mac/01-baseprompt-0.7.38.jsonl, capture/lab/T09-tokens-mac/02-baseprompt-0.6.12.jsonl, capture/lab/T09-tokens-mac/03-qwen3-token-counts.jsonl, capture/lab/T09-tokens-mac/00-venv-da06-freeze.txt; libs/deepagents/deepagents/graph.py、libs/deepagents/deepagents/backends/filesystem.py、libs/deepagents/deepagents/middleware/_prompt_caching.py 与 libs/deepagents/deepagents/middleware/filesystem.py（deepagents==0.7.38）; docs.langchain.com（docs 提交 04d4d4a：oss/python/releases/changelog、oss/python/deepagents/overview）。
