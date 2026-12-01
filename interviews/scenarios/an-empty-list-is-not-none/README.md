---
id: an-empty-list-is-not-none
title: 被智能体误读为“无”的空列表
card: scenarios
kind: incident
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [evidence, coverage, unknowns, reverse-engineering, agents]
minutes: 25
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: []
related: [scenarios/plausible-is-not-equal, scenarios/exit-zero-was-not-a-pass]
updated: 2026-11-03
system:
  version: rea 6.7.0 at 27dc42d with the Ghidra provider
  model: no model; the fixtures are the ledger binaries built at -O1 and -O2
  hardware: one aarch64 Mac
source:
  - manuals/reverse-engineering-101/capture/out/10-mcp-09-analyze-function-percent-change-O1.json
  - manuals/reverse-engineering-101/capture/out/11-inspect-evidence-bundle-O1.json
  - manuals/reverse-engineering-101/sections/5-2-residual-unknowns-and-coverage.md
  - manuals/reverse-engineering-101/sections/4-6-analyze-function-and-pseudocode.md
---

## Situation

某编码智能体通过以 Ghidra 为后端的 rea MCP 服务器分析 arm64 可执行文件 `ledger-arm64-O1`。它的任务是对 `_percent_change` 中的除法运算做安全审查。智能体调用了一次 `analyze_function`，随后在报告中写道：“该函数是叶子函数，不调用任何外部函数，因此该除法无法流向回调函数或处理程序。”审阅者询问这句结论的依据。智能体指向分析档案中的一行：空数组 `callees`。

审阅者不接受将这一行当作证明，要求你说明这份档案到底能证实什么、又不能证实什么。你手头有这份档案、证据包摘要中对应同一条记录的行，以及介绍这两项输出的手册章节。报告一小时后截止，而“叶子函数”这句判断正是整份审查后续推理的基础。

## Evidence

- [档案中的 callees 数组](evidence/the-callees-line.txt)
- [同一档案中的 unresolved_calls 数组](evidence/unresolved-calls.txt)
- [记录中的 relationship_coverage 字段块](evidence/the-coverage-block.txt)
- [记录中的十条局限性说明](evidence/the-limitations.txt)
- [证据包摘要中同一记录的 value_flow 计数](evidence/value-flow-counts.txt)
- [证据包摘要头部信息](evidence/bundle-summary-head.txt)
- [同一档案的汇编指令视图](evidence/the-assembly-facet.txt)

## Questions

1. `callees` 数组为空。请列举会产生这一相同结果的两个不同真实状态。
2. 记录中的哪个字段说明了 `callees` 集合的完整程度，其取值实际覆盖什么范围？
3. 局限性列表很长。其中哪一条限定了 `callees` 数组的含义，它如何改变报告中的那句话？
4. 证据包摘要报告了数据流的计数。为什么 rea 敢为那里的零值背书，却不为档案里的空数组背书？
5. 同一条记录中的哪项证据能够最终确定该函数是否发起调用？请写出报告应当采用的新表述。
6. 如果没有任何视图能解决该问题，你应当记录什么，又需要什么才能关闭该未知项？

## Walkthrough

