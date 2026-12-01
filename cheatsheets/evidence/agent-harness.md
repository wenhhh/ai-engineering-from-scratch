# Evidence: cheatsheets/agent-harness.md

缩写: P14 = phases/14-agent-engineering, P15 = phases/15-autonomous-systems, P19 = phases/19-capstone-projects
L20 = P19/20-agent-harness-loop-contract, L21 = P19/21-tool-registry-schema-validation, L23 = P19/23-function-call-dispatcher, L25 = P19/25-verification-gates-observation-budget, L26 = P19/26-sandbox-runner-denylist, L27 = P19/27-eval-harness-fixture-tasks, L28 = P19/28-observability-otel-traces, L29 = P19/29-end-to-end-coding-task-demo, PACK = P14/42-agent-workbench-capstone/outputs/agent-workbench-pack

## 运行框架架构 (8 nodes)
- 调用方 run 与 resume: L20/code/main.py:214, 222; L20/docs/en.md:70
- HarnessLoop 6 个状态: L20/code/main.py:20-26, 152; L20/docs/en.md:29
- HookRegistry 10 个主题: L20/code/main.py:29-40, 120-133; L20/docs/en.md:52
- 预算控制器 turns 与 tool_calls: L20/code/main.py:72-90
- 规划器规划步骤: L20/code/main.py:136-149
- GateChain 首个拒绝胜出: L25/docs/en.md:42, 61
- 分发器与沙箱（注册表、重试、隔离）: L23/docs/en.md:23, 32-34, 41; L26/docs/en.md:57; L25/docs/en.md:91
- 事件与 Span 写入 traces.jsonl: L20/docs/en.md:74; L28/docs/en.md:38, 58-59
- 边 loop -> gates 工具调用，gates -> tools ALLOW: L23/docs/en.md:23; L25/docs/en.md:35, 62
- 边 tools -> trace span: L26/docs/en.md:97; L28/docs/en.md:42
- 边 loop -> hooks 触发，loop -> policy 规划: L20/code/main.py:255-256
- 边 hooks -> budget (on_budget_exceeded): L20/code/main.py:203

## 循环单步流程
1. IDLE、session.start 与唯一入口: L20/code/main.py:214-220; L20/docs/en.md:46
2. PLANNING plan.draft 与 plan.commit: L20/code/main.py:253-261
3. _check_budget 暂停回到 IDLE: L20/code/main.py:198-212, 270-272
4. before_step 与无工具步骤进入 REFLECTING: L20/code/main.py:283, 304-308
5. tool.call 与 PullRequest: L20/code/main.py:294-303
6. resume(payload): L20/code/main.py:237-250
7. REFLECTING 下一步或以 goal_met 进入 DONE: L20/code/main.py:273-279

## 核心循环：HarnessLoop._step (14 lines)
- 精简自 L20/code/main.py:267-303（保留第 267、270-272、273-277、282、285、287、294、296、299-300 行；第 275 行 turns += 1 已在注释说明）

## 驱动循环操作 (6 rows)
- loop.run: L20/code/main.py:324
- loop.hooks.on: L20/code/main.py:124, 322
- raise HookAbort: L20/code/main.py:57-58, 288
- resume 返回结果: L20/code/main.py:246, 326
- 预算暂停后调用 resume(): L20/code/main.py:223-236
- Budget(max_turns, max_tool_calls): L20/code/main.py:72-74

## 工具、门禁与追踪 (7 rows)
- registry.register: L21/code/main.py:70-79, 249
- override=True: L21/code/main.py:78, 83
- disp.dispatch: L23/code/main.py:151, 327
- idempotency_key: L23/code/main.py:157, 333-336
- chain.evaluate: L25/code/main.py:294, 355
- sandbox.run: L26/code/main.py:262, 462
- builder.span gen_ai.tool.execution: L28/code/main.py:337-343, 422-423

## 先过门禁链再进沙箱 (13 lines)
- 门禁链与参数: L25/code/main.py:414-428（精简了允许集合与正则元组）
- chain.evaluate、refused += 1、deny_reason: L25/code/main.py:274-278, 355-360
- ledger.record 与 BudgetGate 读取账本: L25/code/main.py:221-222, 372
- SandboxConfig(project_root)、Sandbox(config).run、rm 被拒绝: L26/code/main.py:29, 128-133, 162-163, 279, 435-440, 462

