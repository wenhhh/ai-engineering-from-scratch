# 深度 Q 网络(Deep Q-Networks,DQN)

> Năm 2013, Mnih sử dụng hình ảnh nguyên thủy đào tạo đơn lẻ Q học tập mạng, trên 7 phiên bản Atari  chơi đánh bại tất cả các loại hình học tập mạnh mẽ thông minh cổ điển. Năm 2015 mở rộng đến 49 phiên bản và được xuất bản trên Nature, mở ra thời đại học mạnh mẽ sâu sắc.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Chữ hình ảnh của Atari có 210×160×3 = 100,800 tính năng. Chữ hình ảnh mạnh mẽ trong hàng ngàn trạng thái khó duy trì, nói cách khác là hàng tỷ.

Sau đó, giải pháp rõ ràng là sử dụng mạng thần kinh.$Q(s, a; \theta)$替代 Q 表――但这点只需要几十年才能实现――简单地把函数逼近用于 Q 学习,会在致命三要素 (Dang số 3 ) 下发散:函数逼近 + 自举 + 离策略学习――Mnih 等(2013、2015) đã tìm thấy ba kỹ thuật đào tạo ổn định:

1. **经验回放（Experience Replay）**消除转移间的相关性──
2. **目标网络（Target Network）**结自举目标──
3. **奖励裁剪（Reward Clipping）**统一梯度幅度──

DQN trên Atari lần đầu tiên làm cho cùng một cấu trúc, cùng một bộ siêu tham số xuất phát từ các mô hình gốc giải quyết một vài chục vấn đề kiểm soát.

## 概念(The Concept)

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**DQN 最小化神经 Q 函数 trên một bước TD 损失:

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$= 在线网络, từng bước qua thang độ xuống cập nhật.$\theta^-$= 目标网络,周期性从 $\theta$复制(约每10,000 步)$D$= 存储历史转移的回放缓冲区──

**按重要性排序的三个技巧：**

**经验回放。**用环形缓冲区保存 `~10⁶`条转移, mỗi bước tập trung đều theo thời gian theo một khối lượng nhỏ. Điều này phá vỡ mối liên hệ thời gian, vì liên tục gần như giống nhau; để mạng có thể lặp lại học tập hiếm có có phần thưởng chuyển; cũng loại bỏ liên quan của liên tục cấp độ cập nhật. Không có nó, chính sách trên mạng thần kinh TD trên Atari trên trên tập phát tán.

**目标网络。**Trong cả hai bên của phương trình Berlin sử dụng cùng một mạng .$Q(\cdot; \theta)$, sẽ làm cho mục tiêu di chuyển trong mỗi lần cập nhật, tương đương với  theo đuổi bản thân chạy .$Q(\cdot; \theta^-)$❖ Mỗi phần$C$步复制 $\theta \to \theta^-$, để trở lại mục tiêu trong hàng ngàn lần nâng cấp giữ vững.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$(DDPG、SAC sử dụng) là biến thể dễ dàng hơn.

**奖励裁剪。**Atari                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $\lbrace-1, 0, +1 \rbrace$, có thể ngăn chặn một số trò chơi kiểm soát độ  Không hợp lý trong nhiệm vụ quan trọng về mức độ thưởng; đối với chỉ tập trung vào số lượng tiêu cực, Atari có thể áp dụng 

**双重 DQN（Double DQN）。**Hasselt(2016) sửa sửa đổi tối đa hóa sự phân biệt: dùng trên mạng* chọn*动作, dùng trên mạng* đánh giá*动作。

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

Có thể thay thế trực tiếp, hiệu quả ổn định tốt hơn.

**其他改进（Rainbow，2017）：**优先回放(更多采样高 TD 误差转移) 、对偶架构(独立的$V(s)$和优势输出头) 声网络 (学习探索) 步回报 (N) 分布式 Q (C) 51/QR-DQN) 多步自举―― mỗi phần mang lại vài trăm điểm tăng, lợi ích lớn có thể chồng lên――

```figure
f3-dqn-stability
```

## 动手实现(Construit It)

