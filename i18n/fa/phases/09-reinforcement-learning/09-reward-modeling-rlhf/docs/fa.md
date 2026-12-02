# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> مردم نمی توانند برای یک دستیار خوب پاسخ دهند تا یک تابع پاداش را بنویسند، اما می توانند دو پاسخ را مقایسه کنند و بهتر را انتخاب کنند. بر اساس این مدل های مقایسه مناسب پاداش، دوباره اجازه دهید مدل زبان در مورد آن برای انجام تمرینات قوی باشد. کریستیانو در سال 2017 پیشنهاد کرد، GPT را در سال 2022 اعمال کند. این برنامه GPT-3 را به ChatGPT تبدیل کرد. در سال 2026 این مدل بیشتر توسط DPO جایگزین می شود، اما مدل تفکر هنوز در حال اجرا است.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(مشکل)

شما با استفاده از زیر واژه ها هدف پیش بینی را آموزش یک مدل زبان است. آن را می توان از زبان انگلیسی درست نوشت، اما دروغ می گوید.

شما نیاز به یک* نشان پاداش مقدار*, نشان دادن برای دستور X، پاسخ A نسبت به پاسخ B 好── دستی نوشتن چنین عملکرد پاداش غیرممکن است──有助不是 یک عبارت بسته در کلمات── اما انسان می تواند دو محصول و نشان دادن را مقایسه کند و می تواند هزینه کم جمع آوری در مقیاس بزرگ──

基于人类反的强化学习(تعزيز یادگیری از نظربرداری از انسان,RLHF;Christiano等,2017;Ouyang等,2022) ترجیحات را به یک مدل پاداش تبدیل کنید، دوباره از طریق PPO 根据该奖励优化语言模型──三步是:监督微调(监督细调,SFT)→ 奖励模型(Reward Model,RM)→ PPO──这是20232025 سال معرفی ChatGPT齐、Claude、Gemini 及其他方案对大语言模型──

در سال 2026، مرحله های PPO 步骤大多 توسط بهینه سازی مستقیم ترجیح داده می شوند.

## مفهوم

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**از مدل پیش تربیتی پایه، به عنوان مثال، از طریق پاسخ به دستورالعمل ها، مدل های رفتار هدفمند برای نوشتن انسان، تغییراتی انجام می شود.$\pi_{\text{SFT}}$اما فضای حرکتش هنوز محدوده

**阶段 2：奖励模型训练。**

- 收集提示词 $x$            $(y_+, y_-)$, توسط انسان ها نشان داده شده
-  آموزش پاداش مدل $R_\phi(x, y)$، بذارش$y_+$بيشتر از اونها
- 损失:**Bradley-Terry 成对逻辑损失**:

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$در سال 1952 برادلی-ترری) از این رو مدل استاندارد، همچنین مدرن RLHF 的主流选择。

- $R_\phi$معمولا از SFT  مدل ابتدایی، بالای اضافه کردن مقدار خروجی.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- از$\pi_{\text{SFT}}$ابتدایی راهبرد آموزش$\pi_\theta$, حفظ结的*参考模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$
-  پاسخ دادن $y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$هرچه بخواي$\pi_{\text{SFT}}$ این یک قاعده است، نه یک حوزه ی سخت باور$\beta$معمولاً 0.01 تا 0.05 میره
- استفاده از این پاداش در پی او (PPO) استفاده کنید

**为什么需要 KL？**بدون آن، PPO راهکار های طرح گذاری پاداش را پیدا کردن آسان است، زیرا RM فقط در توزیع کامل در آموزش است.$\pi_\theta$留在 RM 训练时的流形附近,是RLHF مهمترین واحد تنظیمات参数

**2026 年现状：**

- **DPO**(رفیلوف، 2023): از طریق closed式代数، مرحله 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO،仅用一小部分计算量就在对齐基准上达到相同质量――见阶段 10 · 08。
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): با استفاده از گروه نسبت به PPO از کِلین جایگزین منتقدین، پاداش از *验证器*(代码运行 / 数学答案匹配) ، و نه RM آموزش انسان.
- **过程奖励模型（Process Reward Model，PRM）：**برای بخش حل، یعنی هر ارزیابی در مراحل استدلال، برای ارزیابی RLHF و GRPO 变体 از وظایف استفاده می شود.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**با استفاده از مدل های بزرگ زبان در عوض ترجیحات تولید انسان، گسترش ترجیحات و بودجه داده ها.

```figure
reward-model
```

## 动手实现(بنیادش کنید)

این درس از استفاده از یک مدل کوچک از نماد رشته استفاده می شود.`code/main.py`

### 第 1 步:合成偏好数据( مرحله 1: داده های ترجیحی مصنوعی)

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

