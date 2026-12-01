# Evidence: cheatsheets/agent-frameworks-compared.md

缩写: L17 = phases/11-llm-engineering/17-agent-framework-tradeoffs, A14 = phases/14-agent-engineering/14-autogen-actor-model, A15 = phases/14-agent-engineering/15-crewai-role-based-crews, A16 = phases/14-agent-engineering/16-openai-agents-sdk, A17 = phases/14-agent-engineering/17-claude-agent-sdk, A18 = phases/14-agent-engineering/18-agno-and-mastra-runtimes, PM = projects/typed-workflow-agent-with-mastra, PA = projects/support-agent-with-google-adk, d = docs/en.md, c = code/main.py.

## 编排框架横向对比 (comparison)
- 核心抽象 StateGraph、Crew、ConversableAgent 对话对、Agent: L17/d:26-29
- 心智模型 状态机、专家团队、群聊、开箱即用智能体: L17/d:35-38
- 状态管理 强类型状态与检查点、`context` 字符串、对话历史、`storage=` 会话存储: L17/d:44-47
- 分支决策 条件边、管理者或构建时、对话中由智能体、下一次工具调用: L17/d:53-56
- 路由开销 `llm.invoke`、层级管理者、`GroupChatManager`、轻量单路径: L17/d:67
- 最适用场景: L17/d:26-29 (third column)
- 最不适用场景: L17/d:26-29 (fourth column)

## 智能体 SDK 与运行时对比 (comparison)
- 核心原语: A16/d:25-29, A17/d:26, A14/d:39-41, A18/d:36
- 委派机制: `transfer_to_<agent_name>` A16/d:26, 子智能体独立上下文 A17/d:37, 收件箱 A14/d:45, 工作流 A18/d:36
- 状态存储: SQLite/Redis/自定义 Session A16/d:62, 级联 append/load/delete A17/d:45-48, 私有状态 A14/d:29, 复合存储 A18/d:38
- 链路追踪: 默认开启 A16/d:58, W3C 追踪上下文 A17/d:68, 每条消息一个 Span A14/d:59, Mastra Studio A18/d:41
- 适用场景: OpenAI 优先 A16/d:93, Claude 优先 A17/d:104, 故障隔离与并发 A14/d:47-48, TypeScript Next.js Vercel A18/d:55

## 框架选型指南 (concepts)
- LangGraph 强类型状态、审批、恢复、`Send` 扇出: L17/d:96, 100
- CrewAI Flow 步骤调用 `Crew.kickoff()`: A15/d:58, 168
- AutoGen 提案者-评审者对话: L17/d:98
- Agno 短生命周期智能体与 FastAPI: A18/d:54
- Mastra TypeScript/Next.js/Vercel 与 Zod 工具: A18/d:55
- 纯 Python 两次 LLM 调用与一个工具: L17/d:88

## 选型决策树：recommend(p) (flow)
1. 纯 Python 满足 `total_llm_calls` <= 2 且无其他标志: L17/c:43-50
2. langgraph 满足 `needs_resume`、`needs_human_interrupt`、`has_parallel_fanout`: L17/c:53-58
3. autogen 满足 `has_dialogue` 且无 `has_typed_state`: L17/c:61-66
4. crewai 满足 `has_roles` 且无 `has_typed_state`: L17/c:69-74
5. agno 满足 `needs_session_memory` 且无角色无对话: L17/c:77-82
6. langgraph 满足 `has_typed_state` 及兜底: L17/c:85-97

## Actor 运行时（AutoGen v0.4 形态） (architecture, 5 nodes, 6 edges)
- `__user__` 发送 start: A14/c:134-143
- 运行时队列为 Message 双端队列: A14/c:35, 44-48
- ChecklistAgent 发送三条评审: A14/c:108-114, 138-142
- ReviewerAgent 发送 review_result: A14/c:81-96
- dead_letters 存放失败消息: A14/c:36, 67-72
- crash_me 抛出异常: A14/c:97-98, 145-150

