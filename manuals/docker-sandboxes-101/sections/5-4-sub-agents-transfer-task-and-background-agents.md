# sub_agents、transfer_task 与 background_agents

> `transfer_task` 在独立的子会话中运行子智能体并返回结果，`handoff` 将整个会话控制权移交给另一智能体，而后台智能体必须获得批准才能启动。

你想设计一个协调者智能体：先向写手智能体要一句话，再把后续对话转交给审校智能体直接回答用户。同一份智能体文件就能同时表达这两种协作：一种会返回结果的委派，以及一种一去不回的会话移交。

读完本节后，你可以在 sub_agents、handoffs 与 `background_agents` 之间做出选择，并能在事件流中辨认各自的行为轨迹。

## 团队配置文件 {#s-sub-agents-transfer-task-and-background-agents-the-team-file}

```listing
title: 协调者、写手与审校三智能体配置
source: capture/fixtures/agents/team.yaml
lang: yaml
note: writer 与 reviewer 的 instruction 及 models 块已删节。
---
version: "16"

agents:
  root:
    model: local
    description: Coordinates a writer and a reviewer.
    instruction: |
      You coordinate two colleagues and never write text yourself.
      For every request: first call transfer_task to ask the writer for
      the text, then call handoff to pass the conversation to the reviewer.
    max_iterations: 6
    sub_agents: [writer]
    handoffs: [reviewer]
    toolsets:
      - type: background_agents

  writer:
    model: local
    description: Writes one sentence on a given topic.
…
    max_iterations: 3

  reviewer:
    model: local
    description: Reviews the sentence it receives.
…
```

