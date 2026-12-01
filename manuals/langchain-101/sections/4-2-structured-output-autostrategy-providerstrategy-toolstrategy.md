# 结构化输出：AutoStrategy、ProviderStrategy 与 ToolStrategy

> `ToolStrategy` 请求一次工具调用并在解析失败时无限重试，`ProviderStrategy` 直接向提供商请求 JSON 且从不重试，而 `AutoStrategy` 则在每次模型调用前从中择一使用。

你需要从一封邮件里提取出订单对象，于是把一个 Pydantic 类传给了 `response_format`。在某款模型上，运行正常返回了对象；在更小的模型上，它陷入死循环直到触及递归限制；而在第三家提供商上，它在第一次请求前就直接报错。实际生效的策略决定了你会遇到这三种结果中的哪一种。

读完本节后，你将能够预测智能体选用哪种策略、向模型发送什么请求以及它会如何失败。你还可以结合我们在四种规模模型上测得的失败率来选择合适的策略。

## 三种策略 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-three-strategies}

**结构化输出策略（Structured output strategy）：** `create_agent` 从模型获取符合你给定 Schema 的对象所采用的方式。最终结果会写入输出状态的 `structured_response` 中。

- **ToolStrategy：** 为每个 Schema 绑定一个工具，强制设置 `tool_choice="any"`，并解析工具调用的参数。遇到解析错误时，把错误发回给模型并要求重试。
- **ProviderStrategy：** 将 Schema 作为 `response_format` 传给模型提供商，并把回复的 JSON 文本解析为对象。只尝试一次。
- **AutoStrategy：** 内部持有一个 Schema，并在每次模型调用前将其解析为上述两种策略之一。

传入普通的 Schema（例如一个 Pydantic 类）会被自动包装为 `AutoStrategy` {{code libs/langchain_v1/langchain/agents/factory.py}}。这些策略均位于 `langchain.agents.structured_output`。

## AutoStrategy 如何做出选择 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-how-autostrategy-chooses}

