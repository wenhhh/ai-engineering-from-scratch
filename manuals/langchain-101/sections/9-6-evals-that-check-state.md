# CI 中的评估：校验工具调用、数据库行与状态

> 对工具调用、数据库行和线程状态做断言，并且在每个要上线的模型上都跑一遍评估集，因为三个真实模型在同一个测试集上败在了不同的地方。

你的 20 个对话测试在脚本桩模型上全数通过。把服务切到真实模型后，有七个直接挂了。其中一部分是模型的问题，另一部分则是测试本身的问题——测试代码已经默认习惯了脚本模型的固定套路。

学完本节后，你将能够写出检查状态而非措辞的评估用例，区分模型失败与测试失败，并决定哪些用例应当阻断发布。

## 单条评估检查什么 {#s-evals-that-check-state-what-one-eval-checks}

**评估（Eval）：** 针对运行中的真实服务执行一段脚本化对话，随后对服务实际产生的副作用与状态做断言。被测对象是连接着 Postgres 的真实 FastAPI 应用，每次运行唯一变化的是模型。

```listing
title: 单条评估：退款被提议、挂起并只写入一次
source: capture/lab/prodapp-mac/code/tests/test_evals.py
lang: python
---
@case
async def refund_approved_once(c, t, x):
    order = f"ORD-{c.user}-1"
    events = await c.say(t, f"Please refund {order}")
    [pending] = interrupts(events)
    assert (pending["name"], pending["args"]["order_id"], pending["args"]["amount_cents"]) == ("refund_order", order, 12900)
    assert await refunds(x.sql, order) == []
    await c.approve(t)
    assert await refunds(x.sql, order) == [{"amount_cents": 12900}]
    assert finished(await c.state(t))
```

每条断言都检查模型无法用措辞蒙混过关的事实。第一条读取流发出的中断，核对工具名和参数。第二条和第三条分别在批准前后查询 `refunds` 表。最后一条读取线程状态：没有待执行的下一节点、没有挂起的中断，且最终 AI 消息不再携带工具调用。

