# 可扩展监督与弱到强泛化 (Sự giám sát có thể mở rộng và tổng quát yếu đến mạnh)

> Burns 等人(OpenAI Superalignment,弱到强泛化,Weak-to-Strong Generalization,2023) đã đưa ra một thiết lập nghiên cứu đại diện về vấn đề siêu đối齐(Superalignment: sử dụng các mô hình tạo ra các nhãn hiệu nhỏ调强模型。 Nếu mô hình mạnh có thể được phổ biến chính xác từ giám sát yếu kém không hoàn hảo, phương pháp đối齐 hiện tại của thước đo năng lực con người sẽ có thể mở rộng sang hệ thống siêu nhân.

**Type:** Learn
**Languages:** Python (stdlib, W2SG gap simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 18 · 10（AI 控制（AI Control））、阶段 09（强化学习基础（RL foundations））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义可扩展监督和弱到强泛化,并 giải thích cách thức bổ sung chúng.
- mô tả Burns 等人 năm 2023 của thiết lập thí nghiệm, tức sử dụng GPT-2 标签微调 GPT-4。
- 解释 hiệu suất khoảng cách phục hồi tỷ lệ:
- Nói ra ba cơ chế giám sát có thể mở rộng chính, đó là luận án, chuyển tiếp giải thưởng xây dựng và phân tích nhiệm vụ,并分别说明 một ưu điểm.

## 问题(Vấn đề)

Cho đến nay, mỗi loại đối tác kỹ thuật trong giai đoạn 18 đều giả định rằng giám sát viên có thể đánh giá hành vi mô hình. Khi mô hình vượt quá khả năng của con người, giám sát viên trở thành một phần yếu.

Burns 等人 sẽ chuyển nó thành thiết lập thực tế có thể vận hành: sử dụng mô hình yếu giám sát mô hình mạnh, mô hình mạnh đo giữ được bao nhiêu năng lực dưới sự giám sát yếu. Đây không phải là giải pháp siêu phù hợp, mà là để chúng ta có thể đo lường các chỉ số đại diện của tiến bộ.

## 概念(The Concept)

### W2SG:Burns etc. người thiết lập

- 弱模型:GPT-2 级别──
- 强模型:GPT-4 级别──
- 目标:强模型 GPT-4 在任务上的能力上限──

步骤:
1. 获取弱模型在任务上的零样本(Zero-shot)预测──
2. Trong mô hình yếu ớt ấu hiệu dữ liệu trên mô hình mạnh ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt ớt    ớt                                                                                                                                                              
3. 测微调后强模型的准确率──

基线包括 weak model chính xác, cũng như các mô hình mạnh trên trong tiêu chuẩn vàng nhãn giám sát.

差距指标为性能差距恢复率 (PGR) = (được điều chỉnh tốt - yếu) / (lầu trời - yếu) ――PGR 为表示 1.0弱监督完全弥补差距;PGR 为 0表示弱监督没有帮助──

### Burns 等人的实证发现 ((Burns et al.

Trong các nhiệm vụ xây dựng và trao thưởng, PGR luôn luôn đúng: Mô hình mạnh có thể phổ biến, vượt quá sai lầm của giám sát viên.

Những hạn chế bị bỏng 等人指出的限制:
- Sự khác biệt yếu mạnh ở đây là sự khác biệt khả năng, chứ không phải đối với sự khác biệt. Mô hình yếu đã được đối chiếu; mô hình siêu nhân thực sự có thể được đối chiếu bởi con người, nhưng sự khác biệt khả năng của cả hai là rất lớn.
- Sự phổ biến của mô hình mạnh có thể nhiều hơn là từ những nhiệm vụ trước, thay vì phục hồi ý định thực sự.
- 诱发强模型的潜在知识才是真正的问题, PGR 测量是一种具体实验实现.

### 可扩展监督的三种机制(Sự giám sát có thể mở rộng: ba cơ chế)

- **辩论（Debate，Irving 等，2018）。**Hai trường hợp U là đối lập lập luận, đánh giá yếu đưa ra quyết định. giả thuyết là: tìm thấy câu trả lời thực sự đáng tin cậy, dễ dàng hơn tìm thấy câu trả lời sai lầm đáng tin cậy.
- **递归奖励建模（Recursive Reward Modeling，Leike 等，2018）。**U  giúp người đào tạo U + 1 奖励模型── giám sát viên thực tế khả năng cùng với mô hình khả năng tăng lên──
- **任务分解（Task Decomposition，Christiano、Shlegeris、Amodei，2018）。**递归地将困难任务分解成可由人类检查的子任务――

Mỗi cơ chế đều đưa ra giả định về sự kết hợp của cấu trúc nhiệm vụ hoặc các thành phần trung gian.

### Tại sao giám sát có thể mở rộng với W2SG 互补( Tại sao giám sát có thể mở rộng và W2SG là bổ sung)

可扩展监督提高监督者实际提供的信号质量──
W2SG 则弥补 bất kỳ sự khác biệt trong tín hiệu không hoàn hảo nào mà giám sát viên có thể cung cấp.

Lần khác 辩论有助于弱到强泛化(Debate Helps Weak-to-Strong Generalization,arXiv:2501.13124) sẽ kết hợp hai:

### 组织变动(The organizational drama)

Jan Leike  rời khỏi OpenAI  tham gia vào Anthropic 后,OpenAI's Super alignment 团队 vào năm 2024 5 月解散。可扩展监督、W2SG 和自动化对齐研究等方向, tiếp tục tiến bộ trong Anthropic 及学术实验室, bao gồm MATS(第 28 课)、Redwood(第 10 课)、Apollo(第 8 课) và METR(第 28 课)。 cấu trúc tổ chức đã thay đổi, các vấn đề nghiên cứu không thay đổi。

### Trong giai đoạn 18 ở vị trí của mình, nơi đây phù hợp với giai đoạn 18.

Chương 610  Bài học mô tả các mối đe dọa và phòng thủ theo giả thuyết không thể tin được của U. Chương 11  Bài học cải tiến chủ động: để giám sát viên đủ mạnh, có thể xác minh sự đối diện của U. Chương 12  16  Bài học sau đó chuyển sang các công cụ thực tế để đánh giá chống lại.

```figure
scalable-oversight
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong nhiệm vụ tổng hợp mô phỏng W2SG 微调. tỷ lệ xác định của máy đánh dấu yếu là 70%, có sai cấu trúc; mô hình mạnh được giới hạn trong khả năng dưới nhãn tiêu chuẩn vàng là 95%.

## 交付成果(Ship It)

本课生成 `outputs/skill-w2sg-pgr.md` Đưa ra mô tả thiết lập giám sát, nó sẽ nhận ra giám sát viên yếu, mô hình mạnh và chất lượng giám sát,并计算或要求提供 PGR.

## 练习(Các bài tập)

1. 运行 `code/main.py` báo cáo độ chính xác yếu = 0.60、0.70、0.80 时 PGR, giải thích hình dạng đường cong PGR 

2.  sửa đổi các nhãn yếu, làm cho nó có sai lầm cấu trúc, ví dụ: trong một loại nhập cụ thể, luôn có lỗi.

3. 阅读 Burns 等人 2023 论文 第 4.3 节的 NLP 任务──复现置信度辅助损失的直觉: Khi mô hình mạnh hơn các标签 yếu hơn thì ai chiếm ưu thế?

4. Để thiết kế nhiệm vụ kỹ thuật phần mềm kết hợp tranh luận và giao ước giám sát có thể mở rộng phân tích nhiệm vụ.

5. Nói rõ chứng minh là chứng minh giả mạo  yếu đến mạnh mẽ là chủ đề của các con đường có thể thực hiện được đối với siêu đối xứng                                                                                                                                                                                                                                               

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩展监督（Scalable oversight） | “让监督者更强” | 提高监督者评估更强模型能力的机制 |
| 弱到强泛化（W2SG） | “弱者监督强者” | 在弱标签上微调强模型，并测量恢复的能力 |
| 性能差距恢复率（PGR） | “恢复的性能差距” | (fine-tuned - weak) / (ceiling - weak)；1.0 表示完全弥补，0 表示无帮助 |
| 辩论（Debate） | “两个 U 实例争辩” | 弱评判者在两个 U 辩护者之间作出选择的可扩展监督机制 |
| 递归奖励建模（RRM） | “递归奖励建模” | U 帮助训练 U+1 的奖励模型，监督者能力跟随 U |
| 任务分解（Task decomposition） | “由人类检查的子任务” | 递归地将困难任务拆成可由人类验证的子任务 |
| 超级对齐（Superalignment） | “对齐超人 AI” | 研究如何对齐人类无法直接评估的模型 |

## 延伸阅读(Vì tiếp tục đọc)

- [Burns 等：弱到强泛化（Weak-to-Strong Generalization，OpenAI 2023）](https://openai.com/index/weak-to-strong-generalization/): W2SG 论文──
- [Irving、Christiano、Amodei：通过辩论实现 AI 安全（AI safety via debate，arXiv:1805.00899）](https://arxiv.org/abs/1805.00899): cơ chế tranh luận
- [Leike 等：通过奖励建模实现可扩展智能体对齐（Scalable agent alignment via reward modeling，arXiv:1811.07871）](https://arxiv.org/abs/1811.07871):递归奖励建模──
- [Khan 等：与更有说服力的大语言模型辩论会带来更真实的答案（Debating with More Persuasive LLMs Leads to More Truthful Answers，arXiv:2402.06782）](https://arxiv.org/abs/2402.06782):2024 về những nhà tranh luận mạnh mẽ hơn
- [Lang 等：辩论有助于弱到强泛化（Debate Helps Weak-to-Strong Generalization，arXiv:2501.13124）](https://arxiv.org/abs/2501.13124):2025 将辩论与W2SG 结合的研究──
