---
id: autonomous-agents
title: 自主智能体与权限控制
code: AA
subtitle: 在受控边界内无人值守运行智能体：权限模式、预算上限、急停开关、持久化执行、审批与回滚。
hue: 330
sources: phases/15-autonomous-systems/01-long-horizon-agents, phases/15-autonomous-systems/08-bounded-self-improvement, phases/15-autonomous-systems/10-claude-code-permission-modes, phases/15-autonomous-systems/12-durable-execution, phases/15-autonomous-systems/13-cost-governors, phases/15-autonomous-systems/14-kill-switches-canaries, phases/15-autonomous-systems/15-propose-then-commit, phases/15-autonomous-systems/16-checkpoints-rollback
source_hash: 103b764609d13d4e
---

## 运维与控制常见任务
type: task-table
from: phases/15-autonomous-systems/10-claude-code-permission-modes/docs/en.md, phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/code/main.py, phases/15-autonomous-systems/12-durable-execution/code/main.py, phases/15-autonomous-systems/15-propose-then-commit/code/main.py

| 任务 | 代码 |
|---|---|
| 先审阅执行计划再动手 | 权限模式 `plan` |
| 仅自动放行文件编辑 | 权限模式 `acceptEdits` |
| 限制花销金额与循环轮次 | `max_budget_usd`、`max_turns` |
| 限制可用工具集合 | `allowed_tools` / `disallowed_tools` |
| 紧急销毁智能体容器 | `kubectl delete pod` |
| 对高频重复调用触发熔断 | `CircuitBreaker(threshold=5)` |
| 崩溃后从日志重放恢复 | `workflow(EventLog(<path>), <query>)` |
| 让审批动作支持安全重试 | `k = p.key()` |

## 多层安全控制架构
type: architecture
from: phases/15-autonomous-systems/10-claude-code-permission-modes/docs/en.md, phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md, phases/15-autonomous-systems/15-propose-then-commit/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md

```arch
node | loop | 1,1 | 智能体循环 | 轮次、工具调用
node | perm | 2,1 | 权限模式 | plan 至 bypassPermissions
node | gov | 3,1 | 成本控制器 | 多层上限栈
node | kill | 4,1 | 急停开关 | 智能体不可修改
node | breaker | 1,2 | 熔断器 | 关闭、打开、半开
node | canary | 2,2 | 金丝雀令牌 | 访问即告警
node | prop | 3,2 | 提案存储 | 提议、提交、验证
node | log | 4,2 | 事件日志 | 按 thread_id 索引
edge | loop | perm | 动作
edge | perm | gov | 花销
edge | gov | kill | 越限
edge | loop | breaker | 调用
edge | loop | canary | 读取
edge | perm | prop | 批准
edge | prop | log | 持久化
```

## 提议、提交与验证流程
type: flow
from: phases/15-autonomous-systems/15-propose-then-commit/docs/en.md, phases/15-autonomous-systems/15-propose-then-commit/code/main.py, phases/15-autonomous-systems/16-checkpoints-rollback/docs/en.md, phases/15-autonomous-systems/16-checkpoints-rollback/code/main.py

1. **提议（Propose）**: 记录意图、血缘、爆炸半径与回滚方案，状态置为 `waiting`。
2. **呈现（Surface）**: 由人工审阅元数据，而不是听信智能体自述。
3. **批准（Approve）**: `checklist_approve` 须通过全部三项检查，状态转为 `approved`。
4. **前置条件**: 核对当前状态是否仍与审批一致，否则报 `aborted-precondition`。
5. **提交（Commit）**: 先持久化意图日志，再执行真实外部副作用。
6. **验证（Verify）**: 回读目标状态核实；验证失败则自动执行回滚。
7. **重试（Retry）**: 遇到终态记录直接返回已存结果，绝不重复执行第二次。

## 持久化活动装饰器
type: annotated-code
lang: python
from: phases/15-autonomous-systems/12-durable-execution/code/main.py

