# 使用 LangSmith 进行评估

> `langsmith` 0.14.17 中的 `evaluate` 会基于数据集与你的评估器构建一次实验；但即使传入 `upload_results=False`，它依然会把每一次智能体运行发往服务端。

你修改了智能体的系统提示词，想知道它是否还能答对那二十道测试题。文档把你引向需要账号和密钥的 LangSmith，而你想先在笔记本上本地跑通同样的评估，然后再作为正式实验上传到账号里。

读完本节后，你将能够在无账号的情况下配合本地评估器运行 `evaluate` 并读取每一行结果，同时准确预测 `evaluate` 各模式会在账号中创建什么，以及 pytest 插件到底依赖哪些开关。

## 评估的各个组成部分 {#s-evaluation-with-langsmith-the-parts-of-an-evaluation}

**示例（Example）：** 一组输入及其参考输出。`langsmith.schemas.Example` 包含 `inputs`、`outputs`、自身 ID 以及所属数据集 ID。

**目标函数（Target）：** 你要测试的对象函数。`evaluate` 会把每个示例的输入传给它，并记录其返回值。

**评估器（Evaluator）：** 对单行结果进行打分的函数，返回一个包含 `key` 和 `score` 的字典。

**汇总评估器（Summary evaluator）：** 一次性对一次实验中全部行打分的函数，例如计算整体准确率。

**实验（Experiment）：** 在一组示例上调用一次 `evaluate` 所产生的一次评测。文档指出每次调用都会创建一条实验记录 {{docs langsmith/evaluate-llm-application}}。

核心函数签名为 `evaluate(target, /, data=None, evaluators=None, summary_evaluators=None, ...)` {{code src/langsmith/evaluation/_runner.py}}。`data` 可以是 LangSmith 中的数据集名称、示例列表或示例生成器；`max_concurrency` 默认为 0（逐行串行执行）；`num_repetitions` 可让每条示例重复运行多次；`upload_results` 默认为 `True`。对于大规模任务，文档建议使用带更大 `max_concurrency` 的异步版本 `aevaluate` {{docs langsmith/evaluate-llm-application}}。

评估器通过参数名接收所需数据，可选参数名包括 `run`、`example`、`inputs`、`outputs`、`reference_outputs` 和 `attachments` {{code src/langsmith/evaluation/evaluator.py}}；汇总评估器则接收涵盖所有行的对应列表。

## 无账号运行 evaluate {#s-evaluation-with-langsmith-evaluate-with-no-account}

当 `upload_results=False` 时，`evaluate` 不会在 LangSmith 创建实验，也不会上传评估结果。捕获套件用三条本地示例列表和自己的记录客户端（开启 `auto_batch_tracing=False`，HTTP 会话只记不发）运行了它。目标函数把两个数相加，并在 `a` 等于 4 时故意算错：

```listing
title: 目标函数与两个本地评估器
source: capture/s_integrations.py
lang: python
---
    def adder(inputs: dict) -> dict:
        return {"sum": inputs["a"] + inputs["b"] + (1 if inputs["a"] == 4 else 0)}

    def exact(outputs: dict, reference_outputs: dict) -> dict:
        return {"key": "exact", "score": outputs["sum"] == reference_outputs["sum"]}

    def accuracy(outputs: list, reference_outputs: list) -> dict:
        hits = sum(o["sum"] == r["sum"] for o, r in zip(outputs, reference_outputs))
        return {"key": "accuracy", "score": hits / len(outputs)}
```

迭代 `evaluate` 的返回值时会逐行产出结果，每行包含示例、目标运行对象以及各个评估器的得分。第二行判为失败，汇总评估器打出了三分之二：

