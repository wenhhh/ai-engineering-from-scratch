# init_chat_model 与模型配置文件

> `init_chat_model` 将 `provider:model` 字符串转换为对应模型提供商包中的对话模型实例；发生调用失败时，究竟重试多少次是由该提供商包而非 LangChain 决定的。

你把 `"qwen3:4b"` 传给 `create_agent`，结果在第一条请求发出前就收到了 `ValueError`。又或者你把客户端超时设成了 15 秒，但一个每次都会超时的调用却在 46.3 秒后才返回。这两个现象都源于模型字符串的解析方式，以及到底是哪一层在执行重试。

读完本节后，你将能够写出可被正确解析的模型字符串，并读懂模型的配置文件（Profile）。你还可以准确算清一次失败模型调用背后的总尝试次数。

## 模型字符串 {#s-init-chat-model-and-model-profiles-model-strings}

**模型字符串（Model string）：** 用于代替模型对象的文本形式标识（例如 `openai:gpt-4.1`），`init_chat_model` 与 `create_agent` 均支持接收此类字符串。

官方文档给出的格式为“提供商 + 冒号 + 模型名”，例如 `openai:o1` {{docs oss/python/langchain/models}}。只有当第一个冒号之前的部分属于 30 个已知提供商之一时，`init_chat_model` 才会在第一个冒号处切分字符串 {{code libs/langchain_v1/langchain/chat_models/base.py}}，随后从对应提供商包中导入模型类：

```listing
title: 三个模型字符串及各自构建出的类
source: capture/out/01-init-chat-model.txt
lang: text
note: 仅保留三条结果行，省略其间的配置文件输出。
---
openai:gpt-4.1 -> langchain_openai.chat_models.base.ChatOpenAI
…
anthropic:claude-sonnet-4-6 -> langchain_anthropic.chat_models.ChatAnthropic
…
ollama:qwen3:4b -> langchain_ollama.chat_models.ChatOllama
```

如果没有已知前缀，`init_chat_model` 会根据模型名称的开头来猜测提供商。`gpt-` 和 `o3` 对应 OpenAI，`claude` 对应 Anthropic。任何不匹配规则的名称都会立即抛出异常：

```listing
title: 无法推断提供商的名称
source: capture/out/01-init-chat-model.txt
lang: text
note: 省略已知提供商列表与帮助提示行。
---
init_chat_model('qwen3:4b'):

raised builtins.ValueError: Unable to infer model provider for model='qwen3:4b'. Please specify 'model_provider' directly.
```

