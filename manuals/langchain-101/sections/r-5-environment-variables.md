# 环境变量参考

> 本页列出了固定版本下技术栈或其官方文档提及的 23 个环境变量，以及读取每个变量的文件与行号。

请在进程启动之前设置这些环境变量。`LANGGRAPH_DEFAULT_RECURSION_LIMIT`、delta 设置与 `LANGGRAPH_STRICT_MSGPACK` 都是在所在模块被导入时读取的。LangSmith SDK 则会在首次读取后缓存每个变量值 {{code src/langsmith/utils.py:394}}，且对每个变量名优先读取 `LANGSMITH_` 前缀，再回退读取 `LANGCHAIN_` 前缀 {{code src/langsmith/utils.py:377-381}}。追踪开关是个例外：无论哪种前缀的 `TRACING_V2` 变量都会覆盖 `LANGSMITH_TRACING`。仅由文档背书的变量已在表中标明。

## LangGraph {#s-ref-environment-variables-langgraph}

| 变量 | 默认值 | 作用 | 读取位置 | 对应章节 |
|---|---|---|---|---|
| `LANGGRAPH_DEFAULT_RECURSION_LIMIT` | `10007` | 当运行配置中未传入 `recursion_limit` 时的默认递归上限 | {{code libs/langgraph/langgraph/_internal/_config.py:42-43}} | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| `LANGGRAPH_DELTA_MAX_SUPERSTEPS_SINCE_SNAPSHOT` | `5000` | `DeltaChannel` 在不生成完整快照的情况下最多允许经过的步数 | {{code libs/langgraph/langgraph/_internal/_config.py:45-46}} | [5.5](#s-context-engineering-and-summarization) |
| `LANGGRAPH_STRICT_MSGPACK` | `false` | 设为 `1`、`true` 或 `yes` 时拦截不在白名单内的所有 msgpack 类型 | {{code libs/checkpoint/langgraph/checkpoint/serde/_msgpack.py:12-16}} | [5.6](#s-serialization-of-state-and-what-does-not-round-trip), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| `LANGGRAPH_AES_KEY` | 无 | `EncryptedSerializer` 的密钥，长度为 16、24 或 32 字节。未设置且未传 `key` 参数时会抛出 `ValueError` | {{code libs/checkpoint/langgraph/checkpoint/serde/encrypted.py:54-59}} | [R.4](#s-ref-checkpointer-and-store-api) |

`create_agent` 图的递归上限由自身配置硬设为 9999，因此该环境变量不会改变它。[第 6.8 节](#s-error-handlers-node-timeouts-and-the-recursion-limit) 实测了该变量：设为 25 时，普通循环图在 25 步停止；至于它不会改变智能体的 9999 上限则是阅读源码得出的结论，未单独运行验证。

## LangChain {#s-ref-environment-variables-langchain}

| 变量 | 默认值 | 作用 | 读取位置 | 对应章节 |
|---|---|---|---|---|
| `LC_OUTPUT_VERSION` | 无 | 聊天模型的默认 `output_version`，可选 `v0` 或 `v1` | {{code libs/core/langchain_core/language_models/chat_models.py:396-397}} | [3.3](#s-messages-and-content-blocks) |
| `LANGSMITH_GATEWAY` | 无 | 设为 `true` 或 URL 时，将 `ChatOpenAI` 和 `ChatAnthropic` 等提供商集成路由至 LangSmith 模型网关。`init_chat_model` 的 `langsmith` 提供商无需此变量即走网关 {{code libs/langchain_v1/langchain/chat_models/base.py:24-37}} | {{code libs/core/langchain_core/utils/_gateway.py:35}} {{code libs/core/langchain_core/utils/_gateway.py:95}} | [3.2](#s-init-chat-model-and-model-profiles) |
| `LANGSMITH_GATEWAY_API_KEY` | 无 | 模型网关使用的密钥。未设置时读取 `LANGSMITH_API_KEY` | {{code libs/core/langchain_core/utils/_gateway.py:36-37}} {{code libs/core/langchain_core/utils/_gateway.py:165}} | [3.2](#s-init-chat-model-and-model-profiles) |

## LangSmith 追踪与测试 {#s-ref-environment-variables-langsmith-tracing-and-tests}

| 变量 | 默认值 | 作用 | 读取位置 | 对应章节 |
|---|---|---|---|---|
| `LANGSMITH_TRACING_V2`, `LANGCHAIN_TRACING_V2` | 无 | 值为精确的 `true` 时开启追踪 | {{code src/langsmith/utils.py:138-140}} | [7.6](#s-langsmith-tracing) |
| `LANGSMITH_TRACING`, `LANGCHAIN_TRACING` | 无 | 当两个 `TRACING_V2` 变量均未设置时读取的同义开关 | {{code src/langsmith/utils.py:138-140}} | [7.6](#s-langsmith-tracing) |
| `LANGSMITH_API_KEY` | 无 | LangSmith 客户端的 API 密钥 | {{code src/langsmith/utils.py:803-805}} | [7.6](#s-langsmith-tracing) |
| `LANGSMITH_ENDPOINT` | LangSmith 云端 API | 客户端上报运行的端点地址。指向自建内网服务可把运行留在本机内网 | {{code src/langsmith/utils.py:789-797}} | [7.6](#s-langsmith-tracing) |
| `LANGSMITH_PROJECT` | `default` | 被追踪运行所属的项目，服务器会在首次运行时自动创建。仅当未设置 `LANGSMITH_EXPERIMENT` 时 pytest 插件才将其用作实验名前缀 | {{code src/langsmith/utils.py:420-436}} {{code src/langsmith/testing/_internal.py:428-431}} | [7.6](#s-langsmith-tracing), [7.7](#s-evaluation-with-langsmith) |
| `LANGSMITH_TEST_SUITE` | 仓库名加测试模块名 | pytest 插件创建的数据集名称 | {{code src/langsmith/testing/_internal.py:437-448}} | [7.7](#s-evaluation-with-langsmith) |
| `LANGSMITH_EXPERIMENT` | 无 | pytest 插件生成的实验名称前缀，后接冒号和 8 位随机十六进制字符 | {{code src/langsmith/testing/_internal.py:428-432}} | [7.7](#s-evaluation-with-langsmith) |
| `LANGSMITH_TEST_TRACKING` | 无（保持开启记录） | 设为 `false` 时运行带 LangSmith 标记的测试但不记录结果。它不会关闭 `LANGSMITH_TRACING`，测试内部仍会外发运行。开启记录时除非 `LANGSMITH_TRACING` 为 `true`，否则每次 `log_*` 调用都会报错 | {{code src/langsmith/utils.py:143-145}} | [7.7](#s-evaluation-with-langsmith) |
| `LANGSMITH_TEST_CACHE` | 无 | pytest 插件用于缓存其 API 调用结果的目录 | {{code src/langsmith/utils.py:513}} | [7.7](#s-evaluation-with-langsmith) |
| `LANGCHAIN_CALLBACKS_BACKGROUND` | 无 | 文档称设为 `false` 会让回调阻塞等待，但我们在 `langchain-core` 1.8.0 和 `langsmith` 0.14.17 中均未找到读取它的代码。`langgraph-cli` 将其列为部署命令的保留变量名，而 `langgraph-api` 会为 JS 工作进程将其设为 `true` | 仅文档，以及 {{code libs/cli/langgraph_cli/deploy.py:76}}（仓库源码树第 76 行，0.4.43 wheel 第 71 行） {{code langgraph_api/js/remote.py:119}} | [7.6](#s-langsmith-tracing) |

追踪另有三个优先级高于上述环境变量的开关，按顺序依次为 `tracing_context`、当前活跃的运行树，以及全局设置 {{code src/langsmith/utils.py:119-140}}。[第 7.6 节](#s-langsmith-tracing) 列出了完整优先级顺序。

## Agent Server 与其 CLI {#s-ref-environment-variables-agent-server-and-its-cli}

| 变量 | 默认值 | 作用 | 读取位置 | 对应章节 |
|---|---|---|---|---|
| `N_JOBS_PER_WORKER` | 文档写 10，`langgraph dev` 实测为 1 | 单个队列工作进程同时执行的运行数 | 文档，以及 `langgraph dev` 的默认逻辑 {{code langgraph_api/cli.py:273}} | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `LANGGRAPH_CLOUD_LICENSE_KEY` | 无 | 生产环境使用 `langgraph up` 启动服务器所需的许可证密钥 | 捕获记录 `T15-agent-server-x86/08-up-start-excerpt.txt` | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `LANGSMITH_API_KEY` | 无 | 本地开发启动 `langgraph up` 的另一种认证密钥 | 捕获记录 `T15-agent-server-x86/10-up-license-excerpt.txt` | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `DISABLE_TRUSTSTORE` | 无 | 设为 `true` 时阻止 `langgraph-api` 向 SSL 层注入 `truststore`，从而不依赖操作系统信任存储校验证书 | {{code langgraph_api/server.py:11-17}} | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `LANGGRAPH_HOST_API_KEY` | 无 | `langgraph deploy` 使用的密钥，读取顺序先于 `LANGSMITH_API_KEY` 和 `LANGCHAIN_API_KEY` | {{code libs/cli/langgraph_cli/deploy.py:96-100}}（仓库源码树第 96 至 100 行，0.4.43 wheel 第 91 至 95 行） | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |

文档将服务器默认递归上限记为 10011，`langgraph-api` 0.18.0 的配置模块也设置了该值 {{code langgraph_api/utils/config.py:44}}。但正如 [第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy) 所示，我们在 `langgraph dev` 下的实际运行仍在 10007 步停止。冲突登记表将这些数字记为 D105。

## 捕获套件环境控制 {#s-ref-environment-variables-the-capture-kit}

`capture/run.py` 在运行任何场景前都会重置一个固定环境：

| 变量 | 捕获套件的处理方式 |
|---|---|
| 所有 `LANGSMITH_`、`LANGCHAIN_`、`LANGGRAPH_`、`OPENAI_`、`ANTHROPIC_`、`LC_` 变量及 `OLLAMA_HOST` | 全部移除 |
| `LANGSMITH_TRACING` | 设为 `false` |
| `TZ` | 设为 `UTC` |
| `PYTHONHASHSEED` | 设为 `0` 并重新拉起自身执行 |
| `LANGCHAIN101_PYTHON` | 作为包含固定版本依赖的 Python 解释器路径读取 |

捕获套件刻意清除所有 `LANGGRAPH_` 变量，因为 shell 中残留的递归上限环境变量会改变捕获结果。

Sources: langgraph 1.2.22 中的 libs/langgraph/langgraph/_internal/_config.py, libs/checkpoint/langgraph/checkpoint/serde/_msgpack.py, libs/checkpoint/langgraph/checkpoint/serde/encrypted.py 与 libs/cli/langgraph_cli/deploy.py; langchain-core 1.8.0 中的 libs/core/langchain_core/language_models/chat_models.py 与 libs/core/langchain_core/utils/_gateway.py; langchain==1.5.0 中的 libs/langchain_v1/langchain/chat_models/base.py; langsmith 0.14.17 中的 src/langsmith/utils.py 与 src/langsmith/testing/_internal.py; langgraph-api 0.18.0 中的 langgraph_api/cli.py, langgraph_api/utils/config.py, langgraph_api/server.py 与 langgraph_api/js/remote.py; capture/run.py, capture/README.md; capture/lab/summary/pytest-plugin-x86.json, capture/lab/summary/langsmith-account-mac.json; capture/lab/T15-agent-server-x86/08-up-start-excerpt.txt, capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt; docs.langchain.com 文档提交 04d4d4a（langsmith/trace-with-langchain, langsmith/agent-server-scale, langsmith/env-var-cloud）。（本节来源）
