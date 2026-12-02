# 游戏强化学习:AlphaZero、MuZero 与大语言模型推理时代(RL cho trò chơi  AlphaZero, MuZero, và thời đại lý luận LLM)

> Năm 1992, TD-Gammon chỉ sử dụng TD 就在双陆棋中击败人类冠军. Năm 2016, AlphaGo 击败李世石. Năm 2017, AlphaZero từ zero bắt đầu gọi là 国际象棋,将棋, và围棋. Năm 2025, DeepSeek-R1 chứng minh để chuyển đổi PPO thành GRPO. Sau đó, cùng một chương trình cũng áp dụng cho lý luận.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 05（DQN），阶段 9 · 08（PPO），阶段 9 · 09（RLHF），阶段 9 · 10（MARL）
**Time:** 约 120 分钟

## 问题(Vấn đề)

游戏具强化学习所需的一切:明确奖励(胜 / 负) 无限可回合 ((自我对可重置) 完美仿真(游戏*本身就是*仿真器) 离散或小型连续动作空间,以及迫使策略具备抗稳健性的多智能体结构──

游戏也是检验每次重大强化学习突破的方式. TD-Gammon, 1992 ATARI, 2013  AlphaGo, 2016)  AlphaZero, 2017  OpenAI Five DATA 2,2019)  AlphaStar                                                                                                                                                                                                                                      

本综合实践用一个统一视角考察三种里程碑架构:AlphaZero、MuZero、GRPO,即**自我对弈 + 搜索 + 策略改进** Người sau dần được phổ biến trước đây; đặc biệt là GRPO, sẽ sử dụng các chương trình AlphaZero để suy luận mô hình ngôn ngữ lớn, với từ ngữ để động tác;

## 概念(The Concept)

![AlphaZero ↔ MuZero ↔ GRPO：相同循环，不同环境](../assets/rl-games.svg)

**统一循环。**

```
while True:
    trajectory = self_play(current_policy, search)     # play game against self
    policy_target = search.improved_policy(trajectory) # search improves raw policy
    policy_net.update(policy_target, value_target)     # supervised on search output
```

**AlphaZero（2017）。**Silver 等提出──给定规则已知游戏, ví dụ như国际象棋、将棋、围棋:

- 策略价值网络: một mạng chủ干 $f_\theta(s) \to (p, v)$$p$Là những gì được thực hiện hợp pháp,$v$Đang là mong đợi cho kết quả của tình huống.
- 蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS): mỗi bước mở rộng có thể tiếp theo của tìm kiếm cây, dùng $(p, v)$作为先验与自举──通过置信上界(UCB,采用PUCT) chọn节点:$a^{\ast} = \arg\max_a Q(s, a) + c \cdot p(a \mid s) \cdot \sqrt{N(s)} / (1 + N(s, a))$
- Bản thân đối với nhau:$t$步,MCTS 访问分布 $\pi_t$成为策略训练目标──
- 损失:$L = (v - z)^2 - \pi \cdot \log p + c \cdot \lVert \theta \rVert^2$$z$为对局结果(+1 / 0 / -1)

Không sử dụng kiến thức con người, không sử dụng cách thức bắt đầu bằng tay.

**MuZero（2019）。**Schrittwieser vv đề xuất, bỏ qua quy tắc đã biết yêu cầu.

- Không sử dụng môi trường cố định, mà học * tiềm năng động lực học mô hình (Latent Dynamics Model) * $(h, g, f)$- Có thể là:
  - $h(s)$:将观测编码为潜在状态――
  - $g(s_{\text{latent}}, a)$:预测下一 tiềm năng trạng thái và phần thưởng
  - $f(s_{\text{latent}})$:预测策略先验与价值──
- MCTS trong * học đến tiềm năng không gian * trong hoạt động.
- 适用于围棋,国际象棋,将棋*以及* Atari; một thuật toán, không cần quy tắc kiến thức.

**随机 MuZero（Stochastic MuZero，2022）。**加入随机动力学和机会节点, mở rộng sang chơi cờ bạc.

**Muesli、Gumbel MuZero（2022–2024）。**改进样本效率与确定性搜索――

**GRPO（2024–2025）。**Chương trình DeepSeek-R1 ⋅ sử dụng vòng lặp hình thức AlphaZero, dùng để đưa ra các mô hình ngôn ngữ:

- 游戏是回答数学、编程或推理问题──胜利指数验证器返回 1,如测试通过或数值答案匹配──
- 策略是大语言模型,动作是词元,状态是提示词加当前已生成的答案──
- 没有评论家,即 PPO 风格的 $V_\phi$ đối với mỗi lời khuyên, từ chiến lược$G$个补全文本, 分别计算奖励, 使用**组相对优势（Group-relative Advantage）** $A_i = (r_i - \text{mean}_r) / \text{std}_r$作为 REINFORCE 风格更新的信号──
- Như RLHF, để tham khảo các chiến lược áp dụng KL  trừng phạt để ngăn chặn di chuyển.
- 完整损失:
  $L_{\text{GRPO}}(\theta) = -\mathbb E_{q, \lbrace o_i \rbrace} \left[ \frac{1}{G} \sum_i A_i \cdot \log \pi_\theta(o_i \mid q) \right] + \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$

