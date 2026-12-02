# Tự tinh chỉnh và CRITIC:代改进输出

> Bản thân tinh chỉnh (Madaan 等人,2023) để một LLM trong vòng lặp đóng ba vai trò: tạo ra, phản 、 cải tiến. Trong 7 nhiệm vụ, trung bình tuyệt đối nâng cao lên 20 个百分点.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra 3 lời khuyên của tự tinh chỉnh: tạo ra (tăng) 、反(Feedback) 、改进 (tăng),并解释历史记录为什么对改进提示词重要──
- 解释 KEY KNOW: Không có sự dựa trên bên ngoài, tự chứng minh của LLM là không đáng tin cậy.
- Sử dụng các tiêu chuẩn để thực hiện tự tinh chỉnh vòng lặp của các hồ sơ lịch sử và các chứng minh bên ngoài có thể chọn.
- Phương pháp này được mô tả trong các cơ chế đánh giá và bảo vệ xuất khẩu của OpenAI Agents SDK.

## 问题(Vấn đề)

智能体 tạo ra một câu trả lời gần đúng. Có thể một số mã có sai định nghĩa, có thể trích dẫn quá dài, cũng có thể dự định bỏ qua tình huống biên giới.

Bản chất tự tinh tế cho thấy, một mô hình không cần phải đào tạo dữ liệu hoặc RL, để có thể làm điều này. Nhưng có một vấn đề: LLM không giỏi về thực tế thực tế tự kiểm tra.

Hai bài báo này cùng nhau xác định các thực hành cố định của cải tiến 2026: tạo, kiểm chứng, sử dụng kiểm chứng bên ngoài càng tốt, cải tiến, dừng trong quá trình kiểm chứng.

## 概念(The Concept)

### Tự tinh chỉnh (Madaan 等人, NeurIPS 2023)

Một LLM, ba vai trò:

```
generate(task)            -> output_0
feedback(task, output_0)  -> critique_0
refine(task, output_0, critique_0, history) -> output_1
feedback(task, output_1)  -> critique_1
refine(task, output_1, critique_1, history) -> output_2
...
反馈为 "no issues"（没有问题）或预算耗尽时停止。
```

关键细节:`refine`能看到全部历史,即所有前前输出和批评意见,因此不会重复错误;;论文做消融实验;;Ablation: bỏ lại lịch sử, chất lượng giảm rõ ràng;;

Kết quả chính: Trong 7 nhiệm vụ toán học, mã hóa, đầu chữ viết tắt, cuộc đối thoại, trung bình tăng lên 20 điểm, mô hình thử nghiệm bao gồm GPT-4―― không cần đào tạo, không cần các công cụ bên ngoài, chỉ sử dụng một mô hình riêng lẻ――

### CRITIC(Gou 等人,arXiv:2305.11738,v4,2024 年 2 月)

Điểm yếu của tự tinh chỉnh là phản bước của LLM tự đánh giá. Đối với các thuyết thực tế, điều này không đáng tin cậy, vì hình ảnh tạo ra mô hình của nó trông thường có sức thuyết phục.`feedback(task, output)`替换为 `verify(task, output, tools)`, trong số đó `tools`Bao gồm:

- Sử dụng các công cụ tìm kiếm thực tế.
- Sử dụng mã thông minh chính xác.
- Sử dụng máy tính toán học.
- 领域专业验证器, chẳng hạn như đơn vị test, loại kiểm tra và kiểm tra mã

验证器 tạo ra các ý kiến phê bình cấu trúc dựa trên kết quả của công cụ, cải tiến器 tái viết lại các ý kiến này dựa trên điều kiện:

Kết luận chính:CRITIC trên thực tế nhiệm vụ tốt hơn tự tinh chỉnh, vì phê bình có cơ sở bên ngoài. Trong nhiệm vụ không có chứng minh bên ngoài, chẳng hạn như sáng tạo, viết, hình thức điều chỉnh, CRITIC về trở lại tự tinh chỉnh.

### 停止条件 (Đức chế dừng)

两种常见形式:

1. **验证器通过（Verifier passes）。**Các thử nghiệm bên ngoài trở lại thành công. Có điều kiện khi ưu tiên được sử dụng, ví dụ như đơn vị thử nghiệm.
2. **没有反馈（No feedback issued）。**模型说输出没问题──成本较低,但不可靠;应搭配最大代次上限──

2026 năm của các thủ tục được chấp nhận là: 验证器通过 OR 模型认为没问题 AND iterations >= 2 OR iterations >= max_iterations 时停止──

### 评估器-优化器(Evaluator-Optimizer,Anthropic,2024)

Anthropic trong bài viết tháng 12 năm 2024, sẽ xếp nó thành một trong năm kiểu làm việc.

- 评估器(Evaluator):为输出评分并生成批评意见。
- 优化器(Optimizer): theo nhận xét

循环直到评估器判定通过──这就是人类表述下自精/CRITIC──人类补充的关键工程细节是: 评估器与优化器的提示词应该明显不同,避免模型只是不加审查地认可自己──

