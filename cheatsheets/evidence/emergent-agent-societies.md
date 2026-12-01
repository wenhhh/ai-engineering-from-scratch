# Evidence: cheatsheets/emergent-agent-societies.md

缩写: N = phases/16-multi-agent-and-swarms/16-negotiation-bargaining, G = phases/16-multi-agent-and-swarms/17-generative-agents-simulation, T = phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination, E = phases/16-multi-agent-and-swarms/21-agent-economies. d = docs/en.md, c = code/main.py.

## 合同网任务市场 (flow, 6 steps)
1. 管理者拆解任务: N/d:85
2. 广播含任务描述的 cfp: N/d:22, 86, N/c:120-122
3. 返回带 (price, eta, confidence) 的 propose 或 refuse: N/d:22, 87, N/c:124-126
4. 可行条件为 price <= budget 且 eta <= deadline: N/c:130
5. 胜出者取 conf/price 最大值并发送 accept-proposal: N/c:134-135, N/d:22
6. 向落选者发送 reject-proposal 以便其竞标其他任务: N/c:136-138, N/d:89

## 协商机制 (concepts, 6)
- OG-Narrator 确定性报价，LLM 负责表述: N/d:14, 157
- Rubinstein、Zeuthen 与以牙还牙: N/d:43
- 让 LLM 只负责表述的原则: N/d:101
- 结构化提案对照模式校验: N/d:103
- CoT 隐藏策略: N/d:62-65, 160
- 急迫人格多获约 20% 收益: N/d:54, 161

## 代码中的议价过程 (annotated-code, 8 lines)
- BargainState(buyer_max=..., seller_min=...): N/c:69
- og_narrator_bargain 让步率 0.35: N/c:39-40
- seller_response 让步率 0.3: N/c:53-54
- move = max(1, int(concession * (state.seller_offer - prior))): N/c:47
- candidate = min(candidate, state.buyer_max): N/c:49
- naive_llm_bargain 方差高且常超 ZOPA: N/c:23-26
- bench_deal_rate trials=1000 统计百分比成交率: N/c:88, 96
- winner = max(feasible, key=...): N/c:134

## 生成式智能体循环 (architecture, 6 nodes, 6 edges)
- 观察邻里邀请: G/c:93, G/d:49
- 只增不改的记忆流日志: G/d:20, 136
- 按综合得分检索 top-k: G/d:28, 71
- 反思并将新信念写回记忆流: G/d:30, G/c:51
- 规划日期、小时与动作: G/d:32, 141
- 行动前往 HobbsCafe: G/c:58-62

## 记忆检索与规划 (annotated-code, 8 lines)
- retrieve_top_k(stream, query="party cafe", tick=4, k=3): G/c:130
- recency = math.exp(-0.3 * (tick - m.ts)): G/c:68
- importance = m.importance / 10.0: G/c:69
- relevance 为 0.6 或 0.1: G/c:70
- 三项之和排序取 [:k]: G/c:71-72
- reflect 条件为 importance >= 6 且 tick - m.ts <= 5: G/c:45
- update_plan 添加 Plan(tick=5, where="HobbsCafe"): G/c:53-56
- p.tick == tick 时触发 act 移动: G/c:58-62, 105

## 心智理论与协同 (concepts, 7)
- 零阶建模: T/d:26
- 一阶建模: T/d:27
- 二阶建模: T/d:28
- other_models 属性 {agent_id: belief_list}: T/d:78, 86
- Riedl 协同指标: T/d:42-44
- 在 T+2 轮前显现互补、预判与纠偏: T/d:100-102
- run_trial(n_agents, n_boxes, tom, seed, max_turns=10) 统计重复: T/c:51, 98

## 代码中的经济机制 (task-table, 7)
- shapley_exact(value_fn, agents): E/c:18
- shapley_sampled(value_fn, agents, samples, rng): E/c:33-34
- second_price(bids): E/c:57
- payment = sorted_bids[1].value: E/c:62
- Reputation(alpha=0.95, floor=0.1): E/c:69
- rep.update(agent, quality): E/c:78, 179
- weighted_choice(agents, rep.weights(agents), rng): E/c:177

## 运行演示脚本 (command-table, 4)
- 16-16 朴素 ~65-75%，OG-Narrator ~85-95%: N/d:122, 125
- 16-17 5 个中有 3 个会聚: G/d:105, 108
- 16-18 重复率 ~5% 对 ~35%: T/d:122, 125
- 16-21 提升 10-20% 质量: E/d:112, 115

## 课程代码默认值 (defaults, 8)
- max_rounds 5: N/c:20
- concession 买方 0.35，卖方 0.3: N/c:40, 54
- trials 1000，ToM 200: N/c:88, T/c:120
- k = 3: G/c:66
- 反思阈值 150: G/d:72
- max_turns 10: T/c:51
- alpha 0.95: E/c:69
- floor 0.1: E/c:69

## 关键数字 (concepts, 6)
- 26.67% 升至 88.88%: N/d:3
- ~180k 场协商，隐藏思路胜出: N/d:62
- ~40% 结果不公平: N/d:56
- 25 个智能体中有 24 个不知情: G/d:3, 46
- N=3 有 6 种排列，N=10 有 3.6M: E/d:52
- 采样 100-1000 个排列顺序: E/d:127

## 常见失效模式 (troubleshooting, 8)
- 报价超出 ZOPA，改用确定性生成: N/d:28, 136
- 保留价泄露，隔离私密草稿本: N/d:64, 69, 135
- 空间规范错误，显式检测: G/d:61, 122
- 记忆溢出，摘要与裁剪: G/d:62
- 反思幻觉，附上源记忆 ID: G/d:63
- 协同假象，设立对照与 p < 0.05: T/d:50-54, 135-136
- 长程信念错绑，使用显式或外部 ToM 存储: T/d:82, 86, 88
- 女巫攻击，采用 DID 与伪造成本: E/d:81

## 问答 (qa, 5)
- 更大模型战略误差相近: N/d:30
- 合同网可扩展至 100 节点以上: N/d:91
- 任一消融均损伤可信度: G/d:36-42
- 单调聚合下二价拍卖如实报价: E/d:56
- 开放网络、可验证输出、长周期任务: E/d:87-89

## 交付检查清单 (tips, 6)
- 限制 3-5 轮，僵局转调解器: N/d:138
- 拦截超出 ZOPA 的报价: N/d:137
- 记忆只增不改，纠偏追加新条: G/d:69
- 记录驱动决策的 top-k 记忆: G/d:119
- 先重声誉而非代币: E/d:125
- 先验证再奖励: E/d:126
