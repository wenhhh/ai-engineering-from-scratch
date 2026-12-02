# 马尔可夫 quy trình quyết định, tình trạng, động tác và phần thưởng

> Quá trình quyết định của Markov (MDP) gồm 5 phần: trạng thái, động tác, chuyển động, thưởng và giảm giá.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（概率与分布），阶段 2 · 01（机器学习分类）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Bạn đang viết các mô hình game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game game

监督学习(Sự học được giám sát) cung cấp `(x, y)`样本对, yêu cầu bạn thích hợp hàm.强化学习 không cung cấp nhãn, chỉ cung cấp trạng thái liên tục.

 phải hình thành dòng dữ liệu này trước, để học từ đó. nhìn thấy những gì đã làm, những gì đã xảy ra sau đó, có nhiều kết quả tốt, phải trở thành đối tượng có thể đưa ra phân tích.

## 概念(The Concept)

![马尔可夫决策过程：状态、动作、转移、奖励、折扣因子](../assets/mdp.svg)

**五个组成对象。**

- **状态（State）** $S$Trong các game chơi cờ, trong các mô hình ngôn ngữ lớn là trên cùng văn bản cửa sổ (Context Window) và tất cả các ký ức.
- **动作（Action）** $A$: có thể chọn các hoạt động, như trên, dưới, trái, phải di chuyển, bước một bước, hoặc输出 một từ:
- **转移（Transition）** $P(s' \mid s, a)$: Định vị$s$和动作 $a$后,下一状态的分布──国际象棋中是确定性的,库存问题中是随机的,大语言模型解码中几乎确定──
- **奖励（Reward）** $R(s, a, s')$Ví dụ: chiến thắng = +1、 thất bại = -1, thu nhập giảm chi phí, hoặc số lượng tương tự trong GRPO.
- **折扣因子（Discount）** $\gamma \in [0, 1)$: Future Rewards đối với quyền trọng lượng của Current Rewards.$\gamma = 0.99$Đối với khoảng 100 bước trong phạm vi thời gian,$\gamma = 0.9$Đối với khoảng 10 bước.

**马尔可夫性质（Markov Property）** $P(s_{t+1} \mid s_t, a_t) = P(s_{t+1} \mid s_0, a_0, \ldots, s_t, a_t)$: tương lai chỉ phụ thuộc vào trạng thái hiện tại. Nếu không tồn tại,说明 trạng thái biểu hiện không hoàn chỉnh.

**策略与回报（Policies and Returns）。**策略 $\pi(a \mid s)$将状态映射为动作分布──回报 $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$Đóng giảm giá tổng cộng và giá trị của phần thưởng trong tương lai$V^\pi(s) = \mathbb{E}[G_t \mid s_t = s]$là trong chiến lược$\pi$Từ dưới$s$出发的期望回报──Q 值 $Q^\pi(s, a) = \mathbb{E}[G_t \mid s_t = s, a_t = a]$là từ động tác cụ thể bắt đầu kỳ vọng trở lại. Mỗi loại thuật toán học hóa học đều ước tính một trong hai, và theo đó cải tiến.$\pi$

**贝尔曼方程（Bellman Equations）。**Trong giai đoạn này tất cả nội dung đều sử dụng các phương trình không động điểm sau:

```math
\begin{aligned}
V^\pi(s) &= \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')] \\
Q^\pi(s, a) &= \sum_{s', r} P(s', r \mid s, a) [r + \gamma \sum_{a'} \pi(a' \mid s') Q^\pi(s', a')]
\end{aligned}
```

它们 sẽ mong đợi trả lại để chia rẽ phần thưởng của bước này  cộng với giá giảm giá của trạng thái đạt được, tạo thành mối quan hệ chuyển tiếp.

```figure
discount-horizon
```

## 动手实现(Construit It)

### 第 1 步: MDP xác định nhỏ (MDP xác định nhỏ)

Xây dựng một thế giới 4×4 网格世界:智能体 từ góc trái lên xuất phát, góc dưới phải cho điểm kết thúc, mỗi bước thưởng cho -1,动作集合 cho `{up, down, left, right}`参见 `code/main.py`

```python
GRID = 4
TERMINAL = (3, 3)
ACTIONS = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

def step(state, action):
    if state == TERMINAL:
        return state, 0.0, True
    dr, dc = ACTIONS[action]
    r, c = state
    nr = min(max(r + dr, 0), GRID - 1)
    nc = min(max(c + dc, 0), GRID - 1)
    return (nr, nc), -1.0, (nr, nc) == TERMINAL
```

五行就描述整个环境: định tính chuyển đổi, định hình từng bước trừng phạt,以及吸收终止状态.

### 第2 步:执行策略轨迹 (Phát 2: triển khai chính sách)

Chiến lược là hàm phân phối từ trạng thái đến động tác.

```python
def uniform_policy(state):
    return {a: 0.25 for a in ACTIONS}

def rollout(policy, max_steps=200):
    s, total, steps = (0, 0), 0.0, 0
    for _ in range(max_steps):
        a = sample(policy(s))
        s, r, done = step(s, a)
        total += r
        steps += 1
        if done:
            break
    return total, steps
```

Trong 4×4 này, trung bình trả về khoảng -60 đến -80; lợi nhuận tối ưu là -6(dọc theo đường ngắn nhất hướng xuống, hướng phải) ◊ toàn bộ công việc của giai đoạn 9 là giảm khoảng cách này.

### Bước 3: Thông qua phương pháp Berlin chính xác tính toán`V^π`(Bước 3: đánh giá chính xác của Bellman)

Đối với MDP nhỏ, phương trình Berlin là một phương trình đường dẫn.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in all_states()}
    while True:
        delta = 0.0
        for s in all_states():
            if s == TERMINAL:
                continue
            v = 0.0
            for a, pi_a in policy(s).items():
                s_next, r, _ = step(s, a)
                v += pi_a * (r + gamma * V[s_next])
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

Đây là thuật toán đầu tiên trong các phương pháp giảng dạy của Sutton và Barto, cũng là cơ sở lý thuyết của tất cả các phương pháp học tập mạnh mẽ tiếp theo.

### 第4 步:`γ`là có ý nghĩa vật lý của siêu参数(Bước 4: một siêu tham số có ý nghĩa)

Có hiệu quả trong thời gian$1 / (1 - \gamma)$$\gamma = 0.9$→ 10 步;$\gamma = 0.99$→ 100 步;$\gamma = 0.999$→ 1000 步──

过低会让智能体只顾眼前;过高则使信用分配 (Credit Assignment) 噪音增加, vì nhiều bước đầu tiên cùng tác động đến phần thưởng trong tương lai xa hơn.$\gamma = 1$, vì 回合短且有界―― kiểm soát nhiệm vụ sử dụng `0.95–0.99`,长时域策略游戏使用 `0.999`

## 常见陷(Thân thủng)

- **非马尔可夫状态。**Nếu quyết định cần gần đây3次观测, trạng thái就不能只有当前观测── giải pháp:堆叠(Atari 上的DQN 堆叠 4 ), hoặc sử dụng trạng thái vòng lặp(对观测应用LSTM/GRU)。
- **稀疏奖励（Sparse Rewards）。**Trong không gian trạng thái lớn, chỉ trong chiến thắng, trao thưởng gần như không thể học được chiến lược.
- **奖励投机（Reward Hacking）。**优化代理奖励往往会产生异常行为――OpenAI's racket boat智能体不断转圈收集道具,而不完成比赛――必需根据目标结果定义奖励,而不是根据替代指标――
- **折扣因子设定错误。**无限时域任务中使用 $\gamma = 1$Sẽ làm cho tất cả giá trị trở nên vô hạn lớn.$\gamma < 1$Đến đây.
- **奖励尺度（Reward Scale）。**{+100, -100} Với {+1, -1} đối phó với các chiến lược tối ưu nhất, nhưng mang lại sự khác biệt về độ cao.`[-1, 1]`

## 实际应用( Sử dụng nó)

Trong năm 2026                                                                                                                                                                                                                                                             

| 场景 | 状态 | 动作 | 奖励 | γ |
|-----------|-------|--------|--------|---|
| 控制（移动、操作） | 关节角度 + 速度 | 连续力矩 | 按任务塑形 | 0.99 |
| 游戏（国际象棋、围棋、扑克） | 棋盘 + 历史 | 合法走法 | 胜利=+1 / 失败=-1 | 1.0（有限时域） |
| 库存 / 定价 | 库存 + 需求 | 订货量 | 收入 - 成本 | 0.95 |
| 大语言模型的 RLHF | 上下文词元 | 下一个词元 | 结束时奖励模型评分 | 1.0（每回合约 200 个词元） |
| 用于推理过程的 GRPO | 提示词 + 部分回答 | 下一个词元 | 结束时验证器给出 0/1 | 1.0 |

 viết ra bất kỳ vòng tròn luyện tập nào trước khi viết ra 5 thành phần này.

## 交付成果(Ship It)

保存为 `outputs/skill-mdp-modeler.md`- Có thể là:

```markdown
---
name: mdp-modeler
description: 根据任务描述生成马尔可夫决策过程规范，并在训练前标出建模风险。
version: 1.0.0
phase: 9
lesson: 1
tags: [rl, mdp, modeling]
---

给定一个任务（控制 / 游戏 / 推荐 / 大语言模型微调），输出：

1. 状态。给出精确的特征向量或张量规范，论证马尔可夫性质。
2. 动作。给出离散集合或连续范围，以及维度。
3. 转移。说明是确定性的、具有已知模型的随机转移，还是仅可采样。
4. 奖励。给出函数与来源，区分稀疏奖励与塑形奖励、终止奖励与逐步奖励。
5. 折扣因子。给出数值，并解释所选时域的依据。

如果状态不满足马尔可夫性质，且未明确说明采用帧堆叠或循环状态，则拒绝交付该 MDP。拒绝任何未按目标结果定义的奖励。标出无限时域任务中的任何 `γ ≥ 1.0`。若奖励范围超过典型单步奖励的 100 倍，标记为潜在的梯度爆炸来源。
```

## 练习(Các bài tập)

1. **简单。**Trong `code/main.py`Trung thực hiện 4×4 网格世界和随机策略轨迹──运行 10,000 回合, báo cáo 报报的平均值与标准差,并与优回报(-6)
2. **中等。**Đối với các phương pháp khác nhau$\gamma \in \lbrace 0.5, 0.9, 0.99 \rbrace$,运行 `policy_evaluation` sẽ riêng của mình `V`打印为4×4网格, giải thích tại sao $\gamma$Tăng giá trị của trạng thái gần kết thúc tăng nhanh hơn.
3. **困难。**将网格世界变为随机环境: mỗi động tác theo tỷ lệ$p = 0.1$滑向相邻方向──重新评估均策略──`V[start]`变好还是变差? Tại sao?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫决策过程（MDP） | “强化学习问题设定” | 满足马尔可夫性质的元组 $(S, A, P, R, \gamma)$。 |
| 状态（State） | “智能体看到什么” | 在所选策略类下描述未来动态的充分统计量。 |
| 策略（Policy） | “智能体的行为” | 条件分布 $\pi(a \mid s)$ 或确定性映射 $s \to a$。 |
| 回报（Return） | “总奖励” | 从当前步骤起的折扣总和 $\sum \gamma^t r_t$。 |
| 价值（Value） | “状态有多好” | 在 $\pi$ 下从 $s$ 出发的期望回报。 |
| 动作价值（Q-value） | “动作有多好” | 在 $\pi$ 下从 $s$ 出发、首个动作取 $a$ 时的期望回报。 |
| 贝尔曼方程（Bellman Equation） | “动态规划递推” | 将价值 / Q 值分解为单步奖励与后继状态折扣价值之和的不动点关系。 |
| 折扣因子（Discount）$\gamma$ | “未来与当前的权衡” | 远期奖励的几何权重；有效时域为 $\approx 1/(1-\gamma)$。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sutton 与 Barto（2018）：《强化学习导论》，第 2 版](http://incompleteideas.net/book/RLbook2020.pdf)Chương 3: MDP và phương pháp của Bêrman; Chương 1: Giải thích giả thuyết thưởng, nó là cơ sở của mỗi bài học tiếp theo.
- [Bellman（1957）：《动态规划》](https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming): Nguồn của phương trình Berlin:
- [OpenAI Spinning Up：第 1 部分，关键概念](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)Từ góc độ sâu sắc:
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887): Quảng cáo về MDP và phương pháp tìm kiếm giải pháp chính xác trong lĩnh vực đào tạo.
- [Littman（1996）：《序贯决策算法》（博士论文）](https://cs.brown.edu/media/filer_public/d1/a6/d1a6f66a-289a-4b81-9596-417114843489/littman.pdf): Chi tiết giới thiệu MDP như thế nào là một ví dụ đặc biệt về lập kế hoạch động thái
