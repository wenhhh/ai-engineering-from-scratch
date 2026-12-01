# --grammar-backend 与结构化输出

> SGLang 将 JSON Schema 或正则表达式编译成每个 decode 步使用的 token 位掩码，并把语法编译过程剥离在主调度批次循环之外。

你的智能体让模型输出一次工具调用并用 `json.loads` 解析。大多数回复都能顺利解析，但总有少数几条少个右花括号、多了一句行尾注释，或者冒出 Schema 不允许的字段，迫使智能体发起重试。每次重试都要白白重跑整轮生成与网络往返，最终你那长长的尾延迟里全是被重试拖出来的。

学完本节后，你能用 JSON Schema、正则表达式或 EBNF 语法约束模型输出，说清掩码带来的开销、看懂语法编译队列，并明确生成之后仍需校验哪些内容。

## 最直觉的做法，以及它为何行不通 {#s-structured-outputs-with-xgrammar-the-obvious-fix-and-why-it-fails}

最直觉的做法是等生成完再校验，失败就重试。这确实能兜底，但既慢又会在你最在意的场景失效——在温度为 0 时，用同一条提示词重试只会得到一模一样的残缺回复。

**受限解码（Constrained decoding）：** 在采样器挑选下一个 token 之前，先屏蔽掉所有会破坏语法的非法 token。这样模型输出必然满足后端强制执行的每条语法规则，格式合法性从此成为服务器内置保障。

## SGLang 的实现流程 {#s-structured-outputs-with-xgrammar-what-sglang-does}

请求在采样参数中携带一项语法约束：`json_schema`、`regex`、`ebnf` 或 `structural_tag`（OpenAI 聊天接口会自动把 `response_format` 映射到对应字段）。`--grammar-backend` 指定编译引擎，v0.5.22 默认为 `xgrammar`，另有 `outlines`、`llguidance` 和 `none` 可选。

```figure
id: fig-4-8
kind: flow
title: 单条受限请求从到达至采样的完整流转
claim: Schema 在线程池中完成一次编译并缓存，期间请求在语法队列等候；进入生成后，每一步 decode 都会对 logits 施加位掩码。
caption: 从左向右阅读。缓存键由约束类型和约束文本组成，命中缓存时直接跳过线程池。逻辑取自 v0.5.22 的 GrammarManager 与 ModelRunner._preprocess_logits。
```

1. **查缓存（Look up）。** 语法管理器用约束类型和文本拼出缓存键，例如 `("json", schema)`；若命中缓存，编译好的语法对象立刻返回。
2. **异步编译（Compile）。** 若未命中，编译任务会被抛进后台线程池并返回 future；该请求随之进入“语法队列”，而非普通的等待队列。
3. **准入（Admit）。** 每轮调度循环都会轮询这些 future。在张量并行或数据并行下，只有所有 rank 上的语法都编译就绪，请求才会被准入；任意一个 rank 编译失败整条请求即失败。非法语法本身也会被缓存为失败结果，使下一条带着相同报错 Schema 的请求立刻失败返回。
4. **掩码（Mask）。** 在每一步 decode 中，语法对象填充一张词表位掩码（bitmask），模型执行器在采样前将其叠加到 logits 上。开启重叠调度器时，下一步的掩码会在 GPU 运行当前步的同时提前算好。
5. **推进（Advance）。** 采样选定 token 后，语法状态机接收该 token 推进状态；若开启了投机采样，被拒绝的草稿 token 会对应回滚状态。

