---
id: eval-driven-agents
title: 评测驱动的智能体开发
code: ED
subtitle: 运行评测用例、阻塞不合规合并、依据评分细则审阅，并把关提示词与报告变更。Python 标准库实现。
hue: 140
sources: phases/14-agent-engineering/30-eval-driven-agent-development, phases/14-agent-engineering/38-verification-gates, phases/14-agent-engineering/39-reviewer-agent, projects/prompt-regression-tester, projects/report-judge
source_hash: ca1d17ca5fb6d7d5
---

## 从构建到签核
type: architecture
from: phases/14-agent-engineering/38-verification-gates/docs/en.md, phases/14-agent-engineering/39-reviewer-agent/docs/en.md

```arch
node | builder | 1,1 | 构建智能体 | 编写变更补丁 | model
node | arts | 2,1 | 交付产物 | 补丁、范围、规则、反馈 | store
node | gate | 3,1 | 验证门控 | 确定性，不用 LLM | process
node | report | 4,1 | verification_report.json | passed true/false | store
node | refuse | 4,2 | 拒绝完成 | 交由人工介入 | client
node | rev | 3,2 | 审阅智能体 | 只读，按细则评分 | model
node | human | 2,2 | 人工签核 | 审阅 review_report.json | client
edge | builder | arts |
edge | arts | gate |
edge | gate | report |
edge | report | refuse | 否
edge | report | rev | 是
edge | rev | human |
```

## 三层评测体系
type: comparison
from: phases/14-agent-engineering/30-eval-driven-agent-development/docs/en.md

| 维度 | 静态基准测试 | 自定义离线评测 | 在线观测评测 |
|---|---|---|---|
| 代表示例 | SWE-bench Verified、GAIA、BFCL V4 | LLM 裁判、执行验证、轨迹评分 | 会话回放、护栏告警 |
| 主要用途 | 跨模型横向对比 | 贴合自身产品形态 | 真实生产环境行为 |
| 度量目标 | 通用基础能力 | 针对产品需求的正确补丁 | 单步成本与延迟 |
| 注意事项 | 数据污染，约 32.67% 泄露 | 裁判模型同样会幻觉 | 将每次线上故障固化为新用例 |

## 评估器-优化器循环
type: flow
from: phases/14-agent-engineering/30-eval-driven-agent-development/code/main.py, phases/14-agent-engineering/30-eval-driven-agent-development/docs/en.md

1. **提议器**: `case.proposer(feedback)` 生成一个候选方案。
2. **裁判器**: `case.judge(candidate)` 返回通过状态与原因。
3. **迭代优化**: 将判定原因作为下一轮的反馈输入。
4. **终止条件**: 超过 `max_rounds` 仍未通过则判定该用例失败。
5. **CI 门控**: `ci_gate` 拦截超过阈值的性能退化。

## 运行课程与实践项目
type: command-table
span: 2
from: phases/14-agent-engineering/30-eval-driven-agent-development/docs/en.md, phases/14-agent-engineering/38-verification-gates/code/main.py, projects/prompt-regression-tester/README.md, projects/prompt-regression-tester/solution/cli.py, projects/report-judge/README.md, projects/report-judge/solution/cli.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 运行课程演示；第 38 与 39 课会输出 JSON 报告 |
| `VERIFY_DEMO_MODE=1 python3 code/main.py --strict` | 用演示密钥运行门控；所有警告均升级为阻断 |
| `python3 code/main.py --floor <value>` | 以指定覆盖率下限运行门控演示 |
| `python3 scripts/project_test.py <project> --init learning-artifacts/<project>` | 初始化学习者工作区 |
| `python3 scripts/project_test.py <project> --stage <n> --path learning-artifacts/<project>` | 测试工作区中的单个阶段 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考解答的全阶段通过情况 |
| `python3 <dir>/cli.py <cases> <baseline> <candidate> --out <json> --markdown <md>` | 提示词对比；更换模型时加 `--allow-configuration-change` |
| `python3 <dir>/cli.py <claims> --out <json> --html <html>` | 报告审计；传入报告载荷时加 `--research-payload` |

