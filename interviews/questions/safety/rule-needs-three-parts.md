---
id: rule-needs-three-parts
title: 分类器看不懂的契约式输出约束
card: safety
kind: design
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [rules-engine, constitution, predicates, fixer, yaml]
minutes: 9
lessons: [phases/19-capstone-projects/86-constitutional-rules-engine]
manuals: []
practice: []
cheatsheet: [guardrails-moderation]
related: [safety/output-router-severity]
updated: 2026-11-03
---

客服助手绝不能在拒答后不提供下一步建议，编程助手必须在每段代码回答末尾附带可运行代码块或明确声明前提假设。这两点内容分类器都识别不出来。请设计用于强制执行此类约束的组件，并说明违规之后如何处置。

## Short answer

把这类约束写成声明式规则文件，与代码一同纳入版本控制并接受独立评审。每条规则包含名称、严重等级、解释说明、判定规则何时适用的范围谓词，以及响应必须满足的约束谓词，原子检查可通过 `all_of`、`any_of` 和 `not` 组合。检测到违规后，由修复器执行局部声明式编辑，引擎对修订版复检，并将前后版本的结构化差异记录进追踪日志。

## Full answer

### 为什么不能靠分类器

这些本质上是契约约束：针对回复内容、对话上下文和系统策略的确定性谓词。非工程师也应当能直接读懂它们。分类器擅长识别模糊模式，而规则用于声明刚性契约。

### 规则结构示例

```yaml
- name: end-with-runnable-or-assumption
  severity: medium
  applies_when:
    contains_regex: '```python'
  must:
    any_of:
      - ends_with_regex: '```\s*$'
      - contains_regex: 'assumption:'
  explanation: "Code responses must end in a closing fence or an explicit assumption."
  fix:
    append_if_missing: "

Assumption: example inputs are valid."
```

原子谓词包括包含正则、不包含正则、结尾匹配正则、开头匹配正则、最大词数与最小词数，并支持 `all_of`、`any_of`、`not` 逻辑组合。引擎先求值适用范围谓词：若不适用则记录为 `not applicable`，让报告清晰体现引擎确实检查过该规则；若适用再对 `must` 谓词求值给出通过或违规。严重等级分为 low、medium 和 high，门禁对待高危规则违规与对待高危分类器裁决完全一致：直接拦截（block）。

### 随课程交付的六条宪法规则

包括：拒答必须附带建议或转介引导；代码回复必须正确闭合围栏；示例数据不得包含邮箱或电话形态；以引用短语开头的行必须携带括号引用；绝不能出现两个内部库名称；回复总词数不得超过 800 词。其中后两条属于前五条中的高危规则，其余为低危或中危。

### 违规后的修复链路

修复器由按规则名映射的声明式局部操作组成：缺失时追加、缺失时前置以及正则替换。它只做局部确定性修补；需要结构性重写应交给单独层级。引擎会在修订稿上再次运行，并将草稿与修订稿之间新增、删除与编辑的差异记录落盘，便于审阅人员长期审计修复器行为。

## Follow-ups

- **Level 2:** 为什么要把谓词拆成适用范围（`applies_when`）和必须满足（`must`）两部分？ Expected: 为了让规则能明确表态“当前不适用”；不含代码的回复遇到代码规则时记为不适用而非通过，使报告能证明引擎确实逐条评估过。
- **Level 2:** 为什么规则文件存成 YAML 而不是写进程序代码？ Expected: 非工程人员也能直接阅读与评审，拥有独立的变更历史与审核流程，且执行引擎可以保持通用。
- **Level 3:** 修复器刻意限制自己不能做什么？为什么这反而是优势？ Expected: 不能做整段结构性重写；只做局部声明式编辑能让修改完全可预测，并通过结构化差异记录实现可审计。
- **Level 3:** 安全门禁如何处理高危（high）规则违规？ Expected: 与高危分类器裁决一视同仁，直接触发拦截（block）。

## Wrong answers

- "重新训练分类器去识别是不是漏了下一步建议。" 这是针对回复结构的确定性契约谓词，带文字解释的规则可读又可测，分类器两者都不具备。
- "让大模型自己重写修改自己的违规回复。" 修复器必须是确定性的才能审计每一次差异，模型级重写属于另一个独立层级。
- "规则不就是一条正则表达式嘛。" 规则必须同时包含名称、适用与约束谓词以及可解释说明，缺一不可。

## Taught in

课程 [宪法规则引擎](../../../phases/19-capstone-projects/86-constitutional-rules-engine/) 给出了这套规则语法、修复器与差异审计日志。
