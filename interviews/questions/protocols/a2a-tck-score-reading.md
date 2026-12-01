---
id: a2a-tck-score-reading
title: 得分 66.7% 的服务器究竟有多符合规范
card: protocols
kind: estimate
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, ai-developer-relations-engineer]
rounds: [ml-depth, design-review]
tags: [a2a, conformance, tck, testing, evidence]
minutes: 12
lessons: []
manuals: [a2a-101#s-conformance-testing, a2a-101#s-ref-errors]
practice: []
cheatsheet: [a2a]
related: [protocols/a2a-version-header-missing]
updated: 2026-11-03
---

你用官方 A2A 一致性测试套件（conformance kit）对你的服务器运行了两次测试。第一次得分为 32.3%。在对套件自身的 JSON-RPC 客户端改动两行代码后，第二次得分为 66.7%：在 129 项要求中，62 项 PASS、31 项 FAIL、11 项 SKIPPED、25 项 NOT TESTED。你的主管询问服务器的真实合规度如何。请估算真实数值，并为你的每一项调整提供依据。

## Short answer

这两个百分比都不能单独反映服务器的问题。第一次运行在 85 条 JSON-RPC 记录中丢失了 63 条，是因为测试套件向卡片 URL 末尾拼接了斜杠，这属于套件自身的缺陷。在第二次运行中，有 21 项失败实际上是测试体内部的跳过（skip），只是带标签的套件版本把它们记成了 FAIL，因此按主分支规则统计，此次结果应为 62 PASS、10 FAIL 和 32 SKIPPED（即 86.1%）；而在那十项失败中，真正属于服务器的只有三项：缺失的 REST 推送路由，以及 SHOULD 级别上缺失的卡片 `Cache-Control` 与 `ETag`。

## Full answer

### 套件如何评分

该套件是一个 pytest 项目。它会读取卡片，为每个 `supportedInterfaces` 条目构建一个客户端，并在每个声明的绑定上运行每项测试。MUST 测试不通过为硬性失败，SHOULD 测试不通过为预期内失败（expected failure），当卡片缺少对应能力时 MAY 测试会被跳过。百分比仅统计 PASS 和 FAIL。由于服务器没有提供 gRPC 接口，全部 72 条 gRPC 记录都被跳过，这是正常行为，并非扣分项。

### 第一次运行：套件自身的缺陷

规范将接口定位在 `url` 处。套件却在末尾附加了一个斜杠，服务器返回 404，导致 63 条记录因同一个原因全部失败。提升得分的是修复套件的客户端，而不是修改服务器。

### 第二次运行：拆分失败原因

| 分组 | 数量 | 归属方 |
|---|---|---|
| 测试体内部的跳过，在该标签版本中被记为 FAIL | 21 | 测试套件；`main` 分支将其记为 SKIPPED |
| 在 HTTP+JSON 上通过但在 JSON-RPC 上失败的推送要求 | 其余的大多数 | 测试套件；套件发送了蛇形命名的 `task_id`，而规范要求驼峰命名 |
| 卡片声明了 `pushNotifications` 却缺少 REST 推送路由 | 1 | 服务器；每个声明的绑定都必须提供相同的操作 |
| 卡片缺少 `Cache-Control` 和 `ETag` | 2 | 服务器，属于 SHOULD 级别 |

修复服务器后，六条 HTTP+JSON 推送记录全部通过，但每项要求在统计中依然显示为 FAIL，原因在于其 JSON-RPC 绑定那一侧的失败。

### 套件与规范不一致的地方

套件期望 `TaskNotCancelableError` 返回 HTTP `409`、`ContentTypeNotSupportedError` 返回 `415`、`InvalidAgentResponseError` 返回 `502`，并期望三项错误对应 gRPC `UNIMPLEMENTED`。而规范表规定的是 `400`、`400`、`500` 和 `FAILED_PRECONDITION`。严格遵循规范的服务器反而会在这些检查中失败。套件还要求 REST 返回 `application/json`，而规范规定应当使用 `application/a2a+json`；此外它还把 SHOULD 和 MAY 级别的缓存测试做成了硬性断言。

### 套件从未测试过的内容

以下五项导致各 SDK 产生分歧的行为从未运行：REST 订阅动作（verb）、超过一次调用的分页、向未知产物 `append`、访问其他调用方的任务，以及重复发送的 `messageId`。NOT TESTED 集合还涵盖任务内授权、TLS、卡片签名以及客户端的版本请求头。这些必须由你自行编写测试覆盖。

### 估算结论

应当这样汇报：发现并修复了一处 MUST 缺陷；卡片缓存存在两项 SHOULD 缺口；按主分支规则计算的单要求合规率为 86.1%，其余失败均归因于测试套件自身的客户端缺陷；同时附上一份未测行为的显式清单及你自建的补充测试。交付 `compatibility.json`，而不是只交一个百分比数字。

## Follow-ups

- **Level 3:** 为什么百分比计算要排除 SKIPPED 和 NOT TESTED 行？ Expected: 这些行没有给出通过或失败的结论，如果把它们算进分母，反而会奖励那些声明极少能力的卡片。
- **Level 4:** 推送要求在一种绑定上通过而在另一种上失败，你如何定性？ Expected: 定性为套件缺陷，因为 JSON 字段名必须是驼峰命名而套件发送了 `task_id`；在自己的台账中将其记为通过，并附上证据。
- **Level 4:** 那唯一一处真实失败教会了我们关于卡片的什么原则？ Expected: 能力标志是对所有已声明绑定的承诺，因此 REST 绑定同样需要提供卡片所宣称的四条推送路由。
- **Level 4:** 套件缺失了哪些你会补充的检查？ Expected: 任务的所有者范围隔离、重复发送 `messageId`、向未知产物 `append`、REST 订阅动词，以及使用返回令牌进行分页。

## Wrong answers

- "直接把第二次的百分比当作合规度指标上报。" 它把套件内部的跳过算成了失败，也把套件的蛇形命名参数算成了你的缺陷。
- "修好缺失路由后就可以汇报完全合规。" 仍有两项 SHOULD 缺口存在，而且还有四分之一的要求从未经过测试。
- "测试套件就等同于规范。" 套件在六处地方偏离了规范错误表；以规范为准，而且套件自己的 README 也明确将 SHOULD 标为预期内失败。

## Taught in

[一致性测试章节](../../../manuals/a2a-101/sections/7-3-conformance-testing.md)记录了两次运行的完整数据，而[错误参考章节](../../../manuals/a2a-101/sections/r-4-errors.md)将套件的状态码表与规范表并列对照。
