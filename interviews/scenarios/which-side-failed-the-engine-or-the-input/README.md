---
id: which-side-failed-the-engine-or-the-input
title: 究竟哪一侧失败了：引擎还是输入
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, screen]
tags: [errors, mcp, reverse-engineering, retries, agents]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: []
related: [scenarios/an-empty-list-is-not-none]
updated: 2026-11-03
system:
  version: rea 6.7.0 at 27dc42d with the Ghidra provider
  model: no model; the fixtures are the ledger binaries built at -O1 and -O2
  hardware: one aarch64 Mac
source:
  - manuals/reverse-engineering-101/capture/out/00-commands.txt
  - manuals/reverse-engineering-101/capture/out/04-inspect-binary-layout.json
  - manuals/reverse-engineering-101/capture/out/10-mcp-session.txt
  - manuals/reverse-engineering-101/capture/out/10-mcp-13-analyze-function-missing.json
  - manuals/reverse-engineering-101/capture/out/10-mcp-server.log
  - manuals/reverse-engineering-101/sections/r-3-errors.md
  - manuals/reverse-engineering-101/sections/8-1-the-rea-mcp-server.md
---

## Situation

一支团队把 rea 封装进智能体流水线，用来在夜间自动分析二进制文件。这个封装层只有一条故障处理规则：只要任意调用失败，就关闭目标、停掉 Java 进程、重新打开目标并重试。夜间日志显示引擎整晚重启了十一次，每次重启后紧接着又是相同的失败，而且每次都要重新支付一遍导入目标的开销。日志里其实出现了两次失败，而封装层把它们当成了一回事。

第一次失败来自运行流水线的 Mac 命令行：对一个目标文件的布局检查返回了退出码 1。第二次失败来自 MCP 会话：`analyze_function` 对智能体输入的一个过程名返回了错误。你手上有命令执行记录、两份错误信封（Error envelope）、会话索引以及服务端日志。请判断每次失败的真正原因，并写出封装层本该具备的重试规则。

## Evidence

- [返回退出码 1 的 CLI 调用](evidence/layout-call-exit-1.txt)
- [该次 CLI 调用的完整错误信封](evidence/capability-unavailable.txt)
- [MCP 会话中连续的三次调用](evidence/session-around-the-error.txt)
- [该次 MCP 调用解码后的错误信息](evidence/invalid-request-envelope.txt)
- [诊断信息对象的末尾部分](evidence/diagnostics-tail.txt)
- [失败调用前后的服务端日志](evidence/server-log-around-the-error.txt)

## Questions

1. 两份错误信封都包含相同的五个字段。在阅读消息文本之前，哪两个字段就能决定下一步该怎么做？
2. 第一次失败提示某个配置档（Profile）仅支持 Linux x64。到底哪里出了问题：宿主机、文件还是引擎，正确的下一次调用应该是什么？
3. 第二次失败标着 `retryable: true`。如果带着完全相同的参数重试会返回什么，真正需要改变的是什么？
4. 诊断信息对象是如何证明调用失败时 Ghidra 进程本身是健康的？
5. 列出哪些错误码的正确应对方式才是重启引擎。

## Walkthrough

