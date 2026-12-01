---
id: ml-system-design
title: 机器学习系统设计、漂移监控与特征存储
code: MS
subtitle: 界定任务、核算服务成本、超越基线、安全灰度发布并捕获数据漂移与训练-服务偏差。
hue: 220
sources: phases/02-ml-fundamentals/01-what-is-machine-learning, phases/02-ml-fundamentals/19-ml-system-design, phases/02-ml-fundamentals/20-model-monitoring-and-drift, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew
source_hash: d0108a5214d6203e
---

## 一份定义，两套读取方
type: architecture
from: phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/docs/en.md

```arch
node | raw | 1,1 | 原始事件 |
node | reg | 2,1 | 特征注册表 | 特征定义
node | off | 3,1 | 离线存储 | 带时间戳历史
node | pit | 4,1 | 时点关联 | 标签对齐训练集
node | on | 3,2 | 在线存储 | 实体最新特征值
node | serve | 2,2 | 在线服务请求 | 数毫秒延迟
node | log | 2,3 | 线上日志特征 | 预测时刻记录
node | skew | 4,3 | 偏差检查 | 逐特征失配率
edge | raw | reg |
edge | reg | off | 回填
edge | off | pit |
edge | off | on | 物化
edge | on | serve |
edge | serve | log |
edge | log | skew |
edge | pit | skew |
```

## 从目标到安全上线
type: flow
from: phases/02-ml-fundamentals/19-ml-system-design/docs/en.md

1. **任务界定**: 明确预测目标、实体、时间窗以及消费预测结果的决策。
2. **指标体系**: 在建模前选定离线、在线、业务与护栏指标。
3. **基准对比**: 构建平凡、启发式与现网基线，提前设定最小提升幅度。
4. **数据核查**: 确认标签来源、标签延迟及每个特征在预测时点均可获取。
5. **系统预算**: 设定 p99 延迟、峰值 QPS、每日成本与数据时效上限。
6. **影子测试**: 新模型对线上流量副本打分，但任何人都不使用其输出。
7. **金丝雀发布**: 对 1% 到 5% 流量启用真实决策，一旦触发护栏立即回滚。
8. **A/B 测试**: 随机切分用户流量，通过统计检验衡量业务指标变化。

## 工具链函数调用
type: task-table
from: phases/02-ml-fundamentals/19-ml-system-design/code/main.py, phases/02-ml-fundamentals/20-model-monitoring-and-drift/code/main.py, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/code/main.py

| 任务 | 代码 |
|---|---|
| 预算内最省钱的服务方案 | `choose_serving(workload, costs)` |
| 相对最强基线的提升幅度 | `compare_to_baselines(..., min_lift=0.02)` |
| 为系统设计文档评分 | `review_design_doc(doc, ready_score=0.85)` |
| 数值特征十分位漂移检测 | `psi(reference, current, bins=10)` |
| 两个分布的最大 CDF 差值 | `ks_statistic(sample_a, sample_b)` |
| 类别特征漂移卡方检验 | `chi_square_test(reference_counts, current_counts)` |
| 带 TTL 的时点关联 | `point_in_time_join(labels, rows, ttl_days)` |
| 比对线上日志与训练特征 | `detect_skew(training, serving, features)` |

## 核算批量与在线服务成本
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/19-ml-system-design/code/main.py

```python
refresh_hours = workload.max_staleness_hours - costs.batch_job_hours
if refresh_hours <= 0:                       # 批处理耗时超出时效预算
    return ServingPlan("batch", False, ...)
runs_per_day = 24.0 / refresh_hours
predictions = workload.entities * runs_per_day
dollars = (predictions / 1e6 * costs.batch_dollars_per_million
    + workload.requests_per_day / 1e6 * costs.lookup_dollars_per_million)
replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
dollars = replicas * costs.replica_dollars_per_hour * 24.0   # 在线服务需为空闲副本付费
feasible = costs.online_latency_ms <= workload.latency_budget_ms
```

## 常用命令
type: command-table
from: phases/02-ml-fundamentals/19-ml-system-design/docs/en.md, phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 仅用标准库运行各课演示 |
| `python3 code/main.py my_design_doc.json` | 评审你自己的系统设计文档 |
| `stats.ks_2samp(reference_amounts, current_amounts)` | 在 scipy 中计算 KS 统计量与 p 值 |
| `stats.chi2_contingency(table)` | 计算卡方统计量、p 值与自由度 |
| `DummyClassifier(strategy="most_frequent")` | 多数类平凡基线 |
| `feast apply` | 在 Feast 中注册特征定义 |
| `feast materialize-incremental <end time>` | 将最新特征值物化到在线存储 |
| `store.get_historical_features(entity_df=...)` | 按时点抽取训练历史特征 |