```listing
title: 失败行、汇总得分与客户端请求统计
source: capture/out/42-langsmith.txt
lang: json
note: 节选了三行中的第二行，后附汇总评估器结果与请求计数。
---
  {
    "inputs": {
      "a": 4,
      "b": 4
    },
    "outputs": {
      "sum": 9
    },
    "reference": {
      "sum": 8
    },
    "scores": {
      "exact": false
    }
  },
…
summary evaluators:
{
  "accuracy": 0.6666666666666666
}

HTTP requests the client received:
{}
```

捕获套件的客户端没有收到任何请求。运行期间 `evaluate` 会警告 `upload_results` 处于 beta 阶段，并打印 `Starting evaluation of experiment: %s` 外加一个随机实验名——因为源码把格式字符串和名字作为两个参数直接传给了 `print` {{code src/langsmith/evaluation/_runner.py}}（捕获套件掩码了其中的随机名）。

这里的“零请求”是因为传入了套件自己的客户端。当你不传客户端时，`evaluate` 会使用缓存的默认客户端 {{code src/langsmith/evaluation/_runner.py:1084}}，而它自己就会往外发请求，正如下文实测所示。

## 智能体作为目标函数时依然会发送运行 {#s-evaluation-with-langsmith-an-agent-target-sends-its-runs}

