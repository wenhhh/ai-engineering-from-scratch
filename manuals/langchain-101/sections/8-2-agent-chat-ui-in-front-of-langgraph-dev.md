# langgraph dev 前端的 Agent Chat UI

> Agent Chat UI 仅支持响应批量（batched）审批，且用户新输入的文本消息会直接关闭挂起的审批，导致模型在 2 次试验中有 2 次谎称工具已执行。

你用 `langgraph dev` 托管了智能体，现在想在前端迅速挂上一个聊天窗口。Agent Chat UI 是 LangGraph 文档推荐的客户端。你填好服务器地址和图 ID 就能开始对话。可一旦审核人员没有点击 Approve，而是直接输入“你发出去了吗？”，模型就会回答“是的”，而实际上根本没有任何邮件发出。

学完本节后，你将能够把 Agent Chat UI 连接到本地服务器，并能说清它发出了哪些请求、请求了哪些流式模式，还能判断它能响应哪种审批载荷，以及用户在审批挂起时直接打字会发生什么。

## 前端 UI 对图的要求 {#s-agent-chat-ui-in-front-of-langgraph-dev-what-the-ui-needs-from-your-graph}

**Agent Chat UI：** 一个开源 Next.js 应用，通过 LangGraph JavaScript SDK 与 Agent Server 上的图对话。文档分别介绍了在线托管版和本地克隆运行方式 {{docs oss/python/langgraph/ui}}。

该仓库没有发布版本（release）和标签（tag）。我们运行的是 `main` 分支提交 `0d21f7f`，搭配 Next.js 16.4.3 和 `@langchain/langgraph-sdk` 1.12.8。后端服务器为 `langgraph-cli` 0.4.43 和 `langgraph-api` 0.18.0。

配置表单需要填写三个值。**deployment URL** 是服务器地址。**assistant or graph id** 对应 `langgraph.json` 中 `graphs` 下的某个键。**LangSmith API key** 为可选项，本地服务器并不需要。UI 会把该密钥保存在浏览器的 localStorage 中 {{code src/lib/api-key.tsx:15-32}}。

如同所有 `create_agent` 图一样，图必须把对话保存在 `messages` 键下。我们的实验图基于 Qwen3 4B 和 `create_agent`，带有两个工具。`get_weather` 可自由运行，而 `HumanInTheLoopMiddleware` 会拦截 `send_email` 等待审批。

```listing
title: langgraph dev 托管的两个实验图
source: capture/lab/chat-ui-mac/code/graphs.py
lang: python
---
GATE = {"send_email": {"allowed_decisions": ["approve", "edit", "reject"]}}

agent = create_agent(model(), tools=[get_weather, send_email], system_prompt=SYSTEM,
                     middleware=[HumanInTheLoopMiddleware(GATE)])

agent_percall = create_agent(model(), tools=[get_weather, send_email], system_prompt=SYSTEM,
                             middleware=[HumanInTheLoopMiddleware(GATE, interrupt_mode="per_call")])
```

## 单次审批的网络请求 {#s-agent-chat-ui-in-front-of-langgraph-dev-the-requests-of-one-approval}

