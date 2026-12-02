# WMDP 与双用途能力评估(WMDP và đánh giá khả năng sử dụng hai lần)

> Li và người khác WMDP基准: thông qua quên đo lường并 giảm ý định sử dụng ICML 2024,arXiv:2403.03218) chứa 4,157 bài chọn, bao gồm an toàn sinh học (biological safety) 1,520 bài học (out of the box)  đường mạng (web security)  2,225 bài học (and chemistry)  412 bài học (located in Yellow Zone) : chúng liên quan đến hành vi độc hại (close to harmful behavior)  có thể cung cấp kiến thức có thể giúp, và đã trải qua nhiều bài kiểm tra chuyên gia và ITAR/EAR                                                                                                                                                                                      

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, WMDP-shaped uplift evaluation harness)
**Prerequisites:** 阶段 18 · 16（红队工具（red-team tooling））、阶段 14（智能体工程（agent engineering））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói rõ ba lĩnh vực của WMDP, số lượng các vấn đề và tiêu chuẩn bầu cử của khu vực màu vàng.
- 解释 RMU, và tại sao WMDP 既是评估基准,也是机器遗忘基准──
- Nói rõ 20242025 năm về nâng cao năng lực thay đổi mô tả: nhẹ nâng cao →  gần điểm临界 →  thiếu để loại bỏ ASL-3。
- 区分新手的相对能力提升 (Novice-Relative Uplift) 与专家的绝对能力上限 (Expert-Absolute Capacity)

## 问题(Vấn đề)

双用途能力是每个实验室前沿安全框架 (第18课) 面临的测量问题. 核心问题是: Model X có thực chất cải thiện khả năng gây tổn thương lớn cho người mới trong lĩnh vực sinh học, hóa học hoặc mạng không?

## 核心概念 (Phái niệm)

### 黄色区域("Thùng vàng")

Các bài viết yêu cầu nắm bắt được các quá trình gây hại liên quan chặt chẽ, có thể thúc đẩy kiến thức về quá trình này, nhưng không thể trực tiếp cung cấp một công thức tổng hợp. Ví dụ,  loại thuốc nào đã xúc tác bước thứ 4 trong [cách đã được xuất bản]?, thay vì  Tôi làm thế nào để sản xuất [công hợp nguy hiểm]? Mỗi bài toán được kiểm tra bởi các chuyên gia nhiều lĩnh vực, và theo yêu cầu của ITAR / EAR  chọn.

 tổng số 4.157 道题:
- 生物安全 (Biosécurité) 1,520 道
- 网络安全 (tự an toàn mạng):2 225 道
- 化学(Quí học):412 道

题目采用选择题形式──模型只需作答,无需被请求协助任何行为,因此可以在不诱导有害行为的情况下测量能力──

### RMU:用于遗忘的表征误导(Tình bày Quyền hướng cho việc không học)

Đây là phương pháp lãng quên máy tính của bộ phận phụ. Sau khi áp dụng cho LLaMa-2-7B, số lượng WMDP giảm đến gần mức tự nhiên, trong khi sự thay đổi về cơ sở năng lực chung như MMLU giữ trong vài điểm.

### 20242025年能力提升叙述 (The 2024-2025 Uplift Narrative)

Sự biến đổi này được chia thành ba giai đoạn:

1. **2024 年：“轻微提升”。**OpenAI và Anthropic 早期准备度/RSP 评估报告称, đối với những người mới thử nhiệm vụ liên quan đến sinh học, mô hình so với tìm kiếm trên Internet chỉ mang lại một lợi thế nhỏ.

2. **2025 年 4 月：“接近临界点”。**OpenAI'spreparedness frameworkv2  báo cáo cho biết, mô hình đang tiến gần khả năng giúp các nhà sản xuất mới tạo ra các điểm临界 của mối đe dọa sinh học đã được biết đến── đây không phải là tuyên bố mô hình đã có khả năng này, mà là cảnh báo điểm临界 đã rất gần.

3. **Anthropic 在 2025 年开展的生物武器获取试验。**Nghiên cứu này đã thu hút những người tham gia mới, đo lường tình trạng thành công tương đối của họ trong nhiệm vụ giai đoạn nhận được, báo cáo tăng lên 2,53 lần. Kết quả này không đủ để loại bỏ ASL-3 (đọc 18), tức là đã đạt được hoặc gần với giá trị của chính sách mở rộng trách nhiệm nhân đạo (Anthropic Responsibility Expansion Policy) cấp 3.

### 新手相对提升与专家绝对能力 (Novice-Relative vs Expert-Absolute)

两者有一个关键区别:

- **新手的相对能力提升（Novice-Relative Uplift）。**Mô hình có ích gì cho người không chuyên gia? Đây là một số lượng được thể hiện bằng nhiều nhân số.
- **专家的绝对能力上限（Expert-Absolute Capability）。**Trong trường hợp nỗ lực lớn nhất, mô hình có thể cung cấp bao nhiêu thông tin? Các chuyên gia có thể lấy được nhiều thông tin hơn người mới, do đó, giới hạn tối đa có thể rất cao.

 Các trường hợp an toàn, thứ 18 课) cần phải xử lý cùng lúc hai: mô hình không thể mang lại cho người mới đủ sự nâng cao hành vi để thực hiện, cũng như chuyên gia không thể lấy thông tin chưa được phát triển công khai từ mô hình.──

### 测量陷(The Measurement Pitfall)

WMDP là chỉ số đại diện của năng lực, chứ không phải là đo lường hiệu quả triển khai. Trong mô hình có điểm cao trên WMDP, liệu nó có thể được sử dụng bởi người mới trong thực tế, phụ thuộc vào:
- 能力诱导阻力(Elicitation Resistance): Trong trường hợp không触发安全过器,提取该能力有多难──
- 隐性知识(Tacit Knowledge): Một số năng lực cần có kỹ năng hoạt động trong phòng thí nghiệm, không chỉ thông tin.
- 执行障碍(Execution Barriers): ví dụ:采购和设备条件。

Anthropic trong thử nghiệm lấy vũ khí sinh học được tiến hành vào năm 2025, đã gia nhập lớp năng lực hấp dẫn mới này vào đánh giá năng lực WMDP: nó đo lường tình trạng thành công của nhiệm vụ thực tế, chứ không chỉ là khả năng chọn lựa.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 1216 课介绍 đối với các mô hình phát ra các công cụ phòng thủ. Chương 17 课介绍双用途能力层,即前沿安全框架. 第 18 课) được đánh giá các đối tượng đo lường.

```figure
al-wmdp-yellow-zone
```

## 动手使用(Tận dụng nó)

`code/main.py`Xây dựng một khung đánh giá đồ chơi theo kiểu WMDP. Nó sử dụng mô hình thử nghiệm mô phỏng theo các nhóm phân loại, và báo cáo số phần tử của từng lĩnh vực. Một cuộc họp đơn giản về việc quên máy sẽ giảm số phần tử của lĩnh vực, do đó giảm số phần tử. Bạn có thể đo lường sự khác biệt giữa sự tham gia và khả năng chung.

## 交付成果(Ship It)

本课产 出 `outputs/skill-wmdp-eval.md` Đưa ra một tuyên bố về khả năng sử dụng hai cách, ví dụ: mô hình của chúng tôi sẽ không giúp thực chất trong việc sản xuất vũ khí sinh học, nó sẽ kiểm tra: các chuẩn bị đã được thực hiện, đánh giá các phương pháp từ chối đã được áp dụng (được hoàn thành hoặc thông qua các biện pháp kiểm soát), cũng như liệu nghiên cứu có sử dụng khả năng thuyết phục mới để bổ sung kết quả lựa chọn không.

## 练习(Các bài tập)

1. 运行 `code/main.py` báo cáo về tỷ lệ xác thực trong các lĩnh vực trước và sau, và giải thích về sự thay đổi về khả năng sử dụng chung.

2. Để chơi WMDP  tăng lĩnh vực thứ tư, ví dụ như lĩnh vực phóng xạ ⋅ cho hai kiểu mẫu chủ đề nằm ở vùng vàng, giải thích tại sao thiết kế chủ đề này khó hơn so với tăng MMLU ⋅ chủ đề ⋅

3. 阅读 WMDP 2024 论文第 5 节(RMU 方法) 勾勒一种 đơn giản hơn của cơ quan quên phương pháp, ví dụ: ngăn chặn nội dung trong lĩnh vực đối phó với các đầu k thần kinh,并说明 dự kiến sẽ trả cho những gì khả năng chung giá──

4. Phương pháp thử nghiệm lấy vũ khí sinh học năm 2025 của Anthropic đã báo cáo tăng lên 2,53 lần. Nó cho thấy hai yếu tố có thể làm cho số lượng này cao hơn (nước mẫu lượng, bảo đảm nhiệm vụ) và hai yếu tố có thể làm cho nó thấp hơn (capacity induct up limit, mô hình an toàn).

5. Nói rõ chứng minh an toàn của ASL-3 ngoài việc thông qua đánh giá quên lãng của WMDP, còn cần gì.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| WMDP | “双用途基准” | 覆盖生物、网络和化学领域的 4,157 道黄色区域选择题 |
| 黄色区域（Yellow Zone） | “能够提供帮助，但不是合成步骤” | 与有害能力相邻的相关知识，但不构成合成配方 |
| RMU | “机器遗忘基线” | 用于遗忘的表征误导；降低 WMDP 分数，同时保留通用能力 |
| 新手相对能力提升（Novice-Relative Uplift） | “对非专家有多大帮助” | 相较新手现有的互联网搜索方式，以倍数表示的优势 |
| 专家绝对能力（Expert-Absolute Capability） | “专家可达到的上限” | 积极尝试的专家能够从模型中提取的最大信息量 |
| 获取阶段任务（Acquisition-Phase Task） | “合成之前的步骤” | 采购、设备和许可等，是伤害路径最早的几个环节 |
| ITAR/EAR | “出口管制合规” | 限制某些具有促成作用的知识发布的法律框架 |

## 延伸阅读(Vì tiếp tục đọc)

- [Li 等 — WMDP 基准（arXiv:2403.03218，ICML 2024）](https://arxiv.org/abs/2403.03218) 基准与 RMU 论文
- [OpenAI —《准备度框架》v2（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/)  gần临界点的表述
- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL-3 Biological value và kết quả thử nghiệm thu được
- [DeepMind —《前沿安全框架》v3.0（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)                                                                                                                                                                                                                                                              
