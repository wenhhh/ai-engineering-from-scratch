---
id: empty-cursor-stops-early
title: 少拉两页就提前结束的分页循环
card: protocols
kind: code-reading
level: 2
roles: [agentic-ai-engineer, ai-developer-relations-engineer]
rounds: [coding, debugging]
tags: [mcp, pagination, cursor, tools-list, code-reading]
minutes: 7
lessons: [phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content]
manuals: []
practice: []
cheatsheet: [mcp-client-transports]
related: [protocols/two-error-layers]
updated: 2026-11-03
---

一个客户端程序使用下面这段分批拉取循环收集 MCP 服务器的工具列表：

```python
tools = []
cursor = None
while True:
    result = call("tools/list", cursor=cursor)
    tools.extend(result["tools"])
    if not result.get("nextCursor"):
        break
    cursor = result["nextCursor"]
```

面对某台服务器时，客户端只拿到了第一页，请求追踪里也只有一条请求。请阅读代码并找出缺陷，然后说出客户端绝不能对游标（cursor）做的另外两件事。

## Short answer

这段循环对游标做了真值判断，但空字符串同样是合法的游标。服务器在第一页后返回了 `""`，真值检查将其判为假，导致循环在发出第二次请求前就中止了。客户端应当只在 `nextCursor` 缺失或为 `null` 时停止，并原封不动地把收到的值回传。此外，客户端也绝不能解码游标，或者比较两个游标的先后顺序。

## Full answer

### 客户端唯一的判断依据

```python
if result.get("nextCursor") is None:
    break
cursor = result["nextCursor"]
```

分页大小和游标格式均由服务器决定。课程中的示例服务器故意在第一页之后返回 `""`，正确的追踪记录应当是一次不带游标的请求，紧跟着一次携带游标 `""` 的请求。

### 游标是不透明的

不要解码游标、不要自增游标、不要拿它和之前的游标比较大小，也不要从中推算页码。服务器可能会对游标签名、将其绑定到某个目录版本，或将其映射到服务端私有状态。这些都是服务器内部实现细节，随时可能无通知变更。无效游标会返回 JSON-RPC 参数无效错误 `-32602`。

### 为什么这个缺陷很关键

工具列表是契约流水线的第一道关卡：发现、准入、调用、执行、消费。客户端一旦漏掉后面的分页，就会向模型暴露残缺的工具目录，甚至错过本该放行或拦截的描述符。在准入阶段开始之前，发现过程必须是确定且完整的。

## Follow-ups

- **Level 2:** 收到的一页中 `nextCursor` 存在，但 `tools` 数组是空的，还要继续吗？ Expected: 要继续；只要 `nextCursor` 存在且不为 `null`，就应当继续分页。
- **Level 2:** 游标看起来像 base64 编码，客户端可以解码跳过中间页吗？ Expected: 不可以；该值是不透明的，服务器可能对其签名或将其绑定到特定目录版本。
- **Level 3:** 服务器应该在游标里放什么，才能防止客户端滥用？ Expected: 放入经过签名或服务端映射的令牌，并在需要时绑定目录版本；遇到无效或过期游标时以 `-32602` 拒绝。
- **Level 4:** 哪些证据能够证明网关完成了完整的分页发现？ Expected: 完整的分页请求追踪、已准入与被拒绝的描述符集合，以及重复调用返回相同逻辑顺序的校验记录。

## Wrong answers

- "空字符串就代表没有下一页了。" 空字符串是合法游标，只有字段缺失或为 `null` 才标志着循环结束。
- "解析游标来计算当前页码。" 游标格式归服务器所有，可能是签名数据或服务端私有状态。
- "把新游标和旧游标做比较以检测死循环。" 客户端绝不能对游标进行顺序比较。

## Taught in

[MCP 工具契约与内容课程](../../../phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/)展示了双请求的游标追踪记录以及不透明游标规则。
