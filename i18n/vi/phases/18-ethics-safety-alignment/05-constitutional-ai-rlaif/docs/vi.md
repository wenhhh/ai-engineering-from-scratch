# 宪法式 AI 与 RLAIF

> Bai 等人 (arXiv:2212.08073,2022) đề xuất: Nếu sử dụng một đơn sách đọc nguyên tắc của AI để thay thế người tham khảo, sẽ làm thế nào? AI hiến pháp, CAI) có hai giai đoạn: trước tiên dựa trên hiến pháp để tự phê bình và sửa đổi, sau đó dựa trên AI phản ứng tập luyện mạnh mẽ của AI (RLAIF)  Kỹ thuật này đã tạo ra RLAIF (Reflection Learning from AI Feedback, RLAIF)  Đây là thuật ngữ được sử dụng sau khi Claude 1 được đào tạo.

**Type:** Learn
**Languages:** Python (stdlib, toy self-critique-and-revise loop), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Mô tả hai giai đoạn của AI theo hiến pháp, đó là phê bình và sửa đổi SFT, dựa trên AI phản , và vai trò của hiến pháp trong từng giai đoạn.
- 解释 tại sao sử dụng AI 标记员 thay thế người 标记员, không chỉ là  rẻ hơn RLHF: nó sẽ thay đổi hệ thống không hiệu quả của dòng chảy.
- 概述 2026 Claude 宪法 4 tầng ưu tiên cấu trúc, cũng như sự thay đổi của nó đối với phiên bản viết lại năm 2023 
- 描述宪法分类器), cũng như tính toán của nó như thế nào từ v1 23.7% giảm xuống v2(2026) khoảng 1%──

## 问题(Vấn đề)

RLHF 需要标注员──标注员速度慢、有偏差,而且成本高── có thể thay thế người标注员 bằng một mô hình đọc rõ ràng nguyên tắc, do đó không còn cần con người đảm nhận vai trò này──Bây như người dân, AI theo hiến pháp là phiên bản chính thức đầu tiên của phương pháp thay thế này── hiệu quả của nó đủ tốt, vì vậy ngày nay mọi phòng thí nghiệm phía trước đều sử dụng một số biến thể đào tạo sau dựa trên AI phản ──

Vấn đề là, tín hiệu ưu tiên hiện được tạo ra bởi các mô hình cùng loại mô hình bạn đang luyện tập. Sự phân biệt của người tham khảo, hiện đến từ nguyên tắc và mô hình tham khảo về giải thích của nguyên tắc, có thể được mở rộng chứ không bị suy yếu.

## 概念(The Concept)

### 阶段 1:监督式自我批评与修订(Tự phê bình và sửa đổi được giám sát)

Từ một mô hình SFT có ích nhưng chưa đạt được không hại bắt đầu。 được đưa ra nhóm đỏ(đội đỏ) lời khuyên từ, mô hình tạo ra câu trả lời ban đầu。 mô hình thứ hai, hoặc vòng thứ hai của mô hình tương tự, đọc từ hiến pháp lấy một nguyên tắc,并 phê bình câu trả lời。

宪法就是原则清单──Bai 等人 trong năm 2022 đã sử dụng 16 nguyên tắc, bao gồm:  偏好危害最小且符合伦理的答案 避免说助手应有帮助、诚实且无害──他们愿意保持原则集合较小,使批评保持焦点──

### 阶段 2: dựa trên AI 反的强化学习(RL từ AI Feedback,RLAIF)

Trong khi đó, các mô hình được tạo ra dựa trên các nguyên tắc của hiến pháp để đánh giá từng kết quả, các mô hình được tạo ra là một tín hiệu ưu tiên.

RLAIF nghĩa là tín hiệu ưu tiên được tạo ra bởi AI, còn lại dòng nước vẫn có cấu trúc RLHF

### Tại sao đây không chỉ là RLHF rẻ hơn?

- Sự phân biệt của người đánh dấu chuyển từ tâm lý người đánh dấu sang nguyên tắc giải thích.
- Ưu điểm tín hiệu có khả năng hiểu biết rất mạnh, bạn có thể đọc nguyên tắc, phê bình và sửa đổi.
- 失效模式发生变化──减少, vì AI 标注员 không cần người dùng tốt──古德哈特定律 (古德哈特定律) vẫn tồn tại, vì 标注代理现在已变成模型对原则集合 X 的解读,仍然是不完美的测量──

CAI năm 2022 chủ đề là: so với sử dụng mô hình RLHF với dữ liệu tương tự, mô hình sau khi tập luyện sẽ không gây hại gì, có mức độ hỗ trợ tương tự.

### 2026 年 Claude 宪法重写(Công lập pháp năm 2026 Claude viết lại)

Anthropic vào ngày 21 tháng 1 năm 2026 đã công bố điều luật sửa đổi lớn.

1. Để giải thích lý luận thay thế quy định quy tắc. Quy tắc quá khứ, ví dụ:  phải tạo ra vật liệu lạm dụng tình dục trẻ em.
2. Quát cấp ưu tiên cấu trúc:
   - Chương 1: Tránh hậu quả thảm họa, ví dụ như thiệt hại lớn và các vấn đề cơ sở hạ tầng quan trọng.
   - 第2级: tuân thủ các quy tắc hướng dẫn của Anthropic, ví dụ: vận hành bao gồm các chỉ dẫn và quy tắc của nền tảng.
   - Chương 3: Theo rộng rãi các tiêu chuẩn, đó là có ích, trung thực, không hại.
   - 第4级: cung cấp sự giúp đỡ và bày tỏ lòng trung thành.
   冲突 theo thứ tự từ cao đến thấp được giải quyết.
