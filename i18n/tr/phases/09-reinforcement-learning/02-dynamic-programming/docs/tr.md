# 动态规划:策略代与价值代(Dinamik Programlama  Politika İterasyonu & Değer İterasyonu)

> 动态规划(Dynamic Programming,DP)就像提前知道答案线索的强化学习:转移函数和奖励函数已给定,只需反复代贝尔曼方程,直到 $V$Ya da$\pi$Bu, her türlü yöntemle ilgili bir temel oluşturur.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题(Problem)

Bilgili bir modeliniz var. İstediğiniz bir durum soruyorsunuz.$P(s' \mid s, a)$和 $R(s, a, s')$◊ stok yöneticisi ihtiyaç dağılımını bilir, ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊     ◊ ◊                                                                                                                                                                                                                                  

无模型强化学习(Model-free RL), t.b. Q 学习、PPO 和 REINFORCE, modelsiz, sadece çevresel olarak tasarlanmıştır.

2026 yılında hala ihtiyaçları var, üç nedeni vardır. Birincisi, Gürültü Dünyası, Dondurulmuş Göl, Klif Yürüme) her zaman DP'yi altın standart stratejisi olarak kullanmak için kullanmak.$V^{\ast}(s_0)$3. Modern offline güçlendirme ve planlama yöntemleri, Monte Carlo Tree Search, MCTS) ✓ AlphaZero'nun aramaları ve aşamaları 9. · 10.

## 概念(Konsep)

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**Bu iki adım yerine getirmek için, strateji değişmez.

1. * değerlendirmek:* 给定策略 $\pi$,反复应用 $V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$- Tamam, tamam.$V^\pi$- Evet.
2. *改进:* 给定 $V^\pi$,令 $\pi$ olmak $V^\pi$Açgözlülük stratejisi:$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$- Evet.

-Görüntüler var. -Her gelişme için.$\pi$Değişmez, bir durum yaratmak için.$V^\pi$严格增加; (b) 确定性策略的空间是有限的──即便状态空间很大,通常也只需要大约520次外层代──

**价值迭代（Value Iteration）。**Bir döngü tarama için değerlendirme ve geliştirme, Berlin'in* en iyi* yöntemi uygulayacak:

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

重复                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$■ son olarak açgözlülükle mücadele stratejisi seçerek, her zaman daha hızlı bir şekilde değerlendirilir.

**广义策略迭代（Generalized Policy Iteration，GPI）。**Bu, birleştirilmiş bir anlayış çerçevesidir. Değer fonksiyonu ve strateji birbirini teşvik eder; her iki yöntemi birbirine uyumlu hale getiren, örneğin değişik değerler generasyon modification strategigenerasyon Q öğrenim  aktör  eleştirmen yöntemleri ve PPO, GPI'nin örnekleri olarak görülür.

**为什么 $\gamma < 1$ 很重要。**Belman hesapları, üst sınırdaki sayıların altında.$\gamma$- 压缩映射:$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$                                                                                                                                                                                                                                                              $\gamma < 1$Bu garantiyi kaybetmek için sınırlı bir zaman alanı veya emicilik sonlandırma durumu gerekir.

```figure
value-iteration-gamma
```

## 动手实现(Build It)

### 第 1 步:构建网格世界 MDP模型(Adım 1: GridWorld MDP modeli oluşturun)

沿用第01 课的4×4 网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向──

```python
SLIP = 0.1

def transitions(state, action):
    if state == TERMINAL:
        return [(state, 0.0, 1.0)]
    outcomes = []
    for direction, prob in action_probs(action):
        outcomes.append((apply_move(state, direction), -1.0, prob))
    return outcomes
```

`transitions(s, a)`Geri dön .`(s', r, p)`Bu tam bir model.

### 第2 步:策略评估(Adım 2: politika değerlendirme)

给定策略 `π(s) = {action: prob}`...Bernman'ın yolculuğuna kadar.$V$İçeğişmez:

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = sum(pi_a * sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a))
                   for a, pi_a in policy(s).items())
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

### 第 3 步:策略改进 (İşlemenin üçüncü aşaması: politika geliştirme)

- Ben de .$\pi$替换为对对 $V$Bu bir açgözlülük.$\pi$Değişiklik yok, sonuçlar geri dönüyor çünkü en iyisini elde ediyoruz.

```python
def policy_improvement(V, gamma=0.99):
    new_policy = {}
    for s in states():
        best_a = max(
            ACTIONS,
            key=lambda a: sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a)),
        )
        new_policy[s] = best_a
    return new_policy
```