## 单任务门控示例
type: annotated-code
lang: python
from: phases/14-agent-engineering/38-verification-gates/code/main.py

```python
art = Artifacts(task_id="T-001",
    acceptance_commands=accept,              # 退出码为 0 表示验收通过
    feedback=[{"command": accept[0], "exit_code": 0}],
    scope_report={"forbidden_writes": [], "off_scope_writes": []},
    rule_report=[{"slug": "done/tests-pass", "passed": True}],
    coverage_report={"current": 0.84, "previous": 0.85},
    head_commit="a1b2c3d")
report = verify(art, strict=False, coverage_floor=0.80)
report.passed                                # 任一 block 项触发即为 False
record_override(task_id, finding_code, reason, user_id, head_commit)
verify_signature(entry)                      # 豁免记录的 HMAC 签名校验
```

## 审阅智能体评分细则
type: concepts
from: phases/14-agent-engineering/39-reviewer-agent/docs/en.md, phases/14-agent-engineering/39-reviewer-agent/code/main.py

- **问题契合度**: 是否真正解决了既定任务？
- **范围纪律**: 修改是否严格遵守契约边界？
- **前提假设**: 是否显式写明隐含假设？
- **验证质量**: 验收命令是否足以证明目标达成？
- **交接就绪度**: 下一轮会话能否无缝接手？
- **分值体系**: 每项 0 到 2 分，总分满分 10 分。
- **判定结论**: 7 分及以上为 `pass`，否则为 `soft_fail`。
- **`hard_fail`**: 总分低于 5 分，或任意一项得 0 分。

