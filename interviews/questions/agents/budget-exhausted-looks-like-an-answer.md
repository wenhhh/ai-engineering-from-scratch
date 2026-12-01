---
id: budget-exhausted-looks-like-an-answer
title: 阅读循环：达到轮次上限时调用方会收到什么
card: agents
kind: code-reading
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, debugging]
tags: [agent-loop, turn-budget, code-reading, return-type]
minutes: 8
lessons: [phases/14-agent-engineering/01-the-agent-loop, phases/19-capstone-projects/20-agent-harness-loop-contract]
manuals: []
practice: []
cheatsheet: [agent-harness]
related: [agents/the-agent-loops-forever]
updated: 2026-11-03
---

阅读下面这个玩具智能体循环中的 `run` 方法。调用方会把返回的字符串直接作为答案展示给用户。这个契约有什么问题，你会如何修改它？

```python
def run(self, user_message: str) -> str:
    self.history.append(Turn(kind="user", content=user_message))
    for step in range(self.max_turns):
        reply = self.llm.respond(self.history)
        if reply["kind"] == "finish":
            self.history.append(Turn(kind="final", content=reply["content"]))
            return reply["content"]
        thought = reply.get("thought", "")
        self.history.append(Turn(kind="thought", content=thought))
        call = ToolCall(name=reply["action"], args=reply.get("args", {}))
        observation = self.tools.dispatch(call)
        self.history.append(Turn(kind="action", content=call.name, tool_call=call, observation=observation))
    self.history.append(Turn(kind="final", content="budget exhausted"))
    return "budget exhausted"
```

## Short answer

该方法在正常完成与触及上限两种情况下都只返回一个普通字符串，因此调用方无法区分真正的结果和中途受限的运行。文本 `budget exhausted` 会像模型回答一样直接展示给用户。修复方式是返回一个带终止原因的类型化结果对象，或者像运行框架契约那样让出控制权，由调用方决定追加预算还是停止执行。

## Full answer

### 这段代码做了什么

循环最多执行 `max_turns` 次迭代。每次迭代向模型请求一次回复。如果回复类型是 `finish`，就结束运行并返回其内容。其他任何回复都被视为一次动作：循环记录思考过程、分发工具调用并追加观察结果。当循环用完所有迭代次数后，它会追加一条内容为 `budget exhausted` 的最终轮次，并直接返回这段文本。

### 存在的三个问题

1. **两种结果共用同一种返回类型。** 正常完成和达到上限都返回 `str`。调用方没有任何字段可供判断。任何把返回值直接展示给用户的代码，都会把上限提示当作最终答案输出。
2. **到达上限即成死路。** 中间状态都保存在 `self.history` 中，但没有任何信号告诉调用方这次运行还可以继续。运行框架契约把预算耗尽视为一次让渡：它会发出 `budget.warn` 事件，触发 `on_budget_exceeded` 钩子，并返回一个带原因的拉取请求。调用方检查状态后可调用 `resume` 继续执行。
3. **既无动作也无完成标识的回复会导致崩溃。** 代码对所有非 `finish` 回复都直接读取 `reply["action"]`。如果模型直接用自然语言作答而没有发起工具调用，就会抛出 `KeyError`。课程将「没有工具调用的回复」列为一种正常的停止条件。

### 应做的修改

返回一个小型结果对象，其中包含最终文本、停止原因（例如 `finished`、`budget` 或 `no_tool_call`）以及已运行轮次。在结果对象中保留历史记录引用，以便调用方恢复或交接。将没有动作的回复视为正常停止，而非错误。让预算仅作为本次调用的上限，把后续如何处理的决定权交给调用方。

## Follow-ups

- **Level 2:** 这段代码中的观察结果格式化逻辑在哪里？ Expected: 在 `tools.dispatch` 内部，它会对未知工具、错误参数或异常返回一条错误字符串，保证模型每次都能收到字符串反馈。
- **Level 2:** 当工具抛出异常时，模型在下一轮会看到什么？ Expected: 会看到一条以 `error:` 开头、包含异常类型和错误信息的观察结果，从而让模型能够自行修正调用。
- **Level 3:** 运行框架在因预算暂停之后，如何知道恢复时应该回到哪个状态？ Expected: 它会在暂停前记录上一个状态，在恢复时重置计数器，并从该记录重新进入执行中或反思状态。
- **Level 3:** 运行框架的哪一项特性使得保存的轨迹无需模型即可重放？ Expected: 状态机是确定性的，因此同一份事件日志重放后一定会重新进入相同的状态。

## Wrong answers

- "在到达上限时返回空字符串，调用方自然会处理。" 空字符串依然是字符串，调用方依然没有可供判断的原因码。
- "在到达上限时直接抛出异常。" 已有历史记录依然是有价值的中间成果，抛出异常会迫使调用方从零重跑而无法恢复。
- "把最大轮次设得足够高，让它永远不会触及上限。" 设定上限正是为了拦截无法收敛的运行，一味调高上限只会让失控运行持续更久。

## Taught in

[智能体循环课程](../../../phases/14-agent-engineering/01-the-agent-loop/)给出了这段循环实现，而[智能体运行框架循环契约](../../../phases/19-capstone-projects/20-agent-harness-loop-contract/)用可供调用方恢复的拉取点（pull point）替代了纯字符串返回。
