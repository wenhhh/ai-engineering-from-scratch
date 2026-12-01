---
id: chaos-before-you-start
title: 运行首次混沌实验前必须具备的条件
card: production-mlops
kind: concept
level: 1
roles: [ai-evaluation-reliability-engineer, inference-engineer]
rounds: [screen, system-design]
tags: [chaos-engineering, slo, runbooks, on-call]
minutes: 6
lessons: [phases/17-infrastructure-and-production/24-chaos-engineering-llm]
manuals: []
practice: []
cheatsheet: [sre-for-ai]
related: [production-mlops/budget-burn-pauses-chaos, production-mlops/rollback-without-redeploy]
updated: 2026-11-03
---

一个新团队计划下周针对模型服务开展首次混沌实验。在批准之前，你需要检查哪些前提条件？缺少其中一项时会出什么问题？

## Short answer

有五项条件必须到位：附带目标值的服务等级指标（SLI 与 SLO）、涵盖追踪与指标及日志的可观测性、自动回滚能力、结构化运行手册以及明确的值班负责人。每一项都确保你能度量实验影响、随时中止实验或修复受损状态。只要缺少其中任何一项，这就不是测试，而是一场你自己排期制造的线上事故。

## Full answer

### 五项前提条件

1. **SLI 与 SLO。** 没有量化目标，就无法判断实验是否对服务造成了损害。
2. **可观测性。** 仪表盘上必须实时呈现追踪、指标与日志，让你在变化发生时立刻看见效果。
3. **自动回滚。** 采用渐进式交付课程中的策略开关回滚方式。需要重新部署才能完成的回滚对实验来说太慢了。
4. **运行手册。** 具备结构化章节：症状、假设、验证、处置。值班人员在高压下依赖手册操作。
5. **值班机制。** 必须有专人在实验发现问题时及时响应。

### 首批实验选型

先在平稳流量下终止一个解码（decode）副本 Pod，观察流量重路由与恢复过程。确认安全后，再逐步过渡到网络混沌测试。首个面向模型特性的实验是让单个提供商在几分钟内返回限流错误，以观察故障转移是否顺利接管。多数团队正是在这里发现自己的故障转移从未经过完整验证。

### 实验节奏

每周在预发环境或极小比例的生产流量上开展小型实验。每月针对一个场景组织演练日并完成复盘。每季度结合依赖关系图进行跨团队审计。

## Follow-ups

- **Level 1:** 应该最先运行哪项实验，为什么？ Expected: 在平稳流量下终止一个解码副本，因为它能以极小的爆炸半径验证重路由与自愈恢复。
- **Level 2:** 举出一个通用网络混沌工具无法为模型服务复现的故障。 Expected: 突发负载下的 KV 缓存驱逐风暴，或者导致分词器卡死的特殊提示词。
- **Level 2:** 为什么实验期间回滚机制比仪表盘更重要？ Expected: 仪表盘只能展示损害，而回滚才能止损。没有自动回滚，损害会一直持续到人工介入修复为止。
- **Level 3:** 团队希望只在预发环境测试。什么时候必须在生产环境开展？ Expected: 当预发环境无法复现真实流量形态、缓存状态或提供商行为时，并且仅在安全防线全部到位的前提下执行。

## Wrong answers

- "跳过前置检查，在实践中边做边学。" 缺少 SLO、回滚和值班负责人，实验就会变成你亲手制造的停机故障。
- "有仪表盘就等于具备可观测性。" 混沌实验需要带追踪 ID 关联的追踪、指标和日志，否则无法把实验失败和自然故障区分开。
- "先跑影响最大的实验以找出最大风险。" 应从一个副本终止开始，再逐步扩大爆炸半径。

## Taught in

[混沌工程课程](../../../phases/17-infrastructure-and-production/24-chaos-engineering-llm/)列出了五项前提条件、四个平面以及首批推荐实验。
