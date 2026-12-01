---
id: agent-harness
title: 智能体运行框架工程
code: AH
subtitle: 模型之外的运行时代码：循环契约、钩子、预算、工具、门禁、沙箱、追踪与工作台文件。
hue: 248
sources: phases/14-agent-engineering/01-the-agent-loop, phases/14-agent-engineering/31-agent-workbench-why-models-fail, phases/14-agent-engineering/32-minimal-agent-workbench, phases/14-agent-engineering/33-instructions-as-executable-constraints, phases/14-agent-engineering/36-scope-contracts, phases/14-agent-engineering/37-runtime-feedback-loops, phases/14-agent-engineering/38-verification-gates, phases/14-agent-engineering/40-multi-session-handoff, phases/14-agent-engineering/42-agent-workbench-capstone, phases/15-autonomous-systems/10-claude-code-permission-modes, phases/19-capstone-projects/20-agent-harness-loop-contract, phases/19-capstone-projects/21-tool-registry-schema-validation, phases/19-capstone-projects/23-function-call-dispatcher, phases/19-capstone-projects/25-verification-gates-observation-budget, phases/19-capstone-projects/26-sandbox-runner-denylist, phases/19-capstone-projects/27-eval-harness-fixture-tasks, phases/19-capstone-projects/28-observability-otel-traces, phases/19-capstone-projects/29-end-to-end-coding-task-demo, manuals/langchain-101
source_hash: 47bbeb6e730c72a6
---

## 运行框架架构
type: architecture
from: phases/19-capstone-projects/20-agent-harness-loop-contract/docs/en.md, phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py, phases/19-capstone-projects/23-function-call-dispatcher/docs/en.md, phases/19-capstone-projects/25-verification-gates-observation-budget/docs/en.md, phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md, phases/19-capstone-projects/28-observability-otel-traces/docs/en.md

```arch
node | caller | 1,1 | 调用方 | run、resume | client
node | loop | 2,1 | HarnessLoop | 6 个状态 | process
node | hooks | 3,1 | HookRegistry | 10 个主题 | queue
node | budget | 4,1 | 预算控制器 | 轮次、tool_calls | store
node | policy | 1,2 | 规划器 | 规划步骤 | model
node | gates | 2,2 | GateChain | 首个拒绝胜出 | process
node | tools | 3,2 | 分发器与沙箱 | 注册表、重试、隔离 | process
node | trace | 4,2 | 事件与 Span | traces.jsonl | store
edge | caller | loop | run
edge | loop | hooks | 触发
edge | hooks | budget |
edge | loop | policy | 规划
edge | loop | gates | 工具调用
edge | gates | tools | ALLOW
edge | tools | trace | span
```

## 循环单步流程
type: flow
from: phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py, phases/19-capstone-projects/20-agent-harness-loop-contract/docs/en.md

1. **IDLE**: `run(goal)` 发出 `session.start`，这是唯一合法入口。
2. **PLANNING**: 规划器起草步骤，循环发出 `plan.draft` 与 `plan.commit`。
3. **预算检查**: 每步调用 `_check_budget()`，超限则暂停回到 IDLE。
4. **EXECUTING**: 循环触发 `before_step`；无需工具的步骤直接进入 REFLECTING。
5. **工具步骤**: 循环发出 `tool.call` 并向调用方返回 `PullRequest`。
6. **AWAITING_TOOL**: 调用方执行工具后调用 `resume(payload)`。
7. **REFLECTING**: 执行下一步，或在最后一步后以 `goal_met` 进入 DONE。

## 核心循环：HarnessLoop._step
type: annotated-code
lang: python
from: phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py

```python
def _step(self) -> PullRequest | SessionResult:
    budget_hit = self._check_budget()        # 每步均检查预算
    if budget_hit is not None:
        return budget_hit                    # 暂停并返回 IDLE
    if self.state == State.REFLECTING:
        self._cursor += 1                    # 同时递增 turns += 1
        if self._cursor >= len(self._plan):
            return self._complete("goal_met")
    step = self._plan[self._cursor]
    if step.requires_tool:
        self.hooks.fire("before_tool_call", {"step": step})
        self.budget.tool_calls += 1          # 在让出控制权前先计数
        self._transition(State.AWAITING_TOOL)
        return PullRequest(reason="tool_call", ...)  # 控制权让出点
```

## 驱动循环操作
type: task-table
from: phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py

