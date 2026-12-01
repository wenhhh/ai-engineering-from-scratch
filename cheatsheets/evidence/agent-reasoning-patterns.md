# Evidence: cheatsheets/agent-reasoning-patterns.md

缩写: L01 = phases/14-agent-engineering/01-the-agent-loop, L02 = phases/14-agent-engineering/02-rewoo-plan-and-execute, L03 = phases/14-agent-engineering/03-reflexion-verbal-rl, L04 = phases/14-agent-engineering/04-tree-of-thoughts-lats, L05 = phases/14-agent-engineering/05-self-refine-and-critic, COT = phases/11-llm-engineering/02-few-shot-cot. d = docs/en.md, c = code/main.py, ap = code/advanced_prompting.py.

## 四种推理模式横向对比 (comparison)
- 角色分工: ReAct Thought/Action/Observation L01/d:12, 27-34. ReWOO Planner/Workers/Solver L02/d:27-31. Reflexion Actor/Evaluator/Self-Reflector L03/d:29-33. ToT/LATS 策略、价值函数、搜索 L04/d:27, 43-45
- LLM 调用: ReAct 每步携带前置上下文 L02/d:19, L01/d:55. ReWOO 规划一次求解一次 L02/d:21. Reflexion 每轮试验运行一次 Actor L03/d:41. ToT 每节点一次 LLM 调用 COT/d:194
- 观察位置: ReAct 每步均有 L01/d:49. 规划器不看观察结果 L02/d:47. 反思传给下轮试验 L03/d:41. 环境反馈融入价值函数 L04/d:47
- Token 开销: 随深度平方增长 L02/d:19. HotpotQA 省约 5 倍 L02/d:39. 缓冲区增大后重跑变慢 L03/d:76. CoT 的 100-1000 倍 L04/d:62
- 论文表现: ALFWorld +34 L01/d:39. 绝对准确率 +4 L02/d:39. ALFWorld 击败 ReAct L03/d:23. 4% -> 74% L04/d:37
- 主要失效: 循环长度爆炸 L01/d:69. 静态计划 L02/d:21. 记忆腐化 L03/d:76. 噪声评估器 L04/d:68

## 各模式适用场景 (concepts)
- ReAct: L02/d:61
- ReWOO: L02/d:62
- Plan-and-Execute: L02/d:63
- Plan-and-Act (>30 步): L02/d:64
- Reflexion 明确失败信号与可复现任务类: L03/d:66-67
- ToT / LATS 低成本可靠价值函数、耗时次要: L04/d:65-66
- Self-Refine 单 LLM 三角色 L05/d:29. 无外部验证器 L05/d:56
- CRITIC 搜索、代码解释器、计算器、单元测试: L05/d:49-52

## ReAct 循环：AgentLoop.run (flow)
1. 追加用户轮次: L01/c:105
2. respond(history) 与 finish 类型: L01/c:89, 107-110
3. dispatch(call): L01/c:44, 113-114
4. 未知工具与错误参数返回错误字符串: L01/c:47, 51. 而非崩溃: L01/d:59
5. 动作轮次与观察追加进历史: L01/c:115-118
6. 停止条件: L01/d:57
7. max_turns 后返回 "budget exhausted": L01/c:101, 106, 119-121

## ReWOO：规划、取证与求解 (architecture)
- 问题 user_question: L02/d:28
- 规划器 DAG 无观察: L02/d:28, 33, 47
- 工作器 E1 查询首都: L02/c:169
- 工作器 E2 查询 #E1 人口: L02/c:170
- 工作器 E3 round_million #E2: L02/c:171
- 求解器 问题、计划、证据: L02/d:30
- 边表示拓扑序与 #E 引用: L02/c:57, 78-82, L02/d:33

## Reflexion 单轮试验 (flow)
1. actor.act(memory): L03/c:42, 82
2. binary_evaluator(attempt, TARGET): L03/c:53-55, 83
3. "pick larger values": L03/c:61
4. memory.add，超 max_len 弹出最旧记录: L03/c:24-29, 88
5. 全新试验可见历史反思: L03/d:41. 成功时中止: L03/c:86-87

## LATS：单次 MCTS 迭代 (flow)
1. 按 UCT 公式选择: L04/d:53, 58
2. 扩展 K 个子节点: L04/d:54
3. 模拟与打分: L04/d:55
4. 反向传播 visits 与 value_sum: L04/d:56, L04/c:116-119

## 代码常用操作 (task-table)
- tools.register("calculator", calculator): L01/c:141
- topological(plan): L02/c:57
- resolve_references(value, evidence): L02/c:50
- run_reflexion(max_trials=4, use_memory=True): L03/c:113
- tot_bfs(root_tot): L04/c:158
- mcts(root_lats, iterations=80, rng=rng): L04/c:171
- run_loop("world facts", use_critic=True): L05/c:109

## CoT 逐级升级流水线 (annotated-code)
- few_shot_cot_solve 行: COT/ap:338. 温度 0.0: COT/ap:187
- self_consistency_solve n_samples=5: COT/ap:340-342. 温度 0.7: COT/ap:197. 多数票: COT/d:562
- confidence >= 0.8 检查: COT/ap:343. 5 中 4 致: COT/d:454
- tree_of_thought_solve breadth=3, depth=2: COT/ap:352-354. 升级: COT/d:454

## 提示词推理阶梯（GPT-5，GSM8K） (comparison)
- 零样本 CoT 行: COT/d:315
- 少样本 CoT 行: COT/d:316
- 自洽性投票 (N=5) 行: COT/d:317
- 思维树（ToT）行: COT/d:319

## 课程代码默认值 (defaults)
- max_turns 12，示例 10: L01/c:101, 159
- max_len 6: L03/c:24
- max_iters 4: L05/c:78
- uct 中的 c 1.4: L04/c:94
- max_expansions_per_level 8: L04/c:76
- max_depth 3: L04/c:77
- n_samples 5: COT/ap:191
- temperature 0.7，0.0 时完全一致: COT/ap:197, COT/d:408

## 故障排查 (troubleshooting)
- 400 错误下幻觉成功: L01/d:68. 转为观察字符串: L01/d:59
- 信任边界崩塌，仅采信直接指令: L01/d:67
- "cyclic plan or unresolved reference": L02/c:65-73
- 记忆腐化需压缩与 TTL: L03/d:76
- 外部故障与一次性波动: L03/d:73-74
- 橡皮图章循环需结构不同提示词: L05/d:82
- 高分错答源于噪声评估器: L04/d:68. 可靠价值函数: L04/d:66

## 常见问题 (qa)
- ReWOO Token 开销: L02/d:37-39
- 7B 规划器向 175B 教师学习: L02/d:47
- MCTS 下的 LATS 角色: L04/d:41-45
- 精炼历史: L05/d:41
- 幻觉对自身颇具说服力: L05/d:47
- 推理模型内部执行 CoT: COT/d:100

## 实用提示 (tips)
- 从最简模式开始: L02/d:67
- 验证器通过与 max_iterations: L05/d:62, 65
- K=3-5，K=10 成本爆炸: L04/outputs/skill-search-policy.md:23
