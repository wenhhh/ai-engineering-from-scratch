# HumanInTheLoopMiddleware 与幂等键

> 在副作用发生后崩溃并重启，20 次试验中有 20 次审批依然回到待处理状态，唯有工具端的幂等键能阻止第二次退款。

客服人员点击了“批准退款”。工作进程写下了退款记录，紧接着进程在运行结束前崩溃。新工作进程启动后，客服重新打开线程，同一条审批请求再次出现在待处理列表里。如果客服再点一次批准，客户就会收到两笔退款。

学完本节后，你将能够说明 LangGraph 在从审批恢复时会保存什么、不会保存什么，能为涉及资金变动的工具加上幂等键，并向审批人清晰展示正在批准的内容。

## 审批是工具调用内部的中断 {#s-approvals-and-the-idempotency-key-the-approval-is-an-interrupt-inside-the-tool-call}

本服务使用 `per_call` 模式的 `HumanInTheLoopMiddleware` 保护 `refund_order`。在该模式下，中间件在 `tools` 节点内部、即将调用工具之前的 `wrap_tool_call` 中触发中断 {{code libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py:751}}。运行随之暂停，流发送一个包含工具名与参数的 `interrupt` 事件。

```listing
title: 审批人看到的来自 Qwen3 14B 运行的中断事件
source: capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/cases/19-new_message_while_waiting_for_approval.json
lang: json
note: 流中的单个事件，裁剪自对应测试用例记录。
---
     "interrupt",
     {
      "id": "515c4354e30817f8f987572b7a06c1bb",
      "type": "tool_approval",
      "tool_call_id": "804ec90d-84f1-406c-88a0-d51eb05e480c",
      "name": "refund_order",
      "args": {
       "order_id": "ORD-e19-3",
       "amount_cents": 0,
       "reason": "Customer requested a refund."
      },
```

approve 路由通过中断 ID 回答该中断。它发送一张包含每条待处理中断的恢复映射（resume map）。该路由从请求中读取单条决策，并赋给映射中的每一项。这意味着一次批准会覆盖线程中所有待处理的退款，因此审批人在点击前必须看清每一项。如果需要分别审批每笔退款，应当为每个中断 ID 单独接收决策。

```listing
title: 支持两种恢复格式的 approve 路由
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
        state = await s.agent.aget_state(config(thread_id))
        decision = {"type": body.decision} | ({"message": body.message} if body.message else {})
        if state.interrupts and os.environ.get("RESUME_FORM") == "plain" and len(state.interrupts) == 1:
            payload = Command(resume=decision)
        elif state.interrupts:
            payload = Command(resume={item.id: decision for item in state.interrupts})
        elif state.next:
            payload = None
        else:
            raise HTTPException(409, "nothing to resume")
```

## 恢复操作保存了什么 {#s-approvals-and-the-idempotency-key-what-the-resume-saves}

**恢复映射（Resume map）：** 值是以中断 ID 为键的字典的 `Command(resume=...)`。LangGraph 1.2.22 对两种形式的处理截然不同。纯恢复值（plain resume value）会作为检查点的待处理写入发送给 `put_writes`；而恢复映射只会进入运行配置（run config），跳过写入步骤 {{code libs/langgraph/langgraph/pregel/_loop.py:1064-1091}}。

因此使用恢复映射时，审批决策只存在于内存中，直到 `tools` 任务结束且其写入落盘为止。而工具本身正是在这个任务里执行的。只要工具写完数据库行后发生崩溃，决策就会丢失，下一位读取该线程的访问者依然会看到同一条挂起的中断。

## 退款行落盘后的崩溃试验 {#s-approvals-and-the-idempotency-key-a-crash-after-the-refund-row}

**我们实测了**这一现象：在 Mac 上搭配 Qwen3 4B 对两种恢复格式各做了十次试验。每次试验都要求全额退款 `ORD-crash-2`，并在消息中直接写明金额与原因，使模型无需自由发挥。工具在提交事务后会休眠 3 秒。测试脚本等待退款行落盘，向工作进程发送 SIGKILL，然后拉起一个新工作进程，读取线程状态、再发送一次 approve，最后检查 `refunds` 表。

使用恢复映射的 10 次试验中有 10 次，新工作进程都报告 `next` 仍为 `["tools"]`，且审批依然处于挂起状态。第二次 approve 重新执行了工具，此时幂等键命中，工具返回 `"replayed": true`。每次试验最终都只保留了一行 8900 美分的退款记录。

使用纯恢复格式得到了完全相同的结果（10 次中有 10 次）：重启后审批依然挂起，最终也只保留了一行记录。因此无论采用哪种形式，客户端都无法从线程状态判断崩溃前是否已经给过一次批准。我们没有测试纯恢复格式的决策是否留在了 `checkpoint_writes` 中，也没有测试不带新决策的恢复。

