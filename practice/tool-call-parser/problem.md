智能体向模型发送工具模式（schema），随后收到模型返回的工具调用。回复中的参数可能存在类型错误、缺少必填字段或包含多余键等问题。在运行工具之前，智能体必须先解析每个调用并校验其参数。带有精确路径的错误信息能让模型在下一轮中直接修正调用。

## Task

编写三个函数，仅使用标准库 `json` 模块。

1. `parse_tool_calls(reply_text)` 解析聊天补全响应的原始 JSON 正文。调用列表位于 `body["choices"][0]["message"]["tool_calls"]`。每个调用都包含 `id` 以及一个含 `name` 和 `arguments` 字段的 `function`。其中 `arguments` 字段是一个 JSON 字符串，而不是对象。按响应中的顺序为每个调用返回一个字典 `{"id": ..., "name": ..., "arguments": ...}`，其中 `arguments` 是解码后的字典。
   - 若 `tool_calls` 缺失或为 `null`，返回 `[]`。
   - 若 `arguments` 是空字符串或仅含空白字符，则参数视为空字典 `{}`。
   - 若 `arguments` 不是合法 JSON，或解码后不是 JSON 对象，抛出 `ValueError`。
2. `validate_args(schema, args)` 对照 JSON Schema 子集校验一个值，并返回错误字符串列表；空列表表示校验通过。
3. `check_reply(reply_text, schemas)` 解析响应，并按响应顺序为每个调用返回二元组 `(id, errors)`。`schemas` 将工具名称映射到对应的模式。对于不在 `schemas` 中的名称，报错列表为 `["/: unknown tool <name>"]`。

支持的模式子集包含以下关键字：`type`、`properties`、`required`、`enum`、`additionalProperties` 和 `items`。类型包括 `object`、`array`、`string`、`integer`、`number`、`boolean` 和 `null`。Python 值与 JSON 类型的对应关系如下：

| Python 值 | JSON 类型 |
|---|---|
| `None` | `null` |
| `True`, `False` | `boolean` |
| `int` | `integer` |
| `float` | `number` |
| `str` | `string` |
| `list` | `array` |
| `dict` | `object` |

类型 `integer` 只匹配 JSON 类型 `integer`，因此 `1.0` 不匹配。类型 `number` 同时匹配 `integer` 和 `number`。布尔值永远不匹配 `integer` 或 `number`。

按以下顺序在给定路径检查一个值：

1. 如果模式包含 `type` 且该值不匹配，添加 `<path>: expected <type>, got <json type>` 并立即停止，不再检查其子元素。
2. 如果模式包含 `enum` 且该值不在列表中（按 Python `==` 比较），添加 `<path>: value <json.dumps(value)> is not in <json.dumps(enum)>` 并立即停止。
3. 如果类型为 `object`：
   1. 按 `required` 列表顺序遍历每个名称，若它不是该值字典中的键，添加 `<path>/<name>: missing required property`。
   2. 然后按输入顺序遍历该值的每个键：若键在 `properties` 中，在路径 `<path>/<key>` 检查该子值；否则，如果 `additionalProperties` 为 `false`，添加 `<path>/<key>: unexpected property`。若未设置 `additionalProperties: false`，则允许额外的键。
4. 如果类型为 `array` 且模式包含 `items`，按索引顺序在路径 `<path>/<index>` 检查每个元素。

路径采用 JSON Pointer 格式。根值的路径为 `/`，子路径是父路径、斜杠与段名拼接而成。根 `/` 下键 `city` 的子路径为 `/city`。构造段名时，先将 `~` 替换为 `~0`，再将 `/` 替换为 `~1`。

## Input and output

| 名称 | 类型 | 含义 |
|---|---|---|
| `reply_text` | `str` | 单次响应的原始 JSON 正文 |
| `schema` | `dict` | 上述子集中的模式对象 |
| `args` | 任意 JSON 值 | 待校验的值，通常为字典 |
| `schemas` | `dict` | 从工具名称到模式的映射 |

- `parse_tool_calls` 返回由 `dict` 组成的 `list`。
- `validate_args` 返回由 `str` 组成的 `list`。
- `check_reply` 返回由 `(str, list of str)` 元组组成的 `list`。

## Constraints

- 模式嵌套深度最多为 5 层。
- 不要修改模式或参数对象。
- 仅使用 Python 标准库。

## Examples

```python
REPLY = '{"choices": [{"message": {"role": "assistant", "content": null, "tool_calls": [{"id": "call_abc123", "type": "function", "function": {"name": "get_weather", "arguments": "{\\"city\\":\\"Bengaluru\\",\\"units\\":\\"celsius\\"}"}}, {"id": "call_def456", "type": "function", "function": {"name": "get_weather", "arguments": "{\\"city\\":42,\\"units\\":\\"kelvin\\",\\"days\\":3}"}}]}, "finish_reason": "tool_calls"}]}'
WEATHER = {
    "type": "object",
    "properties": {
        "city": {"type": "string"},
        "units": {"type": "string", "enum": ["celsius", "fahrenheit"]},
    },
    "required": ["city", "units"],
    "additionalProperties": False,
}
parse_tool_calls(REPLY)
```

```text
[{'id': 'call_abc123', 'name': 'get_weather', 'arguments': {'city': 'Bengaluru', 'units': 'celsius'}}, {'id': 'call_def456', 'name': 'get_weather', 'arguments': {'city': 42, 'units': 'kelvin', 'days': 3}}]
```

```python
check_reply(REPLY, {"get_weather": WEATHER})
```

```text
[('call_abc123', []), ('call_def456', ['/city: expected string, got integer', '/units: value "kelvin" is not in ["celsius", "fahrenheit"]', '/days: unexpected property'])]
```

```python
USER = {
    "type": "object",
    "required": ["id", "tags"],
    "properties": {
        "id": {"type": "integer"},
        "tags": {"type": "array", "items": {"type": "string", "enum": ["a", "b"]}},
        "score": {"type": "number"},
        "active": {"type": "boolean"},
    },
    "additionalProperties": False,
}
validate_args(USER, {"id": True, "tags": ["a", "c", 3], "score": 1, "extra/x": 1, "active": 1})
```

```text
['/id: expected integer, got boolean', '/tags/1: value "c" is not in ["a", "b"]', '/tags/2: expected string, got integer', '/extra~1x: unexpected property', '/active: expected boolean, got integer']
```
