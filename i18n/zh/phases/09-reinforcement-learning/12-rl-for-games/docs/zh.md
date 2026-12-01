# 游戏强化学习:AlphaZero、MuZero 与大语言模型推理时代(RL for Games  AlphaZero,MuZero,和LLM-Reasoning Era)

> 1992年,TD-Gammon 仅使用TD 就在双陆棋中击败人类冠军.2016年,AlphaGo 击败李世石.2017年,AlphaZero 从零开始称国际象棋,将棋和围棋.2025年,DeepSeek-R1 证明将PPO转换为GRPO后,同一个方案也适用于推理.游戏是推动这一阶段的每次突破基准.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 05（DQN），阶段 9 · 08（PPO），阶段 9 · 09（RLHF），阶段 9 · 10（MARL）
**Time:** 约 120 分钟

## 问题问题问题

游戏具有强化学习所需的一切:明确奖励 (胜/负) 无限可用回合 (无限可回合) 自我对可重置 (重置) 完美仿真 (完美仿真) 游戏*本身就是*仿真器) 离散或小型连续动作空间以及迫使策略具有对抗稳健的多智能体结构――

游戏也是检验每次重大强化学习突破的方式. 游戏是TD-Gammon(双陆棋,1992)  Atari-DQN(2013年(AlphaGo(2016) ]] AlphaZero(2017) ]] OpenAI Five(Dota 2,2019) ]] AlphaStar(StarCraft II,2019) ]] MuZero(学习模型,2019) ]] AlphaTensor(矩阵乘法,2022年、AlphaDev(排序算法,2023年、DeepSeek-R1(数学推,2025年);最后一个是游戏强化学习技术适用的文本最新证明.

本综合实践使用一个统一视角考察三种里程碑架构:AlphaZero、MuZero、GRPO,即**自我对弈 + 搜索 + 策略改进**后者逐步推广前者;特别是GRPO将AlphaZero的方案用于大语言模型推理,以词元为动作、数学验证为胜利信号――

## 概念:概念

![AlphaZero ↔ MuZero ↔ GRPO：相同循环，不同环境](../assets/rl-games.svg)

**统一循环。**

```
while True:
    trajectory = self_play(current_policy, search)     # play game against self
    policy_target = search.improved_policy(trajectory) # search improves raw policy
    policy_net.update(policy_target, value_target)     # supervised on search output
```

**AlphaZero（2017）。**银等提出了――给定规则已知游戏,如国际象棋,将棋,围棋:

- 策略价值网络:一个网络主干$f_\theta(s) \to (p, v)$,我知道.$p$是合法走法的先验,$v$预期局势的结果.
- 蒙特卡洛树搜索(蒙特卡洛树搜索,MCTS):每步扩展可能后续的搜索树,用 $(p, v)$作为先验与自举.通过置信上界:$a^{\ast} = \arg\max_a Q(s, a) + c \cdot p(a \mid s) \cdot \sqrt{N(s)} / (1 + N(s, a))$,我知道.
- 智能体对战彼此.$t$步,MCTS 访问分布 $\pi_t$成为策略训练目标.
- 损失:$L = (v - z)^2 - \pi \cdot \log p + c \cdot \lVert \theta \rVert^2$,我知道.$z$为对局结果 ((+1 / 0 / -1) ⋅

没有使用人类知识,没有使用手工启发式. 在每场游戏中进行数百万次自我对抗后,我们已经掌握了国际象棋,棋牌和棋牌.

**MuZero（2019）。**史克里特威泽等提出,放弃了已知的规则要求.

- 不使用固定环境,而是学习*潜在动力学模型(Latent Dynamics Model) *$(h, g, f)$其他:
  - $h(s)$现在,我们正在寻找一个新的世界.
  - $g(s_{\text{latent}}, a)$预测下一潜在状态与奖励
  - $f(s_{\text{latent}})$预测策略先验与价值――
- 学生们在学习到的潜在空间中运行.
- 适用于围棋,国际象棋,将棋*以及*阿塔利;一个算法,不需要规则知识.

**随机 MuZero（Stochastic MuZero，2022）。**加入随机动力学和机会节点,扩展到双陆棋牌游戏.

**Muesli、Gumbel MuZero（2022–2024）。**改进样本效率和确定性搜索

**GRPO（2024–2025）。**采用AlphaZero 形态循环,用于语言模型推理:

- 游戏是回答数学,编程或推理问题.
- 策略是大语言模型,动作是词元,状态是提示词加当前已生成的答案.
- 没有评论家,即PPO风格的$V_\phi$对于每一个提示词,从策略采样$G$个补全文,分别计算奖励,使用**组相对优势（Group-relative Advantage）** $A_i = (r_i - \text{mean}_r) / \text{std}_r$作为强大力量的新信号.
- 像RLHF一样,对参考策略施加 KL 惩罚以防止漂移.
- 完整损失:
  $L_{\text{GRPO}}(\theta) = -\mathbb E_{q, \lbrace o_i \rbrace} \left[ \frac{1}{G} \sum_i A_i \cdot \log \pi_\theta(o_i \mid q) \right] + \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$

没有学习的奖励模型,没有评论员,也没有MCTS. 基于规则的验证器提供奖励,组对基线取代评论员,并且省去搜索步骤.

**完整 R1 方案。**根据"深度寻找"的研究,

- **R1-Zero。**从DeepSeek-V3基座模型发发发,不做SFT,直接应用GRPO,使用两个奖励分量:*准确性奖励*,根据规则检查最终答案能否解析为正确数字、代码能否通过单元测试;以及*格式奖励*,检查补全文是否将思考链(Chain of Thought,CoT)包在`<think>…</think>`标签中──数千步后,平均答案长度从100增加到1万个词元,数学基准分数升至接近o1预览──模型从零学会推理──缺点是思维链经常难以阅读、混用语言,文风也不够成熟──
- **R1。**用四阶段流水线解决R1-Zero的可读性问题:
  1. **冷启动 SFT。**收集数千条形式清晰长思维链示范,对基座模型做监督微调,提供可读的起点.
  2. **面向推理的 GRPO。**除了准确性和形式奖励之外,再加入*语言一致性*奖励,防止语言转换.
  3. **拒绝采样 + 第二轮 SFT。**从强化学习检查点采样约600K条推理轨迹,仅保留最终答案正确且思维链可读的轨迹,再与约200K条非推理SFT样本(写作、问答、自我认知) 合并,重新微调基座模型──
  4. **全领域 GRPO。**强化学习的重复一轮,同时覆盖推理 (规则奖励) 和一般对齐 (有帮助性/无害性偏好奖励)

结果模型开放权重,在AIME 和 MATH-500 上美o1,规模也足以支持蒸──同论文还发布了六个蒸密模型,从Qwen-1.5B到Llama-70B,通过对R1 推理轨迹做SFT 得到,学生端不做强化学习──在学生规模上,蒸强强化学习教师,始终优于从零强化学习──

**推理为什么选择 GRPO 而非 PPO？**论文  DeepSeekMath 论文 2024年 2 月) 给出三个理由: 1) 不训练价值网络,内存减半; 2) 组基线自然处理推理任务产生的轨迹末端稀疏奖励; 3) 按提示词归结,使难度差异巨大的问题之间的优势可比,而PPO的单个评论家做不到.

