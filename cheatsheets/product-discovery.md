---
id: product-discovery
title: 结果导向、工作流、风险与规格说明
code: OW
subtitle: 界定期望结果、锚定真实工作流、排序假设风险、挑选最小切片、编写规格、设定指标并选定阶段。
hue: 330
sources: phases/14-agent-engineering/47-outcomes-before-output, phases/14-agent-engineering/48-discover-the-real-workflow, phases/14-agent-engineering/49-map-assumptions-and-risk, phases/14-agent-engineering/50-choose-the-smallest-testable-slice, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment, phases/14-agent-engineering/52-design-success-metrics, phases/14-agent-engineering/53-prototype-pilot-or-production
source_hash: 9effe47d7be8d222
---

## 从需求到发布阶段
type: flow
from: phases/14-agent-engineering/47-outcomes-before-output/docs/en.md, phases/14-agent-engineering/48-discover-the-real-workflow/docs/en.md, phases/14-agent-engineering/49-map-assumptions-and-risk/docs/en.md, phases/14-agent-engineering/50-choose-the-smallest-testable-slice/docs/en.md, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/docs/en.md, phases/14-agent-engineering/52-design-success-metrics/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md

1. **界定结果**: 不预设具体方案，先框定可观测的最终状态。
2. **还原工作流**: 带着实证记录人们当前实际执行的每一步。
3. **排查假设**: 给赌注打分，优先验证风险最高的未决假设。
4. **切分实验**: 选取能够覆盖所需证明的最小可测切片。
5. **编写规格**: 固化系统不变量，并标明每一项决策的授权模式。
6. **设定指标**: 在任何实验结果产生前预先定好通过阈值。
7. **选定阶段**: 决定当前处于原型、试点还是生产阶段。

## 选择发布阶段
type: architecture
from: phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/code/main.py

```arch
node | unk | 1,1 | 未知待验证 | 核心学习问题 | client
node | real | 2,1 | 需真实用户或数据? | choose_stage |
node | proto | 3,1 | 原型阶段 | 可丢弃、强隔离 | process
node | ready | 2,2 | 后果可控且运维就绪? | consequence < 4 |
node | pilot | 3,2 | 试点阶段 | 限流用户、可回滚 | process
node | prod | 4,2 | 生产阶段 | 持续运维负责 | process
edge | unk | real |
edge | real | proto | 否
edge | real | ready | 是
edge | ready | pilot | 否
edge | ready | prod | 是
```

## 结果框架要素
type: concepts
from: phases/14-agent-engineering/47-outcomes-before-output/docs/en.md, phases/14-agent-engineering/47-outcomes-before-output/code/main.py

- **用户**: 谁直接承受该问题带来的痛点？
- **场景**: 该问题在何时、何地发生？
- **当前行为**: 今天大家是如何应对的（包括各类变通手段）？
- **期望结果**: 哪一项可观测状态得到了改善？
- **约束条件**: 不可逾越的安全、策略、成本或兼容性硬边界。
- **非目标（Non-goals）**: 看似诱人但明确排除在本次范围之外的相邻需求。
- **方案泄露**: 在结果描述中过早夹带了产品形态、模型或框架名称。

## 实验课程核心公式
type: concepts
from: phases/14-agent-engineering/48-discover-the-real-workflow/code/main.py, phases/14-agent-engineering/49-map-assumptions-and-risk/code/main.py, phases/14-agent-engineering/50-choose-the-smallest-testable-slice/code/main.py, phases/14-agent-engineering/52-design-success-metrics/code/main.py

- **风险分**: $\mathrm{impact} \times \mathrm{uncertainty} + \mathrm{irreversibility}$
- **切片得分**: $\frac{\mathrm{value} + \mathrm{uncertainty\ reduced}}{\mathrm{effort} + \mathrm{risk\ penalty}}$
- **风险惩罚**: 不可逆时为后果分乘以 2，否则乘以 0.5。
- **合格切片**: 所需证明集合必须是 `proves` 的子集。
- **直接证据比**: 直接观测证据条数除以总证据条数。
- **`at-most`**: 实测值小于或等于阈值时通过。
- **`at-least`**: 实测值大于或等于阈值时通过。

