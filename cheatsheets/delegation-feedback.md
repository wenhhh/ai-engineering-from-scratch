---
id: delegation-feedback
title: 任务委派、隔离机制与反馈棘轮
code: DI
subtitle: 基于证据制定计划、按排他性所有权拆分任务，并将每次纠偏沉淀到最早负责的系统层。
hue: 280
sources: phases/14-agent-engineering/44-plan-from-evidence, phases/14-agent-engineering/45-delegate-with-isolation, phases/14-agent-engineering/46-turn-feedback-into-system, phases/14-agent-engineering/54-build-the-feedback-ratchet, projects/workflow-hooks
source_hash: f0b703417fb900be
---

## 规划、委派与集成
type: architecture
from: phases/14-agent-engineering/44-plan-from-evidence/docs/en.md, phases/14-agent-engineering/45-delegate-with-isolation/docs/en.md

```arch
node | plan | 1,1 | 已批准计划 | 按依赖划分波次 | store
node | api | 2,1 | API 工作单元 | 独占自有路径 | process
node | docs | 2,2 | 文档工作单元 | 独占自有路径 | process
node | h1 | 3,1 | 证明与交接 | API 单元 | store
node | h2 | 3,2 | 证明与交接 | 文档单元 | store
node | rev | 4,1 | 集成评审 | 只读检查 | model
node | gate | 4,2 | 全量验证门禁 | 跨单元联合检查 | process
edge | plan | api |
edge | plan | docs |
edge | api | h1 |
edge | docs | h2 |
edge | h1 | rev |
edge | h2 | rev |
edge | rev | gate |
```

## 棘轮闭环
type: flow
from: phases/14-agent-engineering/54-build-the-feedback-ratchet/docs/en.md

1. **观测（Observe）**：记录一条具体的行为或故障信号。
2. **关联（Connect）**：将该信号关联到具体结果、约束或隐含假设。
3. **定位（Locate）**：找出拥有该根因的最早系统层级。
4. **改动（Change）**：制定边界清晰、仅有一名负责人的改动。
5. **验证（Verify）**：证明同类问题复发的概率明显降低。
6. **复盘（Review）**：决定保留、修订或退役该控制措施。

## 每个工作项的五项承诺
type: concepts
from: phases/14-agent-engineering/44-plan-from-evidence/docs/en.md, phases/14-agent-engineering/44-plan-from-evidence/code/main.py

- **标识符（Identifier）**：用于声明依赖关系与交接的稳定引用标识。
- **变更内容（Change）**：最小粒度的行为或契约改动描述。
- **证据依据（Evidence）**：支撑该变更必要性的仓库实证事实。
- **前置依赖（Dependencies）**：本工作项启动前必须已成立的前提工作。
- **验证证明（Proof）**：用于闭环验收本工作项的具体检查命令。
- **执行波次（Wave）**：所有前置依赖均已完成的工作项可作为同波次并行推进。
- **契约先行（Contract first）**：具体实现与文档编写均需等待接口契约落定。

## 委派并行与保持串行的取舍
type: comparison
from: phases/14-agent-engineering/45-delegate-with-isolation/docs/en.md

| 对比维度 | 委派并行 | 保持串行 |
|---|---|---|
| 涉及文件 | 文件集合与契约互不相交 | 需修改同一批文件 |
| 关键决策 | 各自面对相互独立的未知数 | 共用同一个尚未解决的关键决策 |
| 运行环境 | 各自独立的 worktree 或沙箱 | 共享同一套可变环境 |
| 实验案例 | API 与文档单元路径互不重叠 | 文档单元占用了 `app/`，计划被阻塞 |

## 三层隔离机制
type: concepts
from: phases/14-agent-engineering/45-delegate-with-isolation/docs/en.md

- **文件系统隔离（Filesystem）**：独立的 Git worktree 或沙箱杜绝意外交叉修改。
- **所有权隔离（Ownership）**：通过显式归属契约禁止两名工作者编辑同一路径。
- **状态隔离（State）**：独立的日志与输出目录保留各自完整的执行证据。
- **机制局限**：即便处于两个干净隔离的 worktree 中，仍可能产出彼此冲突的设计方案。
- **集成者（Integrator）**：负责核验证明输出、按依赖顺序合入改动并执行全量门禁。

