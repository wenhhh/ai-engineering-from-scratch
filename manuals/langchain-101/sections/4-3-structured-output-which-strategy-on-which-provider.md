# 结构化输出：不同模型提供商该用哪种策略

> 在 Qwen3 4B 上，ToolStrategy 在 39 项任务中全部未返回对象，ProviderStrategy 在 10 项中全部抛出异常，而额外增加一次提取调用则在每款模型上都追平了最高分。

你的智能体需要查询价格、完成换算，然后把一个数字交回给你的业务代码。你照着文档把 Pydantic 类传给了 `response_format`。在 Claude 上，数字顺利拿到了；但在通过 Ollama 运行的本地模型上，同一个智能体在跑完所有查询后要么返回 `structured_response=None`，要么在还没调工具前就直接报错。

读完本节后，你将能够依据实测成功率给不同模型提供商选用合适的结构化输出方案。你还可以从源码层面解释 Ollama 上两种策略各自失败的原因，并加上那一次在两个提供商上都能稳定工作的额外调用。

## 核心结论 {#s-structured-output-which-strategy-on-which-provider-the-position}

- **在 Ollama 上，如果智能体带有工具，不要给它传 `response_format`。** 先让智能体跑完并给出最终文本回复，再对该回复单独调用一次 `with_structured_output`。
- **在 Claude 上，直接使用 `ProviderStrategy` 或 `ToolStrategy`。** 两者分别在 39 项任务中答对了 39 项与 38 项。
- **绝对不要用正则或模式去抠自由文本。** Claude Haiku 5.5 的最终回复里有 37/39 包含了正确数值，但只取回复最后一个数字时只对了 15 项。