### OpenAI Agents SDK 输出防护机制(Output guardrails)

OpenAI Agents SDK 以输出防护机制提供这种模式.`OutputGuardrailTripwireTriggered`,输出被拒绝,智能体可以重试;; cơ chế phòng ngừa có thể调用工具,采用Critic风格;也可以是纯函数,采用Self-Refine风格;;

### 2026 năm của cạm bẫy

- **盲目认可循环（Rubber-stamp loop）。**Một mô hình cùng kiểu gợi ý để tạo và phê bình, sẽ nhận được đến khi tôi thấy không sai. Sử dụng các gợi ý khác nhau cấu trúc, hoặc sử dụng mô hình nhỏ hơn, rẻ hơn để chịu trách nhiệm phê bình.
- **过度改进（Over-refinement）。**Mỗi lần cải tiến sẽ tăng chậm và lượng sử dụng từ.
- **在简单任务上使用 CRITIC。**Không có thiết bị kiểm tra bên ngoài, CRITIC sẽ được hoàn thành tự tinh chỉnh; đừng trả phí chậm lại cho thiết bị kiểm tra.

```figure
self-refine
```

## 动手实现(Construit It)

`code/main.py`Trong nhiệm vụ chơi game thực hiện tự tinh chỉnh và CRITIC: dựa trên chủ đề tạo ra danh sách mã dự án ngắn gọn.

组件如下:

- `generate`:脚本化生成器──
- `feedback`:LLM 式自我批评──
- `verify_external`:Critic 式有依据的验证器──
- `refine`Theo lịch sử, bản xuất bản lại.
- 停止条件: kiểm chứng qua, hoặc đạt tối đa 4 lần 代。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

So sánh tự tinh chỉnh và hoạt động của CRITIC. CRITIC có thể phát hiện ra sự cố tự tinh chỉnh bị bỏ lỡ, vì các chứng minh bên ngoài có cơ sở mà các nhà phê bình không có.

## 实际应用( Sử dụng nó)

Các thiết bị đánh giá của Anthropic được sử dụng để phù hợp với mô hình mô tả ngôn ngữ của Claude. Cơ chế bảo vệ xuất khẩu của OpenAI Agents SDK có hình dạng CRITIC, vì cơ chế bảo vệ có thể sử dụng các công cụ. LongGraph cung cấp các phản ánh tương tự như Self-Refine.

## 交付成果(Ship It)

`outputs/skill-refine-loop.md`Theo hình dạng nhiệm vụ, tính khả dụng của bộ xác nhận và quy trình định định kỳ định kỳ định kỳ ngân sách, vòng tròn của bộ xác định, các lời khuyên của bộ xác định hoặc bộ xác định, cũng như chiến lược dừng lại.

## 练习(Các bài tập)

1. 以 max_iterations=1 运行玩具示例──CRITIC còn có giúp đỡ không?
2. Việc thay đổi các thiết bị kiểm tra bên ngoài thành phiên bản có tiếng ồn, có thể tạo ra 30% tính giả tích cực.
3. 实现生成器和批评器使用不同模型的变体:大模型生成,小模型批评──¿¿có tốt hơn so với sử dụng cùng một mô hình?
4. 阅读CRITIC 第 3 节(arXiv:2305.11738 v4) ❖说出三类验证工具,并分别举例──
5. 将 OpenAI Agents SDK của `output_guardrails`映射到Critic's verifier角色──SDK 哪些地方做错了,哪些地方做对了?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Self-Refine | “会修正自己的 LLM” | 单模型中的生成 -> 反馈 -> 改进循环，带历史记录 |
| CRITIC | “以工具为依据的验证” | 用外部验证器替代反馈，如搜索、代码、计算器、测试 |
| 评估器-优化器（Evaluator-Optimizer） | “Anthropic 工作流模式” | 两个角色：评估器评分、优化器修改，循环到收敛 |
| 输出防护机制（Output guardrail） | “事后检查” | 智能体产生输出后运行的 OpenAI Agents SDK 验证器 |
| 验证步骤（Verify step） | “批评阶段” | 关键决策在于使用外部依据还是自我评分 |
| 改进历史（Refine history） | “模型已经尝试过什么” | 将先前输出和批评意见前置到改进提示词；去掉后质量会崩塌 |
| 盲目认可循环（Rubber-stamp loop） | “自我赞同故障” | 同提示词批评只返回“看起来不错”，用结构不同的提示词修复 |
| 停止条件（Stop condition） | “收敛测试” | 验证器通过 OR 没有反馈 AND 迭代上限，绝不只用单一条件 |

## 延伸阅读(Vì tiếp tục đọc)

- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651): bài viết cổ điển
- [Gou 等人，CRITIC（arXiv:2305.11738）](https://arxiv.org/abs/2305.11738):以工具为依据的验证──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): đánh giá máy-优化器工作流模式。
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/):将输出防护机制用作 CRITIC 式验证器──
