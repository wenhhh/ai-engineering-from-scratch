---
id: agent-frameworks-compared
title: 智能体框架横向对比
code: AC
subtitle: 按问题形态、状态管理与路由成本，在 LangGraph、CrewAI、AutoGen、Agno、Mastra、Agent SDK 与纯 Python 间做选型。
hue: 280
sources: phases/11-llm-engineering/17-agent-framework-tradeoffs, phases/14-agent-engineering/14-autogen-actor-model, phases/14-agent-engineering/15-crewai-role-based-crews, phases/14-agent-engineering/16-openai-agents-sdk, phases/14-agent-engineering/17-claude-agent-sdk, phases/14-agent-engineering/18-agno-and-mastra-runtimes, projects/typed-workflow-agent-with-mastra, projects/support-agent-with-google-adk
source_hash: e7088d4e33659396
---

## 编排框架横向对比
type: comparison
span: 2
from: phases/11-llm-engineering/17-agent-framework-tradeoffs/docs/en.md

| 对比维度 | LangGraph | CrewAI | AutoGen | Agno |
|---|---|---|---|---|
| 核心抽象 | `StateGraph` | `Crew` | `ConversableAgent` 对话对 | `Agent` |
| 心智模型 | 状态机 | 专家团队 | 群聊对话 | 开箱即用的智能体 |
| 状态管理 | 强类型状态与检查点器 | 通过 `context` 传递字符串 | 对话历史 | 通过 `storage=` 接入会话存储 |
| 分支决策者 | 由你通过条件边控制 | 管理者或在构建时确定 | 智能体在对话中自行决定 | 下一次工具调用 |
| 路由 Token 开销 | 仅在显式调用 `llm.invoke` 处产生 | 层级管理者额外消耗 Token | `GroupChatManager` 消耗 Token | 轻量单智能体路径 |
| 最适用场景 | 强类型状态、人工中断审批 | 角色驱动的短流程规划 | 提案者-评审者多轮对话 | 带会话与记忆的单智能体 |
| 最不适用场景 | 未知动态拓扑 | 复杂条件分支 | 已知 DAG 与持久化状态 | 深层分支图工作流 |

## 智能体 SDK 与运行时对比
type: comparison
span: 2
from: phases/14-agent-engineering/14-autogen-actor-model/docs/en.md, phases/14-agent-engineering/16-openai-agents-sdk/docs/en.md, phases/14-agent-engineering/17-claude-agent-sdk/docs/en.md, phases/14-agent-engineering/18-agno-and-mastra-runtimes/docs/en.md

| 对比维度 | OpenAI Agents SDK | Claude Agent SDK | AutoGen v0.4 | Mastra |
|---|---|---|---|---|
| 核心原语 | Agent、Handoff、Guardrail、Session、Tracing | 工具、MCP、钩子、子智能体、会话存储 | Core、AgentChat、Extensions | Agents、Tools、Workflows |
| 委派机制 | 名为 `transfer_to_<agent_name>` 的工具 | 拥有独立上下文的子智能体 | 发送至 Actor 收件箱的消息 | 工作流步骤 |
| 状态存储 | SQLite、Redis 或自定义的 `Session` | 支持级联的 `append`、`load`、`delete` | 私有 Actor 状态 | 复合存储 |
| 链路追踪 | 默认开启 | 向 CLI 透传 W3C 追踪上下文 | 每条消息对应一个 Span | Mastra Studio |
| 适用场景 | OpenAI 优先的产品 | Claude 优先的产品 | Actor 并发与故障隔离 | TypeScript、Next.js 或 Vercel |

## 框架选型指南
type: concepts
from: phases/11-llm-engineering/17-agent-framework-tradeoffs/docs/en.md, phases/14-agent-engineering/15-crewai-role-based-crews/docs/en.md, phases/14-agent-engineering/18-agno-and-mastra-runtimes/docs/en.md

- **LangGraph**: 需要强类型状态、审批、断点恢复与 `Send` 扇出时选用。
- **CrewAI**: 需要在 Flow 的某个步骤中调用 `Crew.kickoff()` 时选用。
- **AutoGen**: 适合提案者-评审者式的对话协作。
- **Agno**: 适合大量短生命周期 Python 智能体及 FastAPI 集成。
- **Mastra**: 适合 TypeScript、Next.js 或 Vercel，搭配 Zod 强类型工具。
- **纯 Python**: 仅有两次 LLM 调用加一个工具时直接手写。

