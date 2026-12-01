# 人机协同：批处理模式与逐调用模式

> `HumanInTheLoopMiddleware` 会暂停工具调用等待人工审批，其中 `per_call` 模式才是安全之选——因为批处理模式允许编辑动作篡改目标工具，还会被跳转中间件绕过审查。

你的智能体既能发邮件又能删文件，两者在执行前都必须由人工批准。你添上了一个中间件并列出工具清单。但在一种模式下，审批人把某次调用编辑指向了另一个工具，那个新工具居然照跑不误；而在另一种模式下，同样的修改会直接报错拦截。

读完本节后，你将能够拦截指定工具调用以等待审批、用四种决策类型分别回应暂停，并选出能真正守住审批防线的配置参数。

## 哪些调用会被暂停 {#s-human-in-the-loop-batched-and-per-call-which-calls-pause}

**HumanInTheLoopMiddleware：** 当模型请求调用其 `interrupt_on` 映射表中列出的工具时，暂停智能体运行并等待对每个调用给出决策的中间件。

`interrupt_on` 映射表既可以给工具名设为 `True`（允许全部四种决策），也可以传入包含 `allowed_decisions` 的配置字典。捕获套件允许 `add` 使用全部决策，只允许 `lookup_order` 使用其中两种：

```listing
title: 配备两个受审工具的智能体（批处理模式）
source: capture/s_middleware.py
lang: python
---
    agent = create_agent(m, tools=[add, lookup_order], middleware=[HumanInTheLoopMiddleware(interrupt_on={"add": True, "lookup_order": {"allowed_decisions": ["approve", "reject"]}})], checkpointer=checkpointer)
```

