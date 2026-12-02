# 策略梯度: از صفر实现 REINFORCE(سیاست درجه بندی  REINFORCE از ابتدا)

> ولیمز (Williams) (۲۹۲) با یک نظریه آن را ارائه کرد. این دقیقاً پایه ی PPO、GRPO و تمام مدل های بزرگ زبان است که چرخه ی یادگیری قوی وجود دارد.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(مشکل)

Q 学习和 DQN 参数化 (QQN) تابع ارزشی است.`argmax Q`选择动作── این برای حرکت های جدا شده و حالت جدا شده مناسب است── اما حرکت های ادامه دار`argmax`؟) ، یا نیاز به استراتژی`argmax`این روش برای زندگی غیرقابل استفاده است.

策略梯度(سیاست درجه) تغییر به参数化*策略*。$\pi_\theta(a \mid s)$در حال حاضر، این در حال حاضر در حال انجام است.$\theta$                                                                                                                                                                                                                                                              `argmax`، هیچ پیشنهاد بیلمانی نیست فقط برای$J(\theta) = \mathbb E_{\pi_\theta}[G]$تا درجه بالا بريم

ولیامز، 1992) توضیح این درجه را می توان محاسبه کرد:$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报,每步乘以 $\nabla \log \pi_\theta(a \mid s)$,取平均,做梯度上升,完成

در سال 2026 تمام مدل های زبان های بزرگ، از جمله PPO、DPO、GRPO، اصلاحات REINFORCE هستند.

## مفهوم

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**برای هر چیزی$\theta$استراتژی های ارقام گذاری$\pi_\theta$:

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

در میان آنها$G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$از مرحله ای$t$开始的折扣回报──期望针对 $\pi_\theta$采样完整轨迹 $\tau$

**证明很短。**          $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$,即对数导数技巧 (Log-derivative Trick) 将其分解为$\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$                                                                                                                                                                                                                                                              

**方差缩减技巧。**تفاوت هاي معمولي بين نيروهاي بازي و بازي$\nabla \log \pi$صدا وجود دارد، دو مورد از صدا بزرگتر است. راه حل استاندارد دو مورد است:

1. **减去基线（Baseline Subtraction）。**استفاده کن$G_t - b(s_t)$替换 $G_t$,基线 $b(s_t)$فقط بايد از اين چيزا وابسته نباشيم$a_t$即可──因为 $\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$، پس هنوز هم هیچ تعصب ندارد. انتخاب معمول اونه که منتقدان یاد گرفته اند.$b(s_t) = \hat{V}(s_t)$, از این طریق بدست آورد演员评论家(اکتیر- منتقد) روش ((第 07 课) 👇
2. **后续回报（Reward-to-go）。**استفاده کن$\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换 $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$❖ برای تحرکات مشخص، فقط بازگشت آینده مرتبط است؛ پاداش های گذشته فقط به noise صفر متوسط ارزش کمک می کند.

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

این است که نیروی تقویت خط اصلی، هم پیشرو مستقیم A2C (در کلاس 7) و PPO (در کلاس 8) است.

**Softmax 策略参数化。**离散动作的 استاندارد انتخاب این است:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

در میان آنها$f_\theta$در هر حرکت، هر نوع از شبکه های عصبی وجود دارد.

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

یعنی تعداد حرکات انجام شده از ارزش انتظارات زیر استراتژی کاهش می یابد.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$$\nabla \log N(a; \mu, \sigma)$این تمام پایه های مورد نیاز SAC در مرحله 9 · 07 است.

```figure
policy-gradient-landscape
```

## 动手实现(بنیادش کنید)

### 第 1 步:softmax 策略网络( مرحله 1: شبکه سیاست softmax)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

表格环境使用线性策略,每个动作一个权重向量──Atari 则转为CNN,保留软max 输出头──

### 第2 步:采样与对数概率 ( مرحله 2: نمونه گیری و احتمال ثبت)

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

### 第3 步:执行轨迹并记录对数概率( مرحله 3: انتشار با ضبط سوابق)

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

### 第4 步:REINFORCE 更新( مرحله 4: REINFORCE update)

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

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$،即 $a$در این زمینه، در حال بررسی این موضوع، باید در مورد این موضوع با توجه به این که چگونه می توان به این موضوع توجه کرد،

### 第 5 步:基线( مرحله 5: خط پایه)

در چند دوره اخیر$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回合收──将基线升级为学习到的 $\hat{V}(s)$، تا به دست آوريم

## 常见陷(مصیبات)

- **梯度爆炸。**. خبرش ممکنه خیلی بزرگ باشه$\nabla \log \pi$پیش، همیشه در کليد خواهد بود$G$归一化至`~N(0, 1)`
- **熵坍缩（Entropy Collapse）。**策略 قبل از زمان برای حرکات تقریبا مشخص، توقف جستجو و گرفتار شدن.$\beta \cdot H(\pi(\cdot \mid s))$
- **高方差。** راه حل استاندارد:                                                                                                                                                                                                                                                            
- **样本效率低。**این استراتژی به معنای آن است که هر انتقال یک بار به روز می شود. اهمیت آن به عنوان اصلاحات استراتژیک قابل استفاده مجدد از داده ها است. اما هزینه آن متفاوت است.
- **非平稳梯度。**100 回合前 از همان درجه استفاده شده قدیمی است$\pi$بنابراین روش های استراتژیک هر چند مسیر را به روز می کنند.
- **信用分配。**                                                                                                                                                                                                                                                              

## 实际应用(استفاده کنید)

سال 2026 خیلی کم به طور مستقیم به نیروی تقویت می پردازد، اما فارمول درجه آن در هر جا نیست:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

وقتی که تو در کتاب آموزش سال 2026 می بینی`loss = -advantage * log_prob`, این است که با استفاده از خط اصلی REINFORCE.

## 交付成果(باده اش)

保存为 `outputs/skill-policy-gradient-trainer.md`:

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

## تمرینات

1. **简单。**استفاده 策略 线性软max,在4×4 网格世界实现 REINFORCE。无基线训练 1,000 个回合──绘制学习曲线,衡量方差(回报标准差)。
2. **中等。**加入运行平均值基线 后再训练,与普通版本相比样本效率和方差.基线使收所需步骤数减少了多少?
3. **困难。**加入 پاداش$\beta \cdot H(\pi)$,扫描$\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$، نقشه برداری و نقشه نهایی ── بهترین نقطه ی میانگین این ماموریت کجاست؟

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696):REINFORCE 原始论文──
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): شامل تابع نزدیک ترین استراتژی های مدرن
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf): آموزش مواد
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html):清晰的教学讲解,附 PyTorch 代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf): تفاوت کاهش و کاهش با دید درجه طبیعی, ارتباط REINFORCE و اعتماد به نفس
