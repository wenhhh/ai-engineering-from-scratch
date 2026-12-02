# 演员评论家:A2C 与 A3C(Nhân tích-Tác giả  A2C và A3C)

> REINFORCE 噪声很大──加入学习 $\hat{V}(s)$Các nhà phê bình,并 từ các bài báo, đã nhận được những ưu điểm tương tự và khác biệt thấp hơn nhiều. Đây là những người diễn viên.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Động lực thường có hiệu quả, nhưng không tốt.$G_t$Trong các vòng lặp khác nhau có thể khác nhau hơn 10 lần.$\nabla \log \pi$Một lần nữa, máy ước tính độ cao được nhận được cần hàng ngàn vòng, để để chiến lược di chuyển với một số lượng nhỏ DQN  cập nhật khoảng cách tương tự.

方差来自使用原始回报──减去基线 $b(s_t)$, nghĩa là hàm trạng thái bất kỳ, bao gồm giá trị học được, mong đợi sẽ không thay đổi, tỷ lệ khác biệt sẽ giảm.$\hat{V}(s_t)$   $\nabla \log \pi$相乘的量就是*优势(Lợi thế) *:

```math
A(s, a) = G - \hat{V}(s)
```

动作产生高于平均水平的回报就好,低于平均水平就差.带有学习型评论家的 REINFORCE就是*演员评论家*。评论家为演员提供低方差的教学信号.

## 概念(The Concept)

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$: chiến lược, thông qua các hoạt động, thông qua các chiến lược
- **评论家（Critic）** $V_\phi(s)$: ước tính xuất phát từ trạng thái kỳ vọng, thông qua tối thiểu hóa$(V_\phi(s) - \text{target})^2$训练――

**优势。**两种标准形式:

- *MC 优势:* $A_t = G_t - V_\phi(s_t)$Không có điểm khác biệt.
- *TD 优势:* $A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$有偏,因为使用 $V_\phi$, nhưng方差低得多──也称 *TD残差(TD RESTAL) * $\delta_t$

**n 步优势（n-step Advantage）。**Trong hai giá trị:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$là TD đơn thuần,$n = \infty$ MC──多数实现中 Atari 使用 $n = 5$,MuJoCo 上的 PPO 使用 $n = 2048$

**广义优势估计（Generalized Advantage Estimation，GAE）。**Schulman 等(2016) đề xuất đối với tất cả các ưu điểm làm chỉ số tăng quyền trung bình:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

Trong số đó $\lambda \in [0, 1]$$\lambda = 0$đối phó với TD(low方差、高偏差),$\lambda = 1$Đối phó với MC(高方差、无偏)$\lambda = 0.95$là giá trị mặc định của năm 2026; điều chỉnh nó cho đến khi sự khác biệt so với sự khác biệt đạt được cân bằng cần thiết.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**Từ $N$个并行环境各收集 $T$步,计算每步优势, cập nhật các diễn viên và nhà phê bình trên khối lượng hợp nhất, sau đó lặp lại.

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**Mnih 等(2016) đề xuất.$N$Mỗi đường làm việc chạy một môi trường. Mỗi đường làm việc dựa trên quỹ đạo của mình trên thang máy tính địa phương, được áp dụng lại với các bộ phận chia sẻ các tham số. Không cần phải trả lại để giảm bớt, vì các quỹ đạo khác nhau làm cho dữ liệu của đường làm việc liên quan. A3C chứng minh có thể được thực hiện trên quy mô lớn trên CPU.

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

Ba phần khác nhau là chiến lược giảm giá trị và phần thưởng.`c_v ~ 0.5``c_e ~ 0.01`Đó là giá trị khởi đầu cổ điển.

```figure
actor-critic
```

## 动手实现(Construit It)

### 第 1 步:评论家(Bước 1: một nhà phê bình)

Usage average error error (Mức độ lỗi bình phương trung bình, MSE)$V_\phi(s) = w \cdot \text{features}(s)$- Có thể là:

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

Trong môi trường biểu diễn, các nhà bình luận đã nhận được hàng trăm lượt truy cập.

### 第 2 步:n 步优势(Bước 2: lợi thế n- bước)

给定长度为 $T$Đường mòn, cũng như sử dụng cho cuối của tự động$V(s_T)$- Có thể là:

```python
def compute_advantages(rewards, values, gamma=0.99, lam=0.95, last_value=0.0):
    advantages = [0.0] * len(rewards)
    gae = 0.0
    for t in reversed(range(len(rewards))):
        next_v = values[t + 1] if t + 1 < len(values) else last_value
        delta = rewards[t] + gamma * next_v - values[t]
        gae = delta + gamma * lam * gae
        advantages[t] = gae
    returns = [a + v for a, v in zip(advantages, values)]
    return advantages, returns
```

`returns`là mục tiêu của nhà bình luận;`advantages`dùng để cùng$\nabla \log \pi$Tương tự như vậy.

### 第 3 步:组合更新(Bước 3: cập nhật kết hợp)

```python
for step_i, (x, a, _r, probs) in enumerate(traj):
    adv = advantages[step_i]
    target_v = returns[step_i]

    # critic
    critic_update(w, x, target_v, lr_v)

    # actor
    for i in range(N_ACTIONS):
        grad_logpi = (1.0 if i == a else 0.0) - probs[i]
        for j in range(N_FEAT):
            theta[i][j] += lr_a * adv * grad_logpi * x[j]
```

