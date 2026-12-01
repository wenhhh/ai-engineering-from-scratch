# 奖励建模与人类反强化学习(奖励建模 & RLHF)

> 人类无法为好助手回答写奖励函数,但能比较两个答案并选择更好的.根据这些比较合适的奖励模型,再让语言模型针对它进行强化学习.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题问题问题

你用下一词预测目标训练一个语言模型――它可以写出语法正确的英语,但也会说谎、,该拒绝时不拒绝――更多预训不能解决:

你需要一个*标识奖励*,表达对指令X,回答A比回答B 好──手写这样的奖励函数是不可能的──有帮助不是词元上的闭式表达式──但人类可以比较两个输出和标识偏好,而且可以低成本大规模收集──

基于人类反的强化学习(Refurcement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022年) 将偏好转化为奖励模型,再通过PPO 根据该奖励优化语言模型。三步是:监督微调(监督细调,SFT)→ 奖励模型(奖励模型,RM)→PPO──这是2023年2025年推出ChatGPT齐齐、Claude、Gemini 及其他对大语言模型的方案──

2026年,PPO 步骤大多被直接偏好优化,DPO;阶段 10 · 08) 替代,因为成本较低,对齐调优效果几乎相同.但*奖励模型*仍然是所有N 选优.

## 概念:概念

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**从预训基座模型开始,对人类编写的目标行为示范进行微调,如遵循指令的答案,有帮助的回复等.$\pi_{\text{SFT}}$但它的动作空间仍然无限.

**阶段 2：奖励模型训练。**

- 收集提示词$x$成对回答$(y_+, y_-)$通过人类标注 优于 y_──
- 训练奖励模型$R_\phi(x, y)$让它给我$y_+$更高分.
- 损失:**Bradley-Terry 成对逻辑损失**其他:

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$是一个标志性函数. 奖励之差对应偏好的对数胜算.

- $R_\phi$通常从SFT模型初始化,顶部添加标标量输出头──变压器 主干相同,单个线性层输出奖励──

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- 从$\pi_{\text{SFT}}$开始可训练策略$\pi_\theta$保留结的*参考模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$,我知道.
- 回答$y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  惩罚防止$\pi_\theta$任意偏离$\pi_{\text{SFT}}$是正规的,不是硬信赖的.$\beta$通常取 0.01-0.05──
- 优势在词元级轨迹上计算,但RM只给完整的回答评分.

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM只在分布式中补充全文上训练――分布式外答案可能比任何人写的答案得分都高――KL 让$\pi_\theta$留在RM训练时的流形附近,是RLHF最重要的单个调节参数.

**2026 年现状：**

- **DPO**通过关闭式代数,将阶段2+3 合并为偏好数据上的单个监督损失――无需RM和PPO,仅使用一小部分计算量就在对齐基准上达到相同质量――见阶段10 · 08。
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**根据"深度搜索20242025"的研究结果,该研究人员的研究结果显示,该研究结果是来自*验证器* (代码运行/ 数学答案匹配),而不是人类训练的 RM──它占据了推理模型中的主导地位,见9 · 12阶段.
- **过程奖励模型（Process Reward Model，PRM）：**对于部分解答,也就是每个推理步骤评分,用于推理任务的RLHF和GRPO变体.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**用已准备的大语言模型代替人类产生偏好,扩展偏好数据预算.

```figure
reward-model
```

## 动手实现(建立它)

本课使用字符串表示的微型合成提示词和回答──RM是词元袋表示上的线性评分器──不使用真实大语言模型,重点是流水线的*结构*,不是规模──参见`code/main.py`,我知道.

### 第1步:合成偏好数据 (步骤1:合成偏好数据)

```python
PROMPTS = ["help me", "answer me", "explain this"]
GOOD_WORDS = {"clear", "specific", "kind", "thorough"}
BAD_WORDS = {"vague", "rude", "wrong", "short"}

def make_pair(rng):
    x = rng.choice(PROMPTS)
    y_good = rng.choice(list(GOOD_WORDS)) + " " + rng.choice(list(GOOD_WORDS))
    y_bad = rng.choice(list(BAD_WORDS)) + " " + rng.choice(list(BAD_WORDS))
    return (x, y_good, y_bad)
```

