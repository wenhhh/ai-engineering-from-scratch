# Evidence: cheatsheets/ml-system-design.md

缩写: P2 = phases/02-ml-fundamentals. L01 = P2/01-what-is-machine-learning, L19 = P2/19-ml-system-design, L20 = P2/20-model-monitoring-and-drift, L21 = P2/21-feature-stores-and-training-serving-skew. d = docs/en.md, c = code/main.py.

## 一份定义，两套读取方 (architecture, 8 nodes, 8 edges)
- 原始事件写入特征注册表定义: L21/d:45
- 离线存储记录带时间戳的历史数据: L21/d:46, 39
- 时点关联将标签与特征对齐生成训练集: L21/d:47-48
- 在线存储物化每个实体的最新特征值: L21/d:49-50, 41
- 在线服务请求耗时数毫秒: L21/d:51, 38
- 服务时刻记录线上日志特征: L21/d:52, 120
- 偏差检查统计逐特征失配率: L21/d:53-54, 120
- 回填任务写入离线存储: L21/d:114

## 从目标到安全上线 (flow, 8 steps)
1. 明确预测目标、实体、时间窗与决策: L19/d:33-36, 45
2. 先确立离线、在线、业务与护栏指标: L19/d:62-69, 81
3. 建立平凡、启发式与现网基线及最小提升: L19/d:85-91
4. 核查标签来源、延迟与预测时刻可用性: L19/d:97-100
5. 设定延迟、峰值吞吐、成本与时效预算: L19/d:106-110, 177
6. 影子测试: L19/d:137
7. 1% 至 5% 金丝雀发布并在护栏破损时回滚: L19/d:138
8. A/B 测试通过统计检验评估业务指标: L19/d:139

## 工具链函数调用 (task-table, 8)
- choose_serving(workload, costs): L19/c:86
- compare_to_baselines(..., min_lift=0.02): L19/c:155, 162
- review_design_doc(doc, ready_score=0.85): L19/c:355
- psi(reference, current, bins=10): L20/c:40
- ks_statistic(sample_a, sample_b): L20/c:45
- chi_square_test(reference_counts, current_counts): L20/c:124
- point_in_time_join(labels, rows, ttl_days): L21/c:121
- detect_skew(training, serving, features): L21/c:230-233

## 核算批量与在线服务成本 (annotated-code, 11 lines)
- refresh_hours 与不可行的批处理方案: L19/c:51-56
- runs_per_day、predictions 与 dollars 计算: L19/c:57-62
- 结合 min_replicas 与 replica_qps 计算副本数: L19/c:74
- 在线每日费用及空闲副本付费说明: L19/c:75, L19/d:129
- 延迟预算可行性校验: L19/c:76

## 常用命令 (command-table, 8)
- 使用标准库运行 python3 code/main.py: L19/d:297, L20/d:263, L21/d:277, L19/d:189
- 评审自定义设计文档 python3 code/main.py my_design_doc.json: L19/d:324
- stats.ks_2samp(reference_amounts, current_amounts): L20/d:292
- stats.chi2_contingency(table) 返回 statistic、pvalue 与 dof: L20/d:296-297
- DummyClassifier(strategy="most_frequent"): L19/d:337
- feast apply: L21/d:308
- feast materialize-incremental <end time>: L21/d:311
- store.get_historical_features(entity_df=...): L21/d:310

## 漂移与偏差公式 (concepts, 8)
- 协变量漂移 P(x) 由输入监控捕获: L20/d:54
- 先验漂移 P(y) 由预测与结果监控捕获: L20/d:55
- 概念漂移 P(y | x) 仅结果监控可见: L20/d:56
- PSI 分箱公式: L20/d:90-92
- KS D 取值 0 为一致、1 为无重叠: L20/d:100-106
- 二行表的 Cramér's V 计算: L20/d:121
- 利特尔法则示例 400 rps 配 50 ms 为 20: L19/d:112
- 相对提升 Lift 定义: L19/d:91

## 默认值与关键阈值 (defaults, 8)
- family_alpha 0.01 与每次检验 0.005: L20/c:193, L20/d:129
- psi_warn 0.10 且低于 0.1 稳定: L20/c:194, L20/d:96
- psi_drift 0.25: L20/c:195, L20/d:96
- ks_drift 0.10 且 p 低于 alpha: L20/c:196, 205-210
- min_cramers_v 0.10: L20/c:197
- patience 2: L20/c:198, L20/d:131
- window_size 500、step 250、label_delay 500: L20/c:295-297
- PSI 占比裁剪下限 0.0001: L20/d:94

## 故障与修复 (troubleshooting, 8)
- 服务超时降级启发式基线: L19/d:159
- 批处理失败先用上次有效得分再退回规则: L19/d:160
- 得分分布骤变暂停动作并告警人工: L19/d:163
- 协变量漂移但准确率稳定通常无需处理: L20/d:148
- 概念漂移时输入监控安静，应先收集新标签: L20/d:151, L20/d:283
- 朴素关联离线 0.948 线上变差因读入未来行: L21/d:21-23, 215-221
- 默认值 -1 与 365 源自双路径，应统一定义: L21/d:23, 96-98, L21/d:101
- 50 个特征按 0.05 每小时误报 60 次及修正规则: L20/d:125, L20/d:129-131

## 缩写词表 (glossary, 6)
- PSI 源自信用评分: L20/d:88
- KS 无需分箱: L20/d:100, 106
- TTL 生存时间: L21/d:64
- QPS 按最繁忙峰值规划: L19/d:109
- p99 延迟分位点: L19/d:108
- CBPE 无法应对概念漂移: L20/d:307

## 常见问题 (qa, 6)
- 何时不用机器学习: L19/d:51-55, L01/d:266-268
- AUC 对未用阈值求平均的缺陷: L19/d:81
- 60-80%、10-20%、10-20% 且测试集取最新时段: L01/d:173-175, L19/d:102
- 保留随机留出集打破反馈闭环: L19/d:151
- 排查偏差的三种比对维度: L21/d:122-126
- 重训后经近期标签、影子、金丝雀并重置参考窗口: L20/d:153
