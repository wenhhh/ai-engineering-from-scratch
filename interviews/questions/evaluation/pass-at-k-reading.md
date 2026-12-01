---
id: pass-at-k-reading
title: "Pass@1 为 0.6 而 Pass@5 达 0.95"
card: evaluation
kind: tradeoff
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [ml-depth, design-review]
tags: [pass-at-k, agent-eval, verifier, variance]
minutes: 8
lessons: [phases/19-capstone-projects/27-eval-harness-fixture-tasks]
manuals: []
practice: []
cheatsheet: [eval-driven-agents, agent-benchmarks]
related: [evaluation/two-pass-at-k-formulas]
updated: 2026-11-03
---

你的编程智能体在测试夹具套件上的 Pass@1 为 0.6，而 Pass@5 达到 0.95。一位经理认为这个智能体不合格，另一位经理却认为已经达标。这两个数字各自说明了什么？报告中应当包含哪些信息？

## Short answer

Pass@1 表明首次采样大约能在十分之六的任务上一次修好。Pass@5 表明五次采样中至少有一次通过的比例几乎覆盖所有任务，说明模型具备找到正确答案的能力，短板在于筛选。请将两者连同每项任务的原始通过次数一并报告，因为单独看 pass@k 会掩盖那种二十次才成功一次的智能体。

## Full answer

### 评估框架的计算方式

评估框架会将每项夹具任务运行 k 次。每次采样都会经过确定性验证器（Deterministic verifier）检查：输出文件与预期文件一致、正则表达式匹配，或者 Shell 命令以零退出码结束。单任务通过率 p 为通过次数除以采样次数。Pass@k 表示 k 次采样中至少有一次通过的概率。框架还会保存原始通过计数，让审阅者能看到比例背后的方差。

### 解读两者之间的差距

较低的 Pass@1 搭配很高的 Pass@5，说明智能体输出具有随机性而非缺乏能力。改进路径是采样加排序：生成多个候选解并交由验证器挑选，不一定非要追加更多训练。但在生产环境中若没有部署选择器，用户只会拿到第一次采样的结果，因此 Pass@1 才是用户真正体验到的水平。

### 为什么两个指标都要保留

单独看 pass@k 容易粉饰真实故障。一个二十次尝试才成功一次的智能体，在二十次采样通过率上也能拿到不错的分数，但实际几乎毫无用处。评估框架同时打印两个数字，防止任何一方只挑有利于自己结论的数字解读。

### 报告的其余要素

该评估框架旨在阻止三类失败：未经验证的通过（智能体自称成功却无人校验）、未检出的回退（某次提示词改动让热门任务提升 4%，却让冷门任务退步 14%），以及任务集漂移（周一跑了 100 项任务，周五只跑了 95 项，因为其中五项被重命名了）。因此报告必须涵盖 Pass@1、pass@k、逐任务通过计数、平均与第 95 百分位延迟以及平均成本，且每次运行都使用完全固定的同一份任务清单。

## Follow-ups

- **Level 2:** 生产环境中需要什么组件才能把高 Pass@5 转化为高 Pass@1？ Expected: 需要一个能选出通过样本的验证器（例如实际运行测试）；没有它，用户就只能拿到首次采样结果。
- **Level 2:** 为什么评估框架要在比率旁边打印原始通过次数？ Expected: 为了展示每项任务的方差，并暴露那种多次尝试才偶然成功一次的任务。
- **Level 3:** 周一到周五通过率上升了，但期间有五个夹具被重命名，这个提升可信吗？ Expected: 不可信；任务集合已经发生变化，两次运行不可比，框架每次都必须按固定顺序跑完所有夹具。
- **Level 3:** 该评估框架主要用来防范哪三种失败模式？ Expected: 未经验证的虚假通过、跨任务的隐蔽回退，以及任务集漂移。

## Wrong answers

- "Pass@5 才是真正的能力分数。" 它测的是配合筛选后的上限；除非你真的上线了选择器，否则用户拿到的只有一次采样。
- "Pass@1 只有 0.6 说明智能体坏了。" 它只说明首次采样在十分之四的任务上失败；高 Pass@5 表明能力已经具备，差距在于筛选机制。
- "直接信任智能体自己上报的成功状态。" 自报成功正是评估框架要消除的第一种失效模式；必须由确定性验证器拍板。

## Taught in

[带夹具任务的评估框架实战项目](../../../phases/19-capstone-projects/27-eval-harness-fixture-tasks/)定义了 Pass@1 与 pass@k，并解释了为何两者必须同时报告。
