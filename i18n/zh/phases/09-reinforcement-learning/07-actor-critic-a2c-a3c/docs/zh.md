# 演员评论家:A2C 与A3C(演员评论 A2C 和A3C)

> 强化 噪音很大.$\hat{V}(s)$评论家从回报中减去它,就得到了相同的期望和差异更低的优势――这就是演员评论家演员评论家.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题问题问题

强迫力是有效的,但差不多.$G_t$在不同回合间可能差异超过10倍.$\nabla \log \pi$平均而言,得到的梯度估计器需要数千次回合,才能使策略与少量DQN移动更新相同的距离.

方差来自使用原始回报.$b(s_t)$任何状态函数,包括所学到的值,预期不会改变,差距会下降.$\hat{V}(s_t)$,现在与$\nabla \log \pi$相乘的量就是*优势(优势) *:

```math
A(s, a) = G - \hat{V}(s)
```

动作产生高于平均水平的回报就好,低于平均水平就差.带有学习型评论家的 REINFORCE就是*演员评论家*。评论家为演员提供低差的教学信号.

## 概念:概念

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$通过采样来行动,通过策略梯度训练.
- **评论家（Critic）** $V_\phi(s)$预期回报的估计,通过最小化$(V_\phi(s) - \text{target})^2$训练.

**优势。**两种标准形式:

- 优势:*$A_t = G_t - V_\phi(s_t)$没有偏差,方差较高.
- 优势:*$A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$△有偏,因为使用$V_\phi$,但方差低得多──也称 *TD残差(TD残留) * $\delta_t$,我知道.

**n 步优势（n-step Advantage）。**在两者之间插值:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$是纯粹的TD,$n = \infty$是 MC──多数实现中 Atari 使用 $n = 5$果上的PPO使用$n = 2048$,我知道.

**广义优势估计（Generalized Advantage Estimation，GAE）。**舒尔曼等(2016年提出对所有步骤的优势做指数加权平均:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

其中$\lambda \in [0, 1]$,我知道.$\lambda = 0$对应 TD(低方差、高偏差),$\lambda = 1$应对 MC(高方差、无偏)$\lambda = 0.95$是2026年默认值;调整它,直到偏差与方差达到所需的权衡.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**从$N$个并行环境各收集$T$步,计算每步优势,在合并批量上更新演员和评论家,然后重复――它是A3C更简单,更容易扩展的同类方法――

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**其他国家:$N$个工作线程,每个运行一个环境――各工作线程根据自己的轨迹在本地计算梯度,再异步应用到共享参数服务器――无需回放缓冲区,因为不同轨迹使工作线程的数据与相关――A3C 证明可以在CPU上进行大规模训练――2026年,基于GPU的A2C (批量并行环境) 占主导地位,因为GPU更适合大批量――

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

战略梯度损失,价值回归和奖励.`c_v ~ 0.5`,我知道.`c_e ~ 0.01`是经典的起始值.

```figure
actor-critic
```

## 动手实现(建立它)

### 第1步:评论家(第一步:一个评论家)

平均方差的平均方差的平均方差,MSE)更新线性评论家 $V_\phi(s) = w \cdot \text{features}(s)$其他:

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

在表格环境中,评论家几百回复就能收到. 在亚太里上,使用CNN分享.

### 第2步:n 步优势(步骤2:n-步优势)

给定长度为$T$轨迹以及用于自举的终点$V(s_T)$其他:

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

`returns`是评论家的目标;`advantages`为了与$\nabla \log \pi$,我很高兴.

### 第3步:组合更新(第三步:综合更新)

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

采用同策略方式,每条轨迹更新一次,演员和评论家使用独立学习率.

### 第4步:并行化,A3C与A2C(步骤4:并行化)

- **A3C：**启动$N$个线程,各自运行环境与前向传播,定期向共享主节推送梯度更新;;主节不加锁,竞争态可以接受,只会增加噪音;;
- **A2C：**在单进程中运行$N$个环境实例,将观测堆叠为`[N, obs_dim]`批量前向、批量反向传播――GPU利用率更高,具有确定性,也更容易分析,是2026年默认方案――

为了更容易理解,玩具代码采用单线程;改为批量A2C只需要三行编译.

## 常见陷 (陷)

- **演员梯度之前的评论家偏差。**评论员如果随机,基线就没有信息,相当于在纯噪音上训练.
- **优势归一化。**每批量中优势将归纳为零平均值,单位标准差,几乎没有增加成本,但可以显著稳定训练.
- **共享主干。**图像输入下,演员和评论家使用共享特征提取器"",独立输出头"",共享特征可以同时受益于两种损失――
- **同策略约定。**由于A2C的每份数据只能一次更新.
- **熵坍缩。**没有$c_e > 0$时,策略几百次更新后,就会近乎确定,并停止探索.
- **奖励尺度。**优势幅度取决于奖励尺度. 奖励将被归结,例如除以运行标准差,使不同任务的梯度幅度一致.

## 实际应用 (使用它)

2026年很少有人最终选择A2C/A3C,但后续方法都在改进它们的架构:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

在2026年论文中看到优势,就应该想到演员评论家

## 交付成果(发送它)

保存为`outputs/skill-actor-critic-trainer.md`其他:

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

## 练习(练习)

1. **简单。**在四×四网格世界,用MC优势$(G_t - V(s_t))$训练演员 评论员 与第06课 运行平均值基线的强化学力相比样本效率
2. **中等。**改用 TD 残差优势$(r + \gamma V(s') - V(s))$量化各批量优势差距.
3. **困难。**实现GAE(λ),扫描$\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$图表最终回报与样本效率的关系.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)                                                                                                                                                                                                                                                            
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)没有什么.
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf)理论基础;评论家为神经网络时应结合第9章的函数逼近阅读.
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561)带 V-trace 离策略修改的可扩展分布式演员评论家
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)值得阅读的生产级A2C/PPO实现.
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms)两次时间尺度演员评论家分解的基础收结果.
