# 需要 LangChain 吗？同一任务集上的四种执行框架对比

> 三种执行框架在 60 项本地任务上给出了完全一致的运行结果，Claude 通过了全部运行的任务，只有在小型本地模型上使用 Deep Agents 时出现了丢分。

你围绕模型提供商 SDK 写了一个大约 40 行的工具循环，而且运行良好。一位同事想把它迁到 `create_agent`，另一位则想换用 Deep Agents。两人都声称智能体会变得更强。但谁也拿不出数字，因为没人把同一批任务放到各个方案里跑过一遍。

我们跑了一遍。读完本节后，你将能够说出执行框架（Harness）会改变智能体运行中的哪些部分、又不会改变哪些部分。你还可以根据实测通过率、耗时、Token 用量与费用，在纯循环、`create_agent`、手写 `StateGraph` 与 Deep Agents 之间做出选择。

## 核心结论 {#s-do-you-need-langchain-the-position}

- **决定输出质量的不是执行框架，而是模型本身。** 纯循环、`create_agent` 与手写 `StateGraph` 在所有共同运行的任务和两款模型上，给出了完全相同的最终结果。
- **前沿模型几乎不受执行框架差异的影响。** Claude Haiku 5.5 无论用纯循环还是 Deep Agent，均通过了 99 项任务中的 99 项。
- **小型本地模型会受影响，而 Deep Agents 正是让它丢分的框架。** Qwen3 4B 在纯循环下通过了 99 项中的 70 项，换成 Deep Agent 后只通过了 55 项。
- **相比模型耗时，框架本身的时间几乎只是噪声。** 在所有模型与框架组合中，框架耗时中位数仅为每项任务 5 到 91 毫秒；第一张图仅展示 Qwen3 4B 和 Haiku，其中位数在 6 到 67 毫秒之间，在所有测试单元中占比均低于任务总耗时的 1.7%。
- **选择执行框架，是为了它围绕模型提供的附加能力。** 持久化、流式输出、人工审批和规划工具才是选择理由，回答质量并不是。

## 测试集：99 项任务与读取状态的检查器 {#s-do-you-need-langchain-the-suite-99-tasks-and-checkers-that-read-state}

**任务集（Task suite）：** 基准套件中的 99 项任务，分为五个任务族，其中四个各有 20 项，另一个有 19 项。每项任务会给智能体提供一组工具以及一轮或多轮用户输入。运行结束后，由检查器读取工具实际改变后的状态。

| 任务族 | 任务数 | 智能体获得的工具 | 检查器验证的内容 |
|---|---|---|---|
| chain | 20 | 商品查询、汇率查询、承运商费率、单位换算、计算器、`submit_answer` | 是否用正确的商品发起了查询，以及提交的最终数值 |
| sql | 19 | 列出数据表、查看表结构、只读 `SELECT`、计算器、`submit_answer` | 是否调用了查询工具、数据库哈希未发生改变，以及最终答案 |
| retrieval | 20 | 对 26 份本地文档的关键词检索、读取单篇文档、`submit_answer` | 是否打开了对应的支撑文档，以及最终答案 |
| files | 20 | 在任务目录中执行列表、读取、写入、重命名与删除 | 运行后目录中每个文件的逐字节状态 |
| multiturn | 20 | 支持 set、get、delete 和 list 的笔记存储、计算器、汇率查询 | 最后一轮结束后存储中的每个键值对，以及被要求回答时的答案 |

这些任务基于固定数据生成：一份 12 种商品的目录、一个包含 240 笔订单的 SQLite 商店库以及一组虚构文档。验证脚本确认，按正确顺序调用工具即可通过每项任务，而不调用任何工具的智能体在每项任务上都会失败。

我们在本手册的所有表格中剔除了一项任务 `sql19`。它询问哪一类商品的数量最多，而数据中恰好有两个类别各有 5 种商品。检查器只接受其中一个答案，导致原本正确的回答也可能被判失败。

如果检查器只检查最终回复文本，就会把做错事的运行误判为通过。在任务 `multi13` 中，用户在三轮对话里依次给出三个数字，要求把三者之和乘以 3 存入笔记。Qwen3 8B 声称自己已经保存好了结果：

