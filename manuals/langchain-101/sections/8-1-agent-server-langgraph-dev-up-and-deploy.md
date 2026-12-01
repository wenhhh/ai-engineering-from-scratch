# Agent Server：langgraph dev、up 与 deploy

> 在 `langgraph dev` 下，服务器每次只运行一个任务，并为每次运行增加 0.6 到 1 秒开销；而 `langgraph up` 在没有密钥时无法启动。

你把智能体从脚本迁移到 `langgraph dev`，并一次性向它发送 16 个请求。运行耗时的中位数达到了 71 秒，其中有 66 秒都在等待模型开始调用。文档称每个工作进程可同时运行 10 个任务，`--help` 说明文本也是这么写的。但服务器实际每次只运行一个。而且当模型运行在 CPU 上时，同时跑十个并不会更快。

学完本节后，你将能够启动 `langgraph dev`、设置每个工作进程的并发任务数，并预测其递归上限与单次运行耗时。你还能根据实测效果选择重复发送消息（double texting）的处理策略，并明确 `langgraph up` 和 `langgraph deploy` 各自所需的条件。

## 三条命令 {#s-agent-server-langgraph-dev-up-and-deploy-the-three-commands}

**Agent Server：** 在由 assistant、thread 和 run 构成的 HTTP API 背后运行已编译图（compiled graph）的 LangSmith 服务器。其对应的 Python 包为 `langgraph-api`，我们直接阅读了已安装包中的源码。

在固定版本下，LangGraph CLI（`langgraph-cli` 0.4.43）提供三种启动服务器的方式 {{docs langsmith/cli}}：

| 命令 | 运行内容 | 所需条件 |
|---|---|---|
| `langgraph dev` | 单个 Python 进程，搭载内存运行时（in-memory runtime），监听 `127.0.0.1:2024` | `pip install -U "langgraph-cli[inmem]"` 以及 Python 3.11 或更高版本 |
| `langgraph up` | 在 Docker 中运行服务器镜像，并启动 Postgres 与 Redis 容器 | Docker，以及本地使用的 LangSmith API 密钥或生产环境许可证密钥 |
| `langgraph deploy` | 构建镜像并推送至 LangSmith，随后由其托管运行服务器 | LangSmith API 密钥，以及本地构建所需的 Docker |

每条命令都会读取 `langgraph.json`，该文件将图 ID 映射到对应文件与已编译图变量 {{docs langsmith/cli}}。实验应用包含三个图：

```listing
title: 实验应用的 langgraph.json 配置
source: capture/lab/T15-agent-server-x86/t15app/langgraph.json
lang: json
---
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./graphs.py:agent",
    "slow": "./graphs.py:slow",
    "loop": "./graphs.py:loop"
  },
  "python_version": "3.13",
  "env": {}
}
```

`slow` 包含两个节点，每个节点各休眠输入中 `seconds` 的一半时间。`loop` 则是一个带自环边的单节点。这两个图都不调用模型。该应用中的 `agent` 使用了模型替身（model stand-in），本节未使用它的任何数据。

带模型的测试使用了第二个应用 `t15rapp/`，其中包含两个图。其中的 `agent` 是基于 Ollama 上 Qwen3 4B 模型构建的 `create_agent` 智能体，带有一个 `add` 工具（`t15rapp/graphs.py`）。其 `loopagent` 的工具则会始终要求模型再次调用它自己。Ollama 运行在 CPU 上，每次只服务一个模型调用。

在 Agent Server 上，你不需要手动传入检查点器。Agents 文档页面说明：部署时由 LangSmith 自动配置检查点器，而在本地脚本中则需要自行传入 {{docs oss/python/langchain/agents}}。因此，脚本中需要 `SqliteSaver` 才能获得的持久化能力，由服务器直接自带。

## 服务器的递归上限 {#s-agent-server-langgraph-dev-up-and-deploy-the-recursion-limit-of-the-server}

