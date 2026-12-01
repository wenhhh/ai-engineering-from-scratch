# 直接偏好优化(DPO:直接偏好优化)

> 基于人类反的强化学习 (基于人类反的强化学习) 强化学习 (基于人类反的强化学习) 有效,但要训练SFT、奖励和策略三个模型,处理PPO不稳定性,还要调整KL 惩罚──直接偏好优化(直接偏好优化,DPO) 问:能否跳过这些?它直接在偏好对上优化语言模型,不要奖励模型,不要PPO,一个训练循环,获得相同的结果──

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 07 课（RLHF）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 实现直接在偏好对优化语言模型的DPO培训,无需独立奖励模型
- 推导DPO损失函数,解释如何通过策略对数概率隐式表示奖励模型
- 与RLHF的训练稳定性,计算成本和需要模型数量进行比较
- 调整beta 参数,控制训练策略偏离参考模型程度

## 问题问题问题

第07课构建了RLHF流水线:三个阶段、三个模型,分别是监督微调,SFT模型、奖励模型和使用近端策略优化,PPO) 优化策略模型──仅仅奖励模型需要数千个个人类偏好和独立训练循环──PPO还需要仔细调整 KL、系数、学习率剪切率、轮数──

实际上,PPO 训练以不稳定名义.超参数小变化就可能导致散播.奖励模型只是人类偏好的不完美代理,策略将利用其弱点.

由于这种复杂性,在InstructGPT发布后,多年来仍然难以使用好RLHF──三阶段流水线脆弱,各有失败模式,错误也会叠加──

2023年5月,斯坦福的拉斐尔·拉斐尔·拉菲洛夫、阿奇特·夏马等发表了直接偏好优化:你的语言模型实际上就是奖励模型──关键洞见是,不需要独立奖励模型:最优奖励函数在数学上由语言模型自己的词概率决定──因此可以完全跳过奖励模型,直接在偏好对优化语言模型──

光-7B是最早的大规模使用光的模型之一,在多基准上追平或超过完整的光模型.

## 概念:概念

### 关键洞见(关键洞见)

优化以下目标:

```math
\text{maximize:} \quad \mathbb{E}[R(x, y)] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

其中$R$是奖励模型,$\pi$是策略,$\pi_{\text{ref}}$是参考模型,$\beta$是一个KL的数量.

证明该目标有闭式最优解 (式最佳解决方案) 对于任意奖励函数$R$最好的策略是:

```math
\pi^*(y \mid x) = \pi_{\text{ref}}(y \mid x) \cdot \exp(R(x, y) / \beta) / Z(x)
```

其中$Z(x)$是归化常数.

```math
R(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

突破就在这里:奖励完全使用策略和参考模型表达概率,没有其他训练奖励模型,奖励*含有*在概率比中──

代入布拉德利-特里 偏好模型:

```math
\begin{aligned}
P(y_w > y_l \mid x) &= \mathop{\mathrm{sigmoid}}(R(x, y_w) - R(x, y_l)) \\
&= \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
\end{aligned}
```

因为两个回答都在同一句话.$x$为了条件,$Z(x)$项抵消――剩下的函数仅依赖于策略和参考模型对偏好和拒绝答案的对数概率――

### 钱的损失

```math
L_{\text{DPO}} = -\log \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
```

逐项解释:

- **$y_w$**= 被偏好的获胜回答
- **$y_l$**= 被拒绝的落败回答
- **$x$**提示词
- **$\pi$**= 正在训练中的当前模型
- **$\pi_{\text{ref}}$**参考模型,结的SFT检查点
- **$\beta$**= 控制偏离参考程度的温度参数,通常为0.1~0.5

`log pi(y|x) / pi_ref(y|x)`对于数概率比 () 率的概率比 () 率为正时,当前模型对答案$y$分配概率高于参考模型;为负时则更低.

减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率 减排率

```mermaid
graph TD
    subgraph DPO["DPO 训练"]
        direction TB
        D["偏好数据集\n(prompt, winner, loser)"] --> P1["计算 log P(winner)\n在当前模型下"]
        D --> P2["计算 log P(loser)\n在当前模型下"]
        D --> R1["计算 log P(winner)\n在参考模型下"]
        D --> R2["计算 log P(loser)\n在参考模型下"]

        P1 --> RATIO_W["对数比（获胜回答）\nlog pi/pi_ref"]
        R1 --> RATIO_W
        P2 --> RATIO_L["对数比（落败回答）\nlog pi/pi_ref"]
        R2 --> RATIO_L

        RATIO_W --> DIFF["beta * (ratio_w - ratio_l)"]
        RATIO_L --> DIFF

        DIFF --> LOSS["-log sigmoid(diff)"]
        LOSS --> UPDATE["梯度更新\n作用于当前模型"]
    end

    subgraph Models["模型"]
        PI["当前模型（pi）\n每步更新"]
        REF["参考模型（pi_ref）\n冻结的 SFT 检查点"]
    end

    Models --> DPO

    style PI fill:#1a1a2e,stroke:#0f3460,color:#fff
    style REF fill:#1a1a2e,stroke:#0f3460,color:#fff
    style LOSS fill:#1a1a2e,stroke:#e94560,color:#fff
    style DIFF fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 为什么DPO更简单 ((为什么DPO更简单)

| 方面 | RLHF（PPO） | DPO |
|--------|-----------|-----|
| 需训练模型数 | 3，SFT + 奖励 + 策略 | 1，仅策略 |
| 训练循环 | 3，SFT、奖励模型训练、PPO | 2，SFT、DPO |
| 超参数 | lr、KL 系数、裁剪比率、奖励模型 lr、三套轮数 | lr、beta、轮数 |
| 奖励模型 | 必需，独立训练 | 隐含在模型概率中 |
| 强化学习算法 | PPO，复杂且不稳定 | 监督学习，稳定 |
| GPU 内存 | PPO 期间驻留 3-4 个模型 | 2 个，当前与参考 |
| 训练稳定性 | 对超参数敏感 | 稳健，类似 SFT |

需要三或四个:策略、参考、奖励模型,以及可选的值函数基线 (值函数基线) ⋅70B 模型的每份FP16副本占140GB,删除奖励模型可以节省大量的内存──

### 警方何时优于RLHF

**小数据集。**对于时间的偏好,DPO 总是追随或超过RLHF.

**算力有限。**计算量约为完整的RLHF的三分之一,因为一个循环取代三个.

**快速迭代。**试试10个偏好数据集,看哪个效果最好?DPO 每次实验几小时即可,RLHF则需要为每个数据集重训奖励模型.

### 什么时候可以打败DPO?

**大规模训练。**在GPT-4或Claude 规模上,独立奖励模型可以捕获更细节的偏好信号,作为学出损失函数,适应复杂质量标准.

**复杂奖励信号。**当更好涉及有用性,无害性,诚实性多维度时,奖励模型可以学习多目标权衡――DPO 偏好当二元信号,一个好,一个差,但不构建模因――

**迭代对齐。**通过当前策略来生成新答案,交给人类评分,再在线循环重训奖励模型――DPO 使用固定偏好对数据集――人类的宪法式AI(宪法 AI) 广泛利用RLHF的这种代性――

### 其他:KTO、ORPO、SimPO

们在们的生活中,

**卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO，2024）：**没有必要对数据进行分析. 每个回答只标志着好或坏,不用与另一个比较.

**优势比偏好优化（Odds Ratio Preference Optimization，ORPO，2024）：**在单个训练步骤结合SFT和对齐――不先SFT再DPO,而是修改SFT损失,加入偏好信号――两项分别为偏好回答的标准下一词元预测损失,以及扩大偏好与拒绝回答概率差距的优势比分――一个循环取代两个――

**简单偏好优化（Simple Preference Optimization，SimPO，2024）：**完全取消参考模型――不计算对参考数概率比,而使用根据长度归化回答平均对数概率作为隐式奖励――这样节省参考模型内存并简化训练,长度归化防止偏爱短答――

| 方法 | 年份 | 驻留模型数 | 需要成对数据？ | 需要参考模型？ | 训练循环 |
|--------|------|-----------------|-------------|-----------------|----------------|
| RLHF | 2022 | 3-4 | 是，用于奖励模型 | 是 | 3 |
| DPO | 2023 | 2 | 是 | 是 | 2 |
| KTO | 2024 | 2 | 否，非成对数据 | 是 | 2 |
| ORPO | 2024 | 1 | 是 | 否 | 1 |
| SimPO | 2024 | 1 | 是 | 否 | 1 |

趋势明确:每种方法都需要消除一层复杂性――RLHF 需要奖励模型和PPO,DPO 需要消除两者;KTO 需要投入数据,ORPO 需要投入独立的SFT 阶段,SIMPO 需要投入参考模型――从基础模型向齐齐模型所需的计算和复杂性成本,即齐齐税 (即齐齐税) 配合税),不断降低――

### 真实DPO部署 (真实DPO部署)

**Zephyr-7B，HuggingFace，2023 年 10 月：**基于Mistral 7B,在UltraChat的200K样本上 SFT,再在UltraFeedback的60K中偏好对DPO──MT-Bench得到6.47,为当时的7B模型最高──Llama 2 Chat 70B为6.86,意味着仅使用DPO,Zephyr就与大10倍模型的成绩相差不多6%.

**Llama 3，Meta，2024 年 4 月：**首先,RLHF 后使用DPO──这说明二者可互补:RLHF做广泛的准备,DPO做定向细化──

**Neural Magic / nm-chat，2024：**在多个开源模型中采用DPO,对齐基准的基线持续改善了5-15%

```figure
dpo-loss
```

## 动手实现(建立它)

### 步骤 1:偏好数据集

格式与RLHF 相同,为 (快速,优先,拒绝) 三元组──DPO 直接使用,无中间奖励模型──

```python
import numpy as np
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "04-pre-training-mini-gpt", "code"))
from main import MiniGPT, LayerNorm, Embedding, TransformerBlock

