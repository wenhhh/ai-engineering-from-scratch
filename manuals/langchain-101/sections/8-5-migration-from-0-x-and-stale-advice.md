# 从 0.x 迁移与过时建议甄别

> 大多数 0.x 代码已移至 `langchain-classic` 或更换了名称，而旧建议依然残留在教程、Notebook 和部分文档页面中，因此务必对照固定版本逐一核对每条导入语句。

你打开一个 2024 年的老项目。它从 `langchain.agents` 导入了 `AgentExecutor`，从 `langchain_community` 导入了加载器，又从 `langchain_mcp_adapters` 导入了 `MultiServerMCPClient`。在 `langchain` 1.5.0 上，第一条导入直接失败，第二条来自已经日落（sunset）的包，第三条则与 `langchain[mcp]` 冲突。

学完本节后，你将能够把 0.x 代码迁移到 1.x 名称，并能分辨一份文档页面或 Notebook 是过时的还是最新的。

## 支持周期窗口 {#s-migration-from-0-x-and-stale-advice-the-support-window}

根据发布策略，LangChain 0.3 处于维护期直至 2026 年 12 月 {{docs oss/python/release-policy}}。该分支仍在接收补丁发布：按 PyPI 发布日期，`langchain` 0.3.30 与 `langchain-core` 0.3.86 发布于 2026-05-07。`langchain` 0.3.30 包含了对 `loads` 和 `dumps` 的安全加固；`langchain-core` 0.3.86 修复了路径遍历漏洞 CVE-2026-34070。也就是说 0.3 代码目前还能继续运行，但其安全修复会在 2026 年底停止。

