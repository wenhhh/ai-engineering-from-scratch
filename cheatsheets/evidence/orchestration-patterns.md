# Evidence: cheatsheets/orchestration-patterns.md

缩写: L28 = phases/14-agent-engineering/28-orchestration-patterns, L12 = phases/14-agent-engineering/12-anthropic-workflow-patterns, L05 = phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern, L06 = phases/16-multi-agent-and-swarms/06-hierarchical-architecture, L09 = phases/16-multi-agent-and-swarms/09-parallel-swarm-networks. d = docs/en.md, c = code/main.py.

## 四种拓扑结构横向对比 (comparison)
- 由谁路由：中心路由 LLM、无中心路由、多层监督者、并行提案者: L28/d:25, L28/d:36, L28/d:44, L28/d:52
- 通信方式：全经监督者、直接交接、仅叶子干活、交叉互评: L28/d:27, L28/d:35, L06/d:34, L28/d:52
- 演示轨迹对比：最清晰、最短、最深、最昂贵: L28/d:103
- 适用场景：2-4 位专家、低延迟、大规模群体、精度优先: L28/d:71, L28/d:72, L28/d:46, L28/d:74
- 薄弱环节：监督者瓶颈、难推理、分解漂移、高成本: L09/d:12, L28/d:38, L06/d:119, L28/d:74
- 实现框架：`create_supervisor`、蜂群拓扑、嵌套子图或 Crew、自定义辩论: L28/d:29, L28/d:40, L28/d:45, L28/d:110

## 决策选型顺序 (flow)
1. 单智能体结合工作流模式: L28/d:70
2. 2-4 位专家时选监督者-工作者: L28/d:71
3. 重延迟时选蜂群: L28/d:72
4. 上下文预算不足时选层级架构: L28/d:73
5. 精度压倒成本时选辩论: L28/d:74

## 带并行工作节点的监督者 (architecture)
- 用户查询进入 Lead.run(query): L05/d:85, L05/c:87
- Lead.plan(query) 拆分为 3 个子问题: L05/d:83, L05/c:74-80
- 工作节点 0 使用全新上下文: L05/d:34, 44, L05/c:95-98
- 工作节点 1 使用全新上下文: L05/d:34, 44, L05/c:95-98
- 工作节点 2 使用全新上下文: L05/d:34, 44, L05/c:95-98
- 主导者仅依据各工作节点摘要汇总: L05/d:14, 38, L05/c:82-85, 104
- sub_q 与 summary 连线: L05/c:54, 57-61, 84

## 各模式适用时机 (tips)
- 步骤可枚举时选工作流: L12/d:48
- 下一步依赖上一步返回时选智能体: L12/d:54
- 研究用监督者，各自独占 200k 词元窗口: L05/d:14
- 独立且耗时不一的任务用蜂群: L09/d:38-39
- 存在独立子团队时用层级架构: L06/d:51
- 第 2 步依赖第 1 步时用顺序流程: L05/d:69
- 强调审计与重放时用静态图: L05/d:71
- 生产从 CrewAI Flow 起步，自主角色用 Crew: L28/d:59-60

## 代码中的五种工作流模式 (task-table)
- `prompt_chain(input_text, llm, steps)` 将 N 输出传入 N+1: L12/c:33-34, L12/d:109
- `route(input_text, classifier, handlers)`: L12/c:45-46
- `parallel_vote(prompt, llm, n=5)` 多数表决: L12/c:54, L12/d:40
- `orchestrator_workers(task, workers, synth)`: L12/c:68-69, 160
- `evaluator_optimizer(task, proposer, evaluator, max_iter=5)` 直至 PASS: L12/c:77-79, L12/c:85
- `handlers.get(label) or handlers.get("default")`: L12/c:48
- `python3 code/main.py`: L12/d:79

## 主导者扇出至多线程 (annotated-code)
- plan、results 与 threads 列表: L05/c:89, 92-93
- 为每个子问题创建 Worker 与 Thread 并启动: L05/c:94-98
- join 等待所有线程，总耗时取最大值而非和: L05/c:100-101, L05/d:46
- 调用 synthesize 汇总: L05/c:104

## 蜂群工作节点共享同一队列拉取任务 (annotated-code)
- 创建队列并放入全部任务: L09/c:62-64
- worker 循环调用 get_nowait 并在 queue.Empty 时退出: L09/c:68-73
- fake_work、加锁统计 counts 与 task_done，快节点多拉取: L09/c:74-77, L09/d:39

## 限制与预算默认值 (defaults)
- 蜂群跳数 3 与 `while hops < 3` 防互踢: L28/c:51, L28/d:79, 119
- `parallel_vote` n 5: L12/c:54
- `max_iter` 5: L12/c:79
- 层级树深度 2: L06/d:100
- 对账协商轮数 2: L06/d:101
- 工作节点超时 2× median runtime: L05/d:104
- 工作节点词元上限 10× 预期汇总输入: L05/d:105
- 监督者专家数 2-4: L28/d:71

## 核心量化指标 (concepts)
- 较单智能体 Opus 4 提升 +90.2%: L05/d:3
- 80% BrowseComp 方差源自词元消耗: L05/d:3, 16
- 约 15× 词元成本: L05/d:55
- 3-10 次工具调用对比 10+ 智能体: L05/d:52
- 0.3 秒工作节点约 0.35 秒完成而非 0.9 秒: L05/d:93
- 8 任务（4 慢 0.4s、4 快 0.1s）配 4 个工作节点: L09/c:92, 97, 107, 111
- 每种模式约 10-15 行代码: L12/d:82

## 常见故障与修复 (troubleshooting)
- 主导者规划幻觉，记录并对照查询做 diff: L05/d:63, L06/d:103
- 工作节点过度探索，设定作用域边界: L05/d:64
- 静默选边，追问或显式报告分歧: L05/d:65
- 管理者错标分支，增设金丝雀工作节点: L06/d:45, 82, 109
- 共识死循环，设定对账预算: L06/d:47, 101
- 队列饥饿，使用带老化的优先级队列: L09/d:60, 63
- 中途崩溃，实现幂等工作节点与持久化队列: L09/d:102-103

## 工作流与智能体对比 (comparison)
- 工程师拥有图对比模型拥有图: L12/d:25-26
- 有界步数对比可能发散失控: L12/d:49
- 更易调试对比复杂失效模式: L12/d:28
- 审计员直读静态图对比从轨迹推断: L12/d:50
- 可预测任务对比开放式研究: L12/d:48, 54

## 常见问题 (qa)
- 工具调用式监督精确控制每位专家可见上下文: L28/d:31
- 子智能体全新上下文是监督者胜出的核心机制: L05/d:16
- 长时有状态智能体需彩虹部署，蓝绿部署失效: L05/d:54
- 层级错误在顶层汇总处暴露，距人工介入隔了一层: L06/d:45
- 蜂群产出独立事实而非连贯报告: L09/d:45
- 为每个任务打追踪 ID 成对记录起止日志: L09/d:104
