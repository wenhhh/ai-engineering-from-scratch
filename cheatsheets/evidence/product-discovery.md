# Evidence: cheatsheets/product-discovery.md

缩写: L47 = phases/14-agent-engineering/47-outcomes-before-output, L48 = phases/14-agent-engineering/48-discover-the-real-workflow, L49 = phases/14-agent-engineering/49-map-assumptions-and-risk, L50 = phases/14-agent-engineering/50-choose-the-smallest-testable-slice, L51 = phases/14-agent-engineering/51-write-specifications-that-preserve-judgment, L52 = phases/14-agent-engineering/52-design-success-metrics, L53 = phases/14-agent-engineering/53-prototype-pilot-or-production. d = docs/en.md, c = code/main.py.

## 从需求到发布阶段 (flow, 7 steps)
1. 界定结果而不预先指定方案: L47/d:12, 105
2. 带证据记录有序工作流动作: L48/d:12, 19
3. 为假设打分并优先验证最高未决风险: L49/d:13-14, 81
4. 挑选覆盖所需证明的最小切片: L50/d:29, 102
5. 固化不变量与决策模式: L51/d:12-13
6. 在看到结果前先定好阈值: L52/d:13, 74
7. 选定原型、试点或生产阶段: L53/d:12, 19-23

## 选择发布阶段 (architecture, 6 nodes, 5 edges)
- 未知待验证、需真实用户或数据判断，选否进入原型阶段: L53/d:66-67, L53/c:26-27
- 后果可控且运维就绪，选否进入试点，选是进入生产: L53/d:68-70
- consequence >= 4、不可逆或未就绪时进入试点: L53/c:28-29
- 原型阶段可丢弃且隔离: L53/d:31-32
- 试点阶段限流受众且支持回滚: L53/d:45, 48
- 生产阶段持续运维负责: L53/d:23, 25

## 结果框架要素 (concepts, 7)
- 用户: L47/d:31
- 场景: L47/d:32
- 当前行为: L47/d:33
- 期望结果: L47/d:34
- 约束条件: L47/d:35
- 非目标: L47/d:36
- 方案泄露（夹带产品形态、界面、模型、框架或架构）: L47/d:49

## 实验课程核心公式 (concepts, 7)
- risk = impact * uncertainty + irreversibility: L49/c:26, L49/d:49
- 切片得分 (outcome_value + uncertainty_reduced) / (effort + risk_penalty): L50/c:28
- 风险惩罚不可逆时乘以 2，否则乘以 0.5: L50/c:27
- required_proof <= set(item.proves) 时判定合格: L50/c:32
- direct_evidence_ratio = direct / total: L48/c:40-45
- at-most 要求 value <= threshold: L52/c:52-53
- at-least 要求 value >= threshold: L52/c:54-55

## 假设类型与证据阶梯 (concepts, 7)
- 价值假设: L49/d:33
- 可用性假设: L49/d:34
- 可行性假设: L49/d:35
- 商业运维可行性假设: L49/d:36
- 安全性假设: L49/d:37
- 证据阶梯（直接行为、交付物、转述行为、推断）: L48/d:40-43
- 仅前两级能证明当前行为: L48/d:45

## 三种决策授权模式 (comparison, 5 rows)
- 智能体权限对比（不可选、边界内选、自主决策并解释）: L51/d:34-36
- 适用场景对比: L51/d:34-36
- 下一步动作对比（人工检查点、边界内提案、实现并自证）: L51/d:44-46
- 非委派模式必须提供理由: L51/c:41-42
- 输出键名 human_checkpoint、bounded_decisions、agent_may_decide: L51/c:52-58

## 原型、试点与生产对比 (comparison, 4 rows)
- 核心问题对比: L53/d:21-23
- 启用时机对比: L53/d:29, 41, L53/c:26-30
- 控制措施与 SLO 对比: L53/c:35-46, L53/c:62
- 退出条件对比: L53/d:37, 50, 62

## 度量指标契约 (annotated-code, 12 lines)
- MeasurementPlan goal 与 questions: L52/c:76-78
- median_identification_seconds at-most 120 来自 10 次事故回放日志: L52/c:80
- correct_service_rate at-least 0.9: L52/c:81
- production_writes at-most 0 覆盖全试点审计日志作为护栏: L52/c:82
- 必须包含 guardrail 类型指标: L52/c:41-42
- report(plan, values) 对缺失值标记 missing 状态: L52/c:59, 68-69

## 实验课程校验函数 (task-table, 8)
- python3 -m unittest discover code/tests -v: L47/d:85, L53/d:85
- decision(frame): L47/c:38-41
- audit(steps): L48/c:29
- prioritize(items): L49/c:29
- next_experiment(items): L49/c:34-36
- choose(items, required_proof): L50/c:31
- compile_contract(specification): L51/c:46
- plan(decision) 阶段与 required_controls: L53/c:53-55

## 实验课程常量默认值 (defaults, 6)
- 风险维度 range(1, 6): L49/c:24-25
- 0 <= item.confidence <= 1: L48/c:38-39
- 步骤序号 range(1, len(steps) + 1): L48/c:32-33
- VALID_MODES {"locked", "bounded", "delegated"}: L51/c:30, 39-40
- 1 <= decision.consequence <= 5: L53/c:24-25
- consequence >= 4 降级试点: L53/c:28-29

## 校验器报错排查 (troubleshooting, 5)
- desired outcome names the proposed output: L47/c:33-34, L47/d:88
- non-goals are empty 需补充具体非目标: L47/c:31-32, L47/d:72
- no slice proves the required assumptions 需覆盖高风险部分: L50/c:33-34, L50/d:15, 19
- constrained decision lacks rationale: L51/c:41-42
- guardrail metric is missing 需设 production_writes: L52/c:41-42, L52/c:82

## 常见问题 (qa, 5)
- 廉价切片未覆盖证明仍不合格: L50/d:85
- 任何结果都继续开发则不是实验: L50/d:74
- 低层测试不能证明高层主张: L51/d:57, 63
- 离线回放与线上试点不可互相替代: L52/d:68
- 生产始于组织接管持续运维责任: L53/d:25

## 实用提示 (tips, 4)
- 警惕伪最小化（仅 UI、仅基建、仅正常路径、Demo、大平台）: L50/d:58-62
- 实现前先写好停损规则: L50/d:66
- 看到结果前预设通过、失败与存疑路径: L52/d:74
- 在配置、权限控制、遥测与文档中标明阶段: L53/d:75
