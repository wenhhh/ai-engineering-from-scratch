---
id: production-agent-runtimes
title: 生产级智能体运行时与任务队列
code: PA
subtitle: 运行时形态选型、检查点保存与重放、任务租约与栅栏锁以及带作用域的缓存读取，含 Python 与 Go 实现。
hue: 30
sources: phases/14-agent-engineering/29-production-runtimes, phases/15-autonomous-systems/12-durable-execution, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints, projects/durable-agent-jobs, projects/cloud-agent-with-aws-strands, manuals/agent-substrate-101
source_hash: 5089cfb1618d666e
---

## 选择运行时形态
type: concepts
from: phases/14-agent-engineering/29-production-runtimes/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md

- **请求-响应**: 同步 HTTP，用户在线等待，仅适合短任务（<30s）。
- **流式传输**: SSE 或 WebSocket，重点监控首词元延迟与长尾延迟。
- **持久化执行**: 每步结束后保存状态检查点，故障后自动恢复重放。
- **基于队列**: 生产者、工作池与死信队列（DLQ），监控队列深度与 DLQ 积压。
- **事件驱动**: 智能体订阅触发器，重点监控从事件产生到启动的延迟。
- **定时调度**: Cron 周期触发，建议与持久化执行结合使用。
- **工作流与活动**: 编排代码保持确定性，每次 LLM 或工具调用均为已记录的活动。
- **有效精准一次**: 至少一次投递配合幂等消费者实现等效精准一次。

## 持久化作业存储架构
type: architecture
from: projects/durable-agent-jobs/API.md, projects/durable-agent-jobs/README.md

```arch
node | enq | 1,1 | enqueue | --store, --input | client
node | lock | 2,1 | ledger.lock | 建议锁 | store
node | jobs | 3,1 | jobs.json | ID, State, Version | store
node | wrk | 1,2 | 工作进程 | claim, effect, complete | process
node | inp | 2,2 | inputs/<id>.json | 不可变输入 | store
node | eff | 3,2 | effects/<id>.json | 不可变回执 | store
edge | enq | lock | 读-改-写
edge | lock | jobs | 快照
edge | enq | inp | 文本
edge | wrk | lock | ClaimNext
edge | wrk | eff | 回执
```

## 各阶段的作业生命周期
type: flow
from: projects/durable-agent-jobs/solution/stage1.go, projects/durable-agent-jobs/solution/stage2.go, projects/durable-agent-jobs/solution/stage3.go, projects/durable-agent-jobs/solution/stage4.go

1. **NewJob**: ID 必须匹配 `^[a-z][a-z0-9-]{0,63}$`，初始状态 queued，版本号 0。
2. **ClaimJob**: 要求版本号一致且状态为 queued，否则返回 `ErrConflict`。
3. **ClaimJob**: 当 `Attempts >= maxAttempts` 时返回 `ErrLimit`。
4. **ClaimJob**: 执行 `Version++`、`Attempts++`、`LeaseUntil = now + ttl`，状态转为 running。
5. **Finish**: 需匹配当前版本、处于 running 且 `now < LeaseUntil`，状态转为 completed。
6. **Reclaim**: 当处于 running 且 `now >= LeaseUntil` 时重置为 queued，`Version++` 隔离旧工作进程。
7. **Save**: 执行 `ValidateJobs`、写临时文件、`f.Sync()` 再 `os.Rename`，上限 4 MiB。

## 持久化作业 CLI 命令
type: command-table
from: projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/API.md

| 命令 | 作用 |
|---|---|
| `go build -o /tmp/durable-jobs .` | 在 `solution` 目录编译参考二进制程序 |
| `enqueue --store <dir> --input <file>` | 添加作业，重复提交完全相同的请求安全幂等 |
| `worker --store <dir> --max-jobs 100` | 认领并执行最多 100 个作业 |
| `status --store <dir>` | 展示作业列表、可用副作用回执与作用域 |
| `--crash-after effect` | 在回执文件生成后以退出码 86 模拟崩溃 |
| `--crash-after claim` | 在生成任何输出前以退出码 86 模拟崩溃 |
| `--now-ms 111 --lease-ms 10` | 逻辑时钟测试，模拟旧租约已过期 |
| `go run . demo` | 运行完整的副作用后崩溃恢复演示序列 |

## 运行课程演示与项目评测
type: task-table
from: phases/14-agent-engineering/29-production-runtimes/docs/en.md, projects/durable-agent-jobs/README.md, projects/cloud-agent-with-aws-strands/README.md, projects/cloud-agent-with-aws-strands/requirements-framework.txt

| 任务 | 代码 |
|---|---|
| 运行课程演示 | `python3 code/main.py` |
| 严格评测项目参考实现 | `--all --solution --strict` |
| 运行云端只读读取器 | `python3 cli.py samples/input.json` |
| 改用真实 AWS 实时读取 | `python3 cli.py <input> --mode aws` |
| 锁定可选 SDK 版本 | `strands-agents==1.57.1` |

## 基于事件日志的活动重放
type: annotated-code
lang: python
from: phases/15-autonomous-systems/12-durable-execution/code/main.py

```python
@activity("call_llm")                    # 每次 LLM 调用都封装为一个活动
def call_llm(doc_count: int) -> str:
    return f"summary({doc_count}_docs)"
hit = log.lookup(name, args)             # 查找相同参数的已完成事件
if hit:
    return hit["result"]                 # 命中日志直接重放，不重新执行
log.append({"name": name, "args": list(args), "status": "started"})
result = fn(*args)                       # 仅在日志未命中时实际执行
log.append({"name": name, "args": list(args),
            "status": "done", "result": result})
```