Không có mô hình học được thưởng, không có nhà phê bình, cũng không có MCTS. Các nhà xác minh dựa trên quy tắc cung cấp thưởng, nhóm đối với các nhà phê bình thay thế các nhà phê bình, và lưu ý đến các bước tìm kiếm. Chỉ với một phần nhỏ số lượng tính toán, chúng ta có thể đạt được hoặc vượt qua chất lượng của PPO-RLHF trên các cơ sở suy đoán.

**完整 R1 方案。**DeepSeek-R1(DeepSeek,2025) trong cùng một bài viết trong介绍两个模型:

- **R1-Zero。**Từ DeepSeek-V3 基座模型发发发,不做 SFT,直接应用 GRPO, sử dụng hai phần thưởng chia nhỏ:*准确性奖励*, theo quy tắc kiểm tra kết quả đáp án có thể phân tích cho số chính xác không?`<think>…</think>`标签中──数千步后, độ dài trả lời trung bình từ khoảng 100 增至约 10,000 词元, điểm số toán học基准升至接近 o1预览──模型从零学会推理──缺点是思维链经常难以阅读、混用语言,文风也不够成熟──
- **R1。**Sử dụng 4 giai đoạn dòng nước để giải quyết vấn đề khả năng đọc của R1-Zero:
  1. **冷启动 SFT。**Thu thập hàng ngàn bài viết về biểu hiện hình thức rõ ràng, giám sát mô hình cơ sở, cung cấp điểm khởi điểm dễ đọc.
  2. **面向推理的 GRPO。**Ngoài sự xác thực và phong cách thưởng, gia nhập lại * ngôn ngữ nhất quán * thưởng, ngăn chặn sự thay đổi ngôn ngữ.
  3. **拒绝采样 + 第二轮 SFT。**Từ điểm kiểm tra thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành thực hành
  4. **全领域 GRPO。**Làm một vòng tập luyện mạnh, đồng thời bao gồm các đề xuất (được thưởng theo quy tắc) với các giải thưởng có lợi cho người dùng chung (được thưởng cho người dùng)

Kết quả mô hình mở trọng lượng, ở AIME 和 MATH-500 上美 o1, quy mô cũng đủ để hỗ trợ蒸── cùng một bài viết cũng phát hành sáu mô hình蒸密, từ Qwen-1.5B đến Llama-70B, thông qua đối với R1 推理轨迹 làm SFT 得到, sinh viên端不做强化学习── ở quy mô sinh viên,蒸强强强化学习老师,始终优于从零强化学习──

**推理为什么选择 GRPO 而非 PPO？**DeepSeekMath 论文(2024年 2月) đưa ra ba lý do: 1) không đào tạo giá trị mạng, trong đó lưu trữ giảm một nửa; 2) 组基线自然处理推理任务产生的轨迹末端稀疏奖励; 3) 按提示词归结,使难度差异巨大的问题之间的优势可比,而PPO's单个评论员做不到.

**无搜索与基于搜索。**游戏方法已分出两条路线:

- *长时域完全信息游戏*, như围棋、国际象棋, vẫn dựa trên tìm kiếm, AlphaZero / MuZero chiếm chủ quyền。
- *大语言模型推理*:生产环境尚无MCTS, sử dụng GRPO trên đường mòn hoàn chỉnh, thông qua N 选优分配推理计算――过程奖励模型(PRM)暗示未来可能重新引入逐步搜索──

```figure
f3-selfplay-ladder
```

## 动手实现(Construit It)

`code/main.py`实现**微缩 GRPO**Một số người đã từng sử dụng các thuật toán khác nhau trong các ngành khác nhau, nhưng không có gì khác hơn là các phương pháp và môi trường đơn giản hơn.

### 第 1 步: môi trường microtype验证器环境(Bước 1: môi trường xác minh nhỏ)

```python
QUESTIONS = [
    {"prompt": "q1", "correct": 3},
    {"prompt": "q2", "correct": 1},
]

def verify(prompt_idx, answer_token):
    return 1.0 if answer_token == QUESTIONS[prompt_idx]["correct"] else 0.0
```

Thực sự GRPO của các bộ xác minh vận hành đơn vị kiểm tra hoặc kiểm tra toán học相等性──

### 第 2 步:策略, đối với mỗi lời gợi ý của K 个答案词元做软max(Stage 2: chính sách)

```python
def policy_probs(theta, p_idx):
    return softmax(theta[p_idx])
```