1. **区分列表输出与事实断言。** 空的 `callees` 数组仅说明后端提供方没有返回已解析的调用引用，并不等同于“不存在任何调用”。会产生相同输出的两种状态分别是：函数确实没有任何调用，或者函数存在调用但 Ghidra 未能解析到其目标。智能体未作进一步核查就直接选定了前一种解释。
2. **检查第二个空列表。** `unresolved_calls` 同样为空。这排除了其中一种情况：Ghidra 没有发现指向未知目标的显式调用点。但它并不能排除那些根本未形成引用记录的计算跳转或间接控制流。
3. **阅读覆盖率字段块。** `relationship_coverage.status` 为 `complete`，其诊断句说明：仅返回已解析的 Ghidra 调用引用，未解析的计算调用或间接调用仍属于未知状态。这里的 `complete` 表示 rea 完整读取了后端提供的全部已解析集合，未因读取上限而截断。它是关于后端读取完整性的声明，而不是关于程序运行时行为的声明。
4. **定位适用的局限性条目。** 十条说明中的第七条指出，已解析引用元数据标识了 Ghidra 发现的边，而无目标的未解析流仍然未知。记录本身就写明了应如何解读其中的空数组。手册给出的原则也完全一致：缺失覆盖意味“未知”，而不是“不存在”。
5. **对比带有显式声明的计数。** 证据包摘要展示了同一记录的 `value_flow` 对象：`truncated` 为 `false`，且被省略的操作、输入与边数量均为 0。这些零值附带了明确标志，说明没有任何内容被截断。而 `callees` 数组没有这样的标志。带截断标志的零才是计数，不带声明的空列表只能说明“未观察到”。
6. **核查未知项计数器。** 摘要头部显示 `unknown_revisions` 为 0。该数字仅代表在导出证据包之前尚未登记过未知项，绝不代表本次调查已经没有悬而未决的问题。
7. **使用直接观测到的视图。** 汇编指令视图包含六条指令：比较并零值分支、减法、常量传送、乘法、有符号除法和返回。其中没有任何一条将控制权转移到其他函数。这段汇编来自 Ghidra 直接观测到的指令清单文本，它才是支撑“叶子函数”结论的真正证据。先前引用 `callees` 数组做实证，找错了依据。

## Resolution

报告中的结论本身是对的，但支撑结论的证据引用错了。修正后的表述应当写作：“`_percent_change` 的汇编指令共有六条且不含调用指令；分析档案在已解析引用完全覆盖范围内未报告任何已解析被调用方，且记录同时声明无目标的未解析控制流仍处于未知状态。”报告以汇编视图、覆盖率字段块和局限性条目作为主要依据，仅将 `callees` 数组列为次要观察信息。

团队也同步调整了智能体的撰写规范。新指令要求：凡是空列表，一律表述为“未观察到”并附带覆盖状态，绝不写作“无”。当没有任何观测视图能够敲定结论时，智能体必须调用 `record_unknown`，登记待确认问题、能够关闭该问题的权威来源以及建议执行的探针。对于函数调用类问题，对应的配置应为 `shipped-artifact` 权威级别与 `observed` 置信度，证据来自汇编指令或进程采集，这与 `compare_functions` 在登记未知项时的要求一致。

## Wrong turns

- "callees 数组为空且覆盖状态为 complete，因此可以证明该函数不调用任何对象。" complete 仅覆盖 Ghidra 返回的已解析引用。该记录自身的局限性条款明确写了：无目标的未解析流仍然未知。
- "直接记录一条残余未知项，带着未解决的问题提交报告。" 同一条记录中已经包含能够回答该问题的直接观测视图。在登记未知项之前，必须先读完所有可用视图。
- "证据包摘要显示零个未知项，说明所有问题都已闭环。" 该计数器只统计已经显式登记过的未知项，无法统计根本没人记录下来的问题。
- "直接采信伪代码视图，那里也没有显示函数调用。" 正如手册针对该函数指出的那样，伪代码是反编译器的推断结果，且类型置信度较低。应当引用原始指令，而不是对指令的推断解读。

## Generalize

工具返回结果中的列表，只代表工具观察到了什么，不代表客观世界里存在什么。在把空列表转述为“无”之前，先找到声明该列表覆盖范围的字段以及限定它的局限性条目；当面临选择时，优先采信附带截断标志的计数，而非裸空数组。如果某项视图属于推断解读，就去寻找同一对象的直接观测视图并引用后者；当没有任何观测足以定论时，把问题连同关闭它所需的证据标准一起记录下来。

## Taught in

[Reverse Engineering 101 的覆盖率章节](../../../manuals/reverse-engineering-101/sections/5-2-residual-unknowns-and-coverage.md#what-an-empty-list-proves)分析了这些相同日志行，[函数档案章节](../../../manuals/reverse-engineering-101/sections/4-6-analyze-function-and-pseudocode.md)列出了十六个视图并展示了这六条指令，[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)将超出证据范围的断言定义为智能体幻觉，而[第 35 课](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)则在 Python 中实现了未知项台账。
