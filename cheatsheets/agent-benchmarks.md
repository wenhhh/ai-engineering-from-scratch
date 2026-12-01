---
id: agent-benchmarks
title: 智能体基准测试：SWE-bench 到 OSWorld
code: AB
subtitle: 选对基准测试、把关正确测试门禁、排查数据污染并在同分母条件下公平对比。
hue: 28
sources: phases/14-agent-engineering/19-benchmarks-swebench-gaia, phases/14-agent-engineering/20-benchmarks-webarena-osworld, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks, projects/harness-bench
source_hash: 7ff044c00ba88674
---

## 单智能体基准测试横向对比
type: comparison
span: 2
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, phases/14-agent-engineering/20-benchmarks-webarena-osworld/docs/en.md

| 对比维度 | SWE-bench | GAIA | WebArena | OSWorld |
|---|---|---|---|---|
| 测试内容 | 代码补丁修复 | 通用工具调用 | 长程网页任务 | 真实桌面电脑任务 |
| 数据规模 | 2,294 个 Issue，12 个 Python 仓库 | 466 道题，300 道私有题 | 812 个任务，4 个应用 | 369 个任务，3 种操作系统 |
| 智能体输入 | 修复前提交的代码库 + Issue | 问题、网页及多模态输入 | 自托管应用 + 工具集 | 1920×1080 屏幕截图 |
| 评估方式 | FAIL_TO_PASS 与 PASS_TO_PASS 测试 | 未提供 | 基于执行的 gym API | 未提供 |
| 发布时最佳 | SWE-agent 12.5% | GPT-4 配插件 15% | GPT-4 智能体 14.41% | 当时最佳模型 12.24% |
| 人类水平 | 未提供 | 92% | 78.24% | 72.36% |
| 主要陷阱 | 数据污染 | 与代码基准混为一谈 | 固定版本的应用过时 | GUI 定位落地 |

## 多智能体基准测试横向对比
type: comparison
span: 2
from: phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md

| 对比维度 | MARBLE | COMMA | MedAgentBoard | SWE-bench Pro |
|---|---|---|---|---|
| 评测对象 | 星形、链式、树形、图拓扑 | 多模态非对称信息协作 | 4 类医疗任务 | 无污染且截止日期更晚 |
| 评分方式 | 里程碑 KPI 与部分进度 | 智能体间协作表现 | 多智能体 vs 单模型 vs 规则 | 1,865 道题，41 个仓库 |
| 核心结论 | 研究任务中图拓扑表现最佳 | 前沿模型相对随机基线吃力 | 多智能体并不占绝对优势 | Pro 约 23% vs Verified 70%+ |
| 经验教训 | 认知规划仅带来约 3% 提升 | 先实测再下结论 | 许多系统存在过度工程化 | Verified 单独不能作为充分证据 |

## 各基准适用场景
type: tips
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, phases/14-agent-engineering/20-benchmarks-webarena-osworld/docs/en.md, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md

- SWE-bench Verified: 编程智能体必选，务必报告 Verified 分数。
- SWE-bench Pro: 用于检验真实性防污染，Pro 是当前门禁测试。
- GAIA: 通用智能体评测，使用私有排行榜划分集。
- AgentBench: 跨 8 种环境的多环境横向对比。
- WebArena Verified: 网页智能体评测，建议自托管用于持续评估。
- OSWorld: 桌面智能体评测，在虚拟机集群中运行。
- MARBLE: 在同口径下公平对比不同协同拓扑。
- AgentArch: 当你需要论证企业技术栈每一层的必要性时使用。
- 自定义评估: 面向自身产品流程，为前 20 个高频任务采集黄金轨迹。

## SWE-bench 门禁：run_task
type: flow
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/code/main.py, phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md

1. **运行框架**: 复制 `state_before`，统计通过的 FAIL_TO_PASS 与 PASS_TO_PASS 检查项。
2. **智能体**: 将补丁应用到状态副本上。
3. **运行框架**: 在新状态上重新统计通过的检查项。
4. **修复门禁**: 所有 FAIL_TO_PASS 测试在打补丁后必须全部通过。
5. **无回归门禁**: `ptp_broke` 必须为 0。
6. **判定结果**: 仅当两道门禁同时通过时 `resolved` 才为 true。
7. **汇总报告**: 解决率为已解决任务数除以总任务数。

## Harness Bench 流水线
type: architecture
from: projects/harness-bench/solution, projects/harness-bench/README.md

```arch
node | cases | 1,1 | Cases JSON | ID, Prompt, Expected | store
node | load | 2,1 | Cases() | 严格解码，上限 1000
node | eval | 3,1 | EvaluatePolicy() | 3 种策略，调用预算 | process
node | board | 4,1 | Leaderboard() | 同分母比较
node | rec | 2,2 | 录制夹具 | authored_fixture | store
node | http | 3,2 | HTTPModel() | 对话补全接口 | model
node | score | 4,2 | Correct() | 精确答案契约
edge | cases | load |
edge | load | eval | 用例
edge | rec | eval | NewModel
edge | http | eval | ContextModel
edge | eval | score | 答案
edge | eval | board | 结果
```

