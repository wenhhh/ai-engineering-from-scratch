# 奖励建模与人类反强化学习(التمثيل الجائزة & RLHF)

> الناس لا يستطيعون للمساعد الجيد الإجابة عن كتابة وظيفة مكافأة، ولكن يمكن مقارنة اثنين من الإجابات واختيار أفضل واحد. بناء على هذه المقارنة المناسبة نموذج مكافأة، وإعادة جعل نموذج لغة موجهة لها لإجراء تدريبات قوية.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## مشكلة (المشكلة)

أنت تستخدم كلمة: تمرين لغوي نموذج. يمكن أن يكتب لغة صحيحة في اللغة الإنجليزية، ولكن أيضا سوف تكذب.

تحتاج إلى * تعريف كميات مكافأة*، للتعبير عن التعليمات X، الإجابة A عن الإجابة B 好── يدوي الكتابة مثل هذه وظيفة مكافأة مستحيلة──有助 ليست تعبير مغلق على الكلمات── ولكن البشر يمكن مقارنة اثنين من المخرجات ومع تعريفات المفضلة، ويمكن أن تكون منخفضة التكلفة جمع واسعة النطاق──

基于人类反的强化学习(تعزيز التعلم من ردود الفعل البشرية,RLHF;Christiano等,2017;Ouyang等,2022) تحويل الاختيارات إلى نموذج مكافأة,再通过PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→PPO──这是 20232025 سال推出ChatGPT齐、Claude、Gemini 及其他方案对大语言模型──

2026 سنة، يتم تحسين خطوات برنامج البيعات المباشرة بشكل مباشر 步骤大多 ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

## مفهوم (المفهوم)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**من نموذج التدريب الأساسي، تبدأ في تحليل نموذج السلوك المستهدف الذي كتبه البشر، مثل اتباع الإجابة على التعليمات، والرد المساعد، وما إلى ذلك.$\pi_{\text{SFT}}$لكن مساحة تحركها لا تزال لا حدود لها

**阶段 2：奖励模型训练。**

- 收集提示词 $x$            $(y_+, y_-)$, بواسطة البشر 标注 y_+ 优于 y_──
-  التدريب المكافأة نموذج $R_\phi(x, y)$، دعها تعطيني$y_+$بيتر高分.
- 损失:**Bradley-Terry 成对逻辑损失**:

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$هو sigmoid 函数。 المكافأة之差对应偏好的对数胜算。BT منذ 1952 سنة(برادلي-تيري)起就是标准模型,也是现代 RLHF 的主流选择。