## 漂移与偏差公式
type: concepts
from: phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md, phases/02-ml-fundamentals/19-ml-system-design/docs/en.md

- **协变量漂移**: `P(x)` 发生变化，输入监控可捕获。
- **先验漂移**: `P(y)` 发生变化，预测输出与真实结果监控可捕获。
- **概念漂移**: `P(y | x)` 发生变化，仅结果监控可发现。
- **PSI**: 各分箱 $\sum (\text{current} - \text{reference}) \cdot \ln(\text{current} / \text{reference})$ 之和。
- **KS D**: 两个经验 CDF 之间的最大差距，0 表示完全一致，1 表示无重叠。
- **Cramér's V**: 二行列表的卡方值除以总样本数后再开平方。
- **利特尔法则**: 并发处理数 = 吞吐量 x 延迟，400 rps 配 50 ms 即为 20。
- **相对提升（Lift）**: 模型得分减去最强基线模型的得分。

## 默认值与关键阈值
type: defaults
from: phases/02-ml-fundamentals/20-model-monitoring-and-drift/code/main.py, phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `family_alpha` | 0.01 | Bonferroni 校正，两项检验各分得 0.005 |
| `psi_warn` | 0.10 | PSI 低于 0.1 表示分布稳定 |
| `psi_drift` | 0.25 | 高于 0.25 表示发生显著漂移 |
| `ks_drift` | 0.10 | 需同时满足 D 达标且 p 低于 alpha |
| `min_cramers_v` | 0.10 | 类别特征效应量阈值 |
| `patience` | 2 | 触发告警前连续漂移的窗口数 |
| `window_size` | 500 | step=250，label_delay=500 |
| PSI 占比裁剪下限 | 0.0001 | 防止对数计算出现无穷大 |

## 故障与修复
type: troubleshooting
from: phases/02-ml-fundamentals/19-ml-system-design/docs/en.md, phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 模型服务超时 | 缺少故障兜底方案 | 降级使用启发式基线 |
| 夜间批处理任务失败 | 新打分结果缺失 | 先用上一版有效得分，再回退规则 |
| 预测分布突发跳变 | 线上大规模做出错误决策 | 暂停自动动作并通知人工介入 |
| 输入漂移但准确率稳定 | 发生协变量漂移 | 通常无需处理，继续观察结果指标 |
| 准确率下降而输入平稳 | 发生概念漂移 | 收集最新标签后重新训练 |
| 离线 0.948 而线上极差 | 朴素关联读入了未来数据 | 改用时点关联（Point-in-time join） |
| 线上默认 -1 而训练为 365 | 训练与服务走了两套代码 | 统一到单一特征注册表定义 |
| 每天产生 60 次误报 | 50 个特征按 0.05 阈值每小时检测 | 采用 Bonferroni、效应量与连续窗口判定 |

## 缩写词表
type: glossary
from: phases/02-ml-fundamentals/19-ml-system-design/docs/en.md, phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/docs/en.md

- **PSI**: 群体稳定性指标，源自信用评分领域。
- **KS**: Kolmogorov-Smirnov 双样本 CDF 检验，无需分箱。
- **TTL**: 生存时间，超过此时限的历史特征视为缺失。
- **QPS**: 每秒查询数，按峰值而非平均值规划容量。
- **p99**: 100 次请求中有 99 次能保持在该延迟以下。
- **CBPE**: 基于置信度的性能估计，遇到概念漂移会失效。

## 常见问题
type: qa
from: phases/02-ml-fundamentals/01-what-is-machine-learning/docs/en.md, phases/02-ml-fundamentals/19-ml-system-design/docs/en.md, phases/02-ml-fundamentals/21-feature-stores-and-training-serving-skew/docs/en.md, phases/02-ml-fundamentals/20-model-monitoring-and-drift/docs/en.md

- **什么时候不该用机器学习？** 简短规则即可解决、缺乏标签、无人采取行动或零容错时。
- **为什么不直接看 AUC？** AUC 对所有未使用的阈值求平均，应直接匹配业务决策阈值。
- **如何划分时间序列数据？** 训练集 60-80%、验证集 10-20%、测试集 10-20%，保留最新时段作测试。
- **如何打破反馈闭环？** 保留一个从不接受干预的随机对照留出集。
- **如何定位训练-服务偏差原因？** 对比在线读取值、实时重算值与第二套代码路径。
- **模型重训后怎么上线？** 用近期标签测试，再走影子测试与金丝雀发布，最后重置参考窗口。
