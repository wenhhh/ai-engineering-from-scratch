# 多智能体强化学习(Multi-Agent RL)

> 单智能体强化学习假设环境平稳―― iki öğrenimden bir tane de aynı dünyaya yerleştirmek, bu varsayım başarısız olur: her bir akıllı vücut karşılıklı ortamın bir parçasıdır ve ikisi de değişmektedir――多智能体强化学习 ((Multi-Agent Reinforcement Learning, MARL)

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（Q 学习），阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 45 分钟

## 问题(Problem)

机器人学习在房间中导航,是单智能体强化学习问题──足球队不是, AlphaStar对战StarCraft对手不是,竞价智能体组成的市场不是,两辆车通过四向停车路口进行协商也不是──现实中许多问题对多都不是──

Her türlü zekiyet kuruluşunda, diğer zekiyetler de bir zekiyetin bakış açısından, diğer zekiyetler de bir ortamın parçasıdır. Öğrenme ve değişim davranışları ile birlikte, ortam dengesiz hale gelir.

Bu, tablo yöntemi'nin alınmasını bozuyor, çünkü Q öğrenimi sabit bir çevreye bağımlılık sağlar.

2026 yılının uygulamaları arasında, makineler, trafik yolları, otomatik sürücüler, pazar modelleri, çok akıllı vücutlar, büyük dil modelleri sistemi (cadde 16) ve çok sayıda akıllı oyuncu olan oyunlar vardır.

## 概念(Konsep)

![四种多智能体强化学习范式：独立学习、集中式评论家、自我对弈、联赛](../assets/marl.svg)

**形式化：马尔可夫博弈（Markov Game）。**MDP'nin yayımladığı bir yayın .$S$、 birleşik hareket $a = (a_1, \ldots, a_n)$、                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $P(s' \mid s, a)$、 Her akıllı bedenin ödülü $R_i(s, a, s')$❖ Her akıllı insan$i$Kendi stratejilerinde.$\pi_i$Üstelik kendi kazancını artırmak için ödüller aynıdır.**完全合作**,零和就是**对抗**, mixte则是**一般和**- Evet.

**核心挑战：**

- **非平稳性（Non-stationarity）。**智能体 $i$Görüyorum$P(s' \mid s, a_i)$Sürekli değişime bağlı.$\pi_{-i}$- Evet.
- **信用分配（Credit Assignment）。**Paylaşmak ödülünde, hangi akıllı vücut geldi?
- **探索协调。**智能体, aynı durumu tekrar tekrar araştırmak yerine, karşılıklı bir strateji keşfetmelidir.
- **可扩展性。**联合动作空间随 $n$İndeks artışı.
- **部分可观测性。**Her akıllı insan sadece kendi gözlemlerini görebilir, tüm dünya durumu gizli.

**四种主流范式：**

**1. 独立 Q 学习 / 独立 PPO（Independent Q-learning，IQL；Independent PPO，IPPO）。**Her akıllı vücut kendi Q veya stratejisini öğrenir, diğer akıllı vücutları çevrenin bir parçası haline getirir.

**2. 集中式训练、分散式执行（Centralized Training, Decentralized Execution，CTDE）。**En yaygın modern model. Her akıllı bedenin kendi stratejisi vardır.$\pi_i$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $o_i$Bu nedenle, bu programın temelinde, bir dizi farklı yöntemi oluşturmak ve bir dizi farklı yöntemi oluşturmak gerekir.$Q(s, a_1, \ldots, a_n)$Bu durumun koşulları olarak,
- **MADDPG**(Lowe 等,2017): Her akıllı vücut yoğun bir eleştirmenlik DDPG'sına sahiptir.
- **COMA**(Foerster 等,2017): Using反事实基线,问如果我改选动作 $a'$Ödüller ne kadar?
- 共享评论家的 **MAPPO**- Ne ?**IPPO**(Yu 等,2022): konsentrasyon değer fonksiyonunun PPO kullanımı, 2026 yılında kooperatif MARL'de en büyük nüfus oluşturur.
- **QMIX**(Rashid 等,2018): değer ayrıştır,$Q_{\text{tot}}(s, a) = f(Q_1(s, a_1), \ldots, Q_n(s, a_n))$, tek bir karışım kullanmak

**3. 自我对弈（Self-play）。**Aynı akıllı bedenin iki kopyası birbirine karşı savaşmaktadır.

**4. 联赛训练（League Play）。**Kendi kendini genel ve / / karşı çevreye genişletmek: geçmişi ve mevcut stratejileri korumak, birliği içinde elleriyle birlikte çalışmak ve eğitilmek.

**通信（Communication）。**允许智能体互相发送学习到的消息 $m_i$Foerster ve diğerleri (2016) akıllı vücutlar arasında yapılabilir iletişimin sonuna kadar yapılabileceğini gösterdi.

```figure
f3-marl-orbit
```

## 动手实现(Build It)

Bu ders, 6×6 网格世界 ve iki işbirliği akıllı bedenin, karşılaştırılmış köşelerden çıkış yaparak, aynı hedefe ulaşmak zorundadır.`-1`İki tarafı da var .`+10`参见 `code/main.py`- Evet.

### 第 1 步:多智能体环境(Adım 1: çoklu ajan ortamı)

```python
class CoopGridWorld:
    def __init__(self):
        self.size = 6
        self.goal = (5, 5)

    def reset(self):
        return ((0, 0), (5, 0))  # two agents

    def step(self, state, actions):
        a1, a2 = state
        new1 = move(a1, actions[0])
        new2 = move(a2, actions[1])
        done = (new1 == self.goal) and (new2 == self.goal)
        reward = 10.0 if done else -1.0
        return (new1, new2), reward, done
```

*联合*动作空间为 `|A|² = 16`, tüm bölge iki konumdadır.

### 第 2 步: bağımsız Q 学习(Adım 2: bağımsız Q öğrenme)

Her akıllı vücut kendi Q'sunu yürütür, ortak durum için kilitlenir.

```python
def independent_q(env, episodes, alpha, gamma, epsilon):
    Q1, Q2 = defaultdict(default_q), defaultdict(default_q)
    for _ in range(episodes):
        s = env.reset()
        done = False
        while not done:
            a1 = epsilon_greedy(Q1, s, epsilon)
            a2 = epsilon_greedy(Q2, s, epsilon)
            s_next, r, done = env.step(s, (a1, a2))
            if done:
                Q1[s][a1] += alpha * (r - Q1[s][a1])
                Q2[s][a2] += alpha * (r - Q2[s][a2])
                break
            target1 = r + gamma * max(Q1[s_next].values())
            target2 = r + gamma * max(Q2[s_next].values())
            Q1[s][a1] += alpha * (target1 - Q1[s][a1])
            Q2[s][a2] += alpha * (target2 - Q2[s][a2])
            s = s_next
```

Bu görevde ödüllendirme 密和目标一致, bu nedenle geçerlidir.

### 第 3 步:集中式 Q 与分解价值更新(Adım 3: parçalanmış değer güncelleme ile merkezileştirilmiş Q)

Birleştirme için bir Q kullanın:$Q(s, a_1, a_2)$, paylaşım ödülleri yenilemeye göre.$\pi_i(s) = \arg\max_{a_i} \max_{a_{-i}} Q(s, a_1, a_2)$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊   ◊                                                                                                                                                                                                                                          

### 第4 步:简单自我对,两个对抗智能体(Adım 4: basit kendi oyun)

Aynı akıllı vücut, iki rol.$K$个回合, A'nın güçünü B'ye yeniden kopyalamak.

## 常见陷(Şeytanlar)

- **非平稳回放。**独立智能体的体验回放, tek bir 智能体'tan daha zordur, çünkü eski dönüşümler, günümüzde geçmişteki karşıtıların üretimi tarafından yeniden etiketlenebilir veya yeni bir derecede artırılabilir.
- **信用分配歧义。**长回合后获得共享奖励,谁做了贡献的难以说明;;可用反事实基线;;COMA),或根据智能体进行奖励塑形式;;
- **策略漂移 / 追逐。**Her akıllı bedenin en iyi tepkisi, diğerlerinin güncelleşmesi ve değişmesiyle değişir.
- **通过协调进行奖励投机。**智能体 tasarımcılarının, satışa sunulması gibi, akıllı tasarımcıların beklenmedik bir işbirliği hatası olduğunu fark etti.
- **探索冗余。** İki akıllı vücut aynı durumu keşfeder  hareket karşısında  ayrı ayrı ayar  ödül, veya  rol koşulları
- **联赛循环。**純自我對可能陷入优势循环──多種對手的聯盟訓練解決──
- **样本爆炸。** `n`个智能体 × 状态空间 × 联合动作――, 个智能体 × 状态空间 × 联合动作――, 个智能体 个智能体 个策略输出头――, 个智能体 × 状态空间 × 联合动作――, 个智能体 × 状态空间 × 联合动作――, 个智能体 × 状态空间 × 联合动作――, 个智能体 × 状态空间 × 联合动作――, 个智能体 × 状态空间, 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个智能体 个体 个智能体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个体 个

## 实际应用(Use It)

2026 yıl MARL 应用版图:

| 领域 | 方法 | 说明 |
|--------|--------|-------|
| 合作导航 / 操作 | MAPPO / QMIX | CTDE，共享评论家 + 分散式演员。 |
| 双人游戏（国际象棋、围棋、扑克） | 配合 MCTS 的自我对弈（AlphaZero） | 零和，对称训练。 |
| 复杂多人游戏（Dota、StarCraft） | 联赛训练 + 模仿预训练 | OpenAI Five、AlphaStar。 |
| 自动驾驶车队 | CTDE MAPPO / 带注意力的 PPO | 部分观测，可变团队规模。 |
| 拍卖市场 | 博弈论均衡 + 强化学习 | `n` → ∞ 时使用平均场强化学习。 |
| 大语言模型多智能体系统（阶段 16） | 自然语言通信 + 角色条件化 | 强化学习循环位于智能体规划层。 |

2026 yılında, MARL  en hızlı büyümesinin nedeni büyük dil modellerine dayalı uygulamalardır:

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-marl-architect.md`- ...

```markdown
---
name: marl-architect
description: 为给定任务选择合适的多智能体强化学习范式，包括 IPPO、CTDE、自我对弈和联赛。
version: 1.0.0
phase: 9
lesson: 10
tags: [rl, multi-agent, marl, self-play]
---

给定一个包含 `n` 个智能体的任务，输出：

1. 范式分类。合作 / 对抗 / 一般和，并说明依据。
2. 算法。IPPO / MAPPO / QMIX / 自我对弈 / 联赛，结合耦合紧密程度和奖励结构说明理由。
3. 信息访问。是否集中式训练，评论家能得到什么全局信息？是否分散式执行？
4. 信用分配。反事实基线、价值分解，或奖励塑形。
5. 探索计划。每个智能体的熵、基于种群的训练，或联赛。

拒绝在紧耦合合作任务中使用独立 Q 学习。拒绝为存在循环风险的一般和任务推荐自我对弈。任何没有固定对手评估的 MARL 流水线都要标记，因为挑选有利的自我对弈数据很常见。
```

## 练习(Eğitimler)

1. **简单。**Bilgisayarlı çalışmalar için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için birleştirilmiş bir çalışma eğilimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçimi oluşturmak için bir çalışma biçim oluşturmak için bir çalışma biçim oluşturmak için bir çalışma biçim oluşturmak için bir çalışma biçim oluşturmak için bir çalışma biçim oluşturmak için bir çalışma biçim.
2. **中等。**添加协调任务: Sadece iki akıllı vücut aynı sırada hedefleri başarıyla karşılayabilir.
3. **困难。**MAPPO 风格训练实现集中评论家, koordinasyon görevlerinde bağımsız PPO ile karşılaştırıldığında 收速度──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫博弈（Markov Game） | “多智能体 MDP” | $(S, A_1, \ldots, A_n, P, R_1, \ldots, R_n)$；每个智能体有自己的奖励。 |
| CTDE | “集中式训练、分散式执行” | 训练时联合评论家，各智能体策略只使用局部观测。 |
| IPPO | “独立 PPO” | 各智能体独立运行 PPO，简单且常被低估的基线。 |
| 多智能体 PPO（Multi-Agent PPO，MAPPO） | “多智能体 PPO” | 以全局状态为条件的集中式价值函数配合 PPO。 |
| QMIX | “单调价值分解” | $Q_{\text{tot}} = f_{\text{monotone}}(Q_1, \ldots, Q_n)$ 允许分散式 argmax。 |
| COMA | “反事实多智能体” | 优势 = 我的 Q 减去对我的动作边缘化后的期望 Q。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 单个智能体、两个角色，零和游戏的标准方式。 |
| 联赛训练（League Play） | “种群训练” | 缓存历史策略，从池中采样对手，处理策略循环。 |

## 延伸阅读(Daha Fazla Okumak)

- [Lowe 等（2017）：混合合作竞争环境中的多智能体演员—评论家（MADDPG）](https://arxiv.org/abs/1706.02275)Bu yüzden de bir şey yapmamalıyız.
- [Foerster 等（2017）：反事实多智能体策略梯度（COMA）](https://arxiv.org/abs/1705.08926)• kredi dağıtımında kullanılan faktörler
- [Rashid 等（2018）：QMIX，单调价值函数分解](https://arxiv.org/abs/1803.11485):带单调性的价值分解──
- [Yu 等（2022）：PPO 在合作多智能体游戏中出人意料的有效性（MAPPO）](https://arxiv.org/abs/2103.01955)MARL'de beklenmedik bir şekilde güçlü bir performans gösterdi.
- [Vinyals 等（2019）：利用多智能体强化学习达到 StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)Büyük çaplı bir lig eğitimleri
- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)Oyunlarda:零和 pure ego对──
- [Sutton 与 Barto（2018）：第 15 章，神经科学；第 17 章，前沿](http://incompleteideas.net/book/RLbook2020.pdf)Bu, birçok akıllı bedenin belirlenmesi ile birlikte, CTDE'nin çözülmeye yönelik olan dengesizlik sorunlarını içerir.
- [Zhang、Yang 与 Başar（2021）：多智能体强化学习，选择性综述](https://arxiv.org/abs/1911.10635)• Özetle: Özetle:
