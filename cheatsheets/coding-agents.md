---
id: coding-agents
title: 编程智能体：全景图景与综合项目
code: CL
subtitle: 选择合适的脚手架、设定预算与门禁，运行课程综合智能体及三个实战编程智能体项目。
hue: 25
sources: phases/15-autonomous-systems/09-coding-agent-landscape, phases/19-capstone-projects/01-terminal-native-coding-agent, phases/19-capstone-projects/09-code-migration-agent, phases/19-capstone-projects/16-github-issue-to-pr-agent, phases/19-capstone-projects/29-end-to-end-coding-task-demo, projects/tiny-coding-agent, projects/rust-agent-shell, projects/pr-review-reporter
source_hash: 83728eaf37cd1ed3
---

## JSON 工具调用 vs CodeAct
type: comparison
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/15-autonomous-systems/09-coding-agent-landscape/code/main.py

| 对比维度 | JSON 工具调用 | CodeAct |
|---|---|---|
| 单步动作形态 | 单个结构化 JSON 载荷 | 一整段 Python 程序 |
| 可审计性 | 易审计，每轮仅一个动作 | 较难，影响半径大 |
| 组合表达力 | 受限 | 支持循环、工具串联与异常捕获 |
| 安全防线 | 每次调用均经过校验器 | 必须依赖强化的隔离沙箱 |
| 演示爆炸半径 | 每次动作仅改 1 个文件 | 一次性改动所有失败文件 |
| 主流应用领域 | 托管式商业服务 | 开放式研究与开发平台 |

## 三个综合编程智能体对比
type: comparison
span: 2
from: phases/19-capstone-projects/01-terminal-native-coding-agent/docs/en.md, phases/19-capstone-projects/16-github-issue-to-pr-agent/docs/en.md, phases/19-capstone-projects/09-code-migration-agent/docs/en.md

| 对比维度 | 终端智能体 (01) | Issue-to-PR (16) | 代码迁移 (09) |
|---|---|---|---|
| 触发方式 | `agent run <repo> "<task>"` | Issue 标签 `@agent fix this` | `migrate <repo> --target java17` |
| 沙箱隔离 | E2B 或 Daytona 配合 git worktree | 每个任务独立 Daytona 或 E2B | 每个分支独立 Daytona |
| 轮次上限 | 50 轮 | 30 轮智能体轮次 | 20 轮智能体轮次 |
| 费用上限 | 每任务 $5 | 每 PR $20，每仓库每天最多 5 个 PR | 每仓库 $8 |
| 其他上限 | 200k 上下文窗口 | 30 分钟墙钟时长 | 每仓库 30 分钟 |
| PR 前门禁 | 全部测试通过 | 沙箱内全量 CI 及覆盖率变化 | 测试通过且覆盖率降幅不超 2% |
| 失败处理 | `Stop` 钩子写出完整追踪包 | CI 变红则中止，不提交 PR | 输出失败类别及复现信息 |

## 适用场景选型
type: concepts
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/19-capstone-projects/01-terminal-native-coding-agent/docs/en.md, phases/19-capstone-projects/16-github-issue-to-pr-agent/docs/en.md, phases/19-capstone-projects/09-code-migration-agent/docs/en.md

- **选用 JSON 工具调用**: 当每一步动作都需要显式参数校验且要求轻松审计时。
- **选用 CodeAct**: 当单步动作需要跨多文件串联工具时；务必先加固沙箱。
- **选用终端智能体**: 当工作流是“CLI 输入 -> PR 输出”且需要实时计划跟踪时。
- **选用 Issue-to-PR**: 当交互入口仅为 GitHub 标签，无需交互循环与终端时。
- **选用代码迁移智能体**: 当多仓库迁移的唯一真值标准就是完整测试套件时。
- **优先使用确定性规则脚本**: 它们往往能低成本搞定 70% 至 80% 的机械式迁移修改。

## 关键数值参考
type: concepts
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/19-capstone-projects/01-terminal-native-coding-agent/docs/en.md

- **SWE-bench Verified**: 不到三年内从 4% 跃升至 80.9%，共 500 个人工筛选任务。
- **脚手架差异**: 同一 Claude Sonnet 4.5 在 SWE-agent v1 上得分 43.2%，在 Cline 上达 59.8%。
- **简单长尾占比**: Verified 500 题中有 161 题只需修改 1 到 2 行代码。
- **SWE-bench Pro**: 需修改 10 行以上，前沿系统得分处于 23% 至 59% 之间。
- **验证器闭环增益**: 在 SWE-bench 上可带来超过 10 个百分点的提升。
- **Live-SWE-agent**: 配合 Opus 4.5 在 SWE-bench Verified 上取得 79.2%。

