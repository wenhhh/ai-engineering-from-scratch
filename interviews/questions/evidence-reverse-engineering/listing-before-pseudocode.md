---
id: listing-before-pseudocode
title: 四个测试全过，但重建版足足有 26 字节
card: evidence-reverse-engineering
kind: debug
level: 2
roles: [agentic-ai-engineer, applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, coding]
tags: [reverse-engineering, decompiler, pseudocode, rebuild, integer-width]
minutes: 8
lessons: [phases/13-tools-and-protocols/34-lifting-to-pseudocode, phases/13-tools-and-protocols/36-rebuild-and-prove-equal]
manuals: [reverse-engineering-101#s-a-proof-harness-outside-rea]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/observed-derived-inferred]
updated: 2026-11-03
---

智能体完全依据反编译器生成的 C 伪代码输出重建了目标函数 `percent_change`。伪代码写着 `undefined1 [16] percent_change(int param_1, int param_2, ulong param_3)`，并包含 `lVar1 = (long)((param_2 - param_1) * 100)`。智能体据此写出 `(int)(((long)after - before) * 100 / before)`，四个手写测试全部通过。然而同一条记录的反汇编列表写着 `IMUL EAX, ESI, 0x64`、`CDQ`、`IDIV EDI`。这里出了什么错？应当遵循什么规则？

## Short answer

反编译器在伪代码里凭空多出的双寄存器宽度返回值（16 字节）和第三个参数都是反编译器的推断，而不是程序本身的逻辑：`idiv` 会写入寄存器对 `EDX:EAX`，零保护分支又没有改写 `EDX`，于是反编译器虚构了一个 16 字节返回值并把 `%rdx` 当作输入参数。反汇编列表清楚表明每条运算都是 32 位宽，因此忠实的重建写法是在 `int` 内计算 `100 * (after - before) / before`；`long` 版本对未回绕的乘积做除法，会在 26 个溢出单元上失败，同时编译出 26 字节代码而原版只有 16 字节。应当遵循的规则是：先读反汇编列表再读伪代码，严格按指令操作位宽编写重建代码，并注明所依据的记录 ID。

## Full answer

### 逐行分辨指令依据与反编译器猜测

| 差异项 | 判定 |
|---|---|
| 返回类型 `undefined1 [16]` 对 `int` | 猜测；`idivl` 写入两个寄存器且没有调用方限定返回位宽 |
| `param_3` | 由上一条猜测衍生出的猜测；零分支之所以读取 `%rdx`，完全是因为反编译器猜错了返回宽度 |
| `lVar1 / (long)param_1 & 0xffffffff` 对 `/ param_1` | 指令依据；`cltd` 加 `idivl` 就是带符号扩展的 32 位除法，两种文本都在描述它 |
| 先判断 `if (param_1 != 0)` | 指令顺序；分支跳转到零返回路径，先打印哪条分支只是展示偏好 |

背后有机器指令支撑的差异属于展示层选择。没有指令支撑的差异则是猜测，而猜测随时可能偏向错误的一方。

### 为什么四个手写测试都能通过

朴素用例避开了所有棘手类别。只要 `(after - before) * 100` 能装进 32 位，回绕前后的乘积就完全相同，因此从未跨过溢出边界的测试只会看到两个行为一致的函数。而在包含溢出单元的网格上，`long` 重建版会在 26 个单元上失败，全都是 `|before| > 1` 的情况；当 `before` 等于 1 或 -1 时，64 位商截断后碰巧回到回绕值，于是两者意外一致。

### 代码体积最先发出了警告

用原版编译选项编译时，`long` 重建版占用了 26 字节：`movslq`、`imulq`、`cqto` 和 `idivq` 替换掉了原本的 32 位指令。体积是诊断线索而非验收标准，况且反汇编列表早在编译前就已经把位宽展示得一清二楚。

### 相关研究对这一模式的揭示

一项 2026 年针对反编译系统的研究发现，许多候选重建能通过基准测试里的全部用例，却在模糊测试输入下分崩离析。性能最强的精炼模型虽然将可编译率从 75% 提高到 90%，行为匹配率却从 74% 跌到了 62%，根因正是模型虚构了字段、类型、被调函数与保护条件，把反编译器原本暴露在文本中的未知项给掩盖掉了。这里的 `long` 重建正是一个典型的虚构类型案例。

## Follow-ups

- **Level 2:** 为什么那四个测试没能抓出这个问题？ Expected: 它们都没有让乘积超出 32 位，而在乘积未溢出的范围内两个版本结果完全相同。
- **Level 3:** 哪些输入会暴露差异，哪些又会碰巧隐藏差异？ Expected: 满足 `|before| > 1` 的溢出单元会失败；`before` 为 1 或 -1 时因宽商截断回同一回绕值而碰巧一致。
- **Level 3:** 在运行任何测试之前，26 字节的体积告诉了你什么？ Expected: 更宽的指令形式替换掉了 32 位指令，说明候选代码正在使用与反汇编列表不同的位宽计算。
- **Level 4:** 精炼模型的这项研究结论如何改变你阅读「干净伪代码」的方式？ Expected: 当伪代码通过填补未知项而显得签名干净时，它往往是为了错误的原因而看起来正确；应当保留不美观但忠实的形态，并把没有指令支撑的部分记为未知。

## Wrong answers

- "反编译器坏了，直接忽略它的输出。" 它识别出的指令是正确的；被猜测的只是指令未锁定的部分，而同一条记录里的反汇编列表就是现成的纠正依据。
- "`& 0xffffffff` 是反编译器的缺陷。" 它准确描述了符号扩展除法的 32 位截断语义。
- "十个测试都通过了，可以上线。" 必须用包含溢出、负数、舍入与陷阱单元的网格来检验；那十个朴素用例避开了所有边界风险。

## Taught in

[提升至伪代码课程](../../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/)填完了这张差异判定表，[重建证明课程](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)运行了网格测试，而[外部证明框架章节](../../../manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md)记录了 26 个失败单元与 26 字节候选版。
