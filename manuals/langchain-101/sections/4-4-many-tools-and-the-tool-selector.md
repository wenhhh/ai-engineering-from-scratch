# 大量工具与工具选择器

> Claude Haiku 5.5 在 100 个工具下依然通过了 10 项中的 10 项；而 LLMToolSelectorMiddleware 让它的调用次数与费用翻倍，且在各种工具数量下把 Qwen3 4B 的通过率砍到了仅 1/10。

你的智能体已经膨胀到 60 个工具，每个内部 API 对应一个。有人听说工具列表太长会干扰模型，于是加上 `LLMToolSelectorMiddleware`，想在每次调用前只挑选最相关的几个工具。这个主意听起来很稳妥：列表更短、Token 更少、误调用更少。但我们实测之后发现，在两个模型提供商上它都并不稳妥。

读完本节后，你将能够预测随着工具数量增加，通过率、Token、耗时和费用会如何变化。你还可以从源码解释为什么选择器在 `langchain` 1.5.0 下会失效，并决定如何处理长工具列表。

## 核心结论 {#s-many-tools-and-the-tool-selector-the-position}

- **对于前沿模型，直接绑定全部工具。** Claude Haiku 5.5 在 5、20、50 和 100 个工具下均取得了 10/10 的通过率，在全部 40 次运行中仅误调用过 1 次干扰工具。
- **开启提示词缓存，因为工具列表本身才是主要成本。** 在 100 个工具下，单次运行中位发送 44,645 个提示词 Token，开启缓存后账单降至目录价的 36%。
- **在 `langchain` 1.5.0 中不要使用 `LLMToolSelectorMiddleware`。** 它的选择请求在消息中根本没有包含工具描述。在 Claude 上它让调用次数、耗时和费用全都翻倍且毫无收益；在 Qwen3 4B 上它把各档工具数的通过率全部压低到 1/10。
- **在小型本地模型上，尽量精简工具列表。** Qwen3 8B 在工具数从 5 增至 50 时通过率从 5/10 跌到 0/10；Qwen3 4B 在 100 个工具下虽维持 5/10，但单次运行中位耗时高达 53 秒。

## 实验设计 {#s-many-tools-and-the-tool-selector-the-experiment}

**干扰工具（Distractor tool）：** 任务不需要、但拥有以假乱真名称与描述的工具（例如 `get_item_price_history`、`search_catalog` 或 `get_delivery_estimate`）。基准套件中共有 95 个此类工具，其中甚至包含一个在描述里明确写着“请勿使用”的已弃用汇率转换器。

基准测试将 10 项 chain 任务（`chain01` 至 `chain19` 的奇数编号）送入 `create_agent`。每项任务都需要调用 `get_item_info` 及另外 2 到 4 个查询工具。除 `submit_answer` 外，智能体会拿到这 5 个真查询工具以及足够数量的干扰工具，使工具总数分别达到 5、20、50 或 100。针对每项任务与规模，工具顺序均按固定随机种子打乱。

每种工具规模均运行了三种配置：

- **无选择器（No selector）：** 每次调用绑定全部工具。
- **选择器（Selector）：** 启用 `LLMToolSelectorMiddleware`，使用智能体自身模型、`max_tools=6`、`always_include=["submit_answer"]` 及默认提示词。
- **带清单的选择器（Selector with a list）：** 同上配置，但传入我们自定义的 `system_prompt`，在其中列出每个工具的名称与描述。仅在 Qwen3 模型上运行。

**我们实测了** Mac 上的全部运行：Qwen3 4B 跑了全部四个规模，Qwen3 8B 跑了 5 和 50 个工具（均在 Ollama 上以 temperature=0 运行）；Claude Haiku 5.5 通过 API 跑了全部四个规模。每个单元格对应 10 项任务各运行 1 次。

