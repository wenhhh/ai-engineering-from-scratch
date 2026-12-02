# 策略梯度: 零 realization REINFORCE (Çeşitten yeniden güçlendirme)

> Değerini yeniden değerlendirmek değil, doğrudan parametreleme stratejisi, hesaplama beklentisi, yükselen yönde yenilemeler.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(Problem)

Q 学习和 DQN 参数化 () değer* işlevi, geçiyor.`argmax Q`选择动作── This is applicable to 离散动作和离散状态──but 动作连续时`argmax`?), veya istekli bir strateji`argmax`Doğal olarak, bu yöntem uygulanmamıştır.

策略梯度(Politika Gradient) 改为参数化*策略*。$\pi_\theta(a \mid s)$Bu, bir diğer devirde de belirlenmiş bir etki oluşturur.$\theta$                                                                                                                                                                                                                                                              `argmax`- Hayır, hayır.$J(\theta) = \mathbb E_{\pi_\theta}[G]$- Yukarıdaki seviyeye çık.

ReINFORCE 定理 ((Williams, 1992) bu seviyeyi hesaplayabilirsiniz:$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报,每步乘以 $\nabla \log \pi_\theta(a \mid s)$,取平均,做梯度上升,完成──

2026 yılında tüm büyük dil modelleri, PPO ̊DPO ̊GRPO dahil olmak üzere, REINFORCE'nin gelişmeleri, bu aşamada devam eden içeriği ve ayrıca aşamada 10 ̊ 07 ̊RLHF ̊ gerçekleştirmek) ve aşamada 10 ̊ 08 ̊DPO ̊ ̊ ̊ önemi vardır.

## 概念(Konsep)

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**Herhangi bir şeye.$\theta$参数化 stratejisi $\pi_\theta$- ...

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

İçlerinden $G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$Bu adımdan.$t$开始的折扣回报──期望针对 $\pi_\theta$采样完整轨迹 $\tau$- Evet.

**证明很短。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$,即对数导数技巧 (Log-derivative Trick) 〜将其分解为 $\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$◊ çevre sorunları ortadan kayboldu.

**方差缩减技巧。**Normal REINFORCE'nin farkı çok büyük.$\nabla \log \pi$Şoklar var, iki tarafı daha fazla. Standart çözümler iki tarafta:

1. **减去基线（Baseline Subtraction）。**Kullan .$G_t - b(s_t)$替换 $G_t$,基线 $b(s_t)$Sadece bağımlı olmamalısın.$a_t$- Evet.$\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$Bu yüzden hala hiçbir tarafsızlık yok.$b(s_t) = \hat{V}(s_t)$Bu yüzden, oyuncu-kritik yöntemini kullanıyorum.
2. **后续回报（Reward-to-go）。**Kullan .$\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换 $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$❖ Verilen hareketler için sadece gelecek geri dönüşü ile ilgili; geçmiş ödüller sadece sıfır ortalama gürültü katkıda bulunur.

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

İşte bu, A2C'nin ve PPO'nun doğrudan öncüdür.

**Softmax 策略参数化。**离散动作的标准选择是:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

İçlerinden $f_\theta$Bu, her hareket için herhangi bir sinir ağının çıkış sayısının basit bir biçimi vardır.

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

Yani, harekete geçilen hareketlerin oranı, strateji altında beklenen değerden çıkarılır.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$- Evet.$\nabla \log N(a; \mu, \sigma)$Bu, SAC'nin 9 · 07 aşamasının tüm temelini oluşturur.

```figure
policy-gradient-landscape
```

## 动手实现(Build It)

### 第 1 步:softmax 策略网络(Adım 1: softmax politika ağı)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

Çevreyi kullanın 線性策略, her hareket için bir güçleme 量── Atari 则换为 CNN,保留 softmax 输出头──

### 第2 步:采样与对数概率 (İkinci adım: örnekleme ve kayıt olasılığı)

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

### 第 3 步:执行轨迹并记录对数概率(Adım 3: kayıtlı kayıt sınavları ile devreye atılmak)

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

### 第 4 步:REINFORCE 更新(Adım 4: REINFORCE güncelleştirme)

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

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$,即 $a$Tek sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ veya daha yüksek bir sıcaklık ve/ daha yüksek bir sıcaklık ve/ daha yüksek bir sıcaklık ve/ daha yüksek bir sıcaklık ve/ daha yüksek bir sıcaklık ve/ daha yüksek bir sıcaklık.

### 第 5 步:基线(Adım 5: Temel çizgiler)

Son birkaç toplantıya.$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回合收──将基线升级为学习到的 $\hat{V}(s)$Bu yüzden, bir oyuncuyu eleştirmek için bir yöntem buldum.

## 常见陷(Şeytanlar)

- **梯度爆炸。**- Çok büyük olabilir.$\nabla \log \pi$Ön, daima birim içinde olacak$G$归一化至 `~N(0, 1)`- Evet.
- **熵坍缩（Entropy Collapse）。**策略过早收为近确定的动作,停止探索并陷住──解决办法在目标中增加奖励──$\beta \cdot H(\pi(\cdot \mid s))$- Evet.
- **高方差。**Normal REINFORCE  1000回合が必要である. 標準解決は评论家基線 (第07 課), TRPO/PPO'nun güven alanı (第08 課) ⋅
- **样本效率低。**Aynı strateji, her transferin bir kez yenilenmesinden sonra atılmasını anlamına gelir.
- **非平稳梯度。**100 回合前 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の 前の     前の 前の 前の 前の    前の     前の 前の  前の 前の     前の   $\pi$Bu nedenle, stratejik yöntemler her birkaç pist üzerinde güncellenir.
- **信用分配。**Not: %1 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2

## 实际应用(Use It)

2026 yılında çok az doğrudan REINFORCE, ama onun gradi gradi gradi formülü bulunmuyor:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

2026 yılı için bir eğitim kitabı bulursun .`loss = -advantage * log_prob`Bu, bir temel çizgiyi güçlendirmek için kullanılır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-policy-gradient-trainer.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uygulama: Uyg
2. **中等。**加入运行平均值基线后再训练,普通版与比较样本效率和方差――基线使收所需步骤数多少减少?
3. **困难。**加入奖励 $\beta \cdot H(\pi)$, tarama$\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$Bu görevin en iyi orta noktası nerede?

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

## 延伸阅读(Daha Fazla Okumak)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696):REINFORCE 原始论文──
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): içerir: Fonksiyon yakınlarındaki modern strateji 梯度 定理
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf)Öğretmenlik
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html): klar klar klar的教学讲解,附 PyTorch 代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf): 方差缩与自然梯度视角,连接 REINFORCE 和信赖域方法家族(TRPO、PPO)
