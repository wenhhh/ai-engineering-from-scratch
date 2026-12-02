# 宪法式 AI 与自我改进 (Đạo hiến AI và tự cải thiện bản thân)

> RLHF 需要人类参与──宪法式 AI(Constitutional AI,CAI) sử dụng mô hình tự thay thế phần lớn nhân tạo:写下原则,让模型依据原则批评自己的输出,再使用这些批评训练──DeepSeek-R1 在 2025 年进一步:生成数百万条推理轨迹,使用规则评分,再根据结果运行GRPO──2026 年前沿模型的大部分对工作齐由模型完成──本课构建这两种循环──

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Thực hiện AI  hai giai đoạn vòng lặp: tự phê bình và sửa đổi, so sánh lại với sửa đổi sau khi thực hiện tập luyện ưu tiên
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) mục tiêu, đối với giá trị của PPO
- sinh ra có thể xác minh được theo dõi, dựa trên các quy tắc kết quả thưởng đếm, không cần mô hình thưởng độc lập
- 判断自我改进何时优于人类偏好数据,何时退化为追逐少数模式

## 问题(Vấn đề)

Chương 07  Khóa xây dựng RLHF, Chương 08  Khóa xây dựng DPO. II đều phụ thuộc vào sự ưa thích của con người đắt tiền đối với.

Bài luận AI của 2022 năm hiến pháp đề xuất một câu hỏi đơn giản: để mô hình tự tạo ra các nhãn ưa thích như thế nào? cho nó một nhóm các nguyên tắc văn bản, đó là hiến pháp, để nó chỉ trích câu trả lời của mình, chỉ trích đã trở thành tín hiệu đào tạo.

2024 DeepSeek tiếp tục: bất kỳ kết quả nào có thể xác minh được nhiệm vụ, chẳng hạn như câu hỏi toán học của câu trả lời đã biết, thử nghiệm thông qua hoặc thất bại trong mã, chiến thắng trong một trò chơi xác định, có thể được hoàn toàn bỏ qua mô hình.

Chủ yếu là hành vi sử dụng hiến pháp AI ✓ có thể kiểm chứng hành vi sử dụng quy tắc强化学习, hai vòng lặp này là 2026 chính thống đối với các chương trình.

## 概念(The Concept)

### 宪法式 AI 循环 (Đường vòng AI Hiến pháp)

Bai 等 vào năm 2022 sẽ được chia thành hai giai đoạn.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**Từ có ích nhưng có thể gây hại SFT mô hình bắt đầu, nhập vào tiềm năng gây hại yêu cầu. đối với mỗi câu trả lời, để * cùng một mô hình* dựa trên các nguyên tắc của hiến pháp phê bình, sửa đổi.

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个符合宪法更多. 采样成对答案,让模型判断哪个符合宪法更多. 采用偏好对训练奖励模型,再利用奖励运行PPO或DPO.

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

宪法 là phương tiện điều chỉnh. 宪法 là phương tiện điều chỉnh. 宪法 là phương tiện điều chỉnh. 宪法 là phương tiện điều chỉnh. 宪法 là phương tiện điều chỉnh.

### 宪法实际起什么作用(Điều gì Hiến pháp thực sự làm)

宪法 chuyển giao đối với các quy định từ dữ liệu đến văn bản. RHF thay đổi hành vi cần phải đánh dấu hàng ngàn dữ liệu, CAI chỉ cần thay đổi một đoạn văn bản.

Giá cả là, chất lượng tự đánh giá mô hình được giới hạn trong các định chế ban đầu. Nếu SFT có khu vực mù, ví dụ: không nhận ra các ngôn ngữ điều khiển, các bước phê bình cũng thừa kế khu vực mù. CAI  rút ngắn cho chu kỳ kết nối, nhưng không thể đưa tín hiệu lớn lên ngoài giới hạn của khả năng cơ bản của mô hình. Do đó, sản xuất CAI vẫn sử dụng một số dữ liệu ưu tiên của con người, thường là 5-10% số liệu RLHF tinh khiết.

### 组相对策略优化 (GRPO: Tối ưu hóa chính sách liên quan đến nhóm)

DeepSeek trong năm 2024 DeepSeekMath 论文 giới thiệu GRPO,并将其作为 2025 DeepSeek-R1 的主干──它是删掉价值函数 (值函数) 的 PPO 变体──

Nhớ lại第 07 课 PPO 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

Trong số đó `A`là ưu điểm (优势) thường là nhờ vào các giá trị của mạng lưới`V(s)`, sử dụng định giá lợi thế rộng义优势估计, Generalized Advantage Estimation, GAE) tính toán.

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答, thường $G=16$Hoặc 64: tính toán các phần thưởng, tái tập hợp trong nhóm:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励对同组其他回答的标准分数(z-score) ⋅ không có hàm giá trị,组本身就是基线──

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

