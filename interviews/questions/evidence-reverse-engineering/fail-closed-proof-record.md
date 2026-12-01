---
id: fail-closed-proof-record
title: 缺少编译器时保持 unknown 的证明记录
card: evidence-reverse-engineering
kind: design
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, design-review]
tags: [reverse-engineering, proof, verification, evidence, fail-closed]
minutes: 15
lessons: [phases/13-tools-and-protocols/36-rebuild-and-prove-equal, phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: [reverse-engineering-101#s-verify-reconstruction, reverse-engineering-101#s-a-proof-harness-outside-rea]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/byte-match-is-not-source, evidence-reverse-engineering/hazard-grid-estimate]
updated: 2026-11-03
---

请为重建后的函数设计一份能够被义务台账（Obligation ledger）接受的证明记录。分析工具自带的验证器会根据比对记录给已声明的断言打分，其固定局限性声明为「通过仅意味着所有已声明断言通过，并不建立全局实现等价性」，其就绪规则规定任何弱于 pass 的状态汇总后都不能变成 pass。你的 CI 宿主机上没有安装 C 编译器。请说明你的记录包含哪些字段、其 ID 如何生成、它可以以及不可以承载哪些来自工具的断言，以及它在这台宿主机上会得到什么状态。

## Short answer

由于没有任何公开工具直接产出该证明记录，你需要自己铸造一条证据记录，设置 `predicate_type: rea.reconstruction-proof`、`operation: verify_reconstruction_obligations`、`confidence: observed`、`authority: controlled-replay`，并在 `normalized_result` 中写入 `passed`、`status` 以及断言列表，每条断言标明 `behavioral` 或 `structural-function`、各自状态以及所依赖函数档案的 `ev_` ID，并将这些 ID 一并列入 `evidence_links`。记录 ID 为 `ev_` 加上去除自身 ID 字段后按排序键紧凑 JSON 序列化结果的 SHA-256。聚合规则采用失效封闭（Fail-closed）：`fail` 优先，其次是 `unknown`，空断言列表也为 `unknown`。工具自带的验证器只能将 `structural-function` 断言判定为某一维度上服务端文本一致，因此行为与字节等价必须由你自己的两条验证路径提供；在没有编译器的宿主机上，行为断言为 `unknown`，所以即使两条字节断言都通过，整条证明记录的状态依然是 `unknown`。

## Full answer

### 为什么工具的 pass 还不够

一条 `structural-function` 断言指定了 `compare_functions` 记录九个维度中的一个，验证器按固定优先级计算其状态：存在任何局限性即判为 `unknown`，观测到 `changed` 即判为 `fail`，观测到 `unknown` 或存在未闭合残余未知项即判为 `unknown`，否则才判为 `pass`。实录会话中发送了四条断言，得到两个 pass 和两个 fail。尽管两份构建源自同一行源码，但 `total` 断言还是失败了，因为 `-O2` 将循环展开成了 62 条指令，而 `-O1` 只有 13 条；文本不同并不代表行为不同。反之亦然：查找表里写错常量的重建代码仍可能打印出相同的汇编文本，导致文本断言在一个错误函数上通过。工具内部既不运行函数，也不编译函数。

### 你需要自行运行的两条路径

第一条路径将原函数与候选函数以不同名称编入同一个程序，运行覆盖各类边界风险的测试网格，记录包括陷阱在内的每一个网格单元。第二条路径用原版编译选项重编译候选代码，掩码重定位字段，按形态比对重定位记录，并读取它们指向的常量。每条路径为每个函数生成一条断言，每条断言链接所覆盖函数的档案记录。缺少编译器时，行为断言的状态是 `unknown`，既不是跳过也不是通过。

### 权限来源与 ID

`authority` 设为 `controlled-replay`，因为该证明来自你主动运行的测试框架，而不是仅凭目标文件本身就能得出；若写成 `shipped-artifact` 就等于声称文件本身足以证明等价性，而事实并非如此。ID 除了自身以外不排除任何字段：只要增加一条断言或一次运行记录，内容和 ID 都会改变，因此后续在装有编译器的宿主机上补跑后生成的证明是一条新记录，新旧两条记录都应保留。没有任何公开工具会产出这条记录，但义务台账需要它，所以由你负责铸造。

### 如何驱动工具验证器

该验证器属于没有对应 CLI 命令的 65 个 MCP 工具之一，因此必须由 stdio 客户端依次发送 `initialize`、initialized 通知以及 `tools/call`。两份函数档案和比对记录必须处于同一条连接中，因为验证器读取的是当前连接的证据包，关闭连接会清空保留记录；关闭前务必导出证据包。

### 逐字照搬的就绪规则

任何阶段结果为 fail、unknown、unsupported、truncated 或 skipped 时，汇总结果绝不等于 pass。这句话本身就是聚合函数的完整定义。

## Follow-ups

- **Level 3:** 为什么权限来源是 `controlled-replay` 而不是 `shipped-artifact`？ Expected: 结论来自你受控执行的运行与重编译过程；单个交付文件本身无法证明两个函数等价。
- **Level 4:** 比对记录的整体状态是 `unknown`，为什么验证器却让两条 `percent_change` 断言都通过了？ Expected: 每条断言只读取自己指定的维度；处于未知状态的维度是 `references`，它打开的残余未知项也只指名 `overall` 与 `references`。
- **Level 4:** 下周 CI 宿主机装上了编译器，这条记录会如何演变？ Expected: 重新运行行为断言并通过后，由于记录内容变化，会铸造出一个新的 ID，而早先那条 `unknown` 记录会作为历史保留。

## Wrong answers

- "验证器返回 pass 就证明重建版与原版完全等价。" 它自己的局限性声明已经明确否定这一点；它只是在单一维度上比较了反编译器文本。
- "既然字节已经匹配，在 CI 上就把行为断言标成通过吧。" 任何弱于 pass 的结果都不能凑成 pass；缺失运行只能记为 `unknown`。
- "补跑结果后继续沿用同一个 ID。" ID 是内容哈希；内容变动后的记录就是一条新记录。

## Taught in

[重建证明课程](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)铸造了证明记录及其失效封闭聚合器，[校验章节](../../../manuals/reverse-engineering-101/sections/7-1-verify-reconstruction.md)展示了四条评分断言与就绪规则，而[外部证明框架章节](../../../manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md)执行了两条独立验证路径。