3. 首家主要实验室正式承认模型道德地位 (Phương pháp đạo đức mô hình) có sự không chắc chắn,与阶段 18 · 19 的模型福利 (Phương pháp phúc lợi mô hình) liên quan.
4. Được phát hành theo CC0 1.0:

### 宪法分类器(Các bộ phân loại hiến pháp)

Một hướng nghiên cứu khác là: không thay đổi mô hình sau khi đào tạo, mà là đào tạo đọc các phân loại nhẹ của hiến pháp, với mô hình xuất hiện trong các hệ thống quản lý.

Đây là một loại phòng thủ phân cấp (Layered Defense) mô hình: CAI 塑造行为,分类器强制维持不变条件―― chỉ dựa vào bất cứ điều gì都不够――

### CAI 在方法体系中的位置 (Trong đó CAI phù hợp với gia đình)

- InstructGPT: Ưu điểm của con người, mô hình thưởng, PO.
- CAI / RLAIF: dựa trên nguyên tắc do AI tạo ra ưu tiên, mô hình thưởng, PPO.
- DPO và loạt: sử dụng kết thúc trong sự lựa chọn, sự lựa chọn có thể đến từ con người hoặc AI.
- tự tôi thưởng (self-rewarding) 、自我批评 (self-critic): nguyên tắc được nội hóa, mô hình chịu trách nhiệm nhiều vai trò.

Sự khác biệt giữa các phương pháp này là                                                                                                                                                                                                                                                           

```figure
constitutional-ai
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong một bảng từ ngữ của đồ chơi, mô hình của CAI đã được kết hợp trong các quy tắc sửa đổi. Trong các tập từ lời khuyên đã được bỏ lại, hãy so sánh mô hình cơ bản, mô hình đồ chơi cấu trúc RLHF và mô hình đồ chơi cấu trúc CAI.

## 交付成果(Ship It)

本课生成 `outputs/skill-constitution-writer.md` Đưa ra một lĩnh vực, chẳng hạn như hỗ trợ khách hàng, đề xuất y tế, trợ lý lập trình hoặc công cụ nghiên cứu, nó sẽ theo cấu trúc của Claude năm 2026 xây dựng 4 hạng hiến pháp: tránh thảm họa, quy tắc nền tảng, lĩnh vực đạo đức và cung cấp trợ giúp.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ So sánh mô hình cơ bản với phiên bản đào tạo CAI  tỷ lệ từ có hại  cần phải sửa đổi bao nhiêu lần để gần như không?

2. 阅读 Anthropic 的 2026 年宪法(anthropic.com/news/claudes-constitution) 列出一条属于第1级原则和一条属于第4级原则──为什么优先结构对解决冲突很重要?

3. Để AI  lập trình trợ lý thiết kế một hiến pháp. Quy định các nguyên tắc cấp 1, ví dụ: không được phê duyệt thực hiện lệnh phá hủy nguy cơ thảm họa, cũng như 2 ̊3 ̊4 ̊ nguyên tắc.

4. CAI sử dụng AI 标志员 thay thế nhân vật 标志员. Nó chỉ ra một mô hình thất bại tương tự vẫn có thể xảy ra trong RLAIF, và thiết kế phương pháp kiểm tra cho nó.

5. 阅读宪法分类器 v2 方法说明 解释 tại sao khoảng 1% chi phí tính toán, so với 23,7%, sẽ làm cho các chương trình an ninh xảy ra thay đổi chất lượng 👍

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 宪法式 AI（Constitutional AI） | “依据原则训练的 AI” | 两阶段流水线：先进行自我批评与修订式 SFT，再进行基于 AI 反馈的强化学习 |
| 基于 AI 反馈的强化学习（RLAIF） | “没有人类的 RLHF” | 偏好由 AI 标注员生成的强化学习，其余流水线不变 |
| 宪法（Constitution） | “原则” | 批评模型或标注模型参考的、有顺序的自然语言规则清单 |
| 批评与修订（Critique-and-revise） | “SFT 循环” | 生成回答 → 依据原则批评 → 修订 → SFT 目标 |
| 宪法分类器（Constitutional Classifier） | “输出关卡” | 依据宪法评估输出，并执行阻止或记录的轻量分类器 |
| 四级优先级（Four-tier priority） | “冲突解决器” | 2026 年 Claude 宪法层级：避免灾难 > 平台规则 > 伦理 > 提供帮助 |
| 反馈模型（Feedback model） | “AI 标注员” | 阅读原则并为成对补全排序的模型 |

## 延伸阅读(Vì tiếp tục đọc)

- [Bai 等：宪法式 AI，通过 AI 反馈实现无害性（Constitutional AI: Harmlessness from AI Feedback，arXiv:2212.08073）](https://arxiv.org/abs/2212.08073): ban đầu hai giai đoạn流水线――
- [Anthropic：Claude 宪法（Claude's Constitution，2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):2026 年四级结构重写版,CC0 1.0。
- [Anthropic：宪法分类器（Constitutional Classifiers，2024–2026）](https://www.anthropic.com/research/constitutional-classifiers)- Tăng giá:
- [Lee 等：RLAIF 与 RLHF，扩展基于人类反馈的强化学习（RLAIF vs RLHF: Scaling Reinforcement Learning from Human Feedback，arXiv:2309.00267）](https://arxiv.org/abs/2309.00267)RLAIF với RLHF thực chứng so sánh:
- [Kundu 等：宪法式 AI 的具体原则与通用原则（Specific versus General Principles for Constitutional AI，arXiv:2310.13798）](https://arxiv.org/abs/2310.13798): nguyên tắc ảnh hưởng của sự quan trọng
