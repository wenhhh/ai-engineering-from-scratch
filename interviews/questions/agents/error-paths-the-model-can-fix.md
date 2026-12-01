---
id: error-paths-the-model-can-fix
title: 阅读注册表：调用失败时模型会收到什么
card: agents
kind: code-reading
level: 2
roles: [agentic-ai-engineer, ai-developer-relations-engineer]
rounds: [coding, screen]
tags: [tool-registry, json-schema, validation, json-pointer, self-correction]
minutes: 10
lessons: [phases/19-capstone-projects/21-tool-registry-schema-validation]
manuals: []
practice: [tool-call-parser]
cheatsheet: [tool-calling]
related: [agents/five-parts-of-an-agent-loop]
updated: 2026-11-03
---

某个工具使用以下模式（schema）完成注册，而模型发送了下面四组参数。请分别说明注册表针对每组参数会返回什么，以及返回结果的结构为什么对模型很重要。

```python
registry.register(
    name="db.get_user",
    schema={
        "type": "object",
        "required": ["id"],
        "properties": {
            "id": {"type": "integer"},
            "fields": {"type": "array", "items": {"type": "string", "enum": ["id", "name", "email"]}},
        },
    },
    handler=get_user,
)
cases = [
    {"id": 42, "fields": ["id", "name"]},
    {"id": "forty-two"},
    {"fields": ["id"]},
    {"id": 1, "fields": ["id", "phone"]},
]
```

## Short answer

第一组参数通过校验并返回一个 Ok 结果。第二组在 `/id` 处返回一条关键字为 `type` 的错误，因为字符串不是整数且校验器从不做隐式类型转换。第三组在 `/id` 处返回一条关键字为 `required` 的错误，因为缺少必填属性。第四组在 `/fields/1` 处返回一条关键字为 `enum` 的错误，因为 `phone` 不在允许值范围内，而该路径精确指向了出错的元素，使模型能够在下一次调用中直接修正这一个值。

## Full answer

### 遍历校验过程

校验器根据 `type` 进行分派。对于对象，它先检查 `required`，再逐个遍历带有模式的属性。对于数组，它使用 `items` 模式遍历每个元素，并将索引追加到路径中。一旦发生类型不匹配，校验器就会在该节点停止继续深入并只报告一条错误，这样错误的类型就不会在其下方引发一连串级联报错。

| 用例 | 结果 | 路径 | 关键字 |
|---|---|---|---|
| `{"id": 42, "fields": ["id", "name"]}` | `Ok` | | |
| `{"id": "forty-two"}` | 一条错误 | `/id` | `type` |
| `{"fields": ["id"]}` | 一条错误 | `/id` | `required` |
| `{"id": 1, "fields": ["id", "phone"]}` | 一条错误 | `/fields/1` | `enum` |

### 为什么路径本身就是核心产品

模型读路径指针比读自然语言长句更可靠。如果错误明确指出邮件字段期望字符串，并附上路径 `/user/email`，模型在一次往返内就能修好。而只说「参数无效」的文本消息则会白白浪费一轮去猜测错在哪里。这些路径遵循 JSON Pointer 格式：以斜杠分隔的属性名和数组索引，并在段内对 `~` 和 `/` 做转义。

### 校验器拒绝做的三件事

- 不做类型强制转换。字符串 `"42"` 无法通过整数或数字模式。一旦模型学会字符串也能蒙混过关，它就会在所有地方都传字符串。
- 不直接调用处理函数。模式是数据而处理函数是代码，把两者混在一起会让校验逻辑散落进处理函数内部并逐渐漂移。
- 不充当安全边界。即便参数校验通过，处理函数依然可能行为异常。超时与沙箱隔离由分发器负责，注册表只负责数据结构形状。

### 注册卫生规范

除非调用方显式传入 `override=True`，否则 `register` 会拒绝注册表中已经存在的同名工具。代码库的两个部分注册同一个名称属于生产环境中可能要花一周才查出的隐蔽缺陷，因此默认行为应当是直接抛错。

## Follow-ups

- **Level 2:** 模型发送了 `{"id": true}`，会发生什么？ Expected: 会在 `/id` 报类型错误，因为即使宿主语言允许，校验器仍将布尔值视为非整数。
- **Level 2:** 为什么类型不匹配时要在该节点停止向下遍历？ Expected: 当父节点类型本身就错了时，子节点校验毫无意义，一条清晰的错误远胜过由同一个失误引发的一堆错误列表。
- **Level 3:** 如果模式中使用了 `oneOf`，`register` 会怎么做？ Expected: 它会直接抛出异常，因为注册表只支持八个关键字子集，并在注册时拒绝任何超出该子集的内容。
- **Level 3:** 当工具目录超过五十个且模式开始重复时，最先应添加哪两项扩展？ Expected: 引用本地定义块的 `$ref`，以及用于严格约束结构形状的 `additionalProperties: false`。

## Wrong answers

- "只返回一条参数无效的消息，让模型自己重试。" 没有路径的重试全靠猜测，而精确路径能让模型在一次往返内修好调用。
- "把字符串强转成数字，因为模型意图很明显。" 强制转换会让模型以为模式只是参考建议，下一次它就会把字符串传到没有强转逻辑的地方。
- "校验通过就说明调用这个工具是安全的。" 校验只检查数据结构形状，处理函数本身仍可能出问题，因此超时控制和沙箱隔离属于分发器的职责。

## Taught in

[工具注册表课程](../../../phases/19-capstone-projects/21-tool-registry-schema-validation/)构建了这个注册表、八关键字校验器以及路径指针。
