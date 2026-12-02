# 文档与图示理解(Document and Diagram Understanding)

> 文档不是照片──PDF、科学论文、发票或手写表单单具有布局、表格、图示、脚注、页眉和语义结构,普通图像理解无法捕获这些内容──视觉语言模型(VLM) trước đây là 流水线:Tesseract 光学字符识别(OCR) + LayoutLMv3 + 表格提取启发式规则──VLM 浪潮使用直接输出结构化标记的免它:Donut(2022) ‧Nougat(2023) ‧DocLLM(2023) ⋅2026年,前沿做法就是将页面图像以2576px 原生分辨率输入 Claude Opus 4.7,解标结构化随之而出──获得输出输出文件的三个时间的输出文件.

**Type:** Build
**Languages:** Python（标准库，布局感知文档解析器骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 5（自然语言处理）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释文档 AI của ba thời đại:OCR 流水线、免 OCR、VLM 原生。
- Mô tả LayoutLMv3 của ba loại nhập lưu:文本、布局(边界框)、图像块,以及统一掩码──
- 比较 Donut(免 OCR,图像 → 标记)、Nougat(科学论文 → LaTeX)、DocLLM(布局感知生成式)、PaliGemma 2(VLM 原生)。
- Để làm việc mới (?? 发票,科学论文,手写表单,中文收据)

## 问题(Vấn đề)

 hiểu được PDF này  hơn trông khó hơn. Thông tin có trong:

- 文本内容(90% 的信号)
- 布局(页眉、脚注、侧、双格式)
- 表格(行、列、合并单元格)
- 图片与图片──
- - Tôi đã viết rất nhiều.
- 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排文 字体

OCR ban đầu chỉ xuất bản văn bản, mất phần còn lại của thông tin.

## 概念(The Concept)

### 时代 1:OCR 流水线,2021 年前(Era 1  đường ống OCR (trước năm 2021))

经典技术:

1. PDF → Mỗi trang một张图像──
2. Tesseract (hoặc OCR thương mại) 提取文本及逐词边界框
3. 布局分析器识别块 (đơn  眉 表格 段落)
4. 表格结构识别器解析表格──
5. 领域规则 + 正则表达式提取字段──

适用于 rõ ràng in ấn văn bản. 遇到手写,倾斜扫描,复杂表格和非英语文字就容易失效.

### TrOCR(2021)

TrOCR(Li 等人,arXiv:2109.10282) sử dụng các bộ đổi bộ lập trình- giải mã được đào tạo trên hình ảnh văn bản thực tế để thay thế Tesseract 经典的卷积神经网络与连接时序分类(CNN-CTC) cấu trúc。 Trong viết tay và nhiều ngôn ngữ văn bản trên rõ ràng chiến thắng;; vẫn là dòng chảy dòng chảy(先检测器,再 TrOCR,再布局), nhưng OCR bước được cải thiện đáng kể。

### 时代 2: miễn OCR,2022-2023 年(Era 2  miễn OCR (2022-2023))

Nhóm đầu tiên miễn phí OCR mô hình đề xuất: hoàn toàn nhảy qua kiểm tra, trực tiếp sẽ hình ảnh mô hình được chiếu đến cấu trúc đầu ra.

Kim 等人, arXiv:
- 编码器-解码器变换器,编码器为Swin-B──
- 表单理解输出 JSON,摘要输出 Markdown,也可输出任何任务专属模式──
- Không có OCR, không có phân tích, không kiểm tra.

Nougat: Blecher 等人, arXiv:
- 专门在科学论文上训练──
- 输出 LaTeX / Markdown
- 处理公式、多布局、图片──
- Mỗi bộ phân tích archiv đều được sử dụng để tạo mô hình.

Đây là mô hình chuyên dụng, không phải mô hình chung.

### LayoutLMv3(2022)

Đây là một đường khác. LayoutLMv3(Huang 等人,arXiv:2204.08387) giữ OCR, nhưng加入布局理解:

- 三种输入流:OCR 文本词元、逐词元二维边界框、图像块──
- Đối với 3 mô hình thống nhất sử dụng ẩn bài tập mục tiêu:
- 下游任务:分类、实体提取、表格问答──

LayoutLMv3 là dựa trên hiểu biết tài liệu OCR 峰;;擅长表单和发票;;需要上游 OCR;; đạt được tỷ lệ xác thực tốt nhất trước khi xuất hiện trên cơ sở tài liệu tiêu chuẩn hóa VLM;;

### DocLLM(2023)

DocLLM(Wang 等人,arXiv:2401.00908, được đệ trình vào ngày 31 tháng 12 năm 2023, vì vậy số liệu được đưa ra vào tháng 1 năm 2024) là LayoutLM của tạo thành gần gũi.

### 时代 3:VLM 原生,2024 年起(Era 3  VLM-native (2024+))

Năm 2024, VLM đã đủ tốt, có thể hoàn toàn thay thế dòng nước.

- LLaVA-NeXT's 336 分块任意分辨率 (任意分辨率)
- Qwen2.5-VL 动态分辨率原生处理 2048+ 像素。
- Claude Opus 4.7 支持 2576px 文档。
- PaliGemma 2(2024 年 12 月) đặc biệt dành cho các bài tập văn bản và viết tay.