## 假设类型与证据阶梯
type: concepts
from: phases/14-agent-engineering/49-map-assumptions-and-risk/docs/en.md, phases/14-agent-engineering/48-discover-the-real-workflow/docs/en.md

- **价值假设**: 这一结果对用户而言是否足够重要？
- **可用性假设**: 用户能否理解系统输出并据此采取行动？
- **可行性假设**: 在现有数据与约束下，系统能否产该结果？
- **商业/运维可行性**: 组织能否长期承担其成本、归属与运维负担？
- **安全性假设**: 发生故障时能否避免不可接受的后果？
- **证据阶梯**: 直接行为、真实交付物、口头转述、主观推断。
- **有效现况证明**: 仅有前两级（直接行为与真实交付物）可证实当前行为。

## 三种决策授权模式
type: comparison
from: phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/docs/en.md, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/code/main.py

| 维度 | 锁定（Locked） | 有界（Bounded） | 委派（Delegated） |
|---|---|---|---|
| 智能体权限 | 不可自主选择 | 可在限定边界内选择 | 自主决策并给出解释 |
| 适用场景 | 安全、权限、公开兼容契约 | 搜索预算、重试次数 | 命名、可逆的代码重构 |
| 下一步动作 | 人工审批检查点 | 智能体在边界内提出方案 | 智能体直接实现并自证 |
| 决策理由 | 必须提供 | 必须提供 | 可选 |
| 输出键名 | `human_checkpoint` | `bounded_decisions` | `agent_may_decide` |

## 原型、试点与生产对比
type: comparison
span: 2
from: phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/code/main.py

| 维度 | 原型（Prototype） | 试点（Pilot） | 生产（Production） |
|---|---|---|---|
| 核心问题 | 该机制究竟能否产出有效证据？ | 在受控真实受众中能否安全运作？ | 我们能否按承诺的可靠性持续兜底？ |
| 启用时机 | 尚无需真实用户或线上数据 | 需要验证真实行为，但后果尚未可控 | 后果已受控，运维值守已就绪 |
| 控制措施 | 合成或录制输入，随时可丢弃 | 限额受众、回滚预案、人工负责人、审计日志 | SLO 指标、值班负责人、安全评审、全面监控 |
| 退出条件 | 机制证明价值并晋级下一阶段 | 扩大规模、修订方案或叫停 | 明确的退役下线路径 |

## 度量指标契约
type: annotated-code
lang: python
from: phases/14-agent-engineering/52-design-success-metrics/code/main.py, phases/14-agent-engineering/52-design-success-metrics/docs/en.md

```python
plan = MeasurementPlan(
    goal="Reduce time to identify the affected service without increasing unsafe actions",
    questions=["How quickly is the correct service identified?"],
    metrics=[
        Metric("median_identification_seconds", "at-most", 120,
               "ten incident replays", "replay log", "outcome"),
        Metric("correct_service_rate", "at-least", 0.9,
               "ten incident replays", "incident record", "outcome"),
        Metric("production_writes", "at-most", 0,
               "entire pilot", "audit log", "guardrail"),  # 必须包含护栏指标
    ])
report(plan, values)          # 缺少实测值时状态标记为 missing
```

## 实验课程校验函数
type: task-table
col: 4
from: phases/14-agent-engineering/47-outcomes-before-output/code/main.py, phases/14-agent-engineering/48-discover-the-real-workflow/code/main.py, phases/14-agent-engineering/49-map-assumptions-and-risk/code/main.py, phases/14-agent-engineering/50-choose-the-smallest-testable-slice/code/main.py, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/code/main.py, phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/code/main.py