在 Apple Silicon 上，MLX 运行时只有在加上 `--mlx-enable-sampling` 时才会应用语法掩码；不加该参数时每一步都会直接取最高 logit，正如[第 4.6 节](#s-deterministic-inference-and-logprobs)引用的帮助文本所写。

**语法队列（Grammar queue）：** 存放所有正在等待语法编译完成的请求的队列。`/metrics` 将其队列长度导出为 `sglang:num_grammar_queue_reqs`。

## 前跳加速在 v0.5.22 中未启用 {#s-structured-outputs-with-xgrammar-jump-forward-is-not-active-at-v0-5-22}

SGLang 原论文描述过“前跳解码（jump-forward decoding）”：当语法只允许唯一一种确定性续写时（例如固定模板文本 `{"name": "`），服务器无需运行模型前向就能直接把这些 token 写进输出。v0.5.22 的语法类里依然保留着前跳相关方法，但我们在整个运行时代码中检索后发现，语法类之外没有任何地方调用它们——调度器并未使用该机制，因此即便在完全固定的字段文本里，也按每 token 一次前向来预期。这一点是我们查源码确认的，未做计时对比测试。

## 实测时看什么指标 {#s-structured-outputs-with-xgrammar-what-to-measure}

拿你自己的 Schema 测三件事：第一，同一新 Schema 的第一条请求与第二条请求之间的 TTFT 差值，这直接反映编译耗时；第二，在真实并发度下对比开启与关闭约束时的 token 间延迟，因为每一步在 CPU 上生成掩码都要花时间；第三，高负载下观察语法队列长度。

Varad More {{field Varad More 2026-04}} 的一份一线报告在单张 A10G 上横评了 16 个 2B 到 9B 模型的结构化生成，其中 14 个模型上 vLLM 更快。不过该报告没有区分首次编译耗时与逐 token 掩码开销，因此请把它当作“自己动手实测”的动因，而不是最终定论。

## 我们在 GB10 上的实测 {#s-structured-outputs-with-xgrammar-what-we-measured-on-a-gb10}

我们在单张 NVIDIA GB10 上用 `Qwen/Qwen3-30B-A3B-Instruct-2507` 搭配默认的 `xgrammar` 后端跑了一个轻量探针：单并发依次发送五次请求，提示词均为“Describe one GPU for a model server as a JSON object.”。Schema 定义了四个必填字段、取值 1 至 1024 的整数 `memory_gb`、表示厂商的 `enum`，且禁止额外字段：

| 请求序号 | 约束条件 | 耗时 | 生成 token 数 | 是否符合 Schema |
|---|---|---|---|---|
| 1 | 无约束 | 3,943.9 ms | 128 | 无 Schema |
| 2 | 首个新 Schema | 1,636.6 ms | 41 | 符合 |
| 3 | 同一 Schema | 1,309.2 ms | 41 | 符合 |
| 4 | 同一 Schema | 1,310.9 ms | 41 | 符合 |
| 5 | 第二个新 Schema | 1,291.1 ms | 41 | 符合 |

**我们实测**只有单次运行，因此只看作趋势参考：每一条受限回复都输出了合法 JSON 且严格包含那四个字段；无约束回复则一路跑满了 128 token 上限，还自己编造了 `gpu_id`、`power_consumption` 等字段。

第一条受限请求比后续重复请求多花了约 330 ms，而第五条换上第二个全新 Schema 时却完全没有这笔额外耗时。我们的解读是：这 330 ms 属于服务启动后首次启用语法后端的冷启动初始化，而单个简单 Schema 本身的编译耗时短到淹没在 41 个 token 的 decode 波动里。

另外，Schema 只管得住格式形状，管不住事实对错：受限回复写出的是一张 40 GB 的“NVIDIA A100”，无约束回复却给了它“80 GB GDDR6”。语法后端校验的是句法结构，业务语义依然要靠你自己的校验器把关。

## 我们的建议 {#s-structured-outputs-with-xgrammar-our-position}

只要输出要交给程序解析，就一律加上结构化约束。每步掩码确实多花一点点时间，但一次重试付出的代价可是整条请求从头再来。我们没有单独测出每步掩码的微秒级耗时。

不要盲信语法后端能百分百执行 JSON Schema 的每一个关键字。把你的下游强依赖的关键字（例如 `minLength`、`pattern`、`minimum` 和 `enum`）全部挑出来，专门构造试图突破边界的测试用例去验证；对于核心字段，在服务端下游保留一层轻量校验逻辑。

每次服务上线部署后，先主动发一条受限请求做预热，避免把语法后端那笔首次初始化延迟算到第一个真实用户头上。在 GB10 上首条请求多花了约 330 ms，而第二个简单 Schema 就不再有额外等待。

## 真实事故 {#s-structured-outputs-with-xgrammar-incidents}

**某条 Schema 约束规则被静默忽略且无任何报错。** Issue #37707（2026-09-03）：使用 xgrammar 时，如果同一个字符串字段同时配置了 `minLength` 和 `pattern`，模型竟然能输出比该最小长度更短的值；同一份报告还指出 outlines 忽略了 `pattern` 和数值上下界。本手册核查时该 issue 仍未关闭。

**投机采样下语法开销随输出长度线性膨胀。** Issue #38863（2026-09-10）：在开启投机采样时，主机端构造位掩码的 CPU 耗时随着输出变长不断升高。根因是回滚方法在每次调用时都会复制一份调试列表。该 issue 目前作为性能问题报告保持开启。

```takeaways
- 凡是由下游程序解析的回复，统一使用 json_schema 或 response_format 约束输出。
- 专门构造边界用例，实测你依赖的每一个 JSON Schema 关键字是否真能拦住违规输出。
- 部署后主动发送一条受限请求完成预热，避免首名用户承担语法后端冷启动开销。
- 在高负载下新增大量新 Schema 时，重点监控 sglang:num_grammar_queue_reqs。
```

Sources: capture/out/serve-help.txt, capture/gpu/out-gb10/structured.txt, capture/gpu/structured_probe.py, python/sglang/srt/constrained/grammar_manager.py (process_req_with_grammar, get_ready_grammar_requests), constrained/base_grammar_backend.py, constrained/xgrammar_backend.py, model_executor/model_runner.py (_preprocess_logits), sampling/sampling_params.py, arg_groups/serving_hook.py (handle_grammar_backend), arg_groups/choices.py (GRAMMAR_BACKEND_CHOICES), 与 observability/metrics_collector.py（v0.5.22）; SGLang 论文 (arXiv 2312.07104); issues #37707 与 #38863; Varad More 一线报告 (2026-04-22)。