**无搜索与基于搜索。**游戏方法已分出两条路线:

- 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌游戏 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 棋牌 
- 通过N 选优分配推理计算――过程奖励模型 (PRM) 暗示未来可能重新引入逐步搜索――

```figure
f3-selfplay-ladder
```

## 动手实现(建立它)

`code/main.py`实现了**微缩 GRPO**算法与大语言模型的版本相同,只是策略和环境更简单.

### 第1步:微型验证器环境(第一步:一个小的验证器环境)

```python
QUESTIONS = [
    {"prompt": "q1", "correct": 3},
    {"prompt": "q2", "correct": 1},
]

def verify(prompt_idx, answer_token):
    return 1.0 if answer_token == QUESTIONS[prompt_idx]["correct"] else 0.0
```

真正GRPO的验证器运行单元测试或检查数学相等性──

### 第2步:策略,对每个提示词的 K 个答案词元做软最大的(步骤2:政策)

```python
def policy_probs(theta, p_idx):
    return softmax(theta[p_idx])
```

相当于以提示词为条件的大语言模型最后层输出.

### 第3步:组采样与组相对优势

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

组相对优势是 DeepSeek 在 2024 年的技巧,无需评论家.

### 第4步:与无价值函数的反复强化基线比较(第四步:与反复强化基线比较)

