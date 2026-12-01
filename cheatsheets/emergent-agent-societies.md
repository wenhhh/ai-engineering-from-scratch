---
id: emergent-agent-societies
title: 协商、仿真与智能体经济
code: NS
subtitle: 合同网协议、OG-Narrator 议价、Smallville 记忆、心智理论测试、Shapley 归因与次价拍卖。
hue: 30
sources: phases/16-multi-agent-and-swarms/16-negotiation-bargaining, phases/16-multi-agent-and-swarms/17-generative-agents-simulation, phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination, phases/16-multi-agent-and-swarms/21-agent-economies
source_hash: 9c7a6188a8e515ae
---

## 合同网任务市场
type: flow
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/16-negotiation-bargaining/code/main.py

1. **管理者**: 将任务拆解为工作单元。
2. **管理者**: 向工作节点广播携带任务描述的 `cfp`。
3. **竞标者**: 返回含 `(price, eta, confidence)` 的 **propose** 或 **refuse**。
4. **管理者**: 筛选出价格在预算内且耗时在截止期内的投标。
5. **管理者**: 挑选 conf/price 最大者，发送 **accept-proposal**。
6. **管理者**: 向落选者发送 **reject-proposal**，使其继续竞标其他任务。

## 协商机制
type: concepts
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md

- **OG-Narrator**: 确定性报价生成器负责计算价格，LLM 仅负责话术表达。
- **报价生成器**: 基于价格运行鲁宾斯坦讨价还价、Zeuthen 策略或以牙还牙。
- **核心原则**: 让 LLM 负责表达，绝不让 LLM 直接计算报价。
- **结构化提案**: 由 LLM 起草，发送前对照模式进行校验。
- **CoT 隐藏**: 胜出方私下计算策略，公共频道仅展示最终报价。
- **人格操控**: 表现急迫的谈判人格可多获得约 20% 收益。

## 代码中的议价过程
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/code/main.py

```python
state = BargainState(buyer_max=buyer_max, seller_min=seller_min)
og_narrator_bargain(state, rng, concession=0.35)  # 买方出价
seller_response(state, rng, concession=0.3)       # 卖方还价
move = max(1, int(concession * (state.seller_offer - prior)))
candidate = min(candidate, state.buyer_max)       # 绝不超过己方上限
naive_llm_bargain(state, rng)          # 方差大，常超出 ZOPA 区间
bench_deal_rate(buyer_fn, label, trials=1000)     # 成交率百分比
winner = max(feasible, key=lambda b: b.confidence / max(b.price, 1))
```

## 生成式智能体循环
type: architecture
from: phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/code/main.py

```arch
node | obs | 1,1 | 观察 | 邻居发来的邀请 | client
node | stream | 2,1 | 记忆流 | 只增不改的日志 | store
node | retr | 3,1 | 检索 | 按综合分取 top-k | process
node | refl | 2,2 | 反思 | 新信念写回记忆流 | model
node | plan | 3,2 | 规划 | 日期、小时、动作 | model
node | act | 4,2 | 行动 | 前往 HobbsCafe | process
edge | obs | stream | 观察
edge | stream | retr | 打分
edge | stream | refl | 重要记忆
edge | refl | stream | 反思条目
edge | retr | plan | top-k
edge | plan | act | tick
```

## 记忆检索与规划
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/17-generative-agents-simulation/code/main.py

```python
top = retrieve_top_k(stream, query="party cafe", tick=4, k=3)
recency = math.exp(-0.3 * (tick - m.ts))     # 按时间间隔指数衰减
importance = m.importance / 10.0              # 1 到 10 自评重要度
relevance = 0.6 if any(w in m.content.lower() for w in query.lower().split()) else 0.1
score = recency + importance + relevance  # 排序后取前 [:k]
a.reflect(tick)          # 过去 5 个 tick 内 importance >= 6
a.update_plan(tick)      # 形成信念后添加 Plan(tick=5, where="HobbsCafe")
action = a.act(tick)     # 到达计划 tick 时执行移动
```

## 心智理论与协同
type: concepts
from: phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination/docs/en.md, phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination/code/main.py

- **零阶**: 不对他人建模，智能体仅依据自身观察行动。
- **一阶**: 对其他智能体的信念建模，如「Alice 相信 X」。
- **二阶**: 递归信念建模，如「Alice 相信 Bob 相信 X」。
- **ToM 状态**: `other_models` 属性，以 `{agent_id: belief_list}` 维护。
- **Riedl 指标**: 身份相关分化、目标导向互补性与高阶协同。
- **真实信号**: 随时间呈现互补性，并在 T+2 轮前出现预判与纠偏。
- **演示函数**: `run_trial(n_agents, n_boxes, tom, seed, max_turns=10)` 统计重复率。