相当于以提示词为条件的大语言模型最后层输出――

### 第3 步:组采样与组相对优势(Bước 3: lấy mẫu nhóm và lợi thế tương đối với nhóm)

```python
def grpo_step(theta, p_idx, G=8, beta=0.01, lr=0.1, rng=None):
    probs = policy_probs(theta, p_idx)
    samples = [sample(probs, rng) for _ in range(G)]
    rewards = [verify(p_idx, s) for s in samples]
    mean_r = sum(rewards) / G
    std_r = stddev(rewards) + 1e-8
    advs = [(r - mean_r) / std_r for r in rewards]

    for a, A in zip(samples, advs):
        grad = onehot(a) - probs
        for i in range(len(probs)):
            theta[p_idx][i] += lr * A * grad[i]
    # KL penalty: pull theta toward reference
    for i in range(len(probs)):
        theta[p_idx][i] -= beta * (theta[p_idx][i] - reference[p_idx][i])
```

组相对优势是 DeepSeek 在 2024 年技巧,无需评论家──基线是组平均值,归结组使用标准差──

### 第4 步: 与无价值函数的 REINFORCE 基线比较(Bước 4: so sánh với đường cơ sở REINFORCE)

Gần như như vậy, cùng một số lượng tính toán,运行普通 REINFORCE──GRPO 收更快、更稳定──

### 第 5 步:观察与 KL(Bước 5: quan sát entropy và KL)

Chẩn đoán tương tự như RLHF: đối với các phương pháp tham khảo trung bình KL, phương pháp , phần thưởng thay đổi theo thời gian.

## 常见陷(Thân thủng)

- **利用验证器漏洞进行奖励投机。**GRPO  kế thừa RLHF 风险: chứng minh có lỗi hoặc có thể được sử dụng, mô hình ngôn ngữ lớn sẽ tìm thấy lỗ hổng.
- **组太小。**组平均值基线的方差按 $1/G$变化(其标准误按 $1/\sqrt{G}$变化) ▽小于 $G = 4$时优势信号噪声大; tiêu chuẩn lựa chọn为$G = 8$Đến 64...
- **长度偏差。**Không giống như chiều dài mô hình ngôn ngữ bổ sung toàn văn bản có tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ số tỷ số tỷ lệ tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ tỷ tỷ tỷ số tỷ số tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ
- **纯自我对弈循环。**AlphaZero 风格训练在一般和游戏中可能陷入优势循环──通过多样对手池缓解,见联赛训练(第 10 课)──
- **搜索与策略不匹配。**AlphaZero 训练策略模仿搜索输出──策略网络若太小,无法表示搜索分布,训练就停滞──
- **计算门槛。**MuZero / AlphaZero  cần rất nhiều tính toán, đơn lần tiêu thụ thường cần hàng trăm GPU 小时── có thể dùng để học các mô hình mô hình nhỏ, chẳng hạn như AlphaZero trên bốn trò chơi──
- **验证器覆盖。**Có những thiếu sót giải pháp Nếu cũng có thể thông qua đơn vị kiểm tra, sẽ tăng cường thiếu sót này.

## 实际应用( Sử dụng nó)

按领域划分的2026年游戏强化学习版图:

| 领域 | 主流方法 |
|--------|-----------------|
| 双人零和棋盘游戏（围棋、国际象棋、将棋） | AlphaZero / MuZero / KataGo |
| 不完全信息纸牌游戏（扑克） | 反事实遗憾最小化（Counterfactual Regret Minimization，CFR）+ 深度学习（DeepStack、Libratus、Pluribus） |
| Atari / 像素游戏 | Muesli / MuZero / IMPALA-PPO |
| 大型多人策略游戏（Dota、StarCraft） | PPO + 自我对弈 + 联赛（OpenAI Five、AlphaStar） |
| 大语言模型数学 / 代码推理 | GRPO（DeepSeek-R1、Qwen-RL、开放复现） |
| 大语言模型对齐 | DPO / RLHF-PPO，不用 GRPO；评判依据是偏好而非可验证结果 |
| 机器人 | PPO + DR，并非游戏强化学习，但使用相同策略梯度工具 |
| 组合问题 | AlphaZero 变体（AlphaTensor、AlphaDev） |

Đây là một trong những chương trình mới nhất, trong tương lai sẽ có nhiều hơn nữa.

## 交付成果(Ship It)

保存为 `outputs/skill-game-rl-designer.md`- Có thể là:

```markdown
---
name: game-rl-designer
description: 为给定领域设计游戏强化学习或推理强化学习训练流水线，选择 AlphaZero / MuZero / GRPO。
version: 1.0.0
phase: 9
lesson: 12
tags: [rl, alphazero, muzero, grpo, self-play]
---

给定目标（完全信息游戏 / 不完全信息 / Atari / 大语言模型推理 / 组合问题），输出：

1. 环境匹配。规则是否已知？是否马尔可夫？是否随机？是否多智能体？据此选择 AlphaZero、MuZero 或 GRPO。
2. 搜索策略。MCTS（带学习先验的 PUCT）、Gumbel 采样、N 选优，或不搜索。
3. 自我对弈计划。对称自我对弈 / 联赛 / 离线数据 / 验证器生成。
4. 目标信号。对局结果 / 验证器奖励 / 偏好 / 学习模型，并包含稳健性计划。
5. 诊断。相对基线胜率、ELO 等级分曲线、验证器通过率、相对参考策略的 KL。

拒绝对不完全信息游戏使用 AlphaZero，转用 CFR。没有可信验证器时拒绝 GRPO。没有固定基线对手集时，拒绝任何游戏强化学习流水线，否则自我对弈 ELO 未经校准。
```

## 练习(Các bài tập)

1. **简单。**实现 `code/main.py`Trong khi đó, các nhà nghiên cứu đã có nhiều nghiên cứu về các vấn đề về sự phát triển của các tổ chức.$G=8$, trong ít hơn 1000 lần cập nhật trong thu nhập.
2. **中等。** Kết nối cắt giảm PPO với REINFORCE bình thường, trong vấn đề trên cùng một máy chơi game so với GRPO so sánh hiệu quả mẫu và tỷ lệ phần thưởng.
3. **困难。**扩展为长度 2 的推理链:智能体输出两个词元,验证器对词元对奖励──衡量GRPO 如何处理两步序列的信用分配──(提示:按*完整序列*计算组优势,再传播到两个词元位置──)

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛树搜索（MCTS） | “带学习网络的树搜索” | 用学习到的 $(p, v)$ 先验进行 UCB1/PUCT 选择。 |
| AlphaZero | “自我对弈 + MCTS” | 训练策略—价值网络，匹配 MCTS 访问分布和对局结果。 |
| MuZero | “学习模型的 AlphaZero” | 相同循环，但通过学习的动力学在潜在空间中进行。 |
| 组相对策略优化（Group Relative Policy Optimization，GRPO） | “无评论家的 PPO” | REINFORCE 加组均值基线与 KL。 |
| PUCT | “AlphaZero 的 UCB” | $Q + c \cdot p \cdot \sqrt{N} / (1 + N_a)$，平衡价值估计与先验。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 零和游戏的标准方法，训练信号对称。 |
| 联赛训练（League Play） | “基于种群的自我对弈” | 从历史策略、当前策略和利用者中采样对手。 |
| 验证器奖励（Verifier Reward） | “可验证强化学习” | 奖励来自确定性检查器，如测试通过、答案匹配。 |
| 过程奖励（Process Reward） | “PRM” | 对每个推理步骤评分，而不只看最终答案。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)
- [Silver 等（2018）：通过自我对弈掌握国际象棋、将棋和围棋的通用强化学习算法（AlphaZero）](https://www.science.org/doi/10.1126/science.aar6404)
- [Schrittwieser 等（2020）：通过学习模型进行规划，掌握 Atari、围棋、国际象棋和将棋（MuZero）](https://www.nature.com/articles/s41586-020-03051-4)
- [Vinyals 等（2019）：StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)
- [DeepSeek-AI（2024）：DeepSeekMath，推动开放语言模型的数学推理极限（GRPO）](https://arxiv.org/abs/2402.03300): đề xuất GRPO 和组相对基线的论文──
- [DeepSeek-AI（2025）：DeepSeek-R1，通过强化学习激励大语言模型推理能力](https://arxiv.org/abs/2501.12948):完整四阶段 R1 方案及 R1-Zero 消融──
- [Brown 等（2019）：多人扑克中的超人 AI（Pluribus）](https://www.science.org/doi/10.1126/science.aay2400): CFR quy mô lớn + đào tạo sâu
- [Tesauro（1995）：时序差分学习与 TD-Gammon](https://dl.acm.org/doi/10.1145/203330.203343): mở bài viết về tất cả những điều này
- [Hugging Face TRL：GRPOTrainer](https://huggingface.co/docs/trl/main/en/grpo_trainer): sử dụng tự định nghĩa chức năng thưởng ứng dụng GRPO
- [Qwen 团队（2024）：Qwen2.5-Math，GRPO 复现](https://github.com/QwenLM/Qwen2.5-Math): nhiều quy mô mở rộng tái hiện R1 方案
- [Sutton 与 Barto（2018）：第 17 章，强化学习前沿](http://incompleteideas.net/book/RLbook2020.pdf)Bản thân đối với , tìm kiếm và  thiết kế phần thưởng  khung vật liệu giáo dục, R1 sẽ được thực hiện trên quy mô mô mô mô mô mô ngôn ngữ lớn.
