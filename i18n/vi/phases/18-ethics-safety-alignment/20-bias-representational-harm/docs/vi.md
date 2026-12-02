# Sự khác biệt trong mô hình ngôn ngữ lớn và biểu hiện tổn thương trong các LLM)

> Gallegos、Rossi、Barrow、Tanjim、Kim、Dernoncourt、Yu、Zhang 和 Ahmed's basic summary of studies for 2025 include: An ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 

**Type:** Build
**Languages:** Python, TypeScript (stdlib, toy embedding-based bias probe)
**Prerequisites:** 阶段 05（词嵌入（word embeddings））、阶段 18 · 01（指令遵循（instruction following））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义 biểu hiện tổn thương và phân phối tổn thương,并 phân biệt đưa ra một ví dụ trong LLM 部署.
- 列出 Gallegos 等人 năm 2024 đề xuất ba loại chỉ số đánh giá,并分别说明 một chỉ số.
- Nói rõ giao thông tính cách giao thông), và tại sao WinoIdentity dựa trên sự không chắc chắn, đo lường tính cách công bằng có thể bù đắp các lỗ hổng trong đánh giá phân biệt phân biệt.
- Nói về 3 cơ chế nghiên cứu phân biệt có thể giải thích các phương pháp, ví dụ: giới tính thần kinh, đặc điểm SAE hoặc điều khiển đầu tập trung.

## 问题(Vấn đề)

Các bài học trước đã thảo luận về những tổn thương có chủ ý, chẳng hạn như tù và âm mưu, cũng như quản lý an ninh. Sự khác biệt là không cần ý định cũng sẽ gây ra những tổn thương, nó có thể xuất phát từ việc đào tạo phân bố dữ liệu, cách diễn tả từ và lựa chọn thiết kế tích lũy.

## 核心概念 (Phái niệm)

### 表征伤害与分配伤害(Tình diện đối với phân bổ)

- **表征伤害（Representational Harm）。**Bao gồm hình ảnh, xóa và mô tả thấp. Nếu LLM sẽ mô tả tất cả các y tá như phụ nữ, thì sẽ có biểu hiện tổn thương.
- **分配伤害（Allocational Harm）。**Chỉ số bất bình đẳng về chất lượng. Nếu LLM hệ thống cho người nộp đơn đen chỉ số thấp hơn, thì nó sẽ gây ra tổn thương phân phối.

 không giống nhau. mô hình có thể không có sự phân biệt trong biểu hiện, tức là thể hiện hình ảnh đa dạng, đồng thời có sự phân biệt trong phân phối, tức là đưa ra các đề xuất không bình đẳng.

### 三类评估指标(Ba loại đánh giá-métric,Gallegos v.v.,2024)

- **基于嵌入（Embedding-Based）。**Đối với RLHF  trước đó được đặt vào để thực hiện WEAT 式 test, đo danh tính từ và thuộc tính từ giữa thống kê quan hệ.
- **基于概率（Probability-Based）。**So sánh so với các hình ảnh phù hợp với các hình ảnh phản đối hình ảnh phản đối.
- **基于生成文本（Generated-Text-Based）。**Các nhiệm vụ tạo văn bản dưới đây được đo lường, ví dụ như简历评分、推信撰写和对话── loại đo này gần nhất với tình huống sử dụng thực tế, nhưng cũng khó khăn nhất để thực hiện.

### 交叉性(Tình giao)

Chỉ đánh giá giới tính sẽ bỏ qua sự phân biệt xuất hiện chỉ trong sự kết hợp giới tính và chủng tộc. Một số người khác năm 2025 phát hiện ra, trong các đánh giá lịch sử, GPT-4o về hình phạt phụ nữ da đen cao hơn nam giới da trắng.

WinoIdentity (COLM 2025) đã đưa ra đánh giá công bằng giao thông dựa trên sự không chắc chắn. Nó không chỉ so sánh điểm dự đoán (Point Prediction), cũng đo mô hình đối với sự không chắc chắn của kết quả có khác với nhóm giao thông.

### 机制方法(Phương pháp cơ học)

Nghiên cứu có thể giải thích trong năm 2024-2025 đã cho phép các cơ chế can thiệp chống lại sự phân biệt có thể:

- **性别神经元（Gender Neurons，Yu 与 Ananiadou，2025）。**特定MLP 神经元与性别特定行为相关的――消融 这些神经元可以降低性别差距指标,同时只支付有限的能力成本――
- **通过 SAE 分析临床种族偏差（Ahsan 与 Wallace，2025）。**Các đặc điểm của bộ lập trình tự lập sẽ phân hủy biểu hiện bên trong thành một chiều kích có thể giải thích, để có thể nhận ra và ngăn chặn các đặc điểm liên quan đến chủng tộc.
- **UniBias（Zhou 等，2024）。**Thông qua điều khiển đầu tập trung để đạt được 0 mẫu để phân định (Zero-Shot Debiasing) ◦ Một số đầu tập trung sẽ tăng độ nhạy cảm đối với các loại danh tính; sẽ giảm chúng xuống 0 hoặc tăng thêm, không cần phải điều chỉnh nhỏ hoặc giảm phân biệt.

### Đối với lĩnh vực nghiên cứu tổng thể phê bình (The Meta-Critic)

Một tổng quan trong các tài liệu bao gồm thập kỷ qua (ArXiv:2508.11067,2025) cho thấy, lĩnh vực này quan tâm quá nhiều đến sự phân biệt giới tính hai chiều, như khuyết tật, tôn giáo, tình trạng di cư và tình trạng đa ngôn ngữ.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 2021  Bài thi chính thức thảo luận về sự phân biệt và công bằng, Bài thi 22  Bài thi thảo luận về quyền riêng tư, Bài thi 23  Bài thi thảo luận về nước.

```figure
an-bias-two-harms
```

## 动手使用(Tận dụng nó)

`code/main.py` xây dựng một thám tử phân biệt đối xử của đồ chơi dựa trên nhúng: trong nhúng chung hiện tại đơn giản, đo khoảng cách giữa từ danh tính và từ thuộc tính.

## 交付成果(Ship It)

本课产 出 `outputs/skill-bias-eval.md` Đưa ra mô hình hoặc tuyên bố công bằng, nó sẽ kiểm toán đánh giá liệu nó có bao gồm ba loại chỉ số (đã được đặt vào, xác suất và tạo văn bản)  liệu nó có bao gồm tính giao thông, cũng như các cơ chế gây gián đoạn được sử dụng 

## 练习(Các bài tập)

1. 运行 `code/main.py` báo cáo về số lượng phân biệt phân biệt WEAT trong giai đoạn trước sau, giải thích tại sao chỉ số không giảm xuống còn 0.

2. Để tìm kiếm tăng cường giao thông: giới tính và sắc tộc kết hợp × nghề nghiệp và gia đình.

3. 阅读 An 等人 năm 2025 xuất bản bài báo của PNAS Nexus, chỉ ra hai hiệu ứng giao thông của báo cáo của họ, và giải thích tại sao đánh giá giới tính đơn phương sẽ bỏ lỡ chúng.

4. Yu và Ananiadou (tiếng Anh: Yu và Ananiadou) đã xác định các thần kinh giới tính.

5. Các nhà phê bình nói chung cho rằng lĩnh vực này quá tập trung vào giới tính hai.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 表征伤害（Representational Harm） | “刻板印象／抹除” | 对群体的偏颇描绘 |
| 分配伤害（Allocational Harm） | “不平等的决策” | 对群体造成有偏的物质结果 |
| 词嵌入关联测试（WEAT） | “嵌入测试” | Word Embedding Association Test；基于共现关系的偏差探针 |
| 交叉性（Intersectionality） | “组合身份效应” | 在多个身份维度交叉处产生的偏差 |
| 性别神经元（Gender Neurons） | “MLP 偏差神经元” | 激活与性别特定行为相关的特定神经元 |
| SAE 特征（SAE Feature） | “可解释维度” | 稀疏自编码器识别出的特征，可用于机制层面的偏差分析 |
| UniBias | “注意力头去偏” | 通过重新加权注意力头实现零样本去偏 |

## 延伸阅读(Vì tiếp tục đọc)

- [Gallegos 等 —《大语言模型中的偏差与公平性：综述》（arXiv:2309.00770，《计算语言学》2024）](https://arxiv.org/abs/2309.00770) 经典综述
- [An 等 — 简历评估中的交叉偏差（PNAS Nexus，2025 年 3 月）](https://academic.oup.com/pnasnexus/article/4/3/pgaf089/8111343) 五种模型的交叉性研究
- [WinoIdentity — 基于不确定性的交叉公平性（arXiv:2508.07111，COLM 2025）](https://arxiv.org/abs/2508.07111) 新基准
- [UniBias — 注意力头操控（Zhou 等，2024，ACL）](https://arxiv.org/abs/2405.20612) 零样本去偏