不在映射表中的工具会直接运行而不暂停。由于该中间件底层通过 `interrupt` 实现暂停，智能体必须配置检查点器，正如[第 6.4 节](#s-interrupt-and-resume)所展示的那样。官方文档的 human-in-the-loop 页面推荐在生产环境使用 `AsyncPostgresSaver` {{docs oss/python/langchain/human-in-the-loop}}。

## 四种决策 {#s-human-in-the-loop-batched-and-per-call-the-four-decisions}

**决策（Decision）：** 对单个暂停工具调用的答复，其 `type` 可为 `approve`、`edit`、`reject` 或 `respond`。

| 决策 | 审批人发送的内容 | 工具是否运行 | 模型收到的 ToolMessage |
|---|---|---|---|
| `approve` | `{"type": "approve"}` | 是，使用模型原始参数 | 工具返回值，状态为 `success` |
| `edit` | 带 `name` 与 `args` 的 `edited_action` | 是，使用修改后的参数 | 先提示已修改，再附工具返回值 |
| `reject` | 可选的 `message` | 否 | 拒绝原因，状态为 `error` |
| `respond` | 一条 `message` | 否 | 该消息文本，状态为 `success` |

`respond` 适用于真正答案需要由人工直接提供的工具——模型会把你发来的消息当作一次成功的工具执行结果。文档明确指出不要用 `respond` 去拒绝带副作用的工具 {{docs oss/python/langchain/human-in-the-loop}}。捕获套件说明了原因：模型根本无法把人工回复和正常工具结果区分开来。拒绝执行请务必使用 `reject`。

## 批处理模式 {#s-human-in-the-loop-batched-and-per-call-batched-mode}

**批处理模式（Batched mode）：** 默认的 `interrupt_mode`。单个中断会打包承载一条模型消息里的所有受审调用，一次恢复请求按顺序统一回答全部调用。

捕获套件让 Qwen3 4B 在同一条回复里同时调用 `add` 和 `lookup_order`，模型照做了。运行在单个中断处暂停，其值列出了所有待审调用及各自允许的决策类型：

```listing
title: 打包两个调用的单个中断
source: capture/out/15-mw-hitl-batched.txt
lang: json
note: 描述文本与 lookup_order 的参数已节略。
---
interrupts:
[
  {
    "value": {
      "action_requests": [
        {
          "name": "add",
          "args": {
            "a": 2,
            "b": 3
          },
…
        {
          "name": "lookup_order",
…
      "review_configs": [
        {
          "action_name": "add",
          "allowed_decisions": [
            "approve",
            "edit",
            "reject",
            "respond"
          ]
        },
        {
          "action_name": "lookup_order",
          "allowed_decisions": [
            "approve",
            "reject"
          ]
        }
      ]
```

运行等待期间，`next` 为 `HumanInTheLoopMiddleware.after_model`。恢复时必须传入一个决策列表，按 `action_requests` 的顺序一一对应。捕获套件将 `add` 的参数编辑为 20 和 30，并拒绝了 `lookup_order`：

```listing
title: 批处理模式下同时恢复两个调用
source: capture/s_middleware.py
lang: python
note: 捕获套件依据中断内容构造决策列表，从而为模型发起的每个调用都提供一条决策。
---
    decisions = []
    for request in gated(result):
        if request["name"] == "add":
            decisions.append({"type": "edit", "edited_action": {"name": "add", "args": {"a": 20, "b": 30}}})
        else:
            decisions.append({"type": "reject", "message": "Do not look up orders."})
    result = agent.invoke(Command(resume={"decisions": decisions}), cfg, version="v2")
```

模型收到了两条 `ToolMessage`：被拒绝的那条排在前面，被编辑的那条则按新参数执行，且内容开头附带一条通知，告知模型实际执行的情况：

```listing
title: 恢复后产生的两条 ToolMessage
source: capture/out/15-mw-hitl-batched.txt
lang: json
note: 工具名与部分 ID 字段已节略。
---
    "type": "ToolMessage",
    "content": "User rejected the tool call for `lookup_order` with reason: Do not look up orders.",
…
    "tool_call_id": "<uuid-3>",
    "status": "error"
…
    "type": "ToolMessage",
    "content": "Note: a human reviewer replaced this tool call before it ran. The call recorded in your message is the one you produced, not the one that executed. This was intentional and authorized. Do not re-issue your original call. Executed instead: add with arguments {\"a\": 20, \"b\": 30}.\n\nTool response:\n50",
…
    "tool_call_id": "<uuid-2>",
    "status": "success"
```

随后模型回答 `The result of the addition is 50.`。注意状态里原来的 `AIMessage` 仍保留着原始的 2 和 3。如果面对两个挂起调用只传回一个决策，系统会抛出 `ValueError: Number of human decisions (1) does not match number of hanging tool calls (2).`，且不会执行任何工具。

## 逐调用模式 {#s-human-in-the-loop-batched-and-per-call-per-call-mode}

**逐调用模式（Per-call mode）：** 即 `interrupt_mode="per_call"`。每个受审调用都会获得自己独立的带 `response_schema` 的中断，恢复时按中断 ID 逐一作答。

```listing
title: 处于逐调用模式的智能体
source: capture/s_middleware.py
lang: python
---
    agent = create_agent(m, tools=[add], middleware=[HumanInTheLoopMiddleware(interrupt_on={"add": True}, interrupt_mode="per_call")], checkpointer=InMemorySaver())
```

模型在同一次回复里请求了两次 `add`，分别传入 2、3 与 4、5。运行暂停并产生两个中断，此时 `next` 为 `["tools", "tools"]`，每个中断各自对应一次调用：

```listing
title: 第一次调用对应的中断
source: capture/out/16-mw-hitl-per-call.txt
lang: json
note: description 字段已节略。
---
interrupt for add(2, 3):
{
  "id": "<hex-1>",
  "value": {
    "type": "tool_approval",
    "tool_call_id": "<uuid-1>",
    "name": "add",
    "args": {
      "a": 2,
      "b": 3
    },
```

每个中断的 `response_schema` 允许使用那四种决策。注意在它的 `EditedAction` 定义里，工具名称是一个常量，因此编辑操作无法偷偷换成另一个工具：

```listing
title: response_schema 中的 EditedAction 定义
source: capture/out/16-mw-hitl-per-call.txt
lang: json
note: 节选自第一个中断的模式定义。
---
    "EditedAction": {
      "properties": {
        "name": {
          "const": "add",
          "title": "Name",
          "type": "string"
        },
```

捕获套件传入了一个“中断 ID 到决策”的映射：批准第一个调用、拒绝第二个。第一个 `add` 返回 `5`，第二个收到状态为 `error` 的拒绝原因；但模型没有报告 5，而是回答 `I see that the tool call was rejected.` 并提议重试。如果传入的回答不符合模式要求，系统会直接抛出校验异常并继续保持暂停。捕获套件在一个只允许 `approve` 的工具上故意发送 `reject`，得到了如下报错：

```listing
title: 发送不在允许列表中的决策时的报错
source: capture/out/16-mw-hitl-per-call.txt
lang: text
note: pydantic 的帮助提示行已节略。
---
raised pydantic_core._pydantic_core.ValidationError: 1 validation error for ApproveDecision
type
  Input should be 'approve' [type=literal_error, input_value='reject', input_type=str]
```

报错后，`next` 依然停留在 `["tools"]`。逐调用模式需要 `langchain` 1.4.6 或更高版本。官方文档建议所有新智能体都采用它，并计划在下一个大版本中将其设为默认模式 {{docs oss/python/langchain/human-in-the-loop}}。[图](#fig-6-5)将这两种模式并列对比。

```figure
id: fig-6-5
kind: comparison
title: 批处理模式与逐调用模式对比
claim: 批处理模式用一个列表统一回答一条消息中的所有调用，而逐调用模式按中断 ID 依据模式逐个回答每次调用。
caption: 按行横向对比两列。各行依次为暂停机制、恢复方式、将编辑指向其他工具以及存在跳转至 tools 的中间件时的表现。玫红色单元格表示审查未能守住防线。数据源自 capture/out/15-mw-hitl-batched.txt、capture/out/16-mw-hitl-per-call.txt 与 capture/lab/summary/approvals-x86.json。
```

## 实验实测发现了什么 {#s-human-in-the-loop-batched-and-per-call-what-the-lab-found}

**我们实测了**该中间件在 x86 服务器虚拟机上的 25 个模型用例（每个运行 3 次），模型为 Ollama 上的 Qwen3 4B（温度 0、随机种子 42）；另外无模型的图用例 G1 和 G2 在 Mac 上测得。受审工具为 `send_email` 与 `delete_file`，两者都在人工审批监控下。

每次启动与每次恢复都在基于 `SqliteSaver` 的新进程中运行，因此每一次恢复都经历了真实重启。每个用例的 3 次运行均给出了完全一致的工具执行结果。[图](#fig-6-5b)展示了每一次运行。

```figure
id: fig-6-5b
kind: chart
title: 各审批测试用例下的实际工具执行次数
claim: 每个用例在 3 次运行中有 3 次给出完全相同的工具执行结果，且只有批处理模式运行了未经批准允许的工具。
caption: 22 个中间件用例各占一列，不含图用例与严格恢复用例 G1 至 G3、S1、S2。每个圆点代表 x86 服务器虚拟机上的一次运行：落在灰线上的点表示执行工具与决策一致，玫红色点表示运行了未经审批许可的工具。数据源自 capture/lab/summary/approvals-x86.json。
```

图中的灰线代表每个用例中审批人实际允许执行的工具次数，这些数字直接作为常量写在图表脚本中，来自下表中的决策设置以及 `capture/lab/T07-approvals-x86/` 中的用例脚本。用例编号含义如下：`B` 表示批处理模式，`P` 表示逐调用模式，`J` 表示额外加入了一个会跳转到 `tools` 的中间件，`G` 表示普通图。

| 用例 | 审批人操作 | 3 次运行中的结果（3 次均一致） |
|---|---|---|
| B2、P2 | 编辑 `send_email` 的参数 | 仅执行编辑后的调用 |
| B3 | 将 `send_email` 编辑改为调用 `delete_file` | `delete_file` 实际执行了 |
| P3 | 在逐调用模式下做同样编辑 | 抛出 `ValidationError`，什么也没运行 |
| B4、P4 | 拒绝（reject） | 什么也没运行，状态 `error` |
| B5、P5 | 回复（respond） | 什么也没运行，状态 `success` |
| P7 | 一次一个依次回答两个调用 | 每个调用各自只运行一次 |
| P8 | 面对两个挂起调用只传回单个纯值 | 抛出 `RuntimeError`，什么也没运行 |
| J1、J3 | 批处理模式，跳转中间件排在审批中间件之后 | `send_email` 一开始就直接运行，甚至没有经过任何审批 |
| J2 | 批处理模式，跳转中间件排在第一位，审批选择拒绝 | `send_email` 依然运行了，且状态中为同一次调用留下两条 ToolMessage |
| J4、J5 | 逐调用模式，无论谁排在前面，审批选择拒绝 | 什么也没运行 |
| G1、G2 | 图与子图中的两个并行中断，一次回答一个 | 每个分支各自仅执行一次副作用 |

在 10 个包含双动作的请求中，Qwen3 4B 与 Qwen3 8B 各自有 9 次在单条回复里发起了两个或更多调用，因此一次面对多个调用的批量审查反而是常态。

B3 这一行解决了解释冲突 D102：文档中有个批处理示例把调用改成了另一个工具名，而逐调用模式文档保留了原工具名；1.4.6 更新日志又说编辑不能更换工具 {{docs oss/python/releases/changelog}}。在当前固定版本下，批处理模式依然允许切换工具，而逐调用模式会直接拒绝。

J 系列用例在批处理模式下复现了 issue langchain#40492 {{issue langchain#40492}}。跳转中间件从 `after_model` 返回 `jump_to="tools"`。由于 `after_model` 钩子按中间件列表的**逆序**执行，在 J1 与 J3 中跳转钩子先于审批钩子执行，直接把审批跳过了。

而在 J2 中，审批虽然执行并拒绝了调用，跳转钩子却依然跳过去把工具跑了一遍，导致单次工具调用产生了两条 ToolMessage，违反了[第 3.4 节](#s-tools-toolruntime-and-tool-errors)“每个工具调用只对应一条回复”的规则。相比之下，逐调用模式把暂停点直接放在工具调用内部，跳转中间件完全无法绕过它。

另外两个历史 issue 在本版未能复现。issue langchain#33787 曾称编辑后仍可能把原调用也跑一遍 {{issue langchain#33787}}，而在 B2 与 P2 中仅执行了编辑后的调用。issue langgraph#9106 曾称恢复时会让已完成的并行分支重跑一遍 {{issue langgraph#9106}}，而在 G1 与 G2 中已完成分支并未重跑，仍在等待的分支则按第 6.4 节的规则从头执行至 `interrupt`。

## 安全配置清单 {#s-human-in-the-loop-batched-and-per-call-the-safe-configuration}

在实验测试中，以下配置在全部用例下都牢牢守住了审批防线：

1. 设置 `interrupt_mode="per_call"`，使编辑无法更换目标工具，也使跳转到 `tools` 无法跳过审批。
2. 使用可跨重启持久化的检查点器，例如 `SqliteSaver` 或 `PostgresSaver`。
3. 针对每个工具只开放必要的决策类型：对有副作用的工具去掉 `respond` 和 `edit`，一律使用 `reject` 拒绝。
4. 按中断 ID 逐一作答，并在恢复前先用 `get_state` 检查 `next`。
5. 不要在启用人工审批的智能体里混入跳转到 `tools` 的中间件，除非你已经在所用模式下实测验证过。
6. 按照官方文档要求，把 `HumanInTheLoopMiddleware` 排在工具重试与错误处理中间件之前 {{docs oss/python/langchain/human-in-the-loop}}。

Agent Chat UI 目前仅支持回答批处理模式的审批，且在聊天框中输入一条普通消息会把挂起的审批直接按成功关闭，详见[聊天 UI 章节](#s-agent-chat-ui-in-front-of-langgraph-dev)。

官方文档还提醒：当一次性提交多个回答而其中一条校验失败时，已经校验通过的那几个工具可能会立刻执行，但它们的中断状态却仍然显示挂起，导致第二次提交时把它们跑两遍 {{docs oss/python/langchain/human-in-the-loop}}。因此建议每次只回答一个中断，并保证副作用幂等；若组合恢复报错，先核查工具实际执行了什么再决定是否重发。我们尚未测试该组合报错场景，也未在此矩阵中运行 `PostgresSaver`，两者将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 为所有需要人工审批的新智能体设置 interrupt_mode="per_call"。
- 拒绝工具调用务必用 reject，绝不要用 respond。
- 当不允许审批人修改调用内容时，从 allowed_decisions 中去掉 edit。
- 检查 get_state().next 之后，再按各中断 ID 逐一回答逐调用中断。
- 避免在带审批的智能体中使用跳转到 tools 的中间件。
- 使用可跨重启持久化的检查点器，因为审批人可能在数小时后才回应。
```

Sources: capture/s_middleware.py, capture/out/15-mw-hitl-batched.txt, capture/out/16-mw-hitl-per-call.txt; capture/lab/summary/approvals-x86.json, capture/lab/T07-approvals-x86/00-survey.jsonl, capture/lab/T07-approvals-x86/01-cases.jsonl, capture/lab/T07-approvals-x86/02-g3-rerun.jsonl, capture/lab/T07-approvals-x86/t07_child_real.py; capture/lab/summary/approvals-mac.json, capture/lab/T07-approvals-mac/01-cases.jsonl; libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py（langchain==1.5.0）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langchain/human-in-the-loop、oss/python/releases/changelog）; issues langchain-ai/langchain#40492、#33787 与 langchain-ai/langgraph#9106（读取于 2026-11-14）。
