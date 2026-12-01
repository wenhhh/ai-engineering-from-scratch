# 简单的策略优化 (PPO)

> 根据APO的数据分析,在2017年,该方法仍然是默认的策略梯度算法.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题问题问题

,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$,一次更新后$\pi_\theta$现在,刚才的数据已经变成了战略数据.

采集轨迹很昂贵. 在Atari中,一次采集轨迹跨8个环境 × 128 步 = 1024 条转移,需要几秒的环境运行时间.

信赖域策略优化(信任地区政策优化,TRPO;Schulman,2015) 首先解决了这个问题:约束每次更新,让新旧策略之间的 KL 散度保持低于$\delta$理论简单,但每次更新都需要做共求解.

根据PPO (Schulman等,2017) 的简单剪切目标,它仍然从MuJoCo到RLHF的默认策略梯度算法.

## 概念:概念

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

这与数据采集策略相比的新策略相似.$r_t = 1$表示没有变化;$r_t = 2$表明采取新策略$a_t$概率是旧策略的两倍.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

两个分支:

- 优势$A_t > 0$平均水平试图超过$1 + \epsilon$切割变平梯度:不要将好动作概率提高到比旧的概率高$+\epsilon$现在,我们要去.
- 优势$A_t < 0$率率试图下跌$1 - \epsilon$(这意味着与旧策略相比,我们会让坏动作变得更不可能), 削减变平的梯度:不要把坏动作压力低于旧概率.$-\epsilon$在下面.

`min`处理另一个方向:如果比率向*有利方向移动,你仍然得到梯度,在会造成不利影响的一面不剪.

典型值是$\epsilon = 0.2$ $r_t$为了自变量绘制目标,会得到分段线性函数:好的一面有平顶,坏的一面有平底.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

与A2C相似的演员评论家结构.$c_v = 0.5$,我知道.$c_e = 0.01$,我知道.$\epsilon = 0.2$,我知道.

**训练循环。**

1. 在$N$个并行环境中各采集$T$步,共获$N \times T$条转移――
2. 计算优势 (GAE),并结为常量――
3. 将$\pi_{\theta_{\text{old}}}$结为当前$\pi_\theta$快照的.
4. 训练$K$轮,对每个`(s, a, A, V_target, log π_old(a|s))`小批量:
   - 计算$r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$,我知道.
   - 应用$L^{\text{CLIP}}$、价值损失和项──
   - 执行梯度更新.
5. 丢弃轨迹,回归第1步.

标准超参数组合为$K = 10$、小批量大小 64──PPO 非常稳健:具体数值在 ±50% 内变化通常不会影响大──

**KL 惩罚变体。**原始论文还提出自适应 KL 惩罚:$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$根据观测到的 KL 调整$\beta$◎ 剪辑版后来占据主导地位,但KL变体仍然被用于RLHF,因为与参考策略相比,KL本来就是需要的独立约束.

```figure
ppo-clip
```

## 动手实现(建立它)

### 第1步:采集轨迹时记录`log π_old(a | s)`(第一步:捕捉旧日志概率)

```python
for step in range(T):
    probs = softmax(logits(theta, state_features(s)))
    a = sample(probs, rng)
    s_next, r, done = env.step(s, a)
    buffer.append({
        "s": s, "a": a, "r": r, "done": done,
        "v_old": value(w, state_features(s)),
        "log_pi_old": log(probs[a] + 1e-12),
    })
    s = s_next
```

快照只在采集轨迹时取一次,后续各轮更新中不变.

### 第2步:计算GAE 优势,第07课(第2步:计算GAE优势)

与A2C相似,在批量内归纳化.

### 第3步:裁剪替代目标更新(步骤3:剪切替代更新)

```python
for _ in range(K_EPOCHS):
    for mb in minibatches(buffer, size=64):
        for rec in mb:
            x = state_features(rec["s"])
            probs = softmax(logits(theta, x))
            logp = log(probs[rec["a"]] + 1e-12)
            ratio = exp(logp - rec["log_pi_old"])
            adv = rec["advantage"]
            surrogate = min(
                ratio * adv,
                clamp(ratio, 1 - EPS, 1 + EPS) * adv,
            )
            # backprop -surrogate, add value loss, subtract entropy
            grad_logpi = onehot(rec["a"]) - probs
            if (adv > 0 and ratio >= 1 + EPS) or (adv < 0 and ratio <= 1 - EPS):
                pg_grad = 0.0  # clipped
            else:
                pg_grad = ratio * adv
            for i in range(N_ACTIONS):
                for j in range(N_FEAT):
                    theta[i][j] += LR * pg_grad * grad_logpi[i] * x[j]
```

被剪除 → 梯度为零是PPO的核心模式.

### 第4步:价值与(步骤4:价值和化)

像A2C一样,加入对评论家目标标准的MSE,以及演员的奖励.

### 第5步:诊断 (第5步:诊断)

