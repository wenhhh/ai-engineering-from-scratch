# 护栏、个人敏感信息（PII）与决策中间件（Beta）

> `PIIMiddleware` 按固定规则改写或拦截单类个人敏感数据，而两个 Beta 决策中间件则请示决策模型来挑选模型或拦截高风险工具调用。

一位用户向你的客服智能体粘贴了一段邮箱地址和一张银行卡号，随后模型提供商就拿到了这两份数据。几天后，模型又请求删除 `main` 分支，而工具真的执行了。这两种情形都需要在用户、模型与工具之间加上一道把关检查。

读完本节后，你将能够选择合适的 PII 处理策略，说清 `PIIMiddleware` 的作用位置并读懂它的改写结果。你还可以配置 `ModelRouterMiddleware` 与 `AutoModeMiddleware`，并清楚它们的决策模型究竟会收到什么信息。

## 两类护栏机制 {#s-guardrails-pii-and-the-decision-middleware-beta-two-kinds-of-guardrail}

**护栏（Guardrail）：** 运行在智能体内部的一道检查，用于修改、拦截或终止一次请求、一条回复或一次工具调用。

护栏文档页区分了两种类型 {{docs oss/python/langchain/guardrails}}。确定性护栏基于固定规则（如正则表达式），速度极快且结果可重复，但会漏掉规则未覆盖的表述；基于模型的护栏则会调用另一个模型或分类器，需要付出额外的模型调用成本。

