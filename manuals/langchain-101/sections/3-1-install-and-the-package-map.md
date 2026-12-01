# 安装与软件包版图

> 请在 Python 3.11 及以上版本中通过锁文件安装 `langchain` 1.5.0：整个技术栈由多个各自独立版本化的包组成，一次次要版本升级就可能改变运行时行为。

你从旧回答里复制了一句 `from langchain.chains import LLMChain`，结果 Python 抛出 `ModuleNotFoundError`。你安装 `langchain-community` 想找一个文档加载器，却在页面上看到该包已宣布停止维护。你在 Python 3.10 和 3.12 上执行完全相同的 `pip install` 命令，装出来的却是不一样的 `langchain` 版本。

读完本节后，你将能够说出每个导入路径属于哪个软件包，并按固定版本完整安装整套技术栈。你还可以解释为什么必须使用锁文件。

## 软件包版图 {#s-install-and-the-package-map-the-package-map}

**分发包（Distribution）：** `pip` 所识别的包名称，例如 `langchain-core`。它在 Python 中对应的导入名会将连字符 `-` 替换为下划线 `_`，即 `langchain_core`。

在固定版本下，整套技术栈分布在以下分发包中：

| 分发包 | 版本 | 导入名 | 包含内容 |
|---|---|---|---|
| `langchain` | 1.5.0 | `langchain` | `create_agent`、中间件、`init_chat_model`、`langchain.mcp`，以及消息和工具的快捷导入路径 |
| `langchain-core` | 1.8.0 | `langchain_core` | 消息与内容块、`BaseChatModel`、工具、回调、文档、检索器、向量嵌入以及测试用的模拟模型 |
| `langgraph` | 1.2.22 | `langgraph` | `StateGraph`、Pregel 循环、`Command`、`Send`、`interrupt`、函数式 API 与流式输出 |
| `langgraph-prebuilt` | 1.1.2 | `langgraph.prebuilt` | `ToolNode`、`ToolRuntime`、`InjectedState` 以及已弃用的 `create_react_agent` |
| `langgraph-checkpoint` | 4.3.2 | `langgraph.checkpoint`, `langgraph.store` | 保存器接口、`InMemorySaver`、序列化器以及 `InMemoryStore` |
| `langgraph-checkpoint-sqlite` | 3.1.3 | `langgraph.checkpoint.sqlite` | `SqliteSaver` 与 `SqliteStore` |
| `langgraph-checkpoint-postgres` | 3.2.1 | `langgraph.checkpoint.postgres` | `PostgresSaver` 与 `PostgresStore` |
| `langsmith` | 0.14.17 | `langsmith` | 追踪客户端、`traceable` 与 `evaluate` |
| `deepagents` | 0.7.38 | `deepagents` | `create_deep_agent`、其后端与中间件 |
| `langchain-text-splitters` | 1.1.3 | `langchain_text_splitters` | 文本分割器 |
| `langchain-classic` | 1.0.8 | `langchain_classic` | 0.3 兼容命名空间：各类 Chain、旧版智能体、提示词 Hub 模块以及旧版记忆类 |

每个模型提供商都有独立的包，例如 `langchain-openai` 1.8.0、`langchain-anthropic` 1.7.10 与 `langchain-ollama` 1.1.0。它们虽然放在同一个 `langchain` 代码仓库中，但各自从独立的 Git 标签发布。在 `langchain` 1.5.0 标签处，仓库树里的 OpenAI 包版本仍是 1.7.4 {{code libs/partners/openai/pyproject.toml}}。上表中 `langchain-classic` 1.0.8 与 `langchain-community` 0.4.2 的版本号来自 PyPI，而非版本捕获脚本。

