# 直接偏好优化(DPO: प्रत्यक्ष वरीयता अनुकूलन)

> 基于人类反的强化学习 (Refurcement Learning from Human Feedback,RLHF) प्रभावी है, लेकिन एसएफटी, पुरस्कार और रणनीति को प्रशिक्षित करने के लिए तीन मॉडल, पीपीओ अस्थिरता को संभालते हैं, और सील को समायोजित करने के लिए भी 惩罚, सीधे प्राथमिकता अनुकूलन, डीपीओ) प्रश्नः क्या यह इनसे अधिक हो सकता है? यह सीधे प्राथमिकता पर प्राथमिकता पर है भाषा मॉडल, पुरस्कार मॉडल, पीपीओ नहीं, एक प्रशिक्षण चक्र, समान परिणाम प्राप्त करें।

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 07 课（RLHF）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  प्रत्यक्ष रूप से अनुकूलित भाषा मॉडल के अनुकूलन में DPO प्रशिक्षण, स्वतंत्र पुरस्कार मॉडल की आवश्यकता नहीं
- 推导 DPO 损失函数, व्याख्या कैसे रणनीति के माध्यम से संख्यात्मक संभावनाओं के लिए गुप्त रूप से प्रदर्शित पुरस्कार मॉडल
- डीपीओ और आरएलएचएफ के प्रशिक्षण स्थिरता, गणना लागत और आवश्यक मॉडल की संख्या की तुलना करें
- 调整beta 参数,控制训练策略偏离参考模型的程度

## 问题(प्रश्न)

第 07 课构建了RLHF 流水线:三个阶段、三个模型,分别是监督微调,SFT) मॉडल、奖励模型和近端策略优化(近端政策优化,PPO) अनुकूलन策略模型──仅奖励模型需要数千个个人类偏好对和独立训练循环──PPO还需要仔细调整 KL、系数、学习率剪裁率、轮数──

实际上,PPO 训练以不稳定名义──超参数小变就可能导致发散──奖励模型只是人类偏好的不完美代理,策略会利用其弱点──KL 惩罚有助,但本身也需要调调:太低会奖励投机,太高几乎不学习──

इस जटिलता से अधिकांश ओपन सोर्स मॉडल इंस्ट्रक्टजीपीटी में प्रकाशित होने के कई वर्षों बाद भी अच्छे आरएलएचएफ का उपयोग करना मुश्किल हो गया है।

2023 में मई में, स्टैनफोर्ड के राफेल राफेलोव, आर्किट शर्मा आदि प्रकाशित थे प्रत्यक्ष वरीयता अनुकूलन: आपका भाषा मॉडल वास्तव में इनाम मॉडल है🏼

डीपीओ RLHF को एक एकल निगरानी सीखने के चरणों में सरल बनानाः एक मॉडल、 एक हानि、 एक चक्र, बिना किसी मजबूत रसायन के अभ्यास के। ज़ेफायर-7बी सबसे पहले बड़े पैमाने पर डीपीओ के मॉडल में से एक है, जो कई आधारभूत आधार पर पूर्ण आरएलएचएफ मॉडल पर समतल या अधिक है।

## 概念(कन्सेप्ट)

### 关键洞见(की अंतर्दृष्टि)

आरएलएचएफ 优化 निम्न लक्ष्य:

