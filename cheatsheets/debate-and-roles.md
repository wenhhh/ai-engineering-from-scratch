---
id: debate-and-roles
title: 多智能体辩论、角色分工与评审面板
code: DR
subtitle: 让 N 个智能体辩论 R 轮，按规划者、执行者、批判者与验证者分工，并用法定人数门禁代码评审。
hue: 285
sources: phases/16-multi-agent-and-swarms/07-society-of-mind-debate, phases/16-multi-agent-and-swarms/08-role-specialization, phases/14-agent-engineering/25-multi-agent-debate, phases/19-capstone-projects/10-multi-agent-software-team, projects/multi-agent-code-review-panel
source_hash: 5dd0d12b5d9d7748
---

## 辩论协议
type: flow
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md

1. **N 个智能体各自作答**：分别针对问题给出初始答案。
2. **第 r = 2..R 轮**：每个智能体阅读其余智能体在第 r-1 轮的回答。
3. **相互批判并更新**：针对同伴答案给出质疑，并修订自己的答案。
4. **每轮重注原问题**：重新注入原始问题以防止话题漂移。
5. **R 轮结束后表决**：对最终答案执行多数投票。
6. **总调用成本**：N 个智能体 × R 轮 = N·R 次 LLM 调用，且上下文逐轮增长。

## 辩论拓扑结构对比
type: comparison
from: phases/14-agent-engineering/25-multi-agent-debate/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/code/main.py

| 对比维度 | 全连接网状（Full mesh） | 稀疏星型（Sparse star） |
|---|---|---|
| 阅读范围 | 每位辩手阅读所有同伴发言 | 边缘节点仅阅读中心节点发言 |
| 执行函数 | `full_mesh_round` | `sparse_star_round` |
| 单轮操作数 | 每位辩手 `ops += len(peers)` | 边缘节点仅读取中心节点 |
| N=5, R=3 时 | 60 次批判操作 | 12 次批判操作 |
| N=5, R=3 时提案数 | 15 份 | 15 份 |
| 主要风险 | 过早趋同坍塌 | 中心节点（Hub）单点失效 |
| 风险缓解方案 | 强制设置必须持有异议的轮次 | 轮换中心节点或设置多中心 |

## 四个经典角色
type: concepts
from: phases/16-multi-agent-and-swarms/08-role-specialization/docs/en.md

- **规划者（Planner）**：读取目标，输出结构化计划或规格说明（spec）。
- **执行者（Executor）**：一次读取计划中的一个步骤，输出对应交付产物。
- **批判者（Critic）**：对照计划审视交付物，输出通过或驳回及具体理由。
- **验证者（Verifier）**：执行确定性检查，输出附带证据的 pass/fail 结论。
- **批判者与验证者之别**：批判者基于 LLM 做主观评判，验证者是确定性代码，两者绝不能混用。
- **沟通去幻觉**：当信息缺失时，执行者直接按角色名称向对应角色提问核实。
- **SOP 模式**：`Code = SOP(Team)`，每个角色都具备严格的输入与输出模式约束。

## 代码中的角色流水线
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/08-role-specialization/code/main.py

```python
spec = planner(user_wish)            # 生成包含函数签名与 3 个测试的 Spec
art = executor(spec)                 # Artifact 保存生成的代码字符串
crep = critic(spec, art)             # 检查 def、return 与任务函数名
vrep = verifier(spec, art)           # 运行单元测试验证
exec(art.code, ns, ns)               # 验证者沙箱命名空间
fn = ns.get(spec.task_name)          # 若无对应可调用对象则判定失败
got = fn(*args)                      # 与预期输出比对
if crep.approved and vrep.passed:    # 仅当两者同时通过才交付
```

## 软件研发团队架构
type: architecture
from: phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

```arch
node | issue | 1,1 | GitHub issue URL | | client
node | arch | 2,1 | 架构师 | 拆分任务与接口计划 | model
node | board | 3,1 | 任务看板 | 文件 / Redis | queue
node | coders | 4,1 | 编码员 A-D | 独立 worktree + Daytona | process
node | merge | 4,2 | 合并协调器 | 三路合并 | process
node | rev | 3,2 | 评审者 | 批准或要求修改 | model
node | test | 2,2 | 测试者 | 洁净沙箱 | process
node | pr | 1,2 | 发起 PR | | client
edge | issue | arch |
edge | arch | board | plan_request
edge | board | coders | subtask
edge | coders | merge | diff_ready
edge | merge | rev | review_needed
edge | rev | test | approved
edge | test | pr | test_passed
```

## 任务看板消息协议
type: command-table
from: phases/19-capstone-projects/10-multi-agent-software-team/code/main.py, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

| 消息类型 | 作用 |
|---|---|
| `plan_request` | 架构师发布包含子任务 DAG 的开发计划 |
| `subtask` | 架构师向单个编码员派发子任务及其负责的文件列表 |
| `diff_ready` | 编码员将补丁提交给 `merge_coord` |
| `review_needed` | 合并协调器将合并后的变更发送给评审者 |
| `review_feedback` | 评审者将修改意见退回给对应编码员 |
| `approved` | 评审者将通过的变更流转给测试者 |
| `test_passed` | 测试者通知 `pr_opener` 创建 Pull Request |
| `test_failed` | 测试者将错误栈追踪信息退回给编码员 |

## 代码评审面板 API
type: task-table
from: projects/multi-agent-code-review-panel/API.md, projects/multi-agent-code-review-panel/solution/main.ts, projects/multi-agent-code-review-panel/solution/cli.ts, projects/multi-agent-code-review-panel/README.md

