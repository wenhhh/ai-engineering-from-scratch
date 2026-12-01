# Evidence: cheatsheets/multi-agent.md

缩写: 04 = phases/16-multi-agent-and-swarms/04-primitive-model, D = docs/en.md, C = code/main.py, 22 = phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints, 13 = phases/16-multi-agent-and-swarms/13-shared-memory-blackboard, 11 = phases/16-multi-agent-and-swarms/11-handoffs-and-routines, 10 = phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection, 05 = phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern, 14 = phases/16-multi-agent-and-swarms/14-consensus-and-bft, 23 = phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink, 01 = phases/16-multi-agent-and-swarms/01-why-multi-agent, 06 = phases/16-multi-agent-and-swarms/06-hierarchical-architecture, 15 = phases/16-multi-agent-and-swarms/15-voting-debate-topology, 24 = phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks.

课程目录均缩写为对应编号，依此类推。

## 四大核心原语 (architecture, 8 nodes, 7 edges)
- 编排器支持静态、交接与选择器模式: 04/D:23; 04/C:82-128
- 检查点存储按 thread_id 与 super_step 每步保存: 22/C:22-48; 22/D:52
- 研究员智能体包含提示词与工具: 04/C:76; 04/D:21
- 撰稿人智能体无状态: 04/C:77; 04/D:54
- 审阅者智能体无状态: 04/C:78; 04/D:54
- 交接连线: 04/C:59, 65; 04/D:22
- 共享状态消息池支持追加: 04/C:23-30; 04/D:24
- 黑板主题发布与订阅: 13/D:47; 13/C:68-104
- 校验器只读访问消息池: 13/D:71, 93-102

## 协同调度智能体 (task-table, 8)
- SharedState() 与 append: 04/C:24-30
- StaticOrchestrator(order).run(team, state): 04/C:82-91, 155
- HandoffOrchestrator(start).run: 04/C:94-110, 160
- LLMSelectorOrchestrator(start, round_robin_selector): 04/C:113-128, 165
- transfer_to_refunds 返回 Agent: 11/C:29-31
- run_groupchat(AGENTS, selector, max_rounds=8, label): 10/C:85-90, 121
- threading.Thread(target=w.run, args=(sq, results, i)): 05/C:96-100
- bb.publish(writer, topic, content, prompt): 13/C:77, 206

## 投票、持久化与过载保护 (task-table, 7)
- plurality(votes): 14/C:25, 80
- cp_wbft(votes, threshold=0.5): 14/C:36, 81
- decentllms(votes): 14/C:50, 82
- store.write(thread_id, super_step, dict(state)): 22/C:67
- store.latest(thread_id): 22/C:54
- AgentQueue(id).enqueue(msg): 22/C:81-88, 105
- breaker.allow() 与 breaker.record(ok): 23/C:126, 133

## 单次监督者运行流程 (flow, 7)
1. plan(query) 拆分子问题: 05/C:74-80, 89
2. 为每个子问题启动一个 Worker 线程: 05/C:92-97
3. 全新上下文与窄聚焦问题: 05/D:44
4. WorkerResult 含摘要与 tokens_spent: 05/C:58-64
5. join 汇合，总耗时取决于最慢工作节点: 05/C:99-100; 05/D:46
6. synthesize(query, results) 汇总: 05/C:82-85, 103
7. 统计 wall_clock_seconds、total_tokens 与 worker_count: 05/C:104-110

## 交接循环（Swarm 风格） (annotated-code, 14 lines)
- 全部代码行，其中 scripted_router 模拟大模型且无状态: 11/C:113-126, 11/C:86-88, 11/D:47

## 置信度加权投票 (annotated-code, 12 lines)
- 全部代码行（def 行省略了返回类型注解），canonical 归并等价答案，低于阈值时重试或升级: 14/C:36-47, 14/C:20-22, 14/D:69, 78

## 协作模式选型 (concepts, 8)
- 流水线模式: 01/D:154
- 扇出 / 扇入模式: 01/D:166
- 监督者不适合强顺序任务: 05/D:69
- 层级架构仅叶子节点干活: 06/D:117
- 群聊选择器: 10/D:84-90
- 交接工具返回智能体: 11/D:126
- 多智能体长任务下黑板模式胜出: 13/D:47
- 20 次工具调用与 100k 词元以下保持单智能体: 01/D:220

## 代码默认值 (defaults, 8)
- max_steps 10: 04/C:88; 04/C:100; 04/C:121
- max_rounds 8: 10/C:121
- TERMINATE 终止词: 10/C:32; 10/C:49; 10/C:103
- threshold 0.5: 14/C:36
- rounds 2: 15/C:79
- failure_threshold 0.5: 23/C:66
- window_size 20: 23/C:67
- open_cooldown_s 0.5: 23/C:68

## 故障排查 (8)
- 高频发言者问题需发言均衡约束: 10/D:82
- 上下文膨胀问题需投影视图: 10/D:81
- 交接死循环需限制 max_steps: 11/D:130, 04/C:100-102
- 记忆投毒需溯源、仅追加与只读校验器: 13/D:69-71
- 同质化群体思维需混合基座模型: 14/D:38; 15/D:80
- 任务拆分偏离需金丝雀提问节点: 06/D:119, 122
- 汇总静默冲突: 05/D:65
- 10 倍重试风暴需熔断器: 23/D:86, 91

## 术语表 (6)
- BFT 容忍 f < n/3 故障节点: 14/D:22, 140
- CP-WBFT 置信度加权拜占庭容错: 14/D:42
- MAST 失效分类体系: 23/D:190
- MARBLE 基准: 24/D:137
- 超步定义: 22/D:168
- 发件箱模式: 22/D:99, 171

## 常见问题 (5)
- 约 15 倍词元开销: 05/D:55
- 不可写入的只读校验器: 13/D:71, 102
- 5 到 7 名投票者适用 0.5 至 0.67 阈值: 14/D:78
- 三种模型胜过五个同模型副本: 15/D:80
- 规范问题占 MAST 失效的 41.77%: 23/D:20

## 实用提示 (6)
- 共享状态是唯一有状态部分: 04/D:54
- 层级深度上限为 2: 06/D:121
- 辩论限制在 2 或 3 轮: 14/D:84; 15/D:90
- 超过约 4 个智能体产生协调税: 15/D:59
- 使用异步 I/O，线程约占 1MB: 22/D:75
- 每次副作用调用加去重键: 22/D:98
