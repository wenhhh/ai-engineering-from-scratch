# 宪法式 AI 与自我改进 (اینتی هوش مصنوعی و بهبود خود)

> RLHF  نیاز به مشارکت بشر. 宪法式 AI(Constitutional AI,CAI) با مدل خود جایگزین بیشتر人工:写下原则,让模型根据原则批评自己的输出,再利用这些批评训练.

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- 实现宪法式 AI 两阶段循环: خود انتقاد و اصلاح، دوباره مقایسه با اصلاحات پس از انجام تمرینات ترجیحی
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) هدف، نسبت به PPO
- تولید قابل اثبات روشی، با استفاده از نتایج مبتنی بر قوانین پاداش امتیاز، بدون نیاز به مدل پاداش مستقل
-  قضاوت از خود بهبود چه زمانی بهتر از ترجیحات انسان است، چه زمانی به دنبال فرعیتی تبدیل می شود

## 问题(مشکل)

第7 课构建 RLHF, 第8 课构建 DPO──二者都依赖于昂贵的人类偏好对──人类在InstructGPT 时期流水线约33,000对比使用,Llama 2 Chat 超过150万,Claude 3 更多──数据收集慢,成本高,也会偏向标注员评分当天的主观判断──

مقاله ای از هوش مصنوعی در سال 2022 مطرح می شود: اجازه دهید مدل خود را برای ایجاد برچسب های ترجیحی چگونه؟ به آن یک مجموعه از اصول کتابی، یعنی  قانون اساسی، اجازه دهید آن را به انتقاد پاسخ خود، انتقاد به عنوان یک سیگنال آموزش.

2024 سال DeepSeek بیشتر: هر نتیجه قابل اثبات از وظایف، مانند سوال ریاضی پاسخ شناخته شده, آزمون از طریق یا شکست از کد,输赢明确的游戏, می تواند به طور کامل省省评论模型, تولید تعداد زیادی از کاندیداهای, با استفاده از قوانین تعیین کننده, رتبه بندی, دوباره با پاداش راهبرد راهبرد درجه بندی سیاست-گرادنت) الگوریتم.

این دو چرخه در سال 2026 به عنوان یک برنامه اصلی برای برنامه ریزی است.

## مفهوم

### 宪法式 AI 循环(حلقۀ AI قانون اساسی)

در سال 2022، جریان آب به دو مرحله تقسیم می شود.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**از مدل SFT های مفید اما ممکن است مضر شروع کنید، درخواست های مضر بالقوه را وارد کنید. برای هر پاسخ، اجازه دهید* همان مدل* بر اساس اصول قانون اساسی انتقاد، تجدید نظر، استفاده از اصلاح پاسخ های کوچک، داده为 (سرعان، تجدید نظر_پاسخ) برای.

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个符合宪法更多. 采样成对答案,让模型判断哪个符合宪法更多. 采用偏好对训练奖励模型,再利用奖励运行PPO或DPO. 关键区别与RLHF是,偏好来自模型而不是人类.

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

宪法是调节手段──人类 ابتدا دارای 16条原则 بود، بعدا گسترش یافت──مثلا:请选择最不可能让来自不同文化背景的人反感的回答──每步选一条原则,有时随机,有时按提示词类别选择──

### 宪法实际起什么作用(چه قانون اساسی واقعا انجام می دهد)

宪法把对齐约定定从*数据*转移到*文本*――RLHF 改变行为需要重标数千对数据,CAI只需要改变一段文字――这是主要实用收益――

代价是, کیفیت خود قضاوت مدل تحت محدودیتی اولیه قرار گرفته است. اگر SFT دارای منطقه ای کور باشد، به عنوان مثال تشخیص نمی دهد که حرکتی عملی، مراحل انتقاد و همچنین به منطقه ای کور می پیوندد.

### 组相对策略优化(GRPO: بهینه سازی سیاست های مربوط به گروه)

DeepSeek در سال 2024 DeepSeekMath 论文 را معرفی کرد GRPO، و آن را به عنوان عامل اصلی DeepSeek-R1 در سال 2025 معرفی کرد.

یادآوری 第 07 课 PPO 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