## 工作台脚本命令 (6 rows)
- bin/install.sh: PACK/bin/install.sh:24-29
- --force: PACK/bin/install.sh:19-21; P14/42-agent-workbench-capstone/docs/en.md:78
- init_agent.py 探测: PACK/scripts/init_agent.py:24-54
- run_with_feedback.py 与 feedback_record.jsonl: PACK/scripts/run_with_feedback.py:13, 52-53
- verify_agent.py 阻断退出 1: PACK/scripts/verify_agent.py:71, 83-85
- generate_handoff.py 生成 handoff.json 与 handoff.md: PACK/scripts/generate_handoff.py:68-71, 107

## 工作台的七个核心面
- 指令约束（启动规则、禁止操作、完成定义）: P14/31-agent-workbench-why-models-fail/docs/en.md:31
- 状态记录（当前任务、改动文件、阻塞项、下一步）: P14/31-agent-workbench-why-models-fail/docs/en.md:32
- 范围契约（允许文件、禁止文件、验收标准）: P14/31-agent-workbench-why-models-fail/docs/en.md:33
- 实时反馈（真实命令输出捕获回循环）: P14/31-agent-workbench-why-models-fail/docs/en.md:34
- 验证检查（测试、检查、冒烟运行、范围校验）: P14/31-agent-workbench-why-models-fail/docs/en.md:35
- 独立审阅（不同角色第二遍审查）: P14/31-agent-workbench-why-models-fail/docs/en.md:36
- 交接清单（改了什么、原因、剩余项）: P14/31-agent-workbench-why-models-fail/docs/en.md:37

## 默认值 (8 rows)
- max_turns 8: L20/code/main.py:73
- max_tool_calls 16: L20/code/main.py:74
- max_wall_seconds 30.0: L20/code/main.py:75
- timeout_ms 30_000 与单次覆盖优先: L21/code/main.py:58; L23/code/main.py:203
- max_attempts 3 仅限超时与瞬时错误: L23/code/main.py:136, 220-239
- concurrency 8: L23/code/main.py:137, 145
- DEFAULT_MAX_OUTPUT_BYTES 64 * 1024: L26/code/main.py:86
- observation_budget 4000: L29/code/main.py:691

## 故障排查 (6 rows)
- illegal transition: L20/code/main.py:185-195
- requires a payload: L20/code/main.py:237-239
- budget_exceeded:turns 与 resume: L20/code/main.py:204, 223-227
- kind="schema" 不重试: L23/docs/en.md:59
- 写操作执行两次需 idempotency_key: L23/docs/en.md:65-67
- feedback.null_exit: PACK/scripts/verify_agent.py:41-42

## 术语表 (5)
- ReAct: P14/01-the-agent-loop/docs/en.md:27, 121
- OTel gen_ai.*: L28/docs/en.md:28, 44
- JSON-RPC 错误码: L23/code/main.py:23-25
- pass@k: L27/docs/en.md:50
- HITL: P15/10-claude-code-permission-modes/code/main.py:22, 101-102; P14/01-the-agent-loop/outputs/skill-agent-loop.md:31

## 常见问题 (4)
- 预算让出设计: L20/docs/en.md:94
- 非幂等超时不重试: L23/docs/en.md:47
- 低开销门禁优先: L25/docs/en.md:85
- 门禁不用 LLM 裁判: P14/38-verification-gates/docs/en.md:57

## 实用提示 (6)
- 仅在一个函数中改变状态: L20/docs/en.md:104
- 在规划器中派生幂等键: L23/docs/en.md:69
- 工具错误作为观察字符串返回: P14/01-the-agent-loop/docs/en.md:59
- 钩子修改或中止，事件只做记录: L20/docs/en.md:88
- AGENTS.md 控制在 50 行以内: P14/33-instructions-as-executable-constraints/docs/en.md:59-66
- 列出 forbidden_files: P14/36-scope-contracts/docs/en.md:49