| 任务 | 代码 |
|---|---|
| 剔除虚假代码位置 | `validateFinding(raw, files)` |
| 按文件、行号与规则分组 | `aggregate(reviews, files, quorum = 2)` |
| 带预算与超时运行评审面板 | `runPanel(reviewers, budget, timeoutMs = 1000)` |
| 对照标准标签评分 | `evaluate(predicted, expected)` |
| 聚合分组键 | `JSON.stringify([f.file, f.line, f.rule])` |
| 运行命令行演示 | `node cli.ts --input samples/review.json` |
| 导入 PR 评审报告 | `--pr-report /path/review.json` |

## 法定人数与预算控制代码
type: annotated-code
lang: typescript
from: projects/multi-agent-code-review-panel/solution/main.ts

```typescript
if (ids.has(review.reviewer)) throw new Error("duplicate reviewer");
if (seen.has(key)) continue;       // 每位评审员在每个分组仅计一票
status: g.supporters.length >= quorum ? "consensus" : "needs-review",
disagreement: new Set(g.severities).size > 1,
if (spent + r.cost > budget) {     // 追踪状态记为 "budget-skipped"
controller.abort();                // 到达超时截止线，状态记为 "timeout"
precision: p.size ? hits / p.size : 0,  // 零预测时精确率记为 0
```

## 默认值与关键阈值
type: defaults
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/16-multi-agent-and-swarms/08-role-specialization/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md, projects/multi-agent-code-review-panel/solution/cli.ts, phases/19-capstone-projects/10-multi-agent-software-team/code/ts/src/coordinator.ts

| 配置项 | 默认值 | 说明 |
|---|---|---|
| 辩论轮次上限 | 3 | 3 轮即可获取绝大部分收益 |
| 辩论智能体上限 | 5 | 超过 5 个后上下文膨胀与开销占主导 |
| Du 等人原始配置 | N=3, R=2 | 出于算力成本考虑所做的折中 |
| 批判者修订轮次 | 2 | 超过后升级交由人工处理 |
| CLI `quorum` | 2 | 达成共识所需的最少支持人数 |
| CLI `budget` | 3 | 评审员成本预算单位 |
| CLI `timeout` | 1000 | 每位评审员的超时毫秒数 |
| `maxTurns` | 12 | 协调器允许的最大轮次 |

## 常见失效模式
type: troubleshooting
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md, phases/16-multi-agent-and-swarms/08-role-specialization/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 所有智能体附和最强势的一方 | 谄媚级联效应 | 强制指定至少一个智能体持相反立场 |
| 回答随轮次推移偏离原题 | 多轮对话引发话题漂移 | 每一轮都重新注入原始问题 |
| 开销超过单次思维链的 10 倍 | N·R 次调用导致算力膨胀 | 将轮次限制在 3 轮内、智能体数限制在 5 个内 |
| 全体一致给出了相同的错误答案 | 全体共用了同一提示词与同一模型 | 引入多样化的提示词与异构基座模型 |
| 单个故障智能体污染全场 | 星型拓扑的中心节点故障 | 定期轮换中心节点或采用多中心结构 |
| 看上去合理的代码带着 Bug 上线 | 纯 LLM 流水线缺少验证者 | 增设基于代码的确定性 pass/fail 检查 |
| 评审者放行已知缺陷 | 误放行（False approval） | 注入已知 Bug 做探针测试，将漏检率压至 5% 以下 |

## 需牢记的数字
type: concepts
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/16-multi-agent-and-swarms/08-role-specialization/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

- **5 个智能体辩论 5 轮**：共产生 25 次上下文持续膨胀的调用。
- **NLSOM**：由 129 个成员组成的自然语言心智社会。
- **MAST 研究**：追踪 1642 例失败案例，其中 21.3% 源于验证环节缺失。
- **验证闭环**：准确率从 10% 跃升至 70%，单一角色即带来 7 倍提升。
- **Token 放大效应**：原本 40 轮的单智能体运行，拆分为四个角色后会变成 160 轮。
- **评分细则**：pass@1 占 25 分、加速比 20 分、评审质量 20 分、token 效率 20 分、协同能力 15 分。

## 常见问答
type: qa
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md, projects/multi-agent-code-review-panel/README.md, projects/multi-agent-code-review-panel/stages/02-agreement/docs/en.md

- **为什么辩论优于自洽性（self-consistency）采样？** 单一模型的多次采样往往共享同类错误，辩论能让不同视角互相去相关。
- **堆智能体数量还是堆辩论轮数？** 单独增加任一维度都会很快遇到平台期，两者协同增加才能带来显著跃升。
- **什么时候辩论反而适得其反？** 对延迟敏感的用户交互、对成本敏感的大规模调用，以及简单的事实查询。
- **达成共识就等于客观真理吗？** 不是。共识衡量的只是支持者数量，而不是事实真伪。
- **同一位评审员连续报五次呢？** 支持度按不重复的评审员 ID 计数，而不是按报告条数累计。

## 发布检查清单
type: tips
from: phases/16-multi-agent-and-swarms/07-society-of-mind-debate/docs/en.md, phases/16-multi-agent-and-swarms/08-role-specialization/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

- 辩论池中至少混用两种不同的基座模型。
- 完整记录每一轮交互日志；隐藏的中间轮次无法调试也无法审计。
- 始终保留至少一个确定性验证者，绝不上纯 LLM 流水线。
- 先运行主观批判者，再运行客观验证者。
- 编码员一旦动工即冻结计划；如需重规划应作为独立事件触发。
- 评审者绝不能批准由自己产出的代码变更。
