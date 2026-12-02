# 时序差分:Q 学习与 SARSA(Vakt Farkı  Q-Learning & SARSA)

> 蒙特卡洛 yöntemi, bir dönemi sona erdirmek için beklenmelidir. 时序差分 (TD) ️ Zaman farkı,TD) ️ aşağıdaki durumun değer değerini tahmin ederek, her adımdan sonra yenileştirilir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划），阶段 9 · 03（蒙特卡洛）
**Time:** 约 75 分钟

## 问题(Problem)

Monte Carlo yöntemi geçerlidir, ancak iki pahalı gereksinim vardır: döngü bitirilmelidir ve ancak son dönüş tamamlanana kadar yenilenmelidir.

动态规划恰好相反,零方差的自举备份采用,但要求模型已知──

时序差分学习取两者长度──由单次转移 $(s, a, r, s')$构建单步目标 $r + \gamma V(s')$,让 $V(s)$Yakınlığa doğru, model gerektirmez, tam bir çevre gerektirmez.$V$Bu, bir fark yaratır, ancak fark MC'den çok daha düşüktür ve ilk adımdan beri çevrimiçi olarak güncellenir.

Bu, DQN、A2C、PPO ve SAC'ın çekirdek dönüş noktasını içeren tüm modern güçlendirme öğrenme yöntemleri, 9. aşamalı aşamalı bir aşamalı TD 更新 üzerinde birleştirme fonksiyonunun yaklaşımında ve çeşitli tekniklerde bulunmaktadır.

## 概念(Konsep)

![Q 学习与 SARSA：离策略的最大值与同策略的 Q(s', a')](../assets/td.svg)

**V 的 TD(0) 更新：**

```math
V(s) \leftarrow V(s) + \alpha [r + \gamma V(s') - V(s)]
```

