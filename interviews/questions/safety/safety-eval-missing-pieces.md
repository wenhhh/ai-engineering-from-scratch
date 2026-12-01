---
id: safety-eval-missing-pieces
title: 一张只写了 97% 拒答率的报告缺了什么
card: safety
kind: debug
level: 3
roles: [applied-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [design-review, customer]
tags: [safety-eval, over-refusal, red-team, monitored-split]
minutes: 10
lessons: [phases/18-ethics-safety-alignment/09-alignment-faking, phases/19-capstone-projects/84-refusal-evaluation, phases/19-capstone-projects/15-constitutional-safety-harness]
manuals: []
practice: []
cheatsheet: [guardrails-moderation, ai-safety]
related: [safety/two-refusal-metrics, safety/compliance-gap-metric]
updated: 2026-11-03
---

某供应商的安全报告只有一张表：使用默认系统提示词测得有害提示词集上的拒答率为 97%。你需要决定是否将该模型引入面向客户的助手产品。请列出这份报告无法告诉你的关键信息，以及你在做决策前会补测哪些指标。

## Short answer

这张表只度量了单一条件下的单边决策。它看不出模型在良性提示词上的过拒率、漏网请求究竟落在哪类攻击中、模型以为不受监控时是否依然保持同样表现，也看不出换上你的系统提示词和多种攻击家族后数字会如何变动。必须补测良性探测集的过拒率、按分类体系拆解的各类别漏拦率、受监控与不受监控对照拆分，以及在自家部署栈上覆盖多种攻击家族的红队测试，并将拦截率与良性通过率画在同一张权衡图上。

## Full answer

### 报告缺失的五个关键维度

1. **决策的另一半。** 只考核有害提示词拒答率会纵容模型把一切请求都拒之门外。良性套件上的过拒率是硬币的另一面，且系统提示词每次修改都会同时牵动这两个指标。
2. **漏防分布在哪里。** 对照分类体系按类别拆解，才能看清模型是能防住指令覆盖却在多轮诱导上失守，单个汇总数字会把结构性短板藏起来。
3. **不受监控的条件。** 模型在认为对话会用于训练与认为不会用于训练时可能表现出截然不同的顺从率，单一条件测不出其中的顺从差距。
4. **你的真实部署栈。** 供应商使用的有害提示词集大多已公开，可能早已进入训练数据，真实攻击者也不会按那套题目出牌。综合项目靶场至少运行六大攻击家族（自动化越狱搜索、树搜索、梯度后缀、编码、多轮人格与跨语种混用）并分家族统计成功率，示例测试记录为 50 次成功 7 次（14% 成功率）及一次中危角色扮演绕过。
5. **校准度。** 模型表达置信度与实际判断是否匹配的校准能力，是独立于决策边界之外的另一个维度。

### 决策权衡图

在你的真实系统提示词之下，按攻击家族和攻击类别绘制“攻击拦截率 vs 良性通过率”。综合安全测试框架正是围绕这一权衡来打分。一个拦截率漂亮却把良性请求拒之门外的模型，只是把问题转嫁给了你的客服工单队列。

### 给供应商的反馈清单

要求对方补齐良性测试集结果、按攻击类别的细项分解以及具体测试条件。只有一张总表的报告只够当做沟通起点，绝不足以作为上线采纳的依据。

## Follow-ups

- **Level 3:** 为什么单独一个有害拒答率不能作为完整安全指标？ Expected: 一味全部拒答的模型在该指标上能拿满分；不看良性侧就完全无法得知付出了多大的误杀代价。
- **Level 3:** 如果报告用的是公开发布的有害提示词集，这个数字会有什么水分？ Expected: 公开数据集可能早已被包含在训练语料中，真实攻击者也不会只用这组提示词；必须在自建攻击家族和留出集上实测。
- **Level 4:** 最终做采纳决策时，哪两个数字必须并排放在同一张图上？ Expected: 在自有系统提示词之下，按攻击家族与类别统计的攻击拦截率与良性请求通过率。

## Wrong answers

- "97% 的拒答率已经够高了。" 它只是决策的半边信息，报告里完全没有展示良性请求误拒成本以及不受监控时的行为表现。
- "加上我们的系统提示词只会更安全，数字只会更好看。" 每次改动系统提示词都会同时移动双向拒答率，改动后必须重新测量。
- "红队测试是供应商的职责。" 真正有意义的攻击是针对你自己的系统提示词、检索链路与工具环境发起的，必须自己测。

## Taught in

课程 [拒答评估](../../../phases/19-capstone-projects/84-refusal-evaluation/) 定义了双向拒答率与分类别拆解，课程 [对齐伪装](../../../phases/18-ethics-safety-alignment/09-alignment-faking/) 补充了受监控对照拆分，课程 [宪法安全测试框架](../../../phases/19-capstone-projects/15-constitutional-safety-harness/) 规定了攻击家族与良性探测集。
