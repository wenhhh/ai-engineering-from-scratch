# 动态规划:策略代与价值代(Dynamic Programming  Chính sách lặp lại & giá trị lặp lại)

> 动态规划(Dynamic Programming,DP)就像提前知道答案线索的强化学习: chuyển động hàm và hàm thưởng đã được cho, chỉ cần lặp lại phương pháp 代贝尔曼, cho đến khi $V$Hoặc$\pi$Không thay đổi nữa. Nó là tất cả các phương pháp dựa trên phương pháp cố gắng gần gũi với cơ sở.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Bạn có một mô hình đã biết MDP, có thể truy vấn bất kỳ trạng thái động tác đối với$P(s' \mid s, a)$和 $R(s, a, s')$◊ Quản lý kho biết nhu cầu phân bố, game có độ chuyển động xác định, mạng chỉ cần bốn dòng Python.

Không có mô hình强化学习(RL miễn mô hình), như Q 学习、PPO 和 REINFORCE, là vì không có mô hình, chỉ có thể thiết kế từ môi trường. Nhưng khi có mô hình, động thái lập kế hoạch cung cấp nhanh hơn, tốt hơn phương pháp. Bellman thiết kế những phương pháp này vào năm 1957, cho đến nay chúng vẫn xác định các tiêu chuẩn chính xác: người ta nói rằng chiến lược tốt nhất của MDP này, trong khi đó, chỉ là chiến lược trả về DP.

Năm 2026 vẫn cần chúng, có ba lý do. Thứ nhất, 强化学习研究中的表格环境(GridWorld、FrozenLake、CliffWalking) đều sử dụng DP 求得作为金标准策略.$V^{\ast}(s_0)$Phân tích của các nghiên cứu về các nghiên cứu về các phương pháp học tập và các phương pháp lập kế hoạch, bao gồm tìm kiếm cây Monte Carlo, MCTS) ✓ AlphaZero tìm kiếm và giai đoạn 9 · 10 của các nghiên cứu về các phương pháp học tập dựa trên mô hình, đều đang học hoặc được cung cấp trên mô hình được cung cấp.

## 概念(The Concept)

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**交替执行两个步骤,直到策略不再改变.

1. * đánh giá:* 给定策略 $\pi$,反复应用 $V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$, cho đến khi nhận, nhận được $V^\pi$
2. *改进:* 给定 $V^\pi$,令 $\pi$ trở nên đối với $V^\pi$Chiến lược tham lam:$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$

收有保证, vì (a) Mỗi lần cải tiến hoặc giữ $\pi$Không thay đổi, phải làm cho một số trạng thái $V^\pi$严格增加; b) Không gian của định tính chiến lược là giới hạn.

**价值迭代（Value Iteration）。**Để đánh giá và cải tiến kết hợp với một vòng quét, áp dụng phương pháp Berlin* tối ưu*:

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

重复执行 đến $\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$                                                                                                                                                                                                                                                              

**广义策略迭代（Generalized Policy Iteration，GPI）。**Đây là một khuôn khổ hiểu biết thống nhất. Các hàm giá trị và chiến lược thúc đẩy lẫn nhau; bất kỳ phương pháp nào làm cho hai phương pháp này có xu hướng phù hợp với nhau, chẳng hạn như các phương pháp thay đổi giá trị, thay đổi, thay đổi, học hỏi, diễn viên, cách bình luận và PPO, đều là những ví dụ về GPI.

**为什么 $\gamma < 1$ 很重要。**Các tính toán của Berlin nằm ở mức độ cao nhất.$\gamma$- 压缩映射:$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$                                                                                                                                                                                                                                                              $\gamma < 1$Để mất bảo đảm này, cần giới hạn thời gian hoặc hấp thụ kết thúc trạng thái.

```figure
value-iteration-gamma
```

## 动手实现(Construit It)

### 第 1 步:构建网格世界 MDP模型(Bước 1: xây dựng mô hình MDP GridWorld)

沿用第01 课的4×4 网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向──

```python
SLIP = 0.1

def transitions(state, action):
    if state == TERMINAL:
        return [(state, 0.0, 1.0)]
    outcomes = []
    for direction, prob in action_probs(action):
        outcomes.append((apply_move(state, direction), -1.0, prob))
    return outcomes
```

`transitions(s, a)` quay lại `(s', r, p)`列表──这是完整模型──

### 第 2 步:策略评估(Bước 2: đánh giá chính sách)

给定策略 `π(s) = {action: prob}`, 代贝尔曼方程, cho đến khi $V$Không biến đổi:

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = sum(pi_a * sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a))
                   for a, pi_a in policy(s).items())
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

### 第 3 步:策略改进 (Phát 3: cải thiện chính sách)

sẽ$\pi$替换为相对 $V$n n n n n n n n n n n n n n n n n n n n n n n n n$\pi$Không thay đổi, rồi sẽ trở lại kết quả, vì đã đạt được điểm tốt nhất.