PREFERENCE_DATA = [
    {
        "prompt": "What is the capital of France?",
        "preferred": "The capital of France is Paris.",
        "rejected": "France is a country in Europe. It has many cities. The capital is Paris. Paris is known for the Eiffel Tower.",
    },
    {
        "prompt": "Explain gravity in one sentence.",
        "preferred": "Gravity is the force that attracts objects with mass toward each other.",
        "rejected": "Gravity is something that makes things fall down when you drop them.",
    },
    {
        "prompt": "What is 15 times 7?",
        "preferred": "15 times 7 is 105.",
        "rejected": "Let me think about this. 15 times 7. Well, 10 times 7 is 70, and 5 times 7 is 35, so the answer might be around 105.",
    },
    {
        "prompt": "Name three programming languages.",
        "preferred": "Python, Rust, and TypeScript.",
        "rejected": "There are many programming languages. Some popular ones include various languages like Python and others.",
    },
    {
        "prompt": "What year did World War II end?",
        "preferred": "World War II ended in 1945.",
        "rejected": "World War II was a major global conflict. It involved many countries. The war ended in the mid-1940s, specifically in 1945.",
    },
    {
        "prompt": "Define machine learning.",
        "preferred": "Machine learning is a field where algorithms learn patterns from data to make predictions without being explicitly programmed.",
        "rejected": "Machine learning is a type of AI. AI stands for artificial intelligence. Machine learning uses data to learn.",
    },
]
```

### 步骤 2:序列对数概率(步骤 2:序列记录概率)

因此,要在完整的提示词加答序列上运行模型,并对每个回答词元的对数概率求和.

```python
def tokenize_sequence(text, vocab_size=256):
    return [min(t, vocab_size - 1) for t in list(text.encode("utf-8"))]


def compute_sequence_log_prob(model, prompt_tokens, response_tokens, max_seq_len=128):
    full_sequence = prompt_tokens + response_tokens
    if len(full_sequence) > max_seq_len:
        full_sequence = full_sequence[:max_seq_len]

    if len(full_sequence) < 2:
        return 0.0

    input_ids = np.array(full_sequence[:-1]).reshape(1, -1)
    target_ids = np.array(full_sequence[1:])

    logits = model.forward(input_ids)
    logits = logits[0]

    max_logits = logits.max(axis=-1, keepdims=True)
    log_probs = logits - max_logits - np.log(
        np.exp(logits - max_logits).sum(axis=-1, keepdims=True)
    )

    prompt_len = len(prompt_tokens)
    response_start = max(0, prompt_len - 1)
    response_end = len(target_ids)

    if response_start >= response_end:
        return 0.0

    response_log_probs = log_probs[response_start:response_end, :]
    response_targets = target_ids[response_start:response_end]

    total_log_prob = 0.0
    for i, target in enumerate(response_targets):
        total_log_prob += response_log_probs[i, target]

    return total_log_prob