```listing
title: 声称已保存结果的运行记录及其后的存储状态
source: capture/lab/bench/runs/main.jsonl
lang: json
note: Qwen3 8B 搭配纯循环的一条记录，仅保留结果、工具调用序列、最终文本与存储状态。正确预期值应为 150。
---
{"run_id": "724bfc7f", "tag": "main", "ts": "2026-11-14T22:54:10", "task_id": "multi13", "family": "multiturn", "harness": "plain", "model": "qwen3:8b", …"passed": false, …"checks": {"kv_state": false}, "category": "wrong_final_state", …"tool_seq": ["kv_set"], "final_text": "The result has been saved under the key 'result' in your notes.", …"final_state": {"result": "129"}}
```

17、25 和 8 的和是 50，乘以 3 应当是 150，但模型存入的却是 129。它关于“执行了保存动作”的回复是真的，但保存的数值是错的，只有检查存储状态才能发现这一点。

**通过（Pass）：** 任务结束时所有检查条件均成立。当 `submit_answer` 收到正确数值时计为答对；如果最终文本中包含了正确数值且模型没有把工具调用直接当成纯文本输出，也计为答对。

**严格通过（Strict pass）：** 不仅结果正确，答案还必须通过 `submit_answer` 提交。Qwen3 4B 使用纯循环时，99 项通过了 70 项，但严格通过只有 20 项。它经常直接在回复里写出正确数字却不调用提交工具。而 Claude Haiku 5.5 每次都会规范调用该工具。

## 四种框架，同一份提示词 {#s-do-you-need-langchain-four-harnesses-one-prompt}

每种框架都拿到了完全相同的系统提示词、相同的工具集，以及每轮用户输入最多 10 次模型调用的上限。