此处的通过率采用检查器的宽松通过口径；要求必须通过 `submit_answer` 提交的严格通过率在 Qwen3 各格中仅为 0 至 2（满分 10）。[Figure](#fig-4-4) 展示了每一次运行的明细。

```figure
id: fig-4-4
kind: chart
title: 四种工具数量下启用与停用选择器时十项 chain 任务的表现
claim: 不使用选择器时 Claude 在 40 次运行中全部通过，而启用默认选择器后 Qwen3 在任何一组最多只通过 2/10。
caption: 每个方块代表一项任务的一次运行。蓝色与梅红色表示通过；实心玫瑰红表示误调干扰工具或未查商品信息，浅玫瑰红表示其他失败，黑色表示运行抛错。每组右侧数字为 10 项中的通过数。数据来自 capture/lab/bench/summary-mac.json。
```

| 模型与配置 | 5 个工具 | 20 个工具 | 50 个工具 | 100 个工具 |
|---|---|---|---|---|
| Claude Haiku 5.5，无选择器 | 10 | 10 | 10 | 10 |
| Claude Haiku 5.5，选择器 | 10 | 10 | 10 | 9 |
| Qwen3 4B，无选择器 | 5 | 6 | 5 | 5 |
| Qwen3 4B，选择器 | 1 | 1 | 1 | 1 |
| Qwen3 4B，带清单选择器 | 3 | 2 | 4 | 2 |
| Qwen3 8B，无选择器 | 5 | 未运行 | 0 | 未运行 |
| Qwen3 8B，选择器 | 2 | 未运行 | 2 | 未运行 |
| Qwen3 8B，带清单选择器 | 3 | 未运行 | 3 | 未运行 |

每格仅 10 次运行时，95% Wilson 区间会很宽：5/10 对应 0.24 至 0.76，1/10 对应 0.02 至 0.40。因此请把四个规模合并起来看。汇总四个规模后，Qwen3 4B 不用选择器时通过了 21/40（区间 0.37 至 0.67），启用选择器后跌至 4/40（区间 0.04 至 0.23）。

只有一个单元格呈现相反方向：Qwen3 8B 在 50 个工具时不用选择器是 0/10，启用后是 2/10。不用选择器时，模型在这 10 次运行中共发起了 31 次干扰工具调用。

甚至在只有 5 个工具（根本没有多余工具可删）时，选择器依然拖了后腿：8B 启用选择器后在 10 次里有 7 次从未调用 `get_item_info`，而不用选择器时每次都调用了——显然是选择器把它自己给筛掉了。

## 选择器究竟向模型发送了什么 {#s-many-tools-and-the-tool-selector-what-the-selector-sends}

`LLMToolSelectorMiddleware` 在 `wrap_model_call` 中运行，位于智能体每次模型调用之前。它构造一个只包含两条消息的请求：一条附带 `max_tools` 说明的系统提示词，以及最后一条用户消息 {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:402-405}}。随后它要求结构化输出，在输出 Schema 中把每个工具名列为字面量值，并把工具描述放在字段描述里 {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:63-94}}。

也就是说，消息正文里根本没有任何工具列表。该模块里明明有一个用于把工具名和描述渲染成文本的函数，但在 1.5.0 版本中没有任何代码调用它 {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:109-118}}。只有当模型提供商把 Schema 的字段描述展示给模型时，模型才能看到工具描述。

两家提供商在这里的处理方式截然不同：`ChatAnthropic` 默认会把 Schema 转成工具定义 {{code libs/partners/anthropic/langchain_anthropic/chat_models.py:2880-2890}}，因此 Claude 还能在工具定义里读到描述；而 `ChatOllama` 则把 Schema 作为请求的 `format` 参数发送 {{code libs/partners/ollama/langchain_ollama/chat_models.py}}，导致 Qwen3 几乎只能对着一堆工具名盲选：

- 在 20 个工具下，Qwen3 4B 在 10 次运行中有 8 次从未选中 `get_item_info`，反而挑了 `search_catalog`、`get_item_price_history` 等干扰工具。
- 当我们把工具清单放进自定义系统提示词后，它在 20 个工具的 10 次运行中实现了 0 次误调干扰工具，但最终仍只通过了 2 项（5 项算错，3 项把工具调用写成了纯文本）。

此外，选择器只能看到最后一条用户消息，完全看不到任何工具返回结果，因此它无法根据第一轮查询的结果动态补选后续才需要的工具。

## 一次选错直接终止整轮运行 {#s-many-tools-and-the-tool-selector-a-selection-that-ends-the-run}

只要选择器返回了不存在的工具名，中间件就会直接抛出 `ValueError` {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:311-328}}。此时 `on_parsing_failure` 参数根本不会介入，因为它只处理“回复不是名称列表”的情况，而包含未知名称的列表本身依然是一个合法列表 {{code libs/langchain_v1/langchain/agents/middleware/tool_selection.py:346-372}}。

在 100 个工具的测试中，Claude Haiku 5.5 甚至已经通过 `submit_answer` 提交了正确答案，结果下一步的选择器挑了一个不存在的工具名：

```listing
title: 已找到正确答案却在选择器中抛错的运行记录
source: capture/lab/bench/runs/toolscale.jsonl
lang: json
note: 单行记录，保留检查项、错误信息、答案与工具调用序列。
---
{"run_id": "e08495cc", "tag": "toolscale", "ts": "2026-11-15T12:04:50", "task_id": "chain17", …"n_tools": 101, "passed": false, …"checks": {"get_item_info(trail lantern)": true, "get_item_info(camp stove)": true, "answer_submitted": true, "answer_correct": true}, "category": "harness_error", "detail": "ValueError: Model selected invalid tools: ['get_item_weight']", "answer": "camp stove", …"tool_seq": ["get_item_info", "get_item_info", "get_exchange_rate", "submit_answer"], …}
```