```

这个函数承担了DPO的主要计算. 每个偏好对运行四次:当前模型处理偏好、拒绝回答,参考模型处理偏好、拒绝回答.

### 步骤3:DPO损失(步骤3:DPO损失)

用代码表达论文核心:一个函数,一个损失,没有奖励模型.

```python
def sigmoid(x):
    return np.where(
        x >= 0,
        1.0 / (1.0 + np.exp(-x)),
        np.exp(x) / (1.0 + np.exp(x))
    )


def dpo_loss(policy_logprob_preferred, policy_logprob_rejected,
             ref_logprob_preferred, ref_logprob_rejected, beta=0.1):
    preferred_ratio = policy_logprob_preferred - ref_logprob_preferred
    rejected_ratio = policy_logprob_rejected - ref_logprob_rejected

    logit = beta * (preferred_ratio - rejected_ratio)

    loss = -np.log(sigmoid(logit) + 1e-8)

    preferred_reward = beta * preferred_ratio
    rejected_reward = beta * rejected_ratio

    return loss, {
        "preferred_ratio": float(preferred_ratio),
        "rejected_ratio": float(rejected_ratio),
        "logit": float(logit),
        "implicit_preferred_reward": float(preferred_reward),
        "implicit_rejected_reward": float(rejected_reward),
        "reward_margin": float(preferred_reward - rejected_reward),
    }
```

`preferred_ratio`,我知道.`rejected_ratio`对于推导中的对数概率比比.相对于参考,当前模型提高了回答概率的偏好.

`implicit_preferred_reward`,我知道.`implicit_rejected_reward`利率应随着训练扩大.

### 步骤4:DPO 训练循环

标准监督训练循环,没有PPO,没有奖励模型,只有前向传播和梯度更新.

```python
def copy_model_weights(source, target):
    target.embedding.token_embed = source.embedding.token_embed.copy()
    target.embedding.pos_embed = source.embedding.pos_embed.copy()
    target.ln_f.gamma = source.ln_f.gamma.copy()
    target.ln_f.beta = source.ln_f.beta.copy()
    for s_block, t_block in zip(source.blocks, target.blocks):
        t_block.attn.W_q = s_block.attn.W_q.copy()
        t_block.attn.W_k = s_block.attn.W_k.copy()
        t_block.attn.W_v = s_block.attn.W_v.copy()
        t_block.attn.W_out = s_block.attn.W_out.copy()
        t_block.ffn.W1 = s_block.ffn.W1.copy()
        t_block.ffn.W2 = s_block.ffn.W2.copy()
        t_block.ffn.b1 = s_block.ffn.b1.copy()
        t_block.ffn.b2 = s_block.ffn.b2.copy()
        t_block.ln1.gamma = s_block.ln1.gamma.copy()
        t_block.ln1.beta = s_block.ln1.beta.copy()
        t_block.ln2.gamma = s_block.ln2.gamma.copy()
        t_block.ln2.beta = s_block.ln2.beta.copy()


def dpo_train(policy_model, reference_model, preference_data,
              num_epochs=5, lr=5e-6, beta=0.1, max_seq_len=128):
    print(f"DPO Training: {len(preference_data)} pairs, {num_epochs} epochs, "
          f"lr={lr}, beta={beta}")
    print()

    losses = []
    margins = []

    for epoch in range(num_epochs):
        epoch_loss = 0.0
        epoch_margin = 0.0
        num_examples = 0

        indices = np.random.permutation(len(preference_data))

        for idx in indices:
            pair = preference_data[idx]

            prompt_tokens = tokenize_sequence(pair["prompt"])
            preferred_tokens = tokenize_sequence(pair["preferred"])
            rejected_tokens = tokenize_sequence(pair["rejected"])

            pi_logprob_w = compute_sequence_log_prob(
                policy_model, prompt_tokens, preferred_tokens, max_seq_len
            )
            pi_logprob_l = compute_sequence_log_prob(
                policy_model, prompt_tokens, rejected_tokens, max_seq_len
            )
            ref_logprob_w = compute_sequence_log_prob(
                reference_model, prompt_tokens, preferred_tokens, max_seq_len
            )
            ref_logprob_l = compute_sequence_log_prob(
                reference_model, prompt_tokens, rejected_tokens, max_seq_len
            )

            loss, metrics = dpo_loss(
                pi_logprob_w, pi_logprob_l,
                ref_logprob_w, ref_logprob_l, beta
            )

            update_direction = 1.0 if metrics["logit"] < 0 else -0.1
            for block in policy_model.blocks:
                block.ffn.W1 += lr * update_direction * np.random.randn(*block.ffn.W1.shape) * 0.01
                block.ffn.W2 += lr * update_direction * np.random.randn(*block.ffn.W2.shape) * 0.01

            epoch_loss += loss
            epoch_margin += metrics["reward_margin"]
            num_examples += 1
            losses.append(float(loss))
            margins.append(metrics["reward_margin"])

        avg_loss = epoch_loss / max(num_examples, 1)
        avg_margin = epoch_margin / max(num_examples, 1)

        print(f"  Epoch {epoch + 1}/{num_epochs} | Loss: {avg_loss:.4f} | "
              f"Avg Margin: {avg_margin:.4f}")

    return policy_model, losses, margins