## 运行课程与实践项目
type: command-table
span: 2
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, phases/14-agent-engineering/20-benchmarks-webarena-osworld/docs/en.md, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md, projects/harness-bench/README.md, projects/harness-bench/stages

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 运行第 14.19、14.20 与 16.24 课的精简评估框架 |
| `python3 scripts/project_test.py harness-bench --init /tmp/harness-bench-work` | 创建学习者工作区 |
| `python3 scripts/project_test.py harness-bench --stage 1 --path /tmp/harness-bench-work --strict` | 严格评分单个阶段 |
| `python3 scripts/project_test.py harness-bench --all --solution --strict` | 严格评分参考实现 |
| `go run . --budget 2 --out /tmp/orchard-budget.json` | 每种策略限制 2 次调用重放 Orchard |
| `go run . --cases <cases.json> --endpoint <url> --model <model>` | 调用真实对话补全模型接口 |
| `--key-env <VAR>` | 指定存放 API 密钥的环境变量名 |

## Python 精简框架指标
type: annotated-code
lang: python
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/code/main.py, phases/14-agent-engineering/20-benchmarks-webarena-osworld/code/main.py, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/code/main.py

```python
resolved = (ftp_post == len(task.fail_to_pass)) and (ptp_broke == 0)
score = steps + modalities + tools    # GAIA 分级：<=2 为 1，<=5 为 2，其余为 3
efficiency = steps / task.gold_steps  # 轨迹效率，1.0 为黄金标准
delta = r["accuracy_seen"] - r["accuracy_held"]
contam_flag = "*" if delta > 0.1 else " "  # 以保留集准确率为准
vs_random = r["accuracy_held"] - rand_baseline  # 随机基线 0.15
r = run_bench(sys, n_seen=40, n_held=160, seed=17)
```

## CLI 默认参数
type: defaults
from: projects/harness-bench/solution/main.go, projects/harness-bench/README.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--cases` | fixtures/orchard-cases.json | 用例 JSON 数组文件路径 |
| `--recording` | fixtures/orchard-recording.json | 指定 `--endpoint` 时忽略录制文件 |
| `--budget` | 4 | 每种策略的模型调用上限，最大 10000 |
| `--timeout` | 30s | 每种策略的超时期限，最长 5 分钟 |
| `--temperature` | 0 | HTTP 采样温度 |
| `--max-tokens` | 128 | HTTP 输出 Token 上限 |
| 用例数量上限 | 1000 | 单文件大小限制为 1 MiB |
| HTTP 单次请求超时 | ten seconds | 拒绝重定向及携带查询参数的端点 |

## 故障排查
type: troubleshooting
span: 2
from: projects/harness-bench/stages, projects/harness-bench/solution, projects/harness-bench/README.md, phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, phases/14-agent-engineering/20-benchmarks-webarena-osworld/docs/en.md, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/code/main.py

| 症状 | 原因 | 修复 |
|---|---|---|
| `Cases` 返回 `ErrConflict` | 两个用例共用了同一 ID | 为每个用例分配唯一 ID |
| 有效答案下 `Cases` 报错 | `Expected` 字段拼写错误 | 修正键名；未知字段会被直接拒绝 |
| `Leaderboard` 返回 `ErrConflict` | 数据集摘要、模型摘要或预算不一致 | 在统一配置下重跑全部策略 |
| `15 min` 无法匹配 `15 minutes` | 精确答案契约限制 | 在独立契约中显式声明等价变体 |
| 状态显示 `budget-exhausted` | 重试耗尽了调用预算 | 后续用例仍计入 `Total`；调高 `--budget` |
| `recording exhausted for requested prompt` | 提示词缺失或录制数组已耗尽 | 在 `responses` 中补全对应策略的精确提示词 |
| SWE-bench 50% 在 SWE-bench+ 跌至 35% | Issue 文本中泄露了答案线索 | 同时报告 Verified 与 SWE-bench+ 分数 |
| 差值大于 0.1 标出 `*` | 已见任务得分明显高于保留集 | 仅引用保留集准确率 |

## 关键数值参考
type: concepts
from: phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, phases/14-agent-engineering/20-benchmarks-webarena-osworld/docs/en.md, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md, projects/harness-bench/README.md

- **SWE-bench+**: 32.67% 的通过补丁存在解法泄露，31.08% 存在测试集偏弱。
- **时间截断**: 超过 94% 的 SWE-bench Issue 早于多数模型的训练截断时间。
- **OSWorld-Human**: 顶尖智能体步数是人类黄金步数的 1.4-2.7 倍。
- **OSWorld-G**: 564 条纯定位样本，用于将界面定位能力与规划能力解耦。
- **智能体团队增益**: 在 SWE-bench Pro 上约有 30-40 个百分点的差距。
- **协同税**: 在图拓扑上超过约 4 个智能体后开始显现协同开销。
- **Orchard 重放**: 基线策略 3 次调用 1/3，错误重试 4 次调用 2/3，证据策略 3 次调用 3/3。
- **未评测维度**: 成本、对抗安全性、你的专属业务域以及最差的 1% 长尾表现。

## 结论核查清单
type: qa
from: phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md, phases/14-agent-engineering/19-benchmarks-swebench-gaia/docs/en.md, projects/harness-bench/README.md

- **用的是哪个基准与划分？** Verified 与 Pro 差距巨大，用错划分集的数字毫无意义。
- **是否做过污染检查？** 基准发布时间是否晚于训练截断日期？若不是，需谨慎看待结果。
- **对比了哪些基线？** 需包含单模型、随机基线及已有同类多智能体工作，而非未经调优的自身副本。
- **是否有统计显著性？** 需给出 N 次试验次数、p 值与置信区间；单次运行极易误导。
- **是否披露了成本？** 报告每任务 Token 消耗与墙钟时间，给出 P50/P75/P95 而非单一均值。
- **凭证是否可比？** 保证数据集 SHA-256、模型配置 SHA-256 与调用预算完全一致。
- **错误重试能否偷看标准答案？** 绝不允许；错误重试阶段不得读取预期答案。
