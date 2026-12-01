# 深度 Q 网络(深度 Q 网络,DQN)

> 2013年,Mnih 用原始像素训练单个Q 学习网络,在7款Atari 游戏中击败了所有经典强化学习智能体.2015年扩展到49款游戏并发表在自然中,开启了深度强化学习时代.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题问题问题

图表 Q 学习需要为每一个状态 (动作) 进行单独存储 Q 值.

结果,解决方案很明显:$Q(s, a; \theta)$替代Q表.但这需要几十年才实现. 简单地把函数逼近用于Q学习,会在致命三要素中.

1. **经验回放（Experience Replay）**消除转移之间的相关性.
2. **目标网络（Target Network）**结自举目标.
3. **奖励裁剪（Reward Clipping）**统一梯度幅度――

亚太里上 DQN 首次让同一架构,从原始像素中发出相同的超参数,解决了几十个控制问题.

## 概念:概念

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**子 输出:

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$通过梯度下降更新.$\theta^-$目标网络,周期性从$\theta$复制 约每1万步)$D$存储历史转移的回放缓冲区

**按重要性排序的三个技巧：**

**经验回放。**用环形缓冲区保存`~10⁶`条转移,每一个训练步骤均随机采用一个小批量. 这打破了时间相关性,因为连续性几乎相同;让网络可以反复学习罕见的有奖励转移;也消除了连续梯度更新的相关性.

**目标网络。**在贝尔曼方程的两侧使用相同的网络.$Q(\cdot; \theta)$让目标在每次更新时移动,相当于追逐自己跑.$Q(\cdot; \theta^-)$每隔一个$C$步复制$\theta \to \theta^-$让重返目标保持稳定,在数千次升级更新中.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$它们是最容易的变体.

**奖励裁剪。**亚太里奖励幅度从1到超过1000 不等.$\lbrace-1, 0, +1 \rbrace$对于只关注正负号而言,Atari则适用.

**双重 DQN（Double DQN）。**哈塞尔特 (Hasselt) 修复最大化偏差:用在线网络*选择*动作,用目标网络*评估*动作──

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

可直接替换,效果稳定更好.

**其他改进（Rainbow，2017）：**优先回放 更多采样高 TD 误差转移) 对于偶尔架构 独立$V(s)$和优势输出头) 噪声网络 (学习探索) 步回报 (N) 分布式Q (C) 51 /QR-DQN) 多步自举.

```figure
f3-dqn-stability
```

## 动手实现(建立它)

这里的代码只用标准库,不用编译. 我们在微型连续网格上使用手写的单隐藏层多层感知机 (Multilayer Perceptron,MLP),让每步训练只需要微秒.

### 第1步:回放缓冲区(第一步:重播缓冲区)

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

雅塔里使用了大约106个容量,与原始DQN相似.

### 第2步:微型Q网络,手写MLP(步骤2:一个小Q网络)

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

### 第3步:DQN更新(步骤3:DQN更新)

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

结构与第四课的Q学习相同,只有两点不同:$Q(\cdot; \theta)$反向传播,而不是索引表格;$Q(\cdot; \theta^-)$,我知道.

### 第4步:外层循环 (第四步:外层循环)

每个回合中,根据$Q(\cdot; \theta)$采取的行动将转移到缓冲区,采样小批量,执行一次梯度更新,并定期同步$\theta^- \leftarrow \theta$◎ 模式如下:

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

在使用16维独热状态的微型网格世界中,智能体约500个回合就能学习近乎最优的策略. 在亚太里上,将扩大到200M,并增加卷积神经网络.

## 常见陷 (陷)

- **致命三要素。**函数逼近 + 离策略 + 自举可能发散──DQN 用目标网络和回放缓解,二者都不要移除──
- **探索。**必须减弱,通常在训练前的过程中约10%从1.0降到0.01──早期探索不足会使Q网络收到局部区域──
- **高估。**对于有噪音的Q 取`max`两重DQN的生产环境始终使用.
- **奖励尺度。**奖励削减或归化; 梯度幅与奖励幅相对正面.
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练――早期只有20个样本的梯度会导致过适应――
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用旧目标.
- **观测预处理。**为了使状态满足可行性质,任何需要速度信息的环境都需要叠或循环状态.

## 实际应用 (使用它)

2026年,DQN 很少是最先进的方法,但仍然是战略算法的参考基准:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

这些经验仍然可以迁移.回放与目标网络现在出现了SAC、TD3、DDPG、SAC-X、AlphaZero的自我对缓冲区以及所有离线强化学习方法.

## 交付成果(发送它)

保存为`outputs/skill-dqn-trainer.md`其他:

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

## 练习(练习)

1. **简单。**运行`code/main.py`图表每回合回报曲线―― 运行平均值超过-10的回合后多少回合?
2. **中等。**禁用目标网络,在贝尔曼目标两侧都使用在线网络.
3. **困难。**添加双重DQN:在线网络选择 `argmax a'`网络评估: 网络中运行1000回合, 双重DQN的启用与禁用,`Q(s_0, best_a)`相对于真相$V^{\ast}(s_0)$偏差的.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602)开启深度强化学习的2013年 NeurIPS研讨论文
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236)发表在"自然的49个论文中.
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)没有什么可言.
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581)对于偶尔的DQN
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298)加各种技巧的论文
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)关于致命三要素的教材 (函数逼近 + 自举 + 离策略) 的论述;DQN的目标网络和放缓区正是为了控制它而设计的.
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/)简单文件:消融研究使用的单文件 DQN 参考实现,适合本课程从零实现的版本对照阅读
