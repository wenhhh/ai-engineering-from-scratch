# 直接偏好优化(DPO: بهینه سازی اولویت های مستقیم)

> 基于人类反的强化学习 (Refurcement Learning from Human Feedback,RLHF) موثر است، اما باید آموزش SFT、 پاداش و استراتژی سه مدل، پردازش PPO عدم ثبات، همچنین باید تنظیم KL 惩罚。 مستقیم ترجیح بهینه سازی (Direct Preference Optimization,DPO) سوال: آیا می توان این ها را رد کرد؟ آن را مستقیما در ترجیحات بر روی بهینه سازی زبان مدل، نه پاداش مدل، نه PPO، یک چرخه تمرین، به همان نتیجه دست آورد。

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 07 课（RLHF）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 实现 آموزش DPO مستقیماً در اولویت نسبت به مدل زبان بهینه سازی، بدون نیاز به مدل پاداش مستقل
- 推导 DPO 损失函数, توضیح چگونگی استفاده از استراتژی برای نشان دادن پاداش
- مقایسه DPO با RLHF ثبات تمرینات, هزینه محاسبه و تعداد مدل های مورد نیاز
- 调整beta 参数, کنترل راهبرد آموزش از درجه مدل مرجع

## 问题(مشکل)

第 07 课构建 RLHF 流水线:三个阶段、三个模型,分别是监督微调,SFT) مدل,奖励模型和使用近端策略优化,PROXIMAL POLICY OPTIMIZATION,PPO) مدل,优化策略.

در واقع، آموزش PPO به نام نام نامبرده است. تغییرات کوچک و زیاد می تواند منجر به انتشار شود. مدل پاداش تنها نماینده نامکمل ترجیحات انسان است.

این پیچیدگی باعث می شود که اکثر مدل های منبع باز در سال های بعد از انتشار InstructGPT هنوز برای استفاده از RLHF خوب دشوار باشد.

در ماه مه سال 2023، رافائل رافایلوف، آرچیت شرما و دیگر از استانفورد منتشر شد  مستقیم ترجیحات بهینه سازی: your language model is indeed a reward model🏼

DPO قرار دادن RLHF ساده به یک واحد نظارت یادگیری مرحله: یک مدل یک ضرر یک چرخه، بدون نیاز به强化学习――Zephyr-7B یکی از اولین مدل های استفاده گسترده از DPO است، در چندین基准 بر روی دنبال یا بیش از کامل RLHF مدل――Meta قرار دادن DPO با استفاده از Llama 3 برای جریان آب، انسان نیز در مطالعات در برابر با اشاره به DPO 类方法――

## مفهوم

### 关键洞见(The Key Insight)

RLHF 优化以下 اهداف:

