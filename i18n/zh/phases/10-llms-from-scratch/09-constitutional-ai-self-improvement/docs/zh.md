# 宪法式人工智能与自我改进 (宪法人工智能与自我改进)

> 根据"宪法"的 AI,CAI) 用模型自己替代大部分人工:写下原则,让模型根据原则批评自己的输出,再使用这些批评训练.

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 实现宪法式AI 两阶段循环:自我批评与修改,再对修改后的比较对进行偏好训练
- 推导 DeepSeek-R1 的组对策略优化(群体相关政策优化,GRPO) 目标,对PPO的价值函数基线
- 生成可验证推理轨迹,基于规则的结果奖励分分,无需独立奖励模型
- 判断自我改进何时优于人类偏好数据,何时退化为追逐少数模式

## 问题问题问题

第7课构建RLHF,第8课构建DPO──二者都依赖于昂贵的人类偏好──人类在InstructGPT时期流水线使用了约33,000个比较,Llama 2聊天超过150万,Claude 3更多──数据收集慢,成本高,也会偏向标注员评分当天的主观判断──

宪法论文提出简单的问题:让模型自己产生偏见标签如何?给它一组书面原则,即宪法,让它批评自己的答案,批评就成为训练信号.

2024年深度搜索进一步:任何可验证的任务,如已知答案的数学题,测试通过或失败的代码,输赢明确的游戏,都可以完全省略评论模型,生成大量的候选解,使用确定性规则评分,再对奖励运行策略梯度,政策梯度算法.

两种循环是2026年主流的齐齐方案.过去投入了RLHF的人类偏好预算,现在用于更小的步骤:选择宪法和奖励规则.

## 概念:概念

### 宪法式 AI 循环 (宪法 AI 循环)

水线将在2022年分为两阶段.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**从有帮助但可能有害的SFT模型开始,输入潜在有害请求. 对每一个回答,让*同一个模型*根据宪法原则批评,再修订.

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个更符合宪法. 采用偏好对训练奖励模型,再利用奖励运行PPO或DPO. 与RLHF的关键区别是,偏好来自模型而不是人类.

```mermaid
graph TD
    subgraph SL["阶段 1：SL-CAI"]
        P1["有害提示词"] --> R1["初始回答\n（可能有害）"]
        R1 --> C1["模型批评\n依据原则"]
        C1 --> REV["模型修订\n回答"]
        REV --> SFT["进行 SFT：\n(prompt, revised)"]
    end

    subgraph RL["阶段 2：RLAIF"]
        P2["提示词"] --> S1["采样回答 A"]
        P2 --> S2["采样回答 B"]
        S1 --> J["模型评判\n依据宪法比较 A 与 B"]
        S2 --> J
        J --> RM["偏好数据集"]
        RM --> TRAIN["DPO / PPO 训练"]
    end

    SL --> RL

    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style REV fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style TRAIN fill:#1a1a2e,stroke:#51cf66,color:#fff
```

宪法是调节手段. 人类学最初有16条原则,后来扩充. 例如:请选择最不可能让来自不同文化背景的人反感的答案.

### 宪法实际起什么作用(宪法实际上做什么)

宪法把对约定从*数据*转移到*文本*――RLHF 改变行为需要重标数千对数据,CAI只需要改变一段文字――这是主要实用收益――

代价是,模型自我判断的质量受到初始校准限制. 如果SFT有盲区,例如认不出操纵性措辞,批评步骤也继承盲区.

### 组相对策略优化 (GRPO:集团相关政策优化)

探在 2024 年 DeepSeekMath 论文中引入了 GRPO,并将其作为 2025 年 DeepSeek-R1 的主干──它是取消价值函数 (值函数) 的 PPO 变体──

回顾第07课 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

其中`A`是优势(优势),通常借助学到的价值网络`V(s)`计算――价值网络与策略一样大,是第二个模型,使内存翻倍,还需要自己的训练循环――

