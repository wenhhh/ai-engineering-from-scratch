# Evidence: cheatsheets/production-agent-runtimes.md

缩写: L29 = phases/14-agent-engineering/29-production-runtimes, L12 = phases/15-autonomous-systems/12-durable-execution, L22 = phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints, DJ = projects/durable-agent-jobs, CA = projects/cloud-agent-with-aws-strands. d = docs/en.md, c = code/main.py.

## 选择运行时形态 (concepts, 8)
- 请求-响应同步 HTTP 用户等待 <30s: L29/d:25-26, 130
- 流式传输 SSE 或 WebSocket 关注首词元与长尾延迟: L29/d:32, 35
- 持久化执行每步保存检查点并在故障后自动恢复: L29/d:39
- 基于队列的生产者/工作池/DLQ 及队列深度与 DLQ 积压: L29/d:49, 133
- 事件驱动订阅触发器关注事件到启动延迟: L29/d:53, 56
- 定时调度 Cron 结合持久化执行: L29/d:60-61
- 确定性工作流编排与记录 LLM/工具调用的活动单元: L12/d:25-26, 101-102
- 有效精准一次 = 至少一次投递 + 幂等消费者: L22/d:96

## 持久化作业存储架构 (architecture, 6 nodes, 5 edges)
- enqueue --store DIR --input FILE: DJ/API.md:7
- ledger.lock、jobs.json、inputs/<id>.json、effects/<id>.json 不可变: DJ/API.md:16
- Job 字段 ID、State、Version: DJ/API.md:16
- 在同一建议锁保护下执行读-改-写: DJ/API.md:18
- worker ClaimNext 先认领再执行: DJ/API.md:18
- 在 effects 中发布回执: DJ/API.md:16, 20
- worker 经历 claim、effect、complete 阶段: DJ/README.md:3

## 各阶段的作业生命周期 (flow, 7)
1. NewJob 校验正则 ^[a-z][a-z0-9-]{0,63}$，状态 queued 版本 0: DJ/solution/stage1.go:6, 9
2. ClaimJob 校验预期版本与 queued 否则 ErrConflict: DJ/solution/stage2.go:6-7
3. Attempts >= maxAttempts 返回 ErrLimit: DJ/solution/stage2.go:12-13
4. Version++、Attempts++、LeaseUntil = now + ttl、状态 running: DJ/solution/stage2.go:15-18
5. Finish 需匹配版本、running 且 now < LeaseUntil（否则冲突）并置 completed: DJ/solution/stage3.go:4-7
6. Reclaim 在 running 且 now >= LeaseUntil 时重置 queued 并 Version++: DJ/solution/stage3.go:12-18
7. Save 调用 ValidateJobs、CreateTemp、f.Sync()、os.Rename，上限 4*1024*1024: DJ/solution/stage4.go:28, 35-38, 45, 54

## 持久化作业 CLI 命令 (command-table, 8)
- 在 solution 中编译 go build -o /tmp/durable-jobs .: DJ/README.md:30-31
- enqueue --store --input 重复入队幂等安全: DJ/README.md:33, 38
- worker --store --max-jobs 100: DJ/README.md:34
- status --store 展示作业、回执与作用域: DJ/README.md:35, DJ/API.md:9
- --crash-after effect 在回执写入后退出 86: DJ/README.md:45, 51
- --crash-after claim 在输出生成前崩溃恢复: DJ/README.md:51
- --now-ms 111 --lease-ms 10 逻辑时钟测试: DJ/README.md:47, 53
- go run . demo 自动演练副作用后崩溃序列: DJ/README.md:51

## 运行课程演示与项目评测 (task-table, 5)
- python3 code/main.py: L29/d:100
- --all --solution --strict: DJ/README.md:65, CA/README.md:31
- python3 cli.py samples/input.json: CA/README.md:33
- --mode aws 启用可选 AWS CLI 适配器: CA/README.md:46
- strands-agents==1.57.1: CA/README.md:66, CA/requirements-framework.txt:1

## 基于事件日志的活动重放 (annotated-code, 10 lines)
- @activity("call_llm") 与 call_llm 函数体: L12/c:77-80
- hit = log.lookup(name, args) 返回 hit["result"]: L12/c:55-58
- log.append started、result = fn(*args) 与 log.append done: L12/c:59-62
- lookup 匹配 name、args 与 status done: L12/c:42-45

