---
id: dev-platform-or-telemetry-tool
title: 如何选型不造成厂商锁定的可观测性技术栈
card: production-mlops
kind: tradeoff
level: 3
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [system-design, design-review]
tags: [observability, opentelemetry, evals, vendor-lock-in]
minutes: 12
lessons: [phases/17-infrastructure-and-production/13-llm-observability, phases/14-agent-engineering/24-agent-observability-platforms]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/keep-every-error-trace, production-mlops/five-minute-detection]
updated: 2026-11-03
---

你的团队必须为一个新的模型服务选择可观测性技术栈。一半成员想要集成了评估、提示词版本管理和会话回放的一体化平台，另一半成员只想要一个记录每次调用、别无多余功能的轻量网关。你如何做决策？哪种架构模式能让你避免被单一选择绑定？

## Short answer

从四个维度做决策：你所使用的技术栈、可接受的许可证、预算，以及是否必须自托管。集成开发平台适合频繁迭代提示词且需要将评估与追踪关联的团队；网关或遥测工具适合需要跨框架可移植埋点的团队。避免被锁定的模式是：在每次调用中发射符合 GenAI 语义约定的 OpenTelemetry 跨度，并将其分发到多个去处，即用网关看日常、用评估平台做回归检测、用归档存储做长期分析。

## Full answer

### 两类工具

开发平台将可观测性与评估、提示词管理、数据集版本控制和会话回放打包在一起。你可以运行实验、对比提示词，并用新提示词对历史最优结果做回归测试。网关与遥测工具则只负责记录提示词、响应、词元数、延迟、模型和成本，止步于此。

### 四个决策维度

| 维度 | 核心问题 |
|---|---|
| 技术栈 | 单一框架、原生 SDK，还是多个提供商 |
| 许可证 | 仅限开源、源码可用协议，还是商业许可 |
| 预算 | 免费额度、团队套餐，还是企业合同 |
| 自托管 | 必须、加分项，还是不需要 |

### 常见陷阱

把埋点写在智能体框架内部会把追踪死死绑在那个框架上。把埋点放在 HTTP 或 SDK 层则具备可移植性，日后更换框架或引入第二个框架时不会丢失历史链路数据。

### 粘合模式

1. 在每次模型调用时发射遵循 GenAI 约定的 OpenTelemetry 跨度。
2. 将其路由到网关或遥测工具，用于日常观测视图。
3. 复制一份发送给评估平台，用于捕获回归问题。
4. 归档到数据湖中，用于长期分析。

所有支持该语义约定的工具都能读取同一批跨度，因此技术栈选型就变成了一次路由配置，而不是重写代码。

### 无论选哪种方案都要坚持的原则

- 将提示词版本与追踪关联。线上出现退化时，必须能二分定位到引发问题的提示词变更。
- 制定评估策略。没有评估的追踪只是昂贵的日志。
- 在规模扩大后配置采样策略，因为大流量下全量保留追踪的成本会超过被记录的调用本身。

## Follow-ups

- **Level 3:** 为什么要在 SDK 层埋点，而不是在框架内部埋点？ Expected: 框架钩子会把你绑定到该框架上，而 SDK 层在切换框架或新增第二个框架时依然有效。
- **Level 3:** 如果提示词版本没有与追踪关联，会出什么问题？ Expected: 线上质量退化时，你无法定位究竟是哪一次提示词改动导致的。
- **Level 4:** 你将同一批跨度同时发往两个后端，需要核对什么才能确保两边数据一致？ Expected: 确保两边使用相同的语义约定版本、两路导出器采用相同的采样规则，并保持统一的成本归因口径，避免两个仪表盘算出两套账单。

## Wrong answers

- "选功能最多的工具。" 你用不上的功能不仅要花钱，还会带来耦合。应根据技术栈、许可证、预算和托管需求做选择。
- "先做追踪就够了，评估以后再补。" 没有评估的追踪只是价格高昂的日志。退化会一直藏在其中，直到用户上门投诉。
- "网关已经记录了每次调用，所以不用上平台了。" 代理只能看见单次调用，看不见智能体的多步流程或会话，因而会漏掉智能体回归分析所需的多步追踪。

## Taught in

[可观测性技术栈选型课程](../../../phases/17-infrastructure-and-production/13-llm-observability/)梳理了工具的两大分类、四个选型维度与粘合模式，而[智能体可观测性课程](../../../phases/14-agent-engineering/24-agent-observability-platforms/)警示了只追踪不评估的风险。
