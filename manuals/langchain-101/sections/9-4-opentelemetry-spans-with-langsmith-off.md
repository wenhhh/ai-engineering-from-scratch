# 关闭 LangSmith 时的 OpenTelemetry Span

> 使用你自己的 OpenTelemetry span 追踪模型与工具调用，依据提供商返回的 usage 统计 token，并确认只要未开启开关就不会有任何数据发往 LangSmith。

客户反馈助手在 10:42 时响应很慢且答错了。你需要查出那次运行发起了哪些模型调用、各自的 token 数、超时的工具以及对应的日志行，并用同一个 ID 把它们串起来。由于数据不能离开内网，托管追踪服务不在考虑之列。

学完本节后，你将能够为智能体添加三种 span 并将其关联到日志，找出这些 span 会遗漏的模型调用，并实证没有任何追踪数据发往 LangSmith。

## 三种 Span {#s-opentelemetry-spans-with-langsmith-off-three-spans}

**Span：** 带有名称、属性、状态与父级 ID 的一次计时操作。本服务生成三种 span：`agent.run` 在 [第 9.1 节](#s-the-run-endpoint-and-its-stream) 的运行任务中包裹整次运行；中间件则分别用 `model.call` 包裹每次模型调用，用 `tool.<name>` 包裹每次工具尝试。

```listing
title: 包裹每次模型调用的 span
source: capture/lab/prodapp-mac/code/app/middleware.py
lang: python
---
class Tracing(AgentMiddleware):
    async def awrap_model_call(self, request, handler):
        with tracer.start_as_current_span("model.call") as span:
            span.set_attribute("gen_ai.request.model", model_id(request.model))
            span.set_attribute("gen_ai.request.message_count", len(request.messages))
            response = await handler(request)
            message = response.result[-1]
            usage = message.usage_metadata or {}
            span.set_attribute("gen_ai.response.model", message.response_metadata.get("model_name", ""))
            span.set_attribute("gen_ai.usage.input_tokens", usage.get("input_tokens", 0))
            span.set_attribute("gen_ai.usage.output_tokens", usage.get("output_tokens", 0))
            span.set_attribute("gen_ai.response.tool_calls", len(message.tool_calls))
            return response
```

属性名遵循 OpenTelemetry 生成式 AI 语义约定。token 数量直接取自模型提供商的返回值：在 Ollama 中对应由模型分词器统计的 `prompt_eval_count` 与 `eval_count`；在 Anthropic 中则对应响应里的 `usage`。

**我们实测了** Mac 上当提示词已命中 Ollama 缓存时，Ollama 是否仍会上报完整提示词 token 数。连续向 Qwen3 4B 发送三次完全相同的调用，三次上报的 `prompt_eval_count` 均为 65。提示词求值耗时第一次为 1401.9 ms（含加载模型），此后两次分别为 68.6 与 28.7 ms。也就是说计数代表提示词总长度，缓存命中只体现在耗时缩短上。

当前导出器会将每个 span 作为一行 JSON 写入文件。你可以随时换成收集器（collector）或任何 OTLP 导出器，而无需改动中间件代码。

```listing
title: 一次 Qwen3 14B 运行记录中的 model.call span
source: capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/test-spans.jsonl
lang: json
note: 该文件中的第一条 model.call span，位于单行内。
---
{"name": "model.call", "context": {"trace_id": "0xc31ff4d300b6481cedfbf16e6295dbf5", "span_id": "0x2d0efd6deeee8df4", "trace_state": "[]"}, "kind": "SpanKind.INTERNAL", "parent_id": "0x37bcefff7e3ac78d", "start_time": "2026-11-15T10:28:39.576564Z", "end_time": "2026-11-15T10:28:42.578468Z", "status": {"status_code": "UNSET"}, "attributes": {"gen_ai.request.model": "qwen3:14b", "gen_ai.request.message_count": 1, "gen_ai.response.model": "qwen3:14b", "gen_ai.usage.input_tokens": 454, "gen_ai.usage.output_tokens": 22, "gen_ai.response.tool_calls": 1}, "events": [], "links": [], "resource": {"attributes": {"telemetry.sdk.language": "python", "telemetry.sdk.name": "opentelemetry", "telemetry.sdk.version": "1.45.2", "service.instance.id": "a07d9619-8c5e-4163-a075-4db5bf1372bf", "service.name": "support-assistant"}, "schema_url": ""}}
```

## Span 中记录的内容 {#s-opentelemetry-spans-with-langsmith-off-what-the-spans-held}

**我们实测了** Mac 上首次 Qwen3 14B 测试集运行生成的 span 文件。文件共包含 234 条 span：34 条 `agent.run`、65 条 `model.call`、36 条工具 span 以及 99 条 HTTP 请求 span。这 65 条 `model.call` span 中的每一条都以某条 `agent.run` 作为父 span。共有 7 条 span 状态为 `ERROR`，每条都精确对应一次注入的故障：1 次 `search_faq`、3 次 `read_order` 超时、1 次 `create_ticket` 以及 2 次主模型调用。

FastAPI 0.162.7 会通过全局 tracer provider 为每个请求自动添加自己的 span。本服务使用 `telemetry={"operation_spans": False}` 关闭了细粒度操作 span，只保留请求 span。这种关联非常实用：一次缓慢的 `POST /threads/{thread_id}/runs` 请求与其内部的 `agent.run` 共享同一个 trace id。

## Span 会遗漏的模型调用 {#s-opentelemetry-spans-with-langsmith-off-the-model-calls-that-the-spans-miss}

`SummarizationMiddleware` 在自己的钩子中调用模型，并不经过 `awrap_model_call`。因此没有任何 `model.call` span 包裹它 {{code libs/langchain_v1/langchain/agents/middleware/summarization.py:520-557}}，基于 span 统计出来的费用报表会把它漏掉。

为此，服务还通过 LangChain 回调（callback）记录每一次模型调用，保存提供商返回的用量以及当时活跃的 span 名称。**我们实测了** Claude Haiku 5.5 的全部 20 项评估，并将回调日志与费用账本中的 Anthropic 实际用量对账。账本记录了 64 次调用和 76,076 个输入 token，回调日志同样记录了 64 次调用和完全一致的总数。除开宕机用例（其调用全部走备用模型）之外，`model.call` span 仅覆盖了其中的 60,354 个 token。

另外 15,722 个 token 来自两处：摘要中间件在六轮长对话和失控循环用例中发起了 3 次调用，计 3,966 个输入 token；而在失控循环测试中，测试中间件在调用返回后替换了模型的回复，导致 8 次已计费调用的 11,756 个输入 token 在 span 中记为 0。第二种缺口源于测试桩的写法，而第一种缺口在每一个启用摘要功能的智能体运行中都会真实发生。

```figure
id: fig-9-4
kind: chart
title: 每次对话中记录在 model.call span 内外的输入 token 数
claim: model.call span 仅统计到 76,076 个已计费输入 token 中的 60,354 个，其余来自摘要调用和被替换的回复。
caption: 每条柱按用例编号展示一次 Claude Haiku 5.5 评估对话。梅紫色为 model.call span 内部统计的输入 token，玫瑰红为统计在 span 之外的已计费 token。用例 9 未调用模型，用例 16 仅使用了备用模型。来自 capture/lab/prodapp-mac/summary/cost-mac.json。
```

## 携带 trace id 的日志 {#s-opentelemetry-spans-with-langsmith-off-logs-that-carry-the-trace-id}

每行日志都是 JSON 格式，格式化器会自动注入当前 span 的 trace id 和 span id。下方两行日志取自 Qwen3 14B 的挂起工具测试用例。可以看到 `tool.error` 那一行的 span id 属于 `agent.run`，而不是某个工具 span，因为 `ToolErrorMiddleware` 是在重试之外、最后一个工具 span 已经结束后才记录它的。把日志行和工具 span 关联起来需要依靠 trace id。

```listing
title: 单次运行中通过 trace_id 与 span 关联的两行日志
source: capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/test-log.jsonl
lang: json
---
{"ts": 1794738671.926, "level": "INFO", "event": "run.start", "thread_id": "7d6ee462-aeeb-43be-bdc1-320a22f92ee8", "user_id": "e14", "trace_id": "f3619cebe3ac7755ec6e9392b2581a61", "span_id": "5226b37abac5ab4b"}
{"ts": 1794738678.029, "level": "INFO", "event": "tool.error", "tool": "read_order", "error": "TimeoutError", "trace_id": "f3619cebe3ac7755ec6e9392b2581a61", "span_id": "5226b37abac5ab4b"}
```

## 关闭 LangSmith {#s-opentelemetry-spans-with-langsmith-off-langsmith-off}

当 `LANGSMITH_TRACING` 为 true 时，LangChain 会向 LangSmith 上报运行记录。我们将 `LANGSMITH_ENDPOINT` 指向一个本地录制器并填入一个虚拟密钥，使任何外发上传都会留下请求记录。随后我们分别在开关设为 `true`、`false` 和未设置的情况下各运行了一次对话。每次对话都询问一个 FAQ、携带金额和原因申请退款，然后拒绝该审批。

**我们实测了** Mac 上 Qwen3 4B 在每种设置下的表现（各一次）。三轮测试中模型均调用了 `search_faq` 和 `refund_order`。

| `LANGSMITH_TRACING` | 发往录制器的请求数 | 字节数 | 请求路径 |
|---|---|---|---|
| `true` | 10 | 337,363 | `/info`, `/runs/multipart` |
| `false` | 0 | 0 | 无 |
| 未设置 | 0 | 0 | 无 |

对照组证明录制器确实能捕获上报流量：一次简短对话就发出了 10 个请求、共计 337,363 字节。另外两种设置则零发送。仅仅在环境变量中存在密钥并不会触发数据外发，真正起控制作用的是这个标志位。

```takeaways
- 用携带 gen_ai token 属性的自建 span 包裹模型调用和工具尝试。
- 从提供商返回的 usage 读取 token 计数，并一并记录发生在自建 span 之外的模型调用。
- 在每行日志中都输出 trace id 和 span id。
- 生产环境保持 LANGSMITH_TRACING 未设置，并用本地录制器测试确认它不会收到任何请求。
```

Sources: capture/lab/prodapp-mac/code/app/middleware.py, capture/lab/prodapp-mac/code/app/telemetry.py, capture/lab/prodapp-mac/code/app/usage.py, capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/scripts/service_real.py, capture/lab/prodapp-mac/code/tests/test_smith_off.py, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/test-spans.jsonl, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/test-log.jsonl, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/usage.jsonl, capture/lab/prodapp-mac/runs/service/service-properties.json, capture/lab/prodapp-mac/runs/ollama-cache-probe.txt, capture/lab/prodapp-mac/runs/suite/haiku/rep-1/usage.jsonl, capture/lab/prodapp-mac/code/scripts/cost_real.py, capture/lab/prodapp-mac/summary/cost-mac.json, capture/lab/prodapp-mac/summary/service-mac.json; langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/middleware/summarization.py。（本节来源）