## 默认值与数值
type: defaults
from: phases/14-agent-engineering/30-eval-driven-agent-development/code/main.py, phases/14-agent-engineering/38-verification-gates/code/main.py, projects/prompt-regression-tester/solution/main.py, projects/report-judge/solution/support.py, projects/report-judge/solution/compare.py, projects/report-judge/solution/metrics.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_rounds` | 3 | 每个用例的评估-优化迭代轮数 |
| `regression_threshold` | 0.05 | 超过该阈值时 `ci_gate` 阻断 |
| `COVERAGE_FLOOR_DEFAULT` | 0.80 | 低于该覆盖率直接阻断 |
| `COVERAGE_REGRESSION_DELTA` | 0.01 | 较上次合并跌幅超过此值则阻断 |
| `release_gate` `min_pass` | 1.0 | 区间 [0,1] 内的最低通过率 |
| `release_gate` `max_regressions` | 0 | 允许的整数退化预算 |
| `judge_claim` `threshold` | 0.8 | 判定声明有证据支撑的重叠度阈值 |
| `compare` `samples` | 2000 | 自助重采样次数，`seed=7` |

## 提示词回归测试器
type: task-table
from: projects/prompt-regression-tester/solution/main.py, projects/prompt-regression-tester/solution/cli.py, projects/prompt-regression-tester/stages/03-pair-revisions/docs/en.md

| 任务 | 代码 |
|---|---|
| 校验用例 ID 唯一与检查类型合法 | `validate_cases(cases)` |
| 支持的检查类型 | `contains`, `excludes`, `json` |
| 为单条录制响应评分 | `score_response(response, checks)` |
| 按用例 ID 配对对比版本 | `compare(cases, baseline, candidate)` |
| 配对状态标签 | `stable_pass`, `regressed`, `improved` |
| 决定放行或阻断 | `release_gate(report)` |
| 将录制文件绑定到用例集 | `case_sha256 == case_digest(cases)` |
| 加载带溯源校验的运行记录 | `load_run(raw, cases)` |

## 报告裁决器
type: task-table
from: projects/report-judge/solution/claims.py, projects/report-judge/solution/support.py, projects/report-judge/solution/metrics.py, projects/report-judge/solution/compare.py

| 任务 | 代码 |
|---|---|
| 按句切分单条声明 | `parse_claims(text)` |
| 计算声明与来源的词面支撑度 | `support(claim, source)` |
| 对照证据库裁决声明 | `judge_claim(claim, evidence)` |
| 零分判定原因 | `negation`, `number`, `uncited` |
| 计算精确率、召回率与覆盖率 | `score_report(text, evidence)` |
| 综合分权重 | `precision` 0.5，`recall` 0.25 |
| 审计状态标记 | `no_evidence`, `needs_review` |
| 配对自助法显著性检验 | `compare(baseline, candidate)` |

## 故障排查
type: troubleshooting
span: 2
from: phases/14-agent-engineering/30-eval-driven-agent-development/docs/en.md, phases/14-agent-engineering/38-verification-gates/code/main.py, phases/14-agent-engineering/38-verification-gates/docs/en.md, projects/prompt-regression-tester/solution/cli.py, projects/prompt-regression-tester/stages/02-score-recordings/docs/en.md, projects/report-judge/stages/02-support/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 评测分数无法解读 | 缺少参照基线 | 保存最近一次已知良好的基线记录 |
| 裁判放行了错误输出 | LLM 裁判缺乏事实验证依据 | 让裁判接入外部确定性工具校验 |
| 评测全过但线上崩溃 | 对既有评测集过拟合 | 定期轮换并扩充评测用例 |
| CI 出现误报波动 | 用例存在非确定性抖动 | 固定随机种子并快照环境状态 |
| `refused to start: VERIFY_OVERRIDE_SECRET is unset` | 未设置豁免签名密钥 | 设置该环境变量，或演示时用 `VERIFY_DEMO_MODE=1` |
| `recording does not match cases` | 录制后修改了用例列表 | 重新生成对应录制文件 |
| `model/settings changed; explicitly allow this experiment` | 基线与候选实验配置不一致 | 显式传入 `--allow-configuration-change` |
| 真实声明触发 `order_requires_review` | 词面规则误拒了同义改写 | 交由人工复核该条声明 |

## 常见问题
type: qa
from: phases/14-agent-engineering/38-verification-gates/docs/en.md, phases/14-agent-engineering/39-reviewer-agent/docs/en.md, projects/prompt-regression-tester/stages/03-pair-revisions/docs/en.md, projects/prompt-regression-tester/stages/04-gate-releases/docs/en.md, projects/report-judge/stages/03-metrics/docs/en.md

- **为什么门控里不用 LLM？** 确定性门控对同一份产物每次都会给出完全一致的裁决。
- **谁有权豁免阻断项？** 仅人类审阅者可豁免，且须记录 `override_reason` 与 `overridden_by`。
- **为什么要独立的审阅智能体？** 职责分离：独立提示词、独立输入且无文件写入权限。
- **为什么按用例 ID 配对对比？** 只看平均分会掩盖单条用例上的严重退化。
- **为什么召回率显示为 null？** 召回率与覆盖率依赖真值标签，缺少标签时无法计算。

## 实用技巧
type: tips
from: phases/14-agent-engineering/30-eval-driven-agent-development/docs/en.md, phases/14-agent-engineering/38-verification-gates/docs/en.md, phases/14-agent-engineering/39-reviewer-agent/docs/en.md

- 将评测用例与代码放在一起，在每次 PR 的 CI 中运行。
- 把每条护栏规则与经验教训都映射为一条可回归的评测用例。
- 每个任务向 `outputs/verification/<task_id>.json` 输出一份验证报告。
- 仅在发布分支启用 `--strict`，不要将其作为全局默认选项。
- 每次调整提示词后，用 10-20 个任务的校准集测试审阅智能体。
- 一致率低于 80% 时，先修订评分细则再上线审阅智能体。

## 门控发现码
type: concepts
from: phases/14-agent-engineering/38-verification-gates/code/main.py

- **`acceptance.missing`**: block。验收命令从未执行。
- **`acceptance.failed`**: block。命令返回非零退出码。
- **`feedback.null_exit`**: block。缺少退出码记录。
- **`scope.forbidden`**: block。**`scope.off_scope`**: warn。
- **`coverage.below_floor`**: block。**`coverage.missing`**: warn。
