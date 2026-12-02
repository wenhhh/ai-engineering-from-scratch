# 直接偏好优化(DPO: Doğrudan Tercihleri Optimizasyon)

> 基于人类反的强化学习 (RHF) 有效,但要训练 SFT、奖励和策略三模型,处理 PPO不稳定性,还要调整 KL 惩罚──直接偏好优化 (Berdek Tercihi Optimizasyon,DPO) 问:能否跳过这些?

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 07 课（RLHF）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 实现直接在偏好对上优化语言模型的DPO 训练,无需独立奖励模型
- 推导 DPO 损失函数, nasıl bir strateji ile karşı karşılık olasılığı gizli olarak gösterilen ödül modeli açıklamak
- DPO ile RLHF arasındaki eğitim sabitliği, hesaplama maliyeti ve gerekli model sayısı karşılaştır
- 调整 beta 参数, kontrol eğitim stratejisi referans modelinin derecesinden uzaklaştır

## 问题(Problem)

第 07 课 RLHF 流水线:三个阶段、三个模型分别是监督微调,SFT) modeli、奖励模型和近端策略优化(Prosimal Policy Optimization,PPO) 优化策略模型──仅奖励模型需要数千个个人类偏好对和独立训练循环──PPO ayrıca KL、系数、学习率剪率、轮数、

实际上,PPO 训练以不稳定名义――超参数小变就可能导致发散――奖励模型只是人类偏好的不完美代理,策略将利用其弱点――KL 惩罚有帮助,但本身也需要调调参:

Bu karmaşıklık, InstructGPT'de yayınlandıktan sonra çok uzun yıllar sonra iyi RLHF kullanılması zorlaşmıştır.

2023 Mayıs, Stanford'da Rafael Rafailov, Archit Sharma, et published  direct preference optimization: your language model is indeed a reward model──关键洞见是,不需要独立奖励模型:最优奖励函数在数学上由语言模型自己的词元概率决定──因此可以完全跳过奖励模型,直接在偏好对优语言模型──

DPO RLHF'yi basitleştirmek: bir model ‧ bir kayıp ‧ bir döngü, hiç güçlü bir kimyasal eğitimi gerekmez. Zephyr-7B, çok sayıda temel üzerinde tamamlanmış RLHF modelini takip eden veya aşan ilk büyük çapta kullanılan DPO modellerinden biridir.

## 概念(Konsep)

### 关键洞见(Key Insight)

RLHF 优化 Aşağıdaki hedef:

