---
id: denied-by-policy-or-by-the-user
title: 两种拒绝措辞与同一份智能体配置
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-breadth]
tags: [agents, permissions, safety-mode, hooks, tool-calls]
minutes: 20
lessons: []
manuals: [docker-sandboxes-101#s-permissions-safety-and-hooks]
practice: []
cheatsheet: []
related: [scenarios/five-identical-calls]
updated: 2026-11-03
system:
  version: docker-agent v1.149.0 and sbx v0.47.0
  model: ai/qwen3:4b through the local model runner, at temperature 0
  hardware: one Mac, no GPU
source:
  - manuals/docker-sandboxes-101/capture/fixtures/agents/guarded.yaml
  - manuals/docker-sandboxes-101/capture/fixtures/hooks/log-hook.sh
  - manuals/docker-sandboxes-101/capture/out/20-restricted.txt
  - manuals/docker-sandboxes-101/capture/out/20-strict.txt
  - manuals/docker-sandboxes-101/capture/out/20-hook-stdin.jsonl
  - manuals/docker-sandboxes-101/capture/out/20-debug-tool.txt
  - manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md
---

## Situation

同一天早上收到两张指向同一份智能体配置文件的故障工单。这份配置为智能体提供了 shell 工具集、一条针对 `echo` 的 `allow` 规则、一条针对 `rm` 的 `deny` 规则，以及一个挂在每次 shell 调用前的日志钩子（hook）。两位工程师发送了完全相同的三条消息：运行 `echo m101-ok`、运行 `pwd`、运行 `rm -rf work/m101-nothing`。

第一位工程师在流水线中带 `--exec --safety restricted` 运行智能体。工单称智能体拒绝了 `rm`，返回信息为 `Tool 'shell' is denied by permissions configuration`，并请求删掉该条 deny 规则，因为流水线需要一个清理步骤。第二位工程师在笔记本上带 `--exec --safety strict` 运行同一个智能体。工单称智能体拒绝了 `pwd`，返回信息为 `The user rejected the tool call`，但界面上从未弹出任何确认提示；工程师因此认为钩子坏了，因为它对每次调用明明都返回了 allow。你手头有这两张工单以及两次运行的完整采集记录。

## Evidence

- [受保护智能体的工具集、钩子与两条权限模式规则](evidence/the-agent-file.txt)
- [在 --safety restricted 模式下运行三条命令的结果](evidence/the-restricted-run.txt)
- [在 --safety strict 模式下第二、三条命令的结果](evidence/the-strict-run.txt)
- [钩子收到的三条记录（每次调用一条）](evidence/what-the-hook-received.txt)
- [钩子脚本文本](evidence/what-the-hook-answered.txt)
- [不经过模型直接调用 shell 工具的输出](evidence/the-tool-without-the-model.txt)
- [运行时对每次工具调用应用的决策顺序](evidence/the-order-of-decisions.txt)

## Questions

1. 两条拒绝信息使用了两种不同措辞。在打开智能体配置文件之前，每种措辞分别告诉你决策是在哪里做出的？
2. 配置中没有任何规则提到 `pwd`。为什么它在一种模式下运行了，在另一种模式下却没有？
3. 钩子对所有三次调用都回答了 allow。为什么这没有起作用，而这个钩子本来又能改变什么？
4. 不经过模型的直接工具调用证明了什么，又不能证明什么？
5. 哪张工单反映的是配置或模式误用，哪张反映的是安全设计正在生效，针对每一张你应如何处理？

## Walkthrough

1. **阅读智能体配置文件。** 配置包含一个类型为 `shell` 的工具集。还配有一个 `pre_tool_use` 钩子，其 `matcher: shell` 且 `preempt_yolo: true`，触发执行一段脚本。在 `permissions` 下，`allow` 包含 `shell:cmd=echo*`，`deny` 包含 `shell:cmd=rm*`。没有任何规则提及 `pwd`。
2. **阅读受限（restricted）模式运行记录。** `echo` 顺利执行并打印了 `m101-ok`。`pwd` 也执行并打印了当前工作目录。`rm` 调用则从未进入工具执行层：响应直接表明权限配置拒绝了该工具。这就是命中了匹配 `rm*` 的 `deny` 规则。
3. **阅读严格（strict）模式运行记录。** `echo` 再次正常执行。而轮到 `pwd` 时，运行时发起了 `tool_call_confirmation`，附带元数据 `blast_radius: safe`、`category: fs-read` 与 `safety_label: safe`。在 `strict` 模式下，任何安全标签都会请求用户确认。由于使用了 `--exec` 无交互终端，请求确认直接变成了拒绝，于是模型收到了“用户拒绝了工具调用”的消息。`rm` 调用则与另一模式一样被拒绝。两种措辞精确标识了两个不同决策点：“denied by permissions configuration”指向策略规则，而“user rejected”指向交互确认环节。
4. **阅读钩子记录与脚本代码。** 钩子在受限模式运行中记下了三条记录，每次调用各一条，包括那次 `rm` 调用。记录中带有 `safety_policy: restricted` 与完整的 `tool_input`。脚本做的事情是追加写入日志并输出 `permission_decision: allow`。然而决策顺序把抢占式钩子放在第一位，且在那里返回 allow 仅表示建议放行：只有钩子返回 deny 或 ask 才会当场截断调用，allow 并不能直接批准调用。于是流程继续走到第二步，`deny` 规则拦下了 `rm`。
5. **查看直接工具调用记录。** `debug tool` 直接调用同一份智能体配置里的 shell 工具执行 `echo m101-direct`，打印了 `m101-direct` 且退出码为 0。这说明工具本身工作正常，两次拒绝来自决策层而不是工具故障。直接调用不能说明模型会发起什么调用，但足以关闭“工具集配错了”这一疑点。
6. **将每条命令映射到决策顺序。** `echo` 在第三步命中 allow 规则；`rm` 在第二步命中 deny 规则，在两种模式下均如此；`pwd` 不匹配任何规则，因而走到第五步，由安全模式根据 `safe` 标签裁决：`restricted` 放行 `safe` 标签，而 `strict` 触发确认询问。

## Resolution

第一张工单描述的正是权限策略在正常工作。`deny` 规则在所有模式下都会拦截调用，手册给出的决策顺序将其置于所有 allow、ask 与安全模式之上。务必保留这条规则。若流水线确实需要删文件，应在智能体之外执行，或收窄 deny 规则同时继续禁止 `rm -rf`。拿掉一条连安全模式和钩子都无法绕过的规则，相当于让无人值守的智能体失去最后一道门禁。

第二张工单反映的是所选模式不适合无交互运行。`strict` 对每个未匹配规则的调用都会请求确认，而无终端的 `--exec` 会把所有确认请求直接转成拒绝。修复方法是笔记本命令行改用 `--safety restricted`（允许 `safe` 标签执行，同时继续拦截 `destructive` 与 `unknown`），或者为 `pwd` 单独添加一条 `allow` 规则。钩子本身没有坏：抢占式钩子本就不具备直接授权能力，而它记录下的三条日志证明它确实看到了每次调用。受限模式的运行记录已经证明一切：`pwd` 打印了工作目录，`rm` 仍被拒绝，且钩子记下了全部三次请求。

两张工单的回复中都应加上手册中的一句话：权限是由客户端强制执行的，只防误操作，不构成安全边界。面对你不完全信任的智能体，必须将它放进沙箱运行。

## Wrong turns

- "钩子坏了，因为它返回了 allow，调用却还是被拒绝了。" 对于抢占式钩子，allow 只是一条建议；只有它返回 deny 或 ask 才会直接决定调用命运。没有任何组件损坏。
- "把 deny 规则删掉，好让流水线里的清理步骤能跑通。" deny 是没有任何安全模式或钩子能够覆盖的唯一防线。放开 `rm` 的无人值守智能体将毫无防护可言。
- "改用 `--yolo` 就能彻底不弹确认了。" 那对应 `autonomous` 模式，会让所有未匹配规则的调用直接执行，包括 `destructive` 和 `unknown` 操作。`pwd` 场景只需要 `restricted` 模式或一条 allow 规则。
- "是笔记本上的 shell 工具集配置出了问题。" 针对同一份配置文件的直接工具调用打印了 `m101-direct` 且以 0 退出。工具本身完全正常，拦截发生在权限决策层。

## Generalize

先读拒绝信息的措辞：denial 指向权限策略，rejection 指向用户确认，而在无头（headless）运行中所有询问都会变成拒绝。再把每次调用按顺序映射一遍：抢占式钩子、deny、allow、ask、安全模式。根据是否有人盯守终端来选择安全模式，并始终牢记这些客户端规则并不构成安全边界。

## Taught in

[权限章节](../../../manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md#three-calls-in-two-modes)在两种模式下实际运行了这三条命令并给出了决策顺序。