## 将反馈信号路由到对应系统层
type: concepts
from: phases/14-agent-engineering/46-turn-feedback-into-system/docs/en.md, phases/14-agent-engineering/54-build-the-feedback-ratchet/docs/en.md, phases/14-agent-engineering/54-build-the-feedback-ratchet/code/main.py

- **结果错误、回归退化、误报**：沉淀至评测集或自动化测试层。
- **上下文缺失、重复劳动、过时事实**：改进上下文数据源层。
- **越界操作或不安全动作**：强化作用域或权限策略层。
- **请求超时、重试风暴**：调整运行时控制层。
- **反复出错的环境初始化或命令**：固化为自动化脚本或工具层。
- **输出格式错误**：补充规范示例（Canonical example）加校验器。
- **产品路线分歧**：沉淀为人类决策记录或梳理后的待办事项。
- **优先级评分**：严重程度乘以发生频次；严重程度取值为 1 到 5。

## 课程核心函数
type: task-table
from: phases/14-agent-engineering/44-plan-from-evidence/code/main.py, phases/14-agent-engineering/45-delegate-with-isolation/code/main.py, phases/14-agent-engineering/46-turn-feedback-into-system/code/main.py, phases/14-agent-engineering/54-build-the-feedback-ratchet/code/main.py

| 任务 | 代码 |
|---|---|
| 校验计划回执完整性 | `validate(items)` |
| 计算计划并行波次 | `execution_waves(items)` |
| 输出就绪或阻塞状态的计划文档 | `plan_document(items)` |
| 检测父子路径重叠冲突 | `paths_overlap(left, right)` |
| 生成委派并行方案 | `delegation_plan(units)` |
| 将纠偏记录晋升为控制项 | `promote(correction)` |
| 按指纹对纠偏记录去重 | `ratchet(corrections)` |
| 将信号转化为排序待办项 | `backlog(signals)` |

