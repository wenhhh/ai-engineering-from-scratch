# Evidence: cheatsheets/agent-state-graphs.md

缩写: L16 = phases/11-llm-engineering/16-langgraph-state-machines, L13 = phases/14-agent-engineering/13-langgraph-stateful-graphs, P = projects/durable-agent-jobs. d = docs/en.md, c = code/main.py, s = solution/.

## 状态图的核心构件 (concepts, 8)
- State 为类型化字典，每个节点收到完整状态: L16/d:24
- Node 为 `state -> partial_state` 离散步骤: L16/d:25
- 静态边与带路由函数的条件边: L16/d:26
- Reducer `(old, new) -> merged`，默认覆盖: L16/d:192, L16/d:42
- Thread `thread_id` 隔离检查点: L16/d:193
- Checkpoint 以 `(thread_id, checkpoint_id)` 为键: L16/d:28, L16/d:194
- Send(node_name, state) 并行扇出: L16/d:57
- Subgraph 已编译图作为节点: L16/d:61, L13/d:115

## 四节点 ReAct 状态图 (annotated-code, 14 lines)
- State 使用 add_messages: L16/c:41-42. 追加而非覆盖: L16/d:102
- should_continue: L16/c:86-88
- StateGraph、add_node agent/tools、ToolNode(TOOLS): L16/c:90-94
- set_entry_point、add_conditional_edges、add_edge: L16/c:95-97
- compile 配 MemorySaver 与 interrupt_before=["tools"]: L16/c:99-102. 副作用前暂停: L16/c:8-9

## 带检查点的 ReAct 循环 (architecture, 5 nodes, 5 edges)
- 用户携带 thread_id 调用: L16/d:28
- agent 调用 LLM: L16/d:48
- tools 通过 ToolNode 运行 tool_calls: L16/d:49, L16/d:90
- 无 tool_calls 进入 END，tools 静态边返回: L16/d:50-51
- 检查点器在每个节点转移后写入状态: L16/d:32

## 状态图常用操作 (task-table, 8)
- configurable thread_id: L16/d:107
- app.stream stream_mode="updates": L16/d:108-111
- app.get_state(config): L16/c:130
- app.invoke(Command(resume=True), config): L16/d:132
- app.update_state(config, {"messages": ...}): L16/d:134
- list(app.get_state_history(config)): L16/d:142
- app.stream(None, target): L16/d:148, 152
- PostgresSaver.from_conn_string: L16/d:157-159

## 流式输出模式对比 (comparison, 3 rows)
- 产出内容（增量、Token、快照）: L16/d:36
- 数据形态 `{node_name: state_delta}`: L16/d:116
- 典型用途（界面、流式、评估）: L16/d:177

## 暂停、审批与恢复 (flow, 6)
1. interrupt_before=["tools"] 配检查点器: L16/d:123-126
2. 节点前暂停且状态持久保存: L16/d:34, 137
3. 返回 "awaiting approval": L16/d:34
4. 从 app.get_state 读取待审 tool_calls: L16/c:129-134
5. 同一 thread_id 发送 Command(resume=True): L16/d:34, 132
6. 拒绝时用 update_state 写入拒绝消息: L16/d:133-134

## 标准库状态图：暂停与恢复 (flow, 7)
1. _classify 设置 route 为 refund/bug/sales: L13/c:123-133
2. add_conditional_edges 根据 route 路由: L13/c:173-177
3. 生成 BUG-... 工单: L13/c:141-143
4. 无 human_approval 时 human_gate 设置 _pause_reason: L13/c:151-154
5. Runner 保存状态后抛出 PausedAtNode: L13/c:115-118
6. load_latest 后将 human_approval 设为 True: L13/c:213-216
7. runner.run resume_from="send", state_override: L13/c:220-225

## 持久化任务状态流转 (architecture, 5 nodes, 5 edges)
- NewJob 入队且版本为 0: P/s/stage1.go:5-9
- ClaimJob 从 queued 转为 running，LeaseUntil = now + ttl: P/s/stage2.go:6, 15-18
- 达到重试上限返回 ErrLimit: P/s/stage2.go:12-13
- Finish 从 running 转为 completed，LeaseUntil 归 0: P/s/stage3.go:3-9
- Reclaim 从 running 退回 queued: P/s/stage3.go:12-18

## 运行任务队列 (command-table, 8)
- go build -o /tmp/durable-jobs .: P/README.md:31
- enqueue --store "$STORE" --input samples/jobs.json: P/README.md:33. id/text 字段: P/API.md:7
- worker --max-jobs 100: P/README.md:34
- status: P/README.md:35. 任务、副作用与范围: P/API.md:9
- --crash-after effect 退出码 86: P/README.md:45, 51
- --now-ms 111 --lease-ms 10 过期恢复: P/README.md:47
- --crash-after claim 在输出前崩溃: P/README.md:51
- go run . demo: P/README.md:51

## 工作进程默认参数 (defaults, 7)
- --lease-ms 30000: P/API.md:14, P/s/main.go:68
- --max-attempts 3 达上限保持可见: P/s/main.go:69, P/README.md:72
- --max-jobs 1: P/s/main.go:70
- --delay-ms 0，范围 0..60000: P/s/main.go:71, P/API.md:14
- --now-ms -1 表示当前墙钟时间: P/s/main.go:67
- --store jobs-data: P/s/main.go:65
- 4 MiB 快照限制与 ErrLimit: P/README.md:72, P/s/stage4.go:35-36

## 故障排查 (troubleshooting, 8)
- 未使用 add_messages 导致丢失半轮对话: L16/d:42
- 无检查点器无法恢复或时间旅行，测试用 MemorySaver: L16/d:175
- 副作用之前中断: L16/d:176, 179
- 检查点过小: L13/d:62
- 非确定性节点: L13/d:63
- 拦截过期进程提交: P/s/stage3.go:4-5, P/README.md:53
- 已有 ID 下变更载荷冲突，改用新 ID: P/README.md:38, P/API.md:12
- 崩溃注入按设计退出 86: P/API.md:3, P/README.md:51

## 常见问题 (qa, 6)
- None 从检查点重放: L16/d:152
- 崩溃后变成 completed v4: P/README.md:51. 版本号递增: P/s/stage2.go:15, P/s/stage3.go:9, 18
- 至少一次执行: P/README.md:72
- 不可变回执实现幂等: P/README.md:72
- running 且 now >= LeaseUntil 时触发 Reclaim: P/s/stage3.go:12-13
- 监督者、蜂群、层级三种拓扑: L13/d:56-58

## 实用提示 (tips, 6)
- 先命名节点: L16/d:172
- 提升 plan 与 budget 字段: L16/d:173
- 优先线性链: L13/d:64
- 审批放在进入副作用节点的边上: L16/d:176
- 禁用 NFS: P/README.md:70
- 可重复崩溃测试使用新存储目录: P/README.md:40