- **纯循环（Plain loop）：** 我们基于 `bind_tools` 手写的循环。它调用模型、逐个执行工具调用、追加 `ToolMessage`，并在模型不再请求工具时停止。在套件中只有 27 行代码。
- **`create_agent`：** 来自 `langchain` 1.5.0 的智能体，配合 `InMemorySaver`。
- **手写 `StateGraph`：** 由来自 `langgraph` 1.2.22 的模型节点、`ToolNode` 与 `tools_condition` 组成，配合 `InMemorySaver`。这正是 `create_agent` 内部构建的同款图的手写版本。
- **Deep agent：** 来自 `deepagents` 0.7.38 的 `create_deep_agent`，使用默认后端与同一组任务工具。它额外增加了文件工具、`task` 工具以及自身的一套中间件栈，详见[第 7.4 节](#s-deep-agents-0-7)。

本地模型均在 Ollama 上以 temperature=0、seed=42 运行。Claude 对这些模型不接受 temperature 参数，因此套件未传该参数且每项任务运行一次。在 Claude 上，纯循环将系统提示词标记为可命中提示词缓存（Prompt Cache），Deep Agent 则自带一层缓存中间件。

## 测试结果 {#s-do-you-need-langchain-results}

**我们实测了** Mac 上的每一行数据。本地模型直接运行在该 Mac 的 Ollama 上，Claude 也从同一台 Mac 通过 Anthropic API 调用。Qwen3 4B、Qwen3 8B 与 Claude Haiku 5.5 跑完了全部 99 项任务；其余模型跑了按任务族分层抽样的 30 项任务子集（每个任务族 6 项）。每个单元格为每项任务运行 1 次的结果，置信区间采用 95% Wilson 区间。

```figure
id: fig-1-2
kind: chart
title: 不同模型与执行框架下每项任务的通过情况
claim: 纯循环、create_agent 与 StateGraph 逐项任务完全一致，Claude 在两种框架下全数通过，只有本地模型上的 Deep Agent 出现丢分。
caption: 每一列代表一项按任务族分组的任务，每一行对应一种模型与执行框架组合。实心方块表示通过（颜色对应框架层级），玫瑰红方块表示失败。仅运行 30 项任务子集的行其余列留空。数据来自 capture/lab/bench/summary-mac.json。
```

| 模型 | 任务数 | 纯循环 | `create_agent` | `StateGraph` | Deep agent |
|---|---|---|---|---|---|
| Claude Haiku 5.5 | 99 | 99, 0.96 至 1.00 | 未运行 | 未运行 | 99, 0.96 至 1.00 |
| Qwen3 8B | 99 | 74, 0.65 至 0.82 | 未运行 | 未运行 | 58, 0.49 至 0.68 |
| Qwen3 4B | 99 | 70, 0.61 至 0.79 | 未运行 | 未运行 | 55, 0.46 至 0.65 |
| Claude Sonnet 5.5 | 30 | 30, 0.89 至 1.00 | 未运行 | 未运行 | 30, 0.89 至 1.00 |
| gpt-oss 20B | 30 | 28, 0.79 至 0.98 | 未运行 | 未运行 | 24, 0.63 至 0.91 |
| Qwen3 14B | 30 | 26, 0.70 至 0.95 | 未运行 | 未运行 | 24, 0.63 至 0.91 |
| Qwen3 4B | 30 | 23, 0.59 至 0.88 | 23 | 23 | 13, 0.27 至 0.61 |
| Qwen3 8B | 30 | 18, 0.42 至 0.75 | 18 | 18 | 16, 0.36 至 0.70 |
| Qwen3 30B-A3B（开启思考） | 30 | 15, 0.33 至 0.67 | 未运行 | 未运行 | 15, 0.33 至 0.67 |

### 三种框架，完全相同的请求 {#s-do-you-need-langchain-three-harnesses-one-set-of-requests}

在 Qwen3 4B 和 Qwen3 8B 上，纯循环、`create_agent` 与 `StateGraph` 在各自 30 项任务上的最终通过情况完全一致。不仅如此，它们产出的最终文本、工具调用序列以及 Token 计数也全部相同。捕获套件保存了其中 42 对任务每次调用的提示词 Token 数，全部 198 次调用无一例外完全吻合。

在贪心解码下，完全一致的输出意味着模型收到了完全相同的请求。也就是说，`create_agent` 与 LangGraph 并未注入任何隐藏提示词、多余工具或消息重排。[第 8.3 节](#s-cost-the-framework-against-a-plain-sdk-loop)通过代理抓包同样测出了完全相同的提示词 Token 数。

### Deep Agents：在 Claude 上打平，在小型模型上变差 {#s-do-you-need-langchain-deep-agents-equal-on-claude-worse-on-small-models}

在 Claude Haiku 5.5 上，纯循环与 Deep Agent 在 99 项任务上表现完全一致；在 Claude Sonnet 5.5 上，两者在 30 项任务上也完全一致。由于双方均全数通过，该测试集无法在前沿模型上拉开差距。

但在 Qwen3 4B 上，两者仅在 99 项中的 42 项上一致：纯循环独自通过了 36 项，而 Deep Agent 独自通过了 21 项。在 Qwen3 8B 上两者一致率为 73 项，各自独自通过分别为 21 项和 5 项。所有差距几乎都集中在以下两个任务族：

| 任务族 | Qwen3 4B 纯循环 | Qwen3 4B Deep Agent | Qwen3 8B 纯循环 | Qwen3 8B Deep Agent |
|---|---|---|---|---|
| files | 16 of 20 | 2 of 20 | 17 of 20 | 5 of 20 |
| retrieval | 15 of 20 | 7 of 20 | 13 of 20 | 6 of 20 |
| 其余 59 项任务 | 39 | 46 | 44 | 47 |

文件类任务丢分的原因在于 Deep Agents 的默认后端：它的内置文件工具写入的是智能体内存状态而非真实磁盘，详见[第 7.4 节](#s-deep-agents-0-7)对这些运行的逐一拆解。在检索任务中，4B 的 Deep Agent 在 20 题里有 6 题未调用任何工具便声称自己无法访问数据，而纯循环从未出现这种情况。而在其余 59 项任务上，Deep Agent 反而表现略好：在 Qwen3 4B 上以 46 比 39 领先，在 Qwen3 8B 上以 47 比 44 领先。

### 另外三种设置与 Claude Agent SDK {#s-do-you-need-langchain-three-more-settings-and-the-claude-agent-sdk}

我们在首轮基准测试后又补充了几组变体实验，详见[第 7.4 节](#s-deep-agents-0-7)。通过配置框架配置文件隐藏内置文件工具后，Qwen3 4B 上的 Deep Agent 得分仍停留在 55/99，而 Qwen3 8B 上的 Deep Agent 则从 58 提升至 63（纯循环仍为 70 与 74）。

`langchain-quickjs` 的求值工具在四款模型上均未带来提升。[第 4.6 节](#s-the-built-in-middleware)实测了评分器（Grader）中间件的效果。

**我们实测了** Claude Agent SDK 0.2.182（内置 Claude Code CLI 2.1.325）与 Deep Agent 在同一 30 项任务子集上的对比。两者均在 Mac 上使用 Claude Haiku 5.5 与相同的五个任务工具，每项任务运行一次。SDK 通过进程内 MCP 服务器接入这些工具。[Figure](#fig-1-2c) 展示了两者的对比数据。

```figure
id: fig-1-2c
kind: chart
title: 同一 30 项任务上的 Claude Agent SDK 与 Deep Agents 对比
claim: 两款框架在 Haiku 上均通过了 30 项中的 30 项，其中 SDK 单任务读取 9.3k 输入 Token，而 Deep Agent 为 23.7k。
caption: 顶部各行依次给出 30 项任务的通过数、中位模型调用次数、中位输入 Token 数与总费用。下方每个圆点代表一项任务，数值取自各框架自身的统计报告。数据来自 capture/lab/summary/multiagent-mac.json。
```

两款框架在 30 项任务上取得了完全相同的结果，因此测试集同样无法从质量上分出高下。按各自上报的费用计算，跑完这 30 项任务时 Deep Agent 花费了 $0.0168，而 SDK 花费了 $0.0139。

### 真正决定分数的是模型 {#s-do-you-need-langchain-the-model-sets-the-score}

在 30 项任务子集上使用纯循环时，五款本地模型的通过数分布在 15 到 28 项之间，而两款 Claude 模型均通过 30 项。但在同一款模型上，三种普通框架之间的分差为 0。请先把精力花在选好模型上，再考虑更换执行框架。

仅凭参数规模并不能决定本地模型的排名。Qwen3 4B Instruct 在子集上通过了 23 项，高于 Qwen3 8B 的 18 项；但在全量 99 项任务上两者分别通过 70 和 74 项，置信区间高度重叠。Qwen3 30B-A3B 在开启思考模式后，其纯循环 15 次失败中有 10 次是因为把工具调用以纯文本形式写了出来。

## 耗时与 Token 开销 {#s-do-you-need-langchain-time-and-tokens}

**框架时间（Framework time）：** 单项任务的总挂钟时间减去模型调用耗时与工具函数耗时，涵盖智能体循环、图调度、检查点器与中间件的开销。

**我们实测了** Mac 上每项任务的框架时间。[Figure](#fig-1-2b) 展示了每项任务的分布情况。

```figure
id: fig-1-2b
kind: chart
title: 模型之外的时间开销与 Deep Agent 的提示词 Token 倍数
claim: 框架本身每项任务中位耗时仅 6 至 67 毫秒（相比数秒的模型耗时），而 Deep Agent 发送的 Token 数为纯循环的 3.6 至 4.3 倍。
caption: 左图每个点代表一项任务（采用对数坐标），黑线为中位数。右图每个点代表一项任务中 Deep Agent 与纯循环提示词 Token 数的比值，黑线为总量之比。数据来自 capture/lab/bench/summary-mac.json。
```

在 Qwen3 4B 的 30 项任务子集上，纯循环的框架耗时中位数为 6.2 毫秒，`create_agent` 为 22.5 毫秒，`StateGraph` 为 18.5 毫秒，Deep Agent 为 55.2 毫秒；而纯循环下模型自身每项任务耗时 9.7 秒。在 Claude Haiku 5.5 的 99 项任务上，纯循环中位数为 8.4 毫秒，Deep Agent 为 66.5 毫秒，而模型耗时为 5.0 秒。

在所有本地模型测试单元中，框架耗时占总挂钟时间的比例均低于 0.5%。在 Claude 上，因为托管模型响应更快，纯循环占 0.24%，Deep Agent 占 1.43%。在 Claude Sonnet 5.5 上，Deep Agent 的框架耗时中位数为 90.8 毫秒。按 Haiku 的 498 次模型调用计算，Deep Agent 平均每次调用仅比纯循环多花约 14 毫秒。

然而 Deep Agent 在每款模型上都发送了明显更多的 Token。在两者共同运行的任务上，它发送的提示词 Token 数是纯循环的 3.6 至 4.3 倍，原因在于它在每次调用时都会附带自身内置工具的 Schema。在 Qwen3 4B、8B、gpt-oss 与 Claude 上，它的中位调用次数与纯循环一致（本地 4 次，Claude 5 次）；在 Qwen3 14B 上纯循环为 5 次、Deep Agent 为 4 次；在 30B 模型上纯循环为 3.5 次、Deep Agent 为 4 次。

在本地模型上，多出的这些 Token 会直接转化为等待时间。在 Qwen3 4B 上，Deep Agent 单任务中位耗时为 22.6 秒，而纯循环仅为 9.1 秒。

## 费用对比 {#s-do-you-need-langchain-cost}

**我们实测了**每次 Claude 调用的费用，数据直接取自 API 返回的用量统计，按 2026-11-14 的官方定价计算。Claude Haiku 5.5 为每百万输入 Token $0.10、每百万输出 Token $0.50；Claude Sonnet 5.5 为 $2 与 $10。

| 模型与框架 | 任务数 | 实际账单 | 单任务费用 | 无缓存目录价 |
|---|---|---|---|---|
| Claude Haiku 5.5, plain loop | 99 | $0.045 | $0.00045 | $0.085 |
| Claude Haiku 5.5, deep agent | 99 | $0.052 | $0.00053 | $0.264 |
| Claude Sonnet 5.5, plain loop | 30 | $0.263 | $0.0088 | $0.507 |
| Claude Sonnet 5.5, deep agent | 30 | $0.327 | $0.0109 | $1.591 |

提示词缓存抵消了绝大部分 Token 差距。启用缓存后，Deep Agent 的费用在 Haiku 上仅为纯循环的 1.16 倍，在 Sonnet 上为 1.24 倍；若没有缓存按目录价计算，则分别是 3.10 倍与 3.14 倍。[第 7.4 节](#s-deep-agents-0-7)列出了每项任务的明细。

整套主基准测试共花费 $0.93（2,589 次 API 调用）。[第 9.6 节](#s-evals-that-check-state)的状态评估又进行了 64 次 Claude 调用，花费 $0.011；第二轮基准测试增加了 370 次调用，花费 $0.069；[第 6.7 节](#s-subgraphs-and-multi-agent-patterns)的多智能体运行增加了 1,518 次调用，花费 $0.150。

### 官方文档评估表中的模型表现 {#s-do-you-need-langchain-what-the-docs-table-says-about-models}

Deep Agents 的模型文档页展示了一份包含 13 款模型的评估分数表 {{docs oss/python/deepagents/models}}。我们于 2026-11-15 查阅了该页面并保留了原始数值，但并未亲自复测这些模型。下表节选了七列中的三列。

| 模型 | 综合得分 | 工具使用 | 文件操作 | 合并的 CI 运行次数 |
|---|---|---|---|---|
| `google_genai:gemini-3.6-flash` | 0.82 | 0.90 | 1.00 | 2 |
| `openai:gpt-5.4` | 0.18 | 0.18 | 1.00 | 3 |
| `openai:gpt-5.5` | 0.80 | 0.84 | 0.92 | 2 |
| `anthropic:claude-opus-4-6` | 0.26 | 0.26 | 0.92 | 3 |
| `anthropic:claude-opus-4-7` | 0.80 | 0.82 | 1.00 | 1 |
| `baseten:moonshotai/Kimi-K2.6` | 0.79 | 0.84 | 0.92 | 1 |
| `baseten:zai-org/GLM-5` | 0.77 | 0.89 | 1.00 | 2 |
| `fireworks:accounts/fireworks/models/glm-5p1` | 0.81 | 0.87 | 1.00 | 1 |
| `fireworks:accounts/fireworks/models/minimax-m2p7` | 0.79 | 0.85 | 1.00 | 1 |
| `ollama:minimax-m2.7:cloud` | 0.73 | 0.82 | 0.92 | 2 |
| `openrouter:deepseek/deepseek-v4-flash` | 0.81 | 0.90 | 1.00 | 1 |
| `openrouter:minimax/minimax-m2.7` | 0.80 | 0.89 | 0.92 | 1 |
| `openrouter:z-ai/glm-5.1` | 0.89 | 0.89 | 0.92 | 5 |

表中没有任何一款 20B 参数及以下的本地模型，因此该页面无法告诉你小型模型会如何表现。此外，有七行将来自两到五次不同 CI 运行的单元格混拼在了一起。

还有七行缺失记忆（Memory）一项的分数。其中有两行显得很反常：`openai:gpt-5.4` 与 `anthropic:claude-opus-4-6`。它们的综合得分（0.18 与 0.26）恰好等于各自的工具使用得分，而它们在文件操作、检索与摘要列上的分数高达 0.92 至 1.00。

冲突登记表将该问题记录为冲突 D137。因此请仅把该表视为大型托管模型在单一测试集上的参考排序，其余场景务必用你自己的任务实测。

## 选型指南 {#s-do-you-need-langchain-which-one-to-use}

| 你的场景 | 推荐方案 | 实测依据 |
|---|---|---|
| 单次模型调用，无工具、无状态 | 模型提供商 SDK | 任何执行框架都无法带来额外收益 |
| 单进程工具循环，无需暂停、恢复或跨重启保留历史 | 纯循环 | 在 60 项任务上结果、Token 与文本与 `create_agent` 完全一致，且每任务仅需 6 毫秒 |
| 需要检查点器、流式输出模式、人工审批或中间件 | `create_agent` | 发出的请求与纯循环一致，每任务仅多花 12 至 16 毫秒，占总耗时 0.20% 至 0.25% |
| 需要条件分支、并行节点或子图 | 手写 `StateGraph` | 在循环形态下发出的请求与 `create_agent` 一致，每任务耗时 18.5 毫秒 |
| 配备提示词缓存的前沿模型，且需要文件工具与子智能体 | Deep Agents | Haiku 99/99、Sonnet 30/30，费用仅为纯循环的 1.16 至 1.24 倍 |
| 运行在 Ollama 上的本地模型 | 纯循环或 `create_agent`，切勿直接用默认 Deep Agent | 在 Qwen3 4B 和 8B 上通过数减少 15 至 16 项（满分 99），在 14B 和 20B 上减少 2 至 4 项（满分 30） |
| 前沿模型，且希望无框架直接使用 Claude 工具循环 | Claude Agent SDK | Haiku 30/30，中位输入 Token 为 9.3k，对比 Deep Agent 的 23.7k |
| 想要更高的任务通过率 | 更换更强的模型 | 不同模型间通过率跨度为 15 到 30（满分 30），而三种普通框架间差异为 0 |

第 2 部分将展示 `create_agent` 用这十几毫秒换来了什么：超步循环、检查点机制与流式输出。[第 9 部分](#p-9)则会把 `create_agent` 放入一个具备人工审批、Postgres 检查点器与追踪 Span 的服务中，并在三款真实模型上运行。

## 这套测试集无法告诉你的事 {#s-do-you-need-langchain-what-this-suite-cannot-tell-you}

两款 Claude 模型均触及了满分天花板。一个双方都能全对的测试集无法区分它们的强弱，也看不出执行框架在前沿模型上可能存在的几个百分点的微弱差异。更难的测试集能测出来，但为了控制 API 开销，我们没有运行。

Claude 的每项任务均只运行了一次（采用 API 默认采样参数）。本地模型也各运行一次，[基准测试方法说明](#s-ref-the-bench-method)解释了为何在贪心解码下运行一次已经足够。该测试集测的是 1 到 12 次模型调用的短任务（中位数为 4 次），无法反映长达数百轮对话的长线程表现（详见[第 5.5 节](#s-context-engineering-and-summarization)），也无法反映高负载下的服务端行为（详见[第 9.7 节](#s-workers-the-advisory-lock-and-cost)）。

```takeaways
- 选择执行框架是为了持久化、流式输出、人工审批或文件能力，而不是为了提升回答质量。
- 评估智能体应检查工具留下的最终状态，切勿只看最后一段回复文本。
- 更换执行框架前，先用自己的真实任务在两款模型上跑一遍。
- 小型本地模型尽量避开默认的 Deep Agent。
- 评估 Deep Agents 的 Token 成本前，务必先开启提示词缓存。
```

Sources: 基准测试数据与脚本 capture/lab/bench/summary-mac.json, capture/lab/bench/summarize.py, capture/lab/bench2/docs-eval-table.json, capture/lab/bench2/summary-bench2.json, capture/lab/summary/multiagent-mac.json, capture/lab/multiagent/runs/n9-sdk-haiku.jsonl, capture/lab/multiagent/runs/n9-deep-haiku.jsonl, capture/lab/bench/runs/main.jsonl, capture/lab/bench/runs/models.jsonl, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/bench/data/tasks.jsonl, capture/lab/bench/data/subset30.txt, capture/lab/bench/data/anthropic-prices.json, capture/lab/bench/kit/harnesses.py, capture/lab/bench/kit/checks.py, capture/lab/bench/kit/env.py, capture/lab/bench/kit/gen_tasks.py, capture/lab/bench/kit/oracle.py, capture/lab/bench/kit/run.py, capture/lab/bench/kit/models.py；源码位置 libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）；libs/langgraph/langgraph/prebuilt（langgraph 1.2.22）；libs/deepagents/deepagents/graph.py（deepagents==0.7.38）；Anthropic 官方定价页面（2026-11-14 查阅）；docs.langchain.com（文档提交 04d4d4a：oss/python/deepagents/models）。