```math
\text{maximize:} \quad \mathbb{E}[R(x, y)] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

در میان آنها$R$نماد پاداش$\pi$این یه راهبرده$\pi_{\text{ref}}$در مورد مدل$\beta$اینم تعداد کلوپین

مقاله DPO اثبات این هدف دارای بسته بندی بهترین راه حل است$R$، بهترین استراتژی برای:

```math
\pi^*(y \mid x) = \pi_{\text{ref}}(y \mid x) \cdot \exp(R(x, y) / \beta) / Z(x)
```

در میان آنها$Z(x)$.در حالى كه ميتوان به اين

```math
R(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

پیشرفت در اینجاست: پاداش به طور کامل با استراتژی و مدل مرجع نشان دادن احتمال، بدون نیاز به آموزش های دیگر مدل پاداش، پاداش* شامل* در نسبت احتمال

代入 برادلی-تیری  ترجیح مدل:

```math
\begin{aligned}
P(y_w > y_l \mid x) &= \mathop{\mathrm{sigmoid}}(R(x, y_w) - R(x, y_l)) \\
&= \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
\end{aligned}
```

چون دو تا جواب هم با همديگه حرف ميگن$x$به شرط$Z(x)$项抵消── باقی مانده از تابع تنها به استراتژی و مدل مرجع بر احتمالات تعداد پاسخ های ترجیح و رد بستگی دارد٬٬

### DPO 损失 ((خسرت DPO)

```math
L_{\text{DPO}} = -\log \mathop{\mathrm{sigmoid}}\left(\beta \left(\log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right)
```

توضیح:

- **$y_w$**= پاسخ مثبت
- **$y_l$**= رد شده
- **$x$**= 提示词
- **$\pi$**= در حال آموزش
- **$\pi_{\text{ref}}$**= 参考模型,结的 SFT 检查点
- **$\beta$**=  کنترل درجه حرارت درجه ای، معمولاً 0.1 تا 0.5

`log pi(y|x) / pi_ref(y|x)`برای مثال، در حال حاضر مدل برای پاسخ دادن$y$احتمال تقسیم بیشتر از مدل مرجع است؛ برای منفی زمان کمتر است.

DPO  خسارت در حال افزایش احتمال پاسخ های ترجیح داده شده نسبت به تعداد پاسخ داده شده، کاهش ارزش پاسخ های رد شده.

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

### چرا DPO 更简单(چرا DPO ساده تر است)

| 方面 | RLHF（PPO） | DPO |
|--------|-----------|-----|
| 需训练模型数 | 3，SFT + 奖励 + 策略 | 1，仅策略 |
| 训练循环 | 3，SFT、奖励模型训练、PPO | 2，SFT、DPO |
| 超参数 | lr、KL 系数、裁剪比率、奖励模型 lr、三套轮数 | lr、beta、轮数 |
| 奖励模型 | 必需，独立训练 | 隐含在模型概率中 |
| 强化学习算法 | PPO，复杂且不稳定 | 监督学习，稳定 |
| GPU 内存 | PPO 期间驻留 3-4 个模型 | 2 个，当前与参考 |
| 训练稳定性 | 对超参数敏感 | 稳健，类似 SFT |

آموزش DPO باید در حافظه قرار دهد دو مدل: مدل فعلی و 结参考。RLHF 需要三或四个:策略、参考、奖励模型,以及可选的值函数基线 (Base line) ・70B 模型的每份FP16副本占140GB, حذف مدل奖励能节省大量内存。

### دپوه 何時优于 RLHF ((وقتی DPO RLHF را شکست می دهد)

**小数据集。**5,000-20,000  ترجیحات در مقابل زمان،DPO  همیشه دنبال یا بیش از RLHF.

**算力有限。**DPO  محاسبه حجم حدود یک سوم RLHF کامل است، زیرا یک چرخه جایگزین سه است. هیچ تیم از GPU های بزرگ می تواند آن را انتخاب کند.

**快速迭代。**想试10 偏好数据集,看哪个效果最好?DPO هر آزمایش چند ساعت است,RLHF 则需要为每数据集重训奖励模型.

### RLHF 何時优于 DPO ((وقتی RLHF DPO را شکست می دهد)

**大规模训练。**در مقیاس GPT-4 یا Claude، مدل پاداش مستقل می تواند سیگنال های ترجیحی دقیق تری را به عنوان تابع خستگی آموخته، به معیار های کیفیت پیچیده ای تطبیق کند.

**复杂奖励信号。**وقتی بهتر است در مورد مفید بودن، بی ضرر بودن، صداقت چند ابعاد، مدل پاداش می تواند چندین هدف را اندازه گیری کند.

**迭代对齐。**RLHF می تواند با استفاده از استراتژی های فعلی پاسخ جدید، ارائه به مردم، بازیافت در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر است.

### DPO  خارج: KTO、ORPO、SimPO

DPO یک سری روش های ساده سازی را ایجاد کرد.

**卡尼曼—特沃斯基优化（Kahneman-Tversky Optimization，KTO，2024）：**حتی نیازی به انجام داده ها نیست. هر پاسخ تنها نشان دهنده ی خوب بودن یا بد بودن است. این مجموعه را به طور قابل توجهی ساده می کند: نه اینکه دو سوال را نشان دهد که کدام یک بهتر است، بلکه یک سوال را نشان دهد که آیا این خوب است.

**优势比偏好优化（Odds Ratio Preference Optimization，ORPO，2024）：**در یک مرحله آموزشی در ترکیب SFT و对齐. ابتدا SFT و DPO را تغییر ندهید، بلکه SFT را تغییر دهید.

**简单偏好优化（Simple Preference Optimization，SimPO，2024）：**完全 حذف مدل مرجعیه¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

| 方法 | 年份 | 驻留模型数 | 需要成对数据？ | 需要参考模型？ | 训练循环 |
|--------|------|-----------------|-------------|-----------------|----------------|
| RLHF | 2022 | 3-4 | 是，用于奖励模型 | 是 | 3 |
| DPO | 2023 | 2 | 是 | 是 | 2 |
| KTO | 2024 | 2 | 否，非成对数据 | 是 | 2 |
| ORPO | 2024 | 1 | 是 | 否 | 1 |
| SimPO | 2024 | 1 | 是 | 否 | 1 |

趋势 واضح: هر گونه روش دوباره حذف یک لایه پیچیدگی. RLHF  نیاز به مدل پاداش و PPO,DPO حذف دو; KTO حذف در داده,ORPO حذف در مرحله SFT مستقل,SimPO حذف در مورد مدل مرجع.

### واقعاً "دپ" (دپ)

**Zephyr-7B，HuggingFace，2023 年 10 月：**基于 Mistral 7B, در نمونه 200K از UltraChat SFT, دوباره در UltraFeedback 60K  ترجیح نسبت به DPO。MT-Bench بدست می آید 6.47, برای آن زمان 7B 模型最高。Llama 2 Chat 70B 为 6.86, به معنای تنها با DPO,Zephyr 就与大 10倍模型的成绩相差不到6%。

**Llama 3，Meta，2024 年 4 月：**اولین RLHF  پس از استفاده از DPO 

**Neural Magic / nm-chat，2024：**در چندین مدل منبع باز استفاده از DPO، به نسبت ZKG، به طور مداوم 5-15% بهبود یافته است.

```figure
dpo-loss
```

## 动手实现(بنیادش کنید)

### 步骤 1:偏好数据集(پای گام 1: مجموعه داده های ترجیح)

格式与 RLHF 相同,为 (سرعان، ترجیح داده، رد) 三元组──DPO 直接使用,无中间奖励模型──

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

### 步骤 2:序列对数概率( مرحله 2: احتمال ثبت تسلسل)

DPO 损失 نیاز به ارائه یک نمونه از احتمال مجموعی برای پاسخ به کلمات زیر دارد. بنابراین باید در یک نمونه کامل از کلمات اضافه شده به یک مجموعه پاسخ، و احتمال مجموعی برای هر کلمه زیر پاسخ به کلمات زیر باشد.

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

این تابع بر عهده DPO  اصلی محاسبه می باشد. هر ترجیح برای اجرا چهار بار: حال حاضر مدل پردازش ترجیحات、 رد پاسخ، مرجع مدل پردازش ترجیحات、 رد پاسخ. هر مثال 4 بار پیش رو به گسترش، جایگزین تولید RLHF ٬ پاداش打分、 ارزش تخمین ٬ PPO 更新, ساده تر٬ سریع تر٬ پایدارتر٬

### 步骤 3:DPO 损失(پای 3: از دست دادن DPO)

استفاده از کد اظهار نظر در محور: یک تابع، یک ضرر، هیچ مدل پاداش ندارد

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

`preferred_ratio``rejected_ratio`در مقایسه با مرجع، مدل فعلی افزایش ترجیح پاسخ احتمال ̊ کاهش رد پاسخ احتمال ̊ در زمان منطق ارزش ̊ منطقی ̊ برای صحیح، از دست دادن کمتر ̊ آموزش سیگنال مناسب به این جهت ̊

`implicit_preferred_reward``implicit_rejected_reward`در این زمینه، این روش برای افزایش میزان سود و سود در بخش های مختلف از خدمات و خدمات ارائه شده است.

### 步骤 4: چرخه آموزش DPO

标准监督训练循环,没有PPO,没有奖励模型,只有前向传播和梯度更新──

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

در مقایسه با RLHF، چرخه ساده تر است. هر ترجیح برای محاسبه چهار احتمال با تعداد، دو مدل هر پاسخ را پردازش می کند.

### مرحله 5: مقایسه DPO با RLHF

测量隐式奖励间隔和对数概率变化,与第07 课 RLHF 模型比较──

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

### 步骤 6: تجزیه و تحلیل حساسیت بتا

بیتا DPO برابر با KL RLHF است، کنترل درجه توجه است.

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

به عنوان مثال، 0.01، اجازه آزادی انحراف، یادگیری سریع اما دارای خطر کاهش دارد.

## 实际应用(استفاده کنید)

### 完整 DPO 流水线演示(مکمل DPO لوله نمایش)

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

## 交付成果(باده اش)

本课产 出 `outputs/prompt-alignment-method-selector.md`, کمک به انتخاب SFT、RLHF、DPO、KTO、ORPO、SimPO و غیره در نظر گرفتن روش های آماده سازی

## تمرینات

1.                                                                                                                                                                                                                                                               `-log(sigmoid(beta * log_ratio))`، بد پاسخ به`-log(1 - sigmoid(beta * log_ratio))`، و به پاسخ بد از دست دادن تلفات به طور معمول به 1.5 برابر از از دست دادن از دست دادن فکسفایز منفی است. با استفاده از همان آموزش داده، ترجیح می شود به طور مستقل به عنوان 好, رد به عنوان 坏, نسبت به DPO دقیق نرخ.

2. 实现长度归结 DPO──将原始总对数概率除以回答词元数:`normalized_logprob = total_logprob / num_tokens`, جلوگیری از انتخاب مجموعی نسبت به احتمال بالا تعداد پاسخ کوتاه.

3. 构建 ORPO 风格组合损失──加入在 DPO 损失上偏好回答的标准下一词元损失:`L = L_sft(preferred) + alpha * L_dpo` سعی کنید الفا 为 0.1、0.5、1.0♦ مدل باید از طریق SFT 项 پیروی کنید، از طریق DPO 项偏好更好回答,无需独立 SFT 阶段。

4. 实现代 DPO──先训练3轮,再用训练后模型生成新答,与原始偏好回答组成新偏好对,再运行 DPO──执行两轮这种自博(خودکشی),比较第一、第二轮偏好准确率,判断代细化是否有帮助──

5. مقایسه با الگوهای مختلف نمونه­های مرجع­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Rafailov 等，2023：《直接偏好优化：你的语言模型其实就是奖励模型》](https://arxiv.org/abs/2305.18290)-- به عنوان یک مقاله DPO از RLHF  ساده سازی به نظارت یادگیری
- [Tunstall 等，2023：《Zephyr：语言模型对齐的直接蒸馏》](https://arxiv.org/abs/2310.16944)-- زفير-7 بي در فوق العاده بازتاب بالا DPO، در基准 بالا美 RLHF
- [Ethayarajh 等，2024：《KTO：将模型对齐视为前景理论优化》](https://arxiv.org/abs/2402.01306)--                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- [Hong 等，2024：《ORPO：无需参考模型的一体化偏好优化》](https://arxiv.org/abs/2403.07691)-- یک مرحله در ارتباط با SFT با对齐
- [Meng 等，2024：《SimPO：使用无参考奖励的简单偏好优化》](https://arxiv.org/abs/2405.14734)-- 完全除参考模型
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta 结合 RLHF با DPO
