---
id: split-ratio-mismatch
title: 均分实验的实际分流却落在了 47 比 53
card: production-mlops
kind: debug
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [debugging, ml-breadth]
tags: [ab-testing, srm, randomization, assignment]
minutes: 8
lessons: [phases/17-infrastructure-and-production/21-ab-testing-llm-features, phases/11-llm-engineering/13-production-app]
manuals: []
practice: []
cheatsheet: [progressive-delivery]
related: [production-mlops/peeking-at-an-ab-test, production-mlops/hash-bucket-assignment]
updated: 2026-11-03
---

一场实验将用户均匀分配到对照组和实验组。一周后仪表盘显示对照组占 47%、实验组占 53%，且实验组在主指标上领先。你会得出什么结论？接下来该怎么做？

## Short answer

不要采信这份结果。配置为均分的实验在一周流量下跑出 47 比 53，属于典型的样本比例失衡（SRM），说明分流逻辑或曝光日志出了故障，两组已经不再具备可比性。应当在分流路径中排查根因、修复缺陷，然后重新启动实验。

## Full answer

### 这项校验说明了什么

分流哈希会把每位用户稳定送入一个分组。运行一周后，实际落地的分流比例应当非常接近配置比例。一旦显著偏离，本课给出的结论很直白：系统某个环节坏了。本课介绍的两类实验平台都会自动执行这项检查，它应当挡在每一次结果读出之前。

### 为什么看似胜出的结果无效

导致某一组流失用户的故障，往往与实验结局本身相关。假如某一组中网络较慢的客户端在记录曝光前就失败退出，留下来的这一组就会显得既更快又更满意。此时测出的提升反映的是样本流失偏差，而非实验变体本身的效果。事后做任何统计加权都无法恢复随机性。

### 应该去哪里排查

1. **分流函数。** 生产应用综合项目采用对用户 ID 做确定性哈希的方式分流，使同一用户始终留在同一组。按请求随机抽取，或对会变化的参数做哈希，都会破坏分流比例。
2. **曝光日志记录。** 其中一条路径可能漏记了事件，例如实验组在可能失败的远程调用之后才打曝光日志。
3. **客户端崩溃。** 如果实验组代码在记日志前崩溃，就会把这部分用户从计数中抹掉。
4. **爬虫与重试。** 大量落入某一组的爬虫请求或重试循环会虚增该组计数。
5. **缓存污染。** 位于分流逻辑之前的缓存可能把某个分组的决策直接复用到大量其他用户身上。

### 接下来的动作

修复根因、废弃本轮数据并重新启动实验。事先把样本比例失衡检查注册为自动拦截门禁，一旦失败直接阻止读出，让团队不必对着一个看似胜出的实验争论不休。

## Follow-ups

- **Level 2:** 为什么要对用户 ID 做哈希，而不是在每次请求时随机抽选分组？ Expected: 这样同一用户在每次请求时都会进入同一个分组，既能保证体验一致，又能使曝光计数精确对应独立用户。
- **Level 3:** 举出两个会导致实验组用户数多于对照组的常见原因。 Expected: 对照组路径存在漏记曝光的日志缺陷，或者实验组路径对爬虫与重试请求的处理方式不同。
- **Level 3:** 能不能通过事后统计校正来挽救这份结果？ Expected: 不能。比例失衡表明两组已失去可比性，任何事后修正都无法还原随机化分配。

## Wrong answers

- "百分之三的偏差还在噪声范围内。" 在整整一周的流量规模下，公平分流几乎不可能出现这么大的偏离，SRM 检查正是为此而设。
- "实验组提升幅度超过了分流偏差，所以还是上线吧。" 流失原因完全可能与结果强相关，你看到的提升可能就是丢样本带来的假象。
- "把实验组多余的用户删掉，凑齐两边人数就行。" 事后人工删减样本只会在原有偏差之上再叠加一层选择偏差。

## Taught in

[A/B 测试课程](../../../phases/17-infrastructure-and-production/21-ab-testing-llm-features/)定义了样本比例失衡检查，而[生产级应用课程](../../../phases/11-llm-engineering/13-production-app/)展示了通过哈希用户 ID 进行分流的实现。