## Workflow Hooks 命令行接口
type: command-table
span: 2
from: projects/workflow-hooks/README.md, projects/workflow-hooks/solution/cli.ts, projects/workflow-hooks/stages/03-policy/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py workflow-hooks --init learning-artifacts/workflow-hooks` | 初始化学习者工作区 |
| `python3 scripts/project_test.py workflow-hooks --stage <n> --path learning-artifacts/workflow-hooks` | 运行第 n 阶段单元测试 |
| `python3 scripts/project_test.py workflow-hooks --all --solution --strict` | 严格校验参考答案实现 |
| `node <dir>/cli.ts capture <store> <corrections.jsonl>` | 采集纠偏记录并持久化到规则库 |
| `node <dir>/cli.ts inspect <store>` | 列出全部规则及各自的 `approval_digest` |
| `node <dir>/cli.ts approve <store> <digest>` | 按当前精确摘要批准指定规则 |
| `node <dir>/cli.ts emit <store> <scope>` | 输出该作用域下已批准规则的 `additional_context` |
| `node <dir>/cli.ts retire <store> <digest>` | 将规则从输出中退役，但保留历史证据 |

## 代码中的规则生命周期
type: annotated-code
lang: typescript
from: projects/workflow-hooks/solution/main.ts, projects/workflow-hooks/solution/cli.ts

```typescript
const c = ingest(raw);                       // 作用域转小写，规则正文保留原始大小写
const rules = consolidate(corrections);      // 按作用域与规则文本归并聚合
rule.sessions.length                         // 统计独立会话数而非触发事件次数
transition(rule, "approve");                 // 需要满足 minimumSessions = 2
transition(rule, "retire");                  // 已退役规则不可重新批准
hook(rules, "orchard");                      // 筛选匹配该作用域或 global 的已批准规则
ruleDigest(rule);                            // 对作用域、文本与证据计算 sha256
await save("rules.json", rules);             // 先写临时文件再 fs.rename 原子替换
await load("rules.json");                    // 遇到 ENOENT 时返回空列表
```

## 默认值与限制
type: defaults
from: projects/workflow-hooks/solution/main.ts, phases/14-agent-engineering/46-turn-feedback-into-system/code/main.py, phases/14-agent-engineering/54-build-the-feedback-ratchet/code/main.py

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `minimumSessions` | 2 | 批准规则所需的最少独立会话数 |
| `c.rule.length` | 500 | 超过该长度的规则文本报错 `"too large"` |
| `c.source.length` | 2000 | 超过该长度的来源字段报错 `"too large"` |
| 存储 `version` | 1 | 其他版本号会报错 `"invalid store"` |
| 临时文件 `mode` | 0o600 | 仅文件所有者可读写 |
| `recurrence` 门槛 | 1 | 低于该频次的纠偏会被直接跳过 |
| 控制指纹长度 | 12 | 取 sha256 十六进制摘要前 12 位 |
| 信号 `severity` | range(1, 6) | 同时要求频次必须为正数 |

## 报错与处理方式
type: troubleshooting
span: 2
from: phases/14-agent-engineering/44-plan-from-evidence/code/main.py, phases/14-agent-engineering/45-delegate-with-isolation/code/main.py, phases/14-agent-engineering/45-delegate-with-isolation/docs/en.md, projects/workflow-hooks/solution/main.ts, projects/workflow-hooks/solution/cli.ts

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 报错 `has no repository evidence` | 工作项缺少实证依据 | 补充具体的仓库文件路径与行号 |
| 报错 `has no proof command` | 验证证明字段为空 | 明确写出用于闭环验收的具体检查命令 |
| 报错 `dependency cycle among` | 多个工作项形成循环依赖 | 排查背后隐藏的未决产品设计分歧 |
| `conflicts` 出现 `overlap at` | 文档单元占用了父级目录 `app/` | 为每个工作单元分配互不重叠的独占路径 |
| 报错 `insufficient independent sessions` | 虽有多条事件但同属一个会话 | 等待第二个独立会话积累后再批准 |
| 报错 `exact current rule digest required` | 新增证据后旧摘要已失效 | 先执行 inspect 获取新摘要再批准 |
| 报错 `credential-like content` | 规则或来源文本中包含密钥样式字符串 | 在写入规则库前先执行脱敏清洗 |
| 报错 `conflicting correction id` | 同一 ID 对应了不同的文本内容 | 切勿复用既有纠偏 ID 存储新内容 |

## 常见问答
type: qa
from: phases/14-agent-engineering/44-plan-from-evidence/docs/en.md, phases/14-agent-engineering/45-delegate-with-isolation/docs/en.md, phases/14-agent-engineering/46-turn-feedback-into-system/docs/en.md, projects/workflow-hooks/stages/02-consolidate/docs/en.md

- **什么样的证据才算真正有效？** 只有当证据的结论能够真实改变执行计划时才算有效。
- **集成者几乎重写了大半交付物怎么办？** 说明最初的任务拆解边界划错了。
- **为什么要统计独立会话数而不是事件触发次数？** 同一次会话里钩子重复触发多次并不构成独立证据。
- **每次纠偏都要晋升成永久规则吗？** 不用。只有重复发生或后果严重的问题才值得规则化。
- **谁拥有修改公开对外行为的决定权？** 人类决策者；智能体只负责边界明确的子任务。

## 实用建议
type: tips
from: phases/14-agent-engineering/46-turn-feedback-into-system/docs/en.md, phases/14-agent-engineering/54-build-the-feedback-ratchet/docs/en.md, projects/workflow-hooks/README.md

- 修复根因而非表面症状；“智能体误改了 README”只是表象症状。
- 一条聚焦明确的自动化测试，远胜过写一整段提示词叮嘱智能体“记得注意”。
- 为每项控制措施明确单一负责人、一条验证方法与一个退役条件。
- 仅凭实证证据退役控制规则，不要仅因觉得它“太旧”而随手删除。
- 在规则文本中务必保留 API_KEY 等标识符的原始大小写。
