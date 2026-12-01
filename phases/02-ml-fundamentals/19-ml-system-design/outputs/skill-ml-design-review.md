---
name: skill-ml-design-review
description: 在开始训练前审查机器学习系统设计文档，优先排查阻断性缺口
version: 1.0.0
phase: 2
lesson: 19
tags: [ml-system-design, design-review, baselines, serving, rollout]
---

# 机器学习设计评审（ML Design Review）

当有人提交一份针对即将做出真实决策的模型的设计文档、方案或计划时，使用本技能。请严格按以下顺序审查文档，先报告阻断性缺口，再列出其他缺口，最后提出待确认问题。

## 第 1 步：检查六项阻断要素

若以下任意一项缺失，立即中止通过评审并要求补齐：

1. **决策动作（Decision）。** 文档写明了使用每条预测结果的动作，以及由谁或哪个系统执行该动作。
2. **业务指标（Business metric）。** 文档写明了该决策必须改善的业务结果，以及通过何种实验来衡量它。
3. **强基线（Strong baseline）。** 文档将模型与启发式规则或现行系统进行了对比；仅有多数类基线不算通过。
4. **无数据泄露（No leakage）。** 文档确认每个特征在做出预测的那一刻均已真实存在。
5. **发布与回滚（Rollout and rollback）。** 方案包含影子发布或金丝雀阶段，以及可在几分钟内完成的回滚手段。
6. **故障兜底（Failure defaults）。** 每种故障模式都有明确默认动作，例如退回启发式规则或沿用上一次有效分数。

## 第 2 步：检查问题界定

- 预测目标明确包含实体、指标与时间跨度，例如“用户在未来 30 天内退订”。
- 文档说明了为什么单靠规则或查表不够用。
- 所选机器学习任务类型与决策匹配：分类、回归、排序、预测或异常检测。

## 第 3 步：检查指标体系

| 层次 | 追问要点 |
|---|---|
| 离线指标 | 指标是否匹配真实决策阈值？如果任务只作用于前 5%，就应看前 5% 的精确率。 |
| 在线指标 | 靠哪些实时信号观察模型运转情况：采纳率、获评请求占比、分数分布？ |
| 业务指标 | 用哪个实验来测量最终业务结果，需要多久才能看到结论？ |
| 护栏指标 | 哪些指标绝不能变差：成本、延迟、投诉率、退订通知率？ |

## 第 4 步：检查数据与标签

- 标签从哪张表或事件产生，由谁负责维护
- 标签延迟有多少天，在标签到达前团队监控什么信号
- 正样本总数量是否足够
- 是否按时间留出验证集，且留出的是最近一段时间

## 第 5 步：用算术复核服务模式选择

索要五个数字：实体数、每日请求数、峰值 QPS、最大允许数据时效（小时）以及 p99 延迟预算，然后分别核算两种模式的成本：

```text
batch runs per day   = 24 / (max_staleness_hours - batch_job_hours)
batch cost per day   = entities * runs per day * price per prediction + lookups * price per lookup
online replicas      = max(2, ceil(peak_qps / qps per replica))
online cost per day  = replicas * price per replica hour * 24
```

- 当数据时效上限短于单次批量任务耗时时，批量模式不可行。
- 当模型推理耗时超过 p99 延迟预算时，在线模式不可行。
- 当两者都可行时优先选更便宜的方案，同时核算有多少批量算出的分数其实从未被读取过。
- 没有任何历史数据的新实体需要走在线路径或业务规则。

## 第 6 步：检查反馈闭环

追问模型的决策会如何反过来改变未来的训练数据：

- 发优惠或拦截等干预动作是否会掩盖真实结果？
- 是否只有模型展示出去的条目才能收集到反馈？
- 是否留出了随机对照组或一定比例的探索流量来保留干净数据？
- 系统是否把每次打分的分数和最终决策一起落盘？

## 第 7 步：输出评审结论

请使用以下格式输出评审结果：

```text
Verdict: ready for review | revise
Blocking: <list, or "none">
Missing: <list of non-blocking gaps>
Serving check: <batch $/day, online $/day, chosen mode, pass or fail>
Questions: <at most five questions for the author>
```

要对 JSON 格式的设计文档直接评分，请在对应课程目录下运行 `python3 code/main.py path/to/design_doc.json`。