Tương tự như PPO, đối với mô hình tham khảo KL  trừng phạt vẫn còn, tỷ lệ cắt giảm vẫn còn, bỏ qua là mô hình độc lập评论 (Critic) ⋅

### GRPO 为何对推理重要 (Tại sao GRPO quan trọng để lý luận)

推理任务奖励常稀疏且二元:最终答案对或错. Trong các giải thưởng này, hàm giá trị đào tạo là lãng phí, bởi vì trước bước cuối, hầu như mọi trạng thái đều có tương tự, khó học được để ước tính hữu ích giữa.

Đây là quy tắc của giải thưởng có thể cung cấp hình thức tín hiệu:

- **数学**:sympy hoặc符号检查器判断最终答案是否匹配──
- **代码**:测试套件 phán xét thông qua hoặc thất bại.
- **格式**: chính thức biểu hiện quyết định câu trả lời có nằm trong các nhãn XML được xác định không.
- **多步证明**:Lean、Coq等 chứng minh trợ giúp đánh giá hiệu quả.

DeepSeek-R1-Zero chỉ sử dụng hai bài tập thưởng:`<answer>`标签内格式合规性──没有人类偏好,没有评论模型──论文所说的顿悟时刻,即模型自发学会自检和回溯, chỉ xuất hiện trên GRPO 奖励 bởi稀疏规则──

### 过程奖励与结果奖励模型(Phương thức phần thưởng quy trình so với mô hình phần thưởng kết quả)

Ngoài ra, bạn cũng nên chọn giải thưởng cuối cùng, đó là kết quả giải thưởng mô hình, ORM), hoặc giải thưởng cho mỗi bước giữa, đó là quá trình giải thưởng mô hình, PRM)

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

Sự đồng ý trong năm 2024-2025 là ORM 加 GRPO hơn PRM 更容易扩展──PRM Mỗi từ có hiệu quả mẫu cao hơn, nhưng bước đánh dấu dữ liệu đắt tiền, và dễ dàng đi theo: viết ra PRM trông hài lòng, nhưng không tiến hành chứng minh các bước── đa số đội phải thử trước ORM + GRPO──

### 自我改进:反放大器(Tự cải thiện: Các phản hồi nhân)

Với các vòng lặp về học tập hóa học mạnh mẽ, có thể kết nối chúng với nhau.

1. Từ SFT 模型 bắt đầu:
2. 为每一个提示词产生大量候选人答案──
3. 可验证任务用规则奖励,主观任务用宪法评论模型评分──
4. Bảo trì ứng cử viên tốt nhất, như là số liệu SFT mới hoặc ưu tiên đối với.
5. 微调, dùng改进模型 quay lại bước 2

DeepSeek trong R1-Zero  sau khi áp dụng phương pháp này, được gọi là từ chối mẫu nhỏ调 (refusal sampling fine-tuning); Anthropic sẽ gọi phiên bản sớm là宪法式 AI 蒸──模式是: mỗi lần 代放大模型已有信号,不加入新信号──如果模型完全解不了 X类问题,再多自我改进也无法凭空创造能力──

危险在于模式缩 (Mode collapse)  Bản phát triển phân bố dữ liệu tổng thể so với tập luyện语料窄──自蒸 (Self-distillation) 3-5 轮后, mô hình thường mất đa dạng trong nhiệm vụ sáng tạo, quá tự tin, và trình bày điển hình AI 腔, như lặp lại từ ngữ, cấu trúc cấu trúc  dòng chảy sản xuất nước mê vào ít dữ liệu nhân tạo mới, ngăn chặn phân bố mất thật.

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

### 各方法适用场景 ((Khi nào để sử dụng gì)

- **纯 CAI**Các hành vi chủ quan như:语气,安全,拒风格等.
- **GRPO + ORM**: toán học, mã hóa, cấu trúc rút ra và các nhiệm vụ xác minh.
- **自生成偏好对上的 DPO**:混合方案, dùng hiến pháp tạo ra sự ưu tiên đối với, tái sử dụng第 08 课 DPO thay thế PPO/GRPO。
- **完整 RLHF**: vẫn适合规则或简短宪法无法表达多目标权衡──

2026 多数前沿流水线四种都使用: CAI 负责安全层,GRPO 负责推理后训练,DPO 细化偏好,小规模RLHF 处理其他方法难调整剩余行为──

```figure
self-critique-loop
```

## 动手实现(Construit It)

