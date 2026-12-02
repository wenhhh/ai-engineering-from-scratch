# 心智理論与涌现协调 (Thi lý tâm trí và sự phối hợp mới nổi)

> Li 等人(arXiv:2310.10701) cho thấy,协作式文字游戏中的 LLM 智能体会表现出**涌现的高阶心智理论（Theory of Mind，ToM）**, đó là suy luận về quan điểm của một người thông minh khác về niềm tin của một người thông minh thứ ba, nhưng do vấn đề quản lý và ảo giác trên, thất bại trong kế hoạch dài hạn.**只有**ToM 提示条件 sẽ tạo ra sự phân biệt liên quan đến danh tính và sự bổ sung hướng mục tiêu; LLM có năng lực thấp hơn chỉ biểu hiện sự xuất hiện giả mạo.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 17 生成式智能体（Generative Agents）
**Time:** ~75 分钟

## 问题(vấn đề)

Sự phối hợp nhiều cơ thể thông minh thường trông rất kỳ lạ: các cơ thể thông minh phân công, dự đoán hành vi của nhau, tránh lặp lại công việc. Thông thường, sự xuất hiện này chỉ là sản phẩm của các công trình chỉ dẫn: ai đó nói với các cơ thể thông minh rằng họ cần phải phối hợp.

Riedl trong năm 2025 phát hiện nghiêm ngặt hơn: trong điều kiện được kiểm soát, chỉ có gợi ý trí tuệ**其他智能体的心智**(ToM), phối hợp才会涌现. Không ToM 提示, ngay cả khi mô hình mạnh biểu hiện phối hợp模式 cũng không thể chịu đựng kiểm tra kiểm soát thống kê.

Bài học này sẽ xem ToM như một khả năng cụ thể, đó là suy nghĩ về niềm tin, xây dựng một ToM tối thiểu hóa nhận thức thông minh, và đo lường sự khác biệt giữa sự phối hợp thực sự và gói gọn gợi ý.

## 概念(Concept)

### ToM 的含义(Điều ToM nghĩa là gì)

发展心理学:3 岁儿童认为任何人的内心世界都与自己一样――5 岁儿童理解别人有不同的信仰――7 岁儿童会推论关于信仰的信念―― 她认为我觉得球在杯子下面)――这些分别是零阶段,一阶段和二阶段 ToM――

Đối với LLM 智能体, ToM số giai đoạn đối phó với khả năng sau:

- **零阶（Zeroth-order）：**Không có mô hình của người khác.
- **一阶（First-order）：**智能体为其他智能体的信念建立模型──Alice 相信 X──
- **二阶（Second-order）：**智能体对递归信念建模──Alice 认为 Bob 相信 X──

Li 等人 vào năm 2023 phát hiện ra, LLM trong trò chơi cộng tác 智能体会涌现一阶和二阶 ToM, nhưng biểu hiện của nó theo nhiệm vụ tăng trưởng và giao tiếp không thể tin cậy và giảm.

### Sally-Anne 测试简介(Sally-Anne test, ngắn gọn)

Thử nghiệm niềm tin sai lầm năm 1985: Sally đặt một viên viên ngọc vào hộp A 后离开。Anne sẽ chuyển viên ngọc vào hộp B。Sally quay lại sau sẽ đi tìm đâu?

GPT-4 thời đại LLM có thể thông qua trực tiếp biểu diễn của Sally-Anne 类测试. Khi câu chuyện dài, trường hợp nhiều lần thay đổi hoặc vấn đề được biểu lộ gián tiếp, chúng sẽ thất bại. Đây là tình trạng thực tế của ToM trong LLM cấp sản xuất năm 2026.

### Riedl 的协调测量 (Riedl của phối hợp đo)

Riedl(arXiv:2510.05174) xây dựng quy mô nhóm các bài kiểm tra:N 个智能体、一个协作目标、多种提示条件──测量内容包括:

1. **身份关联分化（Identity-linked differentiation）。**智能体 có hình thành sự khác biệt vai trò ổn định theo thời gian không?
2. **目标导向互补（Goal-directed complementarity）。**智能体的行动是否互补 (执行不同子任务),而不是重复?
3. **高阶协同效应（Higher-order synergy）。**统计测量群体是否实现任何子集都无法实现的结果──

Kết quả: Chỉ trong điều kiện ToM 提示, ba chỉ số này mới có thể tạo ra các tín hiệu cao hơn đường cốt lõi. Không có ToM 提示, chỉ số của mô hình năng lực trung bình  ở gần mức bất thường.

