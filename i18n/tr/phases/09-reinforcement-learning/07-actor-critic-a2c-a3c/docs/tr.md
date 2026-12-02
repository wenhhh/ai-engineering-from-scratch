# 演员评论家:A2C vs A3C(Actor-Critic  A2C ve A3C)

> REINFORCE 噪声很大──加入学习 $\hat{V}(s)$Bu nedenle, A2C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A2C'nin, A3C'nin, A2C'nin, A3C'nin, A3C'nin, A2C'nin, A2C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'nin, A3C'in, A3C'nin, A3C'nin, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in ve A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C'in, A3C, A3C, A3C, A3C, A3C, A3C, A3C, A3C, A3C, A, A, A3C, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A, A

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题(Problem)

Normal REINFORCE etkili ama kötü bir yol.$G_t$Bu sesin çarpıtı 10 kat daha fazla olabilir.$\nabla \log \pi$Yeniden, elde edilen dereceli tahminci stratejinin daha az DQN ile aynı mesafeyi değiştirmesi için binlerce dönüş gerektirir.

方差来自使用原始回报──减去基线 $b(s_t)$, yani öğrenilen değer de dahil olmak üzere herhangi bir durum fonksiyonu, değişmeyecek, fark düşecek ve en iyi temel çizgi olarak gerçekte hesaplanabilir.$\hat{V}(s_t)$     $\nabla \log \pi$相乘的量就是*优势(Yarar) *:

```math
A(s, a) = G - \hat{V}(s)
```

动作产生高于平均水平的回报就好,低于平均水平就差. 带有学习型评论家的 REINFORCE就是*演员评论家*──评论家为演员提供低方差的教学信号.

## 概念(Konsep)

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$Taktiği, örneği ve eylemleri, taktik derecesi eğitimi.
- **评论家（Critic）** $V_\phi(s)$: Durumdan çıkış beklentilerinin değerlendirilmesi, en aza indirgenmesi$(V_\phi(s) - \text{target})^2$訓練──

**优势。**两种标准形式:

- *MC 优势:* $A_t = G_t - V_\phi(s_t)$无偏,方差较高
- *TD 优势:* $A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$有偏,因为使用 $V_\phi$, ama 方差低得多──也称 *TD残差(TD Geri kalan) * $\delta_t$- Evet.

**n 步优势（n-step Advantage）。**Arasındaki değer:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$Tam bir TD,$n = \infty$Evet, çoğu Atari kullanımı$n = 5$,MuJoCo 上的PPO使用 $n = 2048$- Evet.

**广义优势估计（Generalized Advantage Estimation，GAE）。**Schulman等(2016) tüm n 步优势做指数加权平均:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

İçlerinden $\lambda \in [0, 1]$- Evet.$\lambda = 0$TD (a)$\lambda = 1$MC 高方差、无偏) $\lambda = 0.95$2026 yılının belirlenmiş değeri; fark ve farkın gerekli ölçüye ulaşıncaya kadar düzenlenir.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**- Evet .$N$个并行环境各收集 $T$步,计算每步优势, 合并批量上更新演员和评论家,然后重复──它是A3C 更简单更容易扩展的同类方法──

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**2016 yılında yapılan bir teklif.$N$个工作线程,每个运行一个环境――各工作线程根据自身轨迹在本地计算梯度,再异步应用到共享参数服务器――无需回放缓冲区,因为不同轨迹使工作线程的数据相关――A3C 证明可以在CPU上大规模训练――2026年,基于GPU的A2C (GPU) 批量并行环境) 主导,因为GPU daha çok büyük批量适合――

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

Üç bölümün bir kısmı stratejik dereceli kayıp, değer geri dönüş ve ödüllerdir.`c_v ~ 0.5`- Evet.`c_e ~ 0.01`Klasik bir başlangıç değeri.

```figure
actor-critic
```

## 动手实现(Build It)

### 第 1 步:评论家(Adım 1: eleştirmen)

Usual Error (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (MED) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M)))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))$V_\phi(s) = w \cdot \text{features}(s)$- ...

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

Bu yüzden, bu yayınlar, yayınlar ve yayınlar için yayınlanmıştır.

### 第 2 步:n 步优势(Adım 2: n-adım avantajı)

给定长度为 $T$Bu yolculuk, kendiliğinden yürütülmüş olan son yolculuklar.$V(s_T)$- ...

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

`returns`Yorumcu'nun hedefleri;`advantages`Kullanıcıya$\nabla \log \pi$- Evet.

### 第 3 步:组合更新(Adım 3: birleşik güncelleştirme)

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

采用同策略方式,每条轨迹更新一次,演员与评论家使用独立学习率──

### 第4 步:并行化,A3C ile A2C(Adım 4: paralelleşme)

- **A3C：**Başlatma$N$个线程,各自运行环境与前向传播,定期向共享主节推送梯度更新;;主节不加锁,竞态可以接受,只会增加噪音;;
- **A2C：**Çekilme süreci içinde$N$个环境实例,将观测堆叠为 `[N, obs_dim]`批量,批量前向、批量反向传播──GPU kullanım oranı daha yüksek, kesinlik, ayrıca daha kolay analiz, 2026 yılının standart programıdır──

Anlamak için, oyuncak kodları tek bir ip kullanmak; A2C'ye dönüştürmek için sadece üç iplik numpy gerekir.

## 常见陷(Şeytanlar)

- **演员梯度之前的评论家偏差。**评论家 if random,基线就没有信息,相当于在纯噪音上训练――开策略梯度前前前预热评论家几百步,或采用较低演员学习率――
- **优势归一化。**Her bir toptaki avantajlar, neredeyse maliyet artımını engelleyen, ancak önemli ölçüde sabit bir eğitim sağlayan sıfır ortalama değer, birim standart fark olarak birleştirilir.
- **共享主干。**Resim içeriği altında, oyuncu ve yorumcular paylaşım özelliklerini çekiciler kullanmaktadır, bağımsız çıkış başlıkları, paylaşım özellikleri aynı anda iki tür kayıplardan yararlanabilir.
- **同策略约定。**A2C'nin her veri bir kez yenilenir.
- **熵坍缩。**Hiç .$c_e > 0$Bu yüzden, strateji birkaç yüz kez güncelleştirildikten sonra neredeyse kesinleşecek ve araştırmayı durdurulacak.
- **奖励尺度。**优势幅度依赖奖励尺度――奖励将归化,例如分开运行标准差,让不同任务的梯度幅度相一致――

## 实际应用(Use It)

2026 yılında az sayıda A2C/A3C seçimi yapıldı, ancak sonraki yöntemler tüm bunların yapılarını geliştirmekteydi:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

2026'da bir makalede  üstünlükleri görelim,  yorumcuları düşünmeliyiz.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-actor-critic-trainer.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Dünyada 4×4 网格, MC 优势 $(G_t - V(s_t))$訓練演員評論家── ⇒ 6. Sınıf ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒    ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒        ⇒ ⇒ 
2. **中等。**改用 TD 残差优势 $(r + \gamma V(s') - V(s))$, her bir toptaki avantajların farkını ölçmek için ne kadar düştü?
3. **困难。**实现 GAE(λ),扫描 $\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$, son geri dönüşü ve örnek verimliliği ilişkisini çizmek.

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

## 延伸阅读(Daha Fazla Okumak)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)A3C, ilk değişiklik gösterileri
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)- Evet.
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf)Bu nedenle, bu konularda, bir dizi farklılık vardır.
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561):带 V-trace 离策略修正的可扩展分布式演员评论家──
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)Bu nedenle, A2C/PPO üretim sınıfı 
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms)İki zaman ölçüsü:
