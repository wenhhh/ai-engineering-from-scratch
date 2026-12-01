# 基准测试方法

> 基准测试在五款本地模型与两款 Claude 模型上执行了带状态检查器的 99 项任务，每项任务运行一次，并给出 Wilson 区间以及应当剔除的数据行清单。

## 基准测试套件 {#s-ref-the-bench-method-the-kit}

基准测试套件是位于 [基准测试目录](manuals/langchain-101/capture/lab/bench) 的一组 Python 文件。它只驱动真实模型，没有任何假模型、桩服务器或脚本预设回复参与任何一行结果。

| 文件 | 作用 |
|---|---|
| `kit/gen_tasks.py` | 基于固定数据生成 100 项任务：12 件商品目录、包含 48 位客户与 240 笔订单的 SQLite 商店，以及 26 篇虚构文档 |
| `kit/oracle.py` | 为每项任务执行正确的工具调用并验证全部通过，同时验证不调用工具的智能体在每项任务上均失败 |
| `kit/env.py` | 各个任务族的工具集，均带有包装器以记录其参数、返回结果与耗时 |
| `kit/harnesses.py` | 四种运行框架：裸循环、`create_agent`、手写 `StateGraph` 与 `create_deep_agent`，外加第五种用于 `FilesystemBackend` 的框架 |
| `kit/checks.py` | 检查器函数与失败类别判定 |
| `kit/models.py` | 模型参数配置、调用计数器与费用账本 |
| `kit/run.py`, `kit/structured.py`, `kit/toolscale.py` | 三个运行器：任务测试集、结构化输出与工具数量扩展测试 |
| `summarize.py` | 读取原始数据行并写出 `summary-mac.json`，基准测试各节中的所有数字与图表均来源于此 |

**检查器（Checker）：** 根据工具实际产生的变更来判定任务是否通过的函数。它检查执行过的查询及其参数、数据库哈希、任务目录中的文件以及笔记存储；只有针对需要给出答案的问题且模型未调用 `submit_answer` 时，它才会读取最终文本。

**失败类别（Failure category）：** 任务失败时按以下顺序命中的首个原因。抛出异常计为 `loop_step_limit`、`parse_error` 或 `harness_error`；以纯文本写出工具调用计为 `malformed_output`；调用未知工具或漏掉必需查询计为 `wrong_tool`；必需查询失败计为 `wrong_args`；模型拒绝作答计为 `gave_up`；其余情况均计为 `wrong_final_state`。

## 任务构成与抽样 {#s-ref-the-bench-method-tasks-and-sampling}

测试集原本包含五个任务族各 20 项任务，共 100 项。所有统计表均剔除了 `sql19`，因此实际为 99 项。该任务要求找出商品数最多的品类，而有两个品类各占 5 件商品，预期答案却只写明了其中之一。

**分层子集（Stratified subset）：** 在每个任务族中选取编号 01、04、07、10、13 与 16 构成的 30 项任务。未运行全套任务的模型只运行这一子集。`sql19` 不在其中。

| 运行器 | 模型 | 每格任务数 |
|---|---|---|
| 任务测试集：裸循环与深度智能体 | Qwen3 4B, Qwen3 8B, Claude Haiku 5.5 | 99 |
| 任务测试集：裸循环与深度智能体 | Claude Sonnet 5.5, gpt-oss 20B, Qwen3 14B, Qwen3 30B-A3B | 30 |
| 任务测试集：`create_agent` 与 `StateGraph` | Qwen3 4B, Qwen3 8B | 30 |
| 任务测试集：`FilesystemBackend` | Qwen3 4B, Qwen3 8B, Claude Haiku 5.5 | 20 项文件任务 |
| 结构化输出 | Qwen3 4B, Qwen3 8B, Claude Haiku 5.5 | 39 项（Qwen3 4B 上的 `ProviderStrategy` 另有 10 项） |
| 工具数量扩展 | Qwen3 4B 与 Claude Haiku 5.5 测 4 个规模，Qwen3 8B 测 2 个规模 | 10 项链式任务 |

## 运行参数设置 {#s-ref-the-bench-method-settings}

本地模型在 Mac 上通过 Ollama 0.31.1 运行，设置为 temperature 0、seed 42、上下文长度 16,384 token。输出上限为 1,024 token（gpt-oss 20B 与 Qwen3 30B-A3B 为 4,096）。思考模式关闭，仅 gpt-oss 20B 设为 `low` 且 Qwen3 30B-A3B 开启。Qwen3 4B 使用的是 `Q4_K_M` 量化的 `4b-instruct-2507` 版本。

Claude 在 Mac 上通过 `langchain-anthropic` 1.7.10 访问 Anthropic API 运行。由于 API 拒绝了这些模型的 temperature 参数，套件未发送该参数，Claude 使用其默认采样。输出上限为 1,024 token。每种运行框架每轮用户对话的模型调用上限均为 10 次，搭配工具选择器时为 20 次。

