# 时序差分:Q 学习与 SARSA(Khác biệt thời gian  Q-Learning & SARSA)

> Phương pháp Monte Carlo phải chờ vòng kết thúc. Thời gian khác biệt.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划），阶段 9 · 03（蒙特卡洛）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Phương pháp Monte Carlo hiệu quả, nhưng có hai yêu cầu đắt tiền: vòng quay phải kết thúc, và chỉ có trả lại cuối cùng cho đến khi hoàn thành mới được cập nhật. Nếu vòng quay dài 1.000 bước, MC sẽ phải chờ 1.000 bước để làm bất kỳ cập nhật nào.

动态规划恰好相反, sử dụng零方差的自举备备份, nhưng yêu cầu mô hình đã được biết:

时序差分学习取两者长度──由单次转移 $(s, a, r, s')$构造单步目标 $r + \gamma V(s')$,让 $V(s)$Nằm gần nó. Không cần mô hình, cũng không cần hoàn chỉnh vòng quay.$V$Sẽ đưa ra sự phân biệt, nhưng sự phân biệt thấp hơn MC, và từ bước đầu tiên là có thể được cập nhật trực tuyến.

Đây là tất cả các phương pháp học mạnh hiện đại, bao gồm DQN、A2C、PPO và SAC. Các nội dung tiếp theo của giai đoạn 9 đều nằm trong các bước đơn của bài học này.

## 概念(The Concept)

![Q 学习与 SARSA：离策略的最大值与同策略的 Q(s', a')](../assets/td.svg)

**V 的 TD(0) 更新：**

```math
V(s) \leftarrow V(s) + \alpha [r + \gamma V(s') - V(s)]
```

