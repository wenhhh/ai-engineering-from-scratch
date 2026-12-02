# 马尔可夫 karar verme süreci, durum, hareket ve ödülleri

> Markov Karar Verme Süreci (MDP) beş bölümden oluşur: durum, hareket, dönüşüm, ödüllendirme ve indirim faktörü, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学习, 强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学的强化学

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（概率与分布），阶段 2 · 01（机器学习分类）
**Time:** 约 45 分钟

## 问题(Problem)

Siz bir oyunculu, bir akıllı kişi, bir aktör, bir aktör ya da bir strateji oluşturur musunuz?

监督学习(Bağımlı Öğrenme)提供 `(x, y)`样本对,要求你适合函数──强化学习不提供标签,只提供连续状态──你采取的动作和标量奖励──这步棋赢了吗?补充决策省钱了吗?交易利了吗?大语言模型(Large Language Model,LLM)刚生成的词元(Token) Yargıçın daha yüksek bir ödül vermesine izin verdi mi?

Bu süreçte, insan karşısında yapılan son güçlü kimyasal eğitimleri de dahil olmak üzere tüm güçlü kimyasal öğrenme algoritmalarının biçimlendirilmesi gerekir. İnsan karşısında yapılan güçlendirme öğrenmesi, RHF) ve grup karşılığı strateji optimizasyonu, Group Relative Policy Optimization, GRPO) döngüsü, tüm bu yapı üzerinde optimizasyon sağlar.

## 概念(Konsep)

![马尔可夫决策过程：状态、动作、转移、奖励、折扣因子](../assets/mdp.svg)

**五个组成对象。**