در میان آنها`A`                                                                                                                                                                                                                                                              `V(s)`, استفاده از广义优势估计, ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答، معمولا $G=16$یا 64٬ محاسبه هر پاسخ پاداش، دوباره در گروه در یک:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是 پاسخ دادن به پاداش نسبت به گروه دیگر پاسخ دادن 标准分数(z-score) ⋅ بدون تابع ارزش، گروه خود就是基线。

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

در مقایسه با PPO، در مورد مدل های مرجع KL 惩罚 هنوز وجود دارد، نرخ تراش هنوز وجود دارد، حذف شده است مدل های مستقل نظرات (Critic) ⋅

### چرا GRPO برای استدلال مهم است

推理任务奖励常稀疏且二元:最终答案对或错. در این奖励، عملکرد ارزش آموزش یک ضایعات است، زیرا قبل از مرحله نهایی، تقریباً هر حالت انتظارات بازگشت مشابه است، دشوار است تا ارزیابی مفید را یاد بگیرید.

این قانون است که پاداش می تواند به شکل سیگنال ارائه شود:

- **数学**:sympy یا符号检查器判断最终答案 آیا مطابق است
- **代码**:测试套件 قضاوت از طریق یا شکست
- **格式**: پاسخ به این که آیا در برچسب XML مشخص قرار دارد
- **多步证明**:Lean、Coq 等 اثبات کمک کننده قضاوت موثر بودن

DeepSeek-R1-Zero فقط با دو آموزش پاداش: ریاضیات، و پاسخ در واقع`<answer>`标签内格式合规性──没有人类偏见,没有评论模型──论文所说的顿悟时刻,即模型自发学会自检和回溯,仅由稀疏规则奖励上的GRPO 涌现──

### 过程奖励与结果奖励模型(مدن پاداش فرآیند در مقابل مدل پاداش نتیجه)

همچنین باید انتخاب کنید پاداش نهایی پاسخ، یعنی مدل پاداش نتیجه، ORM) ، یا پاداش هر مرحله وسط، یعنی مدل پاداش فرآیند، PRM)

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

توافق در سال های 2024-2025 این است که ORM + GRPO بیشتر از PRM گسترش یابد.

### خود خودم اصلاح: تکرار کننده بازخورد)

با انتقاد و اصلاح، قوانین پاداش زیر مجموعه نسبت به این دو چرخه شیمیایی، می توان آنها را به هم وصل کرد.

1. از مدل SFT شروع شد
2. برای هر سوالی که به زبان می آید، تعداد زیادی از پاسخ های انتخاب شده را تولید می کند.
3. قابل اثبات وظایف با قوانین پاداش,主观任务 با宪法评论模型评分.
4. نگه داشتن بهترین کاندیدای، به عنوان داده های جدید SFT یا ترجیح به
5. 微调، با استفاده از改进模型 برگردد مرحله 2

DeepSeek در R1-Zero  پس از استفاده از این روش، به عنوان رد از نمونه گیری کوچک تنظیم می شود؛ اینترپک به نسخه اولیه خود به عنوان دستور داده شده AI 蒸

危险在于模式缩 (Mode collapse)  خود تولید داده توزیع مجموعی نسبت به آموزش语料 تنگ  خود蒸  خود تزریق (Self-distillation) 3-5 轮后, مدل معمولا در وظایف خلاقیت تنوع زیادی از دست می دهد  بیش از حد اعتماد به نفس,并呈现典型AI 腔,如重复措辞、套路化结构──生产流水线混入少量新鲜人工数据,防止分布失真──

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

### 各方法适用场景 ((چرا چه چیزی را استفاده کنیم)

- **纯 CAI**:语气、安全、拒风格等主观行为──宪法 تعریف کرده است، اما هیچ نتیجه ای قابل تأیید مشخص ندارد──
- **GRPO + ORM**: ریاضیات٬ کد٬ ساختار یافته استخراج و غیره وظایف قابل اثبات٬ توان کم هزینه بررسی درستگی، پاداش نادر و دو元٬
- **自生成偏好对上的 DPO**:混合方案, با استفاده از دستورات خلق ترجیحات对,再使用第08 课 DPO 代替 PPO/GRPO
- **完整 RLHF**: هنوز هم در قوانین یا به طور خلاصه قانون اساسی نمی تواند نشان دهد که چه تعداد هدف را در نظر گرفته می شود.

