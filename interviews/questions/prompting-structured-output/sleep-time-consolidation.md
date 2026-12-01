---
id: sleep-time-consolidation
title: 将记忆整合移出关键路径
card: prompting-structured-output
kind: tradeoff
level: 3
roles: [agentic-ai-engineer, applied-ai-engineer]
rounds: [system-design, design-review]
tags: [agent-memory, memory-blocks, sleep-time, latency]
minutes: 10
lessons: [phases/14-agent-engineering/08-memory-blocks-sleep-time-compute, phases/14-agent-engineering/07-memory-virtual-context-memgpt]
manuals: []
practice: []
cheatsheet: [context-engineering]
related: [prompting-structured-output/take-home-two-tier-memory, prompting-structured-output/fusion-weights-per-product]
updated: 2026-11-03
---

一个助手的尾部延迟不断攀升，因为每一轮在回复用户之前都要先裁剪、摘要并核对记忆。一项方案提出把这些工作移交给在用户空闲时运行的第二个智能体。这种拆分能换来什么收益、会付出什么代价，又会引入什么新的故障模式？

## Short answer

拆分把记忆整理工作移出了关键路径，因此回复不再需要等待整合完成，而且由于没有人在等待结果，后台智能体可以使用更慢但更强的模型。它的代价是需要维护第二个智能体、一套共享记忆块存储以及两者之间的协调逻辑。由此引入的新故障是静默漂移：后台智能体改写了某个记忆块而主智能体毫不知情，因此必须对记忆块做版本化、在追踪链路中暴露差异，并在后台写入者修改人设或安全记忆块时将其视为不可信写入方。

## Full answer

### 主智能体保留什么

三层结构。核心记忆（Core memory）始终留在提示词中，由带类型的记忆块组成，每块包含 ID、标签、值、字符上限以及指导模型何时编辑它的描述：包括人类信息块、人设块，以及任务或安全块等自定义块。召回记忆（Recall）是对话历史。归档记忆（Archival）是外部存储。主智能体负责响应对话轮次，并通过 `block_append`、`block_replace`、`block_read` 和 `block_summarize` 进行原始写入。

### 后台智能体做什么

它在用户空闲时读取对话记录和上下文，将学到的信息写入共享记忆块，执行去重和摘要压缩，并把被推翻的旧事实标记为失效。这带来三个特性：回复路径零额外延迟、可以使用更强但更贵的模型，以及在无人等待时获得天然的整合窗口。

### 三类故障及防护手段

| 故障类型 | 防护手段 |
|---|---|
| 记忆块膨胀：追加操作撞上字符上限 | 在可能超过上限的写入之前先运行摘要器 |
| 静默漂移：记忆块被改写但主智能体无感知 | 对记忆块做版本化，每次写入记录旧值与差异，暴露单块变更历史 |
| 投毒式整合：攻击者可控内容进入核心记忆 | 将后台智能体视为不可信写入者；修改人设或安全块前必须经过第二个智能体复核才能提交 |

### 把重计算留在休眠通道

文本重叠度超过 90% 的记录去重属于后台通道的工作，绝不应放在关键路径上；课程练习对此有明确要求。

## Follow-ups

- **Level 3:** 为什么后台智能体可以使用更昂贵的模型？ Expected: 因为它不受在线延迟约束，所以可以负担得起速度更慢但能力更强的模型。
- **Level 3:** 某个记忆块不断逼近字符上限，什么时候触发什么操作？ Expected: 在即将导致该块超出上限的写入之前运行块摘要器；触发阈值需要在摘要调用次数和溢出风险之间权衡。
- **Level 4:** 如何让后台的记忆改写过程对运维可见？ Expected: 为每个记忆块建立版本，每次写入记录旧值与差异，并暴露单块历史记录，以便排查智能体为何遗忘某条信息。
- **Level 4:** 如果后台智能体读取了攻击者可触达的内容，应该如何控制风险？ Expected: 将其视为不可信写入者；任何对人设块或安全块的修改都必须经过第二个智能体复核后才能提交。

## Wrong answers

- "整合很快，直接在每轮结束时顺便跑完就行。" 它正处于关键路径上，而尾部延迟飙升恰恰就是问题所在；拆分的目的就是让回复绝不等待。
- "后台智能体用最便宜的模型来省钱。" 这里恰恰是唯一用得起更强模型的位置，而且它的改写结果会影响之后每一轮对话。
- "关键路径上也顺便做一遍去重，反正代码一样。" 课程明确只把去重放在休眠通道执行，绝不在用户等待时运行。

## Taught in

课程[记忆块](../../../phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/)给出了三层架构、记忆块模式、后台智能体及其故障模式，课程[虚拟上下文](../../../phases/14-agent-engineering/07-memory-virtual-context-memgpt/)则奠定了它所扩展的双层模式。