该异常直接中止了运行，调用方拿到的不是完成的任务，而是一次报错。Qwen3 4B 在 50 和 100 个工具下也以同样方式崩溃了两次，当时它选出的工具名是一个空字符串。

## Token、耗时与费用 {#s-many-tools-and-the-tool-selector-tokens-time-and-dollars}

**我们实测了**每次运行的提示词 Token 总量（已计入选择器本身的调用）。[Figure](#fig-4-4b) 展示了全部运行数据。

```figure
id: fig-4-4b
kind: chart
title: 不同工具数量下每次运行的提示词 Token 总量
claim: 不使用选择器时 Claude 从 5 到 100 个工具提示词 Token 增长了 6 倍；启用选择器虽降低了 Token 数，却让调用次数翻倍并在开启缓存时使费用翻倍。
caption: 每个圆点代表一次运行（采用对数坐标），折线连接各组中位数。蓝色为无选择器，梅红色为启用选择器。附表给出了 10 次 Claude 运行的实际账单费用以及 Qwen3 4B 运行的中位耗时。数据来自 capture/lab/bench/summary-mac.json。
```

在 Claude Haiku 5.5 不启用选择器时，单次运行中位提示词 Token 从 5 个工具时的 7,380 涨到 100 个工具时的 44,645，因为每个工具的 Schema 都会在每次调用中重复发送。启用选择器后，100 个工具的中位数降到了 33,277（但在 5 个工具时反而更高），而每次运行的模型调用次数从 4.5 至 5 次翻倍到 9 至 10 次。

这导致选择器让单次运行耗时翻倍（中位数从 5.0 至 5.9 秒涨到 10.2 至 12.6 秒），账单也翻倍：100 个工具下跑完 10 项任务，不用选择器只花 $0.016，启用选择器却花了 $0.033。

提示词缓存解释了为什么账单不降反升。不用选择器时，100 个工具下的 10 次运行仅按目录价的 36% 计费；启用选择器后，计费比例飙升至 87%。因为选择器在每次请求中都会改变绑定的工具列表，而工具定义恰好位于缓存前缀的最前方，导致后续调用全部无法命中缓存。按无缓存目录价计算，选择器在 100 个工具时本可省下 15%，而在 5 和 20 个工具下反而更贵。

在 Qwen3 4B 上选择器确实缩短了时间：不用选择器时 100 个工具的中位耗时为 53 秒（5 个工具时为 8 秒），Ollama 在那次运行中读取了 29,000 个提示词 Token；启用选择器后耗时降至 6 至 18 秒，但代价是 10 次里有 9 次直接失败。

## 面对长工具列表该怎么办 {#s-many-tools-and-the-tool-selector-what-to-do-with-a-long-tool-list}

| 场景 | 建议做法 | 实测依据 |
|---|---|---|
| Claude Haiku 5.5，最多 100 个工具 | 直接全部绑定，并开启提示词缓存 | 40/40 通过，100 个工具下 10 次运行仅花费 $0.016 |
| 小型本地模型 | 工具列表尽量精简，只保留任务所需工具 | Qwen3 8B 在 5 个工具时 5/10，在 50 个工具时跌至 0/10 |
| 仍想使用 `LLMToolSelectorMiddleware` | 传入列出所有工具名称与描述的 `system_prompt`，并在外层捕获 `ValueError` | 带清单时 2 至 4/10，对比不带清单的 1/10 |
| 运行前已明确任务类型 | 在业务代码里预先筛选并只绑定相关工具 | 本手册未实测该方案，但它不产生任何额外模型调用 |

```takeaways
- 对前沿模型直接绑定全部工具，并针对工具 Schema 开启提示词缓存。
- 在 langchain 1.5.0 下不要在生产环境启用 LLMToolSelectorMiddleware。
- 若仍要使用选择器，务必在其系统提示词里附上完整工具名称与描述清单。
- 使用选择器时必须在外层捕获 ValueError，因为模型选出未知工具名会直接终止运行。
- 在本地模型上增加工具前先实测单次耗时，因为读取超长提示词会主导运行时间。
```

Sources: 基准测试数据与脚本 capture/lab/bench/summary-mac.json, capture/lab/bench/summarize.py, capture/lab/bench/runs/toolscale.jsonl, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/bench/kit/toolscale.py, capture/lab/bench/kit/run.py, capture/lab/bench/kit/harnesses.py；源码位置 libs/langchain_v1/langchain/agents/middleware/tool_selection.py（langchain==1.5.0）；libs/partners/ollama/langchain_ollama/chat_models.py（langchain-ollama 1.1.0）；libs/partners/anthropic/langchain_anthropic/chat_models.py（langchain-anthropic 1.7.10）。
