---
id: five-identical-calls
title: 连续五次相同调用与自我终止的运行
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [agents, tool-calls, permissions, background-agents, degenerate-loop]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: [docker-sandboxes-101#s-sub-agents-transfer-task-and-background-agents, docker-sandboxes-101#s-permissions-safety-and-hooks]
practice: []
cheatsheet: []
related: [scenarios/denied-by-policy-or-by-the-user]
updated: 2026-11-03
system:
  version: docker-agent v1.149.0 and sbx v0.47.0
  model: ai/qwen3:4b through the local model runner, at temperature 0
  hardware: one Mac, no GPU
source:
  - manuals/docker-sandboxes-101/capture/fixtures/agents/team.yaml
  - manuals/docker-sandboxes-101/capture/out/19-transcript.txt
  - manuals/docker-sandboxes-101/capture/out/19-background.txt
  - manuals/docker-sandboxes-101/capture/out/19-background.ndjson
  - manuals/docker-sandboxes-101/sections/5-4-sub-agents-transfer-task-and-background-agents.md
  - manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md
---

## Situation

某协调者智能体在夜间任务中以 `--exec` 模式运行，没有任何人在终端前值守。它的智能体文件配置了一个子智能体（writer）以及 `background_agents` 工具集，以便能在后台启动 writer、等待结果并复述 writer 的句子。过去几周里，当协调者使用 `transfer_task` 时任务一直正常运行。后来一位同事修改了用户消息，要求使用后台智能体，下一次运行便以退出码 1 中止，并输出一行提示：`Agent terminated: detected 5 consecutive identical calls to run_background_agent`。

这位同事将这行提示解读为运行时缺陷：模型明明还在工作，运行时却把它杀掉了。他提出的修复方案是调高重复调用的上限并更换模型。你在任一改动上线前对这次运行进行了审查。

## Evidence

- [team 文件中的协调者智能体配置](evidence/the-team-file.txt)
- [前一轮使用 transfer_task 的同一协调者](evidence/a-delegation-that-needed-no-approval.txt)
- [用户消息、首次后台智能体调用及其返回结果](evidence/the-first-call-and-its-answer.txt)
- [随后五次调用及其五次返回结果](evidence/five-more-rounds.txt)
- [事件流中的完整一轮：从工具调用到下一条消息](evidence/one-round-in-the-event-stream.txt)
- [运行的最后一行输出](evidence/the-termination.txt)
- [各安全模式对未匹配任何规则的调用的处理方式](evidence/the-safety-modes.txt)

## Questions

1. 在打开事件流之前，先列出模型在首次调用后可能收到哪些返回，以及行为良好的智能体对每种回答应当如何处理。
2. 运行时请求了六次确认，却无人应答。为什么会发起这些询问，又是什么把每次询问变成了拒绝？
3. 对比这六次调用的参数。第一轮之后发生了什么变化，这说明模型是如何理解返回结果的？
4. 说出终止本次运行的门禁名称及其默认值，并解释为什么同一份智能体文件在前一次运行中能够正常工作。
5. 写出能让无头模式的协调者启动后台智能体所需的智能体文件或命令修改，并说明哪些部分应当保持原样。

## Walkthrough

1. **查看智能体文件。** 根智能体设置了 `max_iterations: 6`、`sub_agents: [writer]`、`handoffs: [reviewer]`，以及一个类型为 `background_agents` 的工具集。文件里没有 `permissions` 块，命令也没有指定安全模式。因此，任何默认未获批准的调用都必须征求确认。
2. **查看第一轮调用。** 运行时为 `run_background_agent` 发起了 `tool_call_confirmation`，元数据中的 `safety_label` 为 `unknown`。在 `--exec` 模式下没有终端可以应答，于是运行时把确认请求转为了拒绝。返回给模型的工具响应是一段纯文本：`The user rejected the tool call.`。
3. **查看随后的五轮调用。** 模型又连续五次发出了完全相同的调用，传入了相同的智能体和相同的任务。它在第一轮之后删掉了 `expected_output`，其余没有任何改变。拒绝是对该次调用的最终答复，但模型却把它当成了瞬时错误并不断重试。
4. **查看事件流中的一轮。** 工具调用携带了 `safety_label: unknown`。两个钩子事件 `tool_input_transform` 和 `tool_response_transform` 属于内置转换，两者都报告 `allowed: true`。没有任何 `pre_tool_use` 钩子或允许（allow）规则做出裁决。结果中包含 `isError: true`，紧接着是 `message_added`，随后下一轮模型推理从完全相同的状态重新开始。
5. **查看最后一行输出。** 运行时在连续五次相同调用后终止了运行。手册指出了该限制项为 `max_consecutive_tool_calls`，值为 0 时表示采用默认值 5。运行时截住了模型自己没有察觉的死循环。前一次运行中，同一个协调者调用的是 `transfer_task`，这是唯一无需提示即可始终自动批准的工具，因此那次运行没有触发任何确认。
6. **查看安全模式表。** 未指定模式的运行保留了旧的默认行为：只读工具直接放行，其他所有工具一律询问。后台智能体工具不是只读的，且其标签为 `unknown`。在 `restricted` 模式下，未知标签会被直接拒绝；在 `strict` 或 `balanced` 模式下则会再次询问。只有 `allow` 规则模式或 `autonomous` 模式才能放行该调用。手册还补充道，在正在运行的任务内部，原本需要询问的调用会被自动拒绝，因此无头模式下的协调者需要为 `run_background_agent` 以及其子智能体调用的工具配置允许规则。

## Resolution

本次故障的根本原因是在无头运行模式下连续调用了一个安全标签为 `unknown` 且没有允许规则的工具。每次调用都会发起询问，每次询问都变成拒绝，而模型不断重复这次调用。重复调用限制按预期发挥了作用：它把一个死循环收敛成了一个退出码。

修复方式是配置权限，而不是调高限制。在智能体文件中为 `run_background_agent` 添加 `allow` 规则，并为 writer 将要调用的工具也添加允许规则，然后使用 `--exec` 重新运行。手册并未运行修复后的配置，因此验证工作由你完成：首次 `run_background_agent` 调用必须在事件流中返回一个任务 ID 而非拒绝，且运行必须以输出 writer 的句子并退出码 0 结束。保留重复次数限制的默认值，也不要将安全模式设为 `autonomous`。

权限正是问题根源，这一点在事件流中已有明确证据：每一轮都显示在无人应答的情况下发起了确认请求，结果带有 `isError: true`，且没有任何规则或钩子参与决策。同一份文件上使用 `transfer_task` 的运行则从另一面印证了这一点：无需审批的工具执行一次便直接返回了。

## Wrong turns

- "调高连续调用上限，让运行能够完成。" 每次调用都会撞上同一个拒绝。更多轮次只会产生更多次拒绝，而这个上限恰恰是唯一把运行停下来的保护机制。
- "使用 `--yolo` 来运行任务。" 那等价于 `--safety autonomous`：放行所有工具，包括子智能体的所有工具。只针对单个工具添加一条允许规则是小得多的改动。
- "是模型有问题，换一个模型。" 模型收到的只是一串错误文本，别无他物。换个模型同样可能以相同方式重试，运行时保留该门禁正是出于这个原因。在换模型之前应先检查权限。
- "添加一个返回 allow 的 `pre_tool_use` 钩子。" 在抢占式钩子中，allow 判定仅作为参考建议。钩子可以拒绝或要求询问，但不能直接授权放行。

## Generalize

以文本形式返回给模型的工具结果，是一种模型可能会忽略的输入。当一次运行中没有人能够应答确认询问时，应当为智能体配置明确且仅涵盖其必需工具的允许规则，同时保留能够截断重复步骤的运行时限制。要把终止提示读作一道生效的防护门禁，再去追查模型当初为何会触发它。

## Taught in

[子智能体章节](../../../manuals/docker-sandboxes-101/sections/5-4-sub-agents-transfer-task-and-background-agents.md)记录了这次运行，[权限章节](../../../manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md#the-order-and-what-a-hook-can-change)给出了决策顺序，而[失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则将重复执行同一步骤归类为缺乏门禁控制导致的失效。