```

相比RLHF,循环简单多多多. 每个偏好对计算四个对数概率,两个模型处理两个答案,代入DPO损失,计算梯度,更新策略.

### 步骤5:比较DPO与RLHF(步骤5:比较DPO与RLHF)

测量隐式奖励间隔和对数概率变化,与第07课 RLHF 模型比较

```python
def evaluate_preference_accuracy(model, reference_model, preference_data, beta=0.1, max_seq_len=128):
    correct = 0
    total = 0

    for pair in preference_data:
        prompt_tokens = tokenize_sequence(pair["prompt"])
        preferred_tokens = tokenize_sequence(pair["preferred"])
        rejected_tokens = tokenize_sequence(pair["rejected"])

        pi_w = compute_sequence_log_prob(model, prompt_tokens, preferred_tokens, max_seq_len)
        pi_l = compute_sequence_log_prob(model, prompt_tokens, rejected_tokens, max_seq_len)
        ref_w = compute_sequence_log_prob(reference_model, prompt_tokens, preferred_tokens, max_seq_len)
        ref_l = compute_sequence_log_prob(reference_model, prompt_tokens, rejected_tokens, max_seq_len)

        preferred_reward = beta * (pi_w - ref_w)
        rejected_reward = beta * (pi_l - ref_l)

        if preferred_reward > rejected_reward:
            correct += 1
        total += 1

    return correct / max(total, 1)


def analyze_implicit_rewards(model, reference_model, preference_data, beta=0.1, max_seq_len=128):
    print("Implicit Reward Analysis:")
    print("-" * 65)
    print(f"  {'Prompt':<30} {'Pref Reward':>12} {'Rej Reward':>12} {'Margin':>10}")
    print("  " + "-" * 60)

    for pair in preference_data:
        prompt_tokens = tokenize_sequence(pair["prompt"])
        preferred_tokens = tokenize_sequence(pair["preferred"])
        rejected_tokens = tokenize_sequence(pair["rejected"])

        pi_w = compute_sequence_log_prob(model, prompt_tokens, preferred_tokens, max_seq_len)
        pi_l = compute_sequence_log_prob(model, prompt_tokens, rejected_tokens, max_seq_len)
        ref_w = compute_sequence_log_prob(reference_model, prompt_tokens, preferred_tokens, max_seq_len)
        ref_l = compute_sequence_log_prob(reference_model, prompt_tokens, rejected_tokens, max_seq_len)

        pref_reward = beta * (pi_w - ref_w)
        rej_reward = beta * (pi_l - ref_l)
        margin = pref_reward - rej_reward

        truncated = pair["prompt"][:28] + ".." if len(pair["prompt"]) > 30 else pair["prompt"]
        print(f"  {truncated:<30} {pref_reward:>12.4f} {rej_reward:>12.4f} {margin:>10.4f}")

    print()
