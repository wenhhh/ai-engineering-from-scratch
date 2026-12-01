---
id: permissions-are-not-a-boundary
title: pwd 在一次运行中被拒，下一次却放行了
card: sandboxes
kind: concept
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [screen, debugging]
tags: [agent-runtime, permissions, safety-mode, hooks, headless]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-permissions-safety-and-hooks, docker-sandboxes-101#s-docker-agent-run-new-and-doctor]
practice: []
cheatsheet: [agent-harness, agent-failure-modes]
related: [sandboxes/hypervisor-is-the-boundary]
updated: 2026-11-03
---

一个智能体配置了 `allow: shell:cmd=echo*` 和 `deny: shell:cmd=rm*`，并在 CI 中以 `--exec` 无人值守运行。执行 `pwd` 时，在一次运行中被拒，在另一次运行中却通过了。请解释裁决顺序、为无人值守运行挑选正确的安全模式，并说明权限系统解决不了什么。

## Short answer

每次工具调用经过权限管线的裁决顺序依次为：先走抢占式 `pre_tool_use` 钩子、接着 `deny`、接着 `allow`、接着 `ask`、再按调用标签对应安全模式、接着默认钩子，最后询问用户。`pwd` 没有匹配任何模式且标签为 `safe`，因此 `strict` 模式选择询问（在无终端时立刻变成拒绝），而 `restricted` 模式直接放行。无人值守运行应选择 `restricted`，它放行 `safe` 并拒绝 `destructive` 与 `unknown`。权限检查是在客户端执行的，文档明确表示它只防意外误操作，对不信任的智能体不构成安全边界，真正隔离必须使用沙箱。

## Full answer

### 安全模式对照表

| 模式 | `safe` | `destructive` | `unknown` |
|---|---|---|---|
| `strict` | ask | ask | ask |
| `balanced` | allow | ask | ask |
| `restricted` | allow | deny | deny |
| `autonomous` | allow | allow | allow |

`--yolo` 等价于 `--safety autonomous`。如果会话从未显式选定模式，则会沿用旧版默认行为：只读工具免确认运行，其余一切工具全部询问。这正是在实录中 `wc -l` 虽然标签为 `safe` 却仍然弹出确认的原因，因为 `shell` 工具声明了 `readOnlyHint: false`。

### 实录运行验证的结果

在无终端环境下分别用 `strict` 和 `restricted` 跑过三条命令：`echo` 在两种模式下均因命中 allow 规则而运行；`rm -rf` 在两种模式下均被拒绝并打印 `Tool 'shell' is denied by permissions configuration.`；只有未匹配任何规则的 `pwd` 在两个模式间表现不同。智能体文件与用户本地配置中的模式会合并生效，且任意一侧的 deny 都会胜出。

### 钩子能改写什么、不能改写什么

`command` 钩子从 stdin 读取一个 JSON 对象、向 stdout 返回 JSON、以退出码 2 表示拦截，默认超时 60 秒。标记了 `preempt_yolo` 的钩子最先运行，任何安全模式或 allow 规则都绕不过它发出的 deny 或 ask。但它的 allow 仅作为参考建议：实录中钩子对三条命令都返回了 `permission_decision: allow`，结果 `rm` 依然被拒绝，`strict` 下 `pwd` 依然触发询问。由于默认开启 `redact_secrets`，每条调用还会经过两个内置转换钩子。当单条消息同时发起三个命令时，钩子会并发执行三次，两个实例可能同时向日志文件写入造成行交错，因此每条日志记录必须通过单次写入原子追加。

### 无头运行失败的机制

带 `--exec` 且没有终端时，`tool_call_confirmation` 无人应答。工具结果只能返回 `The user rejected the tool call.`，模型随即绕路或陷入死循环重复。因此无人值守任务必须配置 `restricted`，并为必需的工具补齐显式 `allow` 规则。

## Follow-ups

- **Level 2:** 为什么未设置安全模式时，连只读命令也会弹窗询问？ Expected: 旧默认值只放行声明为只读的工具，而 `shell` 工具带有 `readOnlyHint: false`，所以仅靠 `safe` 标签救不了它。
- **Level 3:** 抢占式钩子对 `rm` 调用返回了 allow，这个命令会执行吗？ Expected: 不会；抢占式钩子返回的 allow 只是建议，后续的 `deny` 模式依然会阻断该调用。
- **Level 3:** 钩子日志文件里出现了半截交错的混杂行，发生了什么？ Expected: 一条消息触发了多个并发钩子实例同时写文件，应当确保每条记录用单次系统写入追加。
- **Level 4:** `restricted` 模式还有哪些管不到的盲区？ Expected: 任何不经过该运行时的调用、标签标错的工具以及宿主机本身；必须将智能体放进沙箱以获得真正的隔离边界。

## Wrong answers

- "`restricted` 本身就是安全边界，宿主机很安全。" 文档明确把它定位于客户端执行的防误操作附加层，而非安全隔离边界。
- "在 CI 里开启 `autonomous` 就不会卡住了。" 该模式也会放行 `destructive` 调用；应当使用 `restricted` 让高危和未知调用安全失败。
- "钩子可以放行被 `deny` 拦住的调用。" 任一侧的拒绝永远优先，钩子的 allow 仅作建议参考。

## Taught in

手册中的 [权限与安全章节](../../../manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md) 记录了两种模式测试结果与钩子输入格式，[运行与诊断章节](../../../manuals/docker-sandboxes-101/sections/5-1-docker-agent-run-new-and-doctor.md) 展示了无头模式下确认提示转为拒绝的过程。