در واقع این مرحله توسط انسان ها انجام می شود. ساختار مشابه، همه`(prompt, preferred_response, rejected_response)`

### 第 2 步:برادلی-ترری 奖励模型( مرحله 2: مدل پاداش برادلی-ترری)

线性评分为 `R(x, y) = w · bag(y)`❖ از طریق آموزش حداقل سازی BT 成对对数损失:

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

چند صد بار تازه تر،`w`به من بدهی خوب و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد و بد.

### 第3 步:在 RM 上训练类 PPO 策略( مرحله 3: سیاست شبیه PPO بر روی RM)

玩具策略 از کلمه表中生成一个词元―― با استفاده از RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$,加入对参考模型的 KL 惩罚,再应用 PPO 剪替目标──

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

### 第4 步:监控 KL( مرحله 4: نظارت بر KL)

هر روز تازه ترين ها رو دنبال ميکنيم$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$اگر به تدریج از`~5-10`(به گفته پاسخ به هر کلمه اضافه شده KL,单位为 nat, یعنی TRL 记录的单位),策略已远离 $\pi_{\text{SFT}}$.$\beta$过低(提高它以拉回策略), آیا پیشنهادات پاداش شروع به ظهور می شود.

### 第5 步: استفاده از TRL 的生产方案

بعد از درک جریان آب بازی، زیر نشان می دهد چگونه کاربران واقعی یک چرخه را به صورت یک حلقۀ باز می کنند.[TRL 库](https://huggingface.co/docs/trl)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `RewardTrainer`, مرحله 3 استفاده از داخلی مدل مرجع KL 约束的 `PPOTrainer`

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

库帮你完成三件事――`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半――参考模型按约定结,不能意外与 `policy`اشتراک گذاری: √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ `AutoModelForCausalLMWithValueHead`به این گزارش می پردازیم.`policy/kl`و`value/loss`علتش

## 常见陷(مصیبات)

- **过度优化 / 奖励投机。**RM نيكوست$\pi_\theta$در این زمینه، در حال حاضر، در حال حاضر، در حال بررسی این است که چگونه می توان به این موضوع توجه کرد که آیا این موضوع در مورد یک فرد با کیفیت بالا و یا با کیفیت بالا است.$\beta$、 گسترش اطلاعات آموزش RM ٬
- **长度投机（Length Hacking）。**استفاده از کمک به پاسخ آموزش RM  همیشه شامل پاداش طول، استراتژی بنابراین یادگیری灌水── قابل استفاده طول تعدیل پاداش، یا با طول احساس RM RLAIF 修复──
- **RM 太小。**RM حداقل نیاز به اندازه استراتژی دارد.
- **KL 调参。**β 太低会导致漂移和奖励投机,太高则让策略几乎不变──标准技巧是使用*自适应* β,将每步 KL 控制在固定目标──
- **偏好数据噪声。**حدود ۳۰ درصد از برچسب های انسانی دارای صدای یا تفاوت هستند.
- **离策略问题。**پس از اولین دور، داده های PPO به طور خلاصه از راهبرد استفاده می شود.

## 实际应用(استفاده کنید)

سال 2026 RLHF به چند مرحله تقسیم شده است:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

RLHF یک روش اصلی برای سال 2022-2024 است. در سال 2026، تولید برای خطوط آب و هوایی با استفاده از DPO، تنها به شدت وابسته به RM یا مراحل کلیدی امنیتی برای استفاده از PPO است.

## 交付成果(باده اش)

保存为 `outputs/skill-rlhf-architect.md`:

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

## تمرینات

1. **简单。**با استفاده از 500 تا آموزش اطلاعات مخبوري`code/main.py`در میان مدل برادلی-ترری  پاداش ٬ در 100 مورد داده های باقی مانده که بر اساس اندازه گیری نرخ دقت، باید بیش از 90٪ باشد٬
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环――分别绘制更新过程中 RM 得分与参考模型 KL 的关系―― کدام运行发生奖励投机?
3. **困难。**در همان ترجیح داده ها برای تحقق DPO (مثل خسارت) ، با RLHF-PPO 流水线 مقایسه با مصرف محاسبه شده و RM نهایی بدست آمده.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): آغاز RLHF ⋅
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155):چاتگفت  پشتين راه حل
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325):更早用于摘要RLHF
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290):DPO,2026 سال بعد RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073):RLAIF و چرخه انتقاد از خود
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862):HH 论文。
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): تولید درجه`RewardTrainer`و`PPOTrainer`❖ خواندن منبع دستگاه آموزش، درک خود را با ارزش KL با ارزش
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), نویسنده Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl):对应库`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf): فرضیه پاداش، پیش فرض ضروری برای فکر کردن در مورد پیشنهاد پاداش است.