## 终端智能体运行框架（01）
type: architecture
from: phases/19-capstone-projects/01-terminal-native-coding-agent/docs/en.md

```arch
node | cli | 1,1 | 用户 CLI | agent run | client
node | harness | 2,1 | 运行框架 | Bun + Ink TUI | process
node | loop | 3,1 | 规划-行动-观察 | TodoWrite 状态 | process
node | model | 4,1 | 模型 | 经由 OpenRouter | model
node | tools | 3,2 | 工具分发器 | MCP StreamableHTTP | process
node | box | 2,2 | 沙箱 | E2B/Daytona, worktree | process
node | hooks | 1,2 | 钩子 | 8 个生命周期事件 | queue
node | otel | 1,3 | OpenTelemetry | Langfuse: span/token/$ | store
node | pr | 2,3 | PR | 经由 GitHub App | client
edge | cli | harness |
edge | harness | loop |
edge | loop | model | 调用
edge | loop | tools | 工具调用
edge | tools | box | 运行
edge | box | hooks |
edge | hooks | otel |
edge | otel | pr |
```

## 运行课程示例
type: task-table
span: 2
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/19-capstone-projects/01-terminal-native-coding-agent/code, phases/19-capstone-projects/09-code-migration-agent/code/main.py, phases/19-capstone-projects/16-github-issue-to-pr-agent/code/main.py, phases/19-capstone-projects/29-end-to-end-coding-task-demo/docs/en.md

| 任务 | 代码 |
|---|---|
| 对比精简脚手架（L09） | `code/main.py` |
| 规划-行动-观察循环（01） | `python main.py` |
| TS 运行框架示例与离线评估 | `npm start` |
| 模拟 50 个仓库迁移（09） | `python main.py` |
| 跨 3 个仓库派发 20 个 Issue（16） | `python main.py` |
| 修复 fizz 夹具演示（29） | `python3 code/main.py` |
| 运行端到端演示测试 | `python3 -m pytest code/tests/ -v` |

## 三个实战编程智能体项目
type: comparison
span: 2
col: 1
from: projects/tiny-coding-agent, projects/rust-agent-shell, projects/pr-review-reporter

| 对比维度 | tiny-coding-agent | rust-agent-shell | pr-review-reporter |
|---|---|---|---|
| 构建内容 | 带精确补丁的有界修复循环 | Rust 标准输入输出动作循环 | 锚定源码行号的补丁评审报告 |
| 实现语言 | Python 3.10+ | Rust 加 Python 适配器 | Node 22.18+ TypeScript、Python |
| 输入 | 工作区加 `proposals.json` | 工作区加 `requests.jsonl` | 统一 diff、标准输入或 `--repo` |
| 输出 | `repair-trace.json` | 按请求 ID 输出的 JSONL 事件 | `review.json`、`review.html`、SARIF |
| 预算限制 | `--max-steps` 默认 6 | `--limit` 默认 50 | Diff 大小上限 1 MB |
| 安全机制 | 路径隔离与单条允许测试命令 | 无系统 Shell、16 KiB 读取上限 | HTML 转义与逐字引文校验门禁 |
| 终态结果 | `completed`、`failed`、`budget_exhausted` | `ok`、`error`、`rejected` | 已采纳或已拒绝的审查发现 |

## 实战项目命令
type: command-table
span: 2
col: 3
from: projects/tiny-coding-agent/README.md, projects/rust-agent-shell/README.md, projects/pr-review-reporter/README.md

| 命令 | 作用 |
|---|---|
| `project_test.py <project> --init learning-artifacts/<project>` | 创建学习者工作区 |
| `project_test.py <project> --stage 1 --path <workspace>` | 评分单个阶段 |
| `project_test.py <project> --all --solution --strict` | 严格校验参考实现 |
| `cli.py <workspace> <proposals> --copy-to <dir> --out <trace>` | 在一次性副本上执行修复 |
| `client.py <workspace> <requests> --limit 8 --out <file>` | 通过 Python 适配器驱动 Rust 外壳 |
| `node cli.ts --diff samples/change.diff --sarif review.sarif` | 写出 JSON、HTML 与 SARIF 报告 |
| `--repo /path --base REF --head REF` | 只读 Git Diff 审查模式 |
| `--candidates recorded-findings.json` | 校验另一位评审者输出的发现清单 |

