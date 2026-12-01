---
id: the-retry-storm
title: 支付服务故障如何把库存服务拖垮
card: multi-agent
kind: debug
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, system-design]
tags: [retry-storm, circuit-breaker, cascading-failure, retry-budget, mast]
minutes: 12
lessons: [phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink]
manuals: []
practice: []
cheatsheet: [agent-failure-modes, multi-agent]
related: [multi-agent/a-worker-died-mid-run]
updated: 2026-11-03
---

支付服务开始对约 10% 的请求报错。几分钟后，原本从未出过问题的库存服务也彻底宕机，同时调用这两个服务的订单智能体全部停滞，而支付服务自身随后却自行恢复了。请解释这条故障传播链，指出它所属的故障家族，并说明你会增加什么机制来杜绝重演。

## Short answer

这是一场重试风暴，属于级联可靠性故障。订单智能体在每次支付失败后发起重试，每次重试又重新执行一次库存检查，导致库存服务承受两倍于平时的负载并开始超时，随后每笔订单又进一步重试库存检查，最终把库存流量放大到平时的十倍并将其彻底压垮。解决方法非常经典：在每个出站调用上配置熔断器，当下游错误率超过阈值时自动断开并返回缓存或默认结果，同时为每次请求设定封顶的重试预算。

## Full answer

### 故障传播链

```text
payment fails about 10 percent of requests
  -> the order agent retries payment, with backoff but no cap
  -> each retry runs a new order-inventory check
  -> inventory sees about twice its normal load
  -> inventory starts to time out
  -> every order retries the inventory check
  -> inventory sees about ten times its normal load
  -> the cluster goes down
```

整条链路里没有一处是模型本身犯错。这是各组件各自独立编写重试逻辑后，在系统层面爆发的协调失败。

### 所属故障家族

课程的故障分类体系将其归入级联可靠性故障，即智能体相互放大错误的五种模式之一，与单一化、从众效应、缺少对彼此信念的建模以及妥协漂移并列。在分类体系的所有缓解措施中，熔断器是少数可以直接从传统分布式系统原封不动引入智能体系统的手段。

### 熔断器状态机

| 状态 | 行为 |
|---|---|
| 闭合（Closed） | 放行调用，并在滑动窗口内统计每次调用的成功或失败结果 |
| 断开（Open） | 拒绝调用并直接返回缓存或默认结果，直到冷却期结束 |
| 半开（Half-open） | 放行一次探测调用；若成功则闭合熔断器，若失败则重新断开 |

课程给出的默认上线阈值是在错误率达到 5% 到 10% 时断开。在课程模拟实验中，熔断器有效遏制了流量放大效应：成功请求数虽有所下降，但下游服务得以存活。

### 重试预算

熔断器保护的是被调用方，而按请求分配的重试预算则保护系统不被调用方拖垮：每次请求只允许固定次数的尝试，耗尽后直接失败并记录故障。没有上限的重试本身就是风暴的源头。

### 更早发现信号

重试率是课程列出的慢故障代理指标之一，与之并列的还有一致率、输出长度分布以及相邻智能体版本间的编辑距离。引入一个专门盯住重试率突增的检测智能体，就能在库存服务彻底崩盘前提前识别出这一模式。

## Follow-ups

- **Level 3:** 既然是支付服务在报错，为什么最终垮掉的却是库存服务？ Expected: 因为订单智能体的重试循环在每次重试支付时都会连带重跑一次库存检查，使库存服务的压力直接跟随支付错误率被成倍放大。
- **Level 3:** 熔断器处于断开状态时应该返回什么？ Expected: 返回缓存结果或降级默认值，让订单智能体能在降级模式下继续推进，使用户至少收到较慢或降级后的响应，而不是彻底无响应。
- **Level 4:** 熔断器阈值应该配置在哪里，由谁负责维护？ Expected: 应按不同下游服务配置在调用方一侧，由运行调用方的团队负责维护，并在下游依赖的常态错误率发生变化时同步复核。
- **Level 4:** 如何在不制造生产事故的前提下测试这项修复？ Expected: 搭建一个模拟器，向指定下游注入 10% 的失败率，像课程里那样对比开启与关闭熔断器时的总调用量。

## Wrong answers

- "为支付重试加上指数退避。" 退避只会放缓风暴到来的速度，并不会给重试次数封顶，而且库存检查依然会在每次重试时被重复触发。
- "给库存服务扩容来扛住峰值流量。" 这个峰值高达平时的十倍且全由无效重试构成，盲目扩容只是在为重试风暴买单，而不是阻止风暴。
- "这是模型判断出了问题，去优化智能体提示词。" 整条传播链里根本没有任何模型决策环节，而且提示词也看不到下游服务的实时错误率。

## Taught in

[失败模式：MAST、群体思维、单一化与级联错误课程](../../../phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/)对比模拟了有熔断器与无熔断器时的重试风暴。
