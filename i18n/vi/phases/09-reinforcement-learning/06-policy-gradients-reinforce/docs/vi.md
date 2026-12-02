# 策略梯度: từ零实现 REINFORCE(Công trình chính sách  REINFORCE từ đầu)

> Không đánh giá giá giá trị, mà là chiến lược tham số hóa trực tiếp, tính toán kỳ vọng về tỷ lệ, theo hướng tăng lên.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Q 学习和 DQN 参数化 là hàm * giá trị* , thông qua `argmax Q`选择动作──This đối với động tác phân chia và trạng thái phân chia có thể áp dụng──but động tác连续时`argmax`?), hoặc cần theo chiến lược`argmax`Thiên sinh là xác định), thực hành này đã không phù hợp.

策略梯度(Politics Gradient) biến đổi thành参数化*策略*。$\pi_\theta(a \mid s)$                                                                                                                                                                                                                                                              $\theta$n độ, dọc theo hướng nâng cấp n không có`argmax`Không có lời đề nghị nào, chỉ là đối với$J(\theta) = \mathbb E_{\pi_\theta}[G]$Làm thang lên...

REINFORCE 定理 ((Williams, 1992) giải thích thang này có thể tính:$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报, mỗi bước nhân $\nabla \log \pi_\theta(a \mid s)$, lấy trung bình, làm thang lên, hoàn thành.

Tất cả các mô hình ngôn ngữ lớn năm 2026 đều có thuật toán học mạnh, bao gồm PPO、DPO、GRPO, đều là cải tiến của REINFORCE.

## 概念(The Concept)

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**Đối với bất cứ điều gì$\theta$Chiến lược số hóa$\pi_\theta$- Có thể là:

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

Trong số đó $G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$là từ bước $t$开始的折扣回报──期望针对 $\pi_\theta$采样完整轨迹 $\tau$

**证明很短。**đối với kỳ vọng $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$,即对数导数技巧 (Log-derivative Trick) 将其分解为$\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$                                                                                                                                                                                                                                                              

**方差缩减技巧。**Sự khác biệt rất lớn giữa lực lượng lực lượng lực lượng và lực lượng lực lượng.$\nabla \log \pi$Có tiếng ồn, hai thứ gấp tiếng ồn lớn hơn.

1. **减去基线（Baseline Subtraction）。**用 $G_t - b(s_t)$替换 $G_t$,基线 $b(s_t)$Chỉ cần không phụ thuộc$a_t$Đó là vì.$\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$, vì vậy vẫn không có sự thiên vị.$b(s_t) = \hat{V}(s_t)$, Từ đó nhận được diễn viên 评论家  Đạo diễn-Critic) phương pháp 第 07 课)
2. **后续回报（Reward-to-go）。**用 $\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换 $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$❖ Đối với động tác nhất định, chỉ có tương lai trở lại liên quan; phần thưởng quá khứ chỉ đóng góp âm thanh trung bình không.

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

Đó là sự tăng cường của A2C (đọc 07 课) và PPO (đọc 08 课)

**Softmax 策略参数化。**离散动作的标准选择是:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

Trong số đó $f_\theta$là cho mỗi động tác xuất số lượng bất kỳ mạng thần kinh.

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

Số lượng hành động được thực hiện giảm giá trị mong đợi dưới chiến lược.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$$\nabla \log N(a; \mu, \sigma)$Có biểu hiện kết thúc. Đó là cơ sở của SAC trong giai đoạn 9 · 07

```figure
policy-gradient-landscape
```

## 动手实现(Construit It)

### 第 1 步:softmax 策略网络(Bước 1: softmax mạng chính sách)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

表格环境使用线性策略, mỗi động tác một权重向量──Atari 则换为CNN,保留软max 输出头──

### 第2 步:采样与对数概率 (Phase 2: lấy mẫu và xác suất ghi chép)

```python
def sample_action(probs, rng):
    x = rng.random()
    cum = 0
    for a, p in enumerate(probs):
        cum += p
        if x <= cum:
            return a
    return len(probs) - 1

def log_prob(probs, a):
    return log(probs[a] + 1e-12)
```

### 第 3 步:执行轨迹并记录对数概率(Bước 3: triển khai với các bản thám tử ghi lại)

```python
def rollout(theta, env, rng, gamma):
    trajectory = []
    s = env.reset()
    while not done:
        logits = policy_logits(theta, s)
        probs = softmax(logits)
        a = sample_action(probs, rng)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r, probs))
        s = s_next
    return trajectory
```

### 第 4 步: REINFORCE 更新(Bước 4: REINFORCE cập nhật)

```python
def reinforce_step(theta, trajectory, gamma, lr, baseline=0.0):
    returns = compute_returns(trajectory, gamma)
    for (s, a, _, probs), G in zip(trajectory, returns):
        advantage = G - baseline
        grad_log_pi_a = [-p for p in probs]
        grad_log_pi_a[a] += 1.0
        for i in range(N_ACTIONS):
            for j in range(len(s)):
                theta[i][j] += lr * advantage * grad_log_pi_a[i] * s[j]
```

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$,即 $a$Các mô hình khác nhau của mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô mô mô mô mô mô mô mô mô hình mô mô mô mô mô mô hình mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô

