---
id: plausible-is-not-equal
title: 重写函数看似合理，实则并不等价
card: scenarios
kind: incident
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth, design-review]
tags: [reverse-engineering, verification, decompiler, evidence, agents]
minutes: 30
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: []
related: [scenarios/an-empty-list-is-not-none, scenarios/exit-zero-was-not-a-pass]
updated: 2026-11-03
system:
  version: rea 6.7.0 at 27dc42d with the Ghidra provider
  model: no model; the fixtures are the ledger binaries built at -O1 and -O2
  hardware: one aarch64 Mac
source:
  - manuals/reverse-engineering-101/capture/out/10-mcp-22-verify-reconstruction.json
  - manuals/reverse-engineering-101/capture/out/17-harness.txt
  - manuals/reverse-engineering-101/capture/out/17-harness-execute-plausible.json
  - manuals/reverse-engineering-101/capture/out/17-harness-execute-equal.json
  - manuals/reverse-engineering-101/capture/out/17-harness-bytes.json
  - manuals/reverse-engineering-101/sections/7-1-verify-reconstruction.md
  - manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md
---

## Situation

一名智能体接到任务，需要根据 Ghidra 伪代码重写 `ledger` 测试夹具中的两个函数 `percent_change` 和 `grade`，以便团队移除原始目标文件。它采用反编译器给出的 `long` 类型编写了 `percent_change`，并用四个阈值比较实现了 `grade`。随后它运行了课程测试框架中手写的十个测试，十个全部通过。接着它针对覆盖 `-O1` 与 `-O2` 两次构建的两条 `compare_functions` 记录调用 `verify_reconstruction`，看到两条声明通过、两条失败，便汇报称：“percent_change 已验证等价；total 在两次构建之间发生了变化，说明编译器把它编坏了。”

团队负责人看完报告后提出两个问题。该工具中一条通过的声明能证明函数的什么性质，一条失败的声明又证明了什么？又该由哪项测试来裁定重写后的函数是否与原函数等价？你手头有验证记录、测试框架说明，以及两组候选函数对的测试框架输出。

## Evidence

- [验证状态、摘要与第一条声明](evidence/verify-status-and-first-claim.txt)
- [total 汇编比对声明](evidence/total-assembly-claim.txt)
- [测试框架的构成与实际运行内容](evidence/the-harness.txt)
- [智能体提交的函数对在网格上的表现：头部摘要与首个不匹配点](evidence/plausible-pair.txt)
- [阈值写法在 grade 中出错的两个网格单元](evidence/plausible-grade-misses.txt)
- [等价函数对在同一网格上的结果](evidence/equal-pair.txt)
- [字节比对中存在一处查表项错误的重写实现](evidence/wrong-constant-passes-bytes.txt)

## Questions

1. 有一条声明以 `observed_status: "unchanged"` 通过。它实际比较了什么？这里的 unchanged 又是什么意思？
2. 尽管两次构建来自同一行源码，`total` 的声明却失败了。声明失败是否意味着函数的行为发生了改变？
3. 智能体提交的函数对通过了全部十个朴素测试。在 92 个网格单元中它做错了多少个，这些失败属于哪几类风险？
4. 哪一组函数对在每个网格单元上都一致？在认定它等价之前，它还必须通过什么检查？
5. 若某个候选实现仅有一项查表值错误，其掩码后的字节与重定位记录仍完全匹配。什么检查能抓住它？
6. 请按顺序列出重写函数的验收规则。

## Walkthrough

