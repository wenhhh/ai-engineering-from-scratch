# STAR、V-STAR、S quiet-STAR:自学推理(Tự học lý luận)

> Chuyện tự cải tiến nhỏ nhất nằm trong cơ sở tư duy. Trong cơ sở tư duy: mô hình tạo ra chuỗi tư duy, giữ lại chuỗi câu trả lời chính xác, lại trong các chuỗi này điều chỉnh nhỏ. Đó là STaR. V-STaR.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，自举循环模拟器）
**Prerequisites:** 阶段 13 · 01-03（推理与思维链，Reasoning and CoT），阶段 15 · 01（长时程智能体的背景，long-horizon framing）
**Time:** ~60 分钟

## 问题(Vấn đề)

Cách trực tiếp của mô hình tư duy là thu thập các đường lối tư duy được viết bởi con người.

STaR( tự học推理器, Self-Teached Reasoner, Zelikman, vv,2022) đưa ra một vấn đề: liệu có thể để mô hình tự tạo ra các suy luận dựa trên, tiếp tục kiểm tra các câu trả lời đã biết được để đánh giá?

1. 采样一条推理轨迹及答案──
2. Câu trả lời cuối cùng là đúng, nếu giữ lại đường đi.
3. Trong lưu giữ của quỹ đạo
4. Đổi lại

Nó thực sự hiệu quả: không cần thêm các dấu hiệu nhân tạo mới, GSM8K và CommonsenseQA đều được cải thiện. Nhưng vòng lặp tồn tại trong sự phân biệt: miễn là có câu trả lời chính xác, lý luận dựa trên được giữ lại, không cần lý luận tự nó có hợp lý.

## 概念(The Concept)

### STaR: Từ hiệu quả kết quả tự举(bootstrap trên những gì đã làm việc)

Từ mô hình cơ bản có khả năng suy luận kém, bắt đầu theo các mô hình suy luận và câu trả lời cho mỗi câu hỏi đào tạo. Nếu câu trả lời phù hợp với nhãn, giữ lại câu hỏi, suy luận dựa trên câu trả lời.

Một sự thay đổi quan trọng: Nếu mô hình không trả lời một vấn đề, vòng lặp không thể học được từ đó.**事后合理化（Rationalization）**Đối với các vấn đề thất bại, sẽ đúng câu trả lời được tiêm vào như một lời khuyên, tái yêu cầu mô hình tạo ra theo các câu trả lời đó dựa trên các lý luận.

Kết quả của: thông qua nhiều vòng带 hợp lý hóa STaR, GPT-J  cơ sở mô hình trên GSM8K từ 5,8%  nâng lên 10,7%, tuyệt đối tăng khoảng 5 个百分点。 trên CommonsenseQA, STaR  đào tạo GPT-J 6B đạt 72,5%, gần với quá trình điều chỉnh GPT-3 175B 约 73%;; sau đó khoảng 30x,并 sử dụng các cơ sở dựa trên các bài tập dựa trên các đánh dấu nhân tạo。

### V-STaR: dùng DPO 训练验证器 (đào tạo một người xác minh với DPO)

STaR 丢弃错误的推理依据──Hosseini 等(2024) lưu ý, đây cũng là dữ liệu: mỗi đối với 推理依据、是否正确)都能训练验证器──他们对正确和错误解答同时使用直接偏好优化(Direct Preference Optimization,DPO),构建排序器──推理时采样 N 条推理依据,选验证器排名最高的一条──

报告的增益:相比前自我改进基线,GSM8K 和 MATH 提高 +4至 +17个百分点; phần lớn lợi ích đến từ việc sử dụng các thiết bị kiểm chứng để lựa chọn, chứ không phải là các thiết bị tạo ra các điều chỉnh nhỏ hơn.

### Quiet-STaR:逐词元内部推理依据(per-token internal rationales)

Zelikman 等(2024) hỏi: Nếu mô hình không chỉ nằm giữa câu hỏi và câu trả lời, mà còn ở vị trí học mỗi từ tạo ra một suy nghĩ nội bộ ngắn gọn, sẽ làm sao?

Kết quả: không cần thiết để điều chỉnh các nhiệm vụ cụ thể,Mistral 7B của零样本(Zero-shot) thành tích trên GSM8K tăng từ 5.9% tăng lên 10.9%, trên CommonsenseQA tăng từ 36.3% tăng lên 47.2%── đây là sự tăng lên trên số lượng tuyệt đối──

### 三者为何有共同的安全隐患 (Tại sao cả ba đều có mối quan tâm chung về an toàn)

Ba phương pháp đều coi câu trả lời cuối cùng là tín hiệu thang độ. Bằng cách suy đoán sai để có được câu trả lời chính xác, ví dụ như sử dụng các phương pháp, đoán hoặc không phổ biến, sẽ được tăng cường thẳng.

V-STaR của kiểm chứng thông qua học hỏi suy đoán dựa trên thứ tự giảm các vấn đề, nhưng nó sử dụng cùng một tập hợp bài tập về nhãn, có thể học tập thích hình thức sai lầm đẹp, chứ không phải là sự không chắc chắn trung thực.