1. **先读 `code`、`category` 和 `retryable`。** 每个 rea 错误都包含 `code`、`category`、`message`、`retryable` 和 `remediation`。`code` 是二十个错误码中的具体判别字段；`category` 是十个分类之一，指明问题所属大类；`retryable` 标志位说明同一个调用后续是否有可能成功；`message` 则是给人类看的。封装层必须根据前两个字段和标志位做分支判断，绝不能靠匹配消息文本。
2. **分析 CLI 失败。** 命令记录显示对目标文件执行 `inspect-binary-layout` 在 0.6 s 后以退出码 1 结束。错误信封的 `code` 是 `capability_unavailable`、`category` 是 `unsupported_provider`，且 `retryable: false`。详情中点出了提供方 `pwntools-elf` 及对应操作。该提供方只在 Linux x64 这一种平台上运行，而流水线跑在 Mac 上。引擎根本没有启动。正确的下一步是改用其他提供方或换到另一台宿主机，手册在这台机器上使用的是 `inspect-macho` 作为布局工具。再怎么重启也无法让一个不支持当前平台的提供方跑起来。
3. **分析 MCP 失败。** 会话索引显示，在同一个已打开的目标上，失败调用的前一次和后一次调用都顺利完成了，失败那次只用了 4 ms。解码后的错误具有 `code` 为 `invalid_request`、`category` 为 `invalid_input` 和 `retryable: true`。详情中唯一的问题说明该过程名不存在。`retryable: true` 的含义是修正后的调用可以在同一条连接上成功。用相同的错误名称重试只会得到一模一样的错误，因此必须更换参数，而 `list_procedures` 可以列出真实存在的名称。
4. **阅读诊断信息。** `failure_output` 保存了失败请求期间 Ghidra 写入的标准输出和标准错误：两者均为空，且 `complete: true`，远端错误码为 `not_found`。输出为空、已完整结束且带有远端错误码，说明引擎正常回答了提问，只不过答案是"没找到"。服务端日志也印证了这一点：两条级别 40 的记录（一条属于桥接层、一条属于服务层）耗时 2.73 ms，紧接着下一行就是状态为 `ok` 的 `close_binary`。引擎在失败前、失败中、失败后都一直很健康。
5. **明确何时才该重启。** 重启只适用于另一族错误码：`provider_unavailable`、`provider_timeout`，以及诊断信息显示输出不完整的 `execution_failure`。手册指出，当首个由 Ghidra 支持的调用超过 330,000 ms 的启动截止时间时会返回 `provider_timeout`，而在 `open_binary` 之前调用任何提供方工具都会返回 `target_unavailable`。这两次失败中都没有出现这些错误码。

## Resolution

两次失败都不是引擎的问题。第一次是选择了不在当前宿主机上运行的提供方，不可重试，改用适配工具即可解决；第二次是传错了参数，修改参数后即可在同一连接上重试，而且 Ghidra 进程始终活着并继续服务了同一次会话中的后续调用。整晚十一次重启毫无收益，还白白多付了十一次目标导入耗时。

封装层现在先读取 `category` 和 `retryable`。遇到 `unsupported_provider` 和 `unsupported_target` 时，切换到其他提供方或宿主机并停止当前路径；遇到 `invalid_input` 时，从列表中查出正确参数并重试一次；遇到 `unavailable`、`timeout` 或输出不完整的 `execution_failure` 时才重启引擎，同时限制重启次数。其余情况连同消息文本和修复建议一并上报给人工处理。改造上线后的第二天夜里，流水线零重启跑完，这两类失败在报告里各自只占了一行记录。

## Wrong turns

- "退出码 1 说明引擎崩溃了，立刻重启。" 信封里明明写着 `unsupported_provider` 且不可重试。提供方根本没启动过，重启什么也改变不了。
- "retryable 为 true，所以原样重试同一个调用。" 这个标志位的意思是修改输入后后续调用可以成功。拿着不存在的名字原样重试，只会收到一模一样的回复。
- "匹配消息文本来做分支判断。" 消息是写给人看的，不同版本之间可能改动措辞。`code`、`category` 和重试标志才是机器契约。
- "服务端日志里出现级别 40 的行就说明桥接层不健康。" 那两行只是记录了一次在 2.73 ms 内正常结束的失败请求，紧接着的下一行就记录了同一条连接上的成功调用。

## Generalize

错误信封是有明确类型的结构化响应，无视其类型的重试策略会把每一种小失败都放大成代价最高昂的故障恢复动作。先读判别字段和可重试标志，维护一张从分类到动作的映射表，并在按下重启前检查诊断信息以确认引擎是否真的挂了。绝大多数失败最便宜的修法是改输入，最贵的才是冷启动，策略必须把两者分清。

## Taught in

[逆向工程 101 的错误参考页](../../../manuals/reverse-engineering-101/sections/r-3-errors.md#the-shape-every-rea-error-has)列出了这五个字段与二十个错误码，[函数分析档案页](../../../manuals/reverse-engineering-101/sections/4-6-analyze-function-and-pseudocode.md#a-name-that-does-not-exist)解读了未知名称报错及其日志行，[MCP 服务器页](../../../manuals/reverse-engineering-101/sections/8-1-the-rea-mcp-server.md#the-startup-deadline-against-the-client-default)给出了启动截止时间与超时后应有的恢复方式，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则将"一个错误响应引发更多无效调用"的模式命名为级联错误。