## 按超步保存检查点
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/code/main.py

```python
store = CheckpointStore(db_path)         # 基于 SQLite checkpoints 表存储
store.write(thread_id, super_step, dict(state))  # 每个超步写入一行记录
restored = store.latest(thread_id)       # 按 ORDER BY super_step DESC 读取最新步
super_step, state = restored
super_step += 1                          # 从上一步之后继续恢复执行
run_agent_with_checkpoint(store, "t-1", crash_at=3, goal=5)
final = run_agent_with_checkpoint(store, "t-1", goal=5)  # 由工作节点 2 接手
await asyncio.gather(*(sim_llm_call_async() for _ in range(n)))
```

## 带作用域的云端读取契约
type: annotated-code
lang: python
from: projects/cloud-agent-with-aws-strands/API.md, projects/cloud-agent-with-aws-strands/solution/plan.py, projects/cloud-agent-with-aws-strands/solution/executor.py, projects/cloud-agent-with-aws-strands/solution/retry.py, projects/cloud-agent-with-aws-strands/solution/cli.py

```python
ALLOWED = {"inventory.list", "metrics.read", "logs.read"}
validate_plan(raw, scope)        # 1 到 10 个只读动作且均在作用域内
execute(plan, provider, max_steps=5, max_chars=4000)
# 超出预算时：状态置为 budget_exhausted
request_key(operation, resource) # 对操作与资源 JSON 对计算 sha256
cached_read(operation, resource, provider, cache, retries=2)
# 缓存命中时：attempts 为 0；仅对 TimeoutError 重试
run(payload, provider)           # 在回执中附加 cached 与 attempts 字段
parse_model_plan(text, scope)    # 模型生成的计划必须送入 validate_plan 校验
```

## 默认值
type: defaults
from: projects/durable-agent-jobs/API.md, projects/durable-agent-jobs/solution/main.go, projects/cloud-agent-with-aws-strands/solution/executor.py, projects/cloud-agent-with-aws-strands/solution/retry.py, projects/cloud-agent-with-aws-strands/solution/cli.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--lease-ms` | 30000 | 认领租约时长（毫秒） |
| `--max-attempts` | 3 | 达到上限后作业等待人工对账处置 |
| `--max-jobs` | 1 | 单次工作进程调用处理的作业数 |
| `--delay-ms` | 0 | 模拟延迟范围 0..60000 |
| `--now-ms` | -1 | -1 表示使用当前系统挂钟时间 |
| `max_steps` | 5 | 步数预算，`max_chars` 为 4000 |
| `retries` | 2 | `cached_read` 默认重试次数；CLI `run` 传入 1 |

## 故障排查
type: troubleshooting
from: phases/14-agent-engineering/29-production-runtimes/docs/en.md, phases/15-autonomous-systems/12-durable-execution/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md, projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/API.md, projects/durable-agent-jobs/solution/stage3.go

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 用户挂断连接、重试雪崩 | 对 5 分钟长任务使用同步请求-响应 | 改用消息队列或持久化执行架构 |
| 失败作业悄然丢失 | 队列消费者未配置死信队列 | 增设 DLQ 并暴露 DLQ 积压指标 |
| 直到用户投诉才发现故障 | 后台运行未导出分布式追踪 | 导出 OpenTelemetry GenAI 追踪 span |
| 崩溃重启后重复调用工具并重复计费 | 朴素的 `while True` 循环 | 将每次调用记录为活动并启用日志重放 |
| 提交完成时返回冲突错误 | 过期工作进程：版本号或租约已变更 | 由持有新租约的工作进程完成该作业 |
| 作业始终停留在重试上限状态 | 已达到 `--max-attempts` 上限 | 对可见作业执行人工核对处置 |
| 重放时执行路径发生分叉 | 在工作流决策中直接读取挂钟时间 | 将时间读取封装注册为副作用活动 |
| 10,000 次并发调用耗尽 10GB 栈内存 | 每次 LLM 调用独占一个线程 | 在 I/O 层全面改用异步协程（async） |

## 常见问题
type: qa
from: phases/15-autonomous-systems/12-durable-execution/docs/en.md, projects/durable-agent-jobs/README.md, projects/cloud-agent-with-aws-strands/README.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md

- **该选哪种检查点存储后端？** 生产环境选 PostgreSQL 跨越部署存活；SQLite 仅限本地开发；Redis 需开启 AOF/快照否则易失。
- **什么时候不该用持久化执行？** 耗时不到几分钟且无人工介入的任务，或纯只读检索。
- **持久化执行能解决 35 分钟退化问题吗？** 不能。重入时需加入新的人工确认（HITL）及预算熔断开关。
- **有回执就代表执行是严格一次吗？** 不是。执行仍是至少一次，回执仅确保该本地副作用幂等。
- **为什么三步操作只触发了两次底层读取？** 重复的 metrics.read 命中了请求级本地缓存。
- **崩溃恢复后的状态显示什么？** `incident-summary` 状态为 completed、v4、尝试 2 次且 `reused_effect: true`。

## 实用提示
type: tips
from: phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md, projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/API.md

- 从 FastAPI + Postgres 起步，直到压测证明其成为瓶颈再升级。
- 为每次副作用调用都附上唯一去重键。
- 涉及支付和外部 API 调用时采用发件箱（Outbox）模式。
- 使用彩虹部署，绝不在发布期间强杀在途的智能体运行实例。
- I/O 层用异步协程，仅将多线程用于 CPU 密集型后处理。
- 作业存储必须放在同一本地 POSIX 文件系统上，切勿放到 NFS。
- 工作进程运行期间严禁手动编辑存储文件。
