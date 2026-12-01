---
id: tool-calling
title: 工具调用与结构化输出
code: TC
subtitle: 声明工具、读取模型调用、回传执行结果、并行与流式解析参数，并强制输出通过校验的 JSON。
hue: 30
sources: phases/11-llm-engineering/03-structured-outputs, phases/11-llm-engineering/09-function-calling, phases/13-tools-and-protocols/01-the-tool-interface, phases/13-tools-and-protocols/02-function-calling-deep-dive, phases/13-tools-and-protocols/03-parallel-and-streaming-tool-calls, phases/13-tools-and-protocols/04-structured-output, phases/13-tools-and-protocols/05-tool-schema-design, phases/19-capstone-projects/21-tool-registry-schema-validation, phases/19-capstone-projects/23-function-call-dispatcher, projects/tool-contract-migration-checker
source_hash: ba9bf49229d13a30
---

## 函数调用任务
type: task-table
from: phases/11-llm-engineering/09-function-calling/docs/en.md

| 任务 | 代码 |
|---|---|
| OpenAI 风格声明工具 | `{"type": "function", "function": {...}}` |
| Anthropic 风格声明工具 | `{"name": ..., "input_schema": {...}}` |
| 由模型自主决定是否调用 | `tool_choice="auto"` |
| 强制至少调用一次工具 | `tool_choice="required"` |
| 指定必须调用某一工具 | `tool_choice={"type":"function", ...}` |
| 读取 OpenAI 工具调用 | `message.tool_calls` |
| 提取 Anthropic 工具调用块 | `b.type == "tool_use"` |
| 回传 Anthropic 工具结果 | `{"type": "tool_result", "tool_use_id": ...}` |

## 结构化输出任务
type: task-table
from: phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md

| 任务 | 代码 |
|---|---|
| 合法 JSON 但无 Schema 约束 | `{ type: "json_object" }` |
| 严格匹配指定 JSON Schema | `{type: "json_schema", strict: true}` |
| 直接解析为 Pydantic 模型 | `response_format=Product` |
| 读取带类型的解析结果 | `message.parsed` |
| 校验失败时自动重试修复 | `instructor.from_openai(OpenAI())` |

## 工具调用循环架构
type: architecture
from: phases/13-tools-and-protocols/01-the-tool-interface/docs/en.md, phases/11-llm-engineering/09-function-calling/docs/en.md

```arch
node | user | 1,1 | 用户 | 输入消息
node | host | 2,1 | 宿主 | 注册表与轮次上限
node | model | 3,1 | 模型 | 文本、调用或拒答
node | result | 1,2 | 工具结果 | 同 id 的 tool 消息
node | exec | 2,2 | 执行器 | 宿主代码真实运行
node | valid | 3,2 | 校验器 | JSON Schema 2020-12
edge | user | host | 消息
edge | host | model | 工具集
edge | model | valid | 工具调用
edge | valid | exec | 参数合法
edge | exec | result | 结果
edge | result | host | 观察
```

## 单次工具调用流程
type: flow
from: phases/13-tools-and-protocols/01-the-tool-interface/docs/en.md, phases/13-tools-and-protocols/01-the-tool-interface/code/main.py, phases/11-llm-engineering/09-function-calling/docs/en.md

1. **Host**: 向模型声明工具名称、功能描述与输入 Schema。
2. **Model**: 返回自然语言回答、发起工具调用或明确拒答。
3. **Model**: 每次调用均包含 `id`、`name` 与 `arguments`。
4. **Host**: 对照输入 Schema 校验调用参数合法性。
5. **Executor**: 宿主运行真实工具代码，返回可序列化结果。
6. **Host**: 追加一条携带相同调用 ID 的 `tool` 角色消息。
7. **Host**: 重复循环，直至模型不再调用工具或达到 `MAX_TURNS`。

## OpenAI 往返调用示例
type: annotated-code
lang: python
from: phases/11-llm-engineering/09-function-calling/docs/en.md