代码 sử dụng Python tinh khiết + numpy 实现三项:宪法式 AI tự tôi phê bình vòng lặp 简单算术的规则奖励检查器 简单算术的规则奖励检查器 简单算术的规则奖励检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单算法的规则检查器 简单的规则

### 步骤 1:宪法(Study 1: Hiến pháp)

Một phần của các nguyên tắc danh sách.

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤 2: tự phê bình và sửa đổi

Thực tế hệ thống bởi mô hình tự đánh giá.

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

修订函数是替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写答案──

### 步骤 3: quy tắc thưởng

Đối với nhiệm vụ kiểm chứng, hoàn toàn thay thế mô hình.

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

两条确定性规则, không có đào tạo dữ liệu, không có nhãn nhân tạo.`reward_math + 0.1 * reward_format`, hình thức trừng phạt thiếu, nhưng không bị lấp lánh chính xác.

### 步骤 4:组相对优势(Step 4: Lợi thế liên quan đến nhóm)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

Nếu trong nhóm phần thưởng là giống nhau, ưu điểm là 0, không tạo ra tín hiệu gradient.

### 步骤 5: GRPO 更新(Step 5: GRPO Update)

单个步骤,符号梯度──生产中会执行火自动求导(Autograd),这里直接展示更新规则──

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

Đó là mục tiêu thay thế PPO, sự khác biệt duy nhất là lợi thế từ nhóm so với số lượng tiêu chuẩn, chứ không phải là hàm giá trị.

### 步骤 6: một vòng cải tiến bản thân

串联各部分:采样一组回答, theo quy tắc đánh giá cá nhân, tính ưu điểm, báo cáo thực sự ưu điểm sẽ nhận được chỉ số.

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

## 实际应用( Sử dụng nó)

运行 `code/main.py`, kết thúc thực hiện hai vòng. CAI 产出少量 (ban đầu, sửa đổi) đối với các điều chỉnh nhỏ; GRPO 产出算术题逐提示词奖励统计, trình bày组 đối với lợi thế làm thế nào để làm cho yếu mẫu máy trong không có hàm giá trị hoặc nhãn nhân tạo cải tiến.

Số字不是重点── thực tập mô hình vận hành, giá trị trung bình của phần thưởng nên tăng dần, tiêu chuẩn khác biệt giữ giá trị chính xác, nếu giảm thành mô hình 缩, nên dừng, nhằm vào các KL 则应缓慢增长── giá trị trung bình của phần thưởng tăng lên、 tiêu chuẩn khác biệt ổn định、 KL có giới, là GRPO hoặc CAI dòng chảy sản xuất nước.

## 交付成果(Ship It)

本课产 出 `outputs/skill-self-improvement-auditor.md` nhập vào dòng nước dự kiến, nó sẽ buộc kiểm tra không thể thỏa hiệp: quy tắc thưởng thực sự xác minh được  đối với các ngân sách KL  đa dạng  hạn chế dữ liệu nhân tạo  không có phụ thuộc bên ngoài liên quan (Grounding) tuyên bố  vòng lặp cải tiến tự thân  sẽ không được chấp thuận 

## 练习(Các bài tập)

1. Sử dụng bất kỳ mô hình trò chuyện địa phương nào để thay đổi bước 2 của bài viết.

2. 加入第三条关于事实性的宪法原则── đối với các thủ đô,日期等 yêu cầu tuyên bố thực tế 提示词运行流水线,统计修订 đã loại bỏ nhiều sự thật sai lầm, giới thiệu nhiều sai lầm mới──

3. Trong giai đoạn 2 CAI  xuất hiện sự ưu tiên đối với việc thực hiện DPO  lấy 20 个提示词, mỗi tạo hai câu trả lời, để người bình luận chọn người chiến thắng, tái vận hành  Chương 08  DPO 损失 trên cùng dữ liệu so với GRPO 路径比较

4. 向 GRPO 目标加入正则化 (Tạm dịch:                                                                                                                                                                                                                                                        `-alpha * entropy(policy)`,alpha=0.01, khuyến khích nhiều kiểu lấy mẫu.

5. Đối với hai bước toán học vấn đề xây dựng quy trình phần thưởng đánh giá máy. Đưa ra "Điều gì là (3+4) *5?", mô hình phải hiển thị giữa bước 3+4=7.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Anthropic 原始 CAI 论文, chứa SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero, GRPO quy mô lớn và giải thưởng quy tắc
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K và lý do của mô hình giải thưởng trong quá trình
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(Monte Carlo triển khai) tự động ghi nhận PRM
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- đặt câu hỏi về sự cải tiến bản thân thiếu cơ sở bên ngoài