当模型配置文件声明 `structured_output` 为 true 时，`AutoStrategy` 会选用 `ProviderStrategy`（唯一的例外是 3 系列之前的 Gemini 模型在智能体带有工具时）。其余所有情况下，它会按固定名单检查模型名称，例如 `gpt-4o`、`gpt-4.1` 以及部分 Claude 模型；若名称不在名单内，则选用 `ToolStrategy` {{code libs/langchain_v1/langchain/agents/factory.py:581-626}}。[Figure](#fig-4-2) 绘制了这一决策流程。

```figure
id: fig-4-2
kind: decision
title: 实际运行哪种策略以及它们各自如何失败
claim: 显式指定的策略绝不会改变，而 AutoStrategy 在每次调用前仅依据配置文件或模型名二选一，因此运行中的失败不会使策略相互切换。
caption: 自上而下阅读。琥珀色方框表示 create_agent 在发送请求前做出的选择，玫瑰红方框表示每种策略最终可能落入的失败形态。数据来自 capture/out/07-structured-output.txt、capture/out/08-structured-errors.txt、capture/lab/summary/structured-output-mac.json 与 capture/lab/T06-structured-output-mac-real/01-provider-paths.jsonl。
```

捕获套件在两个不带任何自定义工具的 `ChatOllama` 模型上运行了同一个 Schema。第一个模型没有配置文件，智能体绑定了一个以该 Schema 命名的工具：

```listing
title: 无配置文件模型上的普通 Schema 请求
source: capture/out/07-structured-output.txt
lang: json
note: 仅展示第一次模型调用的消息与绑定工具。
---
    "messages": [
      "human: What is 2 + 3?"
    ],
    "tools": [
      "Answer"
    ]
```

智能体同时请求了 `tool_choice="any"`。但 `ChatOllama.bind_tools` 会直接丢弃该参数，因为 Ollama 并不支持这一选项 {{code libs/partners/ollama/langchain_ollama/chat_models.py}}，所以在 Ollama 上没有任何机制能强制模型调用该 Schema 工具。所幸在这个例子里模型还是调用了 `Answer`，传入 `value` 为 5。

第二个模型带有配置文件 `{"structured_output": True}`。此时智能体不绑定任何 Schema 工具，而是直接传入 `response_format`，随后 `ChatOllama` 将其作为 JSON Schema 格式参数发给 Ollama：

```listing
title: 配置文件声明支持 structured_output 的模型上的普通 Schema 请求
source: capture/out/07-structured-output.txt
lang: json
note: 仅展示第一次模型调用的消息与 format 字段。
---
    "messages": [
      "human: What is 2 + 3?"
    ],
    "format": "json schema"
```

模型返回了文本 `{"value": 5}`，智能体并用默认值补全了 `unit`。

`ChatOllama` 默认没有配置文件，且 Ollama 模型名称也不在硬编码名单里，因此在 Ollama 上使用普通 Schema 或 `AutoStrategy` 总是会落到 `ToolStrategy`。在固定版本下的 `claude-haiku-5-5` 上，`AutoStrategy` 同样会解析为 `ToolStrategy`——它的配置文件中 `structured_output` 为 false，且模型名不在选用 `ProviderStrategy` 的名单中。

## ToolStrategy {#s-structured-output-autostrategy-providerstrategy-toolstrategy-toolstrategy}

`ToolStrategy` 支持 Pydantic 类、dataclass、`TypedDict`、JSON Schema `dict` 以及多个类的联合类型（Union）。遇到联合类型时，它会为每个成员各绑定一个工具，让模型通过选择工具来决定返回类型：

```listing
title: 传入联合类型时 ToolStrategy 为每个 Schema 绑定一个工具
source: capture/out/07-structured-output.txt
lang: json
note: 联合类型运行所绑定的工具列表。
---
    "tools": [
      "Answer",
      "Refusal"
    ]
```

`TypedDict` 会返回普通 `dict`，dataclass 会返回其实例，而 JSON Schema `dict` 则直接返回未经过校验的参数字典 {{code libs/langchain_v1/langchain/agents/structured_output.py}}。套件曾要求模型把数值写成英文单词以向整数字段传入字符串，但 Qwen3 4B 依然传回了数字：

```listing
title: JSON Schema 模式运行结果
source: capture/out/07-structured-output.txt
lang: text
note: JSON Schema 运行输出的 structured_response。
---
structured_response:
{
  "value": 5
}
```

一旦参数未通过校验，`ToolStrategy` 会把错误信息写入一条 `ToolMessage` 并再次调用模型。消息末尾固定带有 `Please fix your mistakes.`，源自模板 `STRUCTURED_OUTPUT_ERROR_TEMPLATE` {{code libs/langchain_v1/langchain/agents/factory.py:128}}。我们的模型甚至没触发无效值校验——让它把 3.5 填入整数字段 `value` 时，它自主传了 `value` 为 3、`unit` 为 `"5"`，完全合法。

如果一条 AI 消息里同时返回了两个结构化工具调用，也会触发同样的重试机制。套件诱导模型在单次回复中同时调用 `Answer` 和 `Refusal`，模型照做了：

```listing
title: 返回两个结构化调用后的重试消息
source: capture/out/08-structured-errors.txt
lang: json
note: 仅展示两条 ToolMessage 中的第一条，第二条文本相同。
---
    "content": "Error: Model incorrectly returned multiple structured responses (Answer, Refusal) when only one is expected.\n Please fix your mistakes.",
    "name": "Answer",
…
    "status": "success"
```

随后模型重新只发送了一次 `Answer` 调用，运行最终以 `value` 为 5 结束。注意每条重试消息的 `status` 竟然是 `success`，尽管里面装的是错误文本。因此，统计错误状态 `ToolMessage` 的代码不会统计到这类重试。

**handle_errors：** `ToolStrategy` 上用于控制重试的参数。默认值 `True` 会对所有解析错误重试；传入字符串会替换重试提示文本；传入异常类型或异常元组只重试指定错误；传入可调用对象会接收错误并返回重试文本；设为 `False` 则在首次非法调用时直接抛出 `StructuredOutputValidationError`。

这段重试逻辑位于 `_handle_structured_output_error` {{code libs/langchain_v1/langchain/agents/factory.py:649-671}}，两处抛出异常的位置在 {{code libs/langchain_v1/langchain/agents/factory.py:1271}} 和 {{code libs/langchain_v1/langchain/agents/factory.py:1333}}。该参数及其类型和默认值 `True` 定义在 {{code libs/langchain_v1/langchain/agents/structured_output.py:212-253}}。其文档字符串也注明，字典形式的 Schema 不做校验，因此 `handle_errors` 对它不生效。

## ProviderStrategy {#s-structured-output-autostrategy-providerstrategy-toolstrategy-providerstrategy}

`ProviderStrategy` 会把 Schema 原生发给模型提供商，并将模型返回的文本直接按 JSON 解析。只要文本不是合法 JSON 或校验失败，就在第一次调用时直接抛错。

在 Ollama 上，Schema 会成为请求的原生格式参数，迫使模型输出符合格式的内容。套件分别试探了要求输出英文单词、3.5 以及普通英文句子，每次模型依然返回了合法 JSON（如 `{ "value": 5 }`）。真正的失败发生在绑定工具时：同时绑定 `add` 工具后，模型回复里没有任何文本，智能体试图把空内容当成 JSON 解析而崩溃：

```listing
title: 绑定 add 工具时 ProviderStrategy 的报错
source: capture/out/07-structured-output.txt
lang: text
---
raised langchain.agents.structured_output.StructuredOutputValidationError: Failed to parse structured output for tool 'Answer': Native structured output expected valid JSON for Answer, but parsing failed: Expecting value: line 1 column 1 (char 0)..
```

至于联合类型则根本走不到这一步：在我们运行过的每一次测试中，`ProviderStrategy(Union[Refund, Exchange])` 在构建策略对象时（甚至还没进 `create_agent`）就直接抛出了 `ValueError: Unsupported schema type` {{code libs/langchain_v1/langchain/agents/structured_output.py:180-194}}。

## 运行时不会自动切换策略 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-no-change-of-strategy-at-run-time}

结构化输出文档页声称，当模型不支持原生结构化输出时，智能体会自动改用工具调用来代替提供商原生输出，并对普通 Schema 和 `ProviderStrategy` 都做了这一承诺 {{docs oss/python/langchain/structured-output}}。但源码实现并非如此：显式指定的策略会原封不动保留，而 `AutoStrategy` 也仅仅根据配置文件和模型名称做静态判断 {{code libs/langchain_v1/langchain/agents/factory.py}}。本手册以代码为准，并将该分歧记录为冲突 D121 与 D209。

我们在 Ollama 上的五款模型上分别用 `ChatOpenAI` 和 `ChatOllama` 运行了测试，每种组合 3 次。所有对话模型都没有拒绝格式参数：`ProviderStrategy` 在 `/v1` 上发送 `response_format` `json_schema`，在 `/api/chat` 上发送 `format`，并在 24 次运行中 24 次全部拿到了合法的 `Contact` 对象。而 `AutoStrategy` 对所有 Ollama 模型一律选择了 `ToolStrategy`，因为没有任何配置文件标明它们支持原生结构化输出。唯一真正拒绝请求的是嵌入模型 `nomic-embed-text`：

```listing
title: 对不支持对话的模型显式使用 ProviderStrategy
source: capture/lab/T06-structured-output-mac-real/01-provider-paths.jsonl
lang: json
note: 仅保留客户端、策略、模型、结果、错误以及单次请求详情。
---
{"kind": "run", "client": "ChatOpenAI", "strategy": "ProviderStrategy", "model": "nomic-embed-text:latest", …"outcome": "raised", "error_type": "OpenAIInvalidRequestError", "error": "Error code: 400 - \"nomic-embed-text:latest\" does not support chat", …"requests": [{"path": "/v1/chat/completions", "status": 400, "req_keys": ["messages", "model", "response_format", "seed", "stream", "temperature", "tools"], "response_format_type": "json_schema", …}], "n_requests": 1, …}
```

只发了 1 次请求，报了 1 次错，根本没有回退到工具调用的第二次请求。代码在遇到错误时不会切换策略，因此文档中的说法仅适用于代码事先已经认识该模型的情况。

两条路径在耗时上也有显著差异。在 Mac 上运行 Qwen3 4B 时，`ProviderStrategy` 每次耗时 18 至 27 秒，而工具调用路径仅需 2.3 至 3.9 秒；模型在格式约束下输出了 239 个 Token，而工具调用只输出了 35 个。在 `gpt-oss:20b` 和 `qwen3:8b` 上，原生格式耗时长达 35 至 46 秒，尽管输出 Token 数反而比工具调用更少。`qwen3:0.6b` 在两条路径上均为 2.3 至 3.9 秒。

## 两种无果而终的运行 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-two-runs-that-end-with-nothing}

`handle_errors=True` 并没有内置重试次数上限。当 `tools=[]` 时，智能体图中包含一条 `model` 到 `model` 的自环边，只要还没得到结构化响应就会一直循环，唯一能拦住它的是默认高达 9999 步的递归限制。在实验中，Ollama 上的 Qwen3 0.6B 从不调用工具，每次都只回复纯文本或空消息，智能体便把历次回复越攒越长地塞回去继续问。在 10 次运行中（配置 `recursion_limit=12` 和 25），它无一例外分别跑满 12 次与 25 次模型调用后抛出 `GraphRecursionError`。

Qwen3 4B Instruct 则会更早地在服务端触发报错结束循环。使用 `TypedDict` 和 dataclass 时，模型连续两次直接用纯文本回答 `2 + 3 = 5.`。智能体随后在第三次请求末尾带着连续两条 AI 消息发给 Ollama，直接遭到 400 拒绝。

在 Mac 上，无论使用 `ChatOllama` 还是通过 `/v1` 接入 `ChatOpenAI`，在 `recursion_limit` 设为 12 和 25 时共 40 次运行中 40 次全部出现该情况。即便 `ChatOpenAI` 发送了 `tool_choice: "required"`，模型依然坚持回复纯文本。同一台服务器上的 Qwen3 0.6B 没有遇到 400，说明这一校验取决于具体模型。在 x86 服务器虚拟机上捕获到的第三次请求如下：

```listing
title: TypedDict 运行的第三次请求报错
source: capture/out/07-structured-output.txt
lang: text
note: 先展示报错信息，再展示第三次模型调用收到的消息列表。
---
raised ollama._types.ResponseError: {"error":{"code":400,"message":"Cannot have 2 or more assistant messages at the end of the list.","type":"invalid_request_error"}} (status code: 400)
…
    "call": 3,
    "messages": [
      "human: What is 2 + 3?",
      "ai: 2 + 3 = 5.",
      "ai: 2 + 3 = 5."
    ],
```

而当智能体至少配有一个自定义工具时，模型只要回复纯文本就会直接结束运行。绑定 `add` 工具时，模型先调用了 `add`，然后直接用纯文本作答。两次模型调用后运行正常结束、没有任何异常，但 `structured_response` 为 `None`。因此每次带有工具的运行结束后，务必检查 `structured_response` 是否为 `None`。

## 四种模型规模下的失败率实测 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-failure-rates-on-four-model-sizes}

**我们实测了** Mac 上 Ollama 运行的四款 Qwen3 模型（关闭思考模式，temperature=0）在各策略下的表现。智能体不带任何业务工具，且每次运行限制最多 10 次模型调用。测试使用四种 Schema：扁平结构、嵌套结构、联合类型以及双枚举。0.6B 模型对每种组合运行 20 个输入，其余模型各 10 个，总计 600 次运行。注意这批测试不含业务工具；一旦绑定查询工具，两种策略在 Ollama 上均会彻底失效，[第 4.3 节](#s-structured-output-which-strategy-on-which-provider)专门实测了该情况。

在 Ollama 上，`AutoStrategy` 与 `ToolStrategy` 等价并给出了完全相同的结果。凡是抛出异常或未返回 `structured_response` 的运行均计为失败：

| 模型 | `ToolStrategy` 失败数 | `ProviderStrategy` 失败数 | 排除联合类型后的 `ProviderStrategy` |
|---|---|---|---|
| `qwen3:0.6b` | 36 of 80, 45% | 20 of 80, 25% | 0 of 60 |
| `qwen3:1.7b` | 6 of 40, 15% | 10 of 40, 25% | 0 of 30 |
| `qwen3:4b-instruct` | 11 of 40, 27.5% | 13 of 40, 32.5% | 3 of 30 |
| `qwen3:8b` | 10 of 40, 25% | 10 of 40, 25% | 0 of 30 |

在 0.6B、1.7B 和 8B 模型上，`ProviderStrategy` 的全部失败都源自构建期对联合类型的拒绝。若同样排除联合类型，`ToolStrategy` 在四款模型上的失败数分别为 36/60、6/30、11/30 与 10/30。[Figure](#fig-4-2b) 展示了全部运行结果。

```figure
id: fig-4-2b
kind: chart
title: 每次结构化输出运行的最终结果
claim: ProviderStrategy 仅在联合类型及 3 次枚举运行中失败，而 ToolStrategy 除 2 次外的所有失败都集中在嵌套与枚举 Schema 上。
caption: 每个圆点代表 Mac 上的一次运行。每行对应一种 Schema 与策略组合，每列对应一款模型。蓝色表示首次调用即合法，琥珀色表示经重试后合法，玫瑰红表示抛出异常。数据来自 capture/lab/summary/structured-output-mac.json。
```

在 8B 模型上，嵌套 Schema 让 `ToolStrategy` 10 次里有 10 次撞上 10 次调用上限；在 0.6B 模型上则是 20 次里有 19 次。模型把 Schema 定义本身当成数据塞了回来，且每次重试都在重复同样的错误。在 4B 模型上，有 3 次嵌套运行因 Ollama 报错工具调用 JSON 被截断而失败；另有 3 次枚举运行因重试留下两条连续 AI 消息触发了 Ollama 400。

结构化输出文档页称，只要模型支持，`ProviderStrategy` 是最可靠的方式 {{docs oss/python/langchain/structured-output}}。在嵌套 Schema 上，它在三款模型中产出了比 `ToolStrategy` 更多的合法对象，在 1.7B 上两者打平；在枚举 Schema 上，它在 0.6B 与 1.7B 上胜出，在 4B 与 8B 上打平。不过它不支持联合类型，而且绝不会重试。

## 合法不等于正确 {#s-structured-output-autostrategy-providerstrategy-toolstrategy-valid-is-not-correct}

一个合法的对象只是符合 Schema 结构，里面的字段值仍然可能是错的。在枚举 Schema 任务中，模型需要为工单选择优先级和分类。查看 `ProviderStrategy` 成功返回 `structured_response` 的运行（按模型从小到大排列），其字段值与我们人工标注一致的比例分别为 4/20、3/10、4/7 与 4/10。人工标注带有主观判断成分，请将其视为与单个标注者的一致率参考。

```takeaways
- 为每个模型提供商手动指定策略，因为 AutoStrategy 只看配置文件和模型名。
- 需要返回联合类型时使用 ToolStrategy，因为 ProviderStrategy 在构建阶段就会拒绝联合类型。
- 使用 ToolStrategy 时务必设置 recursion_limit，因为 handle_errors=True 没有内置重试次数上限。
- 只要智能体配有工具，每次运行后都要检查 structured_response 是否为 None。
- 记住 ProviderStrategy 遇到首次不合格回复就会直接抛错，且在带工具的 Ollama 上会在第一次调用时直接报错。
- 用标注集验证结构化输出的字段值，不要以为通过了 Schema 校验就代表答案正确。
```

Sources: 捕获输出与场景 capture/out/07-structured-output.txt, capture/out/08-structured-errors.txt, capture/s_agents.py；源码位置 libs/partners/ollama/langchain_ollama/chat_models.py（langchain-ollama 1.1.0）；实验记录 capture/lab/summary/structured-output-mac.json, capture/lab/T06-structured-output-mac/01-ollama-runs.jsonl, capture/lab/T06-structured-output-mac/03-ollama-seq-n10.jsonl, capture/lab/T06-structured-output-mac/t06_run.py, capture/lab/T06-structured-output-mac/t06_schemas.py；capture/lab/last-two-mac/01-toolstrategy-text.jsonl, capture/lab/last-two-mac/04-small-model-probe.jsonl, capture/lab/last-two-mac/lt1_toolstrategy_text.py, capture/lab/last-two-mac/lt1b_small_model_probe.py, capture/lab/last-two-mac/lt_common.py；capture/lab/summary/structured-output-mac-real.json, capture/lab/T06-structured-output-mac-real/01-provider-paths.jsonl, capture/lab/T06-structured-output-mac-real/t06_provider_real.py；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/structured-output）；源码位置 libs/langchain_v1/langchain/agents/factory.py 与 libs/langchain_v1/langchain/agents/structured_output.py（langchain==1.5.0）。