### 协调假象 (Phù thủy)

Nếu không có kiểm soát thống kê, sự phối hợp hiện tại trong biểu diễn thường phản ánh:

- 将协调预写入提示的提示工程 (例如要求共同合作的系统提示)
- 观察者偏差 (我们看到自己预期的模式)
- Chuyện sau sự lựa chọn thành công

Hệ thống sản xuất trong trường hợp không có tín hiệu có thể đo lường được, nên xem nó như là tiếp thị, đo lường trước, đưa ra quyết định lại.

### 最小化的 ToM 感知智能体 (Một đại lý ít biết đến ToM)

结构:

```
智能体状态：
  own_beliefs:    {智能体相信的事实}
  other_models:   {other_agent_id -> {beliefs_the_agent_attributes_to_them}}
  actions_last_N: [其他智能体的行动历史]

观察更新：
  - 根据直接观察更新 own_beliefs
  - 根据对方的行动与先前信念更新 other_models[agent_id]

行动选择：
  - 枚举候选行动
  - 对每个候选，根据所建模的信念，预测其他各智能体下一步会做什么
  - 在这些预测下，选择使联合结果最大化的行动
```

`other_models`属性就是 ToM 状态――一阶 ToM 只保留一层――二阶增加 `other_models[i][other_models_of_j]`, đó là tôi nghĩ rằng tinh thần thông minh tôi ư ư ư ư nhìn nhận tinh thần thông minh j niềm tin.

### 长程任务为何造成损害 (Tại sao đường chân trời dài lại đau)

Li 等人 ghi lại hiện tượng sau: trên văn bản giới hạn sẽ khiến cho trí thông minh quên đi những niềm tin thuộc về ai.

论文及 20242026 年后续研究记录的缓解方法包括:

- **在提示中显式呈现 ToM 状态（Explicit ToM state in the prompt）。**Sử dụng cấu trúc hình:`{agent_id: belief_list}`❖ Quá trình kiểm tra bắt buộc giữ bản sắc và niềm tin bị ràng buộc.
- **缩短推理链（Shorter reasoning chains）。**Giảm số lần làm mới mỗi vòng, để giảm sự tích lũy ảo giác.
- **外部 ToM 存储（External ToM store）。**Trong LLM 上下文 bên ngoài mô hình bảo trì, mỗi vòng chỉ nhập phần liên quan.

### ToM trong sản xuất môi trường thất bại trường trường hợp (Trong đó ToM thất bại trong sản xuất)

- **对抗环境（Adversarial settings）。**Để có khả năng tốt hơn, các cơ thể thông minh dễ dàng hơn để được vận hành. Bạn có thể xây dựng nó trong mắt bạn.
- **异构团队（Heterogeneous teams）。**Khi mô hình khác nhau, áp dụng cho một đối thủ ToM mô hình không thể phổ biến.
- **依赖真实事实的任务（Ground-truth-dependent tasks）。**Để n quan tâm đến niềm tin; nếu sự chính xác phụ thuộc vào sự thật, để n có thể phân tán sự chú ý.

### 能够实际测量的协调 (tương tự như việc phối hợp mà bạn có thể đo lường)

判断团队协调 thực sự tồn tại chứ không phải là gợi ý bao bì có ba tín hiệu thực tế:

1. **随时间保持互补（Complementarity over time）。**Trong nhiệm vụ đa vòng, hoạt động của cơ thể thông minh có bao gồm các nhiệm vụ phụ không chồng chéo?
2. **预判（Anticipation）。**智能体 A trong hành động của vòng T+1, có phụ thuộc vào một dự đoán chính xác được xác nhận sau đó về hành động của B trong vòng T+2 không?
3. **纠正（Correction）。**Khi A trong vòng đọc sai lầm của B, A có phải sẽ được sửa chữa trước trong vòng T+2 không?

Những tín hiệu này có thể được đo trong nhiều hệ thống thông minh có ghi chép lịch sử.