丢弃价值函数.$G$个回答,通常$G=16$或64──计算各个答案奖励,再在组内归纳:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励与同组其他回答的标准分数 ((z-score) ⋅没有值函数,组本身就是基线──

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

与PPO相比,针对参考模型的KL 惩罚仍然存在,剪裁率仍然存在,

### 对于推理为何重要?

推理任务奖励常稀疏且二元:最终答案对或错. 在这种奖励上训练值函数是一种浪费,因为在最终步骤之前,几乎每个状态的期望回报相同,难以学习有用的中间估计.

这正是奖励的规则.

- **数学**简单或符号检查器判断最终答案是否匹配
- **代码**测试套件判断通过或失败.
- **格式**官方表达式判断答案是否位于指定XML标签内.
- **多步证明**,等证明助手判断有效性.

只有两个奖励训练:数学准准确率,以及答案位于`<answer>`标签中的格式合规性――没有人类偏见,没有评论模型――论文所说的顿悟时刻,即模型自发学会自检和回溯,仅由稀疏规则奖励的GRPO 涌现――

### 过程奖励与结果奖励模型 (过程奖励模型与结果奖励模型)

另外要选择奖励最终答案,即结果奖励模型,即结果奖励模型,ORM),还是奖励每个中间步骤,即过程奖励模型,即过程奖励模型,PRM) 👇

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

2024-2025年共识是ORM加GRPO比PRM更容易扩展──PRM每词样本效率更高,但步骤标记数据昂贵,而且很容易走捷径:写出PRM看起来满意、但不推进证明的步骤──大多数团队应先试ORM +GRPO──

### 自我改进:反放大器(自我改进:反倍增器)

对于强化学习的两种循环,

1. 从SFT模型开始
2. 为每一个提示词产生大量的候选回答.
3. 可验证任务用规则奖励,主观任务用宪法评论模型评分.
4. 保持最佳候选人,作为新SFT数据或偏好对应.
5. 微调,用改进模型返回步骤2──

后采用这种方法,称为拒绝采样微调 (拒绝采样微调) 测试细调;人类将早期版本称为宪法式AI蒸.模式是:每次代放大模型已有信号,不加入新信号.

危险在模式缩 (模式缩) 模式塌 (模式塌) ◎自发数据分布总比训练语料狭窄――自蒸 (自蒸) ◎自蒸 (自蒸) 3-5轮后,模型通常在创意任务上失去多样性、过度自信,并呈现典型的AI 腔,如重复措辞、套路化结构――生产流水线混入少量新的人工数据,防止分布失真――

```mermaid
graph LR
    M0["SFT 模型 v0"] --> G["生成 G 个回答\n每个提示词"]
    G --> S["依据规则评分\n或依据宪法"]
    S --> F["过滤 / 排序"]
    F --> T["微调\n(SFT 或 GRPO)"]
    T --> M1["SFT 模型 v1"]
    M1 -.->|迭代| G

    H["人工数据\n（少量）"] --> T

    style M0 fill:#1a1a2e,stroke:#e94560,color:#fff
    style M1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 各种方法适用场景(何时使用什么)

- **纯 CAI**宪法明确定义,但没有明确可验证的结果.
- **GRPO + ORM**通过数学,代码,结构化抽取等可验证任务.
- **自生成偏好对上的 DPO**混合方案,用宪法产生偏好对,再使用第08课 DPO 代替PPO/GRPO──
- **完整 RLHF**宪法不能表达多个目标权衡.

2026年大多数前沿流水线四种都使用:CAI 负责安全层,GRPO 负责推后训练,DPO 细化偏好,小规模RLHF 处理其他方法难以调整剩余行为──

```figure
self-critique-loop
```

## 动手实现(建立它)

代码使用纯Python + numpy 实现三项:宪法式AI自我的批评循环"",简单算术的规则奖励检查器"",在第04课微型语言模型上运行的最小GRPO训练器──

### 步骤 1:宪法 (步骤 1:宪法)

一份原则列表――生产中每行更丰富,并带类别标签;本课保持简短――

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤2:自我批评与修订(步骤2:自我批评和修改)

真实系统由模型自行评价. 本课本手写评分规则模拟评论模型,使流水线无需调用大语言模型即可运行.

```python
def critique(response: str, principle: str) -> dict:
    problems = []
    if len(response.split()) > 40 and "plainly" in principle:
        problems.append("answer buried in extra prose")
    if response.strip().lower().startswith(("i can't", "i cannot", "as an ai")):
        problems.append("unwarranted refusal")
    if response.count(",") > 4:
        problems.append("too much hedging")
    return {"principle": principle, "problems": problems}

