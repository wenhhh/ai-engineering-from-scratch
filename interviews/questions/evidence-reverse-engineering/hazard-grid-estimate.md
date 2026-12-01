---
id: hazard-grid-estimate
title: 需要多少网格单元才能证明两个小函数等价
card: evidence-reverse-engineering
kind: estimate
level: 3
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, agentic-ai-engineer]
rounds: [ml-depth, coding]
tags: [reverse-engineering, differential-testing, input-grid, overflow, undefined-behavior]
minutes: 10
lessons: [phases/13-tools-and-protocols/36-rebuild-and-prove-equal]
manuals: [reverse-engineering-101#s-a-proof-harness-outside-rea]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/byte-match-is-not-source, evidence-reverse-engineering/listing-before-pseudocode]
updated: 2026-11-03
---

请为接下来的差分测试设计一套输入网格，并排对比原版与重建版 `percent_change(int before, int after)` 和 `grade(int score)`，使反汇编列表暴露的每一种边界风险都至少对应一个测试单元。估算总共需要多少个测试单元、分别归属于哪些类别，以及沿用反编译器 `long` 类型的重建版会在多少个单元上失败。

## Short answer

直接从反汇编指令列表里可以逐条读出全部边界风险：`TEST EDI, EDI` 对应的零保护分支、负操作数的向零截断、用于舍入的先乘后除顺序、`IMUL EAX` 引起的 32 位回绕、当回绕乘积为 `INT_MIN` 且除数为 -1 时的除法陷阱，以及对 `grade` 而言每个分数段边界两侧和超出 switch 范围的输入。十个 `before` 值与七个 `after` 值交叉构成 70 个单元，加上 22 个分数用例共 92 个单元，分布为：32 个溢出、17 个负数、14 个边界、12 个常规、7 个零保护、5 个负数截断、2 个超范围、2 个舍入和 1 个陷阱。采用 `long` 的重建版会在所有满足 `|before| > 1` 的溢出单元上失败（共 26 个），而阈值写法的 `grade` 重建会在两个超范围单元上失败，因此这对看似合理的重建在全部十个朴素用例都通过的情况下仍会在 92 个单元中错掉 28 个。

## Full answer

### 每种边界风险对应一类测试

差分测试将自动生成的用例同时喂给两套可比较系统，难点在于如何评判输出。在这里原版二进制就是基准神谕（Oracle），唯一的问题是两者可能在何处产生分歧，而每一类输入正对应一个这样的问题。零保护单元触发提前返回。负数单元验证 `-9 / 10` 等于 0 且 `-10 / 10` 等于 -1。舍入单元验证 `(105 - 100) * 100 / 100` 等于 5 而不是 0。溢出单元让 `(after - before) * 100` 超出 32 位范围。唯一的陷阱单元令回绕后的乘积恰好等于 `INT_MIN` 且 `before` 等于 -1：差值为 536870912，乘以 100 后回绕为 -2147483648，而除数为 -1。

### 为什么溢出属于测试范围

有符号整数溢出在 C 标准中属于未定义行为，随机程序生成器通常会避开未定义行为，因为在那里神谕分歧属于噪声。但这里的神谕是一个已编译的目标文件，它具有唯一确定的机器行为，因此溢出单元必须纳入范围；关键在于分清哪些测试单元依据的是语言标准，哪些依据的是已编译的机器字节。反汇编列表已经给出答案：乘法只保留低 32 位，因此重建版也必须如此。

### 宿主机体系结构是结果的一部分

在 x86-64 上，陷阱单元会触发除法错误异常，因为商无法装入 32 位，测试驱动会将 `SIGFPE` 捕获并记为值 `trap`。在 AArch64 上，`sdiv` 指令不会触发陷阱，而是直接返回 -2147483648。记录在案的 arm64 宿主机运行在该行输出了该数值并标注 `match: true`，而同一网格在 x86-64 上运行则记录字符串 `trap`。报告必须在每一行旁标明体系结构，缺少宿主机名称的证明是不完整的。

### 模型预测与实测运行保持分离

基于反汇编列表编写的 Python 模型（显式包含 32 位回绕与 C 风格除法）会预测每个单元的输出；实机运行则负责观测实际输出。零分歧说明模型与二进制在每个单元上完全一致。模型属于衍生（derived）证据，运行属于观测（observed）证据，报告必须将两者存放在不同字段中，绝不混为一谈。

## Follow-ups

- **Level 3:** 为什么还要包含在 C 语言中属于未定义行为的输入单元？ Expected: 因为基准神谕是一个行为固定不变的已编译目标文件，且反汇编列表明确展示了位宽，重建版必须忠实于机器字节而非语言标准。
- **Level 3:** 在 32 个溢出单元中，`long` 类型的重建版碰巧通过了几个，为什么？ Expected: 通过了六个，即 `before` 为 1 或 -1 的单元，因为 64 位商在截断回 32 位时恰好与回绕后的结果吻合。
- **Level 4:** 这套网格在 arm64 宿主机上全部通过，对 x86-64 而言还有什么尚未证明？ Expected: 陷阱单元尚未被证明，因为原版在该单元上的结果随体系结构而异；必须在 x86-64 上重新运行或在报告中明确限定宿主机。
- **Level 4:** 如果把网格扩展到 `total(const int *values, int count)`，会出现哪些测试类别？ Expected: 计数为 0、负计数、单元素数组以及在 32 位处回绕的累加和，每一类都对应反汇编列表中的具体指令。

## Wrong answers

- "手写十个单元测试就够覆盖了。" 那十个测试在两个错误重建版上全都通过了，因为它们没有跨过位宽边界或 switch 上界。
- "用模糊测试（Fuzz）代替网格。" 随机输入能发现分歧却无法指出具体是哪项边界风险；按指令划分类别才能明确失败说明什么、通过覆盖了什么。
- "跳过除以负一的单元吧，没人会那样调用。" 它恰恰是唯一依赖宿主机体系结构的单元，而且报告必须显式写明宿主机。

## Taught in

[重建证明课程](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)构建了输入网格与测试驱动，而[外部证明框架章节](../../../manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md)记录了 92 个单元、28 处不匹配以及 arm64 宿主机上的陷阱行。