Agent Server 的环境变量文档将 `LANGGRAPH_DEFAULT_RECURSION_LIMIT` 的默认值列为 `10011` {{docs langsmith/env-var-cloud}}。`langgraph-api` 0.18.0 的配置模块也设置了相同的数字 {{code langgraph_api/utils/config.py}}。而如 [第 6.8 节](#s-error-handlers-node-timeouts-and-the-recursion-limit) 所示，`StateGraph` 的库默认值则是 10007。

**我们实测了** `loop` 图在 x86 服务器虚拟机（32 vCPU、48 GiB 内存）上通过 `langgraph dev` 运行的表现。我们分别在无配置和上限设为 50 的情况下各运行了一次：

```listing
title: 无配置时在 langgraph dev 下运行的循环图
source: capture/lab/T15-agent-server-x86/02-recursion.jsonl
lang: text
note: 首行记录，裁剪至错误文本与步数统计。
---
{"exp": "T15", "part": "recursion_limit", "server": "dev-default", "config": null, …'Recursion limit of 10007 reached without hitting a stop condition. …"n_in_state": 10007, "run_status": "error"}
```

该次运行在 7.3 秒后、达到 10007 步时停止，状态为 `error`。而在配置中传入 `{"recursion_limit": 50}` 后，它在第 50 步停止。由此可见，显式传入的上限会生效，而 `langgraph dev` 下的实际默认值是库默认值。我们没有追踪为何服务器端的默认值没有生效。本手册将这三个数字记录为冲突 D105。每次运行都显式传入 `recursion_limit`，就无需依赖任何默认值。

**我们实测了** `loopagent` 搭配 Qwen3 4B 在 `langgraph dev` 下使用 `{"recursion_limit": 25}` 的表现，共运行三次。每次运行均在 24 秒内、完成 13 次模型调用和 12 次工具调用后，以 `error` 状态和 `GraphRecursionError` 结束。若不传配置，一次运行在 120 秒、58 次模型调用后仍在继续，我们手动将其取消。

## 每个工作进程的并发任务数 {#s-agent-server-langgraph-dev-up-and-deploy-jobs-per-worker}

**每个工作进程的并发任务数（Jobs per worker）：** Agent Server 的单个队列工作进程同时执行的运行（run）数量。对应配置项为 `N_JOBS_PER_WORKER`，在 `langgraph dev` 中对应 `--n-jobs-per-worker`。

不同来源给出了 `langgraph dev` 的两个默认值。该选项的 `--help` 说明文本声称默认值是 10 {{code libs/cli/langgraph_cli/cli.py}}。但选项本身未设置默认值，于是 `langgraph-api` 0.18.0 采用了 1 {{code langgraph_api/cli.py}}。CLI 文档页面的 Python 标签页写的是 1，而 JS 标签页与扩展指南写的是 10 {{docs langsmith/cli}} {{docs langsmith/agent-server-scale}}。本手册将该差异记录为冲突 D123，并以代码为准。

**我们实测了**在 x86 服务器虚拟机上后台运行 20 个各耗时 2 秒的 `slow` 图任务，每种设置运行一次。未作设置时，每次只执行一个任务，20 个任务总计耗时 41.0 秒。设置 `--n-jobs-per-worker 10` 后，十个任务同时运行，总计耗时 5.1 秒。设为 100 时，全部 20 个任务同时运行，仅耗时 3.5 秒。

换成 Qwen3 4B 智能体后，10 个后台运行任务在每工作进程 1 个任务时耗时 47.1 秒，设为 10 时耗时 44.4 秒。设置 10 后全部 10 个运行确实同时启动了，但随后 Ollama 仍一次只响应一个模型调用。

```figure
id: fig-8-1
kind: chart
title: 不同并发客户端数下 langgraph dev 搭配 Qwen3 4B 的每秒运行数
claim: 当 Qwen3 4B 运行在 CPU 上时，从 4 个客户端起吞吐量始终停留在每秒 0.22 次运行，无论每工作进程设为 1 还是 10 个任务均如此。
caption: 每个点代表 x86 服务器虚拟机上的一次负载运行，1 和 4 个客户端各运行 10 次，16 个客户端运行 32 次。每次运行均为通过 runs.wait 在新线程上调用 Qwen3 4B 智能体。来自 capture/lab/summary/agent-server-x86-real.json。
```

**我们实测了**同一台虚拟机上 Qwen3 4B `agent` 图的负载表现。每个请求创建一个线程并等待一次运行完成。每个并发级别运行一次。[图 8.1](#fig-8-1) 展示了吞吐量结果。全部 104 次运行（每种设置分别为 10、10 和 32 次）均返回了正确答案且零错误。

| 每工作进程任务数 | 1 个客户端 | 4 个客户端 | 16 个客户端 |
|---|---|---|---|
| 默认值 1 | 0.185 次运行/秒，p50 5,420 ms | 0.222 次运行/秒，p50 17,635 ms | 0.223 次运行/秒，p50 70,680 ms |
| 10 | 0.191 次运行/秒，p50 5,129 ms | 0.224 次运行/秒，p50 17,188 ms | 0.226 次运行/秒，p50 56,033 ms |

每工作进程 1 个任务时，队列排在服务器内部。在 16 个客户端下，单次运行在发起第一次模型调用前要等待 66 秒。设为 10 时，队列转移到了 Ollama 内部，单次运行的模型耗时从 4.4 秒上升到 43.8 秒。真正的吞吐瓶颈在于模型（16 个客户端下约为每秒 0.45 次模型调用），该设置无法改变它。不过当你的模型能够并发处理调用时，仍然应当将其设为 10。

## 每次运行增加约一秒耗时 {#s-agent-server-langgraph-dev-up-and-deploy-about-one-second-added-to-each-run}

在单客户端下，一次运行耗时 5.1 到 5.5 秒，其中两次模型调用占了 4.4 秒。**我们实测了**在 x86 服务器虚拟机上启动 Qwen3 4B 智能体运行的两种方式。每种方式在每种并发任务数设置下各串行运行 10 次。最后一列为客户端总耗时减去模型调用内部耗时：

| 运行启动方式 | 客户端耗时 p50 | 模型耗时 p50 | 服务器增加耗时 p50 |
|---|---|---|---|
| `runs.wait`，默认任务数 | 5,486 ms | 4,473 ms | 1,014 ms |
| 先 `runs.create`，再 `runs.join`，默认任务数 | 5,443 ms | 4,429 ms | 1,015 ms |
| `runs.wait`，10 个任务 | 5,139 ms | 4,443 ms | 661 ms |
| 先 `runs.create`，再 `runs.join`，10 个任务 | 5,087 ms | 4,385 ms | 651 ms |

几乎所有新增耗时都发生在第一次模型调用之前。默认设置下该等待约为 1,003 ms，10 个任务设置下为 641 到 651 ms。其中一部分来自内存运行时的任务队列，它在未发现待执行任务时每次轮询都会休眠 0.5 秒 {{code langgraph_runtime_inmem/ops.py}}。其余部分我们未继续追踪。请将这个耗时下限视为固定版本下 `langgraph dev` 的固有特性。搭配 Postgres 和 Redis 的 `langgraph up` 耗时下限将在下一版手册中补充。

## 重复发送消息（Double texting） {#s-agent-server-langgraph-dev-up-and-deploy-double-texting}

**重复发送消息（Double texting）：** 当某个线程上的第一次运行仍在执行时，向同一线程发起第二次运行。Agent Server 会采用四种多任务策略之一，其中 `enqueue` 为默认值 {{docs langsmith/double-texting}}。

文档说明重复发送消息处理是服务器提供的特性，开源 LangGraph 本身并不具备 {{docs langsmith/double-texting}}。[第 5.2 节](#s-checkpointers-and-threads) 介绍了脚本中的线程用法。

实验脚本会先启动 `slow` 图的运行 A，持续 4 秒。1 秒后，在同一线程上以指定策略发送持续 2 秒的运行 B：

```listing
title: 每种重复发送消息策略中的第二次运行
source: capture/lab/T15-agent-server-x86/t15_drive.py
lang: python
note: 裁剪至两次运行及其间的等待代码。
---
        r1 = await client.runs.create(tid, "slow", input={"seconds": 4, "label": f"{strategy}-A"})
        await asyncio.sleep(1.0)
…
            r2 = await client.runs.create(tid, "slow", input={"seconds": 2, "label": f"{strategy}-B"}, multitask_strategy=strategy)
```

**我们实测了** x86 服务器虚拟机上 `langgraph dev` 的每一种策略（各一次）。[图 8.2](#fig-8-1b) 将两次运行的各个节点绘制在同一条时间轴上。

```figure
id: fig-8-1b
kind: timeline
title: 每种多任务策略下运行 A 与运行 B 的节点时间线
claim: reject 会拒绝运行 B，enqueue 会在 A 结束后再运行 B，interrupt 会中止 A 并丢失其未完成节点，rollback 则会直接删除 A。
caption: 每条轨道对应 x86 服务器虚拟机上的一个线程。实心条代表运行 A 的节点，空心轮廓条代表运行 B 的节点。玫瑰红竖线表示发送运行 B 的时刻。来自 capture/lab/summary/agent-server-x86.json。
```

| 策略 | 运行 B | 运行 A | 结束时的状态与历史记录 |
|---|---|---|---|
| `reject` | 返回 HTTP 409 拒绝 | 以 `success` 结束 | 仅保留 A 的写入，4 条历史记录 |
| `enqueue` | 等待，并在 A 结束后启动 | 以 `success` 结束 | 先保留 A 的写入、再保留 B 的写入，8 条历史记录 |
| `interrupt` | 立即启动 | 状态为 `interrupted` | 仅保留 B 的写入，6 条历史记录 |
| `rollback` | 立即启动 | 被删除，读取时会抛出 `NotFoundError` | 仅保留 B 的写入，4 条历史记录 |

`reject` 返回的拒绝信息中列出了其他策略：

```listing
title: reject 策略的拒绝响应
source: capture/lab/T15-agent-server-x86/04-double-texting.jsonl
lang: text
note: 首行记录，裁剪至第二次运行字段。
---
{"exp": "T15", "part": "double_texting", "server": "dev-default", "strategy": "reject", "second_run": {"accepted": false, "type": "ConflictError", "http_status": 409, "body": "{\"detail\":\"Thread is already running a task. Wait for it to finish or choose a different multitask strategy.\"}"}, …
```

文档指出 `interrupt` 会保留第一次运行直到中断点为止的进度 {{docs langsmith/double-texting}}。但在我们的实验中，运行 A 当时正处于第一个节点内部，因此没有任何已完成的步（step）可以保留。该节点从未写入状态，线程最终只保存了运行 B。在该节点中已经发起的工具调用也不会得到结果，文档同样对此提出了警告。对于聊天线程请选择 `enqueue`；当必须让用户等待并重试第二条消息时请选择 `reject`。

## langgraph dev 向 LangSmith 发送的内容 {#s-agent-server-langgraph-dev-up-and-deploy-what-langgraph-dev-sends-to-langsmith}

当应用环境中开启追踪时，`langgraph dev` 会追踪每次运行。**我们实测了**这一行为：在 Mac 临时环境中使用免费方案 LangSmith 账号的密钥运行，版本为 `langgraph-cli` 0.4.43、`langgraph-api` 0.18.0 与 `langgraph-runtime-inmem` 0.38.0。通过服务器发起的五次 Qwen3 4B 智能体运行全部正确作答。

- **运行记录（Runs）。** 账号共存储了 35 条运行记录，每次服务器运行对应 7 条。每条追踪树的根节点名为图 ID `agent`，而不是 `LangGraph`。其 ID 即为服务器的 run id。
- **根节点元数据。** 包含 `thread_id`、`assistant_id`、`graph_id` 与 `run_attempt`。同时包含值为 0.18.0 的 `langgraph_api_version`、值为 `self-hosted` 的 `langgraph_host`、值为 `enterprise` 的 `langgraph_plan`。`LANGSMITH_LANGGRAPH_API_VARIANT` 为 `local_dev`。
- **网络请求。** 进程只连接了一个主机 `api.smith.langchain.com`。它发送了 2 次 `GET /info` 和 15 次 `POST /runs/multipart`，没有发送任何许可证校验请求。

```listing
title: langgraph dev 为五次被追踪运行发送的请求
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "hosts": [
   "https://api.smith.langchain.com"
  ],
  "requests": {
   "GET /info 200": 2,
   "POST /runs/multipart 202": 15
  },
```

`langgraph-api` 在导入阶段就会向 SSL 层注入 `truststore`，使服务器使用操作系统的信任存储校验证书 {{code langgraph_api/server.py:11-17}}。在拦截该信任存储的沙箱中，任何追踪数据都无法送达 API。设置 `DISABLE_TRUSTSTORE=true` 可关闭该注入，我们的录制运行就启用了此项设置。[第 8.2 节](#s-agent-chat-ui-in-front-of-langgraph-dev) 将在这个关闭追踪的服务器前端接入聊天 UI。

## langgraph up 需要密钥 {#s-agent-server-langgraph-dev-up-and-deploy-langgraph-up-needs-a-key}

`langgraph up` 基于 `langchain/langgraph-api` 构建应用镜像，并连同 Postgres 与 Redis 一起启动。开始构建前，它会打印所需条件：

```listing
title: langgraph up 的开头输出
source: capture/lab/T15-agent-server-x86/08-up-start-excerpt.txt
lang: text
---
Starting Agent Server...
For local dev, requires env var LANGSMITH_API_KEY with access to LangSmith Agent Server.
For production use, requires a license key in env var LANGGRAPH_CLOUD_LICENSE_KEY.
```

在 x86 服务器虚拟机上未设置这两个环境变量时，镜像成功构建，两个数据库容器也均报告健康。但 API 容器以退出码 3 退出：

```listing
title: langgraph up 后的容器状态
source: capture/lab/T15-agent-server-x86/09-up-containers.txt
lang: text
---
t15app-langgraph-api-1 t15app-langgraph-api Exited (3) Less than a second ago
t15app-langgraph-redis-1 redis:6 Up 11 seconds (healthy)
t15app-langgraph-postgres-1 pgvector/pgvector:pg16 Up 11 seconds (healthy)
```

```listing
title: API 容器的日志输出
source: capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt
lang: text
---
ValueError: License verification failed. Please ensure proper configuration:
- For local development, set a valid LANGSMITH_API_KEY for an account with LangGraph Cloud access in the environment defined in your langgraph.json file.
- For production, configure the LANGGRAPH_CLOUD_LICENSE_KEY environment variable with your LangGraph Cloud license key.
Review your configuration settings and try again. If issues persist, contact support for assistance.
```

因此，即使在自己的机器上运行，没有账号密钥或许可证密钥，搭载 Postgres 和 Redis 的服务器也无法启动。

后来我们拿到了免费方案 LangSmith 账号的密钥。当时 Mac 上没有运行 Docker，因此 `langgraph up` 报错 `Error: Docker not installed or not running` 并以退出码 2 中止，尚未走到任何密钥校验步骤。

PyPI 上的 `langgraph_license` 包（由 `langgraph-api` 0.18.0 安装）在每次校验中都直接返回 true {{code langgraph_license/validation.py}}。上方失败的校验逻辑只存在于服务器镜像内部。因此我们仍不清楚免费账号密钥能否通过该校验。该组织接口返回的 `can_use_langgraph_cloud` 为 false 且免费部署数为 0，但这只是 API 返回的提示，而非实际启动测试。

完整服务器技术栈的测试将在下一版手册中进行，[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition) 列出了具体清单，包括工作进程崩溃、Redis 或 Postgres 中断、任务队列的精确一次语义，以及 Redis 中存储的内容。

## 使用 langgraph deploy 部署 {#s-agent-server-langgraph-dev-up-and-deploy-langgraph-deploy}

本部分内容仅来自文档与源码，我们并未实际执行 `langgraph deploy`。我们账号的免费方案显示没有可用的免费部署额度。

`langgraph deploy` 会一次性完成镜像构建、推送到 LangSmith 托管镜像仓库以及创建或更新 Agent Server {{docs langsmith/cli}}。如果本地没有 Docker，它会请求 LangSmith 根据你上传的源码来构建镜像。文档将该命令标注为 beta。

- **密钥读取。** 该命令会依次读取 `--api-key`、`LANGGRAPH_HOST_API_KEY`、`LANGSMITH_API_KEY` 或 `LANGCHAIN_API_KEY` {{code libs/cli/langgraph_cli/deploy.py}}。
- **服务器类型。** 除非传入 `--agent-server-type dedicated`，否则新建服务器默认为 `serverless` {{code libs/cli/langgraph_cli/deploy.py:116}}。该默认值存在于 langgraph 1.2.22 的仓库源码树中，比 0.4.43 的 wheel 包更新。wheel 包则在 click 选项中设定了默认值。此外，源码树在不支持缩容到零的数据平面上还会选择 `dev` {{code libs/cli/langgraph_cli/deploy.py:1568-1570}}。wheel 包没有这一规则，仅在出现 AWS 400 错误时建议改用 `--agent-server-type dev`。该选项也兼容旧名称 `dev` 和 `prod`。文档说明 serverless 模式支持缩容到零并存在冷启动 {{docs langsmith/cloud-platform-features}}。
- **自有镜像仓库。** 自托管 LangSmith 需要使用 `--push-to` 指定由你管理的镜像仓库，或使用带摘要（digest）的 `--image-uri` {{docs langsmith/cli}}。
- **其他子命令。** `langgraph deploy list`、`deploy metrics` 与 `deploy listeners` 用于查看已部署的资源 {{code libs/cli/langgraph_cli/deploy.py}}。

安全公告 GHSA-8prr-f582-jqq3 指出，`langgraph-cli` 0.4.15 至 0.4.31 版本中 `langgraph deploy --verbose` 会打印镜像仓库的推送令牌。固定版本 0.4.43 不在受影响范围内。尽管如此，仍应避免在 CI 日志中使用 `--verbose`，因为它会打印 Docker 构建与推送输出。

如果没有许可证，你也可以用自己的 FastAPI 应用来托管同一个智能体。[第 9.1 节](#s-the-run-endpoint-and-its-stream) 将从零构建该服务，[第 9.7 节](#s-workers-the-advisory-lock-and-cost) 则会在多工作进程下以每线程一把 Postgres 锁运行它。

```takeaways
- 启动 langgraph dev 时带上 --n-jobs-per-worker 10，但如果模型每次只能处理一个调用，就不要指望它能提速。
- 每次运行都显式传入 recursion_limit，因为 langgraph dev 下服务器的默认值是 10007。
- 预留好 langgraph dev 为每次运行在首次模型调用前增加的 0.6 到 1 秒开销。
- 聊天线程使用 enqueue；必须让用户等待并重试第二条消息时使用 reject。
- 在选择 interrupt 或 rollback 之前，确保节点逻辑能够承受丢失未完成的写入。
- 运行 langgraph up 前务必先设置 LANGSMITH_API_KEY 或 LANGGRAPH_CLOUD_LICENSE_KEY。
- 搜索服务器运行的追踪记录时，按图 ID 检索，而不是搜索 LangGraph。
```

Sources: capture/lab/summary/langsmith-account-mac.json, capture/lab/T21-langsmith-account-mac/07-e5-dev-inspect.json, capture/lab/T21-langsmith-account-mac/07-e5-dev-netlog.jsonl, capture/lab/T21-langsmith-account-mac/07-e5-dev-runs.jsonl, capture/lab/T21-langsmith-account-mac/07-e5-up.txt, capture/lab/T21-langsmith-account-mac/07-e5-server-venv-freeze.txt, capture/lab/T21-langsmith-account-mac/01-account-probe.json, capture/lab/T21-langsmith-account-mac/_scripts/t21_e5_client.py, capture/lab/T21-langsmith-account-mac/_scripts/t21_e5_inspect.py; langgraph_api/server.py 与 langgraph_license/validation.py（langgraph-api 0.18.0）; capture/lab/summary/agent-server-x86-real.json, capture/lab/T15-agent-server-x86-real/01-recursion.jsonl, capture/lab/T15-agent-server-x86-real/02-load.jsonl, capture/lab/T15-agent-server-x86-real/03-floor.jsonl, capture/lab/T15-agent-server-x86-real/04-workers.jsonl, capture/lab/T15-agent-server-x86-real/t15r_drive.py, capture/lab/T15-agent-server-x86-real/t15rapp/graphs.py, capture/lab/summary/agent-server-x86.json, capture/lab/T15-agent-server-x86/02-recursion.jsonl, capture/lab/T15-agent-server-x86/03-workers.jsonl, capture/lab/T15-agent-server-x86/04-double-texting.jsonl, capture/lab/T15-agent-server-x86/08-up-start-excerpt.txt, capture/lab/T15-agent-server-x86/09-up-containers.txt, capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt, capture/lab/T15-agent-server-x86/t15_drive.py, capture/lab/T15-agent-server-x86/t15app/graphs.py, capture/lab/T15-agent-server-x86/t15app/langgraph.json; libs/cli/langgraph_cli/cli.py 与 libs/cli/langgraph_cli/deploy.py（langgraph-cli 0.4.43）; langgraph_api/utils/config.py 与 langgraph_api/cli.py（langgraph-api 0.18.0）; langgraph_runtime_inmem/ops.py（langgraph-runtime-inmem 0.38.0）; docs.langchain.com 文档提交 04d4d4a（langsmith/cli, langsmith/env-var-cloud, langsmith/agent-server-scale, langsmith/double-texting, langsmith/cloud-platform-features, oss/python/langchain/agents）; 安全公告 GHSA-8prr-f582-jqq3。（本节来源）