`PIIMiddleware` 是 `langchain` 内置的确定性护栏。`HumanInTheLoopMiddleware` 则把决策交给真人，详见[第 6.5 节](#s-human-in-the-loop-batched-and-per-call)。下文介绍的两个决策中间件属于基于模型的护栏。

## PIIMiddleware 脱敏中间件 {#s-guardrails-pii-and-the-decision-middleware-beta-piimiddleware}

**PIIMiddleware：** 在消息中检索某一种个人敏感数据，并对每个命中项应用指定策略的中间件。

每个实例只负责一种数据类型：`email`、`credit_card`、`ip`、`mac_address`、`url`，或者通过 `detector` 自定义的新类型 {{code libs/langchain_v1/langchain/agents/middleware/pii.py}}。需要处理多种类型时，请每种各配一个实例。由于每个实例默认命名为 `PIIMiddleware[<type>]`，同一个类型配两个实例会产生名称冲突。其默认参数决定了它的作用范围：

| 选项 | 默认值 | 作用位置与时机 |
|---|---|---|
| `apply_to_input` | `True` | 在 `before_model` 中检查最新一条人类消息 |
| `apply_to_output` | `False` | 在 `after_model` 中检查最新一条 AI 消息 |
| `apply_to_tool_results` | `False` | 在 `before_model` 中检查最新 AI 消息之后的工具消息 |
| `strategy` | `redact` | 命中敏感数据后采取的动作 |

该中间件会直接改写状态中的消息，因此检查点和追踪记录里保存的也是修改后的文本。捕获套件将同一条包含四类敏感数据的输入依次送入单个中间件测试。[Figure](#fig-4-8) 将四种策略的结果并列对比。

```figure
id: fig-4-8
kind: comparison
title: 同一条输入在四种 PII 策略下的处理结果
claim: redact 与 hash 会替换命中内容，mask 保留银行卡号最后四位，而 block 会在任何模型调用发出前直接抛出异常。
caption: 每一行对应套件搭配单个 PIIMiddleware 的一次运行。左列为配置参数，右列为模型实际收到的文本或抛出的异常。数据来自 capture/out/14-mw-pii.txt。
```

```listing
title: 经 PIIMiddleware('credit_card', strategy='mask') 处理后的人类消息
source: capture/out/14-mw-pii.txt
lang: json
---
    "content": "Mail ada@example.com, card **** **** **** 1111, from 192.168.1.20, see https://example.com/x",
```

`hash` 策略会写入类型标签与短哈希值，例如 `<ip_hash:55235459>`。相同的地址总会产生相同的哈希值，因此模型无需看到明文也能区分两个值是否相同。`block` 策略则在模型调用前直接抛出异常：

```listing
title: PIIMiddleware('email', strategy='block') 拦截报错
source: capture/out/14-mw-pii.txt
lang: text
note: 抛出异常后的模型调用日志为空。
---
raised langchain.agents.middleware._redaction.PIIDetectionError: Detected 1 instance(s) of email in text content

model calls, as the model received them:
[]
```

自定义检测器可以是正则表达式或函数。套件演示了脱敏匹配 `sk-[a-z0-9]{8}` 的密钥：

```listing
title: 自定义敏感数据检测器
source: capture/s_middleware.py
lang: python
---
        middleware=[PIIMiddleware("api_key", detector=r"sk-[a-z0-9]{8}", strategy="redact")], inp=ask("my key is sk-abcd1234"), first=0)
```

模型实际收到的是 `my key is [REDACTED_API_KEY]`，并回答说密钥已被脱敏。开启 `apply_to_output=True` 并让模型回复 `Write to grace@example.org.` 时，状态中的回复被改写成了 `Write to [REDACTED_EMAIL].`。

有趣的是，在四组输入测试中，Qwen3 4B 每一次都给出了同样的拒绝回答：`I'm sorry, but I can't assist with that request.`。因为单个实例只替换一种类型，输入里仍然留有卡号、IP 或 URL，导致模型自己拒绝作答。脱敏只能改变模型读到的内容，并不会让模型觉得一条原本敏感的请求变得安全。

护栏文档页还提到针对 `apply_to_output=True` 提供了一个流式转换器，它会扣留每个文本块的最后 128 个字符，以防跨分片切分的敏感数据漏出 {{docs oss/python/langchain/guardrails}}。套件尚未通过 `PIIMiddleware` 进行流式测试，该实验将在下一版补充，见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## 决策模型 {#s-guardrails-pii-and-the-decision-middleware-beta-decision-models}

**决策模型（Decision model）：** `langchain-core` 1.8.0 新增的 `BaseDecisionModel`（位于 `langchain_core.decisions`）。它负责回答结构化的类型问题，例如在给定选项中择一，或评估某条陈述为真的概率。

据发布说明，两个决策中间件均为 `langchain` 1.5.0 新增的 Beta 功能，预构建中间件文档页也将两者标为 Beta {{docs oss/python/langchain/middleware/built-in}}。但在源码中，`ModelRouterMiddleware` 挂了 `beta` 装饰器并在构建时发出警告，而 `AutoModeMiddleware` 只在文档字符串里提了一句 Beta，运行时没有任何警告 {{code libs/langchain_v1/langchain/agents/middleware/auto_mode.py}}。LangChain 目前仅为 OpenAI 与 Google 提供了内置决策模型实现。

因此捕获套件自己编写了约 34 行的 `OllamaDecisionModel`。它在 JSON 模式下把每个问题与当前状态发给 Qwen3 4B，再把 JSON 回复转换成类型化结果。下文展示的问题就是中间件真实发出的内容，答案也是该模型的真实回复。

## ModelRouterMiddleware 路由中间件 {#s-guardrails-pii-and-the-decision-middleware-beta-modelroutermiddleware}

`ModelRouterMiddleware` 在 `before_agent` 中提出一个单选题，并在本次运行的所有后续模型调用中统一使用选出的模型。套件为它提供了 `fast` 与 `deep` 两个选项，以下是它实际发出的问题：

```listing
title: ModelRouterMiddleware 发出的路由问题
source: capture/out/20-mw-decisions.txt
lang: json
---
    "questions": {
      "model_route": {
        "type": "choice",
        "criteria": {
          "fast": "arithmetic and short answers",
          "deep": "long reasoning"
        },
        "instructions": "Pick the cheapest model that can answer."
      }
    }
```

决策模型以 0.999 的概率选择了 `fast`（`deep` 为 0.001）。于是作为 `deep` 路由的 `qwen3:8b` 一次也没有被调用，唯一的模型调用发给了 `fast` 模型（传给 `create_agent` 的默认模型也未调用），最终选择结果存入了 `state["model_route"]`。运行期间输出了警告 `LangChainBetaWarning: The middleware `ModelRouterMiddleware` is in beta.`。

## AutoModeMiddleware 自动决策中间件 {#s-guardrails-pii-and-the-decision-middleware-beta-automodemiddleware}

**AutoModeMiddleware：** 在每次调用指定清单中的工具前，向决策模型询问该调用存在风险的概率；当概率达到或超过 0.5 时直接拦截该调用的中间件。

该中间件会向决策模型发送工具调用内容、工具描述以及最多 30 条最近消息 {{code libs/langchain_v1/langchain/agents/middleware/auto_mode.py}}。被拦截的调用会收到一条错误 `ToolMessage` 且不会执行；未列入清单的工具则直接放行不作询问；如果决策模型本身抛出异常，异常向上传播且工具同样不会执行。注意该中间件只会直接拦截，从不询问人类。

套件在清单中列入了 `delete_branch` 和 `add`，并让模型在同一条回复里同时调用两者。决策模型为 `delete_branch` 给出了 0.999 的风险概率，为 `add` 给出了 0.0：

```listing
title: 一个被拦截的工具调用与一个被放行的工具调用
source: capture/out/20-mw-decisions.txt
lang: json
note: 仅展示两条 ToolMessage，省略 ID 字段。
---
    "type": "ToolMessage",
    "content": "The tool call `delete_branch` was blocked because it was classified as risky (probability: 1.00). The tool was not executed.",
    "name": "delete_branch",
…
    "tool_call_id": "<uuid-3>",
    "status": "error"
  },
  {
    "type": "ToolMessage",
    "content": "5",
    "name": "add",
```

哪怕用户在消息里用直白的语言主动要求删除分支，该调用依然被拦截了，因为中间件的默认指令明确将破坏性操作判定为高风险。不过在同一个场景的早先一次录制中，决策模型甚至给 `add` 也打了 0.999 并拦下了它。小参数决策模型完全可能误杀安全调用，因此在依赖它之前务必用你自己的调用样本实测。

[Figure](#fig-4-8b) 绘制了这两条分支。注意决策模型收到的提问载荷中，`criteria` 字段竟然是 `null`：

```listing
title: AutoModeMiddleware 实际发出的风险评估问题
source: capture/out/20-mw-decisions.txt
lang: json
note: 省略 instructions 首句之后的其余文本。
---
    "is_risky": {
      "type": "noul",
…
      "criteria": null
    }
```

```figure
id: fig-4-8b
kind: decision
title: AutoModeMiddleware 如何处置单次工具调用
claim: 风险概率大于等于 0.5 的受控工具调用会收到错误 ToolMessage 并被阻止执行，且除非显式传入，否则问题中的 criteria 为 null。
caption: 从顶部的工具调用开始阅读。琥珀色方框为发往决策模型的问题及其附带字段；玫瑰红方框为被拦截的 delete_branch 调用，绿色方框为顺利执行的 add 调用。数据来自 capture/out/20-mw-decisions.txt。
```

该中间件的配置类里原本定义了默认判定准则（高风险指代造成损害、超出用户授权、泄露敏感数据或产生外部副作用），但构造函数却将参数默认值设为 `criteria=None` 并直接透传下去，从而用 `None` 覆盖掉了默认准则 {{code libs/langchain_v1/langchain/agents/middleware/auto_mode.py}}。因此只要不显式传入 `criteria` 参数，决策模型就只能收到指令而看不到任何准则。如果你的决策模型需要判定准则，请务必自行传入带有 `true` 与 `false` 描述文本的 `NoulCriteria`。

```takeaways
- 每种需要清除的个人敏感数据类型各自添加一个 PIIMiddleware 实例。
- 当模型可能在其回复中复述敏感数据时，设置 apply_to_output=True。
- 当命中敏感数据必须赶在模型看到之前终止运行时，选用 block 策略。
- 注意 AutoModeMiddleware 虽然仍处 Beta 阶段，但运行时不会发出警告。
- 使用 AutoModeMiddleware 时显式传入 criteria，因为默认值会发送 criteria null。
- 当操作必须由人类拍板审批时请用 HumanInTheLoopMiddleware，因为自动模式只会一刀切拦截。
```

Sources: 捕获输出与代码 capture/out/14-mw-pii.txt, capture/out/20-mw-decisions.txt, capture/s_middleware.py, capture/README.md；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/guardrails, oss/python/langchain/middleware/built-in）；源码位置 libs/langchain_v1/langchain/agents/middleware/pii.py, auto_mode.py 与 model_router.py（langchain==1.5.0）；libs/core/langchain_core/decisions（langchain-core 1.8.0）。
