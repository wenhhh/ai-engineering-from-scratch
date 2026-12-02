# 蒙特卡洛方法: from完整回合中学习(Monte Carlo Metodları  Tam bölümlerden öğrenme)

> 动态规划需要模型,蒙特卡洛方法 (Monte Carlo,MC) 只有回合──运行策略,观察回报,取其平均──强化学习中最简单的思路,也是理解后续所有内容的关键──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题(Problem)

Hareket planı çok güzel ama her durumu ve hareketini soruyorsun diyelim.$P(s' \mid s, a)$◊ gerçek dünya neredeyse hiçbir şeyi karşılamıyor. ◊ makineler, ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊    ◊       ◊       ◊                                                                                                                                                     

Sadece çevreyi kullanan bir yöntem gerek.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`Bu Monte Carlo'nun yöntemidir.

DP'den MC'ye dönüşüm önemli bir düşünce biçiminde: * bilinen modelden + kesin rezervasyon* yönüne * örnek yolundan + ortalama geri dönüş*。 Fırt farkı büyümüştür, ancak uygulanabilirlik kapsamı büyük ölçüde genişlemiştir。 Bu ders sonrası tüm güçlü kimyasal öğrenme algoritmaları, zaman aralığı, TD) 、Q öğrenme、REINFORCE、PPO、GRPO, aslında tüm Monte Carlo tahmincileri, bazıları da bu temel üzerinde kendi üzerine yüklenmiştir.

## 概念(Konsep)

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$, içinden $G^{(i)}(s)$- Evet .$\pi$Aşağı ziyaret$s$后观测到的回报──

**首次访问与每次访问 MC。**Eğer bir birlikte çok ziyaret durumunu$s$MC'ye ilk ziyaret ilk ziyaretten sonra yapılan geri dönüşü sadece sayır; her ziyaret MC'ye tüm ziyaretler sayılır. İlk ziyaret MC'ye tarafsızdır; her ziyaret MC'ye sınırlı bir döngüden sonra biraz tarafsız olabilir, çünkü her döngüde rastlantı sayısına karşı geri dönüş ortalaması vardır ve bu sayının geri dönüşle ilişkili olması mümkündür, ancak ziyaret sayısı son bulmaya başlayınca, her ikisi de karşılaşıyor.$V^\pi(s)$❖ İlk ziyaret daha kolay analiz,样本独立同分布,iid); her ziyaret daha fazla veriyi kullanır, pratikte genellikle daha hızlı olarak elde edilir.

**增量均值（Incremental Mean）。**无需存储全部回报, sadece yenileme gerek:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为 $V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$, içinden $\alpha = 1/n$- Evet.$1/n$换成常数步长 $\alpha \in (0, 1)$- Evet , takip edebiliyorum .$\pi$变化不平稳 MC 估计器── bu değişim MC'den TD'ye kadar yeniden modern güçlü kimyasal öğrenme algoritmasının gelişmesine kadar geçer.

**探索现在成为问题。**DP 通過枚举遍历各州,MC sadece strateji ziyaret 図の状態をみることができる.$\pi$Durum alanının büyük bölgesi artık asla alınamaz, değer değerlendirme her zaman sıfırdır. Tarihsel sırayla üç çözüm vardır:

1. **探索性起点（Exploring Starts）。**Her bir süreç, başlangıçtan başlamak için geçerlidir. Ancak bu gerçek değildir.
2. **ε-贪心（ε-greedy）。**Öte yandan, bu durum daha da kötüye gidiyor.$\epsilon$选择随机动作──渐近地, tüm durumlar 动作对都能得到采样──
3. **离策略 MC（Off-policy MC）。**Davranış stratejisi$\mu$Aşağıdaki verileri toplamak, önemiyle örnekleme yaparak (Importance Sampling,IS) öğrenme hedef stratejisi$\pi$◊ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                           

**蒙特卡洛控制（Monte Carlo Control）。**像策略代一样执行评估 → 改进 → 评估, fakat değerlendirmek şablonlara dayanır:

1. 运行  İşlem$\pi$Bir tane bul.
2. 根据观测回报更新 $Q(s, a)$- Evet.
3. Yapmak$\pi$ olmak $Q$Bu bir hırs.
4. 重复上述过程──

Her bir kişiye sınırsız ziyaretler yapılır.$\alpha$满足 Robbins-Monro 条件), 概率 1 收到 $Q^{\ast}$和 $\pi^{\ast}$- Evet.

```figure
epsilon-greedy
```

## 动手实现(Build It)

### 第 1 步:执行轨迹,得到 (s, a, r) 列表(Adım 1: dağıtım)

```python
def rollout(env, policy, max_steps=200):
    trajectory = []
    s = env.reset()
    for _ in range(max_steps):
        a = policy(s)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r))
        s = s_next
        if done:
            break
    return trajectory
```

Model gerekmiyor, sadece gerek.`env.reset()`和 `env.step(s, a)`                                                                                                                                                                                                                                                              

### 第2 步:反向扫描计算回报(Adım 2: hesaplama sonuçları)

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历, karmaşıklık için $O(T)$❖ Geri dönüş$G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第 3 步:首次访问 MC 评估(Adım 3: İlk ziyaret MC değerlendirme)

```python
def mc_policy_evaluation(env, policy, episodes, gamma=0.99):
    V = defaultdict(float)
    counts = defaultdict(int)
    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for t, ((s, _, _), G) in enumerate(zip(trajectory, returns)):
            if s in seen:
                continue
            seen.add(s)
            counts[s] += 1
            V[s] += (G - V[s]) / counts[s]
    return V