## 代码中的预算默认值
type: defaults
col: 1
from: phases/19-capstone-projects/01-terminal-native-coding-agent/code/main.py, phases/19-capstone-projects/09-code-migration-agent/code/main.py, phases/19-capstone-projects/29-end-to-end-coding-task-demo/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_turns` | 50 | 综合项目 01 `Budget` 轮次上限 |
| `max_tokens` | 200_000 | 综合项目 01 上下文 Token 封顶 |
| `max_dollars` | 5.00 | 综合项目 01 单任务费用上限 |
| `TRUNCATE_BYTES` | 4096 | 项目 01 单次工具输出截断字节数 |
| `BUDGET_TURNS` | 20 | 迁移智能体轮次上限，`BUDGET_USD` 为 8.0 |
| `step_budget` | 12 | 第 29 课 `AgentRun` 步数上限 |

## 门禁链与沙箱（29）
type: annotated-code
col: 1
lang: python
from: phases/19-capstone-projects/29-end-to-end-coding-task-demo/code/main.py

```python
chain = GateChain(gates=(
    WhitelistGate(allowed=frozenset({"read_file", "write_file", "run_tests"})),  # 工具白名单
    RegexGate.from_strings(items=(r"\brm\s+-rf\b", r"\bsudo\b", r"^/etc/")),  # 拒绝的危险模式
    BudgetGate(max_tokens=budget),  # 观察内容 Token 预算
))
outcome = self.chain.evaluate(call, ctx)  # 命中首个拒绝规则即中止
sandbox = Sandbox(project_root=repo, timeout_seconds=10.0)  # 拒绝列表加路径牢笼
```

## 故障排查
type: troubleshooting
col: 3
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/19-capstone-projects/01-terminal-native-coding-agent/docs/en.md, phases/19-capstone-projects/01-terminal-native-coding-agent/code/main.py, phases/19-capstone-projects/09-code-migration-agent/docs/en.md, phases/19-capstone-projects/16-github-issue-to-pr-agent/docs/en.md, phases/19-capstone-projects/16-github-issue-to-pr-agent/code/main.py, projects/tiny-coding-agent/solution/main.py, projects/rust-agent-shell/solution/main.rs

| 症状 | 原因 | 修复 |
|---|---|---|
| 遇到 8MB ripgrep 输出直接崩溃 | 工具输出未经截断 | 将单次调用输出上限截断为 4k tokens |
| `rm -rf` 穿透到了沙箱内 | 缺少 `PreToolUse` 前置拦截 | 使用 `destructive_guard` 标记为 `blocked` |
| Verified 跑分很高但实战很弱 | 命中了 500 题中 161 道简单长尾题 | 从真实积压任务中抽取类似 Pro 的子集评测 |
| 报 `budget_exhausted` | 耗尽 30 分钟、$8 或 20 轮配额 | 保留当前已有 diff 归档提交人工接手 |
| 报 `coverage_regression` | 测试覆盖率下降超过 2% | 归入该失败类别，拒绝提交 PR |
| 报 `policy_denied` | `can("force_push")` 返回 False | 分支受保护且应用不在绕过列表中 |
| 报 `patch must match exactly once` | 旧文本缺失或不唯一 | 提供仅匹配一次的精确唯一旧字符串 |
| 报 `path escapes root` | 目标路径越出了规范化根目录 | 传入位于根目录内部的相对路径 |

## 常见问题
type: qa
span: 2
col: 3
from: phases/15-autonomous-systems/09-coding-agent-landscape/docs/en.md, phases/15-autonomous-systems/09-coding-agent-landscape/code/main.py, phases/19-capstone-projects/16-github-issue-to-pr-agent/code/main.py

- **哪款编程智能体最强？** 问题本身问错了；应当在你自己的真实任务分布上实测可靠性。
- **为什么示例代码里 CodeAct 所需轮次更少？** 因为一段脚本就能同时改写所有出错的文件。
- **为什么不能用 `assert` 当安全门禁？** 因为在 `python -O` 优化模式下所有断言语句都会被直接剥离。