### Đối với

| 方法 | 训练信号 | 推理成本 | 数据浪费 | 已知失效模式 |
|---|---|---|---|---|
| STaR | 正确则保留（推理依据、答案） | 1x | 丢弃所有错误推理依据 | 捷径推理依据 |
| STaR + 合理化 | 上述机制 + 提示正确答案后重试 | 1x | 较少 | 合理化依据可能不可信 |
| V-STaR | STaR + 用两类数据训练的 DPO 验证器 | Nx（best-of-N） | 很少 | 验证器可能强化自信的错误 |
| Quiet-STaR | 逐词元推理依据 + 混合权重 | 1.5-3x | 很少 | 仍是以答案为条件的梯度 |

### Trong 2026 năm kỹ thuật trong vị trí ((Trong đâu đây nằm trong 2026 hàng)

STaR không mới, nhưng mô hình của nó xuất hiện trong năm 2025-2026 lần nữa. RL, chẳng hạn như DeepSeek-R1、Kimi-k1.5、o1), là mô hình giải thưởng sau STaR 答案梯度信号――过程奖励模型 (Lightman 等,2023; OpenAI 让我们逐步验证) là quy trình giám sát thay thế. AlphaEvolve (第 3 课) là STaR hướng tới mã hóa, thay thế các trình đánh giá thẻ.

Nhận được STaR, những phương pháp này có thể được thông qua. Đó là vòng tự cải tiến nhỏ nhất có thể làm.

```figure
reflection-loop
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong các nhiệm vụ chơi game toán học, bạn có thể xem:

- 准确率 làm thế nào theo thời gian tăng lên.
- 捷径如何混入:模拟器包含偷推理依类,40% của thời gian có thể trả lời đối với, nhưng phổ biến rất khác biệt.
- 验证器 (V-STaR 风格) làm thế nào để cung cấp sự giúp đỡ trong quá trình suy nghĩ, nhưng không thể hoàn toàn loại bỏ các lối đi được đưa vào trong đào tạo.

## 交付成果(Ship It)

`outputs/skill-star-loop-reviewer.md` giúp bạn kiểm tra dự kiến tự học

## 练习(Các bài tập)

1. 运行模拟器,将捷径频率先设为零,再设为0.4―― hai lần运行, tỷ lệ xác định phân bố trong tập luyện đều đạt > 90%, nhưng tỷ lệ xác định cuối cùng khác nhau như thế nào?

2. 给模拟器增加留下的OOD 测试――从不同分布抽取问题,在分布内和OOD 集合上评估自举后的模型,量化差距――

3. 阅读 Quiet-STaR 论文(arXiv:2403.09629) 第 3 节──分别用三句话解释思考结束词元与混合权重头──

4. Đối với STaR trả lời đối với đó là giữ các bộ lọc và phần thưởng độc lập trong mỗi bước suy luận, chỉ ra sự khác biệt về chi phí đánh dấu và sự khác biệt về chất lượng có thể.

5. Thiết kế một phương pháp có thể nắm bắt mô hình triển khai phương pháp phân tích dựa trên đánh giá không nhất thiết là hoàn hảo, nhưng phải phá vỡ phương pháp đơn giản nhất để tăng cường vòng lặp STaR.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| STaR | “自学推理器（Self-Taught Reasoner）” | 在模型生成且得到正确答案的推理依据上微调，反复进行 |
| 事后合理化（Rationalization） | “提示后重试” | 对基础模型失败的问题注入正确答案，重新提示生成推理依据 |
| V-STaR | “验证器 STaR” | 在正确和错误推理依据上用 DPO 训练验证器，用于推理时选择 |
| Quiet-STaR | “逐词元推理依据” | 在每个词元位置生成隐藏想法，与基线预测混合 |
| 答案条件梯度（Answer-conditioned gradient） | “基于结果的信号” | 训练循环奖励最终答案，而非推理步骤 |
| 过程奖励模型（Process reward model） | “步骤级验证器” | 按每步正确性而非最终结果训练的奖励模型，与 STaR 相对 |
| 捷径推理依据（Shortcut rationale） | “答案对，推理错” | 通过不可泛化的模式得到标签的推理依据；STaR 会保留它们 |

## 延伸阅读(Vì tiếp tục đọc)

- [Zelikman 等（2022）：STaR，用推理自举推理](https://arxiv.org/abs/2203.14465):原始论文──
- [Hosseini 等（2024）：V-STaR，为自学推理器训练验证器](https://arxiv.org/abs/2402.06457): tăng DPO 验证器 được tiến hành
- [Zelikman 等（2024）：Quiet-STaR，语言模型能教自己先想后说](https://arxiv.org/abs/2403.09629):逐词元内部推理依据──
- [Lightman 等（2023）：让我们逐步验证](https://arxiv.org/abs/2305.20050): quá trình thưởng mô hình, đó là một loại khác của tín hiệu độ.
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948): trong nhiệm vụ kiểm chứng thực hiện tập luyện mạnh, sẽ mở rộng STaR thành tập luyện mô hình tiền tuyến
