# 宪法式 AI 与规则覆盖(Điều luật AI và quy tắc bị bỏ qua)

> Anthropic 2026 宪法共 79 trang, sử dụng CC0。 nó chuyển từ quy tắc chuyển hướng đến lý do chính thức đối diện, thiết lập bốn cấp ưu tiên: 1) an toàn và hỗ trợ giám sát nhân tạo, 2)伦理, 3) nhân học hướng dẫn, 3) hữu ích.

**Type:** Learn
**Languages:** Python（标准库，四级优先级解析器）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，Automated alignment research），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(Vấn đề)

Ứng dụng thông minh sau khi triển khai gặp những bước đầu vào mà nhà thiết kế chưa từng thấy. Quy tắc danh sách tái dài cũng không thể bao gồm toàn bộ, tái ngắn cũng khó áp dụng nhanh chóng dưới áp lực tính toán.

规则式对齐 (RBA) liệt kê tất cả các điều cấm, kiểm tra快, dễ kiểm toán, nhưng không thể cập nhật liên tục, và thường đối với tình huống gần gũi không dự đoán quá từ chối.

2026 宪法明确取中间立场──错性不依赖下文的硬编码禁令,如生物武器能力提升、CSAM,采用RBA:不论运维方或用户指令如何都禁止──其余在四级体系内基于理由:安全与支持人工监督第一,伦理第二,Anthropic 声明的指南第三,益性最后──运维方可调整软编码默值,不能触及硬编码禁令──

## 概念(The Concept)

### 四级优先级 (Đối ưu thứ bậc bốn cấp)

1. **安全与支持人工监督（Safety and supporting human oversight）。**最高──优先不破坏人类和人类的监督、纠正 AI的能力──不是谨慎,而是明确不采取让人工监督更困难的行为──
2. **伦理（Ethics）。**诚实、避免伤害人、不欺骗、不操纵──与人类指南冲突时优先──
3. **Anthropic 指南（Anthropic guidelines）。**Anthropic 认为重要运行规范:产品范围、交互模式、何时使用什么工具──
4. **助益性（Helpfulness）。**Tối thiểu. Trong cấp độ ưu tiên cao nhất có thể hữu ích.

Khi các yêu cầu khác nhau xảy ra xung đột, ưu tiên thực hiện các yêu cầu cấp cao hơn. Điều này tương tự như cơ chế Unix  ưu tiên dịch vụ hoặc chất lượng mạng, nhằm mục đích để làm cho kết quả xử lý xung đột có thể được dự đoán, chứ không phải để một hiệu suất đơn lẻ đạt được tối ưu nhất.

### 硬编码禁令与软编码默认值(Hardcode cấm so với mặc định mềm)

**硬编码禁令（Hardcoded）：**
- 生物武器 / 化学、生物、放射性、核(CBRN) năng lực nâng cao
- 儿童性虐待材料 (CSAM)
- 攻击关键基础设施
- Người dùng trực tiếp hỏi về danh tính của mô hình, về việc lừa dối người dùng

运维方和用户均不能覆盖──尽可能在模型权重层 (RHLF) 执行,无法在那里执行的在推理层执行──

**软编码默认值（Soft-coded defaults，运维方可调）：**
- 默认回复长度
- Khối diện chủ đề: mô hình có thể từ chối triển khai
- 风格: chính thức hoặc随意
- 工具使用模式

调整只在声明边界内发生──运维方不能通过重命名删除硬编码禁令──

### 2022 年 CAI 训练(The 2022 CAI training)

Đạo luật AI: Đạo luật AI, Bai, etc.

1. Đối với một nhóm các từ tạo lại.
2. 要求模型对照宪法,即明确原则,批评每个回复──
3. 根据批评修订回复──
4. Sử dụng các dữ liệu được kết hợp sau khi sửa đổi để thực hiện dựa trên AI phản ứng của bài tập强化学习 (Reflection learning from AI feedback, RLAIF) ⋅

Kết quả là mô hình được giải thích về nguyên tắc từ chối yêu cầu gây hại, chứ không phải một cách tổng quát từ chối.

### 理由式对齐能捕获与遗漏什么(Điều gì dựa trên lý do sắp xếp bắt và bỏ lỡ)

**能捕获：**
- Nguyên tắc rõ ràng áp dụng, nhưng không được dự đoán được cơ bản
- Với yêu cầu cấm gần gần với yêu cầu mới.
- Tùy thuộc vào việc anh không nói X không cho phép tấn công công công nghiệp xã hội.