| 任务 | 代码 |
|---|---|
| 运行实验与全部测试 | `python3 -m unittest discover code/tests -v` |
| 校验结果框架状态 | `decision(frame)` |
| 审计工作流证据质量 | `audit(steps)` |
| 对假设风险进行排序 | `prioritize(items)` |
| 选出最高未决风险实验 | `next_experiment(items)` |
| 挑选合格的最小切片 | `choose(items, required_proof)` |
| 将规格编译为可执行契约 | `compile_contract(specification)` |
| 评估阶段与必需控制项 | `plan(decision)` |

## 实验课程常量默认值
type: defaults
from: phases/14-agent-engineering/48-discover-the-real-workflow/code/main.py, phases/14-agent-engineering/49-map-assumptions-and-risk/code/main.py, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/code/main.py, phases/14-agent-engineering/53-prototype-pilot-or-production/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 风险评分维度范围 | range(1, 6) | 影响、不确定性、不可逆性均为 1 到 5 |
| 证据置信度 `confidence` | 0 <= item.confidence <= 1 | 超出范围将报出问题 |
| 工作流步骤序号 `order` | range(1, len(steps) + 1) | 必须从 1 开始连续编号 |
| `VALID_MODES` | {"locked", "bounded", "delegated"} | 其他决策模式一律判为无效 |
| 阶段后果分 `consequence` | 1 <= decision.consequence <= 5 | 超出范围直接报错 |
| 试点阶段后果分上限 | 4 | 或不可逆、或运维尚未就绪时降级为试点 |

## 校验器报错排查
type: troubleshooting
span: 2
from: phases/14-agent-engineering/47-outcomes-before-output/code/main.py, phases/14-agent-engineering/50-choose-the-smallest-testable-slice/code/main.py, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/code/main.py, phases/14-agent-engineering/52-design-success-metrics/code/main.py

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `desired outcome names the proposed output` | 预期结果描述泄露了具体技术方案 | 改写为可观测的用户或业务状态变化 |
| `non-goals are empty` | 实验切片缺少范围边界 | 补充具体的非目标以明确拒接范围外需求 |
| `no slice proves the required assumptions` | 候选切片绕开了最危险的核心假设 | 设计能完整覆盖所需证明集合的切片 |
| `constrained decision lacks rationale` | 锁定或有界决策缺少约束理由 | 补充为何施加该限制的具体依据 |
| `guardrail metric is missing` | 只设置了结果指标而无安全底线 | 添加诸如 `production_writes` 的护栏指标 |

## 常见问题
type: qa
from: phases/14-agent-engineering/50-choose-the-smallest-testable-slice/docs/en.md, phases/14-agent-engineering/51-write-specifications-that-preserve-judgment/docs/en.md, phases/14-agent-engineering/52-design-success-metrics/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md, phases/14-agent-engineering/48-discover-the-real-workflow/docs/en.md

- **成本极低的切片得分很高，但没覆盖所需证明怎么办？** 它依然不合格，不能入选。
- **如果无论结果如何结论都是“继续开发”说明什么？** 说明这个切片根本不是真正的科学实验。
- **低层测试能证明高层业务主张吗？** 不能。单元测试仅能证明局部代码契约成立。
- **离线回放和线上试点能二选一吗？** 不能，两者各自验证不同风险，无法互相替代。
- **什么时候才算真正进入生产阶段？** 当组织正式接管并承担持续运维责任之时。

## 实用提示
type: tips
from: phases/14-agent-engineering/50-choose-the-smallest-testable-slice/docs/en.md, phases/14-agent-engineering/52-design-success-metrics/docs/en.md, phases/14-agent-engineering/53-prototype-pilot-or-production/docs/en.md, phases/14-agent-engineering/49-map-assumptions-and-risk/docs/en.md

- 警惕“伪最小化切片”：仅做界面、仅搭基建、只跑理想路径、做演示 Demo 或先建大平台。
- 在动手编写代码之前就先写明停损（stop）规则。
- 在看到任何实验结果前，预先写好通过、失败与模棱两可三种情况的应对路径。
- 在系统配置、访问控制、遥测监控与文档中明确标出当前所处阶段。
