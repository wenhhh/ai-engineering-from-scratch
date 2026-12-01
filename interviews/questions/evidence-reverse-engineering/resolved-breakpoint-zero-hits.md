---
id: resolved-breakpoint-zero-hits
title: 所有断点都已解析但命中次数全为零
card: evidence-reverse-engineering
kind: debug
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [debugging, coding]
tags: [reverse-engineering, dynamic-analysis, debugger, inlining, verdicts]
minutes: 10
lessons: [phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program, phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: []
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/observed-derived-inferred, evidence-reverse-engineering/empty-list-is-not-absence]
updated: 2026-11-03
---

智能体汇报称「main 调用了 `bump`、`classify` 和 `sum_balances`」。你在 `-O2` 下编译该程序，在每个函数名上设置断点并在调试器中运行。程序打印出四行输出并以状态码 0 退出，而 `breakpoint list` 显示所有断点均为 `resolved` 且 `hit count = 0`。请对该调用边断言以及计划中的另外七条静态断言逐一作出裁决，并指出哪种测试框架失误会在一个确实发生调用的构建上也产出一份没有任何暂停记录的日志。

## Short answer

每个断点都显示已解析，说明符号存在且已在对应地址写入了陷阱指令；在程序完整运行并以状态码 0 退出后命中次数仍为零，说明没有任何取指执行抵达过这些地址，因此对该构建而言调用边断言被判为 `refuted`（仅这一条），原因是编译器内联了全部三次调用并把求和折叠成了常量 315。输出断言由那四行打印和退出码判为 `confirmed`，而参数寄存器、结构体字段偏移、内存写入与步长断言则均判为 `not-observed`，因为没有任何断点停下来检验它们，理由就是命中计数为零。造成无暂停日志的框架失误是使用了 `--auto-continue`：这种断点不会报告暂停事件，停止钩子也从不触发，所以第一版框架甚至在每次调用都会发生的未优化构建上也什么都没记录下来；改用普通断点、停止钩子以及固定配额的 `continue` 命令即可修复。

## Full answer

### 三种裁决，绝无第四种

在断点处实际检验并符合预期的断言判为 confirmed；检验后发现与预期不符的判为 refuted；没有任何断点能检验到的断言判为 not-observed 并写明原因。证据台账只把前两种作为权限为 `controlled-replay` 的观测记录接收，并将第三种保留为未闭合未知项。仅凭断点处于 resolved 状态，永远不能代替一次真实的命中运行。

### 驳斥裁决能说明什么、不能说明什么

原断言主张的是在这个程序的当前构建中 `main` 会调用这三个函数。对于当前 -O2 构建与这次运行而言它确实没有调用，且测试框架核实了程序完整跑完到退出（因为在退出前命中数为零只说明还没跑到调用点）。但原断言并没有说这些函数是死代码，这次运行也不能证明它们是死代码：`nm` 依然列出了它们，因为它们是外部导出符号，其他目标文件仍可能调用它们；而且优化构建的调试信息里只有四个 subprogram 条目、零个 inlined-subroutine 条目，连调试信息都没有记录内联。在这个构建里结构体的偏移 4 处依然存放着 `balance`，只是没有断点去读取内存证实它，`not-observed` 正好守住了这条边界。

### 作为对照的未优化运行

把同一份测试计划放到 `-O0` 构建上执行，一共触发了十一次暂停：三个函数名的命中次数分别为 1、3、1，而放在两个条件分支目标与直落路径上的四个边缘断点命中次数分别为 2、1、1、1。设在 `a->balance` 上的观察点（Watchpoint）触发了一次，旧值 250 变为新值 255，恰好对应一次 `by` 等于 5 的写入；入口断点处读出的第一行内存按 DWARF 偏移逐字解码也完全吻合。在 -O0 下全部八条断言都以 `confirmed` 收尾。

### 另外两个调试日志陷阱

不指明所属模块名而直接按地址设置的断点在整个运行期间都会保持 `unresolved` 且 `hit count = 0`，因为进程启动前的一个裸数字没有对应的代码节，只有指明模块才能把反汇编地址与加载地址关联起来。此外，进程退出后的第一条 `continue` 命令会直接终止整个命令文件，除非将 `interpreter.stop-command-source-on-error` 设为 false，否则 `breakpoint list` 根本不会执行，日志里也就读不到任何命中计数。

## Follow-ups

- **Level 3:** 为什么这次运行能驳斥调用边断言，却不能证明这几个函数是死代码？ Expected: 断言针对的是当前程序的 `main`；这些函数仍是导出符号，其他目标文件依然可能调用它们。
- **Level 3:** 在优化构建的运行中，`a->balance` 的观察点设在了哪里？ Expected: 根本没设上；它原本要在 `bump` 断点暂停时设置，而该断点从未命中，所以内存写入断言为 not-observed；此外常驻寄存器的局部变量也永远不会触发内存观察点。
- **Level 4:** 调试日志在 `breakpoint list` 之前就中断了，发生了什么，如何修改？ Expected: 进程退出后多执行了一条 `continue` 导致命令文件被提前终止；必须将解释器配置为出错时不停止读取命令脚本，才能保证命中统计表打印出来。
- **Level 4:** 为什么除了最终裁决之外还必须保留原始调试日志？ Expected: 所有裁决都是从日志衍生出来的，任何人都可以据此重新推导核验，且日志头部记录了命令行参数与调试器版本号。

## Wrong answers

- "命中次数为零说明这些函数是死代码。" 它只说明当前构建的这次运行没有执行流抵达这些地址；它们依然是导出符号，完全可能存在其他调用方。
- "`nm` 列出了它们，所以它们一定被调用了。" 符号表列出的只是导出函数；该优化构建的调试信息里显示四个 subprogram 且没有任何内联条目。
- "加上 auto-continue 让日志保持干净。" 带 auto-continue 的断点不会上报暂停事件，停止钩子也从不运行；看似干净的日志其实就是空证据。

## Taught in

[自有程序动态分析课程](../../../phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program/)实际运行了两种优化等级的构建并逐条裁决了每项断言，而[证据课程](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)将裁决存为观测记录并将未检验项保留为未知项。
