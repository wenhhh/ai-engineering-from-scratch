# 客户端实现

> 一个可运行的客户端本质上是一个循环：先读取名片，为每项技能挑选智能体，并为任务可能到达的每一种状态准备分支。

规划器只有一个目标：向 `payments-api` 交付一次变更。它必须在提交 `a41d7c3` 上运行测试、让代码差异通过审查，并将构建 `2026.10.06-1` 部署到预发布环境。它启动时只拿到了三个端口号、一个给 deployer 的令牌，以及基准分支名称。[规划器代码](manuals/a2a-101/capture/planner.py)用 86 行完成了全部工作，[它的运行日志](manuals/a2a-101/capture/out/19-planner.log)记录了每一步决策。

读完本节后，你可以编写一个按技能委派任务并处理任务所到达的每一种状态的客户端。

## 发现：先读取每一张名片 {#s-a-client-discover-read-every-card-first}

在发送任何请求之前，规划器会先读取每个端口上的名片。它选取 `protocolBinding` 为 `JSONRPC` 且 `protocolVersion` 为 `1.0` 的接口，并将每个技能 ID 归档到提供该技能的智能体名下。同时它还会记录每张名片的 `streaming` 标志与 `securityRequirements`。

规范给出的规则是基于位置的：客户端选择自己支持的第一个传输方式 {{spec §8.3.2}}。在这里两种规则结果一致，因为三张名片都将 JSON-RPC 排在第一位。[发现与支持的接口](#s-discovery-and-supported-interfaces)给出了完整的选择规则。

## 委派：发送一次，随后按响应分支处理 {#s-a-client-delegate-send-once-then-switch-on-the-reply}

每次委派都是一次不带 `returnImmediately` 的 `SendMessage`。它会一直阻塞，直到任务进入终态或中断状态，详见 [SendMessage](#s-send-message)。Bearer 令牌只发送给名片中要求认证的智能体，如[安全方案](#s-security-schemes-and-in-task-authorization)所述。随后一个循环会根据回复进行分支处理。

```listing
title: delegate 方法：针对每种回复做分支处理的循环
source: capture/planner.py
lang: python
note: 完整的 delegate 方法循环。上方用于挑选智能体并发送消息的代码已省略。
---
        while True:
            if "error" in reply:
                self.note(f"  error {reply['error']['code']}: {reply['error']['message']}")
                return None
            result = reply["result"]
            if "message" in result:
                self.note("  direct reply, no task to follow")
                return result["message"]
            task = result["task"] if "task" in result else result
            state = task["status"]["state"]
            self.note(f"  task {task['id'][:8]} is {state}")
            if state in TERMINAL:
                return task
            question = task["status"]["message"]["parts"][0]["text"]
            if state == "TASK_STATE_INPUT_REQUIRED":
                answer = self.answer(question)
                self.note(f"  it asks: {question} The planner answers from its own context: {answer}")
                _, reply = self.client.rpc(f"SendMessage: answer {agent['name']}", agent["port"], "SendMessage", {"message": self.client.message(answer, task_id=task["id"], context_id=task["contextId"])}, headers=headers)
                continue
            if state == "TASK_STATE_AUTH_REQUIRED":
                self.note(f"  it needs approval: {question} The planner cannot approve, so it asks the operator and subscribes.")
                return self.follow(agent, task, headers)
```

回复有三种形态，按顺序检查：错误对象、直接 `message` 或 `task` {{proto SendMessageResponse}}。`TERMINAL` 元组包含全部四个终态，包括客户端最容易遗漏的 `TASK_STATE_REJECTED`。

在 `TASK_STATE_INPUT_REQUIRED` 状态下，规划器会在同一任务上携带 `taskId` 和 `contextId` 回复，如[中断状态](#s-input-required-and-auth-required)所解释。而在 `TASK_STATE_AUTH_REQUIRED` 状态下，规划器没有消息可发，因此将任务交给 `follow`。

## 跟踪：先订阅，再通知操作员 {#s-a-client-follow-subscribe-then-call-the-operator}

订阅流的第一帧是任务快照，如[流式传输](#s-streaming-and-subscribe-to-task)所示。规划器先发起订阅，直到收到该快照后才调用操作员接口。

```listing
title: follow 方法：持续跟踪直到流结束
source: capture/planner.py
lang: python
note: 完整方法代码。其中的操作员调用模拟在 A2A 之外进行审批的人员。
---
    def follow(self, agent, task, headers):
        def on_frame(index, event):
            if index == 1:
                self.operator(task)

        _, events = self.client.rpc(f"SubscribeToTask on {agent['name']}", agent["port"], "SubscribeToTask", {"id": task["id"]}, headers=headers, on_frame=on_frame)
        final = events[-1]["result"]["statusUpdate"]["status"]["state"]
        self.note(f"  the stream ends at {final}")
        return {"id": task["id"], "status": {"state": final}}
```

操作员调用是 A2A 之外的一次 `POST /approve/<task id>`。由于在操作员采取行动之前流就已经打开，因此审批之后的任何状态更新都不会被规划器漏掉 {{spec §7.6.2}}。快照之后还有三帧事件，最后一帧携带 `TASK_STATE_COMPLETED`。

## 完整运行过程与逐项决策 {#s-a-client-the-run-decision-by-decision}

在两次委派之间，`ship` 方法决定是否继续推进。如果测试任务未完成、有任何测试失败，或有任何发现达到高严重级别，它就会停止。[图](#fig-planner-run)将 `19-planner.log` 的这次运行绘制为三条泳道，下方标出了对应的决策。

```figure
id: fig-planner-run
kind: flow
title: 规划器的完整运行及逐项决策
claim: 规划器读取三张名片，依次委派三项技能、回答一个问题、将一次审批升级给操作员，并在每一步之前依据数据部件做出决策。
caption: 按从左到右的顺序阅读三条泳道，然后看底部的决策行。每条泳道代表一次委派，自上而下展示响应所携带的状态。任务 ID 已缩短至 8 个字符。源自 capture/out/19-planner.log 和 19-planner.http。
```

每次决策都读取数据部件，而非自由文本：从 `summary.json` 读取 `passed` 和 `failed`，从 `review.json` 的每条发现中读取 `severity`。如果是在提交 `9f3c2e1` 上运行，会有一项测试失败，规划器就会在进入代码审查前停下来。

## 生产级规划器还需要补充什么 {#s-a-client-what-a-production-planner-adds}

面对不受自己控制的智能体时，规划器需要的远不止示例套件里的这个循环。

- **安全重试。** 使用相同的 `messageId` 重发失败的消息 {{spec §3.3.1}}。保留第一次收到的回复，因为在参考 SDK 中，不带 `taskId` 的重发会创建第二个任务 {{sdk src/a2a/server/agent_execution/active_task.py}}。
- **超时控制。** 套件客户端在[其网络代码](manuals/a2a-101/capture/wire.py)中为每次请求设置了 15 秒超时，而规范本身未作规定。对于耗时较长的工作，应设置 `returnImmediately` 并在之后跟踪任务。
- **名片校验。** 使用标准 HTTP 缓存机制缓存名片 {{spec §8.6}}，并按照[扩展名片与签名名片](#s-extended-cards-and-signatures)的方式验证 deployer 的 `signatures`。
- **能力检查。** 规划器记录了 `streaming` 字段却从未读取它。面对不支持流式传输的智能体，调用 `SubscribeToTask` 会收到 `UnsupportedOperationError` {{spec §3.3.4}}。
- **覆盖所有状态的分支。** 示例循环没有处理 `TASK_STATE_SUBMITTED` 或 `TASK_STATE_WORKING` 的分支。如果服务端对阻塞发送立即返回（[冲突 D2](#s-ref-sources)），该循环就会一直停留在同一个回复上。
- **校验每一份结果。** `ship` 方法读取了审查产物却没有检查审查任务是否完成，且 `follow` 在流断开时需要调用 `GetTask` 进行恢复。
- **真实的操作员通道。** 通过经过认证的通道将每次审批路由到具体人员，并记录审批人信息。

```rule
label: 调用前先读名片
source: spec §3.3.4
---
客户端在调用需要可选能力的操作之前，应当读取 Agent Card 以确认该能力受支持。
```

```takeaways
- 在第一次委派之前，根据名片建立技能到智能体的映射。
- 为回复循环中的每一种结果形态和每一种任务状态准备分支。
- 在操作员批准之前，先订阅处于 `TASK_STATE_AUTH_REQUIRED` 的任务。
```

Sources: 本节参考来源：spec §3.3.1, §3.3.4, §7.6.2, §8.3.2, §8.6 (research/sources/specification.md); proto SendMessageResponse (research/sources/a2a.proto); sdk src/a2a/server/agent_execution/active_task.py at a2a-python 1.2.2; capture/planner.py, capture/wire.py, capture/run.py, capture/agents.py; capture/out/19-planner.http, 19-planner.log