```figure
sw-theory-of-mind
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `ToMAgent`: theo dõi niềm tin của chính mình, cũng như đối với các mô hình niềm tin của các cơ thể thông minh khác.
- Một nhiệm vụ hợp tác: ba bộ não thông minh phải thu thập ba lệnh từ ba hộp; mỗi hộp có thể chứa một lệnh.
- 两种配置:`zeroth_order`(无 ToM) và `first_order`(Trong một tầng của mô hình niềm tin)
- Trong 200 lần thử nghiệm tự động đo hoàn thành tỷ lệ, tỷ lệ lặp lại tỷ lệ, tỷ lệ chọn hai cơ thể thông minh trong cùng một hộp và số vòng hoàn thành trung bình.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 dự đoán đầu ra: tỷ lệ lặp lại trong việc làm của một cơ thể thông minh giai đoạn 0 là khoảng 35%, tỷ lệ lặp lại trong thử nghiệm khoảng 60% có thể hoàn thành trong 10 vòng.

## 实际使用(Tận dụng nó)

`outputs/skill-tom-auditor.md`Đây là một hệ thống kiểm toán đa năng lực (MOS) có tính năng kiểm tra các kỹ năng của các chủ thể.

## 交付上线(Ship It)

协调主张检查清单:

- **对照条件（Control condition）。**提供一个没有协调提示的系统版本,并测量两者──
- **统计检验（Statistical test）。**系统与对照组 trong các chỉ số được chọn, liệu đạt được `p < 0.05`Sự nổi bật?
- **互补性度量（Complementarity measure）。** đo lường độ thay đổi theo thời gian, không chỉ nhìn thành công cuối cùng.
- **失败案例日志（Failure-case log）。**智能体协调失误时,Tình trạng của anh là gì?
- **模型能力披露（Model-capacity disclosure）。**Nếu hiệu quả trên mô hình nhỏ hơn biến mất, nên rõ ràng:

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ xác nhận giai đoạn 1 ToM sẽ giảm tỷ lệ lặp lại khoảng 7 lần.
2. 实现二阶 ToM(智能体 A 为 B 对 C 的看法建模) ―― nó có tốt hơn một阶? trong những nhiệm vụ nào?
3. 向 ToM  trạng thái nhập**幻觉（hallucination）**Mỗi vòng có thể biến đổi một niềm tin.
4. 阅读 Li 等人的论文(arXiv:2310.10701)。复现长程退化发现: số lượt hiện tại từ 10 增至 30 时, một giai đoạn ToM biểu hiện thay đổi như thế nào?
5. 阅读 Riedl 2025(arXiv:2510.05174)。在模拟日志上实现高阶协同效应统计量──没有ToM 提示条件时,该效应是否存在?

## 关键术语(Key Terms)

| 术语 | 直观理解 | 定义 |
|------|----------------|------------------------|
| 心智理论（Theory of Mind） | “理解他人的心智” | 为另一智能体的信念建模的能力，按阶数（0、1、2+）分级。 |
| Sally-Anne 测试（Sally-Anne test） | “错误信念测试” | 源于 1985 年发展心理学；LLM 能通过简单版本，但在复杂版本中失败。 |
| 一阶 ToM（First-order ToM） | “A 相信 X” | 为另一个体关于事实的信念建模。 |
| 二阶 ToM（Second-order ToM） | “A 认为 B 相信 X” | 递归地加深一层建模。 |
| 身份关联分化（Identity-linked differentiation） | “随时间稳定的角色” | Riedl 的指标：角色持续存在，而非随机变化。 |
| 目标导向互补（Goal-directed complementarity） | “不重叠的行动” | 智能体瞄准不同子任务，而非同一个。 |
| 高阶协同效应（Higher-order synergy） | “群体超越任何子集” | Riedl 用来衡量真实协调的统计量。 |
| 协调假象（Coordination illusion） | “看起来协调” | 经提示包装形成的协调表象，没有可测量信号。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Li 等：通过大语言模型实现多智能体协作的心智理论（Theory of Mind for Multi-Agent Collaboration via Large Language Models）](https://arxiv.org/abs/2310.10701)Các tác phẩm khác trong game có thể được xem như là:
- [Riedl：多智能体语言模型中的涌现协调（Emergent Coordination in Multi-Agent Language Models）](https://arxiv.org/abs/2510.05174): quy mô quy mô nhóm; ToM 提示是支效果的关键条件──
- [Premack 与 Woodruff：黑猩猩是否拥有心智理论？（Does the chimpanzee have a theory of mind?）](https://doi.org/10.1017/S0140525X00076512)1978 năm ToM 概念的起源──
- [Baron-Cohen、Leslie、Frith：自闭症儿童是否拥有心智理论？（Does the autistic child have a theory of mind?）](https://doi.org/10.1016/0010-0277(85)90022-8):Sally-Anne 论文(1985)。
