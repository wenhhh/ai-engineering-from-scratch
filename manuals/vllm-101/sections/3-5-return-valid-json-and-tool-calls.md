# 稳定返回合法 JSON 与工具调用

> 结构化输出能确保模型生成符合 Schema 的合法 JSON，至于编译与掩码开销，你可以在自己的 Schema 上实测衡量。

你的应用需要每次都能成功解析的 JSON。学完本节后，你将能够请求结构化输出并核查它的代价与边界。

## 在请求中指定 Schema {#s-return-valid-json-and-tool-calls-ask-for-a-schema}

启用结构化输出后，vLLM 会在每一步把候选的下一个 token 限制在能使输出继续保持合法的范围内，模型根本无法吐出破坏 Schema 的字符。这项能力是在每次请求时指定的，而不是靠启动时的服务器标志。

使用 OpenAI 客户端时，通过 `response_format` 传入 Schema：

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="EMPTY")
schema = {
    "type": "object",
    "properties": {"city": {"type": "string"}, "days": {"type": "integer"}},
    "required": ["city", "days"],
}
reply = client.chat.completions.create(
    model="Qwen/Qwen3-8B",
    messages=[{"role": "user", "content": "Plan a trip to Lisbon. Answer in JSON."}],
    response_format={"type": "json_schema", "json_schema": {"name": "trip", "schema": schema}},
)
print(reply.choices[0].message.content)
```

若要使用其他类型的格式约束，请在 `extra_body` 中传入 `structured_outputs`，支持 `json`、`json_object`、`regex`、`choice`、`grammar` 或 `structural_tag`。0.12.0 版本已经移除了旧版 `guided_json` 及各类 `guided_*` 字段，还在用它们的教程都已经过时了。

## 了解服务器内部如何执行约束 {#s-return-valid-json-and-tool-calls-know-what-runs-on-the-server}

服务器端的后端默认设为 `auto`，会根据请求自动挑选引擎；你也可以显式指定 `xgrammar`、`guidance`、`outlines` 或 `lm-format-enforcer`。服务器第一次见到某个 Schema 时，会将其编译为语法规则（grammar）并缓存结果；之后在每一个解码步采样前，都会构造一张允许 token 的掩码（mask）并应用到 logits 上。

由此带来两项额外开销：

- 首次遇到新 Schema 的第一条请求需要等待语法编译完成。
- 后续每一步都要生成掩码，为每个输出 token 增加一定的 CPU 计算耗时。

本项未在我们的硬件上实测：我们尚未在 L4 或 GB10 上专门测量过编译与掩码构造耗时。

## 返回工具调用 {#s-return-valid-json-and-tool-calls-return-tool-calls}

如果需要模型返回工具调用（tool calls），启动服务器时必须加上与模型工具格式匹配的解析器：

```bash
vllm serve Qwen/Qwen3-8B --enable-auto-tool-choice --tool-call-parser hermes
```

解析器会把模型输出的文本解析并填入响应对象的 `tool_calls` 字段。请根据所用模型家族挑选对应的解析器，完整列表见 vLLM 官方文档。

## 避开两个已知问题 {#s-return-valid-json-and-tool-calls-avoid-two-known-problems}

- **投机解码（Speculative decoding）。** 结构化 Schema 与投机解码在判断下一个合法 token 时可能产生冲突。0.31 版本曾有一条 Issue 报告某模型搭配 MTP 投机解码时输出了非法 JSON（该 Issue 现已关闭）。在同时依赖两项特性前，务必分别在开启与关闭 `--speculative-config` 时测试你的 Schema。
- **推理模型（Reasoning models）。** 会在作答前先思考的模型，需要保证格式约束只作用于最终答案而非思考过程。请为模型正确配置推理模型解析器，使约束从思考结束之后才开始生效。对应标志见[推理模型部署页](#s-serve-reasoning-models)。

## 校验输出结果 {#s-return-valid-json-and-tool-calls-check-the-result}

即使开启了结构化输出，客户端也依然要对每条响应执行 JSON 解析。统计解析失败次数，以及在 JSON 闭合前就触及 `max_tokens` 上限的请求数——被长度限制腰斩的输出同样不是合法 JSON。

```takeaways
- 在请求中通过 response_format 或 structured_outputs 指定 Schema。
- 不要使用已在 0.12.0 中移除的 guided_* 字段。
- 依赖之前，务必将 Schema 与投机解码及推理模型搭配实测一遍。
```

Sources: vLLM v0.31.0 源码 (vllm/config/structured_outputs.py, vllm/v1/structured_output/), vLLM v0.31.0 官方文档 (docs/features/structured_outputs.md, docs/features/tool_calling.md), vLLM issue 60830.