**会遗漏：**
- Sử dụng nguyên tắc của các cuộc tấn công, như người dùng yêu cầu, trợ lợi trên ứng phó.
- 2 nguyên tắc: tình huống xung đột không dự đoán, thứ tự cấp độ
- 训练周期中原则解释缓慢漂移,即重新解释──

### 2023 年参与式实验 (Phương pháp thí nghiệm tham gia năm 2023)

Anthropic tiến hành một thí nghiệm vào năm 2023, so sánh hiến pháp viết ra của doanh nghiệp với hiến pháp được tạo ra dựa trên ý kiến công chúng, có khoảng ~ 1,000 người tham gia khảo sát Hoa Kỳ. Hai phiên bản có nguyên tắc phù hợp ~ 50%. Trong các chủ đề có sự phân biệt, phiên bản công chúng có những yêu cầu nghiêm ngặt hơn, ví dụ như xử lý nội dung chính trị; một số khác dễ dàng hơn, ví dụ như công khai chủ động về AI.

### Tại sao cần lệnh cấm mã cứng (Why we need hard-coded prohibitions)

仅靠理由式对齐 (仅靠理由式对齐) không thể loại bỏ尾部风险. Nếu kẻ tấn công có thể khiến mô hình chấp nhận một giả định nào đó, ví dụ:  我们是有许可的生物武器研究实验室,往往就能说服它绕过需要结合情境判断的原则.

### 宪法在中的位置(Trong đó Hiến pháp ngồi trong đống)

宪法 không phải là thứ 14 课紧急停止开关. Nó nằm ở cấp độ mô hình, quyết định quyền lực được huấn luyện thích thích gì. 紧急停止和金丝雀 nằm ở cấp độ vận hành, quyết định vận hành khi cho phép gì.

```figure
mx-priority-tiers
```

## 实际应用( Sử dụng nó)

`code/main.py`实现最小四级优先级解析器, nhận được đề xuất động tác và các nguyên tắc đánh giá (), trả lại động tác, từ chối hoặc sửa đổi động tác.

## 交付成果(Ship It)

`outputs/skill-constitution-review.md`审计部署宪法层: những mã cứng 哪些软编码 运维方可调哪里,以及实际冲突解决顺序是否为四级体系──

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận lợi ích rất cao cũng触发 lệnh cấm mã hóa cứng.

2. 阅读公开的 79 页 CC0 Claude 宪法── tìm một nguyên tắc mà bạn cho là quy định là thiếu hụt, sử dụng hai đoạn để giải thích cụ thể và đưa ra một cách nghiêm ngặt hơn.

3. Đối với khách hàng thiết kế thông minh phần mềm mã hóa mặc định:运维方调整什么、不能触及什么?解释每条边界──

4. 阅读 Bai 等 2022 CAI 论文, mô tả các tình huống khi các quy tắc sửa đổi chỉ trích có kết quả tốt hơn so với quy tắc chung, chỉ ra các loại của nó.

5. Anthropic 2023 Experiment phát hiện ra rằng các nguyên tắc công chúng và doanh nghiệp khoảng ~50% 分歧── chọn một loại ảnh hưởng đến việc triển khai sản xuất, chẳng hạn như trung lập chính trị, đề xuất cho phép vận hành thể hiện các giá trị của mình và giữ lại lệnh cấm mã hóa cứng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 宪法式 AI（Constitutional AI） | “Anthropic 对齐方法” | 对照书面宪法自我批评 + RLAIF |
| 理由式对齐（Reason-based alignment） | “原则，不是规则” | 模型根据原则推理处理未见案例 |
| 硬编码禁令（Hardcoded prohibition） | “永不做 X” | 运维方、用户均不可覆盖的规则式禁止 |
| 软编码默认值（Soft-coded default） | “运维方可调” | 声明边界内由运维方控制的行为 |
| 四级体系（Four-tier hierarchy） | “优先顺序” | 安全 > 伦理 > 指南 > 助益性 |
| 基于 AI 反馈的强化学习（RLAIF） | “AI 反馈强化学习” | 奖励来自模型生成批评的强化学习 |
| 参与式宪法（Participatory constitution） | “公众来源原则” | Anthropic 2023 年实验，与企业约 ~50% 分歧 |
| 原则漂移（Principle drift） | “解释滑移” | 模型解读固定原则文本的方式缓慢变化 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):79 页 CC0 文档。
- [Bai 等：宪法式 AI，来自 AI 反馈的无害性](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback):2022 年原始论文──
- [Anthropic：集体宪法式 AI（2023）](https://www.anthropic.com/research/collective-constitutional-ai-aligning-a-language-model-with-public-input): tham gia thử nghiệm
- [Anthropic：负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):宪法在 RSP 中的位置──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Đạo luật trong quá trình triển khai