Sự khác biệt giữa VLM nguyên sinh và OCR dòng nước giảm nhanh chóng. Đến năm 2026, VLM nguyên sinh trong các khía cạnh sau đây:

- 场景文字(手写 + 印刷,混合文字系统)
- 带合并单元格的复杂表格──
- 嵌入文中数学公式──
- 带文本标注的图片──

OCR 流水线 vẫn còn trong các khía cạnh sau đây:

- Lượng lớn, tải trọng công việc quét sạch, mỗi trang chậm rất quan trọng.
- 流水线可靠性 (), sự cố xác định (), và VLM (幻觉)
- 要求可审计 OCR 输出受监管环境──

### Claude 4.7 / GPT-5 前沿 ((The Claude 4.7 / GPT-5 biên giới)

Trong 2576 像素原生输入下, tiền tuyến VLM của văn bản hiểu biết chính xác tỷ lệ gần với con người.

- DocVQA:Claude 4.7 约 95.1,PaliGemma 2 约 88.4,Nougat 约 77.3,流水线 LayoutLMv3 约 83。
- ChartQA:Claude 4.7 约 92.2,GPT-4V 约 78──
- VisualMRC:Claude 4.7 约 94。

Sự khác biệt trong mô hình nguồn đóng chính là độ phân giải bản thân và cơ sở mô hình ngôn ngữ lớn (LLM) quy mô: 7B mô hình mở đã bị rơi sau vài phút, nhưng đang theo đuổi:

### 数学公式与 LaTeX 输出(Các phương trình toán học và kết quả LaTeX)

Các nghiên cứu khoa học cần một công thức chính xác LaTeX 输出──Nougat được đào tạo cho điều này.

对于2026年的科学论文流水线:先用 Nougat 处理 PDF,再用 VLM 处理难页──

### 手写(Tác bằng tay)

Đây vẫn là nhiệm vụ nhỏ khó khăn nhất. Trong việc in ấn và viết tay kết hợp nội dung.

### 2026 年配方(2026 công thức)

Đối với các dự án AI mới:

- Lượng lớn đơn giản: LayoutLMv3 + quy tắc, hiệu quả chi phí cao
- 混合文档(科学 + 手写 + 表单):VLM 原生(PaliGemma 2 hoặc Qwen2.5-VL)
- 完整 arXiv 摄取:Nougat 处理数学,VLM 处理图片。
- 监管场景:OCR 流水线 + VLM 验证器进行交叉核对──

```figure
mm-doc-layout
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 简化的布局感知分词器:给定(文本、边界框) 对,生成 LayoutLMv3 风格输入。
- Donut 风格任务模式生成器:表单的 JSON 模板。
- So sánh OCR 流水线、Donut、Nougat 和 VLM nguyên bản mỗi trang từ元预算。

## 交付成果(Ship It)

本课产 出 `outputs/skill-document-ai-stack-picker.md`                                                                                                                                                                                                                                                              

## 练习(Các bài tập)

1. 项目每天处理10M 张发票――哪一技术能在不损准率的情况下最小化每页成本?

2. Tại sao LayoutLMv3 trên bảng đơn trả lời tốt hơn CLIP VLM, nhưng yếu hơn trên kịch bản?

3. Nougat 生成 LaTeX── đề xuất một VLM 原生输出在 LaTeX 保真度上优于 Nougat 的测试案例, cũng như một Nougat 胜出的案例──

4. 阅读 PaliGemma 2 论文(Google,2024) ―― So với PaliGemma 1, có những dữ liệu đào tạo quan trọng nào được cải tiến để tăng tỷ lệ xác thực tài liệu?

5. 设计满足监管要求的混合方案:OCR 流水线为主,VLM 为辅进行交叉核对.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OCR 流水线（OCR pipeline） | “Tesseract 风格” | 分阶段技术栈：检测 -> OCR -> 布局 -> 规则；确定性强，但脆弱 |
| 免 OCR（OCR-free） | “Donut 风格” | 跳过显式 OCR、直接从图像到输出的单个变换器模型 |
| 布局感知（Layout-aware） | “LayoutLM” | 输入包含逐词元边界框坐标；跨模态统一掩码 |
| VLM 原生（VLM-native） | “前沿 VLM” | 直接将高分辨率页面图像输入 Claude/GPT/Qwen VLM；无流水线 |
| DocVQA | “文档基准” | 文档视觉问答标准；被引用最多的分数 |
| 标记输出（Markup output） | “LaTeX / MD” | 用结构化输出格式替代自由文本，使下游自动化成为可能 |

## 延伸阅读(Vì tiếp tục đọc)

- [Li 等人：TrOCR（arXiv:2109.10282）](https://arxiv.org/abs/2109.10282)
- [Blecher 等人：Nougat（arXiv:2308.13418）](https://arxiv.org/abs/2308.13418)
- [Huang 等人：LayoutLMv3（arXiv:2204.08387）](https://arxiv.org/abs/2204.08387)
- [Kim 等人：Donut（arXiv:2111.15664）](https://arxiv.org/abs/2111.15664)
- [Wang 等人：DocLLM（arXiv:2401.00908）](https://arxiv.org/abs/2401.00908)