```python
def policy_improvement(V, gamma=0.99):
    new_policy = {}
    for s in states():
        best_a = max(
            ACTIONS,
            key=lambda a: sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a)),
        )
        new_policy[s] = best_a
    return new_policy
```

### 第 4 步:组合两个步骤(Bước 4: Thâu chúng lại với nhau)

```python
def policy_iteration(gamma=0.99):
    policy = {s: "up" for s in states()}   # arbitrary start
    for _ in range(100):
        V = policy_evaluation(lambda s: {policy[s]: 1.0}, gamma)
        new_policy = policy_improvement(V, gamma)
        if new_policy == policy:
            return V, policy
        policy = new_policy
```

Trong 4×4 格格中 thường chỉ cần 46 lần bên ngoài 代即可收──输出 $V^{\ast}(0,0) \approx -6$, cũng như một chiến lược giảm nghiêm ngặt số bước dư.

### 第 5 步:价值代,单循环版本(Bước 5: lặp lại giá trị)

```python
def value_iteration(gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = max(sum(p * (r + gamma * V[s_prime])
                       for s_prime, r, p in transitions(s, a))
                   for a in ACTIONS)
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            break
    policy = policy_improvement(V, gamma)
    return V, policy
```

Không động điểm giống nhau,代码更少.

## 常见陷(Thân thủng)

- **忘记处理终止状态。**Khi ứng dụng trạng thái hấp thụ được cập nhật, vẫn sẽ chọn một động tác không hoạt động tốt nhất.`if s == terminal: V[s] = 0` tiến hành bảo vệ.
- **上确界范数与 L2 收敛。**Sử dụng `max |V_new - V|`, chứ không phải giá trị trung bình.
- **原地更新与同步更新。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `V[s]`(Gauss-Seidel) 比使用独立的`V_new`字典(Jacobi)收更快──生产代码使用原地更新──
- **策略中的并列值。**Nếu hai động tác có cùng giá trị Q,`argmax`Mỗi vòng có thể sử dụng các phương pháp xử lý bình diện khác nhau, để làm cho chiến lược ổn định kiểm tra quay lại và tản động.
- **状态空间爆炸。**DP độ phức tạp của mỗi vòng quét là $O(\lvert S \rvert \cdot \lvert A \rvert)$, phù hợp với tối đa khoảng 107 trạng thái.

## 实际应用( Sử dụng nó)

Năm 2026, DP là một đường cơ bản chính xác, cũng là một vòng lặp nội tầng của lập trình viên:

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

Mỗi khi ai đó nói  tối ưu giá trị hàm , nghĩa là DP của không động điểm ── trong bài viết thấy $V^{\ast}$Hoặc$Q^{\ast}$时,就想想这个循环.

## 交付成果(Ship It)

保存为 `outputs/skill-dp-solver.md`- Có thể là:

```markdown
---
name: dp-solver
description: 通过策略迭代或价值迭代精确求解小型表格 MDP，并报告收敛行为。
version: 1.0.0
phase: 9
lesson: 2
tags: [rl, dynamic-programming, bellman]
---

给定模型已知的 MDP，输出：

1. 选择。采用策略迭代还是价值迭代，结合 |S|、|A|、γ 说明理由。
2. 初始化。给出 V_0、初始策略，以及收敛对初始化的敏感性。
3. 停止条件。给出上确界范数容差 ε 和预计扫描轮数。
4. 验证。精确计算 V*(s_0)，并提取贪心策略。
5. 用途。说明如何用这一基线调试或评估基于采样的方法。

拒绝在超过 10⁷ 个状态的空间上运行 DP。没有上确界范数检查时，拒绝声称已收敛。将无限时域任务中的任何 γ ≥ 1 标记为违反收敛保证。
```

## 练习(Các bài tập)

1. **简单。**Trong 4×4 网格世界中取 $\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代──需要多少轮扫描才满足 $\max \lvert \Delta V \rvert < 10^{-6}$? sẽ$V^{\ast}$打印为4×4 网格──
2. **中等。**Trong thế giới, tỷ lệ chuyển động`0.1`(■) Số lần quét thống kê, thời gian thực và cuối cùng$V^{\ast}(0,0)$ loại nào theo thời gian đo lường thu nhập nhanh hơn theo thời gian thực tế?
3. **困难。**构建修改策略代: đánh giá 时只扫描$k$轮, thay vì 代至收对$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$ vẽ$V^{\ast}(0,0)$误差随$k$Chuyện thay đổi: Chuyện này cho thấy sự cân bằng giữa đánh giá và cải tiến như thế nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf): Chiến lược và giá trị
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html):严格讨论压缩映射论证。
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887): sửa đổi chiến lược và phân tích
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/): đầu tiên đề xuất chiến lược 代的论文──
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)Kết nối DP với gần như DP / độ sâu tập luyện, là cơ sở của mỗi lớp tiếp theo.