```math
\text{maximize:} \quad \mathbb{E}[R(x, y)] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

İçlerinden $R$Yüce ödül modeli,$\pi$- Evet, bir strateji.$\pi_{\text{ref}}$- Evet.$\beta$Bu bir KL numarası.

DPO 论文证明该目标有闭式最优解 (KY) $R$, en iyi strateji:

```math
\pi^*(y \mid x) = \pi_{\text{ref}}(y \mid x) \cdot \exp(R(x, y) / \beta) / Z(x)
```

İçlerinden $Z(x)$Bu da bir düzenlenme sayısıdır.

```math
R(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

突破就在这里: ödüller tamamen strateji ve referans modeliyle olasılık ifade, başka bir eğitim gerekmez ödül modeli, ödül* içerikli* olasılık oranı arasında

Bradley-Terry'nin tercih ettiği model:

```math
\begin{aligned}
P(y_w > y_l \mid x) &= \mathop{\mathrm{sigmoid}}(R(x, y_w) - R(x, y_l)) \\
&= \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
\end{aligned}
```

Çünkü iki cevap aynı kelimeyle cevaplanıyor.$x$Şartlı olarak,$Z(x)$项抵消── Geri kalan işlev sadece tercih ve reddedilen cevapların karşı sayı olasılığına ilişkin strateji ve referans modeline bağlıdır──

### DPO 损失(DPO Kaybesi)

```math
L_{\text{DPO}} = -\log \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
```

逐项解释:

- **$y_w$**= 被偏好的获胜回答
- **$y_l$**= reddedilen başarısız cevap
- **$x$**= 提示词
- **$\pi$**= Hazırlıklı eğitim
- **$\pi_{\text{ref}}$**= 参考模型,结的 SFT 检查点
- **$\beta$**=  kontrolden uzaklaştırılmış sıcaklık parametri, genellikle 0,1 ila 0,5

`log pi(y|x) / pi_ref(y|x)`Bu nedenle, şu anda cevaplara karşı model.$y$Bölüm oranı referans modelinden daha yüksek; negatif zaman daha düşüktür.

DPO  kaybı teşvik model tercih edilen cevapların sayısal oran oranı oranını artırır, reddedilen cevapların oran değerini azaltır.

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

### Neden DPO daha basit ((DPO neden daha basit)

| 方面 | RLHF（PPO） | DPO |
|--------|-----------|-----|
| 需训练模型数 | 3，SFT + 奖励 + 策略 | 1，仅策略 |
| 训练循环 | 3，SFT、奖励模型训练、PPO | 2，SFT、DPO |
| 超参数 | lr、KL 系数、裁剪比率、奖励模型 lr、三套轮数 | lr、beta、轮数 |
| 奖励模型 | 必需，独立训练 | 隐含在模型概率中 |
| 强化学习算法 | PPO，复杂且不稳定 | 监督学习，稳定 |
| GPU 内存 | PPO 期间驻留 3-4 个模型 | 2 个，当前与参考 |
| 训练稳定性 | 对超参数敏感 | 稳健，类似 SFT |

DPO 訓練需要在内存放两个模型:当前模型与结参考――RLHF 需要三或四个:策略、参考、奖励模型,以及可选的价值函数基线 (Base Line) ―70B 模型的每份FP16副本占140GB, 取消奖励模型能节省大量内存──

### DPO 何時优于 RLHF (DPO RLHF'yi yendiğinde)

**小数据集。**5.000-20.000                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

**算力有限。**DPO  hesaplama miktarı, tam RLHF'nin üçte biri için yaklaşık olarak geçerlidir, çünkü bir döngü üçü değiştirir. Büyük GPU 集ımlarının bir takımının seçimi yoktur.

**快速迭代。**想试试10个偏好数据集,看看哪个效果最好?DPO Her deney birkaç saatlik olabilir,RLHF 则需要每个数据集重训奖励模型――

### RLHF 何時优于 DPO (RLHF DPO'yu yendiğinde)

**大规模训练。**GPT-4 veya Claude'da, bağımsız ödüllendirme modeli daha ayrıntılı tercih sinyallerini, öğrenilen kayıp işlevi olarak, karmaşık kalite standartlarına göre göre algılayabilir.

**复杂奖励信号。**Daha iyi ise, yararlılık, zararlılık, dürüstlük, birçok boyutla ilgili olduğunda, ödül modeli çok sayıda hedef ölçümünü öğrenir.

**迭代对齐。**RLHF, mevcut stratejilerle yeni cevaplar üretmek, insan değerlendirmeleri vermek, yeniden çevrimiçi döngü ağırlık ödüllendirme modeli kullanılabilir.

### DPO  dışı: KTO、ORPO、SimPO(DPO dışı: KTO, ORPO, SimPO)

DPO, bir dizi basitleştirilmiş hazırlık yöntemini ortaya çıkardı.

**卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO，2024）：**Hatta hiçbir veriye ihtiyaç yok. Her cevap sadece bir diğerine karşılaştırmak için kullanılmaz. Bu çok daha basitleştirilmiş bir toplama: iki soruyu göstermek yerine, bir soruyu göstermek için kullanılır.

**优势比偏好优化（Odds Ratio Preference Optimization，ORPO，2024）：**SFT'yi ve DPO'yu birleştirmek için tek bir eğitim adımında, SFT'yi ve DPO'yu değiştirmek yerine, SFT'yi değiştirmek, tercih sinyalini eklemek için iki farklılık vardır.

**简单偏好优化（Simple Preference Optimization，SimPO，2024）：**完全排除参考模型──不计算对参考数概率比,而用对参考数概率的隐式奖励──这样节省参考模型内存并简化训练,长度归化防止偏爱短答──

| 方法 | 年份 | 驻留模型数 | 需要成对数据？ | 需要参考模型？ | 训练循环 |
|--------|------|-----------------|-------------|-----------------|----------------|
| RLHF | 2022 | 3-4 | 是，用于奖励模型 | 是 | 3 |
| DPO | 2023 | 2 | 是 | 是 | 2 |
| KTO | 2024 | 2 | 否，非成对数据 | 是 | 2 |
| ORPO | 2024 | 1 | 是 | 否 | 1 |
| SimPO | 2024 | 1 | 是 | 否 | 1 |

趋势明确: Her türlü yöntem yeniden bir katman karmaşıklığı ortadan kaldırmak için RLHF 需要奖励模型和PPO,DPO 掉掉两者;KTO 掉成数据,ORPO 掉成独立SFT 阶段,SimPO 掉引用模型──基本模型向齐模型所需的计算和复杂性成本,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即齐税,即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即即

### Gerçek DPO deployments

**Zephyr-7B，HuggingFace，2023 年 10 月：**Mistral 7B'ye dayanan UltraChat'ın 200K örneğinde SFT, UltraFeedback'ın 60K's'ta DPO'ya karşı tercih 6.47 elde etti.

**Llama 3，Meta，2024 年 4 月：**İlk RLHF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

**Neural Magic / nm-chat，2024：**Birçok açık kaynak modeli üzerinde DPO kullanılarak, ZKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK

```figure
dpo-loss
```

## 动手实现(Build It)

### 步骤 1:偏好数据集(Adım 1: Tercihleri Veritabı)

格式与 RLHF 相同,为 (hızlı, tercih edilen, reddedilen) 三元组──DPO 直接使用,无中间奖励模型──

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

### 步骤 2:序列对数概率(Adım 2: Dönem Log-Probans)

DPO 损失需要给定提示词下回答的总对数概率──因此,完整提示词加答序列上运行模型,并对各回答词元的对数概率求和──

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

Bu işlevi DPO'nun ana hesaplamasıyla gerçekleştirir. Her bir tercih, çalışmaya dört kez: mevcut model, tercihleri işlemeyi tercih eder, yanıtları reddeder, referans model, tercihleri işlemeyi tercih eder, yanıtları reddeder.

### 步骤 3: DPO 损失(Dep 3: DPO Kaybesi)

Kodu ifade et: bir işlevi, bir kaybı, ödül modeli yok.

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

`preferred_ratio`- Evet.`rejected_ratio`Bu nedenle, bu yönde daha düşük bir kayıp var. Bu yönde doğru bir şekilde ilerlemek için, daha düşük bir kayıp var.

`implicit_preferred_reward`- Evet.`implicit_rejected_reward`DPO'nun gizli olarak dağıtılmış ödülleri:

### 步骤 4: DPO 训练循环(Adım 4: DPO Eğitim Çubuğu)

標準監督訓練循環, hiçbir PPO, hiçbir ödül modeli, yalnızca ön yönlü yayım ve 梯度更新──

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

RLHF ile karşılaştırıldığında, döngü basit bir şekilde daha fazladır. Her bir tercih hesaplama için dört sayı olasılığı, iki model iki cevap, DPO  kaybı, hesaplama seviyesine, yeni strateji için, iki cevap, yenilik stratejisi için, bir ödül modeli düşüncesi, avantaj tahmin veya kesim için gerek yoktur.

### 步骤 5: DPO ile RLHF karşılaştırın

测量隐式奖励间隔和对数概率变化,第07 课 RLHF 模型比较──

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

### 步骤 6: Beta 敏感性分析(Adım 6: Beta Duyarlılık Analizi)

DPO'nun beta  RLHF'nin KL oranına eşittir, kontrol etkisi ölçüsünden uzaklaştırılmıştır.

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

Küçük beta, 0.01 gibi, serbestçe hareket etmesine izin verir, hızlı öğrenir ama geri dönüş riski vardır. Büyük beta, 1.0 gibi, referans yakınında kalır, sabit ama yavaş öğrenir. Çoğu uygulama uygun aralığı 0.1 ila 0.3 arasıdır.

## 实际应用(Use It)

### 完整 DPO 流水线演示(Tüm DPO boru hattı demo)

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

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-alignment-method-selector.md`, SFT,RLHF,DPO,KTO,ORPO,SimPO ve diğerleri için hazırlık önerileri kullanılabilir verilere göre, hesaplama bütçesi ve hazırlık hedeflerine göre, önerilen yöntem ve eğitim planı için önerilen öneriler için.

## 练习(Eğitimler)

1. KTO'yu gerçekleştirmek için, verilere ihtiyaç yok, sadece  iyi veya  kötü için cevap verilir.`-log(sigmoid(beta * log_ratio))`, kötü cevap için `-log(1 - sigmoid(beta * log_ratio))`, ve kötü yanıt kaybı genellikle 1.5 katı zarar nefret oranı olarak çarpılır. Aynı veri eğitimi ile, tercih bağımsız olarak                                                                                                                                                                                                                                                 

2. 实现长度归归化 DPO──将原始总对数概率除以回答词元数:`normalized_logprob = total_logprob / num_tokens`, öne süren genel karşılaşma oranı daha yüksek kısa cevaplar için önlenir.

3. 构建ORPO 风格组合损失──在DPO 损失上加入偏好回答的标准下一词元损失:`L = L_sft(preferred) + alpha * L_dpo` 0.1 ̊ 0.5 ̊ 1.0  Model SFT 项 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条例 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条   条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条

4. 实现代 DPO──先训练3轮,再用训练后模型生成新答,与原始偏好回答组成新偏好对,再运行 DPO──执行两轮这种自博(Self-play),比较第一、第二轮偏好准确率,判断代细化有帮助吗──

5. BİRÇİN ÖNEMLİKLE MADELİNİNİN ÖNEMİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİ

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Rafailov 等，2023：《直接偏好优化：你的语言模型其实就是奖励模型》](https://arxiv.org/abs/2305.18290)-- RLHF'den 監督学习'e 監督学习'e  DPO'nun 論文ini basitleştirmek
- [Tunstall 等，2023：《Zephyr：语言模型对齐的直接蒸馏》](https://arxiv.org/abs/2310.16944)- Zephyr-7B, UltraFeedback'te DPO'da,
- [Ethayarajh 等，2024：《KTO：将模型对齐视为前景理论优化》](https://arxiv.org/abs/2402.01306)--  elimination of demand against preference                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- [Hong 等，2024：《ORPO：无需参考模型的一体化偏好优化》](https://arxiv.org/abs/2403.07691)-- 一步结合 SFT 与对齐
- [Meng 等，2024：《SimPO：使用无参考奖励的简单偏好优化》](https://arxiv.org/abs/2405.14734)-- 完全除参考模型
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta 结合 RLHF ve DPO 的对齐流水线