## 选型决策树：recommend(p)
type: flow
from: phases/11-llm-engineering/17-agent-framework-tradeoffs/code/main.py

1. **纯 Python**: `total_llm_calls` <= 2，且无需角色、对话、恢复、扇出或人工中断。
2. **LangGraph**: 满足 `needs_resume`、`needs_human_interrupt` 或 `has_parallel_fanout`。
3. **AutoGen**: 满足 `has_dialogue` 且无 `has_typed_state`。
4. **CrewAI**: 满足 `has_roles` 且无 `has_typed_state`。
5. **Agno**: 满足 `needs_session_memory`，且无角色分工与对话需求。
6. **LangGraph**: 满足 `has_typed_state`，同时作为最终兜底选项。

## Actor 运行时（AutoGen v0.4 形态）
type: architecture
from: phases/14-agent-engineering/14-autogen-actor-model/code/main.py, phases/14-agent-engineering/14-autogen-actor-model/docs/en.md

```arch
node | user | 1,1 | __user__ | 发送 start | client
node | queue | 2,1 | 运行时队列 | Message 双端队列 | queue
node | check | 3,1 | ChecklistAgent | 发送 3 条评审 | process
node | dlq | 1,2 | dead_letters | 失败消息 | store
node | rev | 3,2 | ReviewerAgent | 发送 review_result | process
edge | user | queue | 发送
edge | queue | check | start
edge | check | queue | review
edge | queue | rev | review
edge | rev | queue | review_result
edge | rev | dlq | crash_me 抛异常
```

## 代码中的 SDK 常用操作
type: task-table
from: phases/11-llm-engineering/17-agent-framework-tradeoffs/code/main.py, phases/14-agent-engineering/15-crewai-role-based-crews/docs/en.md, phases/14-agent-engineering/16-openai-agents-sdk/docs/en.md, phases/14-agent-engineering/17-claude-agent-sdk/docs/en.md

| 任务 | 代码 |
|---|---|
| 启动框架推荐交互 | `python main.py --ask` |
| 移交给另一智能体 | `transfer_to_<agent_name>` |
| 关闭链路追踪 | `OPENAI_AGENTS_DISABLE_TRACING=1` |
| 扇出 Span 至自定义后端 | `add_trace_processor(processor)` |
| 携带历史会话运行 | `Runner.run(agent, input, session=session)` |
| 强制任务输出强类型 | `output_pydantic=MyModel` |
| 列出子智能体会话 | `list_subkeys(session_id)` |

## Mastra 中的暂停与恢复
type: annotated-code
lang: typescript
from: projects/typed-workflow-agent-with-mastra/solution/optional-mastra/adapter.ts, projects/typed-workflow-agent-with-mastra/solution/optional-mastra/cli.ts

```typescript
const workflow = createWorkflow({ id: "ticket-triage", inputSchema: ticketSchema, outputSchema: resultSchema })
  .then(classifyStep)                    // 识别只读或写入意图
  .then(planStep)                        // 生成查询或更新动作
  .then(executeStep)                     // 在更新前挂起等待审批
  .commit();
if (!resumeData?.approved)
  return suspend({ ticketId: plan.ticket.id, planHash: digest });  // digest = planHash(plan)
const { workflow, storage } = await persistentWorkflow(tool, "file:" + resolve(args["--db"]));
const run = await workflow.createRun({ runId: args["--resume"] });  // 新进程读取同一数据库文件
result = await run.resume({ step: "execute", resumeData });  // 传入 approved、ticketId、planHash
```