```figure
id: fig-9-3
kind: timeline
title: 写入退款行后强杀工作进程并重启
claim: 强杀重启后审批再次处于挂起状态，而工具端的幂等键使第二次批准变成了只留下一条退款记录的重放。
caption: 上面板展示单次试验，横轴为首次批准后的秒数。下面板展示全部试验。青绿色方块表示只存在一行 8900 美分的退款记录，琥珀色外框表示重启后审批再次挂起。来自 capture/lab/prodapp-mac/summary/crash-mac.json。
```

在加入后文即将介绍的金额校验之后，我们又用 Qwen3 4B 重跑了 3 次崩溃试验，结果没有任何变化。3 次试验中有 3 次重启后审批继续挂起、第二次批准命中幂等键并重放、最终仍只有一行 8900 美分的记录。由于另一个任务占用内存导致 Ollama 耗时 9.5 分钟仍未加载 Qwen3 14B，我们在 Qwen3 14B 上的同款试验未能完成。

## 工具端的幂等键 {#s-approvals-and-the-idempotency-key-the-key-at-the-tool}

退款之所以安全，是因为 `refund_order` 在写入前先校验幂等键：

```listing
title: refund_order 中的幂等键与金额校验
source: capture/lab/prodapp-mac/code/app/tools.py
lang: python
note: 裁剪了校验之后的插入与更新语句。
---
    key = f"{ctx.thread_id}:{order_id}:{amount_cents}"
    async with ctx.pool.connection() as conn, conn.transaction():
        cur = await conn.execute(
            "select total_cents, refunded_cents from orders where id = %s and user_id = %s for update",
            (order_id, ctx.user_id),
        )
        order = await cur.fetchone()
        if order is None:
            return json.dumps({"error": f"no order {order_id} on this account"})
        remaining = order["total_cents"] - order["refunded_cents"]
        if amount_cents <= 0:
            return json.dumps({"error": f"amount_cents must be positive; {remaining} cents can be refunded"})
        cur = await conn.execute(
            "select refund_id, order_id, amount_cents from refunds where idempotency_key = %s", (key,)
        )
        if existing := await cur.fetchone():
            return json.dumps({**existing, "replayed": True})
        if amount_cents > remaining:
            return json.dumps({"error": f"refund exceeds the {remaining} cents that can still be refunded"})
…
```

这个键由三部分组成：线程、订单与金额。它不绑定某次单独的 HTTP 请求。如果客户端在新线程中重试相同请求，就会生成不同的键；因此重试的客户端必须继续沿用原线程。

`SELECT ... FOR UPDATE` 锁住了订单行，防止两个工作进程同时通过校验。同时 `refunds` 表还在幂等键上建了唯一索引。重放时函数直接返回首次退款记录并附带 `"replayed": true`，随后模型就会告诉客户退款已经存在。

在同一线程内对同一订单发起相同金额的第二次退款同样会命中重放，即使订单余额还够第二次退款。我们没有单独测试这种情况。如果业务允许客户申请两笔相同金额的退款，就把已保存的 `tool_call_id` 拼进键里：恢复执行会复用同一个 ID，而新请求会生成新的 ID。