```python
def activity(name: str):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(log: EventLog, *args):
            hit = log.lookup(name, args)  # 日志中是否已有 done 记录？
            if hit:
                return hit["result"]  # 直接重放结果，不再重复执行
            log.append({"name": name, "args": list(args), "status": "started"})
            result = fn(*args)  # 执行真实外部副作用
            log.append({"name": name, "args": list(args),
                        "status": "done", "result": result})  # 记录输出
            return result
        return wrapper
    return deco
```

## 成本控制器与熔断器
type: annotated-code
lang: python
from: phases/15-autonomous-systems/13-cost-governors/code/main.py, phases/15-autonomous-systems/14-kill-switches-canaries/code/main.py

```python
gov = Governor(max_turns=200, max_budget_usd=50.0)  # 会话级上限
if gov.enable_iter_cap and turn >= gov.max_turns:
    run.stopped_by = "max_turns"  # 触发迭代轮次上限
if gov.enable_session_cap and run.dollars >= gov.max_budget_usd:
    run.stopped_by = "max_budget_usd"  # 触发美元预算上限
if gov.enable_velocity and velocity_exceeded(run, gov, now_min):
    run.stopped_by = "velocity_limit"  # 触发滑动速率上限
if kill_switch["enabled"]:
    break  # 外部急停开关切断
allowed = breaker.record(f"{a.kind}:{a.payload}")
if not allowed:
    break  # 连续 5 次相同调用触发熔断打开
```

## 六种权限模式
type: concepts
from: phases/15-autonomous-systems/10-claude-code-permission-modes/docs/en.md

- **`plan`**: 用户先审批计划，每个具体动作也需预先审查。
- **`default`**: “手动确认”模式，涉及 Shell、破坏性与网络操作时弹窗确认。
- **`acceptEdits`**: 自动批准文件修改，但 Shell 与网络操作仍需弹窗确认。
- **`auto`**: 由分类器模型审查每一步动作，拦截越权升级行为。
- **`dontAsk`**: 从不弹窗询问，所有未获预批的动作一律直接拒绝。
- **`bypassPermissions`**: 放行所有操作，仅限用后即焚的隔离容器使用。

