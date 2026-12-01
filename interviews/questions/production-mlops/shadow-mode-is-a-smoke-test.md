---
id: shadow-mode-is-a-smoke-test
title: 在影子模式下跑满一周能证明什么
card: production-mlops
kind: concept
level: 1
roles: [ai-evaluation-reliability-engineer, inference-engineer, applied-ai-engineer]
rounds: [screen, ml-breadth]
tags: [shadow-mode, canary, rollout, release-gates]
minutes: 5
lessons: [phases/17-infrastructure-and-production/20-shadow-canary-progressive]
manuals: []
practice: []
cheatsheet: [progressive-delivery]
related: [production-mlops/canary-gates-above-noise, production-mlops/rollback-without-redeploy]
updated: 2026-11-03
---

一位队友想跳过金丝雀发布。因为新模型在影子模式下已经跑了一周，没有报错、账单也很平稳，于是他们觉得已经验证完毕。这一周究竟证明了什么，又有哪些关键问题仍未得到检验？

## Short answer

影子模式把生产请求复制一份发给候选模型并记录输出，但没有任何用户会看到这些结果。它能证明候选模型不会崩溃、不会更频繁地拒答、成本没有暴涨且不会写出过长的回答。它无法证明用户喜欢这些回答，因为没有任何人真正读过。影子模式只是冒烟测试，金丝雀才是第一道质量检验。

## Full answer

### 影子模式记录了什么

对于每次请求，候选模型的输出会被记录在生产输出旁边：

- 输出文本，用于与生产结果做对比；
- 词元数量，用于计算成本变化；
- 请求延迟；
- 拒答与硬错误情况。

### 它能捕获什么

成本失控、输出长度退化、拒答率异常升高以及硬错误。这些故障会让一次发布变得既烧钱又难堪，而影子模式可以在零用户影响下把它们拦住。

### 它会漏掉什么

用户能明显察觉到的质量退化。由于候选模型的输出从未到达真实用户手中，系统拿不到点踩、工单或留存率信号。一个给出更短、更便宜但却答非所问的模型，也能顺利通过影子模式。

### 接下来怎么做

金丝雀发布把不断扩大的用户比例暴露给候选模型，并在每一步设置门禁。本课围绕五项指标设置门禁：延迟分位数、单次请求成本、错误率与拒答率、输出长度分布，以及用户反馈率。推进比例依次为 1%、10%、25%、50%、75% 和 100%。第一批真实用户反馈出现在金丝雀阶段，而不是影子阶段。

## Follow-ups

- **Level 1:** 影子模式能提供而离线评估无法提供的信号是什么？ Expected: 候选模型在真实请求分布下的表现，包括单次请求的实际成本与输出长度。
- **Level 2:** 影子模式显示单次请求成本比线上基线高出 40%，你该怎么办？ Expected: 在启动任何金丝雀之前就叫停。成本高出基线 20% 以上即触发门禁越限，破坏单位经济性的模型应当直接回退淘汰。
- **Level 2:** 为什么影子模式无法衡量用户反馈？ Expected: 没有任何用户看见过候选模型的输出，因此用户无从评价或反馈。
- **Level 3:** 影子流量让模型服务的负载翻倍，如何把开销控制在可承受范围内？ Expected: 只将固定比例的请求复制给候选模型而非全量复制，并对这一比例的数据记录相同指标。

## Wrong answers

- "影子模式通过了，所以质量没问题。" 影子阶段没有用户参与，它只衡量成本、长度、错误率和拒答率。
- "影子模式就是零流量的金丝雀。" 金丝雀把候选输出返回给真实用户并依据用户反馈设门禁，而影子模式从不向用户返回结果。
- "跑一周影子模式可以替代离线评估。" 离线评估在已标注数据集上判定正确性，影子模式在真实流量上记录运行表现，两者回答的是完全不同的问题。

## Taught in

[渐进式交付课程](../../../phases/17-infrastructure-and-production/20-shadow-canary-progressive/)定义了影子模式、五项金丝雀门禁以及回滚路径。
