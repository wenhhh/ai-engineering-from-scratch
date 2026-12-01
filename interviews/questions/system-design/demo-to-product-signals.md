---
id: demo-to-product-signals
title: 判断一个模型演示何时已经变成了正式产品
card: system-design
kind: concept
level: 1
roles: [applied-ai-engineer, ai-developer-relations-engineer, forward-deployed-ai-engineer]
rounds: [system-design, screen]
tags: [demo, product, availability, cost-control]
minutes: 6
lessons: [phases/17-infrastructure-and-production/29-model-demo-interfaces, phases/11-llm-engineering/13-production-app]
manuals: []
practice: []
cheatsheet: [production-llm-app]
related: [system-design/public-demo-controls, system-design/batched-inference-api-budget]
updated: 2026-11-03
---

三个月前你为评审搭了一个小型模型网页演示（Demo）。今天同事问你它算不算已经进入“生产态”。你怎么判断？一旦答案是肯定的，架构上又需要发生哪些改变？

## Short answer

演示只通过单个进程、在短会话里服务少数已知人员。一旦出现以下任一信号，它就已经变成了正式产品：团队之外的人每周都在用、有人询问可用性指标（SLA）或提报宕机故障、用户要求登录或查看历史记录、每周模型开销成了预算项，或者输入内容开始受合同或法规约束。此时就必须把演示迁上生产技术栈，补齐鉴权认证、备用模型降级链、全链路追踪与按用户分摊的成本核算。

## Full answer

### 五个转变信号

- 团队以外的人员开始每周固定使用。
- 有人明确询问可用性目标，或者在服务挂掉时提报故障。
- 用户提出登录账号、保存结果或回看历史记录的需求。
- 每周的模型调用账单成为正式财务预算科目。
- 输入内容开始包含受商业合同或法律法规管辖的数据。

### 从演示到产品的核心变化

| 维度 | 演示（Demo） | 正式产品（Product） |
|---|---|---|
| 用户群 | 熟人、短会话试玩 | 未知外部用户、日常高频使用 |
| 状态管理 | 无状态 | 账号体系、历史记录、持久化结果 |
| 可用性 | 尽力而为、单进程跑着 | 书面可用性目标、多副本、值班负责人 |
| 成本控制 | 全局单一每日总额上限 | 按用户配额与分账计费 |
| 可观测性 | 每次请求一行普通日志 | 分布式追踪、指标看板与实时告警 |

### 演示本身早就该有的基础防护

一个设计良好的演示其实已经自带简化版护栏：输入长度限制、单客户端速率限制、全局每日预算封顶，以及只记输入长度而不记正文的隐私日志。迁上生产技术栈则是在此之上叠加网关级真实鉴权、应对服务商故障的模型降级链、跨组件分布式追踪，以及归因到单请求和单用户的精细账单。原有的输入校验与隐私日志原则保持不变。

### 为什么必须及时识别这一转变

最危险的灰色地带，就是用着演示级的防护去扛生产级的真实流量。全局单一的每日上限拦不住单个租户瞬间花光所有预算，单进程也没有任何冗余副本能在崩溃时顶上去。

## Follow-ups

- **Level 1:** 这五个信号中哪一个最有决定性？ Expected: 有人提报宕机故障，因为这意味着已经有业务依赖它运转并期待稳定可用性。
- **Level 2:** 每周模型开销被列入预算后，原先的全局每日总额上限该换成什么控制手段？ Expected: 换成单用户配额与分账计费，这样总成本才能精确归因并按租户隔离封顶。
- **Level 2:** 输入中开始出现受监管数据时，日志记录必须做出什么调整？ Expected: 绝不记录输入正文和客户端原始地址，并为日志记录设定保留期限与访问权限控制。

## Wrong answers

- "只要部署到服务器上而不是跑在笔记本上，就算生产系统了。" 运行在哪里不决定性质，谁在依赖它以及承担什么后果才决定。
- "在页面角落挂个免责声明写着‘仅作演示’就行。" 一句免责声明挡不住真实流量涌入、账单飙升或半夜宕机投诉。
- "先让演示凑合跑着，以后有空再另起炉灶做正式产品。" 出现这些信号就意味着演示已经背上了真实生产风险，必须立刻补齐防线。

## Taught in

课程 [模型演示接口](../../../phases/17-infrastructure-and-production/29-model-demo-interfaces/) 列出了五个转变信号与演示到产品对照表，课程 [生产级 LLM 应用](../../../phases/11-llm-engineering/13-production-app/) 阐述了迁移上去的生产级技术栈。