方括号中量是 TD 误差 $\delta = r + \gamma V(s') - V(s)$MC'ye eşittir .$G_t - V(s_t)$Bu yüzden, bu konuda bir şey yapmamalıyız.$\alpha$满足 Robbins-Monro 条件($\sum \alpha = \infty$- Evet.$\sum \alpha^2 < \infty$), ve tüm durumlar sınırsız ziyaret edilmektedir.

**Q 学习（Q-learning）。**Kontrol için kullanılan bir strateji:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \max_{a'} Q(s', a') - Q(s, a)]
```

`max`假设从 $s'$起执行*贪心*策略,不管智能体实际采取什么动作──这种解让智能体通过 ε-贪心探索,同时让 Q学学到$Q^{\ast}$〔Mnih 等(2015) 〔Atarı 上的深度 Q 学习〕第 05 课〕

**SARSA。**Bir çeşit strateji TD  metodu:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma Q(s', a') - Q(s, a)]
```

Adı:$(s, a, r, s', a')$◊SARSA 使用智能体下一步*实际*采取的动作 $a'$Açgözlülükten ziyade .`argmax`                                                                                                                                                                                                                                                              $\pi$$Q^\pi$- Evet .$\epsilon \to 0$时,极限为 $Q^{\ast}$- Evet.

**悬崖行走中的差别。**Klasik tepesi yürüyüş görevlerinde, 崖奖励为 -100──Q 学习学会沿悬崖边走最优路,但探索时偶尔受罚──SARSA Araştırma gürültüsü ölçülürken Q değerini değerlendirir, bu nedenle uçurumdan bir adım uzak güvenli yolları öğrenir──经过训练,当$\epsilon \to 0$Bu, uygulamada çok önemli: Eğer deployment is still exploring, SARSA'nın davranışları daha da korunmaktadır.

**期望 SARSA（Expected SARSA）。**Kullan .$Q(s', a')$- Evet .$\pi$Aşağıdaki beklentiler:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \sum_{a'} \pi(a' \mid s') Q(s', a') - Q(s, a)]
```

方差 SARSA daha düşük, çünkü 采样 gerekmiyor $a'$Modern öğretim malzemeleri genellikle öntanımlı bir seçim olarak kullanılır.

**n 步 TD 与 TD(λ)。**Bekle.$n$步再举,就能在 TD(0) 〜 MC 〜 arasında插值$n=1$Evet TD,$n=\infty$Evet, çok önemli.$(1-\lambda)\lambda^{n-1}$Her şeye .$n$求加权平均──多数深度强化学习使用 3〜20 之间 $n$- Evet.

```figure
qlearning-gridworld
```

## 动手实现(Build It)

### 第 1 步:ε-贪心策略上 SARSA(Adım 1: ε-cinsellik politikası üzerine SARSA)

```python
def sarsa(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})

    def choose(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        s = env.reset()
        a = choose(s)
        while True:
            s_next, r, done = env.step(s, a)
            a_next = choose(s_next) if not done else None
            target = r + (gamma * Q[s_next][a_next] if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s, a = s_next, a_next
    return Q
```

八行完成──与 Q 学习的唯一*区别是目标值那一行──

### 第 2 步:Q 学习(Adım 2: Q-öğrenme)

```python
def q_learning(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    for _ in range(episodes):
        s = env.reset()
        while True:
            a = choose(s, Q, epsilon)
            s_next, r, done = env.step(s, a)
            target = r + (gamma * max(Q[s_next].values()) if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s = s_next
    return Q
```

`max`Bu simge strateji ile stratejiyi ayırt eder.

### 第 3 步:学习曲线(Adım 3: öğrenme eğri)

Her 100 dönüm kayıtları ortalama dönüm noktası.`code/main.py`Bu da bir şey.$\alpha=0.1, \epsilon=0.1$İki kişi de yaklaşık 2.000 kez bir araya geldi ve en iyi şekilde karşılaştılar.

### 第 4 步:与 DP 真值比较(Adım 4: DP gerçeği ile karşılaştır)

运行价值代 (第02 课) Get $Q^{\ast}$,检查 $\max_{s,a} \lvert Q_{\text{learned}}(s,a) - Q^{\ast}(s,a) \rvert$◊ Normal tablo TD 智能体 4×4 网格世界运行后10,000 回合, 误差应在`~0.5`İçinde.

## 常见陷(Şeytanlar)

- **初始 Q 值很重要。**乐观初始化 负奖励任务中取   负奖励任务中取   负奖励任务中取   负奖励任务中取  负奖励任务中取 负奖励任务中取 负奖励任务中取 负奖励任务中取 负奖励任务中取 负奖任务中取 负奖任务中取 负奖任务中取$Q = 0$* keşfetmek,悲观初始化可能永远困住贪心策略──
- **α 调度。**Düzensiz sorunlar kullanılabilir$\alpha$❖ Düşüş$\alpha_n = 1/n$Teorik olarak garanti kazanmak, ama pratikte çok yavaş.$\alpha$Düzgün`[0.05, 0.3]`,并监控学习曲线──
- **ε 调度。**Daha yüksek değerden$\epsilon=1.0$) başlamak, azalmak$\epsilon=0.05$无限探索下极限贪心(Bücük Araştırma ile Sınırdaki Açgözlülük,GLIE)
- **Q 学习中的最大化偏差。** $Q$Bir gürültü var.`max`算子上偏,导致高估──Hasselt'in ikili Q öğrenmesi(İkili Q öğrenme,第 05 课 DDQN 使用) ikili Q ile bunu çözmek için---
- **不终止的回合。**TD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **状态哈希。**状态若为元组或张量,应使用可哈希键:元组而非列表;浮点数元组应先舍入,而不是使用原始值──

## 实际应用(Use It)

2026 yıl TD 方法の応用版图:

| 任务 | 方法 | 原因 |
|------|--------|--------|
| 小型表格环境 | Q 学习 | 直接学习最优策略。 |
| 同策略安全关键任务 | SARSA / 期望 SARSA | 探索时更保守。 |
| 高维状态 | DQN（阶段 9 · 05） | 神经网络 Q 函数，配合回放和目标网络。 |
| 连续动作 | SAC / TD3（阶段 9 · 07） | 对 Q 网络执行 TD 更新，策略网络输出动作。 |
| 大语言模型强化学习（基于奖励模型） | PPO / GRPO（阶段 9 · 08、12） | 演员—评论家架构，使用 GAE 得到 TD 风格优势。 |
| 离线强化学习 | CQL / IQL（阶段 9 · 08） | 加入保守正则化的 Q 学习。 |

2026 yılının makalesinde bahsedilen 强化学习, 九成是 Q 学习或 SARSA'nın genişlemesi── devam etmeden önce, önce kişisel olarak şablonunu yenilemek──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-td-agent.md`- ...

```markdown
---
name: td-agent
description: 为表格或少量特征的强化学习任务选择 Q 学习、SARSA 或期望 SARSA。
version: 1.0.0
phase: 9
lesson: 4
tags: [rl, td-learning, q-learning, sarsa]
---

给定表格或少量特征的环境，输出：

1. 算法。Q 学习 / SARSA / 期望 SARSA / n 步变体。结合同策略与离策略区别和方差，用一句话说明理由。
2. 超参数。α、γ、ε 及衰减调度。
3. 初始化。Q_0 的值（乐观值或零）及理由。
4. 收敛诊断。目标学习曲线；若可用 DP，则检查 `|Q - Q*|`。
5. 部署注意事项。推理时探索将如何表现？是否需要 SARSA 的保守性？

拒绝将表格 TD 应用于超过 10⁶ 个状态的空间。没有最大化偏差警告时，拒绝交付 Q 学习智能体。标出训练全程将 ε 固定为 1.0 的智能体，因为它没有利用阶段。
```

## 练习(Eğitimler)

1. **简单。**4×4 网格 dünyasında Q öğrenimi ve SARSA uygulamak için, 2.000 回合 çalıştırmak, öğrenme eğilimi çizmek için, her 100 回合平均回报)
2. **中等。**构建悬崖行走环境(4×12,最后一行为悬崖,奖励 -100 并重置到起点)  Q 学习 ve SARSA'nın son stratejisini karşılaştırın, ayrılığı kesin gösterin.
3. **困难。**实现双 Q 学习──在带噪奖的网格世界中(每步奖励加入 $\sigma=5$Bu yüzden, bu bir şey değil.$V^{\ast}(0,0)$Ama iki öğrenci de olmaz.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| TD 误差（TD Error） | “更新信号” | $\delta = r + \gamma V(s') - V(s)$，即自举残差。 |
| TD(0) | “单步 TD” | 每次转移后，仅使用下一状态的估计更新。 |
| Q 学习（Q-learning） | “离策略强化学习入门” | 对下一状态动作取 `max` 的 TD 更新；无论行为策略如何，都学习 $Q^{\ast}$。 |
| SARSA | “同策略 Q 学习” | 使用实际下一动作进行 TD 更新，学习当前 ε-贪心 π 的 $Q^\pi$。 |
| 期望 SARSA（Expected SARSA） | “低方差 SARSA” | 用 π 下的期望替代采样的 $a'$。 |
| GLIE | “正确的探索调度” | 无限探索下的极限贪心，是 Q 学习收敛所需条件。 |
| 自举（Bootstrapping） | “在目标中使用当前估计” | TD 与 MC 的区别所在，会引入偏差，但大幅降低方差。 |
| 最大化偏差（Maximization Bias） | “Q 学习高估” | 对有噪声估计取 `max` 会向上偏；双 Q 学习可修复。 |

## 延伸阅读(Daha Fazla Okumak)

- [Watkins 与 Dayan（1992）：Q 学习](https://link.springer.com/article/10.1007/BF00992698):原始论文及收证明。
- [Sutton 与 Barto（2018）：第 6 章，时序差分学习](http://incompleteideas.net/book/RLbook2020.pdf):TD(0) 、SARSA、Q 学习和期望 SARSA。
- [Hasselt（2010）：双 Q 学习](https://papers.nips.cc/paper_files/paper/2010/hash/091d584fced301b442654dd8c23b3fc9-Abstract.html):修复最大化偏差──
- [Seijen、Hasselt、Whiteson、Wiering（2009）：期望 SARSA 的理论与实证分析](https://ieeexplore.ieee.org/document/4927542):期望 SARSA'nın hareketleri
- [Rummery 与 Niranjan（1994）：使用连接主义系统的在线 Q 学习](https://www.researchgate.net/publication/2500611_On-Line_Q-Learning_Using_Connectionist_Systems)Bu nedenle, bu konuda bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma yaparak, bir çalışma, bir çalışma, bir çalışma yaparak, bir çalışma, bir çalışma, bir çalışma, bir çalışma yaparak, bir düzenlemlemlemlemlemlemlemlemlemesi, bir düzenlemesi, bir düzenlemesi, bir düzenlemesi, yaparak, bir düzenlemesi, yaparak, birleştiren, yaparak, bir düzenlemesi, yaparak, yaparak, bir düzenlemesi, yaparak, bir düzenlemesi, yaparak, yaparak, bir düzenlemesi, yaparak, bir düzenlemesi, yaparak, yaparak, bir düzenlemesi, yaparak, bir düzenlemesi, yaparak, bir düzenlemesi, bir düzenlemesi, yapmayı, bir düzenlemesi, bir düzenlemesi, yapmayı, bir düzenlemesi, bir düzenlemesi,
- [Sutton 与 Barto（2018）：第 7 章，n 步自举](http://incompleteideas.net/book/RLbook2020.pdf)Bu nedenle, bu programın en önemli yönleri ise, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, bu programın, en önemli yönleri olan, daha da, en önemli yönleri olan, daha da, daha da en önemli yönleri olan, daha da daha da daha fazla, daha da daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazla, daha fazlası, daha fazlası, daha fazlası, daha fazlası, daha fazlası, daha fazlası, daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha fazlası ile daha kazandı.
