# interrupt 与恢复

> `interrupt` 会保存当前运行并将问题返回给调用方，而 `Command(resume=...)` 则会带着回答，从暂停节点的第一行重新开始运行。

你在图里加了一个人工审批节点：节点先写一条日志，再询问人工是否批准，最后记录审批结论。然而人工给出答复后，日志里却出现了两条一样的记录——节点并没有从询问的那一行接着往下跑，而是从它的第一行重新运行了一遍。

读完本节后，你将能够使用 `interrupt` 暂停节点、使用 `Command(resume=...)` 恢复它、分辨哪些代码会运行两次，并避开四种常见的暂停与恢复陷阱。

## 提出问题的节点 {#s-interrupt-and-resume-a-node-that-asks-a-question}

**中断（Interrupt）：** 在节点内部调用 `interrupt(value)`。它会中止当前运行、保存检查点，并将 `value` 作为问题返回给调用方。

捕获套件中的图有两个节点：`write` 负责拟定草稿，`review` 负责请求批准；列表 `runs` 用于记录节点执行到的每一行：

```listing
title: review 节点实现
source: capture/s_persist.py
lang: python
---
    def review(state):
        runs.append("review before interrupt")
        answer = interrupt({"question": "Approve this draft?", "draft": state["draft"]})
        runs.append(f"review after interrupt: {answer}")
        return {"verdict": "approved" if answer == "yes" else f"rejected: {answer}"}
```

该图配备了 `InMemorySaver` 检查点器。搭配 `version="v2"` 首次调用 `invoke` 后，结果返回了一个中断，状态也标明下一步将运行 `review`：

```listing
title: 运行暂停时返回的中断与状态
source: capture/out/32-interrupt-resume.txt
lang: json
note: state 块已节略，仅保留 next 键。
---
interrupts:
[
  {
    "value": {
      "question": "Approve this draft?",
      "draft": "Ship v2 on Friday."
    },
    "id": "<hex-1>",
    "response_schema": null
  }
]

state:
{
  "next": [
    "review"
  ],
```

传入中断的值必须可 JSON 序列化 {{docs oss/python/langgraph/interrupts}}。如果使用默认版本的 `invoke`，所有中断会放在返回字典的 `__interrupt__` 键下 {{docs oss/python/langgraph/interrupts}}。

## 恢复时会从节点顶部重跑 {#s-interrupt-and-resume-the-resume-runs-the-node-from-its-top}

**恢复（Resume）：** 在暂停所在同一线程上调用 `invoke` 或 `stream`，并以 `Command(resume=value)` 作为输入。此前的 `interrupt` 调用将直接返回 `value`。

传入 `"yes"` 恢复后，运行以 `approved` 结论顺利结束。节点执行日志清楚展现了实际跑过的代码行：

```listing
title: 节点实际到达过的代码行
source: capture/out/32-interrupt-resume.txt
lang: json
---
node runs:
[
  "write",
  "review before interrupt",
  "review before interrupt",
  "review after interrupt: yes"
]
```