每次更新监控三项:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$应保持在`[0, 0.02]`没有人过`0.1`减小`K_EPOCHS`或`LR`,我知道.
- **裁剪比例（Clip Fraction）**比例下降$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为`~0.1-0.3`若为`~0`剪从不触发,应提高`LR`或`K_EPOCHS`若为`~0.5+`为了实现这一目标,
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$△衡量评论家质量,随着学习应向1上升.

## 常见陷 (陷)

- **裁剪系数不合适。** $\epsilon = 0.2$是事实标准.`0.1`让更新过于保守,`0.3+`则容易不稳定.
- **训练轮数过多。** $K > 20$经常因策略偏离$\pi_{\text{old}}$太远而使训练不稳定――限制轮数,特别是大网络――
- **没有奖励归一化。**根据标准,大奖励尺度将消耗削减范围.
- **忘记优势归一化。**按批量归纳为零平均值,单位标准差是标准做法.省略会破坏PPO在多数基准上的表现.
- **学习率不衰减。**由于线性衰退到零的学习率,PPO受益.
- **重要性比率计算错误。**为确保数值稳定,始终使用`exp(log_new - log_old)`没有什么.`new / old`,我知道.
- **梯度符号错误。**最大化替代目标等于*最小化* $-L^{\text{CLIP}}$符号反了是最常见的PPO错误.

## 实际应用 (使用它)

据报道,PPO是众多领域的默认强化学习算法,覆盖范围超出直觉:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

果的*损失结构*,即剪切替代目标+价值+,是DPO、GRPO和几乎所有RLHF流水线的基础框架.

## 交付成果(发送它)

保存为`outputs/skill-ppo-trainer.md`其他:

```markdown
---
name: ppo-trainer
description: 为给定环境生成 PPO 训练配置和诊断计划。
version: 1.0.0
phase: 9
lesson: 8
tags: [rl, ppo, policy-gradient]
---

给定环境和训练预算，输出：

1. 轨迹规模。`N` 个环境 × `T` 步。
2. 更新调度。`K` 轮、小批量大小、学习率调度。
3. 替代目标参数。`ε`（裁剪）、`c_v`、`c_e`，开启优势归一化。
4. 优势。使用 GAE(`λ`)，明确 `γ` 和 `λ`。
5. 诊断计划。KL、裁剪比例、解释方差的阈值及告警。

拒绝 `K > 30` 或 `ε > 0.3`，因为信赖域不安全。没有优势归一化或 KL/裁剪监控时，拒绝运行 PPO。裁剪比例持续高于 0.4 时标记为漂移。
```

## 练习(练习)

1. **简单。**在四×四 网格世界中取$\epsilon=0.2, K=4$运行PPO──在环境步数相相同时,与A2C比较样本效率──
2. **中等。**扫描$K \in \lbrace 1, 4, 10, 30 \rbrace$绘制回报与环境步数变化的曲线,并跟踪每次更新的平均 KL──该任务中$K$达到多少时间 KL会爆炸?
3. **困难。**用自适应 KL 惩罚替代剪剪替代目标:若 $\mathrm{KL} > 2 \cdot \text{target}$则将$\beta$翻倍,若$\mathrm{KL} < \text{target}/2$则减半――比较最终回报、稳定性及不依赖剪裁的表现――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 重要性比率（Importance Ratio） | “r_t(θ)” | $\pi_\theta(a \mid s) / \pi_{\text{old}}(a \mid s)$；相对于采集数据策略的偏离。 |
| 裁剪替代目标（Clipped Surrogate） | “PPO 的主要技巧” | $\min(r \cdot A, \mathop{\mathrm{clip}}(r, 1-\epsilon, 1+\epsilon) \cdot A)$；有利方向超出裁剪边界后梯度变平。 |
| 信赖域（Trust Region） | “TRPO / PPO 的意图” | 限制每次更新的 KL，以保证单调改进。 |
| KL 惩罚（KL Penalty） | “软信赖域” | PPO 的替代形式：$L - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$，使用自适应 $\beta$。 |
| 裁剪比例（Clip Fraction） | “多久触发一次裁剪” | 诊断指标，应为 0.1-0.3；超出说明调参不当。 |
| 多轮训练（Multi-epoch Training） | “数据复用” | 每条轨迹训练 K 轮，以方差代价换取样本效率。 |
| 近似同策略（On-policy-ish） | “基本同策略” | PPO 名义上是同策略，但 K>1 轮时会安全地使用略微离策略的数据。 |
| PPO-KL | “另一种 PPO” | KL 惩罚变体，用于本就约束参考策略 KL 的 RLHF。 |

## 延伸阅读(进一步阅读)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347)关于""的文章
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)现在,我们在车上.
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990)对于PPO进行消融.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)们的们都在们的们中.
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html)清晰的现代讲解,附 PyTorch 实现.
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl)许多论文使用的单文件 PPO 参考实现.
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer)语言模型上使用PPO的生产方案,结合第09课 (RLHF)阅读.
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729)分析哪些PPO技巧真正关键,哪些只是经验传说.
