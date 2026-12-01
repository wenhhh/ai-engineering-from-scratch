---
name: skill-drift-monitoring
description: 为已部署模型规划漂移监控体系，并在漂移告警触发时进行分诊排查
version: 1.0.0
phase: 2
lesson: 20
tags: [monitoring, drift, psi, kolmogorov-smirnov, chi-square, alerting]
---

# 漂移监控与分诊（Drift Monitoring）

本技能适用于两种场景：当模型即将上线需要配套监控时，执行 A 部分；当线上触发漂移告警时，执行 B 部分。

## A 部分：规划监控体系

### 第 1 步：列出各层次最小监控信号

| 层次 | 最小必需信号 |
|---|---|
| 系统健康 | p99 延迟、错误率、每分钟请求数 |
| 输入特征 | 每个重要特征配一项漂移检验、缺失值率、新出现类别 |
| 模型预测 | 分数分布（基于分数十分位数的 PSI）、正类预测率 |
| 业务结果 | 设计文档中选定的离线指标，仅在已获标签事件上计算 |

### 第 2 步：为每个输入特征挑选检验方法

- 数值特征：基于参考集十分位数的 PSI，配合 KS 统计量 `D`
- 类别特征：两行列联表上的卡方检验，配合 Cramér's V
- 不同取值不超过 5 个的特征：按类别特征处理

### 第 3 步：设定对比窗口

- 参考窗口：训练数据，或经过人工核查的稳定生产周期数据
- 当前窗口：窗口需足够大，使正常无漂移窗口低于预警线；在历史干净数据上试跑检验以确定大小
- 当流量随星期几显著波动时，让参考窗口覆盖完整的一周周期

### 第 4 步：写定告警策略

在上线前把下列数值白纸黑字定下来：

```text
family alpha          = 0.01
per-test alpha        = family alpha / number of tests
PSI warn / drift      = 0.10 / 0.25
KS D for drift        = 0.10 together with p < per-test alpha
Cramér's V for drift  = 0.10 together with p < per-test alpha
persistence           = 2 consecutive drift windows before an alert
outcome alert         = metric below reference metric - tolerance, for 2 windows
```

预警信息发往看板；正式告警才推送给负责人。

### 第 5 步：记录标签延迟

写明标签需要多久才能回流，以及在标签到达前团队盯着什么信号。如果延迟超过一周，请补充基于校准概率的性能预估器；同时写明该预估只能处理协变量漂移，无法察觉概念漂移。

## B 部分：分诊漂移告警

### 第 1 步：先排除数据流水线故障

先检查下列故障，因为它们在监控图上长得和漂移一模一样：

- 表结构变更、字段改名或计量单位改动
- 缺失值或默认填充值比例突然飙升
- 来自代码改动（而非真实用户）的新类别取值
- 关联表失效导致特征大面积变成空值

### 第 2 步：判断漂移类型

| 观测证据 | 可能的漂移类型 | 应对动作 |
|---|---|---|
| 输入发生偏移，结果指标稳定 | 协变量漂移 | 保持观察；仅当流量移入训练样本稀疏区域时重训 |
| 正类预测比例偏移，各类别下的输入分布看似未变 | 先验漂移 | 重新校准输出分数，或调整决策阈值 |
| 输入分布稳定，结果指标显著下跌 | 概念漂移 | 先收集最新标签，再用近期有标签数据重新训练 |
| 输入发生偏移且结果指标下跌 | 伴随性能损伤的协变量漂移，或两者并发 | 用近期有标签数据重训，并在最新时段上验证新模型 |

### 第 3 步：核实效应量大小

大窗口下的小 p 值说明不了多少问题。请一并报告 PSI、`D` 或 Cramér's V，以及结果指标的真实变化幅度，并按特征对模型的重要性排列漂移特征。

### 第 4 步：输出分诊记录

```text
Alert: <signal, window end, value, threshold>
Pipeline check: <defect found or none>
Drift kind: covariate | prior | concept | unclear
Impact: <outcome metric change, or "labels pending until <date>">
Action: wait | recalibrate | collect labels | retrain | roll back
Owner and review date: <name, date>
```

每次完成重训并上线后，请将参考窗口重置为新的训练数据。
