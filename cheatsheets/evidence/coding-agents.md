# Evidence: cheatsheets/coding-agents.md

缩写: L09 = phases/15-autonomous-systems/09-coding-agent-landscape. C01 = phases/19-capstone-projects/01-terminal-native-coding-agent, C09 = .../09-code-migration-agent, C16 = .../16-github-issue-to-pr-agent, C29 = .../29-end-to-end-coding-task-demo. TCA = projects/tiny-coding-agent, RAS = projects/rust-agent-shell, PRR = projects/pr-review-reporter. d = docs/en.md, c = code/main.py.

## JSON 工具调用 vs CodeAct (comparison, 6 rows)
- 单步动作分别为单个 JSON 载荷与一整段程序: L09/d:39-40, 106
- 审计性：每轮一个动作易审计 vs 大爆炸半径: L09/d:39-40, L09/c:170-173
- 组合能力：受限 vs 遍历文件、串联工具与捕获异常: L09/d:35, 39-40
- 每次调用校验器 vs 加固沙箱: L09/d:39-40
- 演示爆炸半径：1 个文件 vs 同时改所有失败文件: L09/c:88-89, 114, 121-129
- 托管服务 vs 开放平台: L09/d:42

## 三个综合编程智能体对比 (comparison, 7 rows)
- 触发：agent run <repo> "<task>" C01/d:71. 标签 @agent fix this C16/d:13, 76. migrate ... --target java17 C09/d:91
- 沙箱：E2B/Daytona + git worktree C01/d:21. 每任务 Daytona/E2B C16/d:19, 61. 每分支 Daytona C09/d:35, 59
- 轮次上限：50 轮 C01/d:83. 30 轮 C16/d:82. 20 轮 C09/d:21, 78
- 费用上限：每任务 $5 C01/d:83. 每 PR $20、每仓每日最多 5 PR C16/d:23. 每仓 $8 C09/d:21
- 其他上限：200k 上下文 C01/d:83. 30 分钟墙钟 C16/d:82. 每仓 30 分钟 C09/d:21
- 门禁：测试通过再 git push C01/d:85, 97. 沙箱全量 CI + 覆盖率变化 C16/d:21, 84. 测试通过且覆盖率降不超 2% C09/d:21, 80
- 失败处理：Stop 写追踪包 C01/d:79. CI 变红中止无 PR C16/d:84. 失败类别与复现 C09/d:52

## 适用场景选型 (concepts, 6)
- JSON 工具调用：显式校验器且易审计: L09/d:39
- CodeAct：单步即整段程序，配加固沙箱: L09/d:40
- 终端智能体：CLI 进、PR 出、带计划状态: C01/d:3, 19
- Issue-to-PR：GitHub 标签入口，无交互循环与终端: C16/d:13
- 迁移智能体：以测试套件为真值标准: C09/d:13
- 确定性规则脚本解决 70-80% 机械迁移: C09/d:32, 72

## 关键数值参考 (concepts, 6)
- 不到三年从 4% 升至 80.9% L09/d:3. 500 个人工筛选任务 L09/d:22
- SWE-agent v1 43.2% vs Cline 59.8%: L09/d:3, 14
- 500 题中 161 题仅需 1-2 行: L09/d:3, 65
- SWE-bench Pro 10+ 行修改，得分 23-59%: L09/d:16, 22
- 验证器闭环带来 10+ 分提升: L09/d:60
- Live-SWE-agent 配 Opus 4.5 达 79.2%: C01/d:13, 144

## 终端智能体运行框架（01） (architecture, 9 nodes, 8 edges)
- 用户 CLI，agent run: C01/d:26, 71
- 运行框架 Bun + Ink TUI: C01/d:26, 55
- 规划-行动-观察循环，TodoWrite 计划状态: C01/d:19, 28
- 经由 OpenRouter 调用模型: C01/d:29-30
- 工具分发器 MCP StreamableHTTP: C01/d:32
- E2B / Daytona 沙箱与 worktree 隔离: C01/d:41
- 钩子覆盖 8 个生命周期事件: C01/d:44, 132
- OpenTelemetry -> Langfuse（span、token、$）: C01/d:47
- 经由 GitHub App 提交 PR: C01/d:50