`write` 只运行了一次，因为它在暂停之前就已经完成；而 `review` 运行了两次，写在 `interrupt` 之前的那行日志在两次运行中都执行了。官方文档的 interrupts 页面也说明了同样的机制：运行时会从头重新启动该节点 {{docs oss/python/langgraph/interrupts}}。[图](#fig-6-4)绘制了这两次调用的流程。

```figure
id: fig-6-4
kind: sequence
title: 一次中断与一次恢复
claim: 恢复会从 review 的第一行重新执行，因此 interrupt 之前的代码运行了两次，而 write 不会重跑。
caption: 从上到下按行阅读。青绿色箭头表示检查点，琥珀色行表示暂停，下半部分各行属于恢复阶段，右侧一列为实际执行的节点代码日志。数据源自 capture/out/32-interrupt-resume.txt。
```

因此，写在 `interrupt` 之前的所有代码都必须保证多次运行也是安全的。文档要求将中断之前的副作用做成幂等的 {{docs oss/python/langgraph/interrupts}}；更稳妥的做法是把副作用移到 `interrupt` 之后，或者放进审批节点之前的独立前置节点里。

## 同一个节点中的两个问题 {#s-interrupt-and-resume-two-questions-in-one-node}

一个节点内部可以多次调用 `interrupt`。捕获套件中的一个节点先后询问标题与正文：首次运行返回标题问题；传入 `"Release"` 恢复后，节点从头执行，第一个 `interrupt` 直接返回 `"Release"`，随后第二个 `interrupt` 在正文问题处再次暂停运行；传入 `"Friday"` 恢复后，节点最终拼出草稿 `Release: Friday` 并结束。

LangGraph 通过 `interrupt` 在节点内的调用顺序（位置）来一一匹配答案，因此文档警告切勿在不同运行之间跳过或重排 `interrupt` 调用，也不要把 `interrupt` 放进 `while True` 循环里 {{docs oss/python/langgraph/interrupts}}。自 `langgraph` 1.2.20 起，同一任务中的每次 `interrupt` 都拥有自己独立的 ID（源自 `langgraph` 1.2.20 发布说明，此处未在源码中复核）。捕获套件也为这两个问题分别记录下了不同的 ID。

## 带模式校验的回答 {#s-interrupt-and-resume-an-answer-with-a-schema}

`interrupt` 支持接收 `response_schema` 参数。传入 Pydantic 模型后，LangGraph 会在把回答交给节点之前先做校验。捕获套件使用字段 `approve` 为布尔值的 `Verdict` 模式提问，当恢复时传入 `{'approve': 'maybe'}`，系统立即抛出校验错误：

```listing
title: 被模式校验拒绝的回答
source: capture/out/32-interrupt-resume.txt
lang: text
note: pydantic 的帮助提示行已节略。
---
raised pydantic_core._pydantic_core.ValidationError: 1 validation error for Verdict
approve
  Input should be a valid boolean, unable to interpret input [type=bool_parsing, input_value='maybe', input_type=str]
```

抛错之后，运行依然稳稳停在 `typed` 节点处等待；紧接着传入合法回答 `{'approve': True}`，运行就顺利结束了。也就是说，非法回答不会破坏挂起的暂停状态，调用方可以直接重新提交。此外，中断对象中还附带了 `Verdict` 的 JSON Schema，前端界面可以直接据此动态生成表单。

## 必须掌握的四种边缘情况 {#s-interrupt-and-resume-four-cases-to-know}

**无检查点器时调用 interrupt。** `interrupt` 的文档字符串声明必须配备检查点器 {{code libs/langgraph/langgraph/types.py}}。然而捕获套件在没有配置检查点器的情况下编译了双问题图并调用 `invoke`，结果并没有报错，而是直接返回了输入状态与中断对象：

```listing
title: 未配置检查点器时的 interrupt 返回结果
source: capture/out/32-interrupt-resume.txt
lang: json
---
returned:
{
  "value": {
    "draft": "",
    "verdict": "",
    "edits": []
  },
  "interrupts": [
    {
      "value": "Title?",
      "id": "<hex-5>",
      "response_schema": null
    }
  ]
}
```

但实际上没有任何地方保存这次暂停，因此根本无法恢复。若在无检查点器的图上调用 `Command(resume=...)`，则会抛出 `RuntimeError`：`Cannot use Command(resume=...) without checkpointer` {{code libs/langgraph/langgraph/pregel/_loop.py}}。捕获套件尚未录制该报错，相关捕获将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

**恢复一个并未在等待的线程。** 捕获套件向已经结束的审阅线程发送了 `Command(resume='x')`。该调用没有抛出任何异常，而是直接返回了已完成的状态与空的中断列表，且没有任何节点运行：

```listing
title: 恢复一个已结束线程的返回值
source: capture/out/32-interrupt-resume.txt
lang: json
---
returned:
{
  "value": {
    "draft": "Ship v2 on Friday.",
    "verdict": "approved",
    "edits": []
  },
  "interrupts": []
}
```

回答 `x` 就这样石沉大海，调用方却收不到任何提示。因此在发送恢复请求之前，请先调用 `get_state`，确认 `next` 中存在待执行节点，且 `tasks` 中确实挂着中断。

**过期的回答。** 针对一个已经被某次恢复消费过的中断再次发送回答时，系统默认也会照收不误并静默忽略。LangGraph 其实支持通过严格恢复模式来拒绝它，但在当前固定版本中，唯一的开关是内部配置键 `__pregel_strict_resume` {{code libs/langgraph/langgraph/_internal/_constants.py}}，而且该过期检查仅在使用“按中断 ID 映射的恢复字典”时才生效 {{code libs/langgraph/langgraph/pregel/_loop.py:1037-1063}}。由于键名以 `__pregel` 开头，请将其视为私有实现，切勿在业务中依赖它。

**我们实测了**这两种模式：环境为 x86 服务器虚拟机，搭配 Qwen3 4B，每种情况运行 3 次，每一步都在使用 `SqliteSaver` 的新进程中启动。处于 `per_call` 模式的智能体一次性发起了两个需要审批的工具调用：第一次恢复按中断 ID 批准了其中一个调用，第二次恢复则原封不动地重发了同一个回答。开启 `__pregel_strict_resume` 后，第二次恢复在 3 次中有 3 次抛出了 `UnknownInterruptError: Unknown or already-consumed interrupt`。

而在未开启该开关时，第二次恢复在 3 次中有 3 次既不报错也不执行任何操作；在所有运行中，`send_email` 都只运行了一次，模型也只调用了一次。

**NodeInterrupt。** 旧代码有时会在节点里抛出 `NodeInterrupt`。该类在当前固定版本中已被弃用，其警告信息会引导你改用 `interrupt` {{code libs/langgraph/langgraph/errors.py}}。

```takeaways
- 确保 interrupt 之前的代码可安全重跑，或将其拆到前置节点中。
- 在暂停所在的同一 thread_id 上使用 Command(resume=...) 恢复运行。
- 使用 interrupt 前务必先用检查点器编译图。
- 发送恢复请求前，先检查 get_state().next 及其中的中断信息。
- 当答案来自用户界面时，为 interrupt 配置 response_schema。
- 保持节点内多次 interrupt 调用的顺序在每次运行中完全一致。
```

Sources: capture/s_persist.py, capture/out/32-interrupt-resume.txt; capture/lab/summary/approvals-x86.json, capture/lab/T07-approvals-x86/01-cases.jsonl; libs/langgraph/langgraph/types.py、libs/langgraph/langgraph/errors.py、libs/langgraph/langgraph/pregel/_loop.py 与 libs/langgraph/langgraph/_internal/_constants.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/interrupts）。