## 按超步保存检查点 (annotated-code, 8 lines)
- CheckpointStore(db_path) 与 SQLite checkpoints 表: L22/c:22-26, 163
- store.write(thread_id, super_step, dict(state)): L22/c:34, 67
- latest 按 ORDER BY super_step DESC 查询: L22/c:41-43
- restored = store.latest(thread_id) 后 super_step += 1: L22/c:54-57
- run_agent_with_checkpoint(store, "t-1", crash_at=3, goal=5) 与恢复至 goal=5: L22/c:167, 176
- asyncio.gather 并发执行 sim_llm_call_async: L22/c:126

## 带作用域的云端读取契约 (annotated-code, 9 lines)
- ALLOWED = {"inventory.list", "metrics.read", "logs.read"}: CA/solution/plan.py:8
- validate_plan 限定 1 到 10 个作用域内只读动作: CA/solution/plan.py:11-21
- execute(plan, provider, max_steps=5, max_chars=4000) 超预算置 budget_exhausted: CA/solution/executor.py:11, 18, 22
- request_key 对 [operation, resource] JSON 计算 sha256: CA/solution/retry.py:12-15
- cached_read(..., retries=2) 缓存命中 attempts 为 0，仅 TimeoutError 重试: CA/solution/retry.py:18-29
- run(payload, provider) 附加 cached 与 attempts 回执: CA/solution/cli.py:85-99
- parse_model_plan 调用 validate_plan: CA/API.md:29

## 默认值 (defaults, 7)
- --lease-ms 30000: DJ/API.md:14, DJ/solution/main.go:68
- --max-attempts 3 达上限后人工对账: DJ/API.md:14, DJ/README.md:72
- --max-jobs 1: DJ/API.md:14, DJ/solution/main.go:70
- --delay-ms 0 范围 0..60000: DJ/API.md:14, DJ/solution/main.go:71, 76
- --now-ms -1 使用当前挂钟时间: DJ/API.md:14
- max_steps 5, max_chars 4000: CA/solution/executor.py:11
- cached_read 默认 retries 2，run 传入 1: CA/solution/retry.py:18, CA/solution/cli.py:91

## 故障排查 (troubleshooting, 8)
- 5 分钟任务用请求-响应导致挂断与重试堆积: L29/d:78
- 缺少 DLQ 导致失败作业消失: L29/d:79
- 后台任务黑盒需导出 OpenTelemetry GenAI spans: L29/d:80, L29/d:74
- 朴素 while True 循环重复执行工具与计费: L12/d:3, 14
- 过期完成触发版本或租约 Finish 冲突: DJ/README.md:53, DJ/solution/stage3.go:4-5
- --max-attempts 上限保留作业供人工对账: DJ/API.md:14, DJ/README.md:72
- 决策中读取挂钟时间导致重放分叉，需注册为副作用: L12/d:91, 108
- 每线程约 1MB、万次调用占 10GB，I/O 层使用 async: L22/d:75-77

## 常见问题 (qa, 6)
- PostgreSQL 跨越部署、SQLite 仅本地、Redis 需开启 AOF/快照: L12/d:48-50
- 无人工输入的短任务及只读检索不适用持久化执行: L12/d:63-64
- 不解决 35 分钟退化，重入需加 HITL 与预算熔断: L12/d:59
- 至少一次执行配合本地副作用回执幂等: DJ/README.md:72
- 三步仅两次读取因命中请求级本地缓存: CA/README.md:38
- incident-summary 恢复为 completed v4、attempts 2、reused_effect: true: DJ/README.md:51

## 实用提示 (tips, 7)
- FastAPI + Postgres 起步直到压测证明不足: L22/d:148
- 每次副作用调用携带每次运行的去重键: L22/d:98
- 支付与外部 API 调用采用发件箱模式: L22/d:150
- 彩虹部署绝不强杀在途智能体: L22/d:151
- I/O 用异步，线程仅用于 CPU 后处理: L22/d:153
- 使用单一本地 POSIX 文件系统而非 NFS: DJ/README.md:70
- 工作进程运行期间不要编辑存储文件: DJ/API.md:22