```

Üç行完成核心工作: ilk ziyaret sırasında işaretleme durumu, sayıyı artırmak, çalışma ortalama değerini yenilemek.

### 第 4 步:同策略 ε-贪心 MC 控制(Adım 4: ε-açık MC kontrol)

```python
def mc_control(env, episodes, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    counts = defaultdict(lambda: {a: 0 for a in ACTIONS})

    def policy(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for (s, a, _), G in zip(trajectory, returns):
            if (s, a) in seen:
                continue
            seen.add((s, a))
            counts[s][a] += 1
            Q[s][a] += (G - Q[s][a]) / counts[s][a]
    return Q, policy
```

### 第 5 步:与DP 金标准比较(Adım 5: DP altın standardı ile karşılaştırın)

Sayıları son bulmaya başlamıştı.$V^\pi$MC  tahminleri, 2. sınıf DP  sonuçlarıyla uyumludur.`~0.1`- Evet.

## 常见陷(Şeytanlar)

- **无限回合。**MC 要求回合*终止*──如果策略可能无限循环,设置 `max_steps`Üst sınır, ıııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı
- **方差。**MC kullanın tam geri dönüş.$V(s_0)$Aynı boyut değişimleri, TD 方法 (第 04 课)
- **状态覆盖。**İlk kez, C#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m#m
- **非平稳策略。**Eğer $\pi$发生变化(如 MC 控制),旧回报来自不同策略──常数 α 的 MC 可以处理,样本平均 MC 则不能──
- **离策略重要性采样。**权重 $\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆──用逐决策加权的重要性采样限制它,或改用 TD──

## 实际应用(Use It)

2026 yıl Monte Carlo yönteminin kullanımı:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) 通过$n$步回报或广义优势估计 (Generalized Advantage Estimation, GAE), pur MC (MK) 完全回报) ve pur TD (TD) 单步自举) arasında yerleşik değerlerdir.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-mc-evaluator.md`- ...

```markdown
---
name: mc-evaluator
description: 通过蒙特卡洛轨迹评估策略，生成收敛报告，并在可用时与 DP 比较。
version: 1.0.0
phase: 9
lesson: 3
tags: [rl, monte-carlo, evaluation]
---

给定一个环境（按回合运行，提供 reset+step API）和一个策略，输出：

1. 方法。首次访问还是每次访问 MC，并说明理由。
2. 回合预算。目标回合数、方差诊断、预期标准误差。
3. 探索计划。ε 调度（如需要）或探索性起点。
4. 金标准比较。表格任务使用 DP 最优 V*；否则使用 Q 学习 / PPO 基线提供的界。
5. 终止检查。最大步数限制、超时、非终止轨迹的处理方式。

没有有限时域上限时，拒绝对非回合式任务运行 MC。对于表格任务，每个状态不足 100 个回合时拒绝报告 V^π 估计。将动作方差为零的策略标记为探索风险。
```

## 练习(Eğitimler)

1. **简单。**4×4 网格世界中实现均随机策略的首次访问 MC 评估──运行 10,000 回合,绘制 $V(0,0)$回合数变化曲線,并与 DP 答案比较──
2. **中等。**Çekil$\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较 20,000 回合后的平均回报──曲线是什么形状?偏差方差权衡体现在在哪里?
3. **困难。**Önemliliğiyle gerçekleştirilen stratejiler MC:$\mu$Aşağıda veriler toplamak, tahmin kesinliği en iyi strateji$\pi$$V^\pi$◊Bireysel olarak, karar verme ve karar verme konusunda en az hangi yöntemi var?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛（Monte Carlo） | “随机采样” | 对来自分布的独立同分布样本取平均以估计期望。 |
| 回报（Return）$G_t$ | “未来奖励” | 从步骤 $t$ 到回合结束的折扣奖励总和：$\sum_{k\ge 0} \gamma^k r_{t+k+1}$。 |
| 首次访问 MC（First-visit MC） | “每个状态只计一次” | 只有回合中的首次访问对价值估计有贡献。 |
| 每次访问 MC（Every-visit MC） | “使用所有访问” | 每次访问都计入，有限样本下略有偏差，极限下一致，且样本效率更高。 |
| ε-贪心（ε-greedy） | “探索噪声” | 以概率 $1-\epsilon$ 选贪心动作，以概率 $\epsilon$ 选随机动作。 |
| 重要性采样（Importance Sampling） | “纠正从错误分布采样的影响” | 用 $\pi(a \mid s)/\mu(a \mid s)$ 的乘积对回报重新加权，从 $\mu$ 的数据估计 $V^\pi$。 |
| 同策略（On-policy） | “从自己的数据学习” | 目标策略 = 行为策略。例如普通 MC、PPO、SARSA。 |
| 离策略（Off-policy） | “从别人的数据学习” | 目标策略 ≠ 行为策略。例如重要性采样 MC、Q 学习、DQN。 |

## 延伸阅读(Daha Fazla Okumak)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf)Klasik Özetler
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726)İlk ziyaret ve her ziyaret analiz edilmiştir.
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf)MC ile diğer kontroller arasında bir fark vardır.
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)Modern Low Fase Değişimi 估计器。
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343)İlk büyük çapta yapılan deney gösterisi MC/TD kendim için  karşılığı  insanüstü seviyesine kadar, bu aşamada tüm derslerin ikinci yarısının kavramının önündedir.