## 代码中的 SDK 常用操作 (task-table)
- `python main.py --ask`: L17/c:9
- `transfer_to_<agent_name>`: A16/d:26
- `OPENAI_AGENTS_DISABLE_TRACING=1`: A16/d:58
- `add_trace_processor(processor)`: A16/d:58
- `Runner.run(agent, input, session=session)`: A16/d:62
- `output_pydantic=MyModel`: A15/d:96
- `list_subkeys(session_id)`: A17/d:49

## Mastra 中的暂停与恢复 (annotated-code)
- createWorkflow ticket-triage 串联 classifyStep、planStep、executeStep、commit: PM/solution/optional-mastra/adapter.ts:116-124
- classify 输出只读或写入意图: PM/solution/main.ts:45-50
- plan 输出查询或更新动作: PM/solution/main.ts:58-70
- 未批准时挂起并返回 ticketId 与 planHash: PM/solution/optional-mastra/adapter.ts:89-95
- digest = planHash(plan): PM/solution/optional-mastra/adapter.ts:80-81
- 使用 file: URL 构造 persistentWorkflow: PM/solution/optional-mastra/cli.ts:28-31
- 恢复时传入 runId 调用 createRun: PM/solution/optional-mastra/cli.ts:33-35
- run.resume 执行 execute 步骤并传入 resumeData: PM/solution/optional-mastra/cli.ts:40-43
- resumeData 字段 approved、ticketId、planHash: PM/solution/optional-mastra/adapter.ts:74-78

## 运行实践项目 (command-table)
- `--stage 1 --path ... --strict`: PM/README.md:9, PA/README.md:9
- `--all --solution --optional --strict` 出现 SKIP 即失败: PM/README.md:29, 32, PA/README.md:31, 35
- cli.ts --ticket ... --out workflow-output 需审批时写检查点: PM/README.md:12, 15
- optional-mastra/cli.ts ... --db ./runs.db --out pending-output 报告 runId: PM/README.md:37, 40
- python3 main.py --ticket fixtures/ticket.json --out support-output 生成 index.html: PA/README.md:12, 15
- main.py --ticket YOUR_TICKET.json --adk --out support-adk-output: PA/README.md:40

## 实践项目构建与校验内容 (concepts)
- Mastra 构建强类型审批工作流、挂起恢复与 SQLite: PM/README.md:3
- Mastra 输出 workflow.json 与 approved=false 的 approval.json: PM/README.md:40
- Mastra 校验匹配时调用一次工具，哈希错误零次调用: PM/project.json:120
- ADK 构建脱敏回复或人工升级，真实 ADK 智能体: PA/README.md:3
- ADK 输出 HTML 评审页与 support.json: PA/project.json:18
- ADK 校验发票登录关联计费与权限故触发升级: PA/project.json:64

## 默认值与限制 (defaults)
- Runner max_hops 3: A16/c:69, 84
- Runtime max_messages 100 与 run_until_idle: A14/c:39, 53-55
- HierarchicalCrew max_steps 5: A15/c:96, 103
- 护栏模式默认 Parallel 降低延迟，触发时浪费 Token: A16/d:51
- executePlan maxCalls 3，范围 1 到 100: PM/solution/main.ts:96, 98-106
- executePlan maxAttempts 2，范围 1 到 10: PM/solution/main.ts:97, 98-106

## 故障排查 (troubleshooting)
- 移交漂移需加跳数计数器: A16/d:66
- 工具护栏仅作用于函数工具导致绕过: A16/d:67
- 脆弱交接需在任务 N 设置 `output_pydantic`: A15/d:133
- 管理者 LLM Token 税改用 Sequential: A15/d:132
- 背景故事导致提示词膨胀需控制在 200 词内: A15/d:131
- 子智能体过度派生需合并批处理: A17/d:76
- 会话膨胀需 `list_sessions` 与过期策略: A17/d:78
- 工单或摘要不匹配在工具前失败，需保留 ticketId 与 planHash: PM/README.md:40, 46

## 常见问题 (qa)
- 移交即工具，模型可见 `transfer_to_billing_agent`: A16/d:33-37
- `send(agent_b, msg)` 仅入队返回，运行时捕获故障: A14/d:45, 47
- 模型无法改写路由，抛出 ValueError: PA/solution/adk_adapter.py:53-54