同样的设置,同样的计算量,运行普通 REINFORCE──GRPO 收更快,更稳定──

### 第5步:观察与 KL(第5步:观察和 KL)

与RLHF相似的诊断:与参考策略相比,平均KL、策略、奖励随时间变化.

## 常见陷 (陷)

- **利用验证器漏洞进行奖励投机。**由于这种情况,在某些语言模型中,可以发现漏洞.
- **组太小。**组平均值基线的方差按$1/G$变化 标准误按$1/\sqrt{G}$变化) 〔小于〕$G = 4$时优势信号噪声大;标准选择为$G = 8$到64岁.
- **长度偏差。**不同长度的大语言模型补充全文具有不同的对数概率.
- **纯自我对弈循环。**通过多样对手池缓解,见联赛训练 (第10课)
- **搜索与策略不匹配。**                                                                                                                                                                                                                                                              
- **计算门槛。**MuZero / AlphaZero 需要大量计算,单次消耗常需要数百个GPU 小时――有用于学习的微型演示,如四子棋上的 AlphaZero――
- **验证器覆盖。**证据必须捕捉边界情况.

## 实际应用 (使用它)

按领域分类的2026年游戏强化学习版图:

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

这套方案*,即自我对,搜索增强改进,策略蒸,横跨文本,像素与物理控制.

## 交付成果(发送它)

保存为`outputs/skill-game-rl-designer.md`其他:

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

## 练习(练习)

1. **简单。**实现`code/main.py`对于2个提示词训练,每个有4个答案词元.$G=8$没有超过1000次更新.
2. **中等。**削PPO与普通 REINFORCE,与GRPO相比,在同一老虎机问题上,样本效率和奖励方差.
3. **困难。**扩展为长度 2 的推理链:智能体输出两个词元,验证器对词元对奖励――衡量GRPO 如何处理两个步骤序列的信用分配――提示:按*完整序列*计算组优势,再传播到两个词元位置――)

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270),我知道.
- [Silver 等（2018）：通过自我对弈掌握国际象棋、将棋和围棋的通用强化学习算法（AlphaZero）](https://www.science.org/doi/10.1126/science.aar6404),我知道.
- [Schrittwieser 等（2020）：通过学习模型进行规划，掌握 Atari、围棋、国际象棋和将棋（MuZero）](https://www.nature.com/articles/s41586-020-03051-4),我知道.
- [Vinyals 等（2019）：StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z),我知道.
- [DeepSeek-AI（2024）：DeepSeekMath，推动开放语言模型的数学推理极限（GRPO）](https://arxiv.org/abs/2402.03300)提出了GRO和组对基线的论文.
- [DeepSeek-AI（2025）：DeepSeek-R1，通过强化学习激励大语言模型推理能力](https://arxiv.org/abs/2501.12948)完整四阶段 R1 方案及 R1-零 消融
- [Brown 等（2019）：多人扑克中的超人 AI（Pluribus）](https://www.science.org/doi/10.1126/science.aay2400)士:大规模的CFR+深度学习
- [Tesauro（1995）：时序差分学习与 TD-Gammon](https://dl.acm.org/doi/10.1145/203330.203343)开始这一切的论文.
- [Hugging Face TRL：GRPOTrainer](https://huggingface.co/docs/trl/main/en/grpo_trainer)通过自定义奖励函数应用 GRPO 的生产参考.
- [Qwen 团队（2024）：Qwen2.5-Math，GRPO 复现](https://github.com/QwenLM/Qwen2.5-Math)许多规模的开放复现R1方案
- [Sutton 与 Barto（2018）：第 17 章，强化学习前沿](http://incompleteideas.net/book/RLbook2020.pdf) 求与设计奖励的教材框架,R1在大语言模型规模上具体化.