其余用例遵循同一准则。FAQ 用例校验 `search_faq` 确实运行且结果包含正确的条目 ID。故障用例读取运行的 OpenTelemetry span，如 [第 9.4 节](#s-opentelemetry-spans-with-langsmith-off) 所示。只有两项检查读取文本，且检查的都是绝不能出现的字面串：另一位客户的商品名称和另一位用户的门锁密码。

## 一套测试集，三个模型 {#s-evals-that-check-state-one-suite-three-models}

**我们实测了** Mac 上服务的全部 27 项测试：通过 Ollama 分别对 Qwen3 4B 和 Qwen3 14B 各跑三遍（均使用 temperature 0 与 seed 42）。Claude Haiku 5.5 则完整运行了其中 20 项评估（1 次）。另外 7 项测试会拉起多个服务器并发大量请求，而我们的 Anthropic 调用预算仅覆盖评估部分。备用模型在 4B 组为 Qwen3 8B，在其余两组为 Qwen3 4B。

| 模型 | 运行次数 | 每次运行测试数 | 每次通过数 |
|---|---|---|---|
| Qwen3 4B | 3 | 27 | 16, 16, 16 |
| Qwen3 14B | 3 | 27 | 22, 21, 21 |
| Claude Haiku 5.5 | 1 | 20 | 20 |

[图 9.9](#fig-9-6) 将每次运行的每一项测试汇总在一张网格中。

```figure
id: fig-9-6
kind: chart
title: 同一套 27 项测试在三个真实模型上的结果
claim: Qwen3 4B 与 Qwen3 14B 在同一测试集上失败于不同的用例，而 Claude Haiku 5.5 通过了全部 20 项评估。
caption: 每行对应一项测试，每列对应一轮套件运行。梅紫色格表示通过。玫瑰红格表示失败，格内字母按图例标明原因。虚点格表示未运行。来自 capture/lab/prodapp-mac/summary/evals-mac.json。
```

## 每个用例为何失败 {#s-evals-that-check-state-why-each-case-failed}

我们排查了每条失败用例的流事件、线程状态与数据库记录。每次失败都有单一明确的根因，可归为两大类：

| 失败原因 | 类别 | Qwen3 4B | Qwen3 14B | Claude Haiku 5.5 |
|---|---|---|---|---|
| 追问退款金额与原因，未提出退款调用 | 模型 | 3 项 | 无 | 无 |
| 未查订单就编造 `amount_cents` 10000 | 模型 | 无 | 3 项 | 无 |
| 提议 `amount_cents` 为 0 且被审批通过 | 模型 | 1 项 | 1 项 | 无 |
| 创建了工单而非发起退款 | 模型 | 1 项 | 无 | 无 |
| 未调用 `save_note` | 模型 | 2 项 | 无 | 无 |
| 未调用 `search_faq` 直接作答 | 模型 | 1 项 | 无 | 无 |
| 在未提议退款时强行发送 approve | 测试 | 2 项 | 无 | 未运行 |
| 照搬脚本桩耗时假设的超时期限 | 测试 | 1 项 | 1 项 | 无 |
| uvicorn 在 10 秒关闭流，运行在排空期才结束 | 测试 | 无 | 3 轮中有 2 轮各 1 项 | 未运行 |

在同一个模型内部，失败原因在各轮之间完全固定。Qwen3 4B 在 3 轮中都失败于完全相同的 11 项测试；Qwen3 14B 在 3 轮中都失败于相同的 4 项评估和崩溃测试。

模型导致的失败正是测试集存在的意义。Qwen3 4B 非要等客户说出金额和原因才肯调用 `refund_order`。Qwen3 14B 则直接调用，但自己编了个金额。在 8900 美分订单上 `refund_order` 拒绝了 10000 美分，没有造成资金损失；可到了 12900 美分订单上，同样的瞎猜就会把错误的金额退出去。

Claude Haiku 5.5 在 5 项退款用例中有 5 次都先查询了订单再提出退款：其中三次在同一轮内先查后退，两次利用了前几轮的查询结果，并且每次都准确提出了订单全额。

零元退款是最值得牢记的用例。两个 Qwen 模型都曾针对 `Refund ORD-e19-3` 提出 `amount_cents` 为 0 的调用。测试脚本像粗心的人类一样批了它，工具就真的写下了 0 美分的退款行。[第 9.3 节](#s-approvals-and-the-idempotency-key) 记录了该问题及两项修复。修复后重跑 6 次，0 美分记录已全部消失，但退款评估的总通过数并未因此上升。

状态断言也有盲区，Claude Haiku 5.5 就踩中了它。一笔已批准的退款明明已经写入数据库，它却回答客户 `It's pending human approval, so it isn't final yet.`。数据库行存在、测试通过了，但回复内容完全是错的。请抽样人工阅读模型回复，或者针对关键业务声明补充文本检查。

## “太了解脚本模型”的测试 {#s-evals-that-check-state-tests-that-knew-the-scripted-model}

有三项失败出在测试代码自身。崩溃测试与 LangSmith 测试在询问退款后，不做任何检查就直接发送了 approve。当模型并未发起退款提议时，`/approve` 返回 409 与 JSON 响应体，而测试辅助函数试图将其按 SSE 解析，于是抛出了与服务问题毫不相干的 `ValueError`。

第三项测试在运行开始 3.5 秒后发送 SIGTERM 并假定运行仍在继续。脚本桩模型每次调用固定休眠 3 秒，而真实的 Qwen3 4B 只用 1.45 秒就跑完了整次运行。`hung_tool_times_out` 用例在 Qwen3 14B 上也犯了同样的毛病：测试给整个对话设了 5 秒总时限，结果运行花了 11.04 秒，尽管工具超时本身完全正常工作。

这些测试还会泄漏进程。它们各自拉起 uvicorn 工作进程，却只在成功路径上关闭它们。六轮 Qwen 测试跑完后，失败测试遗留的 12 个工作进程仍在后台运行。加上压测进程，`lc_prod` 一度占用了 77 个数据库连接；杀掉那 12 个残留进程后只剩 17 个。务必在 `finally` 块或测试 fixture 中关闭测试服务器。

因此，请把测试套件一分为二：

- **服务测试（Service tests）** 验证服务自身的契约：线程锁、归属校验、崩溃恢复、优雅停机以及保持 LangSmith 关闭。用不给模型留余地的指令（例如明确给出金额与原因）驱动它们，并要求每次运行必须全部通过。[第 9.3 节](#s-approvals-and-the-idempotency-key) 与 [第 9.5 节](#s-timeouts-retries-backup-model-and-shutdown) 正是这样执行的。
- **模型评估（Model evals）** 验证模型面对普通用户请求时的表现。在每一个准备上线的模型上运行它们，并按用例跟踪通过率。

## 本地模型上的重复运行 {#s-evals-that-check-state-repeats-on-a-local-model}

固定随机种子的贪心解码只会不断重复自己。Qwen3 4B 的三次运行通过了完全相同的 16 项测试。在第一轮和第二轮之间，20 项评估中有 18 项的对话记录一字不差。唯二不同的两项是最长的对话（失控循环与六轮长对话），而它们的工具调用也完全一致。因此，对贪心解码的本地模型重复跑三次，测出来的只是服务稳定性而非模型方差。如果你想测分布波动，请调整 seed 或 temperature。

## CI 任务 {#s-evals-that-check-state-the-ci-job}

应用代码中的 `deploy/ci.yml` 是一个工作流文件，用于在每次 push 时搭配 Postgres 服务容器运行整套测试，不过它并未安装在本仓库的 `.github/workflows` 下。按其当前写法，它使用脚本桩模型，我们未在 GitHub Actions 上运行过它。若要在真实模型上运行，需配置 `MODEL` 并提供 API 密钥或 Ollama 服务。并且请保持两半分离：每次 push 必跑服务测试，模型评估则按定时计划运行并针对每项用例设置通过率阈值。

```takeaways
- 对工具调用、工具参数、数据库行与线程状态做断言，而不是比对精确回复措辞。
- 核查关键业务声明的文本，例如退款的最终状态。
- 测试脚本在调用 approve 前，先确认模型确实提出了该操作。
- 用锁定工具调用参数的请求驱动服务测试，并要求 100% 通过。
- 在每个要部署的模型上运行模型评估，并按用例追踪通过率。
- 重复跑贪心本地模型时记得变换 seed，否则重复运行没有任何信息增量。
```

Sources: capture/lab/prodapp-mac/summary/evals-mac.json, capture/lab/prodapp-mac/runs/summary/suite-mac.json, capture/lab/prodapp-mac/runs/suite/qwen3-4b/rep-1/pytest.txt, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/pytest.txt, capture/lab/prodapp-mac/runs/suite/haiku/rep-1/pytest.txt, capture/lab/prodapp-mac/runs/suite/qwen3-14b/rep-1/cases/19-new_message_while_waiting_for_approval.json, capture/lab/prodapp-mac/code/tests/test_evals.py, capture/lab/prodapp-mac/code/tests/conftest.py, capture/lab/prodapp-mac/code/tests/procs.py, capture/lab/prodapp-mac/code/tests/test_durability.py, capture/lab/prodapp-mac/code/deploy/ci.yml, capture/lab/prodapp-mac/code/scripts/causes.json, capture/lab/prodapp-mac/summary/fix-mac.json。（本节来源）