## 模拟器默认参数
type: defaults
from: phases/15-autonomous-systems/13-cost-governors/code/main.py, phases/15-autonomous-systems/14-kill-switches-canaries/code/main.py, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_tokens_per_request` | 10_000 | 单次调用输出 Token 上限 |
| `max_turns` | 200 | 单次会话最大循环迭代轮次 |
| `max_budget_usd` | 50.0 | 会话总金额上限，越限立即中止 |
| `velocity_usd_per_min` | 0.03 | 滑动时间窗消费速率熔断线 |
| `velocity_window_min` | 10.0 | 计算消费速率的滑动窗口分钟数 |
| `monthly_cap_usd` | 500.0 | 月度封顶，用于兜底捕获慢泄漏 |
| `threshold` | 5 | 触发熔断器打开的连续相同调用次数 |
| 半开探测次数 | default 1 | 冷却期过后尝试 1 至 3 次探测 |

## 各类上限各自拦截什么异常
type: concepts
from: phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md

- **失控死循环**: 由速率限制（velocity limit）第一时间截停。
- **缓慢泄漏**: 花销约为预期 2 倍时，由每日上限捕获。
- **坏版本上线**: 新版本 Token 消耗暴增 5 倍时，由周/月上限兜底。
- **合法流量激增**: 触发小时或天级上限，并留下清晰审计日志。
- **慢性对抗漂移**: 能绕过统计异常检测器，但硬性绝对上限能牢牢拦住。
- **安全动作恶意组合**: 单个动作均合法，没有任何单步检测器能将其拦下。

## 故障排查
type: troubleshooting
from: phases/15-autonomous-systems/12-durable-execution/docs/en.md, phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md, phases/15-autonomous-systems/15-propose-then-commit/docs/en.md, phases/15-autonomous-systems/16-checkpoints-rollback/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 崩溃重启后把所有工具重跑了一遍 | 朴素 `while True` 循环无状态记录 | 将步骤包装为活动（Activity）并配事件日志 |
| 故障重放结果与原运行不一致 | 工作流内直接调用了系统时钟或随机数 | 将时钟与随机数也注册为受记录的副作用 |
| 已审批的动作被重复执行了两次 | 缺少幂等键去重 | 为每个提案生成唯一幂等键 |
| 恢复重跑后导致账户透支 | 只做了幂等校验而未检查前置状态 | 补充提交前状态前置条件检查 |
| 日志显示“已提交”但实际没生效 | 只落盘了状态却丢了副作用执行 | 写后回读核验目标状态，失败则回滚 |
| 审批形同虚设、毫无实质把关 | 只有一个随手可点的“批准”按钮 | 改用挑战-应答核对清单式审批 |
| 接入新工具后账单暴涨三倍 | 未给单个工具设置独立配额 | 配置工具级配额与日增长率告警 |
| 智能体自行关掉了金丝雀探针 | 检测器放在了智能体可写权限范围内 | 将检测与开关置于智能体不可写边界外 |

## 术语表
type: glossary
from: phases/15-autonomous-systems/01-long-horizon-agents/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md, phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/15-propose-then-commit/docs/en.md, phases/15-autonomous-systems/16-checkpoints-rollback/docs/en.md

- **HITL**: 人在回路（Human-in-the-loop），动作执行前必须由人工批准。
- **METR 时程**: 模型能以 50% 可靠率完成任务的最大时间跨度。
- **钱包拒绝服务（Denial of Wallet）**: 智能体陷入无上限消耗循环，刷爆算力账单。
- **thread_id**: 用于隔离单次会话持久化状态的唯一键。
- **租约（Lease）**: 工作节点持有的短时执行认领权，崩溃超时后自动失效。
- **爆炸半径**: 一旦动作出错可能波及影响的系统与数据范围。
- **SAGA**: 用于中和抵消原操作影响的补偿事务模式。

## 常见问题
type: qa
from: phases/15-autonomous-systems/01-long-horizon-agents/docs/en.md, phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md, phases/15-autonomous-systems/16-checkpoints-rollback/docs/en.md, phases/15-autonomous-systems/10-claude-code-permission-modes/docs/en.md

- **单步成功率 99%，连续跑 70 步会怎样？** 整体成功率仅为 $0.99^{70} \approx 49\%$，仍有一半概率失败。
- **为什么要叠加多层成本上限？** 如果只有月度封顶，等它触发时钱包早就被刷空了。
- **为什么要持久化每一次状态转移？** 这样才能从任意断点精确重放，并精准恢复过期租约。
- **什么时候可以不用持久化执行？** 短时运行且无人工等待节点，或纯只读任务。
- **`auto` 权限模式会漏掉哪些风险？** 隐蔽的提示词注入，以及由多个安全动作组合而成的有害序列。

## 实用提示
type: tips
from: phases/15-autonomous-systems/13-cost-governors/docs/en.md, phases/15-autonomous-systems/14-kill-switches-canaries/docs/en.md, phases/15-autonomous-systems/15-propose-then-commit/docs/en.md, phases/15-autonomous-systems/16-checkpoints-rollback/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md

- 切勿在未设置 `max_budget_usd` 的情况下开启 `auto` 模式。
- 每次执行有重大后果的动作前，都先检查急停开关状态。
- 急停开关一旦触发，只能由人类通过显式操作重新恢复启用。
- 为每个新接入的工具配置独立的调用配额与异常告警。
- 不可逆写操作一律走 HITL 人工审批；纯只读操作绝不卡审批。
- 至少端到端完整演练一次每套回滚预案。