方括号中的量是 TD 误差 $\delta = r + \gamma V(s') - V(s)$, tương đương với MC trung $G_t - V(s_t)$                                                                                                                                                                                                                                                              $\alpha$满足 Robbins-Monro 条件($\sum \alpha = \infty$$\sum \alpha^2 < \infty$), và tất cả các trạng thái được truy cập vô hạn.

**Q 学习（Q-learning）。**Một cách để kiểm soát các chiến lược TD:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \max_{a'} Q(s', a') - Q(s, a)]
```

`max`假设 từ $s'$起执行*贪心*策略, bất kể智能体 thực sự thực hiện những động tác gì.$Q^{\ast}$〔Mnih 等(2015) sẽ được chuyển đổi thành Atari 上的深度 Q 学习(第 05 课) 』

**SARSA。**Một cách khác nhau:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma Q(s', a') - Q(s, a)]
```

Tên gọi của nó từ 元组$(s, a, r, s', a')$◊SARSA 使用智能体 下一步* thực tế* thực hiện động tác $a'$, thay vì tham lam`argmax` Nó nhận được các chiến lược đang được thực hiện $\pi$của $Q^\pi$;当 $\epsilon \to 0$时,极限为 $Q^{\ast}$

**悬崖行走中的差别。**Trong nhiệm vụ đi dốc cổ điển, 崖奖励 là -100──Q Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học Học$\epsilon \to 0$Trong thực tế, điều này rất quan trọng: Nếu triển khai vẫn đang được tìm kiếm, hành vi của SARSA sẽ được bảo trì tốt hơn.

**期望 SARSA（Expected SARSA）。**用 $Q(s', a')$Trong $\pi$Ước tính thay thế nó:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \sum_{a'} \pi(a' \mid s') Q(s', a') - Q(s, a)]
```

方差比SARSA thấp hơn, vì không cần采样$a'$, đồng thời giữ nguyên mục tiêu chiến lược.

**n 步 TD 与 TD(λ)。**chờ đợi $n$步再举,就能在 TD(0) và MC 之间插值.$n=1$là TD,$n=\infty$- Đúng vậy.$(1-\lambda)\lambda^{n-1}$Đối với tất cả mọi người$n$求加权平均──多数深度强化学习使用 3 đến 20 之间 $n$

```figure
qlearning-gridworld
```

## 动手实现(Construit It)

### 第 1 步:ε-贪心策略上的 SARSA(Step 1: SARSA về chính sách ε-贪心)

```python
def sarsa(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})

    def choose(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        s = env.reset()
        a = choose(s)
        while True:
            s_next, r, done = env.step(s, a)
            a_next = choose(s_next) if not done else None
            target = r + (gamma * Q[s_next][a_next] if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s, a = s_next, a_next
    return Q
```

八行完成──与 Q 学习的唯一区别是目标值那一行──

### 第 2 步:Q 学习(Bước 2: Học Q)

```python
def q_learning(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    for _ in range(episodes):
        s = env.reset()
        while True:
            a = choose(s, Q, epsilon)
            s_next, r, done = env.step(s, a)
            target = r + (gamma * max(Q[s_next].values()) if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s = s_next
    return Q
```

`max`Để giải thích mục tiêu và hành vi.

### 第 3 步:学习曲线(Bước 3: đường cong học tập)

Mỗi 100 vòng quay ghi lại trung bình trả lời.`code/main.py`của 4×4 网格世界中, cài đặt $\alpha=0.1, \epsilon=0.1$Trong khoảng 2.000 lần quay lại, hai người đã gần như đạt được điểm tốt nhất.

### 第 4 步:与 DP 真值比较(Bước 4: so sánh với DP thực)

运行价值代(第 02 课) nhận được $Q^{\ast}$, kiểm tra$\max_{s,a} \lvert Q_{\text{learned}}(s,a) - Q^{\ast}(s,a) \rvert$◊ Normal schema TD 智能体 在 4×4 网格世界运行后 10,000 回, lỗi应在 `~0.5`Trong

## 常见陷(Thân thủng)

- **初始 Q 值很重要。**乐观初始化 负奖励任务中取 $Q = 0$(Trong những năm gần đây, những người có thể tìm hiểu về những điều không thể hiểu được về những điều không thể hiểu được.
- **α 调度。**Không ổn định vấn đề có thể sử dụng số thường $\alpha$ giảm $\alpha_n = 1/n$理论上保证收, nhưng thực tế quá chậm;将 $\alpha$ cố định `[0.05, 0.3]`,并监控学习曲线──
- **ε 调度。**Từ giá trị cao hơn$\epsilon=1.0$) bắt đầu, giảm xuống$\epsilon=0.05$无限探索下极限贪心(Tâm tham trong giới hạn với khám phá vô hạn,GLIE)
- **Q 学习中的最大化偏差。** $Q$Có tiếng ồn,`max`算子上偏,导致高估──Hasselt's双Q学习(Double Q-learning,第05 课 DDQN 使用) sử dụng hai Q 表解决它──
- **不终止的回合。**TD  không cần thiết kết thúc trạng thái cũng có thể học, nhưng phải giới hạn số bước, hoặc xử lý chính xác khi chạm vào giới hạn trên.
- **状态哈希。**状态若为元组或张量,应使用可哈希键: dùng元组而非列表;浮点数元组应先舍入,而不是使用原始值──

## 实际应用( Sử dụng nó)

2026 năm TD 方法的应用版图:

| 任务 | 方法 | 原因 |
|------|--------|--------|
| 小型表格环境 | Q 学习 | 直接学习最优策略。 |
| 同策略安全关键任务 | SARSA / 期望 SARSA | 探索时更保守。 |
| 高维状态 | DQN（阶段 9 · 05） | 神经网络 Q 函数，配合回放和目标网络。 |
| 连续动作 | SAC / TD3（阶段 9 · 07） | 对 Q 网络执行 TD 更新，策略网络输出动作。 |
| 大语言模型强化学习（基于奖励模型） | PPO / GRPO（阶段 9 · 08、12） | 演员—评论家架构，使用 GAE 得到 TD 风格优势。 |
| 离线强化学习 | CQL / IQL（阶段 9 · 08） | 加入保守正则化的 Q 学习。 |

Trong bài báo năm 2026 được đề cập đến, có 9 thành phần là sự mở rộng của Q học tập hoặc SARSA.

## 交付成果(Ship It)

保存为 `outputs/skill-td-agent.md`- Có thể là:

```markdown
---
name: td-agent
description: 为表格或少量特征的强化学习任务选择 Q 学习、SARSA 或期望 SARSA。
version: 1.0.0
phase: 9
lesson: 4
tags: [rl, td-learning, q-learning, sarsa]
---

给定表格或少量特征的环境，输出：

1. 算法。Q 学习 / SARSA / 期望 SARSA / n 步变体。结合同策略与离策略区别和方差，用一句话说明理由。
2. 超参数。α、γ、ε 及衰减调度。
3. 初始化。Q_0 的值（乐观值或零）及理由。
4. 收敛诊断。目标学习曲线；若可用 DP，则检查 `|Q - Q*|`。
5. 部署注意事项。推理时探索将如何表现？是否需要 SARSA 的保守性？

拒绝将表格 TD 应用于超过 10⁶ 个状态的空间。没有最大化偏差警告时，拒绝交付 Q 学习智能体。标出训练全程将 ε 固定为 1.0 的智能体，因为它没有利用阶段。
```

## 练习(Các bài tập)

1. **简单。**Trong 4×4 网格世界中实现 Q 学习与 SARSA──运行 2,000 回合, vẽ đường cong học tập(每100 回合的平均回报)──谁收更快?
2. **中等。**构建悬崖行走环境(4×12, hành động cuối cùng悬崖,奖励 -100并重置到起点) ―― so sánh Q 学习和 SARSA的最终策略,分别截图展示路径──哪条更接近悬崖?
3. **困难。**实现双 Q 学习──在带噪声奖励的网格世界中(每步奖励加入 $\sigma=5$của cao tiếng ồn), hiển thị Q học tập rõ ràng cao đánh giá $V^{\ast}(0,0)$, còn 2 Q học sẽ không.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| TD 误差（TD Error） | “更新信号” | $\delta = r + \gamma V(s') - V(s)$，即自举残差。 |
| TD(0) | “单步 TD” | 每次转移后，仅使用下一状态的估计更新。 |
| Q 学习（Q-learning） | “离策略强化学习入门” | 对下一状态动作取 `max` 的 TD 更新；无论行为策略如何，都学习 $Q^{\ast}$。 |
| SARSA | “同策略 Q 学习” | 使用实际下一动作进行 TD 更新，学习当前 ε-贪心 π 的 $Q^\pi$。 |
| 期望 SARSA（Expected SARSA） | “低方差 SARSA” | 用 π 下的期望替代采样的 $a'$。 |
| GLIE | “正确的探索调度” | 无限探索下的极限贪心，是 Q 学习收敛所需条件。 |
| 自举（Bootstrapping） | “在目标中使用当前估计” | TD 与 MC 的区别所在，会引入偏差，但大幅降低方差。 |
| 最大化偏差（Maximization Bias） | “Q 学习高估” | 对有噪声估计取 `max` 会向上偏；双 Q 学习可修复。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Watkins 与 Dayan（1992）：Q 学习](https://link.springer.com/article/10.1007/BF00992698):原始论文及收证明。
- [Sutton 与 Barto（2018）：第 6 章，时序差分学习](http://incompleteideas.net/book/RLbook2020.pdf):TD(0) 、SARSA、Q 学习和期望 SARSA。
- [Hasselt（2010）：双 Q 学习](https://papers.nips.cc/paper_files/paper/2010/hash/091d584fced301b442654dd8c23b3fc9-Abstract.html):修复最大化偏差──
- [Seijen、Hasselt、Whiteson、Wiering（2009）：期望 SARSA 的理论与实证分析](https://ieeexplore.ieee.org/document/4927542):期望 SARSA 的动机──
- [Rummery 与 Niranjan（1994）：使用连接主义系统的在线 Q 学习](https://www.researchgate.net/publication/2500611_On-Line_Q-Learning_Using_Connectionist_Systems): đề xuất bài luận của SARSA, lúc đó được gọi là 修正连接主义 Q 学习──
- [Sutton 与 Barto（2018）：第 7 章，n 步自举](http://incompleteideas.net/book/RLbook2020.pdf):将 TD(0) 推广到 TD(n), kết nối Q 学习、资格迹及后来的 PPO 中的 GAE。
