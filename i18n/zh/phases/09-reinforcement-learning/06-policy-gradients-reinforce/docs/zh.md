# 策略梯度:从零实现再加大 (从零实现再加大)

> 没有再估值价值,而是直接参数化策略,计算期望回报的梯度,沿上升方向更新.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题问题问题

参数化是*值*函数,通过`argmax Q`选择动作. 这对离散动作和离散状态适用.`argmax`需要随机策略时`argmax`生是确定性的),这种做法就不适用了.

策略梯度 (策略梯度) 改为参数化$\pi_\theta(a \mid s)$输出动作分布神经网络,从中采取即可行动.$\theta$梯度,沿上升方向更新.`argmax`没有贝尔曼推,只有对$J(\theta) = \mathbb E_{\pi_\theta}[G]$让人升级.

强化 定理 (Williams,1992) 说明这个梯度可以计算:$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$运行一个回合,计算回报,每步乘以$\nabla \log \pi_\theta(a \mid s)$平均取,做梯度上升,完成.

2026年所有大语言模型强化学习算法,包括PPO、DPO、GRPO,都是REINFORCE的改进.

## 概念:概念

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**任何事物$\theta$参数化策略$\pi_\theta$其他:

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

其中$G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$是从步骤$t$开始的折扣回报$\pi_\theta$采样完整轨迹$\tau$,我知道.

**证明很短。**对于期望中$J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用$\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$由于这些方法,我们可以将其分解为$\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$△环境问题问题消失后.

**方差缩减技巧。**报道有噪音,$\nabla \log \pi$两个标准解决方案有两个:

1. **减去基线（Baseline Subtraction）。**用$G_t - b(s_t)$替换$G_t$基线$b(s_t)$只是不依赖$a_t$由于$\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$现在,我还没有偏见.$b(s_t) = \hat{V}(s_t)$演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员评论家 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 演员 
2. **后续回报（Reward-to-go）。**用$\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换$\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$△对于给定动作,只有未来回报相关;过去奖励只会贡献零平均值的噪音.

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

这就是带基线的强化,也是A2C (第07课) 和PPO (第08课) 的直接前身.

**Softmax 策略参数化。**离散动作的标准选择是:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

其中$f_\theta$梯度有简单的形式:

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

即采取行动的分数减去其在策略下期望值.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$,我知道.$\nabla \log N(a; \mu, \sigma)$已关闭表达. 这就是9 · 07阶段的SAC所需的全部基础.

```figure
policy-gradient-landscape
```

## 动手实现(建立它)

### 第1步:软max 策略网络

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

表格环境使用线性策略,每个动作一个权重向量――Atari 则转换为CNN,保留软max 输出头――

### 第2步:采样与对数概率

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

### 第3步:执行轨迹并记录对数概率(步骤3:随着记录探测器的推出)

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

### 第4步:反弹力量更新(第四步:反弹力量更新)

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

梯度$\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$其他$a$单热向量减去概率向量是策略梯度的核心.

### 第5步:基线(第5步:基线)

对于最近的一些回合$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回收收──将基线升级为学习到的$\hat{V}(s)$现在我们已经得到了演员评论员的方法.

## 常见陷 (陷)

- **梯度爆炸。**回报可能很大.$\nabla \log \pi$前,始终在批量内将$G$归一化至`~N(0, 1)`,我知道.
- **熵坍缩（Entropy Collapse）。**策略过早收取 为了近乎确定动作,停止探索并陷入困境.$\beta \cdot H(\pi(\cdot \mid s))$,我知道.
- **高方差。**标准解决方案是评论家基线 (第07课),或是TRPO/PPO的信任域 (第08课)
- **样本效率低。**策略的重点是: 转移的重量可重复使用,但成本是差异性;PPO的比例是通过剪切的IS权重.
- **非平稳梯度。**过去的100个回合使用相同的梯度是旧的$\pi$由于这些问题,
- **信用分配。**不使用后续回报时,过去奖励会贡献噪音──始终使用后续回报──

## 实际应用 (使用它)

2026年很少直接运行 REINFORCE,但它的梯度公式无处不在:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

在2026年训练脚本中看到`loss = -advantage * log_prob`据了解,这就是带基线的强化.

## 交付成果(发送它)

保存为`outputs/skill-policy-gradient-trainer.md`其他:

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

## 练习(练习)

1. **简单。**使用线性软max 策略,在4×4 网格世界实现 REINFORCE──无基线训练1000个回合──绘制学习曲线,衡量方差(回报标准差)──
2. **中等。**加入运行平均值基线后再次训练,与普通版本相比,样本效率和方差.基线使收取所需步骤数量减少了多少?
3. **困难。**加入奖励$\beta \cdot H(\pi)$扫描$\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$如何完成任务的最佳中断点?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696)强大力量 原始论文
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html)包含函数近近的现代策略梯度定理.
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf)讲解:
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html)清晰的教学讲解,附Pytorch代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf)们的们在们的们中,
