# 部署推理模型

> 推理模型会在回答前先写出思考过程，而推理解析器负责把思考内容从正文回答中分离出来。

你的 Qwen3 服务器返回了一大段思考过程，而你原本只想要一个简短答案。学完本节后，你将能够把思考与回答分开、按需关闭思考，以及限制思考长度。

编写本手册时我们未对推理模型做专门测速。我们在 L4 上用 Qwen3-8B-FP8 实测验证了本页涉及的所有字段与开关，包括 `reasoning` 字段、请求级与服务端级 `enable_thinking`、思考预算以及流式输出顺序；其余说明来自 vLLM 0.31.0 文档与源码。

## 了解模型实际输出的内容 {#s-serve-reasoning-models-know-what-the-model-writes}

**推理模型（Reasoning model）：** 先在 `<think>` 和 `</think>` 等标记之间写出推理步骤，然后再给出最终答案的模型，代表模型有 Qwen3、DeepSeek-R1 与 QwQ。Qwen3 默认就会先思考。

如果不启用推理解析器，vLLM 会把整段输出原封不动放进 `content` 里，导致回答开头夹着一大段思考。同时，思考过程也会计入 `max_tokens`，因此若上限设得太小，请求可能在还没开始写答案前就结束了。

## 开启推理解析器 {#s-serve-reasoning-models-turn-on-the-parser}

启动服务器时指定与模型家族匹配的解析器。对于 Qwen3，对应的解析器是 `qwen3`：

```bash
vllm serve Qwen/Qwen3-8B --reasoning-parser qwen3 2>&1 | tee server.log
```

默认情况下不启用任何解析器，vLLM 也不会根据模型名自动猜测。vLLM 官方文档列出了各受支持模型家族对应的解析器名称，例如 DeepSeek-R1 与 QwQ 对应 `deepseek_r1`。

启用解析器后，非流式对话响应会拆出两个文本字段：

| 字段 | 内容 |
|---|---|
| `choices[0].message.reasoning` | 思考内容（不含首尾标记标签） |
| `choices[0].message.content` | 最终回答 |

在流式输出中，每个 chunk 会分别通过 `delta.reasoning` 或 `delta.content` 携带新增文本。旧版 vLLM 曾使用 `reasoning_content` 作为字段名；到了 0.31.0，响应字段已统一为 `reasoning`，请及时更新仍读取旧字段名的客户端。

## 关闭思考或限制思考长度 {#s-serve-reasoning-models-turn-the-thinking-off-or-limit-it}

你有三种控制手段：

- **针对单条请求关闭。** 在请求体中传入 `"chat_template_kwargs": {"enable_thinking": false}`；使用 OpenAI Python 客户端时放到 `extra_body` 里。
- **针对整个服务器默认关闭。** 启动服务器时加上 `--default-chat-template-kwargs '{"enable_thinking": false}'`。单个请求依然可以通过传自己的 `chat_template_kwargs` 重新开启思考。
- **限制思考预算。** 在请求中传入 `thinking_token_budget`。当思考过程消耗到指定 token 数时，vLLM 会促使模型结束思考并开始写最终答案；使用该参数必须先开启推理解析器。

注意，`enable_thinking` 这个字段名来自 Qwen3 的对话模板；其他模型家族可能使用不同的模板参数名，请先查看所用模型的对话模板。

## 了解推理模式对 JSON 与工具调用的影响 {#s-serve-reasoning-models-know-what-changes-for-json-and-tools}

开启推理解析器后，结构化输出约束只会作用于思考结束后的最终回答部分，思考过程本身仍保持自由文本。Qwen3 解析器也能与工具调用协同工作，因此单条请求可以同时返回 `reasoning` 和 `tool_calls`。若要启用工具调用，还需在启动时加上 `--enable-auto-tool-choice` 以及工具调用解析器（例如 Qwen3 使用 `--tool-call-parser hermes`）。如何传入 Schema 见[稳定返回合法 JSON 与工具调用](#s-return-valid-json-and-tool-calls)。

开启思考的请求务必给出足够大的 `max_tokens`。一旦上限在思考尚未结束时耗尽，`content` 就会是空的且 `finish_reason` 为 `length`——被截断的响应自然也不会是合法的 JSON。

## 检查配置是否生效 {#s-serve-reasoning-models-check-the-setup}

分别发一条开启思考的请求和一条关闭思考的请求：

```bash
curl -s http://localhost:8000/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-8B", "messages": [{"role": "user", "content": "Is 91 a prime number?"}], "max_tokens": 2048}'
```

第一条响应应当同时在 `reasoning` 和 `content` 中返回文本；随后在请求体加上 `"chat_template_kwargs": {"enable_thinking": false}` 重发一次，第二条响应的 `reasoning` 字段应为空或缺失，只返回简短的 `content`。

```takeaways
- 启动推理模型时加上 --reasoning-parser，把思考过程从正文中拆出来。
- 从 content 读取最终答案，从 reasoning 读取思考过程。
- 用 enable_thinking 关闭思考，或用 thinking_token_budget 限制思考长度。
```

Sources: vLLM v0.31.0 官方文档 (docs/features/reasoning_outputs.md, docs/features/structured_outputs.md), vLLM v0.31.0 源码 (vllm/reasoning/, vllm/config/structured_outputs.py, vllm/config/reasoning.py, vllm/entrypoints/launchers/cli_args.py, vllm/entrypoints/openai/chat_completion/protocol.py, vllm/sampling_params.py), capture/gpu/out-l4/livecheck-2026-10-22.txt.