```python
response = client.chat.completions.create(
    model="gpt-4o", messages=messages,
    tools=tools, tool_choice="auto",           # 由模型决定调工具还是直接回复
)
tool_call = response.choices[0].message.tool_calls[0]
args = json.loads(tool_call.function.arguments)  # 参数为 JSON 字符串，需先解析
result = get_weather(**args)                   # 由你的宿主代码执行
messages += [
    response.choices[0].message,               # 保留该轮 assistant 调用消息
    {"role": "tool", "tool_call_id": tool_call.id,  # 必须与调用 id 一致
     "content": json.dumps(result)},
]
final = client.chat.completions.create(model="gpt-4o", messages=messages)
```

## 先校验再修复或拒答
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/04-structured-output/code/main.py, phases/13-tools-and-protocols/04-structured-output/docs/en.md

```python
def process_model_output(raw: str, schema: dict) -> ParsedResult:
    if raw.startswith("__REFUSAL__"):            # 模型主动拒答：绝不重试
        return ParsedResult("refusal", raw.removeprefix("__REFUSAL__").strip(), [])
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError as e:            # 失败分支 1：不是合法 JSON
        return ParsedResult("parse_error", None, [ValidationError("$", str(e))])
    errs = validate(schema, parsed)              # 返回包含路径与信息的错误列表
    if errs:
        return ParsedResult("violation", parsed, errs)  # 回注错误信息并触发重试
    return ParsedResult("ok", parsed, [])
```

## 不同提供方的接口形态
type: concepts
from: phases/13-tools-and-protocols/02-function-calling-deep-dive/docs/en.md

- **Schema 字段名**: OpenAI 用 `parameters`，Anthropic 用 `input_schema`，Gemini 用 `parameters`。
- **调用结构**: OpenAI 返回 `tool_calls[]`，Anthropic 返回 `tool_use` 块，Gemini 返回 `functionCall` 分片。
- **参数格式**: OpenAI 返回 JSON 字符串；其余两家直接返回已解析对象。
- **结果关联键**: 分别对应 `tool_call_id`、`tool_use_id` 与 `functionResponse` id。
- **禁用工具**: 分别设为 `tool_choice: "none"`、`{type: "none"}`、`mode: "NONE"`。
- **严格模式**: 分别对应 `strict: true`、默认开启以及 `responseSchema`。

## 并行调用与流式参数解析
type: concepts
from: phases/13-tools-and-protocols/03-parallel-and-streaming-tool-calls/docs/en.md, phases/13-tools-and-protocols/03-parallel-and-streaming-tool-calls/code/main.py

- **开启并行**: OpenAI 默认 `parallel_tool_calls: true`。
- **强制串行**: 当后续工具依赖前一次调用结果时，显式关闭并行开关。
- **按 ID 关联**: 每条工具结果都携带对应调用 ID，回传顺序不限。
- **OpenAI 流式**: 按 `index` 拼接分片，直到收到 `finish_reason = "tool_calls"`。
- **Anthropic 流式**: 收集 `input_json_delta` 分片，直到 `content_block_stop`。
- **延迟解析**: 对半截 JSON 调用解析会抛异常，必须等结束信号再 `json.loads`。
- **延迟对比**: 三次 400、600、800 ms 调用串行总计 1800 ms，并行仅 800 ms。

## 工具 Schema 设计规范
type: concepts
from: phases/13-tools-and-protocols/05-tool-schema-design/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md

- **命名**: 采用 `snake_case` 动词加名词（如 `get_weather`），切勿把参数塞进函数名。
- **描述文案**: 写明“当 {condition} 时使用；切勿用于 {close-but-wrong-cases}”。
- **枚举值**: 把所有封闭有限集合显式收进 `enum`。
- **原子化拆分**: 当 `action` 参数取值超过三个时，应拆分为多个独立工具。
- **严格模式要求**: 所有属性列入 `required`、`additionalProperties: false`，且禁用 `$ref`。