- **状态（State）** $S$Bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar, bilgisayar,
- **动作（Action）** $A$Seçilebilir işlemler, örneğin yukarı, aşağı, sol, sağ hareket, bir adım oynamak veya bir kelime çıkarmak.
- **转移（Transition）** $P(s' \mid s, a)$: belirlenmiş durum$s$Hızlı hareketler$a$后,下一状态的分布──国际象棋中是确定性的,库存问题中是随机的,大语言模型解码中几乎确定──
- **奖励（Reward）** $R(s, a, s')$Örneğin, kazanç = +1、 başarısızlık = -1, gelir azaltma maliyeti, veya GRPO'nun karşılaştırma oranı
- **折扣因子（Discount）** $\gamma \in [0, 1)$Gelecek ödüller, mevcut ödüllerin ağırlığı ile karşılaştırıldığında:$\gamma = 0.99$100 adımlık bir zaman alanına,$\gamma = 0.9$10 adım daha fazla.

**马尔可夫性质（Markov Property）** $P(s_{t+1} \mid s_t, a_t) = P(s_{t+1} \mid s_0, a_0, \ldots, s_t, a_t)$Gelecek sadece mevcut durumlara bağlıdır. Eğer oluşmuyorsa, durumun tamamlanmamış olduğunu gösterir.

**策略与回报（Policies and Returns）。**策略 $\pi(a \mid s)$                                                                                                                                                                                                                                                              $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$Bu ödüllerin toplam indirimleri ve değeri.$V^\pi(s) = \mathbb{E}[G_t \mid s_t = s]$- Evet .$\pi$Aşağıdan$s$Çıkışın beklentileri$Q^\pi(s, a) = \mathbb{E}[G_t \mid s_t = s, a_t = a]$Bu iki yöntemin birinden, daha sonra bu gelişmelerden dolayı, her türlü güçlendirme öğrenme algoritması tarafından tahmin edilmektedir.$\pi$- Evet.

**贝尔曼方程（Bellman Equations）。**Bu aşamada tüm içerikler aşağıdaki hareket noktası yöntemi kullanıyor:

```math
\begin{aligned}
V^\pi(s) &= \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')] \\
Q^\pi(s, a) &= \sum_{s', r} P(s', r \mid s, a) [r + \gamma \sum_{a'} \pi(a' \mid s') Q^\pi(s', a')]
\end{aligned}
```

Bu aşamada yapılan ödüllerin                                                                                                                                                                                                                                                            

```figure
discount-horizon
```

## 动手实现(Build It)

### 第 1 步:微型确定性 MDP(Adım 1: küçük bir belirleyici MDP)

构建一个4×4 网格世界:智能体从左上角出发,右下角为终点,每步奖励为 -1,动作集合为 `{up, down, left, right}`参见 `code/main.py`- Evet.

```python
GRID = 4
TERMINAL = (3, 3)
ACTIONS = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

def step(state, action):
    if state == TERMINAL:
        return state, 0.0, True
    dr, dc = ACTIONS[action]
    r, c = state
    nr = min(max(r + dr, 0), GRID - 1)
    nc = min(max(c + dc, 0), GRID - 1)
    return (nr, nc), -1.0, (nr, nc) == TERMINAL
```

五行就描述了整个环境:确定性转移、恒定的每步惩罚,以及吸收终止状态――

### 第2 步:执行策略轨迹(Adım 2: Bir politika oluşturmak)

策略, durumdan hareket dağılımına kadar bir işleftir. En basit olan ise, 均随机策略.

```python
def uniform_policy(state):
    return {a: 0.25 for a in ACTIONS}

def rollout(policy, max_steps=200):
    s, total, steps = (0, 0), 0.0, 0
    for _ in range(max_steps):
        a = sample(policy(s))
        s, r, done = step(s, a)
        total += r
        steps += 1
        if done:
            break
    return total, steps
```

Bu 4×4 çerezde ortalama geri dönüş -60 ila -80 arasıdır. En iyi geri dönüş -6'dur.

### Üçüncü adım: Berlin'de yapılan hesaplama yöntemleri ile.`V^π`(Adım 3: Tam Bellman değerlendirme)

Küçük MDP için, Berlin denklemidir.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in all_states()}
    while True:
        delta = 0.0
        for s in all_states():
            if s == TERMINAL:
                continue
            v = 0.0
            for a, pi_a in policy(s).items():
                s_next, r, _ = step(s, a)
                v += pi_a * (r + gamma * V[s_next])
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

Bu, Sutton ve Barto öğretim malzemelerindeki ilk algoritmadır ve tüm sonraki güçlü kimyasal öğrenme yöntemlerinin teorik temelidir.

### 第4 步:`γ`Yapılan işlemler, bir simgelik simgesel bir simgelik simgesel bir simgelik simgesel bir simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simgelik simge

Etkili bir zaman alanı var.$1 / (1 - \gamma)$- Evet.$\gamma = 0.9$→ 10 步;$\gamma = 0.99$→ 100 步;$\gamma = 0.999$→ 1000 步。

过低会让智能体只顾眼前; 过高则使信用分配 (Credit Assignment) 噪音增加, çünkü birçok erken adımların ortak etkisiyle uzak gelecekte ödüller elde edilir.$\gamma = 1$, çünkü 回合短且有界──控制任务使用 `0.95–0.99`,长时域策略游戏使用 `0.999`- Evet.

## 常见陷(Şeytanlar)

- **非马尔可夫状态。**Eğer bir karar gerektiriyorsa,  status就不能只有当前观测── çözüm yöntemi: 堆叠(Atari 上的 DQN 堆叠 4 ), veya döngü durumu kullanmak için  status就不能只有当前观测──
- **稀疏奖励（Sparse Rewards）。**Büyük bir durum alanında, sadece kazanç sırasında ödüllendirme neredeyse öğrenilmez bir strateji vardır. Ödüllendirme şeklinde yapılabilir.
- **奖励投机（Reward Hacking）。**优化代理奖励往往会产生异常行为──OpenAI'nin yarış gemisi akıllı vücutları sürekli döngüye dönerek araç toplar, yarışları tamamlamaz──itmek zorunlu olarak ödülleri alternatif göstergelere göre değil, hedef sonuçlara göre tanımlamak gerekir──
- **折扣因子设定错误。**无限时域任务中使用 $\gamma = 1$Tüm değerleri sonsuz hale getirir.$\gamma < 1$- Gelin.
- **奖励尺度（Reward Scale）。**{+100, -100} {+1, -1} ile karşı karşıya aynı en iyi stratejiler, ancak farklı derecelerin genişliği getirir.`[-1, 1]`- Evet.

## 实际应用(Use It)

2026 yılının teknik                                                                                                                                                                                                                                                             

| 场景 | 状态 | 动作 | 奖励 | γ |
|-----------|-------|--------|--------|---|
| 控制（移动、操作） | 关节角度 + 速度 | 连续力矩 | 按任务塑形 | 0.99 |
| 游戏（国际象棋、围棋、扑克） | 棋盘 + 历史 | 合法走法 | 胜利=+1 / 失败=-1 | 1.0（有限时域） |
| 库存 / 定价 | 库存 + 需求 | 订货量 | 收入 - 成本 | 0.95 |
| 大语言模型的 RLHF | 上下文词元 | 下一个词元 | 结束时奖励模型评分 | 1.0（每回合约 200 个词元） |
| 用于推理过程的 GRPO | 提示词 + 部分回答 | 下一个词元 | 结束时验证器给出 0/1 | 1.0 |

 herhangi bir eğitim döngüsünü yazmadan önce, önce bu beş bileşenini yazın.  Çoğu  强化学习不起作用 sorunu, kağıt üzerinde eksik MDP tanımına kadar uzanır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-mdp-modeler.md`- ...

```markdown
---
name: mdp-modeler
description: 根据任务描述生成马尔可夫决策过程规范，并在训练前标出建模风险。
version: 1.0.0
phase: 9
lesson: 1
tags: [rl, mdp, modeling]
---

给定一个任务（控制 / 游戏 / 推荐 / 大语言模型微调），输出：

1. 状态。给出精确的特征向量或张量规范，论证马尔可夫性质。
2. 动作。给出离散集合或连续范围，以及维度。
3. 转移。说明是确定性的、具有已知模型的随机转移，还是仅可采样。
4. 奖励。给出函数与来源，区分稀疏奖励与塑形奖励、终止奖励与逐步奖励。
5. 折扣因子。给出数值，并解释所选时域的依据。

如果状态不满足马尔可夫性质，且未明确说明采用帧堆叠或循环状态，则拒绝交付该 MDP。拒绝任何未按目标结果定义的奖励。标出无限时域任务中的任何 `γ ≥ 1.0`。若奖励范围超过典型单步奖励的 100 倍，标记为潜在的梯度爆炸来源。
```

## 练习(Eğitimler)

1. **简单。**- Evet .`code/main.py`Ortalama 4×4 网格世界和随机策略轨迹──运行 10,000 回合, rapor 回报的平均值与标准差,并与最佳回报(-6) 比較──
2. **中等。**Ortalama strateji ayrımcılığı$\gamma \in \lbrace 0.5, 0.9, 0.99 \rbrace$,运行 `policy_evaluation`❖ Kendiliğinden `V`4×4 için yazın, neden açıklayın.$\gamma$Daha büyük zaman sonun yakınında durum değerinin büyümesi daha hızlıdır.
3. **困难。**Dünyayı her zamanki gibi değiştirmek: Her hareket olasılıkla$p = 0.1$滑向相邻方向── yeniden değerlendirme stratejisi──`V[start]`- İyi mi yoksa kötü mi?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫决策过程（MDP） | “强化学习问题设定” | 满足马尔可夫性质的元组 $(S, A, P, R, \gamma)$。 |
| 状态（State） | “智能体看到什么” | 在所选策略类下描述未来动态的充分统计量。 |
| 策略（Policy） | “智能体的行为” | 条件分布 $\pi(a \mid s)$ 或确定性映射 $s \to a$。 |
| 回报（Return） | “总奖励” | 从当前步骤起的折扣总和 $\sum \gamma^t r_t$。 |
| 价值（Value） | “状态有多好” | 在 $\pi$ 下从 $s$ 出发的期望回报。 |
| 动作价值（Q-value） | “动作有多好” | 在 $\pi$ 下从 $s$ 出发、首个动作取 $a$ 时的期望回报。 |
| 贝尔曼方程（Bellman Equation） | “动态规划递推” | 将价值 / Q 值分解为单步奖励与后继状态折扣价值之和的不动点关系。 |
| 折扣因子（Discount）$\gamma$ | “未来与当前的权衡” | 远期奖励的几何权重；有效时域为 $\approx 1/(1-\gamma)$。 |

## 延伸阅读(Daha Fazla Okumak)

- [Sutton 与 Barto（2018）：《强化学习导论》，第 2 版](http://incompleteideas.net/book/RLbook2020.pdf)Klasik öğretim malzemeleri: 3. bölüm MDP ve Berlin'in yöntemi ile tanıştırılır. 1. bölüm ödül ihtimalini açıklar.
- [Bellman（1957）：《动态规划》](https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming)- ...Bellman denkleminin kaynağı.
- [OpenAI Spinning Up：第 1 部分，关键概念](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)MDP'nin kısa ve kapsamlı bir giriş bilgisi:
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)Çözüm: Çözüm ve çözüm yöntemleri hakkında:
- [Littman（1996）：《序贯决策算法》（博士论文）](https://cs.brown.edu/media/filer_public/d1/a6/d1a6f66a-289a-4b81-9596-417114843489/littman.pdf)MDP'nin nasıl hareketli bir planlama örneği olarak kullanılacağını açıkça belirtmek
