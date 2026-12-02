# 多智能体强化学习(Multi-Agent RL)

> 单智能体强化学习假设环境平稳. 把两个学习中的智能体放在同一世界,这个假设就会失效: mỗi智能体都是对方环境的一部分,而且两者都在变化.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（Q 学习），阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 45 分钟

## 问题(Vấn đề)

机器人学习在房间中导航, là vấn đề học tập mạnh mẽ của một thể năng thông minh. 足球队不是, AlphaStar对战StarCraft对手不是,竞价智能体组成的市场不是,两辆车协商通过四向停车路口也不是.

Trong mỗi thiết lập đa năng thông minh, theo quan điểm của mỗi bộ năng thông minh, các bộ năng thông minh khác là một phần của môi trường. Khi chúng học và thay đổi hành vi, môi trường trở nên không ổn định.

Điều này phá vỡ chứng minh của phương pháp biểu đồ, bởi vì Q học học đảm bảo phụ thuộc vào môi trường ổn định.

Các ứng dụng năm 2026 bao gồm: máy tính, đường giao thông, đội lái xe tự động, mô phỏng thị trường, hệ thống mô hình ngôn ngữ đa năng, giai đoạn 16), cũng như bất kỳ trò chơi nào có nhiều người chơi thông minh.

## 概念(The Concept)

![四种多智能体强化学习范式：独立学习、集中式评论家、自我对弈、联赛](../assets/marl.svg)

**形式化：马尔可夫博弈（Markov Game）。**Nó là sự phát triển của MDP.$S$、 hợp tác động$a = (a_1, \ldots, a_n)$、 chuyển$P(s' \mid s, a)$、 Giải thưởng cho mỗi người thông minh $R_i(s, a, s')$ Mỗi người có trí tuệ$i$Trong chiến lược của riêng mình $\pi_i$Nên tối đa hóa bản thân mình.**完全合作**,零和就是**对抗**, hỗn hợp**一般和**

**核心挑战：**