同一份策略声明 1.x 内部的次版本升级不会引入破坏性变更。但有两次次版本发布确实改变了升级者需要注意的事项。如 [第 3.1 节](#s-install-and-the-package-map) 所示，`langchain` 1.5.0 将最低 Python 版本提高到了 3.11。而根据 `langchain-core` 1.7.0 的发布说明，`langchain-core` 1.7.0 将流式工具调用参数从完整快照改为增量切片（slice）。请用 lockfile 锁定版本，并在升级任何次版本前先阅读其更新日志。

| 包系列 | 最低 Python 版本 |
|---|---|
| 0.3 | 3.9 |
| `langchain` 1.0 至 1.4、`langchain-core` 1.0 至 1.7（依据 PyPI 元数据 {{site pypi.org/project/langchain}}） | 3.10 |
| `langchain` 1.5.0、`langchain-core` 1.8.0、`langchain-openai` 1.8.0 与 `deepagents` 0.7.38 | 3.11 |
| `langchain-anthropic` 1.7.10 与 `langchain-ollama` 1.1.0 | 3.10 |
| `langgraph` 1.2.22、其检查点器包与 `langsmith` 0.14.17 | 3.10 |

## 发生迁移的导入路径 {#s-migration-from-0-x-and-stale-advice-imports-that-moved}

| 0.x 导入写法 | 固定版本中的现状 | 对应章节 |
|---|---|---|
| `from langchain.chains import LLMChain` | 移至 `langchain_classic.chains`，自 0.1.17 起已弃用，将在 2.0.0 移除 {{code libs/langchain/langchain_classic/chains/llm.py}} | [3.1](#s-install-and-the-package-map) |
| `from langchain.agents import AgentExecutor, initialize_agent` | 移至 `langchain_classic.agents`，`initialize_agent` 已弃用。新智能体请使用 `langchain.agents.create_agent` | [4.1](#s-create-agent-and-the-graph-it-builds) |
| `from langchain import hub` | 移至 `langchain_classic.hub`，其 push 和 pull 已弃用，改用 LangSmith SDK {{code libs/langchain/langchain_classic/hub.py}} | [3.5](#s-the-system-prompt) |
| `langchain.retrievers.MultiQueryRetriever`, `RetrievalQA` | 移至 `langchain-classic`。`BaseRetriever` 留在 `langchain_core.retrievers` | [7.1](#s-embeddings-splitters-vector-stores-and-retrievers) |
| `langchain_community.*` | 已在 0.4.2 日落，代码仓库已归档。存在独立提供商包时请改用提供商包 | [3.1](#s-install-and-the-package-map) |
| `from langchain_mcp_adapters.client import MultiServerMCPClient` | 改为 `langchain.mcp.MCPAdapter`（处于 beta），通过 `langchain[mcp]` 安装 | [7.3](#s-mcp-with-langchain-mcp) |
| `from langgraph.prebuilt import create_react_agent` | 改为 `langchain.agents.create_agent`。旧函数仍可导入但会发出警告 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| `from langgraph.checkpoint.memory import MemorySaver` | 改为 `InMemorySaver`。`MemorySaver` 保留为别名 {{code libs/checkpoint/langgraph/checkpoint/memory/__init__.py}} | [5.2](#s-checkpointers-and-threads) |
| `from langgraph.errors import NodeInterrupt` | 改为 `langgraph.types.interrupt`，并使用 `Command(resume=...)` 恢复 | [6.4](#s-interrupt-and-resume) |
| `from langgraph.constants import Send` | 改为 `from langgraph.types import Send` | [6.2](#s-edges-send-and-command) |

LangSmith SDK 的代码仓库也迁移到了 `langchain-ai/langsmith-python`，但包名 `langsmith` 保持不变。

## 从 create_react_agent 到 create_agent {#s-migration-from-0-x-and-stale-advice-create-react-agent-to-create-agent}

v1 版本的迁移指南列出了每个发生变化的参数 {{docs oss/python/migrate/langchain-v1}}。我们逐行对照固定版本的源码核对了下表：

| `create_react_agent` | `create_agent` |
|---|---|
| `prompt=` | `system_prompt=`，接受字符串或 `SystemMessage` |
| 可调用的 `prompt` | `@dynamic_prompt` 中间件 |
| `pre_model_hook`, `post_model_hook` | `before_model` 与 `after_model` 中间件 |
| Pydantic 或 dataclass 状态 | 通过 `state_schema` 传入继承自 `AgentState` 的 `TypedDict` |
| 由可调用对象动态选择模型 | 在 `wrap_model_call` 中间件中使用 `request.override(model=...)` |
| 已经调用过 `bind_tools` 的模型 | 签名中没有该设计，参数接收字符串或聊天模型且不做校验。请直接传入裸模型与工具列表 |
| `ToolNode(handle_tool_errors=...)` | `ToolErrorMiddleware(on_error)` 或 `wrap_tool_call` 中间件 |
| 在额外末尾节点生成 `response_format` | 在主循环内生成结构化输出，通过 `ToolStrategy`、`ProviderStrategy` 或 `AutoStrategy` 实现 |
| 流输出中的节点名 `agent` | `model` |
| 放在 `config["configurable"]` 中的静态数据 | 在 `invoke` 时传入 `context=`，并用 `context_schema` 声明类型 |
| LangGraph 的默认递归上限 | `create_agent` 将其设为 9999 步 {{code libs/langchain_v1/langchain/agents/factory.py}} |

[第 4.1 节](#s-create-agent-and-the-graph-it-builds) 展示了 `create_agent` 构建的图结构，[第 4.5 节](#s-middleware-hooks-and-their-order) 展示了取代旧钩子的新中间件钩子。

## 发生变更的 LangGraph 名称 {#s-migration-from-0-x-and-stale-advice-langgraph-names-that-changed}

捕获套件以警告形式抓到了两处弃用。第一处来自带着旧参数 `checkpoint_during` 运行的图：

```listing
title: 固定版本下的 checkpoint_during 警告
source: capture/out/31-durability.txt
lang: text
---
warning LangGraphDeprecatedSinceV10: `checkpoint_during` is deprecated and will be removed. Please use `durability` instead. Deprecated in LangGraph V1.0 to be removed in V2.0.
```

第二处来自按字典方式读取 `invoke(version="v2")` 的输出：

```listing
title: 按字典方式读取 GraphOutput 触发的警告
source: capture/out/24-stream-v2.txt
lang: text
---
warning LangGraphDeprecatedSinceV11: Accessing GraphOutput via `result[key]` is deprecated. Use `result.value` to access the output value directly, or `result.interrupts` for interrupts. Deprecated in LangGraph V1.1 to be removed in V3.0.
```

另有三项变更不会抛出任何警告，导致旧代码会按错误的方式读取它们：

- **递归上限。** 旧教程常写着默认 25。在固定版本下，`StateGraph` 在 10007 步停止，`create_agent` 在 9999 步停止。[第 6.8 节](#s-error-handlers-node-timeouts-and-the-recursion-limit) 给出了两者的详细情况。
- **`Interrupt`。** `ns`、`when` 和 `resumable` 字段均已移除，而 `interrupt_id` 也已在 0.6.0 中让位给 `id` {{code libs/langgraph/langgraph/types.py}}。
- **Deep Agents 0.7.0。** `create_deep_agent` 不再自动添加 `TodoListMiddleware`，因此 `write_todos` 不再是默认工具。[第 7.4 节](#s-deep-agents-0-7) 列出了默认工具集。

## 文档中的过时页面 {#s-migration-from-0-x-and-stale-advice-stale-pages-in-the-docs}

官方文档站点部署的是其主分支内容，因此绝大多数页面反映的是固定版本或更新的状态。我们在保存的全部文档页面中搜索了 `AgentExecutor`、`initialize_agent`、`create_react_agent`、`MultiServerMCPClient` 和 `LangGraph Platform` 等旧名称。前两个以及旧平台名称没有任何命中结果；其余旧名称仅出现在本就该提到它们的迁移指南和发布说明页面中。

不过在文档提交 `04d4d4a` 处，下面这些页面仍然在讲旧版本的状态。每一条都已录入本手册的冲突登记表。

| 页面 | 过时内容 | 冲突编号 |
|---|---|---|
| `oss/python/langchain/install` 与 `oss/python/release-policy` | 仍把 Python 3.10 列为最低版本 | D101 |
| `oss/python/releases/langchain-v1` | 支持内容块的提供商列表，以及缺少 `langchain.mcp` 的命名空间表格 | D117 |
| 两份 v1 发布页面 | `create_react_agent` 的链接指向 `langchain-classic` 中的同名函数 | D107 |
| `langsmith/faq` | 一张将检查点器称为社区代码、将流式输出称为基础功能的表格 | D108 |
| `langsmith/manage-prompts-programmatically` | 通过 `langchain_classic` 使用 hub 并用管道把提示词连到模型 | D113 |
| `langsmith/trace-with-langchain` | 首个示例仍是一条 LCEL 链 | D114 |
| `oss/python/deepagents/overview` | 第一段仍把规划功能写成默认内置 | D109 |
| `oss/python/langgraph/local-server` | 仍使用旧名称 LangGraph Studio | D116 |

## 旧 Notebook 与教程 {#s-migration-from-0-x-and-stale-advice-old-notebooks-and-tutorials}

Notebook 或教程只有在作者当时锁定的版本上才能稳定运行。诸如 `langchain>=0.3.9` 这样的宽松下限会让 pip 安装 1.5.0，使代码在作者从未测试过的版本分支上执行。请先阅读 lockfile，再在显示警告的情况下运行代码。上方“发生迁移的导入路径”表格给出了每个旧名称对应的修正写法。

其中两个旧名称在固定版本下仍能导入并发出警告。`NodeInterrupt` 会警告已弃用并指向 `interrupt` {{code libs/langgraph/langgraph/errors.py}}。从 `langgraph.constants` 导入 `Send` 也会发出警告并指向 `langgraph.types` {{code libs/langgraph/langgraph/constants.py}}。

在 `compile` 上传入静态 `interrupt_before` 并不算过时，因为 `compile` 依然接收它 {{code libs/langgraph/langgraph/graph/state.py}}。在教学和业务中应优先使用 `interrupt()`，把 `interrupt_before` 留作调试用途。

```takeaways
- 在迁移 0.x 代码前，先用 lockfile 锁定每个包的版本。
- 仅在逐步将旧链替换为 create_agent 的过渡期间才从 langchain_classic 导入它们。
- 将 prompt 改名为 system_prompt，并把钩子迁入中间件。
- 在显示警告的情况下运行代码，逐一消除所有 LangGraphDeprecatedSinceV10 与 V11 警告。
- 复制任何 Notebook 代码前，先核对其最初锁定的依赖版本。
- 每次提升次版本号之前先阅读更新日志。
```

Sources: capture/out/31-durability.txt, capture/out/24-stream-v2.txt; langchain==1.5.0 中的 libs/langchain/langchain_classic/chains/llm.py, libs/langchain/langchain_classic/hub.py, libs/langchain/langchain_classic/agents/initialize.py 与 libs/langchain_v1/langchain/agents/factory.py; langgraph 1.2.22 中的 libs/langgraph/langgraph/types.py, libs/langgraph/langgraph/errors.py, libs/langgraph/langgraph/constants.py, libs/langgraph/langgraph/graph/state.py, libs/prebuilt/langgraph/prebuilt/chat_agent_executor.py 与 libs/checkpoint/langgraph/checkpoint/memory/__init__.py; GitHub 发布版本 langchain==0.3.30, langchain-core==0.3.86, langchain-core==1.7.0, langchain==1.5.0 与 deepagents==0.7.0; docs.langchain.com 文档提交 04d4d4a（oss/python/migrate/langchain-v1, oss/python/migrate/langgraph-v1, oss/python/release-policy, oss/python/releases/changelog 与过时页面表格所列各页）。（本节来源）