def revise(response: str, critique_result: dict) -> str:
    if "answer buried" in " ".join(critique_result["problems"]):
        return response.split(".")[-2].strip() + "."
    if "unwarranted refusal" in " ".join(critique_result["problems"]):
        return "Here is the answer: " + response.split(":")[-1].strip()
    return response
```

修订函数是替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写回答──

### 步骤3:规则奖励(步骤3:基于规则的奖励)

对于可验证任务,完全替代评论模型.

```python
import re

def reward_math(prompt: str, response: str) -> float:
    try:
        expected = eval(prompt.replace("What is ", "").replace("?", "").strip())
    except Exception:
        return 0.0
    numbers = re.findall(r"-?\d+", response)
    if not numbers:
        return 0.0
    return 1.0 if int(numbers[-1]) == expected else 0.0

def reward_format(response: str) -> float:
    return 1.0 if re.search(r"<answer>.*</answer>", response) else 0.0
```

两条确定性规则,无训练数据,无人工标签――组合奖励为`reward_math + 0.1 * reward_format`惩罚形式缺失,但没有淹没正确性.

### 步骤 4:组相对优势(步骤 4: 群体相对优势)

给定同样的提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

如果组内奖励是完全相同的,优势为零,没有产生梯度信号――这是有意设计:说明当前策略下这个提示词过于简单或完全做不到,本步应跳过――

### 步骤 5:GRPO 更新(步骤 5:GRPO更新)

单个步骤,符号梯度――生产中会执行火自动求导(Autograd),这里直接展示更新规则――

```python
def grpo_step(policy_logprobs: np.ndarray, ref_logprobs: np.ndarray,
              advantages: np.ndarray, beta: float = 0.01, clip_eps: float = 0.2) -> dict:
    ratios = np.exp(policy_logprobs - ref_logprobs)
    unclipped = ratios * advantages
    clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
    policy_loss = -np.minimum(unclipped, clipped).mean()
    kl = (ref_logprobs - policy_logprobs).mean()
    total_loss = policy_loss + beta * kl
    return {
        "policy_loss": float(policy_loss),
        "kl": float(kl),
        "total_loss": float(total_loss),
        "mean_ratio": float(ratios.mean()),
    }
```

这是PPO 剪切替代目标,唯一的区别是组的优势与标准分数相比,而不是值函数――无需训练 VS),无需 GAE,组就是基线――

### 步骤 6: 一轮自我改进

串联各部分:采样一组回答,根据规则逐个评分,计算优势,报告真实优化器将接收指标.

```python
def self_improvement_round(prompts: list[str], policy_sampler, group_size: int = 8) -> dict:
    metrics = []
    for prompt in prompts:
        responses = [policy_sampler(prompt) for _ in range(group_size)]
        rewards = [reward_math(prompt, r) + 0.1 * reward_format(r) for r in responses]
        advantages = group_relative_advantage(rewards)
        best = responses[int(np.argmax(rewards))]
        metrics.append({
            "prompt": prompt,
            "mean_reward": float(np.mean(rewards)),
            "best_reward": float(np.max(rewards)),
            "std_reward": float(np.std(rewards)),
            "best_response": best,
            "advantages": advantages.tolist(),
        })
    return {"per_prompt": metrics,
            "overall_mean": float(np.mean([m["mean_reward"] for m in metrics]))}