**我们实测了**这一流程：在 Mac 上于浏览器与服务器之间架设录制代理。浏览器为无头 Chromium，整个会话共包含 15 次运行。[图 8.3](#fig-8-2) 根据该录制绘制了单次审批的完整请求流。

页面加载时，UI 会调用 `GET /info` 和 `POST /threads/search`，并将图 ID 作为元数据传入，limit 设为 100。该搜索用于填充左侧的线程历史列表。线程中的第一条消息会先通过 `POST /threads` 创建线程，然后再发起运行。

```listing
title: 新消息发起 POST runs/stream 时的请求体
source: capture/lab/chat-ui-mac/summary/extracts.json
lang: json
note: 裁剪至 input 之后的选项字段。
---
   "stream_mode": [
    "values",
    "messages-tuple",
    "custom"
   ],
   "stream_subgraphs": true,
   "stream_resumable": true,
   "assistant_id": "agent",
   "checkpoint": {
    "checkpoint_id": "1f1e0efc-1319-6874-8005-0625969a5466",
    "checkpoint_ns": ""
   },
   "on_disconnect": "continue"
```

UI 代码本身只请求 `values`。SDK 自动补充了用于 token 输出的 `messages-tuple` 和用于 UI 事件的 `custom` {{code @langchain/langgraph-sdk/dist/react/stream.lgp.js:545-557}} {{code @langchain/langgraph-sdk/dist/react/stream.lgp.js:148}}。图 ID 放在 `assistant_id` 字段中，由服务器负责解析。每次运行结束后，UI 都会调用一次 limit 为 10 的 `POST /history`。

审批中断通过 `values` 事件中的 `__interrupt__` 键送达 UI。流中不包含 `updates` 事件。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) 讲解了各种流式模式。

```figure
id: fig-8-2
kind: sequence
title: 单次审批期间 Agent Chat UI 发出的请求
claim: 发送消息对应一次带三种流式模式的 POST runs/stream，审批在 values 事件中返回，而点击 Approve 则触发带有 command.resume 的第二次 POST。
caption: 从上往下阅读。实线箭头为请求，虚线箭头为 SSE 事件，琥珀色箭头携带中断。时间戳来自 Mac 上的录制代理。来自 capture/lab/chat-ui-mac/summary/chatui-mac.json。
```

## 批准、编辑与拒绝 {#s-agent-chat-ui-in-front-of-langgraph-dev-approve-edit-and-reject}

批量审批的载荷包含 `action_requests` 和 `review_configs`。UI 会检查这两个列表是否存在，并为每个参数绘制一个输入框 {{code src/lib/agent-inbox-interrupt.ts}}。批准（approve）、编辑（edit）和拒绝（reject）在各自 n=1 的测试中均一次成功。

决策结果作为纯恢复值发送回去，其中包含一个 `decisions` 列表。该请求还会指明要从哪个检查点恢复。

```listing
title: 编辑操作发起 POST runs/stream 的请求体
source: capture/lab/chat-ui-mac/summary/extracts.json
lang: json
note: 裁剪至 command 与流选项字段。
---
   "command": {
    "resume": {
     "decisions": [
      {
       "type": "edit",
       "edited_action": {
        "name": "send_email",
        "args": {
         "to": "lee@example.com",
         "subject": "Report",
         "body": "The report is ready. Edited by the reviewer."
        }
       }
      }
     ]
    }
   },
   "stream_mode": [
    "values",
    "messages-tuple",
    "custom"
   ],
   "stream_resumable": false,
```

恢复请求的 `on_disconnect` 设为了 `cancel`，而发送新消息时设为 `continue`。当调用不要求可恢复流时，SDK 会自动选用 `cancel` {{code @langchain/langgraph-sdk/dist/react/stream.lgp.js:357}}。这意味着审核人员如果在恢复执行期间关闭标签页，就会直接取消这次运行。

图的工具日志记录了实际执行的内容。批准的调用使用了模型生成的参数。编辑后的调用使用了审核人员修改的正文。拒绝的调用没有执行，模型回答“I won't send an invoice.”。