| 任务 | 代码 |
|---|---|
| 启动会话 | `out = loop.run("<goal>")` |
| 订阅钩子主题 | `loop.hooks.on("<topic>", <fn>)` |
| 阻断工具调用 | `raise HookAbort("<reason>")` |
| 返回工具结果 | `loop.resume({"result": <value>})` |
| 预算暂停后恢复 | `loop.resume()` |
| 设置预算上限 | `Budget(max_turns=<n>, max_tool_calls=<n>)` |

## 工具、门禁与追踪
type: task-table
from: phases/19-capstone-projects/21-tool-registry-schema-validation/code/main.py, phases/19-capstone-projects/23-function-call-dispatcher/code/main.py, phases/19-capstone-projects/25-verification-gates-observation-budget/code/main.py, phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, phases/19-capstone-projects/28-observability-otel-traces/code/main.py

| 任务 | 代码 |
|---|---|
| 注册工具 | `registry.register(<name>, <schema>, <fn>)` |
| 覆盖注册工具 | `registry.register(..., override=True)` |
| 分发工具调用 | `await disp.dispatch("<name>", <args>)` |
| 折叠重复调用 | `disp.dispatch(..., idempotency_key="<key>")` |
| 对调用执行门禁评估 | `chain.evaluate(<call>, <ctx>)` |
| 在沙箱中运行 | `sandbox.run([<exe>, "<arg>"])` |
| 为工具调用记录 Span | `builder.span("gen_ai.tool.execution")` |

## 先过门禁链再进沙箱
type: annotated-code
lang: python
from: phases/19-capstone-projects/25-verification-gates-observation-budget/code/main.py, phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py

```python
chain = GateChain(gates=(
    WhitelistGate(allowed=frozenset({"read_file"})),  # 允许集合
    RegexGate.from_strings(patterns=(r"\bsudo\b",)),  # 参数正则模式
    RecencyGate(window=3),                  # 拦截过期观测
    BudgetGate(max_tokens=200),             # 账本 Token 总量上限
))
outcome = chain.evaluate(call, ctx)         # 遇首个拒绝即停止
if not outcome.allow:
    refused += 1                            # 查看 outcome.deny_reason
ledger.record(obs)                          # BudgetGate 读取该账本
config = SandboxConfig(project_root=root)
result = Sandbox(config=config).run(["rm", "-rf", "."])
result.denied                               # True：rm 在拒绝列表中
```

## 工作台脚本命令
type: command-table
from: phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/bin/install.sh, phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/scripts/init_agent.py, phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/scripts/run_with_feedback.py, phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/scripts/verify_agent.py, phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/scripts/generate_handoff.py, phases/14-agent-engineering/42-agent-workbench-capstone/docs/en.md

| 命令 | 作用 |
|---|---|
| `bin/install.sh` | 将工作台套件复制到仓库中。 |
| `bin/install.sh --force` | 强制覆盖既有的 `AGENTS.md`。 |
| `python3 scripts/init_agent.py` | 探测运行时、依赖、环境变量与状态时效。 |
| `python3 scripts/run_with_feedback.py <cmd>` | 将单条命令结果写入 `feedback_record.jsonl`。 |
| `python3 scripts/verify_agent.py <task_id>` | 输出门禁裁决；阻断时以退出码 1 结束。 |
| `python3 scripts/generate_handoff.py <task_id>` | 生成 `handoff.json` 与 `handoff.md`。 |

## 工作台的七个核心面
type: concepts
from: phases/14-agent-engineering/31-agent-workbench-why-models-fail/docs/en.md

- **指令约束**: 启动规则、禁止操作与完成定义（DoD）。
- **状态记录**: 当前任务、已修改文件、阻塞项与下一步动作。
- **范围契约**: 允许修改的文件、禁止修改的文件与验收标准。
- **实时反馈**: 将真实命令输出捕获回传至循环中。
- **验证检查**: 单元测试、代码检查、冒烟运行与范围校验。
- **独立审阅**: 使用不同角色执行第二遍审查。
- **交接清单**: 改动了什么、为什么改以及还剩什么工作。