当 `upload_results` 为 false 时，`evaluate` 会把目标函数放在 `tracing_context` 中运行，且将 `enabled` 设为 `"local"` {{code src/langsmith/evaluation/_runner.py:1945}}。[第 7.6 节](#s-langsmith-tracing)已经揭露了 `"local"` 对 LangChain 代码做了什么：回调管理器把它当成开启上传，把每条运行都发了出去。于是哪怕 `upload_results=False`，智能体目标函数依然会往外发送它的运行记录。捕获套件的客户端以非批处理模式为每条运行各发了一次 POST 和一次 PATCH：

```listing
title: upload_results=False 时 create_agent 目标与套件客户端的请求统计
source: capture/out/42-langsmith.txt
lang: json
note: 仅运行单行智能体目标后的请求计数。
---
HTTP requests the client received:
{
  "PATCH /runs/<run-id>": 7,
  "POST /runs": 7
}
```

这一行得分是 `false`：Qwen3 4B 回答的是 `2 + 3 = 5.`，而评估器 `same_answer` 拿它和参考答案 `The sum is 5.` 做精确比对。用精确字符串匹配去卡真实模型往往会误杀正确答案，建议改为提取数字打分或使用 LLM 评判器（judge）。

[图](#fig-7-7)使用套件客户端将这两种目标函数并列对比。

```figure
id: fig-7-7
kind: comparison
title: 两种目标函数在 upload_results=False 下的行为对比
claim: 在 upload_results=False 且使用套件客户端时，普通函数什么也不发送，而 create_agent 目标却发出了全部七条 LangChain 运行。
caption: 按列从顶部的示例向下阅读到客户端实际收到的内容。玫红色方框表示智能体目标外发的请求，套件客户端为每条运行发送一次 POST 与一次 PATCH。数据源自 capture/out/42-langsmith.txt。
```

**我们实测了**使用默认客户端时的相同调用：环境为 x86 服务器虚拟机，使用 Qwen3 4B 智能体搭配本地记录器，不传自定义客户端且不设置 `LANGSMITH_TRACING`。每种条件都在 5 个独立新进程中运行，每次只跑一条示例，智能体产生 7 条 LangChain 运行。同一种条件下的 5 个进程发出了完全一致的请求：

| 目标函数 | 环境变量配置 | 5 个进程各自发出的请求 |
|---|---|---|
| `create_agent` | `LANGSMITH_ENDPOINT` 指向本地记录器 | 1 次 `GET /info`，随后 3 次 `POST /runs/multipart`（携带全部 7 条运行及 5 次更新） |
| 放在 `tracing_context(enabled=False)` 内的 `create_agent` | 同上 | 1 次 `GET /info` |
| 普通函数 | 同上 | 1 次 `GET /info` |
| `create_agent` | 未设置任何 `LANGSMITH_` 或 `LANGCHAIN_` 变量 | 同样的 4 个请求，全部发往 `api.smith.langchain.com` |
| 放在 `tracing_context(enabled=False)` 内的 `create_agent` | 未设置任何变量 | 1 次 `GET /info`，发往 `api.smith.langchain.com` |

这批测试里每一行都得分 `true`。默认客户端没有发任何 PATCH 或 `POST /runs`，更新都是作为 patch 分片装在 multipart POST 里的。在无环境变量的那两组里，我们替换了子进程的 HTTP 层，因此请求并未真正离开本机：

```listing
title: 无任何环境变量时单进程智能体目标发出的请求
source: capture/lab/summary/evaluate-x86.json
lang: json
---
   "requests": [
    [
     "GET https://api.smith.langchain.com/info",
     "POST https://api.smith.langchain.com/runs/multipart",
     "POST https://api.smith.langchain.com/runs/multipart",
     "POST https://api.smith.langchain.com/runs/multipart"
    ],
```

那个 `GET /info` 来自默认客户端的后台批处理线程，它一启动就会去向服务端拉取配置 {{code src/langsmith/_internal/_background_thread.py:553}}——就连跑普通函数时它也会发出去，与目标函数毫无关系。

而且这些发出去的运行还带着两处缺陷：在全部 10 个智能体进程里，`LangGraph` 运行都挂着一个父 ID，但客户端根本没发送过那个父运行；另外，发出运行上的项目名称也与 `evaluate` 打印出来的名字对不上。下一节展示真实服务端会怎么处理这两件事。

## 在真实账号上运行 evaluate {#s-evaluation-with-langsmith-evaluate-on-a-real-account}

**我们实测了** Mac 上对着托管 API（免费版新账号）运行的三组调用。数据集包含 10 道加法题，目标函数为 Qwen3 4B 智能体；评估器包括代码检查 `exact`，以及一个“提示词接 `ChatOllama` 再接解析器”的评判器 judge：

| 调用方式 | 运行结束后账号里留下了什么 | 智能体运行记录 |
|---|---|---|
| `evaluate`，`upload_results=True` | 关联该数据集的实验、10 条指向各自示例的 `Target` 根运行，以及 20 条 feedback 行 | 70 条，挂在各自根运行之下 |
| `evaluate`，`upload_results=False` | 没有实验记录，但多出一个随机命名的新项目 | 70 条，没有根运行 |
| `aevaluate`，`upload_results=True`，`max_concurrency=2` | 关联该数据集的实验、10 条 `AsyncTarget` 根运行，以及 20 条 feedback 行 | 70 条，挂在各自根运行之下 |

三次调用中两项指标得分都是 10/10。feedback 行的键分别为 `exact` 和 `judge`，来源类型均为 `model`；`judge` 对每一行都评为 `CORRECT`，而十道题本来也全都答对了，因此这组运行还无法证明该评判器能否揪出错误答案。

两次上传调用还额外创建了一个没有前缀、直接叫 `evaluators` 的项目，里面装着每次评估器调用产生的根运行（`exact` 20 条、`judge` 20 条）。这个名字由 `evaluate` 硬编码指定，你无法在调用时修改它。

### upload_results=False 依然发出了什么 {#s-evaluation-with-langsmith-what-upload-results-false-still-sends}

设置 `upload_results=False` 后，客户端确实没有发 `POST /sessions`，所以没有创建实验；但它依然读取了数据集，并往外发了 31 次 multipart POST：

```listing
title: 托管 API 上 upload_results=False 时 evaluate 发出的请求
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
   "requests": {
    "GET /datasets 200": 2,
    "GET /examples 200": 1,
    "GET /info 200": 2,
    "GET /sessions 200": 5,
    "POST /runs/multipart 202": 31
   },
```

这些 POST 把 70 条智能体运行全都传了上去，服务端把它们塞进了一个谁也没起过名字的随机项目里。更离谱的是，这一趟调用竟然给同一次实验起了三个完全不同的名字：

```listing
title: upload_results=False 单次 evaluate 调用产生的三个名字
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "false_names": {
   "experiment_name_returned": "healthy-coast-30",
   "printed": "Starting evaluation of experiment: %s aiefs-lc101-eval-false-3afa8db2",
   "project_with_the_runs": "abandoned-drink-3"
  },
```

- **控制台打印的名字：** 直接接在字面量 `%s` 后面，用上了你传入的前缀。
- **返回值中的 `experiment_name`：** 账号里压根找不到叫这个名字的项目。
- **真正存着运行的项目：** 服务端给它起了个毫无前缀的随机名字，因此你按前缀过滤项目时根本搜不到它。

我们已把这几个命名错乱与 %s 打印问题提交至 `langchain-ai/langsmith-python` #106。而那些外发的运行本身来自 `"local"` 模式，即[第 7.6 节](#s-langsmith-tracing)所分析的 #41870 问题。

### 服务端上的孤儿运行 {#s-evaluation-with-langsmith-orphan-runs-on-the-server}

**我们实测了** `upload_results=False` 那次调用传上去的运行最终落在了哪里：在 10 条追踪中有 10 条的 `LangGraph` 运行都带有父 ID——那个父节点正是客户端压根没上传的 `Target` 运行：

```listing
title: evaluate 设为 upload_results=False 时产生的孤儿运行
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "false_orphans": {
   "is_root_count": 0,
   "langgraph_runs_with_unsent_parent": 10,
   "project_runs": 70,
```

按追踪根 ID 查询直接抛出 `LangSmithNotFoundError`，用 `is_root=True` 列举该项目也返回 0 条运行——也就是说，在项目的根运行视图里什么都看不见，这 70 条运行全成了孤儿子运行！更麻烦的是，judge 评估器也把自己的运行带着未发送的父 ID 发进了 `evaluators` 项目（里面为 20 条 judge 根运行挂了 30 条 `RunnableSequence` 运行）。

可见，`upload_results=False` 并不能阻止智能体目标把数据传进你的账号，甚至还会把它们藏进根视图看不见的角落。当绝对不能外发任何运行时，请如下一节所示把目标函数放进 `tracing_context(enabled=False)` 里；如果评估器是调用模型的 LLM judge，也要同样包起来，因为 judge 也会发送自己的运行。

## 让智能体目标完全离线 {#s-evaluation-with-langsmith-keep-an-agent-target-offline}

若想把智能体目标的运行留在进程内，只需在目标函数内部关闭追踪。捕获套件把智能体包进了 `tracing_context(enabled=False)`，套件客户端随即一条请求都没收到，行得分也保持不变：

```listing
title: 在内部关闭追踪的智能体目标
source: capture/s_integrations.py
lang: python
---
    def quiet_target(inputs: dict) -> dict:
        with tracing_context(enabled=False):
            return agent_target(inputs)
```

如果使用默认客户端搭配本地记录器，这样包裹确实拦下了所有智能体运行，但 `GET /info` 依然在 5 个进程中有 5 次发了出去；若未配置环境变量，它仍会连向 `api.smith.langchain.com`。因此当环境要求绝对零外网请求时，光靠上下文包裹还不够——你还必须向 `evaluate` 传入自定义客户端：只要设置 `auto_batch_tracing=False`，客户端就不会启动后台批处理线程，套件客户端在普通函数下也确实一条请求都没收到。

## pytest 插件 {#s-evaluation-with-langsmith-the-pytest-plugin}

`langsmith` 通过 `pytest11` 入口点注册了一个 pytest 插件，因此只要两者同时安装在环境中，pytest 就会自动加载它 {{code pyproject.toml}}。插件新增了 `langsmith` 标记（marker）。被 `@pytest.mark.langsmith` 装饰的测试会经由 `langsmith.testing._internal` 中的 `test` 函数运行（也就是公开 `langsmith.test` 背后的实现），并将输入、输出和反馈作为一次实验记录进 LangSmith {{code src/langsmith/pytest_plugin.py}}。在测试函数内部，可以调用 `langsmith.testing` 下的 `log_inputs`、`log_outputs`、`log_reference_outputs` 与 `log_feedback` 向该条记录补充信息。

只要 `LANGSMITH_TEST_TRACKING` 不是精确等于 `false`，测试记录就是开启状态 {{code src/langsmith/utils.py:143-145}}。设为 `false` 时，装饰器会直接调用你的测试函数，每次 `log_*` 调用只打一条日志就返回 {{code src/langsmith/testing/_internal.py}}。文档的 pytest 页面也给出了同样的离线测试开关 {{docs langsmith/pytest}}。命令行选项 `--langsmith-output` 依赖 `langsmith[pytest]` 可选包里的 `rich`，且在关闭跟踪时拒绝运行 {{code src/langsmith/pytest_plugin.py:311-317}}；而 `LANGSMITH_TEST_CACHE` 的缓存功能需要安装 `langsmith[vcr]`。

我们的测试文件包含五条测试：三条使用 `@pytest.mark.langsmith`，一条使用 `@langsmith.test`，还有一条未标记的测试调用了 `log_outputs`；其中一条标记测试故意失败，另一条运行了搭配 Ollama Qwen3 4B 的 `create_agent`。无需任何命令行标志或 conftest 配置，pytest 头部信息就会自动列出 `langsmith-0.14.17` 插件。

### 开启测试跟踪时还必须同时设置 LANGSMITH_TRACING {#s-evaluation-with-langsmith-tracking-on-needs-langsmith-tracing-too}

**我们实测了**该插件在 Mac 上直连托管 API 的表现（在临时隔离环境中搭配 `pytest` 8.4.2），配置了密钥、测试集名与实验名：

- **开启测试跟踪，但未设置 `LANGSMITH_TRACING`：** 3 次运行中有 3 次全部五条测试失败。每次 `log_*` 调用都抛出 `ValueError`，提示必须在带标记的测试中且同时开启追踪；不仅如此，每次运行依然在账号里建了一个空实验，首次运行还顺手创建了数据集。
- **同样条件下加上 `--langsmith-output`：** 终端表格输出了 3 行（不含 `@langsmith.test` 那条），每行状态为 `failed`、inputs 为 `{}`，平均分显示 `0%`，pytest 以退出码 1 结束。
- **开启测试跟踪且设置 `LANGSMITH_TRACING=true`：** 2 次运行中有 2 次三条正常测试通过，预期失败的那两条失败（即故意失败的测试和未加标记却调用 `log_outputs` 的测试）。

报错信息里明确指出了两个前提，因为每个 `log_*` 内部都会主动检查追踪是否开启 {{code src/langsmith/testing/_internal.py:1166-1168}}：

```listing
title: 开启测试跟踪但未开启追踪时 log_inputs 抛出的异常
source: capture/lab/summary/langsmith-account-mac.json
lang: json
---
  "errors_with_tracing_unset": [
   "ValueError: log_inputs should only be called within a pytest test decorated with @pytest.mark.langsmith, and with tracing enabled (by setting the LANGSMITH_TRACING environment variable to 'true').",
```

开启追踪后，每次运行都创建了一条包含 11 条运行的实验：4 条测试根运行各自关联到一条示例，7 条智能体运行挂在 `test_marked_agent` 下面；feedback 包含 `pass`（三条通过测试为 1，失败测试为 0）和两条 `exact`。

注意插件完全忽略了 `LANGSMITH_PROJECT`（账号里根本没有那个项目），测试全部直接追踪进了实验里。8 个进程跑完后，账号里留下了一个带 3 条示例、描述为 `Test suite` 的数据集 `aiefs-lc101-pytest`，以及 8 个实验（2 个有运行记录，6 个空实验）。我们已将该“必须同时开启追踪”的问题提交为 `langchain-ai/langsmith-python` #107。

### 无账号时的插件表现 {#s-evaluation-with-langsmith-the-plugin-with-no-account}

**我们实测了**插件在 x86 服务器虚拟机上的表现：分别对着本地记录器和无任何环境变量的环境，每种条件 3 个进程：

- **开启跟踪，不设任何 `LANGSMITH_` 变量：** 直接跑 `pytest` 会向 `api.smith.langchain.com` 发送 `GET /info` 与 `GET /datasets`。当我们拒绝连接时，四条带跟踪标记的测试全部报 `LangSmithConnectionError` 失败，未标记测试从 `log_outputs` 抛出 `ValueError`。
- **关闭跟踪：** 设置 `LANGSMITH_TEST_TRACKING=false` 后，四条测试通过、预期失败的那条失败；无论是否设置 `LANGSMITH_ENDPOINT`，没有任何请求发出。`log_*` 会以 INFO 级别记录日志，只有开启对应级别的 `log_cli` 才能看到。
- **关闭跟踪时传入 `--langsmith-output`：** pytest 甚至还没跑任何测试就因 `INTERNALERROR` 以退出码 3 中止。报错文本见[错误速查表](#s-ref-errors)。
- **关闭跟踪，但设置 `LANGSMITH_TRACING=true`：** 智能体测试中的 LangChain 运行在 3 个进程中有 3 次依然通过三次 `POST /runs/multipart` 发往了服务端。关闭测试跟踪只停掉了测试实验记录，追踪本身是另一个独立开关。

```listing
title: 开启跟踪、无环境变量且放行 200 响应时一次 pytest 运行发出的请求
source: capture/lab/summary/pytest-plugin-x86.json
lang: json
note: 三个进程中的第一个。
---
   "requests": [
    [
     "GET https://api.smith.langchain.com/datasets",
     "GET https://api.smith.langchain.com/info",
     "GET https://api.smith.langchain.com/sessions",
     "GET https://api.smith.langchain.com/datasets",
     "GET https://api.smith.langchain.com/sessions",
     "GET https://api.smith.langchain.com/datasets",
     "GET https://api.smith.langchain.com/sessions",
     "GET https://api.smith.langchain.com/datasets",
     "GET https://api.smith.langchain.com/sessions"
    ],
```

所以只要环境中同时装了 `pytest` 和 `langsmith`，每条带 langsmith 标记的测试默认都会向外网发请求。务必在测试环境变量里紧挨着 `LANGSMITH_TRACING` 把该测试跟踪开关一并配好。

## 免费版上的 Prompt Hub {#s-evaluation-with-langsmith-the-prompt-hub-on-the-free-plan}

官方文档仍通过 `langchain_classic` 讲授 Prompt Hub，冲突登记表已将该问题记为 D113。`langsmith` 客户端自身已经提供了 `push_prompt` 和 `pull_prompt` 方法。

**我们实测了**一次从 Mac 向免费版账号推送与拉取私有提示词，分别打上 `v1` 和 `v2` 两个标签：

- **拉取（pull）：** 无论按标签、按哈希前 8 位、按完整哈希还是拉取 latest，每次都准确返回了对应版本。
- **无改动重复推送：** 触发 409 响应并抛出 `LangSmithConflictError`：`Nothing to commit: prompt has not changed since latest commit`。
- **拉取不存在的标签：** 触发 404 响应并抛出 `LangSmithNotFoundError`：`Commit not found`。
- **客户端缓存：** 按完整哈希第二次拉取时未发出任何 HTTP 请求；而按标签每次拉取都会发出 2 次 HTTP 请求。

因此生产代码务必按完整 commit 哈希固定拉取提示词：标签是随时可能移动的指针，客户端每次拉取标签都会去询问服务器。

## 尚未覆盖的开放项 {#s-evaluation-with-langsmith-still-open}

以下场景需要超出本版范围的额外测试，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)清单：

- 按名称向 `evaluate` 传入数据集的特定版本与拆分（splits）。
- 向 `evaluate` 传入一对实验 ID 时执行的双实验对比评估。
- 面向生产环境追踪数据的在线评估器（online evaluators）以及标注队列（annotation queues）。

```takeaways
- 使用 evaluate(..., upload_results=False) 配合本地示例列表，无需账号即可运行本地评估。
- 编写接收 outputs 与 reference_outputs 并返回 key 和 score 的评估器函数。
- 用 tracing_context(enabled=False) 包裹智能体目标，防止其运行数据上传到你的账号。
- 运行过 evaluate 后，记得去 evaluators 项目以及那些不带你前缀的项目中检查是否有残留运行。
- 开启 pytest 测试跟踪时务必同时设置 LANGSMITH_TRACING=true，否则带标记测试中的 log_* 调用会全部报错。
- 在离线测试中设置 LANGSMITH_TEST_TRACKING=false，同时也要用 tracing_context(enabled=False) 包住目标与评判器。
- 生产环境中按完整 commit 哈希拉取提示词，确保版本不会意外漂移。
```

Sources: capture/s_integrations.py, capture/out/42-langsmith.txt; capture/lab/summary/langsmith-account-mac.json, capture/lab/T21-langsmith-account-mac/06-e2-true.json, capture/lab/T21-langsmith-account-mac/06-e2-false.json, capture/lab/T21-langsmith-account-mac/06-e2-false-stdout.txt, capture/lab/T21-langsmith-account-mac/06-e2-async.json, capture/lab/T21-langsmith-account-mac/06b-e2-false-where.json, capture/lab/T21-langsmith-account-mac/04-e3-pytest-runs.jsonl, capture/lab/T21-langsmith-account-mac/04-e3-inspect.json, T21 的 stdout 日志文件, capture/lab/T21-langsmith-account-mac/05-e4-hub.json, capture/lab/T21-langsmith-account-mac/05b-e4-hub-fullhash.json, capture/lab/T21-langsmith-account-mac/_scripts/t21_e2_eval.py, capture/lab/T21-langsmith-account-mac/_scripts/t21_e3_pytest.py, capture/lab/T21-langsmith-account-mac/_scripts/t21_e4_hub.py, capture/lab/T21-langsmith-account-mac/_scripts/t21_tests/test_ls_plugin.py; capture/lab/summary/evaluate-x86.json, capture/lab/T18-evaluate-leak-x86/01-evaluate-requests.jsonl, capture/lab/T18-evaluate-leak-x86/02-evaluate-noflush.jsonl, capture/lab/T18-evaluate-leak-x86/t18_real.py, capture/lab/T18-evaluate-leak-mac/04-info-origin.txt; capture/lab/summary/pytest-plugin-x86.json, capture/lab/T19-pytest-plugin-x86/01-pytest-runs.jsonl, capture/lab/T19-pytest-plugin-x86/t19_tests/test_ls_plugin.py, T19 的 stdout 日志文件; src/langsmith/evaluation/_runner.py、src/langsmith/evaluation/evaluator.py、src/langsmith/_internal/_background_thread.py、src/langsmith/pytest_plugin.py、src/langsmith/testing/_internal.py、src/langsmith/testing/__init__.py、src/langsmith/utils.py、src/langsmith/client.py 与 pyproject.toml（langsmith v0.14.17）; libs/core/langchain_core/callbacks/manager.py（langchain==1.5.0）; docs.langchain.com（docs 提交 04d4d4a：langsmith/evaluate-llm-application、langsmith/pytest、langsmith/usage-and-billing、langsmith/evaluation-concepts）; issues langchain-ai/langsmith-python#106、#107 与 langchain-ai/langchain#41870。
