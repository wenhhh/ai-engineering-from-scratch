---
id: agent-decides-alone
title: 决定智能体可自主做出的决策边界
card: behavioral
kind: tradeoff
level: 4
roles: [agentic-ai-engineer, applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [behavioral, design-review]
tags: [autonomy, authority, decision-modes, delegation]
minutes: 12
lessons: [phases/14-agent-engineering/45-delegate-with-isolation, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment]
manuals: []
practice: []
cheatsheet: [delegation-feedback, agent-planning]
related: [behavioral/locked-bounded-delegated, behavioral/split-that-only-looks-parallel]
updated: 2026-11-03
---

你的组织希望针对某类任务，允许编程智能体在无人介入的情况下直接合并变更。你需要制定一项策略，明确哪些决策可以由智能体自行决定。你会如何划定这条边界，又该如何随时间推移调整它？

## Short answer

边界的划分依据是影响后果和可逆性，而非任务难度。人类保留改变对外行为、风险姿态、权限授予或产生不可逆成本的决策权；智能体负责有界调研、具体实现、验证与审查。我在每份任务契约中将其表达为锁定、有界和委派三类决策，并且只在证据与回滚能力都足够可靠时扩大委派范围，这就是经校准的自主权，而非非开即关的固定开关。

## Full answer

### 经校准的自主权

系统在证据充分、回滚可靠的地方赋予自由度，而在影响后果严重的环节设置检查点。这是每一类决策自身的属性，因此策略应当按决策类别来编写，而不是按任务或按模型来划分。

### 人类保留与智能体可负责的事项

| 人类保留 | 智能体可负责 |
|---|---|
| 改变对外行为或兼容性的变更 | 局部结构、命名与可逆重构 |
| 改变风险或安全姿态的变更 | 返回事实表的有界调研 |
| 权限或访问控制授予 | 在独占路径内附带证明的具体实现 |
| 不可逆成本：数据迁移、删除、费用支出 | 对已完成交付物进行验证与只读审查 |

### 三种模式让边界可执行

任务契约中的每项决策都属于锁定、有界或委派之一。锁定决策带有明确的人类检查点。有界决策会规定限制范围（例如依赖白名单或重试次数区间），智能体在边界内提出方案。委派决策要求智能体说明选择理由并证明结果正确。模式的选择基于后果与可逆性，其理由也会被记录下来，以便后续团队修订。

### 边界如何演进

自主权的扩大以证据为前提。当某类委派决策具备完善的证明层、干净的回滚手段以及一段零事故运行窗口时，一项有界决策就可以转为委派决策。当某次事故暴露出控制缺失时，边界就会反向收紧，直到补齐相应控制为止。策略本身也是一项控制措施，需要指定负责人与复审日期。

### 永远不变的底线

证明必须与宣称匹配。单元测试不能证明对外接口路径无误，智能体的文字总结也不能替代对证明输出的实际查验。集成者审阅的是实际证明，而不是动听的叙述。

## Follow-ups

- **Level 3:** 如果智能体给出了充分理由，提议引入白名单之外的依赖，会发生什么？ Expected: 该有界决策会升级交给人类审批；智能体的理由只是决策的参考输入，而非自动获得的许可。
- **Level 4:** 如何安全地扩大某一决策类别的自主权？ Expected: 展示该类别下的证明层、回滚能力以及零事故运行窗口，然后再修改决策模式，并记录所依据的证据与复审人。
- **Level 4:** 出现什么证据会让你重新收紧自主权？ Expected: 发生了底层控制未能拦截的事故，这说明现有证明层比策略此前假设的更薄弱。

## Wrong answers

- "让智能体决定简单任务，把困难任务留给人类。" 难度并不是判断轴线；一个看似简单的删除操作可能完全不可逆，而一次复杂的重构却可能安全可逆。
- "自主权是按团队统一设置的单一开关。" 每类决策的后果与可逆性各不相同，单一开关无论朝哪个方向调整都会出错。
- "只要测试套件全部通过，就可以合并任何改动。" 测试套件只能验证局部契约；对外行为、权限变更和不可逆成本需要各自的专项证明与人类检查点。

## Taught in

课程 [带隔离的委派](../../../phases/14-agent-engineering/45-delegate-with-isolation/) 定义了经校准的自主权，课程 [编写保留判断力的规范](../../../phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/) 给出了三种决策模式。