因此 `ollama:qwen3:4b` 可以正常解析，而 `qwen3:4b` 不行。因为只按第一个冒号切分，所以 Ollama 模型标签中的冒号会完整保留为模型名的一部分。[Figure](#fig-3-2) 绘制了这三条解析路径。

```figure
id: fig-3-2
kind: decision
title: init_chat_model 如何解析模型字符串
claim: 已知前缀会优先确定提供商，其次根据已知名称前缀推断，其余任意字符串都会在发送请求前直接抛出 ValueError。
caption: 自上而下阅读。每一行对应代码依次执行的一次判断，每条路径上标出了捕获示例中的输入字符串。数据来自 capture/out/01-init-chat-model.txt。
```

不传模型而配合 `configurable_fields` 调用 `init_chat_model` 时，会返回一个 `_ConfigurableModel`。它的具体模型会在运行时按你指定的前缀（例如 `llm_model`）从配置中动态选择。

## 模型配置文件 {#s-init-chat-model-and-model-profiles-model-profiles}

**模型配置文件（Model profile）：** 挂在 `model.profile` 上的字典，记录单个模型的限制与能力，例如上下文长度以及是否支持结构化输出。

各提供商包从各自包内的数据文件中读取配置文件。以下是 `gpt-4.1` 配置文件的部分字段：

```listing
title: openai:gpt-4.1 的部分配置文件内容
source: capture/out/01-init-chat-model.txt
lang: json
note: 仅保留容量限制与四项能力标志。
---
  "max_input_tokens": 1047576,
  "max_output_tokens": 32768,
…
  "tool_calling": true,
  "structured_output": true,
…
  "tool_call_streaming": true,
…
  "mid_conversation_tools": false
```

`ollama:qwen3:4b` 的配置文件为 `null`，捕获套件所使用的 `ChatOllama` 实例也是如此。因此读取配置文件的代码必须兼容 `None` 值。`create_agent` 会读取其中的 `structured_output` 来决定采用哪种结构化输出策略，详见第 4 部分。

## 重试机制 {#s-init-chat-model-and-model-profiles-retries}

**重试层（Retry layer）：** 在调用失败后再次发起模型调用的代码层。提供商包内部的客户端是一层，`ModelRetryMiddleware` 是另一层。

模型文档页声称对话模型在遇到网络错误、429 和 5xx 时默认最多重试 6 次 {{docs oss/python/langchain/models}}；而重试中间件文档页则称其默认总共会尝试 3 次 {{docs oss/python/langchain/middleware/built-in}}。我们在固定版本下对两层都进行了实际计数。

**我们实测了** x86 服务器虚拟机上的实际尝试次数，每种情况运行 3 次。来自 `langchain-openai` 1.8.0 的 `ChatOpenAI` 通过 Ollama 的 `/v1` 路径调用 Qwen3 4B，并在 Ollama 前方放置一个中继来主动断开连接或拖延至超时。

在连接被拒绝测试中，目标端口没有任何进程监听。`ChatOllama` 则以同样方式调用 Ollama 的原生接口。全部 3 次运行统计出的次数完全一致。[Figure](#fig-3-2b) 展示了每次运行的结果。

| 中继处故障类型 | 仅客户端默认 | 仅中间件 | 两层同时开启 |
|---|---|---|---|
| 每次调用都被断开连接 | 尝试 3 次后抛出 `OpenAIConnectionError` | 尝试 3 次后返回 `AIMessage` | 9 次尝试 |
| 每次调用都遭遇连接拒绝 | 尝试 3 次后抛出 `OpenAIConnectionError` | 尝试 3 次后返回 `AIMessage` | 9 次尝试 |
| 每次调用都发生超时 | 尝试 3 次后抛出 `OpenAITimeoutError` | 尝试 3 次后返回 `AIMessage` | 9 次尝试 |
| 未知模型返回真实的 Ollama 404 | 尝试 1 次后抛出 `OpenAIModelNotFoundError` | 1 次尝试 | 1 次尝试 |
| `ChatOllama` 遭遇上述任意故障 | 尝试 1 次后抛出 `ollama` 客户端错误 | 尝试 3 次后返回 `AIMessage`（404 亦同） | 无客户端重试层 |

`ChatOpenAI` 的客户端默认发起了 3 次尝试（即重试 2 次）。因为 `ChatOpenAI` 将 `max_retries` 交由 `openai` 客户端控制，而其默认值为 2 {{code libs/partners/openai/langchain_openai/chat_models/base.py}}。通过 `init_chat_model("openai:...")` 创建的实例同样是 3 次尝试，文档中所说的 6 次在该包上并不成立。`ChatOllama` 则只尝试 1 次，因为 `ollama` 客户端本身不重试。

当两层同时开启时，它们的次数会直接相乘：中间件的 3 次尝试中，每一次都会触发客户端的 3 次尝试。实验中客户端超时设为 15 秒，中继将每次请求挂起 20 秒，结果 9 次尝试的中位总耗时达到 142 秒，而单独开启客户端的 3 次尝试仅耗时 46.3 秒。

仅开启中间件时，运行不会抛出异常，而是以一条内容为 `Model call failed after 3 attempts with OpenAIConnectionError` 的 `AIMessage` 结束，因为 `on_failure` 的默认值为 `continue`。当由中继代替模型返回 429 或 500 状态码时，统计出的尝试次数完全相同。

```figure
id: fig-3-2b
kind: chart
title: 单次失败模型调用在中继处的实际尝试次数
claim: 在所有持续性故障的每一次运行中，客户端默认与中间件各尝试 3 次，两层叠加共尝试 9 次。
caption: 每个圆点代表一次运行，每列对应一种配置。三组测试分别为每次调用断开连接、端口拒绝与超时。ChatOpenAI 遇到真实 404 时仅尝试 1 次，未在图中绘出。数据来自 capture/lab/summary/retries-x86.json。
```

对于单次偶发的断连、拒连或超时，除了不带中间件的 `ChatOllama` 会直接抛错之外，其余配置全部成功恢复。客户端默认配置与双层配置下由客户端完成重试；仅开启中间件时则由中间件完成重试（因客户端重试已关闭）。成功恢复的运行共记录到 3 次模型尝试，其中包括工具步骤结束后的那次模型调用。

请只保留其中一层。当你使用 `ModelRetryMiddleware` 时，请为模型设置 `max_retries=0`；或者干脆不要挂载该中间件。然后再根据单层的实际尝试次数来设定整体超时。

```takeaways
- 按 provider:model 格式编写模型字符串，例如 ollama:qwen3:4b。
- 在读取 model.profile 中的任何字段前，先检查它是否为 None。
- 实测你所用模型提供商包的实际重试次数，因为文档提到的 6 次在 ChatOpenAI 上并不成立。
- 引入 ModelRetryMiddleware 时，务必用 max_retries=0 关闭客户端自身的重试。
- ChatOpenAI 遇到 404 会立即失败，而使用 ChatOllama 时请配合 retry_on 过滤器排除无需重试的错误。
```

Sources: 捕获输出与实验记录 capture/out/01-init-chat-model.txt；capture/lab/summary/retries-x86.json, capture/lab/T05-retries-x86/01-model-faults.jsonl, capture/lab/T05-retries-x86/t05_real.py, capture/lab/T05-retries-x86/lr_common.py；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/models, oss/python/langchain/middleware/built-in）；源码位置 libs/langchain_v1/langchain/chat_models/base.py（langchain==1.5.0）；libs/partners/openai/langchain_openai/chat_models/base.py（langchain-openai==1.8.0）。
