---
id: empty-list-is-not-absence
title: callers 为空且覆盖率状态显示 complete
card: evidence-reverse-engineering
kind: concept
level: 1
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, debugging]
tags: [reverse-engineering, evidence, coverage, unknowns, call-graph]
minutes: 6
lessons: [phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: [reverse-engineering-101#s-residual-unknowns-and-coverage, reverse-engineering-101#s-an-agent-investigation]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/observed-derived-inferred]
updated: 2026-11-03
---

在二进制逆向分析工具生成的 JSON 分析记录中，目标函数 `_grade` 的档案显示 `callers: []` 且 `callees: []`，而其 `relationship_coverage.status` 为 `complete`。智能体据此写道「没有任何代码调用 grade」。这条记录真正能支撑什么结论？怎样才能让智能体那句话成立？

## Short answer

状态为 `complete` 仅表示引擎完整返回了所有已解析的调用引用且未触及已知的读取上限；旁边的诊断信息明确指出未解析的计算跳转或间接调用仍然未知。记录中那条唯一的传入引用其实是来自函数起始表的 `DATA` 引用，而不是调用指令，因此该记录仅支撑「在此构建中没有任何已解析的调用指令以该函数为目标」。设计原则是缺失的覆盖率代表未知而非不存在，要让智能体的断言成立，需要实际运行一次或给出能覆盖间接调用的论证，因此诚实的做法是登记一条残余未知项并附上能闭合它的探针。

## Full answer

### 三个状态值与一个 null

`relationship_coverage` 说明了调用者与被调用者集合的完整程度：可以是 `complete`，也可以是带有限制原因和受限方向的 `partial`，或是附带原因的 `unknown`，对于不报告调用关系的操作则为 `null`。服务端的附加提示保留在 `limitations` 中，并不会直接把覆盖率降级为 partial。档案中确实有一部分会用数字声明自身覆盖范围：值流分析（Value flow）会明确报告是否发生截断，以及省略了多少次操作、输入与边。那里的零是工具愿意担保的精确计数；而其他地方的空数组只代表没有记录到元素，并不附带同等保证。

### 另外两份空列表揭示的同一道理

跨两个构建版本的证据包对比列出了仅存在于其中一个包中的十条记录，并将每一条都归类为类型为 `unresolved_branch` 的 `unknown`，因为证据包本身并没有标记声明自己就是完备集合。一个六文件应用的摘要视图报告了 `semantic_unknowns: 118` 并将自身覆盖率标为 `unknown`。它们共同证明了一件事：没有观测到并不等于不存在。

### 持久化记录尚未闭合的未知项

残余未知项是一条带有 `unk_` ID、修订链、状态以及闭合所需证据的持久化记录。该 ID 由领域名、折叠空白后的问题文本以及目标范围摘要共同哈希生成，因此两位分析师针对同一文件提出相同问题时会得到完全相同的 ID，第二次调用 `record_unknown` 将返回 `already-exists`。每次变更都会生成一条引用上一版摘要的新修订，每次修改自身也是一条权限为 `analyst-inference` 的证据记录，只有具备所需权限的观测记录才能将解决方案标记为 `verified`。针对这份函数档案的未知项追问运行时是否会有任何路径调用 `_grade`，其闭合探针就是一次动态运行或对计算跳转目标的读取。

## Follow-ups

- **Level 1:** 函数档案中确实列出了唯一一条传入引用，它是什么？ Expected: 一条来自函数起始表项的 `DATA` 引用，供栈回溯器（unwinder）与崩溃报告器使用，并非分支或调用指令。
- **Level 2:** 为什么值流分析计数中的零比空 callers 数组更有分量？ Expected: 该计数是工具对其是否发生截断作出的明确声明，而空数组除了已解析引用之外不提供任何完备性保证。
- **Level 2:** 如何把尚未闭合的问题记录下来以便跨会话留存？ Expected: 调用 `record_unknown`，写入问题内容、所需权限与置信度以及建议探针；其 ID 直接由问题派生。
- **Level 3:** 两名分析师同时更新同一条未知项，如何防止后者覆盖前者的修改？ Expected: `update_unknown` 接收 `expected_revision` 参数，一旦版本过时就返回 `revision-conflict`，迫使后一位重新读取最新版本后再做决定。

## Wrong answers

- "`complete` 意味着列出了所有可能发生的调用。" 它只表示返回了全部已解析引用；间接调用与计算调用仍然处于未知状态。
- "空列表意味着完全不存在。" 它只表示没有观测到；设计规则明确规定缺失覆盖率即为未知。
- "在报告里写一句话把未知项关闭即可。" 闭合未知项必须依赖满足置信度与权限要求的证据 ID，绝不能只凭文字说明。

## Taught in

[覆盖率章节](../../../manuals/reverse-engineering-101/sections/5-2-residual-unknowns-and-coverage.md)定义了该字段与未知项记录，[智能体调查章节](../../../manuals/reverse-engineering-101/sections/8-2-an-agent-investigation.md)展示了 `DATA` 引用的陷阱，而[证据课程](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)构建了完整的修订链。