采用同策略方式,每条轨迹更新一次, diễn viên và nhà bình luận sử dụng tỷ lệ học độc lập.

### 第 4 步:并行化,A3C với A2C(Stage 4: song song)

- **A3C：** khởi động $N$个线程, từng hoạt động môi trường và truyền tải trước, thường xuyên chuyển hướng chia sẻ chủ chốt đẩy thang độ更新── chủ chốt không thêm khóa, cạnh tranh có thể chấp nhận, chỉ tăng tiếng ồn──
- **A2C：**Trong một quá trình$N$个环境实例,将观测堆叠为 `[N, obs_dim]`批量前向、批量反向传播──GPU sử dụng cao hơn, có độ xác định, cũng dễ phân tích hơn, là quy định tiêu chuẩn năm 2026──

Để dễ hiểu, toy code sử dụng một đường dây; biến đổi thành khối lượng A2C chỉ cần ba dòng numpy.

## 常见陷(Thân thủng)

- **演员梯度之前的评论家偏差。**评论家 nếu là ngẫu nhiên, cơ sở không có thông tin, tương đương với việc tập luyện trên tiếng ồn thanh thanh thanh thanh.
- **优势归一化。**Mỗi lô sẽ được phân tích thành giá trị trung bình 0, đơn vị tiêu chuẩn khác nhau, không tăng chi phí, nhưng có thể tập luyện ổn định đáng kể.
- **共享主干。**图像输入下, diễn viên và nhà bình luận sử dụng bộ chuyển hóa tính năng chia sẻ 独立输出头 共有特征可以同时受益于两种损失
- **同策略约定。**Mỗi dữ liệu của A2C chỉ có thể được cập nhật một lần.
- **熵坍缩。**Không có gì$c_e > 0$Khi chiến lược được cập nhật vài trăm lần, nó sẽ gần như xác định, và ngừng khám phá.
- **奖励尺度。**Ưu điểm phụ thuộc vào mức độ thưởng. Ưu điểm sẽ được kết hợp, ví dụ: tách ra các tiêu chuẩn khác nhau để làm cho mức độ của các nhiệm vụ khác nhau phù hợp.

## 实际应用( Sử dụng nó)

Năm 2026 rất ít người chọn A2C/A3C, nhưng các phương pháp tiếp theo đều đang cải tiến cấu trúc của chúng:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

Trong bài báo năm 2026 xem  ưu điểm, hãy nghĩ đến diễn viên bình luận

## 交付成果(Ship It)

保存为 `outputs/skill-actor-critic-trainer.md`- Có thể là:

```markdown
---
name: actor-critic-trainer
description: 为给定环境生成 A2C / A3C / GAE 配置，明确优势估计与损失权重。
version: 1.0.0
phase: 9
lesson: 7
tags: [rl, actor-critic, gae]
---

给定环境和计算预算，输出：

1. 并行方式。A2C（GPU 批量）或 A3C（CPU 异步），以及工作线程数。
2. 轨迹长度 T。每次更新、每个环境收集的步数。
3. 优势估计器。n 步或 GAE(λ)，明确 λ。
4. 损失权重。`c_v`（价值）、`c_e`（熵）、梯度裁剪。
5. 学习率。演员和评论家的学习率；若独立设置则分别给出。

时域超过 1000 的环境中，拒绝单工作线程 A2C，因为过度依赖同策略采样且太慢。没有优势归一化时拒绝交付。若 `c_e = 0` 且观测熵 < 0.1，标记为熵坍缩。
```

## 练习(Các bài tập)

1. **简单。**Trong 4×4 网格 trên thế giới, sử dụng MC 优势 $(G_t - V(s_t))$                                                                                                                                                                                                                                                              
2. **中等。**改用 TD còn lại 优势$(r + \gamma V(s') - V(s))$, đo lường lợi thế của từng lô hàng.
3. **困难。**实现 GAE(λ),扫描 $\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$, vẽ mối quan hệ giữa kết quả hoàn lại và hiệu quả mẫu.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 演员（Actor） | “策略网络” | $\pi_\theta(a \mid s)$，通过策略梯度更新。 |
| 评论家（Critic） | “价值网络” | $V_\phi(s)$，通过对回报 / TD 目标做 MSE 回归更新。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = Q(s, a) - V(s)$ 或其估计器，用来乘以 $\nabla \log \pi$。 |
| TD 残差（TD Residual） | “δ” | $\delta_t = r + \gamma V(s') - V(s)$；单步优势估计。 |
| 广义优势估计（GAE） | “插值旋钮” | n 步优势的指数加权和，由 $\lambda$ 参数化。 |
| 优势演员—评论家（A2C） | “同步演员—评论家” | 跨环境组成批量，每段轨迹做一次梯度更新。 |
| 异步优势演员—评论家（A3C） | “异步演员—评论家” | 工作线程向共享参数服务器推送梯度；原始论文的方法，2026 年较少使用。 |
| 自举（Bootstrap） | “在时域末端使用 V” | 截断轨迹，加上 $\gamma^n V(s_{t+n})$ 补足求和。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)A3C, ban đầu của các diễn viên
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)Đúng vậy.
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf): cơ sở lý thuyết;评论家为神经网络时,应结合第 9章的函数逼近阅读──
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561):带 V-trace 离策略修正的可扩展分布式演员评论家──
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)Đáng đọc: Cấp độ sản xuất A2C/PPO 
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms): Double Time Measure diễn viên 评论家分解的基础收结果──