### 第 4 步:组合两个步骤(Adım 4: onları birleştir)

```python
def policy_iteration(gamma=0.99):
    policy = {s: "up" for s in states()}   # arbitrary start
    for _ in range(100):
        V = policy_evaluation(lambda s: {policy[s]: 1.0}, gamma)
        new_policy = policy_improvement(V, gamma)
        if new_policy == policy:
            return V, policy
        policy = new_policy
```

4×4 网格中通常46次外层代即可收──输出 $V^{\ast}(0,0) \approx -6$, ve kalıntılı adım sayısını ciddi şekilde azaltma stratejisi.

### 第 5 步:价值代,单循环版本(Adım 5: değer iteraasyonu)

```python
def value_iteration(gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = max(sum(p * (r + gamma * V[s_prime])
                       for s_prime, r, p in transitions(s, a))
                   for a in ACTIONS)
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            break
    policy = policy_improvement(V, gamma)
    return V, policy
```

Aynı hareket, daha az kod.

## 常见陷(Şeytanlar)

- **忘记处理终止状态。**Kabul durumunu uygulamak için, Berman'ın güncelleştirilmesinde, hala işe yaramaz en iyi hareket seçilir.`if s == terminal: V[s] = 0`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **上确界范数与 L2 收敛。**Kullanım`max |V_new - V|`, ortalama değeri değil, teorik güvence, yukarıdaki sınırların değerini hedeflemektedir.
- **原地更新与同步更新。**Yenilemeler`V[s]`(Gauss-Seidel) `V_new`字典(Jacobi)收更快──生产代码使用原地更新──
- **策略中的并列值。**Eğer iki hareketin de aynı Q değerleri varsa,`argmax`Her tur farklı düzlemli işlem yöntemleri kullanılabilir, böylece strateji sabitlenir.
- **状态空间爆炸。**DP her turdaki tarama karmaşıklığı $O(\lvert S \rvert \cdot \lvert A \rvert)$, en fazla 107 个状态 için uygundur.

## 实际应用(Use It)

2026 yılında, DP doğru bir temel çizgi, aynı zamanda planlayıcıların iç kat döngüsüdür:

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

Her zaman birisi en iyi değer fonksiyonunu söylerken, bu DP'nin hareketsiz noktasıdır.$V^{\ast}$Ya da$Q^{\ast}$Bu döngüyü düşünün.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-dp-solver.md`- ...

```markdown
---
name: dp-solver
description: 通过策略迭代或价值迭代精确求解小型表格 MDP，并报告收敛行为。
version: 1.0.0
phase: 9
lesson: 2
tags: [rl, dynamic-programming, bellman]
---

给定模型已知的 MDP，输出：

1. 选择。采用策略迭代还是价值迭代，结合 |S|、|A|、γ 说明理由。
2. 初始化。给出 V_0、初始策略，以及收敛对初始化的敏感性。
3. 停止条件。给出上确界范数容差 ε 和预计扫描轮数。
4. 验证。精确计算 V*(s_0)，并提取贪心策略。
5. 用途。说明如何用这一基线调试或评估基于采样的方法。

拒绝在超过 10⁷ 个状态的空间上运行 DP。没有上确界范数检查时，拒绝声称已收敛。将无限时域任务中的任何 γ ≥ 1 标记为违反收敛保证。
```

## 练习(Eğitimler)

1. **简单。**4×4 网格世界中取 $\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代──需要多少轮扫描才满足 $\max \lvert \Delta V \rvert < 10^{-6}$?$V^{\ast}$4×4 网格 için basıldı.
2. **中等。**                                                                                                                                                                                                                                                              `0.1`)¬) İstatistik tarama sürelerinin sayısı, gerçek ve son$V^{\ast}(0,0)$Hangi neslin sayısı gelirleri daha hızlı ölçer?
3. **困难。**构建修改策略 代:评估时只扫描 $k$轮, 代至收对.$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$Çizim$V^{\ast}(0,0)$误差随 $k$Değişiklik eğilimi. Bu eğilimi değerlendirme ve gelişme arasında nasıl bir denge ortaya koyuyor?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(Daha Fazla Okumak)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf)Bu nedenle, bu konuda bir daha fazla bilgi almak için lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html):严格讨论压缩映射论证。
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)Bu nedenle, bu konuyla ilgili bir çözüm yolu bulunmaktadır.
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/)İlk olarak strateji önerilen 代的论文──
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)DP ile yakın DP / derinlik yoğun kimyasal öğrenim bağlantısı, sonraki her sınıfın temelidir.