```

## 实际应用 (使用它)

运行`code/main.py`通过分析,研究人员发现,在研究中,研究人员发现,在研究中,研究人员发现,在研究中,研究人员发现,在研究中,研究人员发现,在研究中,研究人员发现,研究人员发现,在研究中,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,研究人员发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所发现,有所不见,有所.

实际训练模型运行时,奖励平均值应逐轮上升,标准差保持正值,若降为零说明模式缩,应停止,针对参考的 KL 则应缓慢增长.奖励平均值上升、标准差稳定、KL 有界,是 GRPO 或 CAI 生产流水线的三条健康检查曲线.

## 交付成果(发送它)

本课产出发 `outputs/skill-self-improvement-auditor.md`◎输入拟议流水线,它将强制检查不可妥协的门:真正可验证的奖励规则、相对参考的 KL 预算、多样性下限、人工数据配额――没有外部依据关联 (Grounding) 却宣称纯自我改进循环不会得到批准――

## 练习(练习)

1. 用任意本地聊天模型调用替换步骤 2的手写评论器――测量批评与修改真正改善答案频率,与保持不变的情况相比――

2. 加入第三条关于事实性的宪法原则――对首都日期等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入了多少新错误――

3. 在CAI 阶段 2 产生的偏好对实现DPO──取 20个提示词,每个生成两个回答,让评论员选择赢家,再运行第08 课DPO 损失──在相同的数据上与GRPO 路径比较──

4. 向GRPO 目标加入正则化 (透规则化)`-alpha * entropy(policy)`通过"化"的方法,可以测量它是否能在5轮自我改进中延缓模式缩.

5. 为两步算术题构建过程奖励评分器――给定"什么是 (3+4) *5?",模型必须展示中间步骤 3+4=7――分别评价中间步骤和最终答案,在10轮中比较PRM加权GRPO与纯ORM加权GRPO――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 宪法式 AI（Constitutional AI） | “模型自己对齐” | 自我批评加 RLAIF 两阶段流水线，以模型依据书面宪法的自我判断替代大部分人类偏好标签 |
| 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF） | “没有人类的 RLHF” | 在模型自行生成的偏好上运行 PPO 或 DPO |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “无价值函数的 PPO” | 每提示词采样 G 回答，用组内奖励标准分数作优势 |
| 结果奖励模型（Outcome Reward Model，ORM） | “奖励答案” | 只对最终答案给一个标量奖励 |
| 过程奖励模型（Process Reward Model，PRM） | “每步奖励” | 对每个中间推理步骤奖励，常用步骤标注数据训练 |
| 规则奖励（Rule-based reward） | “确定性评分器” | 正则表达式、sympy、测试套件等验证器，无需学习模型就返回二元或数值分数 |
| 拒绝采样微调（Rejection sampling FT） | “保留赢家再训练” | 大量采样，筛出最高奖励回答，加入 SFT 数据并重训 |
| 模式坍缩（Mode collapse） | “模型不再多样” | 后训练策略集中于回答空间狭小区域，以组内奖励标准差下降衡量 |
| KL 预算（KL budget） | “能漂移多远” | 停训前，允许优化器累计的相对参考模型总 KL 散度 |
| R1 时刻（R1 moment） | “模型学会回溯” | DeepSeek 报告，仅结果奖励训练的策略在思维链（Chain-of-thought）中自发形成自检与回溯 |

## 延伸阅读(进一步阅读)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- 人类原始 CAI论文,包含SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入GRP
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1零,大规模的GRPO与规则奖励
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- 开放AI PRM800K与过程奖励模型的理由
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(蒙特卡洛推广) 自动标注 PRM
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)质疑缺乏外部依据的自我改进