[第 4.2 节](#s-structured-output-autostrategy-providerstrategy-toolstrategy)解释了各策略的工作机制以及 `AutoStrategy` 的选择逻辑，本节则在带有真实查询工具的任务上实测它们的表现。

## 实验设计 {#s-structured-output-which-strategy-on-which-provider-the-experiment}

基准套件将[任务集](#s-do-you-need-langchain)中的 20 项 chain 任务与 19 项 SQL 任务送入 `create_agent`。每项任务在得出答案前都需要进行 2 到 6 次工具查询。结构化输出 Schema 只包含一个字段：

```listing
title: 所有结构化输出运行共用的 Schema
source: capture/lab/bench/kit/structured.py
lang: python
---
class FinalAnswer(BaseModel):
    answer: str = Field(description="Only the final answer value: a number or a name, with no units and no explanation.")
```

智能体配备了对应任务族的查询工具，但没有配置 `submit_answer`。系统提示词要求它在最后给出最终答案值。同一批任务分别跑了四种方式：

- **自由文本（Free text）：** 不设 `response_format`。套件从最终回复中截取最后一个数字（或对名称题取整段回复）。
- **`ToolStrategy`：** `response_format=ToolStrategy(FinalAnswer)`。
- **`ProviderStrategy`：** `response_format=ProviderStrategy(FinalAnswer)`。
- **提取调用（Extraction call）：** 智能体不设 `response_format`。运行结束后，用同一款模型再调用一次 `with_structured_output(FinalAnswer)`，读取原始问题与智能体的最终回复。

只有当查询工具用正确参数执行过、且提取出的结构化值与标准答案一致时，才算通过。

**我们实测了** Mac 上的每一行数据：Qwen3 4B 与 Qwen3 8B 在 Ollama 上以 temperature=0 运行，Claude Haiku 5.5 通过 API 调用。除 Qwen3 4B 上的 `ProviderStrategy` 运行 10 项外，其余每格均为 39 项任务各跑 1 次；Qwen3 8B 未运行 `ProviderStrategy`。[Figure](#fig-4-3) 展示了每项任务的明细。

```figure
id: fig-4-3
kind: chart
title: 按输出方式与模型划分的每项任务结构化输出答案情况
claim: 在 Qwen3 4B 上两种策略都未给出对象，提取调用完整保留了回复中的所有正确答案，而在 Claude 上除自由文本外全部表现优异。
caption: 每一列代表一项任务，每一行对应一种模型与方式组合。蓝色表示值正确，浅玫瑰红表示值错误，空白方格表示未返回结构化对象，实心玫瑰红表示抛出异常。数据来自 capture/lab/bench/summary-mac.json。
```

| 模型 | 自由文本 | `ToolStrategy` | `ProviderStrategy` | 提取调用 |
|---|---|---|---|---|
| Qwen3 4B | 25/39, 0.48 至 0.77 | 0/39, 0.00 至 0.09 | 0/10, 0.00 至 0.28 | 30/39, 0.62 至 0.87 |
| Qwen3 8B | 18/39, 0.32 至 0.61 | 14/39, 0.23 至 0.52 | 未运行 | 26/39, 0.51 至 0.79 |
| Claude Haiku 5.5 | 15/39, 0.25 至 0.54 | 38/39, 0.87 至 1.00 | 39/39, 0.91 至 1.00 | 39/39, 0.91 至 1.00 |

表中区间均为 95% Wilson 置信区间。

## 为什么 ToolStrategy 在 Ollama 上什么也不返回 {#s-structured-output-which-strategy-on-which-provider-why-toolstrategy-returns-nothing-on-ollama}

`ToolStrategy` 会绑定一个以 Schema 命名的工具并传入 `tool_choice="any"`，以迫使模型必须调用某个工具。但 `ChatOllama.bind_tools` 接收该参数后直接把它丢弃了，因为 Ollama 并不支持该选项 {{code libs/partners/ollama/langchain_ollama/chat_models.py:1410-1431}}。于是没有任何机制强制模型去调用 `FinalAnswer`。

结果模型表现得就像根本没有配置 Schema 一样：跑完查询工具后，直接用纯文本作答。不带工具调用的文本回复会立刻结束智能体循环，而 `structured_response` 则停留在 `None`，没有任何报错提示你。

Qwen3 4B 在 39 项任务中全部正确发起了所需查询，但一次都没有调用 `FinalAnswer`；Qwen3 8B 在 39 项中调用了 14 次，且这 14 次的值全部正确。正如[第 4.2 节](#s-structured-output-autostrategy-providerstrategy-toolstrategy)所示，在 Ollama 上 `AutoStrategy` 会解析为 `ToolStrategy`，因此直接传 `response_format=FinalAnswer` 会得到同样的结果。在固定版本下的 `claude-haiku-5-5` 上，`AutoStrategy` 同样解析为 `ToolStrategy`（原因见第 4.2 节）。

## 为什么 ProviderStrategy 在 Ollama 上直接抛错 {#s-structured-output-which-strategy-on-which-provider-why-providerstrategy-raises-on-ollama}

`ProviderStrategy` 会把 Schema 作为 Ollama 请求的 `format` 参数，与工具列表并列发送。智能体规定只有在回复不含工具调用时才会把回复按 JSON 解析 {{code libs/langchain_v1/langchain/agents/factory.py:1260-1275}}。然而在 Qwen3 4B 的全部 10 次运行中，第一次回复既没有工具调用，也没有任何文本内容：

```listing
title: Qwen3 4B 上 ProviderStrategy 运行的首次也是唯一一次模型调用
source: capture/lab/bench/runs/structured.jsonl
lang: json
note: 节选单行记录，保留方法、调用次数、Token 数、耗时与错误信息。
---
{"run_id": "bd6e197e", "ts": "2026-11-14T20:21:06", "task_id": "chain01", "family": "chain", "model": "qwen3:4b-instruct-2507-q4_K_M", "variant": "provider", "answer_present": false, …"lookups_ok": false, "model_calls": 1, "tool_calls": 0, "in_tokens": 682, "out_tokens": 1024, "wall_s": 38.814, …"final_text": "", "error": "StructuredOutputValidationError: Failed to parse structured output for tool 'FinalAnswer': Native structured output expected valid JSON for FinalAnswer, but parsing failed: Expecting value: line 1 column 1 (char 0).."}
```

这 10 次回复每一次都耗尽了套件允许的全部 1,024 个输出 Token（耗时 18 至 43 秒），最终返回空字符串。智能体尝试解析这段空文本，于是在第一次调用时便抛出异常，任何查询工具都没机会执行。当 Schema 作为 `format` 存在时，模型在我们的测试中从未写出过工具调用，任务根本无法启动。

第 4.2 节在只带一个 `add` 工具时就已经遇到过同样报错，这里则在所有需要查询工具的任务上全面复现。

## 额外增加一次提取调用 {#s-structured-output-which-strategy-on-which-provider-the-extraction-call}

**提取调用（Extraction call）：** 在智能体运行结束后单独发起一次 `with_structured_output` 调用，传入原始问题与最终回复以提取出目标 Schema。

```listing
title: 基准套件中的提取调用实现
source: capture/lab/bench/kit/structured.py
lang: python
note: 展示该调用及传入的两条消息，省略外围错误处理。
---
                            ex = model.with_structured_output(FinalAnswer).invoke(
                                [{"role": "system", "content": "Extract the final answer value from the assistant reply. Return only the value."},
                                 {"role": "user", "content": f"Question: {t['turns'][0]}\n\nAssistant reply: {ft}"}], config={"callbacks": [meter]})
```

此时智能体循环本身不带任何 Schema，模型像平时一样顺利调用工具。而第二次调用不带任何工具，因此 `ChatOllama` 可以放心使用请求的 `format` 参数，不会产生冲突。

在 Qwen3 4B 上，提取调用在 39 项中答对了 30 项——恰好就是最终回复里包含了正确答案的那 30 项。在 Qwen3 8B 上，这两个数字同样都是 26 和 26。也就是说，在两款模型上，提取调用没有漏掉哪怕一个智能体已经算出的答案；其余失败全是智能体在循环中查错了数据或算错了数，没有任何输出策略能挽救。

在 Claude Haiku 5.5 上，提取调用拿下了 39/39 的满分，与 `ProviderStrategy` 持平。

## 自由文本解析在 Claude 上同样不可靠 {#s-structured-output-which-strategy-on-which-provider-free-text-fails-on-claude-too}

Claude Haiku 5.5 在 39 项中有 37 项在最终回复里写对了答案，但只取回复中最后一个数字时只答对了 15 项。因为它习惯先给出答案，再补充解释：

```listing
title: 回复正确但最后一个数字并非答案的记录
source: capture/lab/bench/runs/structured.jsonl
lang: json
note: 自由文本方式的一行记录，保留解析值、真值与最终回复文本。
---
{"run_id": "d2c25350", "ts": "2026-11-15T11:40:49", …"value": "1.086957", "truth": 138.587, "correct": false, "correct_any_number_in_text": true, …"final_text": "The total for 3 trail lanterns is **$138.59 USD**. The unit price is \u20ac42.50, converted at 1 EUR = 1.086957 USD.", "error": null}
```

回复里的最后一个数字是汇率。同一套正则模式在 Qwen3 4B 上只答对了 25/39，尽管其实有 30 条回复里都写着正确答案。在所有测过的模型上，靠文本模式提取都会丢失大量正确结果。

## 成本与耗时对比 {#s-structured-output-which-strategy-on-which-provider-cost-and-time}

**我们实测了**四种方式在 Claude Haiku 5.5 上跑完 39 项任务的费用（按目录价计算）。由于套件的结构化输出运行器未开启提示词缓存，以下数字不含缓存折扣。

| Claude Haiku 5.5 上的方式 | 正确数 | 中位模型调用次数 | 39 项总费用 | 单任务中位耗时 |
|---|---|---|---|---|
| 自由文本 | 15 | 4 | $0.0267 | 4.5 s |
| `ToolStrategy` | 38 | 4 | $0.0287 | 4.4 s |
| `ProviderStrategy` | 39 | 4 | $0.0284 | 5.0 s |
| 提取调用 | 39 | 5 | $0.0307 | 4.3 s |

提取调用因为多了一次短提示词的模型调用，比 `ProviderStrategy` 多花 8%。在 Qwen3 4B 上，它的单任务中位耗时为 9.3 秒，甚至比自由文本的 9.8 秒还短，因为简短的提取调用非常快。

## 选型对照表 {#s-structured-output-which-strategy-on-which-provider-which-method-on-which-provider}

| 模型提供商 | 智能体是否带工具 | 推荐方案 | 实测依据 |
|---|---|---|---|
| 通过 `ChatOllama` 使用 Ollama | 是 | 额外提取调用 | 在 Qwen3 4B 上 30/39 对比 0/39 与 0/10 |
| 通过 `ChatOllama` 使用 Ollama | 否 | `ToolStrategy` 或 `ProviderStrategy`（设置调用上限） | [第 4.2 节](#s-structured-output-autostrategy-providerstrategy-toolstrategy)列出了各 Schema 的失败率 |
| 通过 `ChatAnthropic` 使用 Anthropic | 是 | `ProviderStrategy` 或 `ToolStrategy` | 在 Claude Haiku 5.5 上分别为 39/39 与 38/39 |
| 任意提供商 | 任意 | 切勿用文本模式提取自由文本 | 在 Claude Haiku 5.5 上仅 15/39 |

请务必在生产使用的提供商上实测。以上结论适用于 `langchain` 1.5.0、`langchain-ollama` 1.1.0 与 `langchain-anthropic` 1.7.10。

```takeaways
- 在 ChatOllama 上运行带工具的智能体时不要传 response_format，改为运行结束后追加一次提取调用。
- 每次运行结束后检查 structured_response 是否为 None，因为 Ollama 上的 ToolStrategy 会静默失败而不报错。
- 在 Claude 上放心选用 ProviderStrategy 或 ToolStrategy，两者在 39 项任务中均答对了 38 项及以上。
- 永远用带 Schema 的模型调用来解析答案，不要对回复做文本正则匹配。
```

Sources: 基准测试数据与脚本 capture/lab/bench/summary-mac.json, capture/lab/bench/summarize.py, capture/lab/bench/runs/structured.jsonl, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/bench/kit/structured.py, capture/lab/bench/kit/harnesses.py, capture/lab/bench/data/tasks.jsonl；源码位置 libs/partners/ollama/langchain_ollama/chat_models.py（langchain-ollama 1.1.0）；libs/langchain_v1/langchain/agents/factory.py 与 libs/langchain_v1/langchain/agents/structured_output.py（langchain==1.5.0）；libs/partners/anthropic/langchain_anthropic/chat_models.py（langchain-anthropic 1.7.10）。
