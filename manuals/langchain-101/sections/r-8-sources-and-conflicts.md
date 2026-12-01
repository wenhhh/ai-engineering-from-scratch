# 信息来源与冲突登记表

> 本手册将固定版本标签处的源码优先级置于文档之上，所有代码清单与实测数据均出自自身录制的运行，并登记了 32 处不同来源间的冲突。

信息采信的优先级与 [如何阅读本手册](#s-front) 一致。当两份来源意见相左时，以优先级高者为准，正文中也会明确指出。我们在 2026-11-14 阅读了全部来源并核验了所有事实。[本手册的制作方法](#s-ref-how-this-manual-was-made) 介绍了测试机器与实验方法。

## 按权威度排序的信息来源 {#s-ref-sources-and-conflicts-the-ranked-sources}

| 优先级 | 来源 | 手册从中采信的内容 |
|---|---|---|
| 1 | 各包在其发布标签处的源码 | 所有类、参数、默认值、报错文本以及参考表格 |
| 2 | 基于某一次仓库提交构建的 LangChain 官方文档 | 用我们自己的语言转述的文档预期行为，并对照源码与运行实测加以核对 |
| 3 | 各包的更新日志（changelog）与发布说明 | 变更引入的时间点，以及具体包含该变更的包版本 |
| 4 | 捕获套件（需模型的场景运行 Ollama 上的 Qwen3 4B） | 全部代码与输出清单（listing） |
| 5 | 两台测试机上的实验录制、针对托管 LangSmith API 的账号实测、任务测试集基准以及第 9 部分的生产服务（其中的 Claude 行通过 Anthropic API 运行） | 所有以“我们实测了”开头的段落中的数据 |

GitHub issue、pull request 与安全公告作为佐证固定版本下特定行为的证据。正文均以编号指明每一条，绝不把他人 issue 当作我们的实测结果。项目官网的产品宣传页没有开源许可证，[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents) 用我们自己的语言概括了其主张，并将每条主张与一次真实运行并列对照。

## 优先级 1：源码 {#s-ref-sources-and-conflicts-rank-1-the-code}

| 包名 | 版本 | 提交哈希 | 使用章节 |
|---|---|---|---|
| `langchain` | 1.5.0，发布于 2026-11-11 | `c2f4036e` | 全书各部分 |
| `langchain-core` | 1.8.0 | `a4b4a7b9`（与 `c2f4036e` 同源核心树） | 全书各部分 |
| `langgraph`（含 `langgraph-checkpoint` 4.3.2 与 `langgraph-prebuilt` 1.1.2） | 1.2.22 | `08a20169` | 第 2 部分、第 4 至 6 部分、第 8 部分 |
| `langgraph-checkpoint-sqlite` | 3.1.3 | 按发布记录为 `5bd231cb`；我们在包含 3.1.3 的 `08a20169` 处阅读其源码 | 第 2 部分、第 5 部分 |
| `langgraph-checkpoint-postgres` | 3.2.1，来自实验环境 | `08a20169` 处的 `langgraph` 仓库 | 第 5 部分、第 9 部分 |
| `deepagents` | 0.7.38 | `c858b364` | [7.4](#s-deep-agents-0-7), [7.5](#s-a-deep-agent-with-a-subagent-and-files) |
| `langsmith` | 0.14.17 | `15dd2a78` | [7.6](#s-langsmith-tracing), [7.7](#s-evaluation-with-langsmith) |
| `langgraph-api`, `langgraph-cli` | 0.18.0, 0.4.43 | 已发布的发行包 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `langchain-openai`, `langchain-anthropic`, `langchain-ollama` | 1.8.0, 1.7.10, 1.1.0 | 各自对应标签 | 第 3 部分, [1.2](#s-do-you-need-langchain), [4.3](#s-structured-output-which-strategy-on-which-provider) |
| `fastmcp`, `mcp` | 4.2.0, 2.3.0 | 已发布的发行包 | [7.3](#s-mcp-with-langchain-mcp) |
| `fastapi`, `starlette`, `uvicorn`, `psycopg`, `opentelemetry-sdk` | 0.162.7, 1.10.0, 0.54.0, 3.3.9, 1.45.2 | 已发布的发行包，取自服务 lockfile | 第 9 部分 |
| `agent-chat-ui` | 无发布版本与标签，固定至 `main` | `0d21f7ff`（提交于 2026-11-03），搭配 `@langchain/langgraph-sdk` 1.12.8 | [8.2](#s-agent-chat-ui-in-front-of-langgraph-dev) |
| `wcmatch` | 12.0.1，来自实验环境 | 已发布的发行包 | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| `langchain-mcp-adapters` | 0.3.2，已归档 | 其最后一个标签 | [7.3](#s-mcp-with-langchain-mcp), [8.5](#s-migration-from-0-x-and-stale-advice) |

## 优先级 2：官方文档 {#s-ref-sources-and-conflicts-rank-2-the-documentation}

文档站点部署的是其主分支，文档版本标签并未与各包发布严格对齐。我们在 2026-11-13 提交的文档 `04d4d4a` 处通读了每个页面。各节均按路径引用对应页面，其中引用最频繁的页面组如下：

| 页面组 | 使用章节 |
|---|---|
| LangChain 的 agents、models、messages、tools 与 install 页面 | 第 1 部分、第 3 部分、第 4 部分 |
| 结构化输出、内置中间件、自定义中间件、护栏与人机协同审批 | 第 4 部分、第 6 部分 |
| LangChain 与 LangGraph 的流式输出及事件流 | 第 2 部分、第 5 部分 |
| 检查点器、持久化、存储、短期与长期记忆及容错 | 第 2 部分、第 5 部分、第 6 部分 |
| 图 API、`Send` 与 `Command`、函数式 API、中断、时间旅行、子图与 Pregel | 第 2 部分、第 6 部分 |
| MCP 页面、Deep Agents 概览与检索页面 | 第 7 部分 |
| LangSmith 的追踪、可观测性快速入门、评估、pytest 及用量与计费 | 第 7 部分 |
| Agent Server、其扩展指南、CLI、重复发送消息、环境变量与独立服务器 | 第 1 部分、第 8 部分 |
| 发布策略、更新日志、v1 发布说明与迁移指南 | 第 3 部分、第 8 部分 |

## 优先级 3：发布记录 {#s-ref-sources-and-conflicts-rank-3-releases}

更新日志页面与各包的 GitHub release 标明了每项变更引入的精确版本。[第 8.5 节](#s-migration-from-0-x-and-stale-advice) 据此梳理了自 0.x 以来的每处变化。

插图中出现的 LangChain、LangGraph 与 Python 徽标归各自所有者所有，本手册仅用于标识对应项目。

## 优先级 4 与 5：捕获套件与实验录制 {#s-ref-sources-and-conflicts-ranks-4-and-5-the-kit-and-the-lab}

捕获套件共生成 56 个文件：19 个无模型文件、36 个录制文件以及 1 个附属文件。实验目录包含 51 个实验文件夹、48 份汇总文件以及自带汇总的基准测试集。第 9 部分的生产服务将代码、原始运行与 10 份汇总保存在同一个文件夹内。基准测试与生产服务均按 2026-11-14 读取的 Anthropic 定价页牌价折算每次 Claude 调用费用。[本手册的制作方法](#s-ref-how-this-manual-was-made) 列出了每个实验的测试机器与运行次数。

## 问题追踪与安全公告 {#s-ref-sources-and-conflicts-issues-and-advisories}

| Issue | 上报内容 | 使用章节 |
|---|---|---|
| langgraph #9267 | 无检查点器时设置 `durability="sync"` 会抛出 `AttributeError` | [5.3](#s-durability-modes-and-a-crash-between-two-steps), [8.6](#s-symptom-cause-fix) |
| langgraph #8039 | `sync` 并未固定 `put_writes` 与 `put` 的顺序 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| langgraph #9185, #9240 | 抛出异常的节点在恢复时会重新执行，以及请求文档写明持久性并非精确一次 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| langgraph #8757 | `SqliteStore` 在删除后仍保留向量行 | [5.4](#s-stores-and-long-term-memory), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| langgraph #7714 | 讨论检查点的实测 token 成本，因检查点不会发给模型而关闭 | [5.5](#s-context-engineering-and-summarization) |
| langchain #38352 | 摘要之后出现孤立工具消息，我们在运行中未复现 | [5.5](#s-context-engineering-and-summarization) |
| langgraph #8388, #8184, #8826, #8938 | 序列化器无法重建的类型，以及加密配置下仍存有明文行 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |
| langchain #38484, #38533 | v3 消费者一次性突发收到最终答复，以及一个只改了 `create_agent` 而未改投影代码的已关闭 PR | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode), [2.5](#s-where-each-stream-mode-comes-from) |
| langgraph #9712 | 发生 `InvalidUpdateError` 后，已保存的线程在每次读取时都报错直到部署归约器（由我们上报） | [6.1](#s-stategraph-state-and-reducers), [2.2](#s-channels-and-colliding-writes), [8.6](#s-symptom-cause-fix) |
| langchain #40492 | 中间件跳转可绕过批量审批 | [4.5](#s-middleware-hooks-and-their-order), [6.5](#s-human-in-the-loop-batched-and-per-call), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| langchain #33787, langgraph #9106 | 编辑操作却执行了旧调用，以及恢复时重跑已完成分支（均未复现） | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| langchain #40531, langgraph #7988 | 不带 id 的工具调用，以及两个同名工具 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| langchain #40688 | 工具重试会重复执行非幂等工具 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| langgraph #8517 | `ainvoke` 下的 `ToolNode` 忽略 `max_concurrency` | [4.1](#s-create-agent-and-the-graph-it-builds) |
| langchain #40471 | MCP 错误结果丢失其 `structuredContent` | [7.3](#s-mcp-with-langchain-mcp) |
| langchain #41870 | `tracing_context(enabled="local")` 仍外发 LangChain 代码的运行（由我们上报） | [7.6](#s-langsmith-tracing), [7.7](#s-evaluation-with-langsmith) |
| langsmith-python #106 | `evaluate(upload_results=False)` 打印 `%s` 并给同一次调用起了三个名字（由我们上报） | [7.7](#s-evaluation-with-langsmith) |
| langsmith-python #107 | 开启记录时除非 `LANGSMITH_TRACING=true`，否则 pytest 插件每次 `log_*` 调用都报错（由我们上报） | [7.7](#s-evaluation-with-langsmith) |

[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) 给出了安全公告汇总表，包含每项公告的受影响范围以及我们在固定版本下的实测结果。

## 冲突登记表 {#s-ref-sources-and-conflicts-the-conflict-register}

每一行记录两份来源之间的一处分歧。第三列是本手册建议你遵循的做法，最后一列记录了截至 2026-11-14 上游项目的状态。

| 编号 | 来源表述 | 本手册采信 | 涉及章节 | 上游状态 |
|---|---|---|---|---|
| D2 | `GenericFakeChatModel` 文档字符串称其不支持流式输出，单元测试页面却称其支持。源码实现流式输出文本但丢弃工具调用。 | 采信源码：使用真实模型测试流式，或使用能流式输出工具调用的假模型 | [8.6](#s-symptom-cause-fix) | 未发现对应 issue |
| D3 | `ToolRuntime` 文档字符串示例调用 `stream_writer.write`，而该类型实际是普通可调用对象。 | 采信源码：调用 `runtime.stream_writer(value)` | [3.4](#s-tools-toolruntime-and-tool-errors) | 未核查 |
| D4 | `StreamMode` 与流式页面只列出七种模式，主循环实际还接收 `tools`。 | 采信源码与捕获：`tools` 是受支持的模式 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode), [R.3](#s-ref-stream-modes-and-event-types) | 未核查 |
| D6 | 文档列出了 `durability="sync"` 模式，但在没有检查点器时会抛出 `AttributeError`。 | 采信实测：仅在有检查点器时使用 `sync` | [5.3](#s-durability-modes-and-a-crash-between-two-steps) | 固定版本时 issue #9267 仍开启，修复 PR #9268 未合并已关闭 |
| D8 | `create_deep_agent` 文档字符串提到 `execute` 而未提 `delete`，默认后端却绑定 `delete` 而无 `execute`。 | 采信捕获：`delete` 是默认工具 | [7.4](#s-deep-agents-0-7) | 未核查 |
| D101 | 安装页与发布策略写明最低 Python 3.10 且仅大版本调整下限，而 `langchain` 1.5.0 要求 3.11。 | 采信包元数据：Python 3.11 或更高版本 | [3.1](#s-install-and-the-package-map), [8.5](#s-migration-from-0-x-and-stale-advice) | 在文档 `04d4d4a` 仍存在 |
| D102 | 批量模式示例将调用编辑为另一个工具名，而 per-call 文档与 1.4.6 更新日志称编辑会保留原工具。 | 采信实验：批量模式允许切换工具，per-call 模式拒绝切换 | [6.5](#s-human-in-the-loop-batched-and-per-call) | 未解决 |
| D104 | agents 页面称 `messages` 仅支持追加，memory 页面却用 `RemoveMessage` 删除消息。 | 采信 `add_messages` 源码：支持追加、按 ID 替换与删除 | [6.1](#s-stategraph-state-and-reducers) | 未解决 |
| D105 | 图 API 页面给出 10,007（旧版 10,000），服务器文档给出 10011，旧教程给出 25。 | 采信源码与实测：普通图 10007、`create_agent` 9999、`langgraph dev` 下 10007 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit), [8.1](#s-agent-server-langgraph-dev-up-and-deploy), [R.5](#s-ref-environment-variables) | 未解决 |
| D106 | stores 页面将 `InMemoryStore` 链接到 `langchain_core.stores` 中的类，其代码示例导入的却是 `langgraph.store.memory`。 | 采信源码：从 `langgraph.store.memory` 导入 | [5.4](#s-stores-and-long-term-memory), [R.4](#s-ref-checkpointer-and-store-api) | 未解决 |
| D107 | 两份 v1 发布页面均将 `create_react_agent` 链接到了 `langchain-classic` 中的同名函数。 | 采信源码：两个同名函数分别存在 | [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D108 | LangSmith FAQ 中有一张表把检查点器称为社区代码、把流式称为基础功能。 | 采信新版页面与源码 | [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D109 | Deep Agents 概览将规划列为默认内置，0.7.0 更新日志则改为需主动启用。 | 采信更新日志与捕获：显式添加 `TodoListMiddleware` | [7.4](#s-deep-agents-0-7), [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D111 | 产品页称追踪绝不影响应用，追踪文档称 `LANGCHAIN_CALLBACKS_BACKGROUND=false` 会使回调阻塞等待，而固定版本下没有代码读取该变量。 | 采信实验与源码：访问托管 API 时 Qwen3 4B 每次运行增加约 6 ms，该变量在固定版本无效 | [7.6](#s-langsmith-tracing) | 在文档 `04d4d4a` 仍存在 |
| D113 | prompt hub 页面仍通过 `langchain_classic` 讲授 hub 用法。 | 采信同页面推荐的 LangSmith 客户端方法 | [7.7](#s-evaluation-with-langsmith), [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D114 | 一份追踪页面仍以一条 LCEL 链作为开篇示例。 | 改为追踪 `create_agent` 智能体 | [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D116 | local server 页面印有旧名称 LangGraph Studio。 | 采信现行名称：LangSmith Studio 与 Agent Server | [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D117 | v1 发布页面列出了固化不再更新的支持内容块提供商列表，且未包含 `langchain.mcp`。 | 采信更新日志与现行页面 | [8.5](#s-migration-from-0-x-and-stale-advice) | 未解决 |
| D118 | checkpointers 页面称线程必须在运行前先行创建，该规则实际只适用于 Agent Server。 | 采信源码：首个检查点会自动创建线程 | [5.2](#s-checkpointers-and-threads) | 未解决 |
| D119 | checkpointers 页面未说明默认持久性模式，Agent Server 页面则称其为 `async`。 | 采信源码：`async` | [5.3](#s-durability-modes-and-a-crash-between-two-steps) | 未解决 |
| D121 | 结构化输出页面称模型不支持结构化输出时智能体会自动改用工具调用，包括 `ProviderStrategy`。 | 采信源码：显式指定的策略保持不变 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) | 未解决 |
| D123 | `langgraph dev` 帮助文本写每工作进程 10 个任务，源码实为 1，文档 Python 写 1、JS 写 10。 | 采信源码与实测：1 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) | 未解决 |
| D124 | 流式页面称 `tasks` 模式需要检查点器，捕获套件无检查点器也拿到了 `tasks` 和 `debug` 块。 | 采信捕获结果 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) | 未核查 |
| D130 | 内置中间件页面列出了 22 个类，实际上 `langchain` 只有 19 个，另三个来自 `deepagents`。 | 采信源码：`langchain` 内有 19 个 | [4.6](#s-the-built-in-middleware) | 未解决 |
| D131 | backends 页面称 `virtual_mode` 默认为 `False`，源码将其设为 `True`。 | 采信源码与实测：未传 `virtual_mode` 构造的后端在全部 28 次调用中结果与 `virtual_mode=True` 一致 | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) | 未核查 |
| D132 | permissions 页面称把 `/workspace/**` allow 放在前面会匹配到 `.env` 导致后面的 deny 不触发。 | 采信实测：`/workspace/**` 不匹配点文件名，两种顺序都拦截了 `/workspace/.env` 且都放行了 `/.env` | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) | 未核查 |
| D133 | permissions 的三个示例“Deny all access”、“Read-only”与“Isolate to a workspace directory”都使用了 `/**`。 | 采信实测：`/**` 会跳过点文件导致 `.env`、`.git`、`.bashrc` 仍可读写，隔离列表还会拒绝在 `/workspace` 上执行 `ls` | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) | 未核查 |
| D134 | backends 页面提到一个读取 `assistant_id` 的历史默认值，又说从 v0.5.0 起命名空间为必填。 | 采信源码与实测：在 0.7.38 下命名空间必填，`StoreBackend(store=s)` 抛出 `TypeError` | [5.4](#s-stores-and-long-term-memory) | 未核查 |
| D135 | composite backend 示例传入了 `namespace=lambda _rt: ("memories",)`。 | 采信实测：该工厂函数让所有用户共用同一命名空间，务必根据用户 ID 构造 | [5.4](#s-stores-and-long-term-memory), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) | 未核查 |
| D136 | backends 页面允许命名空间标签中带句点且建议用用户身份作标签，但存储会以 `InvalidNamespaceError` 拒绝句点。 | 采信实测：邮箱地址直接作标签会在写入时失败，须映射为不含句点的标签 | [5.4](#s-stores-and-long-term-memory) | 未核查 |
| D137 | Deep Agents 的 models 页面给 `openai:gpt-5.4` 标出 0.18 总分、给 `anthropic:claude-opus-4-6` 标出 0.26 总分。 | 采信页面自身数据：总分列实际上等于工具使用得分，而文件操作、检索和摘要列都在 0.92 至 1.00，且每行混拼了 3 次 CI 运行的格子 | [1.2](#s-do-you-need-langchain) | 无上游 issue |
| D209 | 用户报告在 Bedrock 与 Ollama 上显式使用 `ProviderStrategy` 会报错而不会切到工具调用，文档却声称会自动切换。 | 采信源码与实验：不会切换 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) | issue langchain #35119 |
| D211 | 某网页声称 LangGraph 流式会给首 token 增加 100 至 300 ms 且未说明测试方法。 | 采信实验：Qwen3 4B 上中位数低于 3.5 ms | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) | 无上游条目 |

编号并非连续排列。调研时按来源类别划分了号段：D1 至 D17 归属源码类，D101 至 D137 归属文档类，D201 至 D211 归属帖子与 issue 类。本登记表收录了正文章节引用的全部编号。

Sources: front.md; manual.json（固定版本与来源）; sections/ 下各文件的 Sources 行与引用标记; capture/README.md, capture/lab/README.md。（本节来源）