各包版本为 `langchain` 1.5.0、`langchain-core` 1.8.0、`langgraph` 1.2.22、`deepagents` 0.7.38 与 `langchain-ollama` 1.1.0。

## Ollama 上贪心运行只需一次 {#s-ref-the-bench-method-one-greedy-run-is-enough-on-ollama}

**我们实测了** Mac 上使用 Qwen3 4B 在两种运行框架下各跑三遍 30 项任务子集的表现。三次运行在每项任务上都给出了完全相同的结果、相同的 token 数以及相同的工具调用。在 temperature 0 且固定种子的情况下，Ollama 会完全重复自己，因此再跑第二遍贪心运行不会增加任何信息。

**我们实测了**裸循环在 temperature 0.7、seed 分别为 1、2、3 时在同样 30 项任务上的表现。三次分别通过了 24、23 和 23 项，有 5 项任务的结果在不同种子间发生变化。[图 R.1](#fig-r-11) 展示了每一次运行。

```figure
id: fig-r-11
kind: chart
title: 三次贪心运行完全一致，而三次采样运行存在差异
claim: 在 temperature 0 下 Qwen3 4B 的三次运行在全部 30 项任务上结果完全一致，而在 temperature 0.7 下有 5 项任务随种子变化。
caption: 每列对应子集中的一项任务，每行对应一次运行。实心方块表示通过，玫瑰红方块表示失败。琥珀色标记代表不同种子间结果发生变化的任务。来自 capture/lab/bench/summary-mac.json。
```

因此，贪心结果只是模型的一次单点采样。由于任务集固定且每项只跑一次，每个单元格的区间表示的是在这套测试题上通过率的 Wilson 置信区间。它不衡量多次重复运行之间的波动，且结论仅适用于这套测试题。更换随机种子或温度会改变个别任务的成败，但不改变整体通过率：贪心 23 项对比采样 23 至 24 项。

## 置信区间 {#s-ref-the-bench-method-intervals}

基准测试章节中的每个通过率都附带 95% Wilson 置信区间，其宽度取决于任务总数：

| 任务数 | 50% 通过 | 80% 通过 | 100% 通过 |
|---|---|---|---|
| 10 | 0.24 至 0.76 | 0.49 至 0.94 | 0.72 至 1.00 |
| 30 | 0.33 至 0.67 | 0.63 至 0.90 | 0.89 至 1.00 |
| 39 | 0.34 至 0.64 | 0.64 至 0.89 | 0.91 至 1.00 |
| 99 | 0.40 至 0.59 | 0.71 至 0.87 | 0.96 至 1.00 |

在同一批任务上的两个单元格属于配对样本，因此基准测试同时统计了两者结论一致的任务数。这个配对计数比并排比较两个区间要敏锐得多。

## 耗时统计 {#s-ref-the-bench-method-time}

套件从开始回调到结束回调计算每次模型调用的耗时，并在工具包装器内计算每次工具调用的耗时。框架耗时为挂钟时间减去上述两者。同时由套件自身的调用计数器计费，对所有运行框架完全一致。

测试期间 Mac 与其他工作共享。请将所有时间视为上限参考，且只在同一张表内部横向对比耗时。

## 费用核算 {#s-ref-the-bench-method-cost}

套件为每次 Claude 调用写一行账本记录，依据 API 返回的用量以及 2026-11-14 的牌价计算；一旦账本达到预算上限便在下次调用前中止。整轮基准评测共消耗 2,589 次调用、$0.93。下文提到的后续补充运行分开单独记账。

账本记录每次调用的缓存写入 token 为 0，并将这些 token 按基础输入单价计费。如果 API 实际按 1.25 倍收取缓存写入费用，则我们的美元统计偏低：裸循环组误差上限为 12.7%，深度智能体组约为 6%（Haiku 为 4.6%、Sonnet 为 6.4%、合起来为 6.1%）。但这意味着深度智能体相对裸循环的费用倍数只会更低，绝不会更高。

## 第二轮基准与多智能体运行 {#s-ref-the-bench-method-the-second-bench-and-the-multi-agent-runs}

后续两批运行复用了第一轮基准的测试套件和任务数据，仅替换了运行框架：

| 目录 | 运行内容 | 相关文件 |
|---|---|---|
| `bench2/` | 运行框架配置 A 与 B、有/无提示词显式要求时的 `eval` 工具，以及搭配 Qwen3 14B 评分器的 `RubricMiddleware` | `kit2/run2.py` 负责运行，`kit2/summarize2.py` 写出 `summary-bench2.json`，`kit2/docs_table.py` 将文档表格读入 `docs-eval-table.json` |
| `multiagent/` | Haiku 与 Qwen3 14B 上的五种模式，以及 Haiku 上 Claude Agent SDK 对比深度智能体 | `kit/run_patterns.py` 与 `kit/run_sdk.py` 负责运行，`kit/summarize_patterns.py` 写出 `capture/lab/summary/multiagent-mac.json` |

`bench2/` 的本地模型行运行在我们单独启动的第二个 Ollama 0.31.1 服务上，拥有独立的模型缓存。该服务首次启动时开启了量化 KV 缓存与 flash attention，那次启动产出了 8 条对照行（Qwen3 4B 与 8B 各 4 条）。随后我们按第一轮基准的默认参数重启了服务，并将那 8 条保留在 `bench2/runs/excluded/` 中。重启之后，三项对照任务产出了与第一轮基准完全相同的工具调用与提示 token。

本地模型的配置与 eval 行全部来自重启之后。汇总文件则从第一轮基准读取裸循环与默认深度智能体的行。Qwen3 14B 与 gpt-oss 20B 的深度智能体格合并了相同参数下的 12 次旧运行与 27 次新运行。

[图 R.2](#fig-r-11b) 展示了第二轮基准每个单元格的通过率及其置信区间。

```figure
id: fig-r-11b
kind: chart
title: 第二轮基准每个单元格的通过率与置信区间
claim: 99 项任务的单元格区间宽度为 18 至 19 个百分点，而 30 项任务的单元格区间宽度可达 34 个百分点。
caption: 每行对应一个单元格。圆点代表通过率，须线代表 95% Wilson 置信区间。玫瑰红数字标出不足 30 项任务的单元格。来自 capture/lab/bench2/summary-bench2.json。
```

`bench2/` 中的 Haiku 共执行 370 次调用、花费 $0.0695，记录在 `bench2/runs/cost-ledger.jsonl`。Haiku 的多智能体运行共 1,518 条账本记录、花费 $0.150，记录在 `multiagent/runs/cost-ledger.jsonl`。

我们还启动过 Qwen3 4B 上 `deepagents` 自身的评估，但在跑了 14 项测试（9 项通过、5 项失败）且未生成报告后中止，因此本手册未采用其中任何数据。

Qwen3 8B 的引导（nudged）运行在启动时失败，gpt-oss 20B 的多智能体运行未能启动任何任务。这两批运行中的 Qwen3 14B 单元格同样与其他任务共享 Mac，其耗时仅为上限参考，且每格每项任务只运行一次。

## 不应采用的原始数据行 {#s-ref-the-bench-method-rows-not-to-use}

| 数据行 | 剔除原因 |
|---|---|
| 所有运行器中的 `sql19` | 预期答案是两个并列品类之一 |
| `runs/excluded/anthropic-smoke-attempt1-400.jsonl` | 首次 Claude 冒烟测试，因传入 temperature 收到 400 报错 |
| `runs/excluded/main-30b-a3b-think-off-leaks.jsonl` | 关闭思考的 Qwen3 30B-A3B 仍把推理过程写进回复并撞上输出长度上限 |
| `runs/excluded/main-files-before-sandbox-fix.jsonl` | 修复套件解析任务目录路径前跑出的文件任务记录 |
| `bench2/runs/excluded/kvq8-profiles.jsonl`, `bench2/runs/excluded/kvq8-rubric.jsonl` | 第二个服务首次启动跑出的对照行，无法复现第一轮基准结果 |
| `bench2/runs/smoke.jsonl`, `bench2/runs/verify.jsonl` | 汇总脚本不读取的冒烟与校验运行 |
| `runs/excluded/structured-dev.jsonl`, `runs/excluded/toolscale-dev.jsonl` | 调试运行器本身的开发测试行 |
| Claude 的结构化输出行 | 数据本身有效，但该运行器未开启提示词缓存，因此金额按全额牌价计算 |
| 以“严格通过”衡量模型质量 | 它统计 `submit_answer` 的使用情况，而小模型经常直接用纯文本写出答案 |

主文件保留了其余全部行。`summarize.py` 在读取数据行时会自动剔除 `sql19`，而 `summarize.py --check` 会重新生成汇总并核对一致。

Sources: capture/lab/bench/summary-mac.json, capture/lab/bench2/summary-bench2.json, capture/lab/bench2/kit2, capture/lab/bench2/runs, capture/lab/bench2/logs, capture/lab/summary/multiagent-mac.json, capture/lab/multiagent, capture/lab/bench/summarize.py, capture/lab/bench/summary-with-sql19.md, capture/lab/bench/runs/main.jsonl, capture/lab/bench/runs/sampling.jsonl, capture/lab/bench/runs/structured.jsonl, capture/lab/bench/runs/toolscale.jsonl, capture/lab/bench/runs/models.jsonl, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/bench/runs/excluded, capture/lab/bench/data/tasks.jsonl, capture/lab/bench/data/subset30.txt, capture/lab/bench/data/anthropic-prices.json, capture/lab/bench/data/shop.db, capture/lab/bench/kit。（本节来源）