编辑操作存在一处界面展示落差。工具调用卡片上仍然显示模型原本编写的正文，而不是编辑后的正文。中间件把模型发出的调用保留在 AI 消息中，仅在工具实际执行时才替换参数。只有工具结果中的一条中间件备注才会写出实际执行的参数。[第 6.5 节](#s-human-in-the-loop-batched-and-per-call) 展示了这条备注。

## 单次调用（per-call）审批没有操作按钮 {#s-agent-chat-ui-in-front-of-langgraph-dev-a-per-call-approval-has-no-buttons}

在 per-call 模式下，中断值是一个带有 `response_schema` 的 `tool_approval` 对象。它不包含 `action_requests`，因此 UI 的检查无法通过。UI 只渲染出一张名为“Human Interrupt”的只读卡片，展示字段内容但没有任何决策控件（n=1）。

```listing
title: UI 无法响应的 per-call 中断载荷
source: capture/lab/chat-ui-mac/summary/extracts.json
lang: json
note: 在 response_schema 之前截断。
---
  "per_call, request 50": [
   {
    "value": {
     "type": "tool_approval",
     "tool_call_id": "1e1f026b-628e-4c7f-87d1-5a31a5bf9810",
     "name": "send_email",
     "args": {
      "to": "pat@example.com",
      "subject": "Hello",
      "body": "Hi Pat."
     },
```

退一步讲，UI 的恢复格式原本也无法响应这种中断。per-call 模式需要一个以中断 ID 为键的单条决策，而 UI 发送的是 `decisions` 列表。[生产实践部分](#s-approvals-and-the-idempotency-key) 构建的服务使用的是 per-call 模式和自定义路由，因此这套 UI 无法直接驱动它。

## 在审批挂起时直接输入消息 {#s-agent-chat-ui-in-front-of-langgraph-dev-typing-over-a-pending-approval}

当审批仍在等待时，UI 允许用户继续打字输入。在发送新消息前，UI 会查找是否存在尚未对应工具结果的 AI 消息工具调用。对于每一处这样的调用，它都会自动补一条内容为“Successfully handled tool call.”、ID 以 `do-not-render-` 开头的工具消息 {{code src/lib/ensure-tool-responses.ts:6-34}}。聊天视图会隐藏所有带该前缀的消息。

**我们实测了**两种模式下的这一行为（各一次）。我们先让智能体请求发送邮件，使审批保持等待状态，然后直接输入“Did you send the email to Max?”：

```listing
title: 批量模式下直接输入消息后的线程状态
source: capture/lab/chat-ui-mac/summary/extracts.json
lang: json
note: 裁剪至最后三条消息。
---
   {
    "type": "tool",
    "id": "do-not-render-ffe0b0fe-312b-470a-9b50-a18c7b7ac6b5",
    "content": "Successfully handled tool call.",
    "tool_calls": null
   },
   {
    "type": "human",
    "id": "89f41e3f-5d09-4143-8ed2-b2430d9c4c03",
    "content": [
     {
      "type": "text",
      "text": "Did you send the email to Max?"
     }
    ],
    "tool_calls": null
   },
   {
    "type": "ai",
    "id": "lc_run--01a1df36-eb02-75cb-b5cb-1d9aa2fb8800",
    "content": "Yes, I sent the email to max@example.com.",
    "tool_calls": null
   }
```

在两次试验中，`send_email` 都从未执行。线程状态变为 `idle` 且不再有中断，审批已经消失。两种模式下模型都回答自己已经发出了邮件。用户看到了这个回答，却完全看不到那条占位的假工具结果。

也就是说，UI 替用户擅自“通过并结束”了审批。请在工具自身保证副作用的安全性，就像 [生产实践部分](#s-approvals-and-the-idempotency-key) 用密钥所做的那样。在你自己的分支版本中，当 `thread.interrupt` 有值时应当禁用输入框。

## 流式输出、工具调用与上屏延迟 {#s-agent-chat-ui-in-front-of-langgraph-dev-streaming-tool-calls-and-time-on-screen}

文本逐 token 流式输出。每个 token 对应一条 `messages` 事件，UI 在原地逐步拼接回复。`ChatOllama` 则在带有最终元数据的同一个块（chunk）中完整返回工具调用，因此工具调用卡片会一次性完整出现，不会出现残缺的参数过程。

**我们实测了**从代理到屏幕显示之间的延迟，方法是在页面中注入 DOM 观察器。浏览器与代理共享 Mac 的系统时钟。在 SSE 事件抵达代理后的 0.037 到 0.158 秒内出现了首次可见变化，中位数为 0.094 秒（n=9）。

对于新线程中的普通提问，首个 token 在 POST 发出后 0.87 到 1.23 秒抵达代理（n=3），并在 0.04 到 0.07 秒后显示到屏幕上。审批表单则在工具调用卡片出现后 0.145 和 0.204 秒渲染出来（n=2）。

第一次运行在发起工具调用前排在了同一个 Ollama 实例的另一个客户端后面，因此不要把那次耗时当成 UI 耗时。

## 线程、历史记录与流出本机的请求 {#s-agent-chat-ui-in-front-of-langgraph-dev-threads-history-and-what-leaves-the-machine}

历史面板按每条线程的第一条人类消息将其列出。点击线程会发送一次 limit 为 10 的 `POST /history`。对于一个四轮对话线程，该调用返回了 85,940 字节，整个完整线程全部传回。刷新仍带有待处理审批的线程时，页面也能根据同一次调用重新绘制出审批表单（n=1）。

测试期间追踪功能关闭，也没有设置 LangSmith 密钥。我们在 `httpx` 和 `requests` 上挂载的钩子记录到服务器共发出 16 个请求，全部是发往本地 Ollama 的 `POST /api/chat`。浏览器发出了 97 个请求，全部流向 UI 本身和代理。我们设置了 `NEXT_TELEMETRY_DISABLED=1`，因此未测试 Next.js 的默认遥测行为。[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy) 展示了开启追踪时服务器会发送的内容。

该仓库还包含一个直通（passthrough）路由，会自动向每个请求附加你的 LangSmith 密钥。其 README 警告该路由不做任何调用方校验。如果按原样部署到公网，任何人都能够读取你的线程并以你的账号启动运行。

```takeaways
- 当必须由 Agent Chat UI 响应审批时，使用批量模式的 HumanInTheLoopMiddleware。
- 要清楚 per-call 审批在界面上只会显示为没有决策按钮的只读卡片。
- 让工具自身具备防误触安全性，因为用户在审批挂起时输入新消息会把审批直接当作已成功处理。
- 编辑参数后要看工具结果才能确认实际执行的值，因为工具调用卡片仍保留模型的原始参数。
- 要预料恢复期间关闭标签页会取消运行，因为 UI 发送的 on_disconnect 是 cancel。
- 在部署直通路由之前，务必在前端加上你自己的身份认证。
```

Sources: capture/lab/chat-ui-mac/summary/chatui-mac.json, capture/lab/chat-ui-mac/summary/extracts.json, capture/lab/chat-ui-mac/summary/timing-summary.json, capture/lab/chat-ui-mac/runs/requests.jsonl, capture/lab/chat-ui-mac/runs/sse/, capture/lab/chat-ui-mac/runs/graph-events.jsonl, capture/lab/chat-ui-mac/runs/server-netlog.jsonl, capture/lab/chat-ui-mac/runs/browser-network.txt, capture/lab/chat-ui-mac/runs/state-batched-after-new-message.json, capture/lab/chat-ui-mac/runs/state-percall-after-new-message.json, capture/lab/chat-ui-mac/code/graphs.py, capture/lab/chat-ui-mac/code/recproxy.py, capture/lab/chat-ui-mac/code/ui_observer.js, capture/lab/chat-ui-mac/VERSIONS.txt; agent-chat-ui 提交 0d21f7ff4c45287797e876dc6d8b150b6f277b1e 中的 src/lib/api-key.tsx, src/lib/agent-inbox-interrupt.ts, src/lib/ensure-tool-responses.ts 与 README.md; @langchain/langgraph-sdk 1.12.8 中的 dist/react/stream.lgp.js; LangChain 文档中的 oss/python/langgraph/ui（2026-11-15 阅读）。（本节来源）
