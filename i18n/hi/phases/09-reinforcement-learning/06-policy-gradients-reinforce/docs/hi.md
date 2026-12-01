# 策略梯度: 零 से REINFORCE को प्राप्त करना

> विल्यम्स ने इसे एक सिद्धांत के साथ दिया है। यह पीपीओ, जीआरपीओ और सभी बड़े भाषा मॉडल के लिए एक मजबूत सीखने के चक्र का आधार है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(प्रश्न)

Q 学习和 DQN 参数化 है* मूल्य* फ़ंक्शन, द्वारा `argmax Q`选择动作── यह अलग-अलग गति और अलग-अलग स्थिति के लिए उपयुक्त है── लेकिन गति निरंतरता में कैसे 10 维力矩取 `argmax`?), या आवश्यकता के साथ रणनीति`argmax`यह विधि अप्रयुक्त है।

策略梯度 (नीति ग्रेडिएंट)$\pi_\theta(a \mid s)$                                                                                                                                                                                                                                                              $\theta$                                                                                                                                                                                                                                                              `argmax`, कोई बेल्मैन प्रस्ताव नहीं, केवल के लिए$J(\theta) = \mathbb E_{\pi_\theta}[G]$                                                                                                                                                                                                                                                              

रिइंफोर्स 定理 ((विलियम्स, 1992) इस स्तर की गणना की जा सकती हैः$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报,每步乘以 $\nabla \log \pi_\theta(a \mid s)$, औसत ले, 梯度上升,完成──

2026 के सभी बड़े भाषा मॉडल, जिनमें पीपीओ, डीपीओ, जीआरपीओ शामिल हैं, सभी में सुधार किया गया है।

## 概念(कन्सेप्ट)

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**किसी भी चीज़ के लिए$\theta$参数化策略 $\pi_\theta$:

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

उनमें से $G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t$开始的折扣回报──期望针对 $\pi_\theta$采样完整轨迹 $\tau$

**证明很短。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$, यानी संख्याओं के लिए निर्देशित संख्या तकनीक (लॉग-उत्पादक चाल) 将其分解为 $\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$ पर्यावरण के लिए मांग के बाद गायब हो गया  दो पंक्तियों के लिए इस निर्णय को प्राप्त किया गया 

**方差缩减技巧。**सामान्य पुनर्जन्म बल का अंतर बहुत बड़ा है।$\nabla \log \pi$दो प्रकार के शोर और दो प्रकार के शोर अधिक होते हैं।

1. **减去基线（Baseline Subtraction）。**उपयोग $G_t - b(s_t)$替换 $G_t$,基线 $b(s_t)$बस निर्भर नहीं है$a_t$即可──因为 $\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$, इसलिए अभी भी कोई पक्षपात नहीं है।$b(s_t) = \hat{V}(s_t)$, इससे प्राप्त किया गया अभिनेता-आलोचनात्मक विधि ((第 07 课) 👇
2. **后续回报（Reward-to-go）。**उपयोग $\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换 $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$                                                                                                                                                                                                                                                              

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

यही है, ए2सी (भाग 07) और पीपीओ (भाग 8) के प्रत्यक्ष पूर्ववर्ती।

**Softmax 策略参数化。**离散动作的标准选择是:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

उनमें से $f_\theta$प्रत्येक क्रिया के लिए किसी भी प्रकार के तंत्रिका नेटवर्क का एक सरल रूप हैः

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

इस प्रकार, जो कुछ भी किया गया है, उसकी संख्या को रणनीति के तहत अपेक्षित मूल्य से घटाकर लिया जाता है।

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$$\nabla \log N(a; \mu, \sigma)$समापन अभिव्यक्ति--- यही चरण 9 · 07 के एसएसी की आवश्यकता का पूरा आधार है---

```figure
policy-gradient-landscape
```

## 动手实现(यह निर्माण)

### 第 1 步:softmax 策略网络(चरण 1: softmax नीति नेटवर्क)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

表格环境使用线性策略, प्रत्येक动作一个权重向量──Atari 则转换为CNN,保留软max 输出头──

### 第2 步:采样与对数概率 (चरण 2: नमूनाकरण और लॉग-प्रभाव्यता)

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

### 第 3 步:执行轨迹并记录对数概率(चरण 3: लॉग-प्रोब्स के साथ रोलआउट कैप्चर किया गया)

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

### 第 4 步:REINFORCE 更新(चरण 4: REINFORCE अद्यतन)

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

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$,即 $a$                                                                                                                                                                                                                                                              

### 第 5 步:基线(चरण 5: आधार रेखा)

हाल के कुछ दौरों में$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回合收收──将基线升级为学习到的 $\hat{V}(s)$, हम एक अभिनेता प्राप्त करने के लिए है

## 常见陷(झपड़ा)

- **梯度爆炸。** 回报可能很大──乘以 $\nabla \log \pi$पूर्व, हमेशा बैच में होगा $G$归一化至 `~N(0, 1)`
- **熵坍缩（Entropy Collapse）。**策略过早收取                                                                                                                                                                                                                                                            $\beta \cdot H(\pi(\cdot \mid s))$
- **高方差。**सामान्य पुनर्जन्म बल को हजारों प्रतिरोधों की आवश्यकता होती है।
- **样本效率低。**इसी तरह के तरीकों का अर्थ है कि प्रत्येक स्थानांतरण एक बार अपडेट होने के बाद ही छोड़ दिया जाता है।
- **非平稳梯度。**100 回合前 के समान स्तर का उपयोग पुराने $\pi$इसलिए, रणनीति विधि प्रत्येक अनुच्छेद में अद्यतन है।
- **信用分配。**不使用后续回报时,过去奖励会贡献噪声──始终使用后续回报──

## 实际应用(इसे उपयोग करें)

2026 में बहुत कम सीधे ऑपरेशन REINFORCE, लेकिन इसकी gradience सूत्र कहीं भी नहीं हैः

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

जब आप 2026 के प्रशिक्षण स्क्रिप्ट में देखेंगे `loss = -advantage * log_prob`, यह है कि रेखा के साथ रिइन्फोर्सिंग।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**प्रयोग线性 softmax 策略, 4×4 网格世界实现 REINFORCE──无基线训练 1,000 个回合──绘制学习曲线,衡量方差(回报标准差)──
2. **中等。**加入运行平均值基线后再训练, सामान्य संस्करण के मुकाबले नमूना दक्षता एवं方差――基线使收 आवश्यक चरणों की संख्या में कितना कमी आई?
3. **困难。**加入 पुरस्कार $\beta \cdot H(\pi)$,扫描 $\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$, अंतिम प्रतिक्रिया और रणनीति तैयार करना ── इस कार्य का सबसे अच्छा मध्य बिंदु कहाँ है?

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696):REINFORCE 原始论文──
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): समाहित फ़ंक्शन नजदीक के आधुनिक रणनीति स्तर निर्धारण
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf): शिक्षण सामग्री व्याख्या
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html): स्पष्ट的教学讲解,附 PyTorch 代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf):अंतर संकुचन और प्राकृतिक स्तर के दृष्टिकोण से, रिनेक्टेड रिइंफोर्स और रिसाईल्ड क्षेत्र विधि परिवार
