# 蒙特卡洛方法:从完整回合中学习(Métodos Monte Carlo  Học từ Complete Episodes)

> 动态规划需要模型,蒙特卡洛方法 (Monte Carlo,MC) chỉ cần回合――运行策略,观察回报,取其平均―― đây là cách suy nghĩ đơn giản nhất trong强化学习, cũng là chìa khóa của tất cả nội dung tiếp theo――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题(Vấn đề)

动态规划 rất đẹp, nhưng giả sử bạn có thể hỏi từng trạng thái và động thái $P(s' \mid s, a)$◊ hiện thực thế giới hầu như không đáp ứng được điều này. ◊ máy không thể phân tích phân bố của các hình ảnh của các hình ảnh của các hình ảnh của các hình ảnh; ◊ giá cả thuật toán không thể đối phó với tất cả các phản ứng của khách hàng; ◊ mô hình ngôn ngữ không thể đặt ra một từ sau tất cả các bản viết.

Bạn chỉ cần một phương pháp có thể lấy từ môi trường.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`, sử dụng nó để ước tính giá trị. Đó là phương pháp Monte Carlo.

Sự chuyển đổi từ DP đến MC rất quan trọng trong tư tưởng: từ * mô hình được biết + 精确备份*转向*采样轨迹 + 平均回报*。 方差 tăng lên, nhưng phạm vi áp dụng đã mở rộng đáng kể。

## 概念(The Concept)

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$, trong số đó $G^{(i)}(s)$là trong chiến lược$\pi$下访问 $s$后观测到的回报──

**首次访问与每次访问 MC。**Nếu một hồi kết nhiều lần truy cập trạng thái $s$, lần đầu tiên MC chỉ tính vào trả lời sau lần đầu tiên; mỗi lần MC 计 vào tất cả các chuyến thăm. lần đầu tiên MC là không có thiên vị; mỗi lần MC trong vòng giới hạn có thể có thiên vị nhỏ, vì nó có thể trung bình trả lời đối với số lượng bất kỳ trong vòng, và số lượng này có thể liên quan đến trả lời, nhưng với số lần truy cập xu hướng vô tận, cả hai đều nhận được.$V^\pi(s)$❖ lần đầu tiên truy cập dễ dàng hơn phân tích,样本独立同分布,iid); mỗi lần truy cập có thể sử dụng mỗi回合更多的数据, thực tế thường thu 收更快──

**增量均值（Incremental Mean）。**无需存储全部回报, chỉ cần cập nhật giá trị trung bình运行:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为 $V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$, trong số đó $\alpha = 1/n$ $1/n$换成常数步长 $\alpha \in (0, 1)$, được theo dõi được .$\pi$ biến đổi không ổn định MC  đánh giá                                                                                                                                                                                                                                                          

**探索现在成为问题。**DP 通过枚举遍历每个状态,MC chỉ có thể nhìn thấy các chiến lược truy cập của trạng thái.$\pi$Trong khi đó, có một số hệ thống phân tích của các hệ thống phân tích, và các hệ thống phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân tích phân công và phân tích phân tích phân tích phân tích phân tích phân công phân công.

1. **探索性起点（Exploring Starts）。**Mỗi vòng quay từ bất cứ cơ hội nào có thể đảm bảo được, nhưng thực tế không thực tế, chẳng hạn như không thể đặt lại máy tính vào trạng thái bất kỳ.
2. **ε-贪心（ε-greedy）。**Compared to current Q 贪心行动, nhưng với tỷ lệ$\epsilon$选择随机动作──渐近地, tất cả các trạng thái动作 đối với tất cả mọi người có thể nhận được mẫu──
3. **离策略 MC（Off-policy MC）。**Trong chiến lược hành vi$\mu$下收集数据,通过重要性采样(Importance Sampling,IS)学习目标策略 $\pi$                                                                                                                                                                                                                                                              

**蒙特卡洛控制（Monte Carlo Control）。**像策略代一样执行评估 → 改进 → 评估, nhưng đánh giá dựa trên mẫu:

1. 运行 $\pi$, có được một vòng hợp.
2. 根据观测回报更新 $Q(s, a)$
3. Làm cho$\pi$ trở nên đối với $Q$của ý-của lòng tham chiến lược.
4. 重复上述过程.

Trong điều kiện ấm áp, mỗi người được truy cập vô hạn.$\alpha$满足 Robbins-Monro 条件), với tỷ lệ 1 收到 $Q^{\ast}$和 $\pi^{\ast}$

```figure
epsilon-greedy
```

## 动手实现(Construit It)

### 第 1 步:执行轨迹,得到 (s, a, r) 列表(Stage 1: rollout)

```python
def rollout(env, policy, max_steps=200):
    trajectory = []
    s = env.reset()
    for _ in range(max_steps):
        a = policy(s)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r))
        s = s_next
        if done:
            break
    return trajectory
```

Không cần mô hình, chỉ cần `env.reset()`和 `env.step(s, a)` 接口与健身房 环境相同, nhưng đã làm việc đơn giản hơn

### 第 2 步:反向扫描计算回报 (Phase 2: trả lại tính toán)

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历, phức tạp vì $O(T)$        $G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第 3 步:首次访问 MC 评估(Bước 3: đánh giá MC lần đầu tiên)

```python
def mc_policy_evaluation(env, policy, episodes, gamma=0.99):
    V = defaultdict(float)
    counts = defaultdict(int)
    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for t, ((s, _, _), G) in enumerate(zip(trajectory, returns)):
            if s in seen:
                continue
            seen.add(s)
            counts[s] += 1
            V[s] += (G - V[s]) / counts[s]
    return V