在真实RLHF中,这个步骤是由人类标记员完成的.`(prompt, preferred_response, rejected_response)`,我知道.

### 第2步:布拉德利-特利奖励模型 (第2步:布拉德利-特利奖励模型)

线性评分为`R(x, y) = w · bag(y)`△通过训练最小化BT成对对数损失:

```python
def rm_train_step(w, x, y_pos, y_neg, lr):
    r_pos = dot(w, bag(y_pos))
    r_neg = dot(w, bag(y_neg))
    p = sigmoid(r_pos - r_neg)
    for tok, cnt in bag(y_pos).items():
        w[tok] += lr * (1 - p) * cnt
    for tok, cnt in bag(y_neg).items():
        w[tok] -= lr * (1 - p) * cnt
```

几百次更新后,`w`会给好词词元正权重,给坏词负权重.

### 第3步:在人民币上训练类 PPO 策略(步骤3:在人民币上,类似于 PPO 的政策)

玩具策略从词表中生成一个词元――使用RM评分,计算$\log \pi_\theta(\text{token} \mid \text{prompt})$加入相对参考模型的 KL 惩罚,再应用 PPO 剪切替代目标.

```python
def rlhf_step(theta, ref, w, prompt, rng, eps=0.2, beta=0.1, lr=0.05):
    logits_theta = policy_logits(theta, prompt)
    probs = softmax(logits_theta)
    token = sample(probs, rng)
    logits_ref = policy_logits(ref, prompt)
    probs_ref = softmax(logits_ref)
    reward = dot(w, bag([token])) - beta * kl(probs, probs_ref)
    # ppo-style update on theta, treating reward as the return
    ...
```

### 第4步:监控 KL(步骤4:监控 KL)

每次更新跟踪平均$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$若逐渐超过`~5-10`(按回答累加的每词元 KL,单位为nat,即TRL记录的单位),策略已远离$\pi_{\text{SFT}}$  $\beta$过低(提高它以拉回策略),要么奖励投机开始出现――这是真正的RLHF中首要的诊断标志――

### 第5步:使用TRL的生产方案 (第5步:使用TRL的生产配方)