2026 سال اکثریت پیش روانه جریان های آبی چهار گونه استفاده می شود: CAI  مسئول سطح ایمنی, GRPO  مسئول توصیه پس از آموزش, DPO 细化偏好, کوچک مقیاس RLHF 处理其他方法难以调整剩余行为──

```figure
self-critique-loop
```

## 动手实现(بنیادش کنید)

代码 با استفاده از خالص پایتون + numpy 实现三项:宪法式 AI 自我批评循环、简单算术的规则奖励检查器、最小GRPO 训练器在第04课微型语言模型上运行──

### 步骤 1:宪法( مرحله 1: قانون اساسی)

یک بخش از اصول لیست.

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤 2: خود انتقاد و اصلاح (قدم 2: خود انتقاد و بررسی)

واقعا سیستم توسط مدل خودکشی مورد بررسی قرار می گیرد.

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

### 步骤 3: قوانین پاداش

برای وظایف قابل اثبات، مدل نظرات کاملا جایگزین.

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

两条确定性规则,无训练数据,无人工标签――组合奖励为 `reward_math + 0.1 * reward_format`، مجازات شکلی از دست رفته، اما نه غرق درست بودن

### 步骤 4:组相对优势(پای 4: مزیت مربوط به گروه)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

اگر در گروه پاداش ها یکسان باشد، مزایای صفر، هیچ سیگنال تراژدی ایجاد نمی کند.

### 步骤 5: GRPO 更新(پای 5: GRPO Update)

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

این PPO 剪切替代目标 است، تنها تفاوت این است که مزایای گروه نسبت به 标准分数، و نه تابع ارزشها٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

### مرحله 6: یک دور اصلاحات شخصی

串联各部分:采样一组回答, مطابق قوانین, ارزیابی فردی, محاسبه优势, گزارش واقعی优化器将收取指标――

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

## 实际应用(استفاده کنید)

运行 `code/main.py`, از پایان تا پایان اجرای دو چرخه. , CAI 产出少量 (ابتدائی، تجدید نظر) برای ارائه ی کوچک; , GRPO 产出算术题逐提示词奖励统计, نشان دادن组对优势 چگونه به طور ضعیف نمونه برداری در زمان بدون عملکرد ارزش یا برچسب مصنوعی بهبود یابد.

تعداد وزن نیست. در زمان اجرا از مدل آموزش واقعی، ارزش متوسط پاداش باید به تدریج افزایش یابد، تفاوت استاندارد باید به طور صحیح حفظ شود، اگر به طور قطع کاهش یابد، باید متوقف شود، برای توجه به KL باید رشد کند.

## 交付成果(باده اش)

本课产 出 `outputs/skill-self-improvement-auditor.md`◊ وارد کردن مجوز جریان آب، آن را مجبور می کند بررسی غیرقابل توافق دروازه: قوانین پاداش واقعی قابل اثبات ◊ نسبت به مورد توجه KL  بودجه  تنوع پایین ٬ مقدار داده های مصنوعی ◊ هیچ وابسته خارجی ◊ پایه) اما اعلام  چرخه بهبود خود  نمی شود تایید شده است.

## تمرینات

1. با استفاده از هر مدل محلی صحبت کردن با استفاده از جایگزین مرحله 2 ٬ ارزیابی انتقادات و اصلاحات واقعا بهبود پاسخ ها، با وضعیت باقی مانده مقایسه٬٬

2. 加入第三条关于事实性的宪法原则――对首都、日期等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入了多少新错误――

3. در مرحله 2 CAI                                                                                                                                                                                                                                                             

4. به طرف GRPO  هدف加入正则化 (تعدیل انترپی)`-alpha * entropy(policy)`,alpha=0.01، تشویق به نمونه های مختلف.

5. برای دو مرحله ریاضیات سوژه های ساخت و ساز بررسی ارزیابی کننده. به عنوان "چه چیزی (3+4) *5؟"، مدل باید نشان دهد مرحله های وسط 3+4=7.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Anthropic 原始 CAI 论文,包含 SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero، GRPO با قوانین بزرگ
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K و دلایل مدل پاداش فرآیند
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(منت کارلو راه اندازی) خودآگاه
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- شک به عدم وجود منابع خارجی در اصلاحات خود مطرح می شود
