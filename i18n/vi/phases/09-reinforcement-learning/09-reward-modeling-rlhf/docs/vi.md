# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> Người ta không thể trả lời tốt cho một trợ lý  viết ra hàm thưởng, nhưng có thể so sánh hai câu trả lời và chọn một tốt hơn.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Bạn có thể viết một ngôn ngữ có đúng tiếng Anh, nhưng cũng sẽ nói dối, nên từ chối khi không từ chối.

Bạn cần một * biểu tượng phần thưởng*, biểu hiện  đối với chỉ dẫn X, trả lời A so với trả lời B 好──手写 như vậy không thể.

基于人类反的强化学习(Reinforcement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022) chuyển đổi sở thích thành mô hình thưởng, tái thông qua PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→ PPO── đây là 20232025 năm ra mắt ChatGPT齐齐、Claude、Gemini 及其他方案对大语言模型──

Năm 2026, các bước của PPO DATAO được ưu tiên trực tiếp: Optimization Preference Optimization, DPO; giai đoạn 10 · 08) thay thế, vì chi phí thấp hơn, hiệu quả của PPO DATAO là gần như như như như vậy.

## 概念(The Concept)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**Từ mô hình cơ sở dự kiến, mô hình hành vi mục tiêu của người viết được điều chỉnh, ví dụ như theo dõi các câu trả lời của hướng dẫn, có ích để trả lời, vv.$\pi_{\text{SFT}}$Nhưng không gian hoạt động của nó vẫn vô hạn.

**阶段 2：奖励模型训练。**

- 收集提示词 $x$     $(y_+, y_-)$,由人类标注 优于 y_──
- 训练奖励模型 $R_\phi(x, y)$, cho nó đi .$y_+$Hơn nữa.
- 损失:**Bradley-Terry 成对逻辑损失**- Có thể là:

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$Đó là một phần của các hệ thống giải đấu của RLHF.

- $R_\phi$Thông thường từ SFT  mô hình khởi nghiệp, trên cùng thêm mô hình đầu ra.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- Từ $\pi_{\text{SFT}}$Chiến lược huấn luyện có thể bắt đầu$\pi_\theta$, giữ lại结的*参考模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$
-  trả lời $y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$任意偏离 $\pi_{\text{SFT}}$Nó là một quy tắc, không phải là một lĩnh vực tin tưởng cứng rắn.$\beta$Thông thường lấy 0.01-0.05。
- Sử dụng phần thưởng này vận hành PPO (第 08 课) 优势在词元级轨迹上计算, nhưng RM chỉ cho một câu trả lời đầy đủ评分

**为什么需要 KL？**Không có nó, PPO dễ dàng tìm ra chiến lược đầu tư thưởng, vì RM chỉ được phân phối trong các bài tập trên toàn văn bản.$\pi_\theta$留在 RM 训练时的流形附近, là RLHF quan trọng nhất đơn vị điều chỉnh các tham số.

**2026 年现状：**

- **DPO**(Rafailov,2023): thông qua closed-formal code, sẽ giai đoạn 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO, chỉ sử dụng một phần nhỏ lượng tính toán就在对齐基准上达到相同质量――见阶段 10 · 08──
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): sử dụng nhóm đối với các nhà bình luận thay thế, phần thưởng từ các nhà chứng minh *(代码运行 / 数学答案匹配), chứ không phải là người đào tạo RM── nó chiếm ưu thế trong mô hình suy luận, xem giai đoạn 9 · 12──
- **过程奖励模型（Process Reward Model，PRM）：**Đối với phần giải đáp, đó là mỗi đánh giá các bước suy luận, được sử dụng để suy luận các nhiệm vụ RLHF và GRPO  biến thể.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**Sử dụng mô hình ngôn ngữ lớn đã sẵn sàng thay thế sự lựa chọn của người, mở rộng sự lựa chọn ngân sách dữ liệu.

```figure
reward-model
```

## 动手实现(Construit It)

本课使用以字符串表示的微型合成提示词和答──RM là từ từ trên biểu thị túi tiền.`code/main.py`

### 第 1 步:合成偏好数据(Bước 1: dữ liệu ưu tiên tổng hợp)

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

Trong thực tế RLHF, bước này được thực hiện bởi nhân viên đánh dấu.`(prompt, preferred_response, rejected_response)`