### 第 5 步:基线(Step 5: đường cơ sở)

Đối với một số cuộc họp gần đây$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回合收──将基线升级为学习到的 $\hat{V}(s)$, đã có được diễn viên  bình luận viên phương pháp.

## 常见陷(Thân thủng)

- **梯度爆炸。**Câu chuyện có thể rất lớn.$\nabla \log \pi$Trước, luôn luôn trong hàng sẽ$G$归一化至`~N(0, 1)`
- **熵坍缩（Entropy Collapse）。**Chiến lược quá sớm nhận được cho động thái gần như xác định, ngừng tìm kiếm và mắc kẹt.$\beta \cdot H(\pi(\cdot \mid s))$
- **高方差。**Thông thường REINFORCE  cần hàng ngàn vòng hợp.
- **样本效率低。**Chính sách này có nghĩa là mỗi chuyển đổi được cập nhật một lần và bỏ rơi.
- **非平稳梯度。**100 个回合前的相同梯度使用的是旧的$\pi$, vì vậy phương pháp chiến lược mỗi vài đường ray được cập nhật.
- **信用分配。**Không sử dụng các báo cáo tiếp theo, đã được trao giải cho các phần thưởng.

## 实际应用( Sử dụng nó)

Năm 2026 rất ít hoạt động trực tiếp REINFORCE, nhưng các công thức của nó không ở đâu cả:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

Khi bạn thấy trong bản thảo huấn luyện năm 2026`loss = -advantage * log_prob`, đây là BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA BÁY CỦA CỦA BÁY CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA CỦA C CỦA CỦA C CỦA CỦA C C CỦA C C C CỦA C CỦA C C CỦA C C CỦA C CỦA C C C C CỦ CỦ C C C C CỦ C C CỦ C CỦ C C C C CỦ C C C CỦ C C C C C CỦ C K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K K

## 交付成果(Ship It)

保存为 `outputs/skill-policy-gradient-trainer.md`- Có thể là:

```markdown
---
name: policy-gradient-trainer
description: 为给定任务生成 REINFORCE / 演员—评论家 / PPO 训练配置，并诊断方差问题。
version: 1.0.0
phase: 9
lesson: 6
tags: [rl, policy-gradient, reinforce]
---

给定环境（离散 / 连续动作、时域、奖励统计），输出：

1. 策略输出头。Softmax（离散）或高斯（连续），并给出参数量。
2. 基线。无基线（普通版本）、运行均值、学习得到的 `V̂(s)`，或 A2C 评论家。
3. 方差控制。默认启用后续回报，给出回报归一化与梯度裁剪值。
4. 熵奖励。系数 β 及衰减调度。
5. 批量大小。每次更新的回合数，以及同策略数据新鲜度约定。

时域超过 500 步时，拒绝使用无基线 REINFORCE。拒绝为连续动作控制使用 softmax 输出头。若 `β = 0` 且观测到策略熵 < 0.1，将该运行标记为熵坍缩。
```

## 练习(Các bài tập)

1. **简单。**Sử dụng đường tính mềmmax 策略, trong 4×4 网格世界实现 REINFORCE。无基线训练 1,000 个回合──绘制学习曲线,衡量方差(回报标准差)。
2. **中等。**加入运行平均值基线后再训练, so sánh với phiên bản thông thường hiệu quả mẫu và tỷ lệ差.
3. **困难。**加入奖励 $\beta \cdot H(\pi)$,扫描 $\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$, vẽ lại kết quả và chiến lược ── điểm trung tâm tốt nhất của nhiệm vụ này là ở đâu?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略梯度（Policy Gradient） | “直接训练策略” | $\nabla J(\theta) = \mathbb{E}[G \cdot \nabla \log \pi_\theta(a \mid s)]$；由对数导数技巧推导。 |
| REINFORCE | “最早的策略梯度算法” | Williams（1992）；蒙特卡洛回报乘以对数策略梯度。 |
| 对数导数技巧（Log-derivative Trick） | “得分函数估计器” | $\nabla P(\tau;\theta) = P(\tau;\theta) \cdot \nabla \log P(\tau;\theta)$；使期望的梯度可计算。 |
| 基线（Baseline） | “方差缩减” | 从 $G$ 中减去任意 $b(s)$；因 $\mathbb{E}[b \cdot \nabla \log \pi] = 0$ 而保持无偏。 |
| 后续回报（Reward-to-go） | “只计未来回报” | 用 $G_t^{\text{from } t}$ 而非完整 $G_0$；正确且方差更低。 |
| 熵奖励（Entropy Bonus） | “鼓励探索” | $+\beta \cdot H(\pi(\cdot \mid s))$ 项防止策略坍缩。 |
| 同策略（On-policy） | “用刚看到的数据训练” | 梯度期望基于当前策略，不能直接复用旧数据。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = G(s, a) - V(s)$；带基线 REINFORCE 用来相乘的有符号量。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696):REINFORCE 原始论文──
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): chứa hàm gần nhất của phương pháp hiện đại
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf): Teach材讲解。
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html):清晰的教学讲解,附 PyTorch 代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf): 方差缩减与自然梯度视角,连接 REINFORCE 和信赖域方法家族(TRPO、PPO)