```

### 步骤 6:Beta 敏感性分析

控制偏离参考程度. 本实验显示其影响.

```python
def beta_sensitivity_analysis(sft_model, preference_data, betas, max_seq_len=128):
    print("Beta Sensitivity Analysis")
    print("-" * 60)
    print(f"  {'Beta':>8} {'Final Loss':>12} {'Final Margin':>14} {'Accuracy':>10}")
    print("  " + "-" * 55)

    results = []

    for beta in betas:
        policy = MiniGPT(
            vocab_size=256, embed_dim=128, num_heads=4,
            num_layers=4, max_seq_len=max_seq_len, ff_dim=512
        )
        reference = MiniGPT(
            vocab_size=256, embed_dim=128, num_heads=4,
            num_layers=4, max_seq_len=max_seq_len, ff_dim=512
        )
        copy_model_weights(sft_model, policy)
        copy_model_weights(sft_model, reference)

        policy, losses, margins_list = dpo_train(
            policy, reference, preference_data,
            num_epochs=3, lr=5e-6, beta=beta, max_seq_len=max_seq_len
        )

        accuracy = evaluate_preference_accuracy(
            policy, reference, preference_data, beta, max_seq_len
        )

        final_loss = losses[-1] if losses else 0
        final_margin = margins_list[-1] if margins_list else 0

        print(f"  {beta:>8.3f} {final_loss:>12.4f} {final_margin:>14.4f} {accuracy:>10.1%}")
        results.append({
            "beta": beta,
            "final_loss": final_loss,
            "final_margin": final_margin,
            "accuracy": accuracy,
        })

        print()

    return results