```math
\text{maximize:} \quad \mathbb{E}[R(x, y)] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

उनमें से $R$इनाम मॉडल,$\pi$है रणनीति,$\pi_{\text{ref}}$ संदर्भ मॉडल,$\beta$यह एक सीएल है।

डीपीओ 论文证明该目标有闭式最优解 (Closed-form optimal solution) $R$, सबसे अच्छा रणनीति के लिएः

```math
\pi^*(y \mid x) = \pi_{\text{ref}}(y \mid x) \cdot \exp(R(x, y) / \beta) / Z(x)
```

उनमें से $Z(x)$है एकीकरण सामान्य संख्याएँ--- व्यवस्थित किया जा सकता हैः

```math
R(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

突破就在这里: पुरस्कार पूरी तरह से रणनीति और संदर्भ मॉडल के साथ संभावना व्यक्त करना, कोई अतिरिक्त प्रशिक्षण की आवश्यकता नहीं है पुरस्कार मॉडल, पुरस्कार* अंतर्निहित* संभावना अनुपात में

代入 ब्रैडली-टेरी 偏好模型:

```math
\begin{aligned}
P(y_w > y_l \mid x) &= \mathop{\mathrm{sigmoid}}(R(x, y_w) - R(x, y_l)) \\
&= \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
\end{aligned}
```

क्योंकि दो उत्तर एक ही संकेत के साथ हैं।$x$शर्तों के लिए,$Z(x)$项抵消── शेष कार्य केवल रणनीति और संदर्भ मॉडल पर निर्भर करता है पसंद और अस्वीकार उत्तरों के प्रति संख्यात्मक संभावनाओं पर।

### डीपीओ 损失(डीपीओ हानि)

```math
L_{\text{DPO}} = -\log \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
```

逐项 व्याख्या:

- **$y_w$**= 被偏好的获胜回答
- **$y_l$**= 被拒绝的落败回答
- **$x$**= 提示词
- **$\pi$**= प्रशिक्षण में है
- **$\pi_{\text{ref}}$**= 参考模型,结的 SFT 检查点
- **$\beta$**=  नियंत्रण संदर्भ से भिन्न तापमान पैरामीटर, आमतौर पर 0.1 से 0.5

`log pi(y|x) / pi_ref(y|x)`                                                                                                                                                                                                                                                              $y$वितरण की संभावना संदर्भ मॉडल से अधिक है; नकारात्मक समय में कम है।

डीपीओ हानि प्रवर्धन मॉडल प्राथमिकता उत्तर के प्रति संख्या संभावना अनुपात में वृद्धि, अस्वीकार उत्तर के अनुपात में कमी।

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

### क्यों डीपीओ अधिक सरल है

| 方面 | RLHF（PPO） | DPO |
|--------|-----------|-----|
| 需训练模型数 | 3，SFT + 奖励 + 策略 | 1，仅策略 |
| 训练循环 | 3，SFT、奖励模型训练、PPO | 2，SFT、DPO |
| 超参数 | lr、KL 系数、裁剪比率、奖励模型 lr、三套轮数 | lr、beta、轮数 |
| 奖励模型 | 必需，独立训练 | 隐含在模型概率中 |
| 强化学习算法 | PPO，复杂且不稳定 | 监督学习，稳定 |
| GPU 内存 | PPO 期间驻留 3-4 个模型 | 2 个，当前与参考 |
| 训练稳定性 | 对超参数敏感 | 稳健，类似 SFT |

डीपीओ प्रशिक्षण दो मॉडल में भंडारण की आवश्यकता हैः वर्तमान मॉडल और 结参考――RLHF 需要三或四个:策略、参考、奖励模型,以及可选的价值函数基线 (मूल्य फ़ंक्शन बेसलाइन) ∼70B 模型 के प्रत्येक FP16副本 140GB का है, इनाम मॉडल को हटाकर बड़ी मात्रा में भंडारण बचाया जा सकता है――

### डीपीओ 何時优于 RLHF

**小数据集。**5,000-20,000  समय के प्रति प्राथमिकताएँ, डीपीओ  हमेशा RLHF  से अधिक  अनुवर्ती  RLHF  पुरस्कार मॉडल को व्यापक होने के लिए पर्याप्त डेटा की आवश्यकता होती है; डेटा सीमित समय में अनुकूलित होता है, अविश्वसनीय संकेत उत्पन्न होता है

**算力有限。**डीपीओ  गणना मात्रा लगभग पूर्ण आरएलएचएफ के 1/3 के लिए है, क्योंकि एक चक्र तीनों को बदल देता है।

**快速迭代。**想试试10个偏好数据集,看哪个效果最好?DPO प्रत्येक प्रयोग के कुछ घंटे तक,RLHF 则需要每一个数据集重训奖励模型――

### RLHF 何時优于 DPO ((जब RLHF DPO से हराता है)

**大规模训练。**जीपीटी-4 या क्लाउड के पैमाने पर, स्वतंत्र पुरस्कार मॉडल अधिक विस्तृत प्राथमिकता संकेतों को पकड़ सकता है, जो कि एक जटिल गुणवत्ता मानकों के अनुकूल, एक सीखने के लिए बाहर आए हानि फ़ंक्शन के रूप में है।

**复杂奖励信号。**जब  बेहतर उपयोगीता  हानिरहित ईमानदारी  बहु आयामों से संबंधित होते हैं, तो पुरस्कार मॉडल कई उद्देश्यों का वजन सीख सकता है── डीपीओ  एक अच्छा  एक बुरा संकेत, लेकिन एक कारण नहीं बनाता है।

**迭代对齐。**आरएलएचएफ वर्तमान रणनीति के साथ नए उत्तर उत्पन्न कर सकता है, मानव मूल्यांकन, पुनः ऑनलाइन चक्रवर्ती प्रशिक्षण पुरस्कार मॉडल प्रदान कर सकता है।

### डीपीओ के अलावाः KTO、ORPO、SimPO

डीपीओ ने एक श्रृंखला को सरल बनाने के लिए तैयार किया।

**卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO，2024）：**यहां तक कि डेटा पर भी कोई आवश्यकता नहीं है। प्रत्येक उत्तर केवल एक दूसरे से तुलना करने के लिए उपयुक्त है। यह एक बड़ा सरलीकरण संग्रह हैः दो प्रश्नों को प्रदर्शित करना बंद करो जो बेहतर हैं, बल्कि एक प्रश्न को प्रदर्शित करें।

**优势比偏好优化（Odds Ratio Preference Optimization，ORPO，2024）：**एक ही प्रशिक्षण चरण में एसएफटी और एक साथ संयोजन में SFT और एक साथ DPO को फिर से नहीं, बल्कि एसएफटी  घाटे को संशोधित करने के लिए, प्राथमिकता संकेतों को शामिल करें।

**简单偏好优化（Simple Preference Optimization，SimPO，2024）：**完全除了参考模型──不计算对比对比概率比,而使用根据长度归化答案对比平均概率作隐式奖励──这样节省参考模型内存并简化训练,长度归化防止偏爱短答──

| 方法 | 年份 | 驻留模型数 | 需要成对数据？ | 需要参考模型？ | 训练循环 |
|--------|------|-----------------|-------------|-----------------|----------------|
| RLHF | 2022 | 3-4 | 是，用于奖励模型 | 是 | 3 |
| DPO | 2023 | 2 | 是 | 是 | 2 |
| KTO | 2024 | 2 | 否，非成对数据 | 是 | 2 |
| ORPO | 2024 | 1 | 是 | 否 | 1 |
| SimPO | 2024 | 1 | 是 | 否 | 1 |

趋势明确: प्रत्येक प्रकार के तरीकों से एक परत की जटिलता को फिर से हटाना  आरएलएचएफ  पुरस्कार मॉडल और पीपीओ, डीपीओ  दो को हटाना  केटीओ  डेटा में शामिल होना  ओआरपीओ  स्वतंत्र एसएफटी 阶段, सिम्पो  संदर्भ मॉडल  बुनियादी मॉडल से तैयार मॉडल की आवश्यकता के लिए गणना और जटिलता लागत, यानी तैयार कर  संरेखण कर  लगातार कम होना 

### वास्तविक डीपीओ 部署(वास्तविक डीपीओ तैनाती)

**Zephyr-7B，HuggingFace，2023 年 10 月：**基于Mistral 7B, UltraChat के 200K नमूने पर SFT, फिर UltraFeedback के 60K 偏好对DPO──MT-Bench प्राप्त 6.47, उस समय 7B 模型最高──Llama 2 Chat 70B 为 6.86, जिसका अर्थ है केवल DPO, Zephyr पर 10 गुना मॉडल के परिणाम अनुपात से 6% तक भिन्न नहीं है──

**Llama 3，Meta，2024 年 4 月：**आरएलएचएफ पश्चात डीपीओ का उपयोग करना 

**Neural Magic / nm-chat，2024：**कई ओपन सोर्स मॉडल पर डीपीओ का उपयोग करते हुए, सीजी की तुलना में एसएफटी की आधारशिला में लगातार 5-15% की सुधार हुई है।

```figure
dpo-loss
```

## 动手实现(यह निर्माण)

### 步骤 1:偏好数据集(चरण 1: प्राथमिकता डेटासेट)

格式与 RLHF 相同,为 (उत्कृष्ट, वरीयता, अस्वीकार) 三元组──DPO 直接使用,无中间奖励模型──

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

### 步骤 2:序列对数概率(चरण 2: अनुक्रम लॉग-संभाव्यता)

DPO 损失 需要给定提示词下答案的总对数概率── इसलिए पूर्ण提示词加答序列 पर चल रहे मॉडल में,并对各答案词元的对数概率求和──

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

इस फ़ंक्शन पर डीपीओ  की मुख्य गणना होती है। प्रत्येक प्राथमिकता को चार बार संचालित किया जाता हैः वर्तमान मॉडल को संसाधित करना प्राथमिकताएँ, अस्वीकार करना, संदर्भ मॉडल को संसाधित करना प्राथमिकताएँ, अस्वीकार करना।

### 步骤 3: डीपीओ 损失(चरण 3: डीपीओ हानि)

उपयोग कोड अभिव्यक्ति文核心: एक फ़ंक्शन, एक हानि, कोई पुरस्कार मॉडल नहीं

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

`preferred_ratio``rejected_ratio`                                                                                                                                                                                                                                                              

`implicit_preferred_reward``implicit_rejected_reward`यह डीपीओ द्वारा गुप्त रूप से वितरित पुरस्कारों को प्राप्त करने के लिए उपलब्ध है।

### 步骤 4: डीपीओ  प्रशिक्षण चक्र

标准监督 प्रशिक्षण चक्र, कोई पीपीओ नहीं, कोई पुरस्कार मॉडल नहीं, केवल पूर्ववर्ती प्रसार और梯度更新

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

RLHF के मुकाबले, चक्र सरल सरल बहुत अधिक है। प्रत्येक विकल्प के लिए गणना चार अंक संभावनाओं के खिलाफ है, दो मॉडल प्रत्येक दो उत्तरों को संसाधित करते हैं, डीपीओ हानि, गणना स्तर, अद्यतन रणनीति में प्रवेश करते हैं।

### 步骤 5: डीपीओ की तुलना आरएलएचएफ से करें

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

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

### 步骤 6:बीटा 敏感性 विश्लेषण(स्टेप 6: बीटा संवेदनशीलता विश्लेषण)

डीपीओ का बीटा RLHF के KL रेटिंग के बराबर है, नियंत्रण से अलग संदर्भ के स्तर पर है।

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

छोटा बीटा, जैसे 0.01, अनुमति मुक्त विचलन, सीखने के लिए तेजी लेकिन वहाँ गिरावट के जोखिम है।

## 实际应用(इसे उपयोग करें)

### 完整 DPO 流水线演示(पूर्ण DPO पाइपलाइन डेमो)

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

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-alignment-method-selector.md`, SFT,RLHF,DPO,KTO,ORPO,SimPO आदि के लिए तैयार तरीके का चयन करने में मदद करें।

## 练习(अनुশীলन)

1.  KTO                                                                                                                                                                                                                                                             `-log(sigmoid(beta * log_ratio))`, खराब जवाब के लिए `-log(1 - sigmoid(beta * log_ratio))`, तथा खराब उत्तर हानि को गुणा करके सामान्यतः 1.5 गुना हानि घृणा अनुपात में किया जाता है। उसी डेटा प्रशिक्षण के साथ,  अच्छे

2. 实现长度归结 DPO──将原始总对数概率除以回答词元数:`normalized_logprob = total_logprob / num_tokens`, पूर्वाग्रह कुल-प्रति-संख्या संभावना अधिक उच्च के लिए कम उत्तरों को रोकने हेतु।

3. 构建 ORPO 风格组合损失──在 DPO 损失上加入偏好回答的标准下一词元损失:`L = L_sft(preferred) + alpha * L_dpo` प्रयास अल्फा 为 0.1、0.5、1.0── मॉडल एसएफटी 项 अनुशरण निर्देश, DPO 项偏好更好回答,无需独立 SFT 阶段──

4. 代DPO──先训练3轮,再用训练后模型生成新答,与原始偏好回答组成新偏好对,再运行DPO──执行两轮这种自博(自玩),比较第一、第二轮偏好准确率,判断代细化是否有帮助──

5. तुलना करें विभिन्न संदर्भ मॉडल── न SFT 检查点,改试:(a) SFT 前基础模型,(b) DPO 第 1 轮检查点,(c) 策略模型的指数移动平均(एक्सपोनेंशियल चलती औसत)── रिपोर्ट哪种偏好准确率最高、训练曲线最稳定──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Rafailov 等，2023：《直接偏好优化：你的语言模型其实就是奖励模型》](https://arxiv.org/abs/2305.18290)-- RLHF से निगरानी सीखने के लिए DPO 论文 को सरल बनाना
- [Tunstall 等，2023：《Zephyr：语言模型对齐的直接蒸馏》](https://arxiv.org/abs/2310.16944)-- Zephyr-7B में अल्ट्राफीडबैक ऊपर DPO, में基准 ऊपर美 RLHF
- [Ethayarajh 等，2024：《KTO：将模型对齐视为前景理论优化》](https://arxiv.org/abs/2402.01306)--                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- [Hong 等，2024：《ORPO：无需参考模型的一体化偏好优化》](https://arxiv.org/abs/2403.07691)-- एक चरण में एसएफटी के साथ समन्वय
- [Meng 等，2024：《SimPO：使用无参考奖励的简单偏好优化》](https://arxiv.org/abs/2405.14734)-- 完全除参考模型
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- RLHF और DPO के लिए एक संयोजन लाइन को मेटा 结合