## 代码中的经济机制
type: task-table
from: phases/16-multi-agent-and-swarms/21-agent-economies/code/main.py, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

| 任务 | 代码 |
|---|---|
| 规模小时精确计算 Shapley | `shapley_exact(value_fn, agents)` |
| 采样估算 Shapley | `shapley_sampled(value_fn, agents, samples, rng)` |
| 如实报价拍卖 | `second_price(bids)` |
| 胜出方支付价格 | `payment = sorted_bids[1].value` |
| 声誉存储 | `Reputation(alpha=0.95, floor=0.1)` |
| 任务后更新声誉 | `rep.update(agent, quality)` |
| 按声誉加权路由 | `weighted_choice(agents, rep.weights(agents), rng)` |

## 运行演示脚本
type: command-table
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination/docs/en.md, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

| 命令 | 作用 |
|---|---|
| 在 16-16 运行 `python3 code/main.py` | 朴素 LLM 成交率 ~65-75%，OG-Narrator ~85-95% |
| 在 16-17 运行 `python3 code/main.py` | 5 个智能体中有 3 个会聚到派对 |
| 在 16-18 运行 `python3 code/main.py` | ToM 重复率 ~5%，零阶约 ~35% |
| 在 16-21 运行 `python3 code/main.py` | 基于声誉路由带来 10-20% 质量提升 |

## 课程代码默认值
type: defaults
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/code/main.py, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/code/main.py, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination/code/main.py, phases/16-multi-agent-and-swarms/21-agent-economies/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_rounds` | 5 | 每次试验的议价轮数 |
| 买方 `concession` | 0.35 | 卖方使用 0.3 |
| 议价 `trials` | 1000 | ToM 基准测试使用 200 |
| 检索 `k` | 3 | 放入提示词的 Top-k 记忆 |
| 反思触发阈值 | 150 | 未处理记忆的重要度总和 |
| `max_turns` | 10 | ToM 收集 Token 预算 |
| `alpha` | 0.95 | 声誉指数衰减系数 |
| `floor` | 0.1 | 最低声誉分下限 |

## 关键数字
type: concepts
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

- **OG-Narrator**: 成交率从 26.67% 提升至 88.88%。
- **协商竞赛**: 约 18 万场协商中，隐藏思路的智能体胜出。
- **对称双方**: 约 40% 的场景出现不公平分配结果。
- **Smallville**: 25 个智能体中，起初有 24 个对派对毫不知情。
- **Shapley 复杂度**: N=3 有 6 种排列，N=10 暴增至 360 万种。
- **Shapley 采样**: 通常采样 100-1000 个排列顺序。

## 常见失效模式
type: troubleshooting
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/18-theory-of-mind-coordination/docs/en.md, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 报价超出 ZOPA 区间 | 由 LLM 直接计算价格 | 改用确定性报价生成器 |
| 对手摸清己方底线 | 保留价泄露在可见轨迹中 | 隔离私密草稿本 |
| 智能体闯入已关门商店 | 空间规范认知出错 | 显式检测规范违规 |
| 检索开销持续膨胀 | 记忆无限增长溢出 | 摘要裁剪并衰减低重要度记忆 |
| 编造不存在的关系 | 反思阶段产生幻觉 | 在提示词中附上源记忆 ID |
| 协同只停留在演示里 | 仅靠提示词包装、缺乏对照 | 设置对照组并检验 `p < 0.05` |
| 信念绑定到错误智能体 | 长程跨度受限于上下文窗口 | 使用显式或外部 ToM 存储 |
| 单个运营者刷高信用 | 女巫攻击（Sybil） | 引入 DID 与高伪造成本的声誉制 |

## 问答
type: qa
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

- **更大的模型更擅长议价吗？** 不是，它只是措辞更好，策略误差几乎相同。
- **为什么合同网能扩展到百个以上工作节点？** 它是广播-响应机制，而非同步对话。
- **Smallville 架构里哪部分可以去掉？** 都不能，任何一项消融都会损伤可信度。
- **为什么用次价拍卖？** 在单调聚合条件下，智能体按真实估值出价最有利。
- **何时适合引入智能体经济？** 开放网络、输出可验证且周期较长的协作任务。

## 交付检查清单
type: tips
from: phases/16-multi-agent-and-swarms/16-negotiation-bargaining/docs/en.md, phases/16-multi-agent-and-swarms/17-generative-agents-simulation/docs/en.md, phases/16-multi-agent-and-swarms/21-agent-economies/docs/en.md

- 将议价限制在 3-5 轮，陷入僵局时升级给调解器。
- 在协议边界直接拦截超出 ZOPA 的报价。
- 记忆流只增不改，纠偏通过追加新条目完成。
- 记录驱动每次动作的 Top-k 记忆以便审计。
- 先建声誉机制，不要过早引入代币激励。
- 先验证结果，再发放奖励。