### 第 2 步:Bradley-Terry 奖励模型(Step 2: Mô hình thưởng Bradley-Terry)

线性评分为 `R(x, y) = w · bag(y)`❖ Thông qua đào tạo giảm thiểu BT 成 đối với số lượng lỗ:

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

Sau vài trăm lần cập nhật,`w`会给好词词元正权重,给坏词负权重.

### 第 3 步: 在 RM 上训练类 PPO 策略(Step 3: Chính sách giống như PPO trên đầu RM)

玩具策略 từ từ表中生成一个词元──用 RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$,加入相对参考模型的 KL 惩罚,再应用 PPO 剪替目标──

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

### 第 4 步:监控 KL(Bước 4: giám sát KL)

Mỗi lần cập nhật theo dõi trung bình$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$ Nếu dần dần vượt qua `~5-10`(đối với câu trả lời của mỗi từ từ KL,单位为 nat, tức là TRL 记录的单位),$\pi_{\text{SFT}}$: phải $\beta$过低( nâng cao nó theo chiến lược rút lại), để các chiến dịch thưởng bắt đầu xuất hiện.

### 第 5 步: sử dụng TRL 的生产方案(Step 5: công thức sản xuất với TRL)

Để hiểu được dòng chảy nước của đồ chơi, dưới đây là một bài viết về cách thực tế của người dùng viết một vòng.[TRL 库](https://huggingface.co/docs/trl)是参考实现:阶段 2 使用 `RewardTrainer`, giai đoạn 3 Sử dụng nội dung mô hình tham khảo KL 约束的 `PPOTrainer`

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

库帮你完成三件事.`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半――参考模型按约定结,不能意外与 `policy`共享参数── giá trị đầu ra nằm trên cùng một chủ đề với chiến lược,`AutoModelForCausalLMWithValueHead`Sẽ thêm một tiêu chuẩn MLP  đầu ra, đó là TRL phân biệt báo cáo `policy/kl`和 `value/loss`Lý do của nó.

## 常见陷(Thân thủng)

- **过度优化 / 奖励投机。**RM không hoàn hảo,$\pi_\theta$Phong trào chống lại chất lượng cao nhưng kém có thể được tìm thấy.$\beta$、 mở rộng dữ liệu đào tạo RM 覆盖──
- **长度投机（Length Hacking）。**Sử dụng hỗ trợ trả lời đào tạo RM thường liên quan đến phần thưởng dài, chiến lược do đó học tập灌水.
- **RM 太小。**RM ít nhất cần lớn như chiến lược.
- **KL 调参。**- quá thấp sẽ dẫn đến chuyển động và thưởng, quá cao để làm cho chiến lược hầu như không thay đổi.
- **偏好数据噪声。**Khoảng 30%  biểu tượng nhân loại có tiếng ồn hoặc sự khác biệt.
- **离策略问题。**Sau vòng đầu tiên, số liệu của cơ quan công lập đã được phân tích một cách nhỏ.

## 实际应用( Sử dụng nó)

RLHF năm 2026 được chia thành nhiều cấp:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

RLHF là phương pháp* cốt lõi* của năm 20222024 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅2026 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅20 ⋅

## 交付成果(Ship It)

保存为 `outputs/skill-rlhf-architect.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Sử dụng 500 để tập dữ liệu ưu tiên tổng hợp`code/main.py`Trong số đó, tỷ lệ độ chính xác của 100 dữ liệu được đo lường trên số liệu đã được bỏ ra nên vượt quá 90%.
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘制更新过程中 RM 得分与参考模型 KL 的关系──哪些运行发生奖励投机?
3. **困难。**Trong cùng một ưu điểm dữ liệu để thực hiện DPO (tương tự như mất mát), so với RLHF-PPO dòng chảy dòng nước so sánh tính tiêu thụ và cuối cùng RM nhận phần.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): mở bài luận của RLHF
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155): ChatGPT 背后方案──
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325):更早用于摘要的RLHF。
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290):DPO,2026 năm sau RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073):RLAIF và vòng lặp tự phê bình
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862):HH 论文。
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): sản xuất cấp`RewardTrainer`和 `PPOTrainer`❖ đọc training apparator nguồn mã, hiểu tự thích ứng KL với giá trị
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), tác giả Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl): đối tác;`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf): giả thuyết thưởng quan điểm, là điều kiện cần thiết để suy nghĩ về các ưu đãi thưởng.