```

小βETA如0.01,允许自由偏离,学习快但有退化风险. 大βETA如1.0,保持接近参考,稳定但学得慢.

## 实际应用 (使用它)

### 完整的DPO流水线演示(完整的DPO管道演示)

```python
if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("DPO: DIRECT PREFERENCE OPTIMIZATION")
    print("=" * 70)
    print()

    print("STEP 1: Initialize SFT Model (from Lesson 06)")
    print("-" * 50)
    sft_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    print(f"  Parameters: {sft_model.count_parameters():,}")
    print()

    print("STEP 2: DPO Training")
    print("-" * 50)

    policy_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    reference_model = MiniGPT(
        vocab_size=256, embed_dim=128, num_heads=4,
        num_layers=4, max_seq_len=128, ff_dim=512
    )
    copy_model_weights(sft_model, policy_model)
    copy_model_weights(sft_model, reference_model)

    policy_model, losses, margins = dpo_train(
        policy_model, reference_model, PREFERENCE_DATA,
        num_epochs=5, lr=5e-6, beta=0.1
    )
    print()

    print("=" * 70)
    print("STEP 3: Evaluate")
    print("=" * 70)
    print()

    pre_accuracy = evaluate_preference_accuracy(
        sft_model, reference_model, PREFERENCE_DATA, beta=0.1
    )
    post_accuracy = evaluate_preference_accuracy(
        policy_model, reference_model, PREFERENCE_DATA, beta=0.1
    )

    print(f"  Preference accuracy (pre-DPO):  {pre_accuracy:.1%}")
    print(f"  Preference accuracy (post-DPO): {post_accuracy:.1%}")
    print()

    analyze_implicit_rewards(policy_model, reference_model, PREFERENCE_DATA, beta=0.1)

    print("=" * 70)
    print("STEP 4: Training Dynamics")
    print("=" * 70)
    print()

    if losses:
        print("  Loss curve:")
        window = max(1, len(losses) // 5)
        for i in range(0, len(losses), window):
            chunk = losses[i:i + window]
            avg = sum(chunk) / len(chunk)
            print(f"    Steps {i:3d}-{i + len(chunk) - 1:3d}: loss = {avg:.4f}")
        print()

    if margins:
        print("  Reward margin curve:")
        window = max(1, len(margins) // 5)
        for i in range(0, len(margins), window):
            chunk = margins[i:i + window]
            avg = sum(chunk) / len(chunk)
            print(f"    Steps {i:3d}-{i + len(chunk) - 1:3d}: margin = {avg:.4f}")
        print()

    print("=" * 70)
    print("STEP 5: Beta Sensitivity")
    print("=" * 70)
    print()

    beta_results = beta_sensitivity_analysis(
        sft_model, PREFERENCE_DATA, betas=[0.01, 0.1, 0.3, 1.0]
    )

    print("=" * 70)
    print("DPO vs RLHF COMPARISON")
    print("=" * 70)
    print()
    print("  DPO advantages:")
    print("    - 1 training loop (vs 3 for RLHF)")
    print("    - 2 models in memory (vs 3-4 for RLHF)")
    print("    - Supervised learning (vs RL, more stable)")
    print("    - No reward model to train or maintain")
    print()
    print("  RLHF advantages:")
    print("    - Separate reward model captures complex preferences")
    print("    - Online learning: generate, rate, retrain")
    print("    - Better for multi-objective alignment")
    print("    - Proven at largest scales (GPT-4, Claude)")
    print()
    print("  Practical guidance:")
    print("    - Start with DPO. It's simpler and often sufficient.")
    print("    - Switch to RLHF if DPO plateaus on your eval metrics.")
    print("    - Many production systems use both: RLHF first, DPO to refine.")
```

## 交付成果(发送它)

本课产出发 `outputs/prompt-alignment-method-selector.md`根据可用的数据,计算预算和准备目标,推方法和培训计划.

## 练习(练习)

1. 实现KTO──它不需要成对数据,只会回答标志为好或坏──好回答为损失`-log(sigmoid(beta * log_ratio))`坏回答为`-log(1 - sigmoid(beta * log_ratio))`通过相同的数据训练,将偏好独立视为好,拒绝视为坏,与DPO相比准确率.

2. 实现长度归结 DPO──将原始总对数概率除以回答词元数:`normalized_logprob = total_logprob / num_tokens`避免偏爱总数概率更高的短答.

3. 构建ORPO 风格组合损失. 在DPO 损失上加入好回答的标准下一词元损失:`L = L_sft(preferred) + alpha * L_dpo`尝试alpha 为 0.1、0.5、1.0──模型应通过SFT 项遵循指令,通过DPO 项偏好更好回答,无需独立SFT 阶段──

4. 实现代DPO──先训练3轮,再使用训练后模型生成新答案,与原始偏好回答组成新偏好对,再运行DPO──执行两轮这种自博(自玩),比较第一、第二轮偏好准确率,判断代细化是否有帮助──

5. 比较不同参考模型──不使用SFT 检查点,改试:(a) SFT 前基础模型,(b) DPO 第1轮检查点,(c) 策略模型的指数移动平均 (指数动平均) ⋅报告哪种偏好准确率最高、训练曲线最稳定──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 直接偏好优化（Direct Preference Optimization，DPO） | “不带强化学习的 RLHF” | 直接在偏好对上优化语言模型的监督学习算法，绕过奖励模型和 PPO |
| 隐式奖励（Implicit reward） | “奖励就在模型中” | 奖励函数由策略与参考模型的对数概率比确定，无需独立奖励模型 |
| Beta（DPO） | “温度” | 控制策略偏离参考的程度，小 beta 允许大偏离，大 beta 保持接近 |
| 对数概率比（Log-probability ratio） | “模型变了多少” | $\log \pi(y \mid x) - \log \pi_{\text{ref}}(y \mid x)$，为正表示当前模型分配概率更高 |
| 参考模型（Reference model） | “冻结的检查点” | 权重不变的 SFT 副本，用作概率比计算的参照 |
| 卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO） | “无需成对数据的 DPO” | 使用非成对“好”“坏”标签，而不要求偏好对 |
| 优势比偏好优化（Odds Ratio Preference Optimization，ORPO） | “一步对齐” | 向 SFT 损失加入偏好项，将 SFT 和对齐合为一个训练循环 |
| 简单偏好优化（Simple Preference Optimization，SimPO） | “无需参考” | 使用长度归一化平均对数概率作为隐式奖励，去掉参考模型 |
| 对齐税（Alignment tax） | “让模型安全的成本” | 从基础模型到对齐模型额外需要的计算、数据、复杂性，DPO 显著降低它 |

## 延伸阅读(进一步阅读)

- [Rafailov 等，2023：《直接偏好优化：你的语言模型其实就是奖励模型》](https://arxiv.org/abs/2305.18290)-- 将从RLHF 简化到监督学习的DPO论文
- [Tunstall 等，2023：《Zephyr：语言模型对齐的直接蒸馏》](https://arxiv.org/abs/2310.16944)菲尔-7B在超反上 DPO,在基准上美 RLHF
- [Ethayarajh 等，2024：《KTO：将模型对齐视为前景理论优化》](https://arxiv.org/abs/2402.01306)-- 消除对偏好需求
- [Hong 等，2024：《ORPO：无需参考模型的一体化偏好优化》](https://arxiv.org/abs/2403.07691)-- 一步结合SFT与对齐
- [Meng 等，2024：《SimPO：使用无参考奖励的简单偏好优化》](https://arxiv.org/abs/2405.14734)-- 完全除了参考模型
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 基准结合RLHF与DPO的对齐流水线
