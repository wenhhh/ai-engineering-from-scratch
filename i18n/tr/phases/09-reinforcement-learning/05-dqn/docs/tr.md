# Deep Q 网络(Deep Q-Networks,DQN)

> 2013 yılında,Mnih,Mnih'in orijinal bir görüntü kullanarak tek bir Q öğrenme ağı kullanarak, Atari  oyunlarında tüm klasik güçlü bir bilimsel akıllı bedenleri yendi. 2015 yılında 49'a yayımlanan oyunlar Nature'de yayınlandı.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题(Problem)

Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi Çizgi

Sonuçta, çözüm açıkça görülüyor:$Q(s, a; \theta)$Bu, sadece birkaç yıl süren bir süreçtir. Bu süreçte, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

1. **经验回放（Experience Replay）**移移间的相关性消除──
2. **目标网络（Target Network）**结自举目标──
3. **奖励裁剪（Reward Clipping）**统一梯度幅度──

Atari'nin DQN'i ilk kez aynı yapı, aynı süperparamantal bir dizi orijinal görüntüden çıkıp birkaç kontrol sorunu çözmeye başladı.

## 概念(Konsep)

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**DQN en küçük sinir Q  işlevi üzerinde tek adım TD  kaybı:

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$= 在线网络,每步通过梯度下降更新──$\theta^-$= 目标网络, periodicity from $\theta$复制(約每 10,000 步)$D$= 存储历史转移的回放缓冲区──

**按重要性排序的三个技巧：**

**经验回放。**Kullanılan bir depolama`~10⁶`条转移, her eğitim adımları 随机采用小批量一样―― bu, sürekli  neredeyse aynı olduğu için zaman ilişkisini kırıyor; ağın nadir öğrenilmesini tekrarlayabilmesini sağlar; ayrıca sürekli 梯度更新 ilişkisini ortadan kaldırıyor― yoksa, sinir ağındaki aynı strateji TD on Atari 上会发散──

**目标网络。**Berlin'de aynı ağı kullanmak için iki tarafı da var.$Q(\cdot; \theta)$Bu, hedeflerin her güncelleme sırasında hareket etmesini sağlar. Bu, kendi kendini takip eden bir                                                                                                                                                                                                                                                    $Q(\cdot; \theta^-)$❖ Her bölük$C$步复制 $\theta \to \theta^-$, geri dönüş hedefi binlerce kez yükseltme sırasında sabit kalsın.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$(DDPG、SAC kullanımı) daha düz bir değişim.

**奖励裁剪。**Atari  Ödül oranı 1'den 1000'e kadar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               $\lbrace-1, 0, +1 \rbrace$Bu, ödül oranının önemli görevleri arasında yapılması uygun değildir; sadece olumsuz sayı üzerinde odaklanmak için Atari'ye uygundur.

**双重 DQN（Double DQN）。**Hasselt(2016) Modify Maximum Değişiklik: Using在线网络*选择*动作, using目标网络*评估*动作──

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

Doğrudan değiştirilebilir, etkisi daha iyi.

**其他改进（Rainbow，2017）：**优先回放(更多采样高 TD 误差转移) 、对偶架构(独立的$V(s)$Yöntem: 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0

```figure
f3-dqn-stability
```

## 动手实现(Build It)

Burada kod sadece standart kutu kullanır, numpy gerekmez. Bizler, Mikrotip连续网格 dünyasında el yazılı tek gizli katmanlı çok katmanlı algılama makinesi kullanıyoruz.

### 第 1 步:回放缓冲区(Adım 1: tekrar oynatma tamponu)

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

Atari yaklaşık 106 adet kapasite kullanıyor, orijinal DQN ile aynıdır.

### 第2 步:微型 Q 网络,手写 MLP(Adım 2: Küçük bir Q-ağı)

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

Önceki yazı: 线性层 → ReLU → 线性层――

### 第 3 步:DQN 更新(Adım 3: DQN güncelleştirme)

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

Yapıtı, 4. sınıfın Q öğrenmesi ile aynı, sadece iki noktada farklıdır:$Q(\cdot; \theta)$İnformasyon değil, propagandası;$Q(\cdot; \theta^-)$- Evet.

### 第 4 步: dış kat döngü (Düşeniş 4: dış döngü)

Her seferinde, buna göre.$Q(\cdot; \theta)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\theta^- \leftarrow \theta$❖ Şekil:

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

16 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊                                                                                                                                                                                     

## 常见陷(Şeytanlar)

- **致命三要素。**函数逼近 + 离策略 + 自举可能发散──DQN 用目标网络和回放缓解,二者都不要移除──
- **探索。**ε ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞
- **高估。**Sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesliğidir.`max`Üst tarafı: üretim ortamı her zaman iki ağırlıklı DQN kullanmaktadır.
- **奖励尺度。**Ödül kesimi veya birleştirilmesi; derecelerin ödüllere oranla oran oranı doğru­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练―― erken dönemlerde sadece 20 tane örnek üzerinde bir merdiven aşırı uygunluğa yol açar──
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用陈旧目标──Atari DQN Her 10.000 环境步骤同步── deneyim kuralları her antrenman zaman alanının yaklaşık 1/100 步骤一次──
- **观测预处理。**Atari DQN 堆叠 4                                                                                                                                                                                                                                                           

## 实际应用(Use It)

2026 yılında, DQN  çok az gelişmiş bir yöntemdir, ancak stratejik algoritmanın referans temelinde kalmaktadır:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

Bu deneyimler hala göç edilebilir. SAC, TD3, DDPG, SAC-X, AlphaZero'nun kendinden 缓冲区 ve tüm çevrimdışı güçlü kimyasal öğrenme yöntemlerinde ortaya çıkmıştır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-dqn-trainer.md`- ...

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

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, her döngüden döngüden döngü eğilimi çizmek.
2. **中等。**禁用目标网络,Belman hedeflerinin her iki tarafında da çevrimiçi ağ kullanılıyor.
3. **困难。**添加双重 DQN: 在线网络选择 `argmax a'`, hedef ağ değerlendirmesi. Dünyada 1000 adet ses ödülleriyle çalışan ağlar, etkinleştirilen ve etkinleştirilmeyen ikili DQN'lerle karşılaştırıldığında,`Q(s_0, best_a)`Gerçekle karşılaştırıldığında$V^{\ast}(s_0)$- Farklılık.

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

## 延伸阅读(Daha Fazla Okumak)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602): Opening Deepdewe强化学习的2013 yıl NeurIPS 研讨会论文。
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236): Nature'da yayınlandı
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)- Evet.
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581)- Evet.
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298)Üzerine çeşitli teknikler de eklenmiştir.
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)DQN'nin hedef ağı ve geri dönüş缓冲区, kontrolü için tasarlanmıştır.
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/)Bu ders, bu ders için bir başvuru olarak kullanılmıştır.
