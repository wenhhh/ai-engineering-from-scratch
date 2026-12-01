# 配备子智能体与文件工具的深度智能体

> 本地模型上的深度智能体会用七次模型调用完成规划、写作与委派审查，而对这样一个简短任务，它的第一次调用就发出了 3,651 个提示词 token。

你希望一个智能体负责起草文档，请第二个智能体审阅，然后应用修改建议。Deep Agents 一次性给你提供了文件工具、`task` 工具与子智能体支持；但你仍然必须弄清每次调用的 token 成本，以及结果不佳时到底该归因于模型的哪一环。

读完本节后，你将能够在本地模型上构建带一个子智能体的深度智能体、记录每次模型调用的 token 用量，并逐次调用阅读完整运行过程。

## 本演示构建的内容 {#s-a-deep-agent-with-a-subagent-and-files-what-the-demo-builds}

代码完全由我们自主编写，基于 `deepagents` 0.7.38 搭配 `ChatOllama` 与 Qwen3 8B（温度 0、随机种子 42，关闭推理模式）。

为了让每一层调用都清晰可见，本演示保留了将文件保存在智能体状态里的默认后端。在[第 1.2 节](#s-do-you-need-langchain)的任务基准集上，这种配置在文件与检索任务上输给了 Qwen3 4B 与 8B 的普通循环；当工作涉及真实磁盘文件时，请务必传入 `FilesystemBackend`，详见[第 7.4 节](#s-deep-agents-0-7)。

本演示综合应用了以下几节的知识：

- [Deep Agents 7.4](#s-deep-agents-0-7)：文件工具、虚拟文件系统，以及 0.7 默认不再自带的 `TodoListMiddleware`。
- [子图与多智能体模式](#s-subgraphs-and-multi-agent-patterns)：`task` 工具如何把子智能体作为独立智能体运行。
- [成本：框架与原生 SDK 循环对比](#s-cost-the-framework-against-a-plain-sdk-loop)：从 `usage_metadata` 中读取每次调用的 token 统计。

该智能体配有一个名为 `editor` 的子智能体。子智能体是一个字典，包含名称、供主智能体阅读的功能描述，以及它自己的系统提示词：

```listing
title: 深度智能体及其 editor 子智能体定义
source: capture/demos/deep-agent/deep_agent.py
lang: python
---
    agent = create_deep_agent(
        model=model,
        system_prompt="You write clear technical documents. Keep the files you write in /notes/.",
        subagents=[{**EDITOR, "model": model}],
        middleware=[TodoListMiddleware()],
        checkpointer=InMemorySaver(),
    )
```

任务要求撰写包含三项变更的发布说明、交由编辑（editor）审阅、应用修改并输出终稿。editor 的系统提示词要求找出超过 25 个词的句子以及被动语态句子，且只负责返回修改意见、不直接编辑文件。

一个回调器会记录每次模型调用：它从回复中读取 `usage_metadata`，并从调用元数据中读取 `lc_agent_name`。Deep Agents 会将子智能体的该字段设为 `editor`，从而使回调器能够把两个智能体的调用明确区分开。

## 录制运行过程 {#s-a-deep-agent-with-a-subagent-and-files-the-recorded-run}

整次运行在 62.0 秒内发起了七次模型调用。第一次调用耗时 22.6 秒，其中包含了把模型加载进 Ollama 内存的时间：

```listing
title: 运行期间的七次模型调用
source: capture/lab/deep-agent/run.log
lang: text
---
  call  1  main    in  3651  out  120   22.6 s  -> write_todos
  call  2  main    in  3872  out  124    6.7 s  -> write_file
  call  3  main    in  4016  out   58    3.2 s  -> task
  call  4  editor  in  1977  out   27    8.4 s  -> read_file
  call  5  editor  in  2113  out  143    7.4 s  -> answer
  call  6  main    in  4225  out  104    6.3 s  -> write_todos
  call  7  main    in  4446  out  111    7.4 s  -> answer
```

主智能体先列出待办事项，接着写出 `/notes/release-2.0.md`，随后调用 `task` 委派给 editor。editor 读取了文件并给出答复，主智能体随后更新待办状态并输出文档正文——它没有调用 `edit_file`，因为 editor 认为无需任何修改：

```listing
title: editor 返回的审阅意见
source: capture/lab/deep-agent/run.log
lang: text
note: 回复中引用的文件内容在省略号标记处截断。
---
  result    task: The file `/notes/release-2.0.md` has been read successfully. Here is the content: ``` ## Version 2.0 Release Notes The sync command now resumes an interrupted upload from the last finished part, ensuring seamless continuity for large file transfers. … ``` No sentences in this file exceed 25 words, and there are no sentences in passive voice. Therefore, no fixes or improvements are needed.
```

然而运行实际写出的文档里明明包含两句被动语态：

```listing
title: 终稿文件中的两处被动语态句子
source: capture/lab/deep-agent/run.log
lang: text
---
The config file has been moved from ~/.tool.toml to the XDG config folder. The old path still works for one release, ensuring backward compatibility during the transition.

The --verbose flag has been removed. Use --log-level debug in its place for detailed logging and debugging information.
```

## 这次运行说明了什么 {#s-a-deep-agent-with-a-subagent-and-files-what-the-run-shows}

**我们实测了** Mac（Apple M1 Max、10 核、64 GiB 内存，Ollama 0.31.1）上的一次完整运行。主智能体发起了 5 次模型调用，累计消耗 20,210 个提示词 token；editor 发起了 2 次调用，累计消耗 4,090 个提示词 token。两者合计发出 24,300 个提示词 token、产出 687 个输出 token，最终写出一份 458 个字符的文件。[图](#fig-7-5)展示了每次调用的开销。

```figure
id: fig-7-5
kind: chart
title: 深度智能体每次模型调用的提示词 token 消耗
claim: 主智能体的每一次调用都发出了超过 3,600 个提示词 token，而少了两个工具的 editor 每次调用大约只有其一半。
caption: 每个圆点代表 Mac 上 Qwen3 8B 单次运行中的一次模型调用：蓝色圆点为主智能体，靛蓝色圆点为 editor，横轴标签标出了该次调用请求的工具。数据源自 capture/lab/summary/demos-mac.json。
```

对于一个任务描述只有约 100 个词的请求，主智能体第一次调用就发出了 3,651 个 token。其中绝大部分来自运行框架本身：Deep Agents 的系统提示词加上 9 个工具的模式定义。[第 7.4 节](#s-deep-agents-0-7)在 Qwen3 8B 上测得这套运行框架每次调用的额外开销为 2,075 到 2,251 个 token，之后每一次调用还会把新产生的消息继续叠加上去。

editor 只有 7 个工具——也就是去掉了 `task` 和 `write_todos` 的文件工具——且它的消息列表里只有自己的系统提示词以及主智能体传来的任务描述，因此单次调用体积大约只有主智能体的一半。子智能体正是这样把耗费上下文的支线任务隔绝在主智能体之外。

审阅漏检则是模型侧的结果：editor 漏掉了两句被动语态，而主智能体轻信了它的结论。LangChain 忠实执行了模型要求的每一步：写文件、发起 `task`、读文件、更新待办事项。要改变这一结果，要么换用更强的模型，要么用代码来实现被动态句式的硬性检查——前者靠选型，后者靠你亲手编写工具。

```takeaways
- 在深度智能体的每次模型调用上同时记录 usage_metadata 与 lc_agent_name。
- 在当前固定版本下，预期主智能体每次调用至少发出 3,600 个以上的提示词 token。
- 为子智能体编写精炼专注的系统提示词，因为子智能体只能看到主智能体给它的任务描述。
- 当检查规则属于确定性机械规则时，不要依赖审阅子智能体，直接写代码检查。
- 在 0.7 版本中需要使用 write_todos 时，务必手动传入 TodoListMiddleware。
- 在 8B 及以下本地模型上处理真实文件时，务必传入 FilesystemBackend。
```

Sources: capture/demos/deep-agent/deep_agent.py, capture/demos/deep-agent/run.sh, capture/demos/deep-agent/README.md; capture/lab/deep-agent/run.log, capture/lab/deep-agent/run.jsonl, capture/lab/summary/demos-mac.json; libs/deepagents/deepagents/graph.py 与 libs/deepagents/deepagents/middleware/subagents.py（deepagents 0.7.38）; libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）。