- **非平稳性（Non-stationarity）。**智能体 $i$ nhìn thấy $P(s' \mid s, a_i)$Tùy thuộc vào sự thay đổi liên tục $\pi_{-i}$
- **信用分配（Credit Assignment）。**Khi chia sẻ phần thưởng, cái gì là một cái trí thông minh?
- **探索协调。**智能体 phải khám phá các chiến lược bổ sung lẫn nhau, chứ không phải khám phá lại cùng một trạng thái.
- **可扩展性。**联合动作空间随 $n$Số lượng tăng trưởng.
- **部分可观测性。**Mỗi người có trí thông minh chỉ có thể nhìn thấy quan sát của mình, toàn bộ tình trạng ẩn.

**四种主流范式：**

**1. 独立 Q 学习 / 独立 PPO（Independent Q-learning，IQL；Independent PPO，IPPO）。**Mỗi cơ thể thông minh học theo Q hoặc chiến lược của riêng mình, đưa các cơ thể thông minh khác như một phần của môi trường làm việc.

**2. 集中式训练、分散式执行（Centralized Training, Decentralized Execution，CTDE）。**n điển hình nhất của mô hình hiện đại. Mỗi người có chiến lược riêng của mình.$\pi_i$,以局部观测$o_i$                                                                                                                                                                                                                                                              $Q(s, a_1, \ldots, a_n)$以完整全局状态和联合动作为条件: ví dụ:
- **MADDPG**(Lowe 等,2017): Mỗi một người có thể có một DDPG của một nhà bình luận tập trung.
- **COMA**(Foerster 等,2017): sử dụng phản фак实基线, hỏi nếu tôi thay đổi chọn động tác $a'$, phần thưởng sẽ là bao nhiêu?
- 共享评论家的 **MAPPO**- **IPPO**(Yu 等,2022): sử dụng hàm giá trị tập trung của PPO, chiếm chủ quyền trong mô hình MARL năm 2026
- **QMIX**(Rashid 等,2018): giá trị phân hủy,$Q_{\text{tot}}(s, a) = f(Q_1(s, a_1), \ldots, Q_n(s, a_n))$, sử dụng đơn调混合

**3. 自我对弈（Self-play）。**Cùng với hai bản sao của một cơ thể thông minh nhau đối đầu. Chiến lược đối đầu* là *trước đây của tôi.

**4. 联赛训练（League Play）。**Để tự đối mở rộng đến chung và / đối với môi trường: giữ lại lịch sử và các chiến lược hiện tại, từ các tập đoàn trong liên đoàn lấy mẫu đối thủ và tập luyện với nó.

**通信（Communication）。**允许智能体互相发送学习到的消息 $m_i$, được áp dụng cho các trường hợp hợp hợp tác. Foerster等(2016) đã cho thấy khả năng giao tiếp nhỏ giữa các cơ thể thông minh có thể được thực hiện từ đầu đến cuối.

```figure
f3-marl-orbit
```

## 动手实现(Construit It)

Bài học này sử dụng 6×6 网格世界和两个合作智能体, từ góc cạnh tương đối, bắt đầu, phải đạt được cùng một mục tiêu.`-1`; 两者都到达时 `+10`参见 `code/main.py`

### 第 1 步:多智能体环境(Bước 1: môi trường đa đại lý)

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

*联合*动作空间为 `|A|² = 16`, toàn bộ tình trạng là hai vị trí.

### 第 2 步:独立 Q 学习(Stage 2: học Q độc lập)

Mỗi cơ thể thông minh vận hành biểu tượng Q của riêng mình, trong trạng thái hợp nhất là chìa khóa.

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

Trong nhiệm vụ này, phần thưởng là gần gũi và mục tiêu là phù hợp, vì vậy có hiệu quả. Trong nhiệm vụ này, một cơ thể thông minh phải chờ đợi cho một cơ thể khác.

### 第 3 步: tập trung式 Q 与分解价值更新(Bước 3: tập trung Q với phân hủy-đáng giá cập nhật)

Đối với động tác chung sử dụng một Q:$Q(s, a_1, a_2)$, theo khuyến nghị chia sẻ cập nhật.$\pi_i(s) = \arg\max_{a_i} \max_{a_{-i}} Q(s, a_1, a_2)$                                                                                                                                                                                                                                                              

### 第 4 步:简单自我对,两个对抗智能体(Bước 4: tự chơi đơn giản)

Cùng một thể trí thông minh, hai vai trò, huấn luyện thể trí thông minh A đối với B, mỗi phần.$K$个回合, sẽ chuyển quyền重复 A sang B. đối称训练、持续进步, đây là phiên bản nhỏ của AlphaZero 方案.

## 常见陷(Thân thủng)

- **非平稳回放。**Chuyện kinh nghiệm của một cơ thể thông minh độc lập trở lại khó hơn so với một cơ thể thông minh đơn lẻ, bởi vì chuyển đổi cũ được tạo ra bởi các đối thủ đã qua đời hiện nay.
- **信用分配歧义。**长回合后得到共享奖励,难以说明谁做了贡献──可用反事实基线(COMA),或按智能体进行奖励塑形式──
- **策略漂移 / 追逐。**Phản ứng tốt nhất của các cơ thể thông minh sẽ thay đổi theo cách thức cập nhật và thay đổi.
- **通过协调进行奖励投机。**智能体发现设计师没有预期的协同漏洞,如拍卖智能体收到出价零――需要谨慎设计奖励并加入行为约束――
- **探索冗余。**Hai người thông minh khám phá cùng một trạng thái 动作对──可分设置 奖励,或以角色为条件──
- **联赛循环。** tự đối với có thể rơi vào vòng vòng ưu thế dùng để giải quyết các bài tập liên kết với nhiều đối thủ
- **样本爆炸。** `n`个智能体 × 状态空间 × 联合动作―― sử dụng hàm gần gũi, cũng như phân tích động tác không gian, mỗi智能体 có một chiến lược xuất đầu――

## 实际应用( Sử dụng nó)

2026 年 MARL 应用版图:

| 领域 | 方法 | 说明 |
|--------|--------|-------|
| 合作导航 / 操作 | MAPPO / QMIX | CTDE，共享评论家 + 分散式演员。 |
| 双人游戏（国际象棋、围棋、扑克） | 配合 MCTS 的自我对弈（AlphaZero） | 零和，对称训练。 |
| 复杂多人游戏（Dota、StarCraft） | 联赛训练 + 模仿预训练 | OpenAI Five、AlphaStar。 |
| 自动驾驶车队 | CTDE MAPPO / 带注意力的 PPO | 部分观测，可变团队规模。 |
| 拍卖市场 | 博弈论均衡 + 强化学习 | `n` → ∞ 时使用平均场强化学习。 |
| 大语言模型多智能体系统（阶段 16） | 自然语言通信 + 角色条件化 | 强化学习循环位于智能体规划层。 |

Năm 2026, MARL  tăng trưởng nhanh nhất dựa trên ứng dụng mô hình ngôn ngữ lớn: ngôn ngữ mô hình thông minh nhóm để thảo luận, tranh luận, xây dựng phần mềm。强化学习体现为*轨迹级*而不是词元级输出偏好优化(阶段 16 · 03)。

## 交付成果(Ship It)

保存为 `outputs/skill-marl-architect.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong thế giới, tập luyện độc lập Q học.
2. **中等。**添加协调任务: Chỉ có hai cơ thể thông minh cùng một vòng trên mục tiêu mới được tính đến để đạt được.
3. **困难。**Để thực hiện tập trung các nhà bình luận, trong nhiệm vụ phối hợp với PPO độc lập so với tốc độ nhận.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Lowe 等（2017）：混合合作竞争环境中的多智能体演员—评论家（MADDPG）](https://arxiv.org/abs/1706.02275):带集中式评论家的CTDE。
- [Foerster 等（2017）：反事实多智能体策略梯度（COMA）](https://arxiv.org/abs/1705.08926): dùng để phân phối tín dụng
- [Rashid 等（2018）：QMIX，单调价值函数分解](https://arxiv.org/abs/1803.11485):带单调性的价值分解──
- [Yu 等（2022）：PPO 在合作多智能体游戏中出人意料的有效性（MAPPO）](https://arxiv.org/abs/2103.01955):PPO trong MARL biểu diễn bất ngờ mạnh.
- [Vinyals 等（2019）：利用多智能体强化学习达到 StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z): tập huấn liên đoàn quy mô lớn
- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270):零和游戏中的纯自我对──
- [Sutton 与 Barto（2018）：第 15 章，神经科学；第 17 章，前沿](http://incompleteideas.net/book/RLbook2020.pdf)Có chứa một giới thiệu ngắn gọn về các thiết lập đa năng thông minh, cũng như các vấn đề không ổn định nhằm giải quyết CTDE.
- [Zhang、Yang 与 Başar（2021）：多智能体强化学习，选择性综述](https://arxiv.org/abs/1911.10635):覆盖合作、竞争和混合 MARL,并介绍收结果──