Cód ở đây chỉ sử dụng thư viện tiêu chuẩn, không cần numpy. Chúng tôi sử dụng máy cảm nhận nhiều tầng được viết bằng tay trong các mạng lưới liên tục nhỏ.

### 第 1 步:回放缓冲区(Bước 1: Buffer play)

```python
class ReplayBuffer:
    def __init__(self, capacity):
        self.buf = []
        self.capacity = capacity
    def push(self, s, a, r, s_next, done):
        if len(self.buf) == self.capacity:
            self.buf.pop(0)
        self.buf.append((s, a, r, s_next, done))
    def sample(self, batch, rng):
        return rng.sample(self.buf, batch)
```

Atari sử dụng khoảng 106 dung lượng, tương tự như DQN ban đầu.

### 第 2 步:微型 Q 网络,手写 MLP(Bước 2: một mạng Q nhỏ)

```python
class QNet:
    def __init__(self, n_in, n_hidden, n_actions, rng):
        self.W1 = [[rng.gauss(0, 0.3) for _ in range(n_in)] for _ in range(n_hidden)]
        self.b1 = [0.0] * n_hidden
        self.W2 = [[rng.gauss(0, 0.3) for _ in range(n_hidden)] for _ in range(n_actions)]
        self.b2 = [0.0] * n_actions
    def forward(self, x):
        h = [max(0.0, sum(w * xi for w, xi in zip(row, x)) + b) for row, b in zip(self.W1, self.b1)]
        q = [sum(w * hi for w, hi in zip(row, h)) + b for row, b in zip(self.W2, self.b2)]
        return q, h
```

前向传播:线性层 → ReLU → 线性层――这就是整个网络――

### 第 3 步:DQN 更新(Bước 3: cập nhật DQN)

```python
def train_step(online, target, batch, gamma, lr):
    grads = zeros_like(online)
    for s, a, r, s_next, done in batch:
        q, h = online.forward(s)
        if done:
            y = r
        else:
            q_next, _ = target.forward(s_next)
            y = r + gamma * max(q_next)
        td_error = q[a] - y
        accumulate_grads(grads, online, s, h, a, td_error)
    apply_sgd(online, grads, lr / len(batch))
```

Cơ cấu của nó giống như học tập Q của lớp 4, chỉ có hai điểm khác nhau:$Q(\cdot; \theta)$反向传播, chứ không phải chỉ dẫn表格;$Q(\cdot; \theta^-)$

### 第 4 步: vòng ngoài tầng ( bước 4: vòng ngoài)

Mỗi lần, theo$Q(\cdot; \theta)$采取 ε-贪心动作,将转移进入缓冲区,采样小批量,执行一次梯度更新,并定期同步 $\theta^- \leftarrow \theta$❖ Mô hình như sau:

```python
for episode in range(N):
    s = env.reset()
    while not done:
        a = epsilon_greedy(online, s, epsilon)
        s_next, r, done = env.step(s, a)
        buffer.push(s, a, r, s_next, done)
        if len(buffer) >= batch:
            train_step(online, target, buffer.sample(batch), gamma, lr)
        if steps % sync_every == 0:
            target = copy(online)
        s = s_next
```

Trong thế giới sử dụng 16 维 độc lập mạng lưới nhỏ, có khoảng 500 vòng quay có thể học được gần như chiến lược tốt nhất.

## 常见陷(Thân thủng)

- **致命三要素。**函数逼近 + 离策略 + 自举可能发散──DQN 用目标网络和回放缓解,二者都不要移除──
- **探索。**ε  phải giảm, thường trong quá trình đào tạo trước khoảng 10% từ 1.0  giảm xuống 0.01;; thiếu khám phá sớm sẽ khiến Q 网络 nhận được đến khu vực địa phương.
- **高估。**Đối với tiếng ồn `max`会上偏──生产环境始终使用双重DQN──
- **奖励尺度。**Đối với việc cắt giảm hoặc phân bổ phần thưởng; tỷ lệ độ và tỷ lệ phần thưởng được tương đương.
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练―― ban đầu chỉ có khoảng 20 mẫu trên thang dẫn đến quá phù hợp――
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用陈旧目标── Atari DQN Mỗi 10.000 环境步骤同步── 经验规则是每训时域的约1/100 同步一次──
- **观测预处理。**Atari DQN 堆叠 4  để làm cho trạng thái đáp ứng chất lượng của Máy có thể.