```

三行完成核心工作: lần đầu tiên truy cập 标记状态, tăng số lượng, cập nhật giá trị trung bình hành trình.

### 第 4 步:同策略 ε-贪心 MC 控制(Bước 4: ε-贪心 MC kiểm soát)

```python
def mc_control(env, episodes, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    counts = defaultdict(lambda: {a: 0 for a in ACTIONS})

    def policy(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for (s, a, _), G in zip(trajectory, returns):
            if (s, a) in seen:
                continue
            seen.add((s, a))
            counts[s][a] += 1
            Q[s][a] += (G - Q[s][a]) / counts[s][a]
    return Q, policy
```

### 第 5 步: 与 DP 金标准比较(Bước 5: so sánh với tiêu chuẩn vàng DP)

Ước gì số lượng quay trở nên vô hạn, của bạn $V^\pi$Trong thực tế, 4×4 网格世界运行 50.000 循环, có thể làm cho ước tính và DP 答案相差不超过 `~0.1`

## 常见陷(Thân thủng)

- **无限回合。**MC 要求回合*终止*──如果策略可能无限循环,设置 `max_steps`Ưu điểm,并将触顶视为隐含失败──网络世界中的随机策略经常超时,这是正常的,只需确保统计方式正确──
- **方差。**MC sử dụng toàn bộ báo cáo.$V(s_0)$同幅度变化──TD 方法 (第 04 课) thông qua tự nâng giảm方差──
- **状态覆盖。**Trong khi đó, ông chỉ có thể thử một động tác. Ông phải khám phá, có thể sử dụng ý-động.
- **非平稳策略。**Nếu $\pi$发生变化 (如 MC 控制),旧回报来自不同策略──常数 α 的 MC có thể xử lý,样本平均 MC 则不能──
- **离策略重要性采样。**权重 $\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆炸.

## 实际应用( Sử dụng nó)

2026 年蒙特卡洛方法的用途:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) thông qua $n$步回报或广义优势估计 (Generalized Advantage Estimation, GAE), trong đơn giản MC (complete return) và đơn giản TD (单步自举) giữa các giá trị.

## 交付成果(Ship It)

保存为 `outputs/skill-mc-evaluator.md`- Có thể là:

```markdown
---
name: mc-evaluator
description: 通过蒙特卡洛轨迹评估策略，生成收敛报告，并在可用时与 DP 比较。
version: 1.0.0
phase: 9
lesson: 3
tags: [rl, monte-carlo, evaluation]
---

给定一个环境（按回合运行，提供 reset+step API）和一个策略，输出：

1. 方法。首次访问还是每次访问 MC，并说明理由。
2. 回合预算。目标回合数、方差诊断、预期标准误差。
3. 探索计划。ε 调度（如需要）或探索性起点。
4. 金标准比较。表格任务使用 DP 最优 V*；否则使用 Q 学习 / PPO 基线提供的界。
5. 终止检查。最大步数限制、超时、非终止轨迹的处理方式。

没有有限时域上限时，拒绝对非回合式任务运行 MC。对于表格任务，每个状态不足 100 个回合时拒绝报告 V^π 估计。将动作方差为零的策略标记为探索风险。
```

## 练习(Các bài tập)

1. **简单。**Trong 4×4 网格 trên thế giới thực hiện trung bình theo dõi chiến lược lần đầu tiên MC đánh giá ;; chạy 10.000 回合, vẽ $V(0,0)$随着曲线 biến đổi số,并与 DP 答案比较.
2. **中等。**取 $\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较20,000 回合后的平均回报──曲线是什么形状?偏差方差权衡体现在在哪里?
3. **困难。**通过重要性采样实现*离策略* MC:在均随机策略 $\mu$ Thu thập dữ liệu, ước tính xác định chiến lược tốt nhất $\pi$của $V^\pi$◊ So sánh bình thường IS ̊ từng quyết định IS ̊加权 IS ̊ loại hình nào là thấp nhất?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛（Monte Carlo） | “随机采样” | 对来自分布的独立同分布样本取平均以估计期望。 |
| 回报（Return）$G_t$ | “未来奖励” | 从步骤 $t$ 到回合结束的折扣奖励总和：$\sum_{k\ge 0} \gamma^k r_{t+k+1}$。 |
| 首次访问 MC（First-visit MC） | “每个状态只计一次” | 只有回合中的首次访问对价值估计有贡献。 |
| 每次访问 MC（Every-visit MC） | “使用所有访问” | 每次访问都计入，有限样本下略有偏差，极限下一致，且样本效率更高。 |
| ε-贪心（ε-greedy） | “探索噪声” | 以概率 $1-\epsilon$ 选贪心动作，以概率 $\epsilon$ 选随机动作。 |
| 重要性采样（Importance Sampling） | “纠正从错误分布采样的影响” | 用 $\pi(a \mid s)/\mu(a \mid s)$ 的乘积对回报重新加权，从 $\mu$ 的数据估计 $V^\pi$。 |
| 同策略（On-policy） | “从自己的数据学习” | 目标策略 = 行为策略。例如普通 MC、PPO、SARSA。 |
| 离策略（Off-policy） | “从别人的数据学习” | 目标策略 ≠ 行为策略。例如重要性采样 MC、Q 学习、DQN。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf): 经典论述──
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726): lần đầu tiên và phân tích của mỗi lần thăm.
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf): Từ chiến lược MC với sự khác biệt kiểm soát.
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)现代低方差 là một thiết bị đánh giá.
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343): lần đầu tiên thực hiện bằng chứng cho thấy MC/TD tự mình đối với  nhận đến siêu nhân cấp, là giai đoạn cuối của phần đầu tiên của tất cả các chương trình.