幂等键之所以能奏效，是因为重放时传入的参数完全一致。重启之后，`tools` 节点执行的是检查点中保存的那条 AI 消息里的工具调用，模型不会被再次询问。如果再次询问模型，它完全可能选出另一个金额，导致键对不上。[运行时部分](#s-the-checkpoint-write-path-and-durability) 对所有节点都给出了同一原则：基于检查点已保存的数据构造副作用幂等键。另外，如 [聊天 UI 章节](#s-agent-chat-ui-in-front-of-langgraph-dev) 所示，用户在 Agent Chat UI 挂起审批时直接输入文本，也会在工具从未执行的情况下走上返回成功的第二条路径。

## 所见即所批 {#s-approvals-and-the-idempotency-key-the-approver-approves-what-you-show}

幂等键只能阻止第二次退款，拦不住第一次就错的退款。在最初一轮评估中，面对 `Refund ORD-e19-3`，Qwen3 4B 与 Qwen3 14B 各自都提出了 `amount_cents` 为 0 的调用，而测试脚本照单批准了。结果两个模型在各自 3 次运行中有 3 次都写下了一行 0 美分的退款记录，然后告诉客户退款已处理。此外，Qwen3 14B 还在没有先查订单的情况下，针对总额分别为 12900 美分和 8900 美分的订单提出了 10000 美分的退款。

因此服务现在多做了两重防护。如上方代码清单所示，工具自身会读取订单，拒绝小于等于 0 或超过可退余额的金额，并在报错文本中返回剩余可退金额，让模型能够自行纠正。同时，审批请求还会附带一段由中间件根据订单实时生成的描述信息。

```listing
title: 根据订单构造审批描述信息
source: capture/lab/prodapp-mac/code/app/tools.py
lang: python
---
def refund_description(tool_call, state, runtime):
    args = tool_call["args"]
    with psycopg.connect(runtime.context.pool.conninfo, row_factory=dict_row) as conn:
        order = conn.execute(
            "select item, total_cents, refunded_cents from orders where id = %s and user_id = %s",
            (args.get("order_id"), runtime.context.user_id),
        ).fetchone()
…
    remaining = order["total_cents"] - order["refunded_cents"]
    return (f"Refund {args.get('amount_cents')} cents on {args.get('order_id')} ({order['item']}). "
            f"Order total {order['total_cents']} cents, refunded so far {order['refunded_cents']}, "
            f"refundable now {remaining}. Reason: {args.get('reason')}")
```

`HumanInTheLoopMiddleware` 为每个工具接收一个 `description`，可以是字符串，也可以是接收工具调用、状态与运行时的可调用对象 {{code libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py:613-620}}。由于该可调用对象是同步的，代码在其中打开了一个短连接执行单次查询。

**我们实测了** Mac 上用相同提示词与随机种子重跑六项退款评估的表现，每个模型各跑三次。[图 9.6](#fig-9-3b) 展示了 0 美分用例的对比。

| 模型 | 改动前后退款评估通过数 | 改动前后写入 0 美分记录的次数 | 面对 0 美分提议时审批人看到的文本 |
|---|---|---|---|
| Qwen3 4B | 两次均在 3 次中有 3 次通过 6 项中的 1 项 | 先是 3 次中 3 次，之后 3 次中 0 次 | `Refund 0 cents on ORD-e19-3 (Water bottle). Order total 2400 cents, refunded so far 0, refundable now 2400.` |
| Qwen3 14B | 两次均在 3 次中有 3 次通过 6 项中的 3 项 | 先是 3 次中 3 次，之后 3 次中 0 次 | 相同文本 |

```figure
id: fig-9-3b
kind: comparison
title: 工具校验金额前后的零美分退款对比
claim: 在加入校验之前被批准的 0 美分提议在 6 次运行中有 6 次写下了退款行，加入校验之后变为 6 次中有 0 次。
caption: 每个方框代表一次评估运行，该评估会批准模型针对 ORD-e19-3 提出的任何退款。玫瑰红代表写下了 0 美分退款行，青绿色代表未写入。下方文字为修复后的审批请求文本。来自 capture/lab/prodapp-mac/summary/fix-mac.json。
```

整体通过数并未变化，因为失败源于模型自身的选择。被工具拒绝后，Qwen3 14B 在 3 次运行中有 3 次改口提议退还全部 2400 美分并请客户确认。这句回复本身是合理的，只是评估脚本预期的是直接发起退款，因此仍判为不通过。在 8900 美分订单上，工具以 `refund exceeds the 8900 cents that can still be refunded` 拒绝了 10000 美分；在客户发来下一条消息后，Qwen3 14B 查询了订单并请求确认全额退款（3 次中有 3 次）。

不过仍有一类失误拦不住。在 12900 美分订单上，Qwen3 14B 提议退 10000 美分，审批人看到的文本是 `Refund 10000 cents on ORD-e06-1 (Trail running shoes). Order total 12900 cents, refunded so far 0, refundable now 12900`。由于金额本身合法，工具也会接受它。唯有认真核对数字的人类审批人，才能拦下这笔没人要求过的部分退款。

```takeaways
- 预料到崩溃后待审批请求会再次出现，务必让第二次批准能够安全重放。
- 为每个涉及资金变动的工具配备幂等键，且键须基于检查点已保存的数据构造。
- 用 SELECT FOR UPDATE 锁住被检查的行，并在幂等键上建立唯一索引。
- 在工具内部对照订单校验金额，并把剩余可退金额写进错误信息中。
- 在审批界面把订单总额并列展示在提议金额旁边。
- 记住单次批准会同时响应当前线程上的所有待处理退款。
```

Sources: capture/lab/prodapp-mac/summary/crash-mac.json, capture/lab/prodapp-mac/runs/crash-map/crash-trials.json, capture/lab/prodapp-mac/runs/crash-plain/crash-trials.json, capture/lab/prodapp-mac/runs/crash-map/t01-before-kill.log.jsonl, capture/lab/prodapp-mac/runs/crash-map/t01-after-restart.log.jsonl, capture/lab/prodapp-mac/code/scripts/crash_real.py, capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/app/tools.py, capture/lab/prodapp-mac/code/app/db.py, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/cases/19-new_message_while_waiting_for_approval.json, capture/lab/prodapp-mac/summary/evals-mac.json, capture/lab/prodapp-mac/summary/fix-mac.json, capture/lab/prodapp-mac/runs/fix/crash-qwen3-4b/crash-trials.json, capture/lab/prodapp-mac/runs/fix/INVALID.txt, capture/lab/prodapp-mac/runs/fix/suite/qwen3-4b/rep-1/cases/19-new_message_while_waiting_for_approval.json, capture/lab/prodapp-mac/runs/fix/suite/qwen3-14b/rep-1/cases/06-refund_approved_once.json, capture/lab/prodapp-mac/code/app/agent.py; langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py; langgraph 1.2.22 中的 libs/langgraph/langgraph/pregel/_loop.py。（本节来源）