## 实际应用( Sử dụng nó)

Năm 2026, DQN  ít khi là phương pháp tiên tiến nhất, nhưng vẫn là cơ sở tham khảo của thuật toán chiến lược:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

Những kinh nghiệm này vẫn có thể di chuyển. Việc tái phát và mạng lưới mục tiêu hiện ra trong SAC, TD3, DDPG, SAC-X, AlphaZero trong các phương pháp học tập tự nhiên và các phương pháp học tập mạnh mẽ.

## 交付成果(Ship It)

保存为 `outputs/skill-dqn-trainer.md`- Có thể là:

```markdown
---
name: dqn-trainer
description: 为离散动作强化学习任务生成 DQN 训练配置，包括缓冲区、目标同步、ε 调度与奖励裁剪。
version: 1.0.0
phase: 9
lesson: 5
tags: [rl, dqn, deep-rl]
---

给定一个离散动作环境（观测形状、动作数、时域、奖励尺度），输出：

1. 网络。架构（MLP / CNN / Transformer）、特征维度、深度。
2. 回放缓冲区。容量、小批量大小、预热样本数。
3. 目标网络。同步策略，每 C 步硬更新，或使用 τ 软更新。
4. 探索。ε 初值、终值、调度长度。
5. 损失。Huber 或均方误差（Mean Squared Error，MSE），梯度裁剪值，奖励裁剪规则。
6. 双重 DQN。默认开启，除非有明确理由禁用。

拒绝交付没有目标网络、没有回放缓冲区或 ε 恒为 1 的 DQN。拒绝连续动作任务，转用 SAC / TD3。若奖励范围超过单步均值的 10 倍，标记为需要裁剪或尺度归一化。
```

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, vẽ mỗi vòng quay quay đường cong.
2. **中等。**禁用目标网络, ở cả hai bên của Berlin mục tiêu đều sử dụng mạng trực tuyến.
3. **困难。**添加双重 DQN: 在线网络选择 `argmax a'`, mục tiêu đánh giá mạng. Trong các mạng lưới có phần thưởng tiếng ồn trên thế giới hoạt động 1.000 vòng, so sánh khi bật và tắt DQN hai lần,`Q(s_0, best_a)`相对真相 $V^{\ast}(s_0)$Sự khác biệt.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 深度 Q 网络（DQN） | “深度 Q 学习” | 使用神经 Q 函数、回放缓冲区和目标网络的 Q 学习。 |
| 经验回放（Experience Replay） | “打乱的转移” | 每次梯度更新都从环形缓冲区均匀采样，以消除数据相关性。 |
| 目标网络（Target Network） | “冻结自举” | 周期性复制 Q 并用于贝尔曼目标，稳定训练。 |
| 致命三要素（Deadly Triad） | “强化学习为何发散” | 函数逼近 + 自举 + 离策略 = 没有收敛保证。 |
| 双重 DQN（Double DQN） | “修复最大化偏差” | 在线网络选动作，目标网络评估动作。 |
| 对偶 DQN（Dueling DQN） | “V 和 A 输出头” | 分解 Q = V + A - mean(A)；输出相同，梯度流更好。 |
| Rainbow | “所有技巧” | 集 DDQN、PER、对偶架构、n 步、噪声网络及分布建模于一体。 |
| 优先经验回放（Prioritized Experience Replay，PER） | “优先回放” | 按 TD 误差幅度成比例采样转移。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602): Opening 深度强化学习的 2013 年 NeurIPS 研讨会论文──
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236): được xuất bản trên Nature 的 49 游戏 DQN 论文。
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)Đúng là vậy.
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581): đối với đôi DQN
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298): 叠加各种技巧的论文──
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)Các yếu tố này được xem là::
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/):消融研究使用单文件 DQN 参考实现,适合本课从零实现的版本对照阅读