三个智能体共用模型 `local`（即 `dmr/ai/qwen3:4b`）。`toolsets` 下并没有写 `transfer_task` 或 `handoff`，因为它们分别由 `sub_agents` 与 `handoffs` 列表自动注入（[冲突 C56](#s-ref-sources-and-the-conflicts-register)）。

## transfer_task：子会话中的下级执行 {#s-sub-agents-transfer-task-and-background-agents-transfer-task-a-child-in-a-sub-session}

**委派（Delegation）：** 由 `sub_agents` 为父智能体注入的 `transfer_task` 调用，接收 `agent`、`task` 与 `expected_output`。调用会阻塞等待子智能体返回结果，并将该结果作为工具响应交还父智能体 {{docs-agent Transfer Task Tool}}。

```listing
title: 事件流中的一次委派与一次会话移交
source: capture/out/19-transcript.txt
lang: text
note: sub_session_completed 行在 task 之后截断，会话移交的长工具响应在第一句话后截断。
---
user: Ask the writer for one sentence about microVMs.
root -> tool_call transfer_task {"agent": "writer", "task": "Generate one sentence about microVMs", "expected_output": "A single sentence describing microVMs"}
agent_switching: {"agent_name": "writer", "switching": true, "from_agent": "root", "to_agent": "writer"}
writer: MicroVMs are lightweight virtual machines that provide strong isolation and security for applications with minimal resource overhead.
stream_stopped (stop, normal)
sub_session_completed: {"agent_name": "root", "parent_session_id": "<uuid>", "sub_session": {"id": "<uuid>", "origin": "run", "title": "Transferred task", "messages": [{"message": {"agent_name": "", "message": {"role": "system", "content": "You are a member of a team of agents. Your goal is to complete the following task:\n\n<task>\nGenerate one sentence about microVMs\n</task>…
agent_switching: {"agent_name": "root", "switching": false, "from_agent": "writer", "to_agent": "root"}
root <- tool_call_response Transfer Task: MicroVMs are lightweight virtual machines that provide strong isolation and security for applications with minimal resource overhead.
root -> tool_call handoff {"agent": "reviewer"}
root <- tool_call_response Handoff Conversation: The agent root handed off the conversation to you. …
reviewer: APPROVED: MicroVMs are lightweight virtual machines that provide strong isolation and security for applications with minimal resource overhead.
stream_stopped (stop, normal)
user: Now hand the conversation to the reviewer.
reviewer: APPROVED: MicroVMs are lightweight virtual machines that provide strong isolation and security for applications with minimal resource overhead.
stream_stopped (stop, normal)
```

writer 自始至终看不到用户的原始消息。它的子会话以一条包含 `<task>` 与 `<expected_output>` 的系统消息开场，紧接着是一条隐式用户消息 "Please proceed."。子会话受限于 writer 自己的 `max_iterations: 3`，且 `"tools_approved": false`。完成后 `agent_switching` 将控制权交回 `root`，生成的那句话则作为工具响应返回。

`transfer_task` 是唯一无需确认即可自动放行的工具 {{docs-agent Multi-Agent Systems}}，实录也证实了这一点：在 `--exec` 模式下该调用未弹出任何确认请求。委派给调用链中已存在的智能体会失败，且嵌套委派深度上限为 10 层 {{docs-agent Transfer Task Tool}}。`sub_agents` 条目也可以是镜像仓库引用，除非钉住到摘要（digest），否则每次运行都会重新解析标签 {{schema AgentConfig}}。

## 会话移交 {#s-sub-agents-transfer-task-and-background-agents-the-session-move}

**会话移交（Session move）：** 由 `handoffs` 注入的 handoff 调用，只接收单个参数 `agent`。被点名的智能体会成为新的活跃智能体，并接管完整的历史对话 {{docs-agent Multi-Agent Systems}}。实录中 `root` 在拿到写手返回的句子后于下一轮发起 `handoff`，工具响应告知 `reviewer` 它可用的工具与智能体，随后由 `reviewer` 直接回复用户。

第二条用户消息印证了这次移交：消息直接送达 `reviewer`，此后对话记录里再未出现 `root` 的身影。若配置 `force_handoff`，则无需模型调用工具，每次产出最终响应时都会自动执行移交 {{schema AgentConfig}}。

## background_agents 后台智能体 {#s-sub-agents-transfer-task-and-background-agents-background-agents}

**后台智能体（Background agent）：** 由 `run_background_agent` 启动的子智能体任务，调用后会立即返回一个任务 ID。配套工具包括 `list_background_agents`、`view_background_agent` 与 `stop_background_agent`，且目标必须位于调用者的 `sub_agents` 列表中 {{docs-agent Background Agents Tool}}。

```listing
title: 未能启动的后台智能体
source: capture/out/19-background.txt
lang: text
note: 第 4 至 13 行（携带相同参数的另外五次确认与拒绝循环）已删节。
---
user: Run the writer as a background agent on the topic microVMs, wait for it, and repeat its sentence.
tool_call_confirmation: {"agent_name": "root", "tool_call": {"id": "<call-id>", "type": "function", "function": {"name": "run_background_agent", "arguments": "{\"agent\": \"writer\", \"task\": \"Write one sentence on the topic microVMs\", \"expected_output\": \"A single sentence about microVMs\"}"}}, "metadata": {"safety_label": "unknown"}}
root <- tool_call_response Run Background Agent: The user rejected the tool call.
…
stderr: Error: Agent terminated: detected 5 consecutive identical calls to run_background_agent. This indicates a degenerate loop where the model is not making progress.
```

在未指定 `--safety` 的 `--exec` 模式下，该调用会请求人工审批，而无终端环境下审批直接被拒；模型反复重试相同调用，最终被运行时以退出码 1 终止。该上限由 `max_consecutive_tool_calls` 控制，设为 0 表示默认值 5 {{schema AgentConfig}}。此外，在后台任务运行期间，任何通常需要用户审批的工具调用都会被自动拒绝 {{docs-agent Background Agents Tool}}，因此无头模式下的协调者需要为 `run_background_agent` 以及子智能体要调用的工具配置 `allow` 规则。采集套件未测试该配置。

采集套件还要求每轮消息最多发起一次工具调用，因为单轮包含两个并行调用的情况无法通过录像带回放，详见 [session.db、sessions diff 与 eval 一节](#s-session-db-sessions-diff-and-eval)。

```figure
id: fig-5-4
kind: sequence
title: 先委派返回，再移交接管
claim: `transfer_task` 仅向 `writer` 传递任务并将生成的句子返回给 `root`，而会话移交则让 `reviewer` 接管此后所有消息的应答。
caption: 请自上而下按节拍逐行阅读。墨色实线表示调用，墨色虚线表示返回，琥珀色虚线表示转移会话所有权的 `handoff` 调用，琥珀色框为 `writer` 的子会话。来自 capture/out/19-transcript.txt 与 19-transfer-task.json。
```

```takeaways
- 当父智能体需要回收结果时使用 `sub_agents`，并把任务描述写到无需父历史即可独立完成。
- 当需要由下一个智能体彻底接管后续对话时使用 `handoffs`。
- 在无头模式下运行后台智能体前，先为协调者配置放行 `run_background_agent` 的 `allow` 规则。
- 将外部子智能体引用钉住到摘要（digest），避免每次运行重新解析浮动标签。
```

Sources: 参考来源：docs-agent Multi-Agent Systems, Transfer Task Tool, Background Agents Tool (research/sources/docs-docker-agent.md, pages concepts/multi-agent, tools/transfer-task, tools/background-agents); schema AgentConfig (research/sources/agent-schema.json); conflict C56 (research/conflicts-register.md); capture/README.md; capture/fixtures/agents/team.yaml; capture/out/19-team.txt, 19-transcript.txt, 19-transfer-task.json, 19-handoff.json, 19-background.txt, 19-background.ndjson