- $R_\phi$عادة من SFT  نموذج ابتداء، على رأس إضافة المعدات الناتجة.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- من$\pi_{\text{SFT}}$استراتيجيات تدريبية$\pi_\theta$, الحفاظ على结的*参考模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$.
-  جواب $y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  ك.ل 惩罚防止 $\pi_\theta$أيّةً$\pi_{\text{SFT}}$انها قاعدة حقيقية ليست صعبة$\beta$عادة ما يكون 0.01 - 0.05
- استخدام هذه المكافأة للعمل في PPO ((第 08 课) 优势在词元级轨迹上计算,但RM فقط اعطى كامل الرد على评分

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM فقط في التوزيع المكتوب كامل على التدريب.$\pi_\theta$留在 RM 训练时的流形附近,是RLHF最重要的单个调节参数──

**2026 年现状：**

- **DPO**(رافائيلوف,2023): من خلال الحسابات المغلقة، ستصبح المرحلة 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO,只用一小部分计算量就在对齐基准上达到相同质量――见阶段 10 · 08──
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): استخدام مجموعة مقارنة بـ (PPO) للمعلقين البديلين، والمكافأة من * المؤكدات* ((代码运行 / 数学答案匹配) ، وليس RM.
- **过程奖励模型（Process Reward Model，PRM）：**لجزء من الحل، أي كل خطوة من التفكير، لتحديد المهام RLHF و GRPO  المتغيرات.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**استخدام نموذج لغوي كبير جاهز بدلا من الإنسانية إنتاج التحيزات، توسيع التحيزات الميزانية البيانات.

```figure
reward-model
```

## 动手实现(بنيها)

هذا المرحلة تستخدم على عبارة عن خيطات الصفحة المختصرة  النصيحة  النصيحة  وال الإجابة ──RM هو الكلمة                                                                                                                                                                                                                                       `code/main.py`.

### 第 1 步:合成偏好数据(خطوة 1: بيانات تفضيلات صناعية)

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

في الواقع في RLHF، هذه الخطوة يتم من قبل المُعَرِّف البشري.`(prompt, preferred_response, rejected_response)`.

### 第 2 步:برادلي تيري  تحفيز النموذج

线性评分为 `R(x, y) = w · bag(y)` من خلال التدريب على الحد الأدنى من الخسائر المتعلقة بالبيت:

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

بعد عدة مئات من التحديثات`w`سأعطيكم الوزن الصائب، و الوزن الصائب

### 第3 步:在 RM 上训练类 PPO 策略(خطوة 3: سياسة مثل PPO فوق RM)

玩具策略 生成一个词元──使用RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$,加入相对参考模型的 KL 惩罚,再应用 PPO 剪替目标──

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

### 第 4 步:监控 KL(خطوة 4: مراقبة KL)

كل تحديث يتبع متوسط$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$ إذا تدريجياً تجاوز`~5-10`(بناء على إجابة كل كلمة من المجموع KL,单位为 nat, أي TRL 记录的单位),$\pi_{\text{SFT}}$: يجب أن$\beta$过低(提高它以拉回策略), أو تبدأ إشارات المكافأة في الظهور.

### 第5 步: استخدام نظام إنتاج TRL

بعد فهم الدورة، أظهر أدناه كيف يكتب المستخدمون الحقيقيين في المكتبة نفس الدورة.[TRL 库](https://huggingface.co/docs/trl)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `RewardTrainer`, مرحلة 3 استخدام إطار النموذج المرجعي KL 约束的 `PPOTrainer`.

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

库帮你完成三件事.`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半―― النموذج المرجعي حسب التوقيع، لا يمكن أن يتوقع`policy`المشاركة في المشاريع.`AutoModelForCausalLMWithValueHead`سأضيف حجم معين من المخططات المنزلية، وهذا هو تقرير التفريق التنفيذي`policy/kl`和 `value/loss`السبب

## عادةً ما تكون في حيل

- **过度优化 / 奖励投机。**RM غير كاملة$\pi_\theta$ستجد النسبة العالية ولكن الجودة الخالية المضادة للمكافحة.$\beta$、 توسيع بيانات تدريب RM ‬
- **长度投机（Length Hacking）。**مع مساعدة في تدريب الإجابة RM 常隐含奖励长度,策略因此学会灌水;;可用长度归化奖励,或带有长度感知 RM 的 RLAIF 修复;;
- **RM 太小。**RM على الأقل تحتاج إلى نفس حجم الاستراتيجية.
- **KL 调参。**ب ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة ة
- **偏好数据噪声。**حوالي 30% من علامات البشر لديها ضجيج أو اختلافات. يمكن استخدامها على أساس التوافق لتدريب البيانات المختارة RM، أو إعطاء BT لتحديد معايير درجة الحرارة.
- **离策略问题。**بعد الجولة الأولى، تم وضع بيانات من قبل مكتب التحقيقات العامة على نطاق واسع.

## 实际应用(استعمل ذلك)

تم تقسيم الميزانية الوطنية للصحة العالمية لعام 2026 إلى العديد من المستويات:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

RLHF هو 20222024 سنة من* الأساس* طريقة.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**500 لتدريبات المعلومات المختلفة`code/main.py`في المنتصف برادلي تيري  نموذج مكافأة  على 100 على البيانات المتبقيات مقياساً على نسبة التكامل، يجب أن تزيد عن 90%‬
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘制更新过程中 RM 得分与参考模型 KL 的关系──哪些运行发生奖励投机?
3. **困难。**في نفس الميزات البيانات لتحقيق DPO ((مُغلقة مثل الخسارة)) ، مقارنة مع RLHF-PPO 流水线 حساب الاستهلاك والحصول النهائي RM.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): افتتاح مقال RLHF
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155):ChatGPT 背后的方案──
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325):更早用于摘要的RLHF。
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290):DPO,2026 سنة بعد RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073):RLAIF ودورة انتقاد الذات
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862):HH 论文。
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): توليد الطبقة`RewardTrainer`和 `PPOTrainer` قراءة المعدات التدريبية، معرفة التكيف مع KL مع القيمة
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), المُؤلفة: لامبرت, كاستريكاتو, فون ويرا, هافريلا
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl):对应库`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf): فرضية المكافأة، هي شرط ضروري للتفكير في فرضية المكافأة