## 运行课程示例 (task-table, 7)
- code/main.py 对比精简脚手架: L09/d:88, L09/d:75-78
- python main.py: C01/c:10
- npm start 示例与离线评估: C01/code/ts/README.md:28
- python main.py 50 个仓库模拟: C09/c:7, 9, 165
- python main.py 跨 3 个仓库派发 20 个 Issue: C16/c:8, 216, 222, 225
- python3 code/main.py: C29/d:115
- python3 -m pytest code/tests/ -v: C29/d:116

## 三个实战编程智能体项目 (comparison, 7 rows)
- 构建内容：TCA/project.json:6. RAS/project.json:7. PRR/README.md:3
- 实现语言：Python 3.10+ TCA/README.md:11. Rust 与 Python 适配器 RAS/README.md:5, 11. Node 22.18+ 与 Python 3 PRR/README.md:5
- 输入：proposals.json TCA/README.md:30. requests.jsonl RAS/README.md:30. diff/stdin/--repo PRR/README.md:44
- 输出：repair-trace.json TCA/README.md:30. 带 request_id 事件 RAS/solution/client.py:86. review.json/html/sarif PRR/README.md:21
- 预算：--max-steps 默认 6 TCA/solution/cli.py:13. --limit 默认 50 RAS/solution/client.py:94. 1 MB 上限 PRR/solution/cli.ts:41-42
- 安全：路径隔离与单允许测试命令 TCA/project.json:55, 83, TCA/solution/main.py:57. 无 OS Shell 与 16 KiB 读取 RAS/README.md:5, 37. HTML 转义与精确引文门禁 PRR/project.json:75, 88
- 终态：completed/failed/budget_exhausted TCA/project.json:98. ok/error/rejected RAS/solution/client.py:63. accepted/rejected PRR/solution/main.ts:76, 102-103

## 实战项目命令 (command-table, 8)
- project_test.py --init: TCA/README.md:14, RAS/README.md:14, PRR/README.md:12
- project_test.py --stage 1 --path: TCA/README.md:15, PRR/README.md:13
- project_test.py --all --solution --strict: TCA/README.md:40, PRR/README.md:31
- cli.py ... --copy-to ... --out: TCA/README.md:30
- client.py ... --limit 8 --out: RAS/README.md:30
- node cli.ts --diff samples/change.diff ... --sarif review.sarif: PRR/README.md:21, 33
- --repo /path --base REF --head REF: PRR/README.md:44
- --candidates recorded-findings.json: PRR/README.md:44

## 代码中的预算默认值 (defaults, 6)
- max_turns 50: C01/c:55
- max_tokens 200_000: C01/c:56
- max_dollars 5.00: C01/c:57
- TRUNCATE_BYTES 4096: C01/c:104
- BUDGET_TURNS 20: C09/c:70
- BUDGET_USD 8.0: C09/c:69
- step_budget 12: C29/c:692

## 门禁链与沙箱（29） (annotated-code, 6 lines)
- 含 WhitelistGate、RegexGate.from_strings、BudgetGate 的 GateChain: C29/c:810-826
- self.chain.evaluate 在首个拒绝处返回: C29/c:154-161, 723
- Sandbox(project_root=repo, timeout_seconds=10.0): C29/c:841
- 拒绝列表与路径牢笼: C29/c:191-193, 198-212

## 故障排查 (8)
- ripgrep 8MB 崩溃，每次调用限 4k tokens: C01/d:15, 75
- rm -rf、PreToolUse 守卫、destructive_guard 置 blocked: C01/d:79, C01/c:164-169
- 500 题中 161 题简单长尾，评测业务积压的 Pro 风格子集: L09/d:65-67
- 30 分钟/$8/20 轮后触发 budget_exhausted 归档当前 diff: C09/d:78
- 覆盖率下降超 2% 报 coverage_regression: C09/d:80, C09/c:100-102
- policy_denied、can force_push False、分支保护且不在绕过列表: C16/c:83-86, 179-181, C16/d:74
- patch must match exactly once: TCA/solution/main.py:27-28
- path escapes root: RAS/solution/main.rs:60-62

## 常见问题 (3)
- 问题本身错了，应按自身任务分布实测: L09/d:12
- CodeAct 将多次编辑压缩为单次动作: L09/c:114, 169
- python -O 会剥离 assert 语句: C16/c:173-174