了解玩具流水线后,下面展示实际库用户如何编写一个循环―― 拥抱脸的[TRL 库](https://huggingface.co/docs/trl)是参考实现:阶段 2 使用 `RewardTrainer`阶段 3 使用内置参考模型 KL 约束的 `PPOTrainer`,我知道.

```python
# Stage 2: reward model from pairwise preferences
from trl import RewardTrainer, RewardConfig
from transformers import AutoModelForSequenceClassification, AutoTokenizer

tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
rm = AutoModelForSequenceClassification.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct", num_labels=1
)

# dataset rows: {"prompt", "chosen", "rejected"} — Bradley-Terry format
trainer = RewardTrainer(
    model=rm,
    tokenizer=tok,
    train_dataset=preference_data,
    args=RewardConfig(output_dir="./rm", num_train_epochs=1, learning_rate=1e-5),
)
trainer.train()
```

```python
# Stage 3: PPO against the RM with KL penalty to the SFT reference
from trl import PPOTrainer, PPOConfig, AutoModelForCausalLMWithValueHead

policy = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")
ref    = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")  # frozen

ppo = PPOTrainer(
    config=PPOConfig(learning_rate=1.41e-5, batch_size=64, init_kl_coef=0.05,
                     target_kl=6.0, adap_kl_ctrl=True),
    model=policy, ref_model=ref, tokenizer=tok,
)

for batch in dataloader:
    responses = ppo.generate(batch["query_ids"], max_new_tokens=128)
    rewards   = rm(torch.cat([batch["query_ids"], responses], dim=-1)).logits[:, 0]
    stats     = ppo.step(batch["query_ids"], responses, rewards)
    # stats includes: mean_kl, clip_frac, value_loss — the three PPO diagnostics
```

库帮你完成三件事.`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半.`policy`共享参数――价值输出头位与策略相同的主干,`AutoModelForCausalLMWithValueHead`增加一个标志量MLP输出头,这是TRL分别报告`policy/kl`和 `value/loss`原因是:

## 常见陷 (陷)

- **过度优化 / 奖励投机。**没有完美,$\pi_\theta$结果是奖励持续上升,而人工评估停滞或下降.$\beta$、扩大RM训练数据覆盖――
- **长度投机（Length Hacking）。**通过有助于回答训练的RM常含有奖励长度,策略因此学会灌水.可用长度归结奖励,或带有长度感知RM的RLAIF修复.
- **RM 太小。**微型RM 无法准确评价策略输出.
- **KL 调参。**太低会导致漂移和奖励投机,太高则使策略几乎不变.
- **偏好数据噪声。**约30%的人类标签有噪音或差异性.可根据一致性选择数据训练RM,或给BT加温参数进行校准.
- **离策略问题。**根据第8课监督裁剪比例.

## 实际应用 (使用它)

2026年RLHF分为多层次:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

水源化技术是2022年2024年*核心*方法.

## 交付成果(发送它)

保存为`outputs/skill-rlhf-architect.md`其他:

```markdown
---
name: rlhf-architect
description: 为语言模型设计 RLHF / DPO / GRPO 对齐流水线，包含 RM、KL 与数据策略。
version: 1.0.0
phase: 9
lesson: 9
tags: [rl, rlhf, alignment, llm]
---

给定基座语言模型、目标行为（对齐 / 推理 / 拒绝 / 智能体）及偏好或验证器预算，输出：

1. 阶段。SFT？RM？DPO？GRPO？说明选择依据。
2. 偏好或验证器来源。人类、AI 反馈、规则、单元测试通过，或奖励蒸馏。
3. KL 策略。固定 β、自适应 β，或 DPO（隐式 KL）。
4. 诊断。平均 KL、奖励稳定性、过度优化防护（留出人工评估）。
5. 安全门槛。红队测试集、拒绝率，安全 RM 与有帮助性 RM 分离。

没有 KL 监控时，拒绝交付 RLHF-PPO。拒绝使用小于目标策略的 RM。拒绝仅按长度给奖励。没有保留盲测人工评估集的流水线，标记为缺乏过度优化防护。
```

## 练习(练习)

1. **简单。**通过500个对合成偏好数据进行训练.`code/main.py`中央布拉德利-特里奖励模型:在留下的100个数据中,准确率应超过90%.
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具PPO-RLHF循环――分别绘制更新过程中RM与参考模型KL的关系――哪些运行发生奖励投机?
3. **困难。**在相同偏好数据上实现DPO (闭式偏好像然损失),与RLHF-PPO流水线相比计算消耗和最终RM得分.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 人类反馈强化学习（RLHF） | “对齐强化学习” | SFT + RM + PPO 三阶段流水线（Christiano，2017；Ouyang，2022）。 |
| 奖励模型（RM） | “评分网络” | 通过 Bradley-Terry 拟合成对偏好的标量函数。 |
| Bradley-Terry | “成对逻辑损失” | $P(y_+ \succ y_-) = \sigma(R(y_+) - R(y_-))$；标准 RM 目标。 |
| KL 惩罚（KL Penalty） | “留在参考模型附近” | 奖励中的 $\beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$，抵御奖励投机的正则项。 |
| 奖励投机（Reward Hacking） | “古德哈特定律” | 策略利用 RM 缺陷；症状是奖励上升、人工评估不变。 |
| AI 反馈强化学习（RLAIF） | “AI 标注偏好” | 标签来自其他语言模型而非人类的 RLHF。 |
| 过程奖励模型（PRM） | “过程评分模型” | 对部分推理步骤评分，用于推理流水线。 |
| 宪法式 AI（Constitutional AI） | “Anthropic 的方法” | 根据明确规则引导 AI 生成偏好。 |

## 延伸阅读(进一步阅读)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741)开启RLHF的论文.
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)聊GPT 背后方案
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325)更多关于"RLHF"的摘要
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290)根据"中国人民共和国"的规定,
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073)们的自我评价循环
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862)关于""的论文
- [Hugging Face TRL 库](https://huggingface.co/docs/trl)生产级`RewardTrainer`和 `PPOTrainer`△阅读训练器源码,了解自适应 KL 与价值输出头细节.
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf)标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签:
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl)应对库`examples/`提供拉马,Mistral,Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf)奖励假设视角是思考奖励投机的必要前提.