1. **看清验证器到底在比较什么。** 这份验证记录的 `status: "fail"` 下有两条通过和两条失败的结构声明。第一条声明 `percent-change-assembly` 显示 `pass`，观测状态为 `unchanged`。结构声明的状态源于所引用 `compare_functions` 结果中的某个维度，而这个维度只是对 Ghidra 输出文本做的行级差异比对。因此，通过只说明两份汇编文本逐行一致，仅此而已。记录自带的局限性说明也明确指出，声明通过并不证明整个实现等价。
2. **读懂失败的那条声明。** `total-assembly` 显示 `fail`，观测状态为 `changed`。`total` 的 `-O2` 构建之所以与 `-O1` 的 Ghidra 文本不同，是因为优化器展开了循环。手册统计显示它有 62 条指令，而 `-O1` 只有 13 条。同一行源码，两份文本。文本声明失败并不代表行为改变，智能体关于“total 被编坏”的结论毫无依据。
3. **了解测试框架做了什么。** 测试框架说明描述了两个阶段。第一阶段将原始源码和各个候选实现编译进同一个程序，并在 92 个网格单元上同时运行双方。第二阶段按原始目标环境编译各候选实现，并在屏蔽重定位字节后与原始目标文件对比。rea 6.7.0 本身不包含这两个阶段；这正是智能体本该运行却没有运行的部分。
4. **查看智能体函数对在网格上的表现。** 这个“看似合理”的函数对由 `long` 版本的 `percent_change` 与阈值版本的 `grade` 组成。`naive_passed` 为 true，但不匹配列表紧接着就开始报错：在 `before` 为 3、`after` 为 2147483647 时，原函数返回 -133，而候选实现返回 -1431655899。手册统计整份文件共有 28 个出错单元（总共 92 个），其中 26 个是 `percent_change` 的溢出单元：原实现会在除法前将乘积截断回 32 位，而 `long` 版本没有这样做。
5. **查看 `grade` 出错的两个单元。** 阈值写法在分数为 110 和 `INT_MAX` 时均返回 4，而原 `switch` 语句在这些值上没有匹配分支，会返回 0。这类风险称为“超出 switch 范围”。十个朴素测试从未触及这两类风险，所以全部通过了。
6. **检查等价函数对。** 先做乘法再除法并保留 `switch` 结构的那组实现，在同样的 92 个网格单元上不匹配列表和预言机分歧列表均为空。这标志着第一阶段通过，但仍然不能证明编译后的字节等价。
7. **查看第二阶段如何对待错误常量。** 候选实现 `grade_case10_wrong` 在屏蔽重定位后有 46 个代码字节与原实现一致，且拥有一条偏移量、类型和节区都相同的重定位记录，但状态仍是 `fail`。它的查找表内容是 1, 2, 3, 4, 3，而原表是 1, 2, 3, 4, 4。只有顺着重定位去读取目标数据才能抓住这个错误。一个重写实现完全可能通过文本声明、通过掩码字节比对，但算出的等级依然是错的。

## Resolution

必须撤回并彻底重写原本的等价性报告：测试里通过的那两条 `percent_change` 声明仅表示 Ghidra 为两次构建打印出了相同的文本，而失败的那两条 `total` 声明仅表示它打印出了不同的文本；两者都与函数行为无关，`-O2` 构建也并未损坏。智能体的两个候选实现只是“看似合理”：能编译、能通过十个朴素测试，却在 92 个网格单元里错了 28 个。应当接收的是先乘再除的 `percent_change` 与使用 `switch` 的 `grade`。它们在全部 92 个网格单元上与原函数一致，掩码后的字节与原目标文件相等，重定位记录形态相同，且重定位所指向的查找表在双方均为 1, 2, 3, 4, 4。

团队定下的验收规则分为四步，任意一步不达标都不能算整体验收通过：在 rea 中通过结构声明；第一阶段在指定宿主机上于全部网格单元达成一致；第二阶段匹配掩码后的字节与重定位记录；读取并比对每条重定位指向的字节内容。证明记录中还需同时写明宿主机架构与编译器信息，因为陷阱测试单元在这台 arm64 宿主机上会返回一个值，而在 x86-64 上会触发异常陷阱。

## Wrong turns

- "verify_reconstruction 对 percent_change 验证通过，说明重写实现已验证等价。" 这些声明对比的是原始函数两次构建的 Ghidra 文本，根本没看过重写代码，通过只意味着文本相同。
- "total 的声明失败了，所以编译器改变了 total 的计算逻辑。" 同一行源码也会生成不同文本。失败只说明文本有差异，不能再往外推论。
- "包括零除数和负分在内的十个测试都通过了，所以重写一定正确。" 这十个测试没有一个触及溢出单元或超出最后一个分支的分数，92 单元网格正是为此而设。
- "掩码字节相等且重定位匹配，所以可以跳过查表数据读取。" 这恰恰是唯一能拦截错误常量候选实现的检查。必须读取每条重定位所指向的字节。

## Generalize

验证器只能对它设计用来评估的声明打分，它的“通过”永远附带着自身打印出的前提限制。在采信任何结论前，先追问到底是什么与什么在做对比，以及你真正关心的交付物是否真的进入过输入。对于重写函数而言，等价是一条检查链，每一环都在拦截前一环放过的缺陷：文本、覆盖反汇编中每类风险的网格行为、掩码字节，以及这些字节所引用的数据。没有触及风险边界的测试就算全通过，也测不出该风险的任何情况。

## Taught in

[《逆向工程 101》的验证章节](../../../manuals/reverse-engineering-101/sections/7-1-verify-reconstruction.md#what-a-pass-does-not-prove)逐条解读了这四项声明，[测试框架章节](../../../manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md#leg-two-recompile-and-compare-bytes)在这些候选实现上运行了两阶段测试，[第 36 课](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)构建了该测试框架，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则界定了那种缺少状态检查支撑的成功声明。