`langgraph`、`langgraph-prebuilt`、`langgraph-checkpoint` 与 `langgraph-checkpoint-postgres` 在固定版本下源自同一次提交，却各自有着四个互不相同的版本号。[Figure](#fig-3-1) 展示了各包的依赖关系树。

```figure
id: fig-3-1
kind: tree
title: 固定版本下每个软件包的依赖关系
claim: 安装 deepagents 会拉取 langchain、两个模型提供商包与 langsmith，而安装 langchain 会拉取 langgraph，进而依赖 langchain-core。
caption: 每条箭头读作“依赖”，并标出了包声明的版本范围。灰色方框位于 LangChain 之外，虚线方框为可选额外依赖（Extras）。数据来自各版本在 PyPI 上的 requires_dist 列表与 capture/out/00-versions.txt。
```

## 迁出与归档的模块 {#s-install-and-the-package-map-what-moved}

自 1.0 起旧版导入路径被移出 `langchain`，另有三个代码仓库在 2026 年被归档。

- **链（Chains）与旧版智能体。** `LLMChain`、`AgentExecutor`、索引 API 与 Hub 模块现在全部位于 `langchain-classic` 包的 `langchain_classic` 下 {{code libs/langchain/langchain_classic}}。
- **社区集成。** `langchain-community` 0.4.2 是最后一个版本，其仓库现已归档。其 README 明确说明该包已停止维护（Sunset）{{issue langchain-community README}}。它目前仍可安装，且仍依赖 `langchain-classic`。
- **MCP 适配器。** `langchain-mcp-adapters` 已归档。更新日志说明 `langchain` 1.4.0 新增了 `langchain.mcp` 来替代它 {{docs oss/python/releases/changelog}}。在固定版本下可通过 `langchain[mcp]` 额外依赖安装，切勿在同一个环境中同时安装新旧两者，因为旧适配器要求 `mcp` 版本低于 2。
- **LangSmith SDK 仓库。** 原 `langsmith-sdk` 仓库已归档，Python 客户端现已迁入 `langsmith-python`。分发包名称 `langsmith` 保持不变。

来自 `langgraph.prebuilt` 的 `create_react_agent` 仍可导入，但会发出警告提示已迁至 `create_agent`。[第 1.3 节](#s-one-create-agent-run)展示了取代它的新版智能体。

## Python 3.11 {#s-install-and-the-package-map-python-3-11}

**Python 最低版本（Python floor）：** 软件包在 `requires-python` 中声明支持的最早 Python 版本。

文档与软件包元数据在最低 Python 版本要求上存在分歧。安装页中的 `pip install -U langchain` 注释写着需要 Python 3.10 或更高版本 {{docs oss/python/langchain/install}}；而 `langchain` 1.5 的更新日志却写明需要 Python 3.11 或更高版本 {{docs oss/python/releases/changelog}}。软件包元数据与更新日志一致：`langchain` 1.5.0 和 `langchain-core` 1.8.0 都声明最低需要 Python 3.11 {{code libs/langchain_v1/pyproject.toml}}，只有 `langgraph` 1.2.22 仍声明支持 3.10。

本手册以优先级更高的软件包元数据为准。在 Python 3.10 上执行 `pip install langchain` 只会静默解析到 `langchain` 1.4.x，而不会提示你拿到的是旧版本线。请使用 Python 3.11 或更高版本；捕获套件使用的是 3.13。

这一变更同时违反了发布政策页面中的一条规则：该页面承诺只有在主版本升级时才会提高最低 Python 版本要求 {{docs oss/python/release-policy}}，而 `langchain` 1.5.0 只是一次次要版本发布。本手册的冲突登记表将该分歧记录为冲突 D101。

## 必须使用锁文件 {#s-install-and-the-package-map-a-lockfile}

哪怕只是单个包的次要版本更新，也可能改变你的代码收到的数据结构。`langchain-core` 1.7.0 修改了流式输出中工具调用事件的格式，其更新日志提醒如需保持旧格式须锁在 1.7 以下 {{docs oss/python/releases/changelog}}。而根据 PyPI 的发布日期，`langgraph` 在短短九天内连续发布了 1.2.20、1.2.21 和 1.2.22。

因此，请将技术栈中的每一个包都锁定到精确版本。捕获套件在 `capture/requirements.txt` 中锁定了全部 25 个包，并记录了实际安装版本：

```listing
title: 捕获套件实际安装的软件包版本
source: capture/out/00-versions.txt
lang: text
note: 仅保留 Python 版本之后的前 14 行，省略其余传递依赖版本。
---
python 3.13

langchain==1.5.0
langchain-core==1.8.0
langgraph==1.2.22
langgraph-checkpoint==4.3.2
langgraph-prebuilt==1.1.2
langgraph-checkpoint-sqlite==3.1.3
deepagents==0.7.38
langsmith==0.14.17
fastmcp==4.2.0
mcp==2.3.0
langchain-text-splitters==1.1.3
langchain-openai==1.8.0
langchain-anthropic==1.7.10
langchain-ollama==1.1.0
…
```

`deepagents` 0.7.38 会强制拉入 `langchain-anthropic` 与 `langchain-google-genai`，其已弃用的默认模型是 Claude {{code libs/deepagents/deepagents/graph.py}}，因此只有在确实需要时才安装它。

如果只搭建一个使用 OpenAI 模型的智能体，固定版本下的安装方式如下：

```bash
python3.13 -m venv .venv
.venv/bin/pip install "langchain==1.5.0" "langchain-core==1.8.0" "langgraph==1.2.22" "langchain-openai==1.8.0"
.venv/bin/pip freeze > requirements.lock
```

随后在所有其他环境里统一通过 `requirements.lock` 安装，确保每台机器解析出的版本完全一致。

## 安装体积与导入耗时 {#s-install-and-the-package-map-install-size-and-import-time}

**我们实测了** Mac 上的两次全新安装（使用同一份锁文件作为约束，并在任何导入生成字节码之前统计）。单独安装 `openai` 共装入 14 个包，占用 26,356 KiB；安装 `langchain` 与 `langchain-openai` 共装入 44 个包，占用 54,312 KiB。

**我们实测了** Mac 上的模块导入耗时，每次导入在新 Python 进程中运行 10 次。[Figure](#fig-3-1b) 展示了每次运行的耗时。在磁盘上已有字节码缓存时，`import openai` 中位耗时为 0.329 秒，而导入 `create_agent` 与 `ChatOpenAI` 耗时 0.831 秒。在没有任何字节码缓存的冷启动下，两者分别耗时 1.064 秒与 2.64 秒。该 Mac 为共享的日常笔记本电脑，请将这些数值视为耗时上限参考。

```figure
id: fig-3-1b
kind: chart
title: 四组导入语句各自运行 10 次的导入耗时
claim: 导入 create_agent 与 ChatOpenAI 在热缓存下约需 0.8 秒、无字节码时需 2.6 秒，大约是单独 import openai 的 2.5 倍。
caption: 每个圆点代表在 Mac 上一个全新 Python 进程中的单次运行，短横线为 10 次运行的中位数。左侧一组磁盘上已有字节码缓存，右侧一组无字节码缓存。数据来自 capture/lab/summary/import-times-mac.json。
```

在无服务器函数或每次调用都会新起进程的 CLI 工具中，2.6 秒的导入开销不容忽视。请在服务启动时一次性完成技术栈导入，并在容器镜像中预先保留编译好的字节码。

```takeaways
- 使用 Python 3.11 或更高版本，因为 langchain 1.5.0 无法安装在 3.10 上。
- 在锁文件中将技术栈里的每一个软件包都精确锁定到固定版本。
- 仅在向新版迁移期间从 langchain_classic 导入旧的 Chain 与 Hub 模块。
- 安装 langchain[mcp]，并从同一环境中移除旧的 langchain-mcp-adapters。
- 在启动耗时敏感的场景下，务必在镜像中保留预编译的字节码。
```

Sources: 捕获输出与依赖清单 capture/out/00-versions.txt, capture/requirements.txt；实验统计 capture/lab/summary/install-size-mac.json, capture/lab/summary/import-times-mac.json, capture/lab/T01-overhead-mac/07-install-size.txt, capture/lab/T01-overhead-mac/06-import-times.jsonl；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/install, oss/python/releases/changelog, oss/python/release-policy）；源码位置 libs/langchain_v1/pyproject.toml, libs/partners/openai/pyproject.toml 与 libs/langchain/langchain_classic（langchain==1.5.0）；libs/deepagents/deepagents/graph.py（deepagents==0.7.38）；各包 PyPI JSON 元数据以及 langchain-community、langchain-mcp-adapters 与 langsmith-sdk 的已归档 README（2026-11-14 查阅）。