## 上限与默认值
type: defaults
from: phases/13-tools-and-protocols/02-function-calling-deep-dive/docs/en.md, phases/13-tools-and-protocols/05-tool-schema-design/docs/en.md, phases/13-tools-and-protocols/01-the-tool-interface/code/main.py, phases/13-tools-and-protocols/04-structured-output/docs/en.md, phases/19-capstone-projects/21-tool-registry-schema-validation/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| OpenAI 单次请求工具数 | 128 | 平台硬上限 |
| Anthropic 单次请求工具数 | 64 | 平台硬上限 |
| OpenAI Schema 深度 | 5 | 严格模式下最大嵌套层级 |
| OpenAI 参数字符串长度 | 8192 bytes | 单次调用参数体积上限 |
| 工具描述长度上限 | 1024 characters | 超出部分会被截断 |
| `MAX_TURNS` | 5 | 课程循环最大轮次 |
| 修复重试次数 | 3x | 超过 3 次多半是 Schema 有问题 |
| `timeout_ms` | 30_000 | 单个工具记录默认超时毫秒数 |

## 故障排查
type: troubleshooting
from: phases/13-tools-and-protocols/03-parallel-and-streaming-tool-calls/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md, phases/13-tools-and-protocols/05-tool-schema-design/docs/en.md, phases/13-tools-and-protocols/02-function-calling-deep-dive/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/19-capstone-projects/23-function-call-dispatcher/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 流式途中 `json.loads` 抛异常 | 参数尚处于不完整的半截 JSON | 等到调用结束信号后再执行解析 |
| 严格模式请求报 400 错误 | 违反严格 Schema 约束 | 全部属性放进 `required` 并移除 `$ref` |
| 模型频繁选错相似工具 | 两个工具的描述边界重叠 | 为各自补充“切勿用于……”排除句 |
| 输出值跑出 `enum` 范围 | 仅靠提示词约束而非受限解码 | 改用服务端受限解码（Constrained decoding） |
| 响应中出现 `refusal` | 输入内容本身无法满足 Schema | 作为带类型结果专门分支处理 |
| `input` 中多出未定义字段 | Anthropic 的 Schema 仅作引导 | 服务端仍须执行严格校验 |
| 对 Schema 校验错误反复重试 | 参数类型/格式错误是确定性的 | 直接反馈修正参数，不做无意义原样重试 |
| 工具结果回传张冠李戴 | 按工具名而非按调用 ID 匹配 | 严格用原始调用 ID 关联回传每条结果 |

## 常见问答
type: qa
from: phases/11-llm-engineering/09-function-calling/docs/en.md, phases/13-tools-and-protocols/01-the-tool-interface/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md

- **何时用结构化输出，何时用工具调用？** 结构化输出交付最终数据；工具调用请求宿主执行动作。
- **为什么不能只靠提示词要 JSON？** 纯提示词下有 5%–15% 的概率产出非法 JSON。
- **为什么每次调用都必须带 ID？** 并行工具结果的返回顺序往往与发起顺序不同。
- **Schema 能拦截编造的数值吗？** 不能，模型完全可以填出类型正确但纯属虚构的值。

## 实践提示
type: tips
from: phases/11-llm-engineering/09-function-calling/docs/en.md, phases/13-tools-and-protocols/05-tool-schema-design/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/19-capstone-projects/21-tool-registry-schema-validation/docs/en.md

- 将可恢复错误作为结构化结果回传模型：`{"error": true, "code": "CITY_NOT_FOUND"}`。
- 把报错写得让模型能看懂并自我修正，例如 `"'city' is required."`。
- 使用 JSON Pointer 路径精准汇报字段错误，例如 `/user/email`。
- 把关键字段都设为 `required`，无值时让模型显式填 `null`。
- 只向模型暴露当前用户真正需要的那几个函数。