## 默认值
type: defaults
from: phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py, phases/19-capstone-projects/21-tool-registry-schema-validation/code/main.py, phases/19-capstone-projects/23-function-call-dispatcher/code/main.py, phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, phases/19-capstone-projects/29-end-to-end-coding-task-demo/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_turns` | 8 | 预算：暂停前的最大轮次数 |
| `max_tool_calls` | 16 | 预算：单会话最大工具调用次数 |
| `max_wall_seconds` | 30.0 | 预算：墙钟超时秒数 |
| `timeout_ms` | 30_000 | 单工具超时；单次调用覆盖值优先 |
| `max_attempts` | 3 | 分发器：仅对超时与瞬时错误重试 |
| `concurrency` | 8 | 分发器扇出并发信号量 |
| `DEFAULT_MAX_OUTPUT_BYTES` | 64 * 1024 | 沙箱单流输出字节上限 |
| `observation_budget` | 4000 | Token 上限；第 29 课端到端运行 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/20-agent-harness-loop-contract/code/main.py, phases/19-capstone-projects/21-tool-registry-schema-validation/code/main.py, phases/19-capstone-projects/23-function-call-dispatcher/docs/en.md, phases/19-capstone-projects/26-sandbox-runner-denylist/code/main.py, phases/14-agent-engineering/42-agent-workbench-capstone/outputs/agent-workbench-pack/scripts/verify_agent.py

| 症状 | 原因 | 修复 |
|---|---|---|
| `illegal transition` | 边不在合法状态转移表中 | 仅在 `_transition` 中变更状态 |
| `requires a payload` | 在工具让出点调用了无参 `resume()` | 传入工具结果或错误信息 |
| `budget_exceeded:turns` | 达到预设预算上限 | 检查进度后再调用 `resume()` |
| `kind="schema"` 从不重试 | 模式校验错误属于确定性错误 | 修正传入参数 |
| 同一次写操作执行了两次 | 重试与在途调用发生竞态 | 传入 `idempotency_key` |
| `feedback.null_exit` 阻断 | 未捕获到退出码 | 重新运行，不得推进后续步骤 |

## 术语表
type: glossary
from: phases/14-agent-engineering/01-the-agent-loop/docs/en.md, phases/14-agent-engineering/01-the-agent-loop/outputs/skill-agent-loop.md, phases/19-capstone-projects/23-function-call-dispatcher/code/main.py, phases/19-capstone-projects/27-eval-harness-fixture-tasks/docs/en.md, phases/19-capstone-projects/28-observability-otel-traces/docs/en.md, phases/15-autonomous-systems/10-claude-code-permission-modes/code/main.py

- **ReAct**: 推理加行动（Reason + Act），思考、动作与观察在同一流中交替。
- **OTel**: OpenTelemetry，GenAI 语义规范固定了 `gen_ai.*` 属性键。
- **JSON-RPC**: 错误码 -32601、-32602、-32603。
- **pass@k**: 在 k 次采样中满足 `1 - (1 - p)^k`。
- **HITL**: 人在回路（Human in the loop），低置信度动作交由人工确认。

## 常见问题
type: qa
from: phases/19-capstone-projects/20-agent-harness-loop-contract/docs/en.md, phases/19-capstone-projects/23-function-call-dispatcher/docs/en.md, phases/19-capstone-projects/25-verification-gates-observation-budget/docs/en.md, phases/19-capstone-projects/26-sandbox-runner-denylist/docs/en.md, phases/14-agent-engineering/38-verification-gates/docs/en.md

- **为什么预算耗尽时是让出（yield）而不是直接终止？** 由调用方决定是追加预算并恢复，还是直接关闭会话。
- **为什么非幂等调用超时后不能重试？** 写操作可能已经提交成功，重试会造成重复写入。
- **为什么低开销门禁要排在前面？** 一次拒绝会短路整条链，避免执行后续高开销检查。
- **为什么门禁中不使用 LLM 裁判？** 同一组交付物必须每次都给出完全相同的确定性裁决。

## 实用提示
type: tips
from: phases/19-capstone-projects/20-agent-harness-loop-contract/docs/en.md, phases/19-capstone-projects/23-function-call-dispatcher/docs/en.md, phases/14-agent-engineering/01-the-agent-loop/docs/en.md, phases/14-agent-engineering/33-instructions-as-executable-constraints/docs/en.md, phases/14-agent-engineering/36-scope-contracts/docs/en.md

- 只在一个函数内修改状态，让所有不变量集中在一处维护。
- 在规划器中派生幂等键：`f"{step_id}:{tool_name}:{hash(args)}"`。
- 将工具错误作为观察字符串返回，而不是直接崩溃。
- 钩子用于修改或中止执行；事件仅用于只读记录。
- 将 `AGENTS.md` 控制在 50 行以内，按需加载主题文档。
- 在每份范围契约中都显式列出 `forbidden_files`。