## 运行实践项目
type: command-table
span: 2
from: projects/typed-workflow-agent-with-mastra/README.md, projects/support-agent-with-google-adk/README.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --stage 1 --path <dir> --strict` | 严格评分单个阶段 |
| `python3 scripts/project_test.py <project> --all --solution --optional --strict` | 运行真实 SDK 测试；出现 SKIP 即判失败 |
| `node --experimental-strip-types cli.ts --ticket fixtures/ticket.json --out workflow-output` | 手写工作流；需审批时写出检查点 |
| `node --experimental-strip-types optional-mastra/cli.ts --ticket fixtures/ticket.json --db ./runs.db --out pending-output` | 持久化 Mastra 运行并返回 runId |
| `python3 main.py --ticket fixtures/ticket.json --out support-output` | 在 index.html 生成离线客服评审页 |
| `main.py --ticket YOUR_TICKET.json --adk --out support-adk-output` | 通过真实 ADK 智能体处理同一工单 |

## 实践项目构建与校验内容
type: concepts
from: projects/typed-workflow-agent-with-mastra/README.md, projects/typed-workflow-agent-with-mastra/project.json, projects/typed-workflow-agent-with-mastra/solution/main.ts, projects/support-agent-with-google-adk/README.md, projects/support-agent-with-google-adk/project.json, projects/support-agent-with-google-adk/solution/intake.py

- **Mastra 构建**: 强类型审批工作流，更新前挂起并从 SQLite 恢复执行。
- **Mastra 输出**: `workflow.json` 以及 `approved=false` 的 `approval.json`。
- **Mastra 校验**: 审批摘要匹配触发一次工具调用，哈希错误则零次调用。
- **ADK 构建**: 脱敏客服回复或人工升级流程，并在真实 ADK 智能体中复现同等规则。
- **ADK 输出**: HTML 评审页面与 `support.json`。
- **ADK 校验**: 发票登录同时关联计费与访问权限，因此触发升级处理。

## 默认值与限制
type: defaults
from: phases/14-agent-engineering/14-autogen-actor-model/code/main.py, phases/14-agent-engineering/15-crewai-role-based-crews/code/main.py, phases/14-agent-engineering/16-openai-agents-sdk/code/main.py, phases/14-agent-engineering/16-openai-agents-sdk/docs/en.md, projects/typed-workflow-agent-with-mastra/solution/main.ts

| 设置 | 默认值 | 说明 |
|---|---|---|
| Runner `max_hops` | 3 | 防止移交漂移的跳数上限 |
| Runtime `max_messages` | 100 | 每次 `run_until_idle` 的消息上限 |
| HierarchicalCrew `max_steps` | 5 | 管理者在停止前的最大轮次 |
| 护栏运行模式 | Parallel | 降低尾部延迟，触发拦截时会浪费 Token |
| `executePlan` `maxCalls` | 3 | 允许范围 1 至 100 |
| `executePlan` `maxAttempts` | 2 | 允许范围 1 至 10 |

## 故障排查
type: troubleshooting
from: phases/14-agent-engineering/15-crewai-role-based-crews/docs/en.md, phases/14-agent-engineering/16-openai-agents-sdk/docs/en.md, phases/14-agent-engineering/17-claude-agent-sdk/docs/en.md, phases/14-agent-engineering/18-agno-and-mastra-runtimes/docs/en.md, projects/typed-workflow-agent-with-mastra/README.md

| 症状 | 原因 | 修复 |
|---|---|---|
| A 移交给 B，B 又移交回 A | 移交漂移循环 | 增加跳数计数器 |
| 内置工具绕过了检查 | 工具护栏仅对函数工具生效 | 为内置工具单独添加策略 |
| 第 N+1 步在自由文本上即兴发挥 | 脆弱的文本交接 | 在任务 N 上设置 `output_pydantic` |
| Crew 消耗过多 Token | 管理者 LLM 产生路由 Token 税 | 切换为 Sequential 顺序流程 |
| 首次调用工具前上下文就耗尽 | 背景故事过长 | 将背景故事控制在 200 词以内 |
| 调度开销远超微任务本身 | 过度派生子智能体 | 将零碎任务合并批处理 |
| 会话存储无限膨胀 | 会话膨胀 | 配合 `list_sessions` 与过期策略清理 |
| 工具执行前恢复失败 | 审批中的工单或摘要不匹配 | 保持 ticketId 与 planHash 不变 |

## 常见问题
type: qa
from: phases/14-agent-engineering/14-autogen-actor-model/docs/en.md, phases/14-agent-engineering/16-openai-agents-sdk/docs/en.md, phases/14-agent-engineering/18-agno-and-mastra-runtimes/docs/en.md, phases/11-llm-engineering/17-agent-framework-tradeoffs/docs/en.md, projects/support-agent-with-google-adk/solution/adk_adapter.py

- **为什么移交会设计成一个工具？** 模型调用 `transfer_to_billing_agent`，运行时据此切换执行智能体。
- **为什么 Actor 能隔离故障？** `send(agent_b, msg)` 仅做入队操作，处理器异常由运行时捕获。
- **模型能否篡改 ADK 路由？** 不能，强行改写会抛出 `ValueError`。
