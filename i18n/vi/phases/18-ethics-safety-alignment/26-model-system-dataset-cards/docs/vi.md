# 模型卡、系统卡与数据集卡(Model, System, và Dataset Card)

> 三种文档格式构成AI 透明度体系.Model Cards,Mitchell 等,2019) tương đương với các nhãn dinh dưỡng của mô hình, chứa dữ liệu đào tạo, phân tích định lượng phân tích, phân tích về tính chất và các yếu tố chú ý;Hugging Face 模型卡 chỉ có 0,3% ghi lại tính chất tính chất của người dùng: Oreamuno 等,2023) DATABETS FOR DATASETS,Gebruary 等,2018,CACM) 借鉴电子元件规范, chứa động cơ, cấu thành phần, thu thập lưu lượng, đánh dấu, phân phát và bảo trì thông tin.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, model-card + datasheet + system-card generator)
**Prerequisites:** 阶段 18 · 18（安全框架（safety frameworks））、阶段 18 · 24（监管（regulatory））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói Mitchell 等人 năm 2019 của mô hình gốc, cũng như Gebru 等人 năm 2018 của tập dữ liệu说明.
- Nói rõ quan điểm của dữ liệu, quan điểm trung ương và quan điểm nhỏ.
- Nói chi tiết hệ thống và phạm vi bao gồm từ đầu đến cuối.
- 陈述三项 20242025年发展: tự động tạo ra, chứng minh và báo cáo bền vững

## 问题(Vấn đề)

监管框架 (第 24 课) và phòng thí nghiệm an ninh chính sách (第 18 课) đều yêu cầu cung cấp tài liệu.

## 核心概念 (Phái niệm)

### 模型卡(Model Cards,Mitchell 等,2019)

Bao gồm các phần sau:
- 模型详情――
- 预期用途。
- Các yếu tố, tức là đánh giá các yếu tố về nhân khẩu học hoặc môi trường liên quan.
- Chỉ dấu:
-  đánh giá dữ liệu:
- DATA TRAINING:
- 定量分析, theo các yếu tố liên quan
- 伦理考量:
- Các ý kiến và lời khuyên:

采用问题:Oreamuno 等人 năm 2023 đối với Hugging Face 模型卡 审核发现, chỉ có 0,3%  ghi lại các chỉ số về đạo đức.

### 数据集说明书(Data Sheets for Datasets,Gebru 等,2018)

Nó lấy từ bảng quy định các bộ phận điện tử, bao gồm các phần sau:
- 动机,即为什么创建这个数据集──
- 组成,即其中包含什么──
- 收集流程,即如何汇集数据──
- 标注,如适用──
- Sử dụng, bao gồm sử dụng dự kiến, sử dụng cấm và风险.
- - Được rồi.
- 维护.

Bài luận được xuất bản vào năm 2021 trên CACM.

### 数据卡(Data Card,Pushkarna 等,Google,2022)

Nó sử dụng các phân tầng phân đoạn, có ba cấp quan sát:
- **远观层（Telescopic）。**面向非专家的高层概述──
- **中观层（Periscopic）。**面向机器学习实践者中层总览──
- **微观层（Microscopic）。**面向审计员详细特征级文档──

Các khung đối tượng biên giới có nghĩa là: người đọc khác nhau lấy thông tin khác nhau từ cùng một tài liệu.

### 系统卡(System Card)

phạm vi là kết thúc AI 系统, bao gồm mô hình, công cụ an ninh và triển khai trên các văn bản sau đây:
- Khả năng an toàn.
- 提示词注入防护──
- Số liệu kiểm tra truyền thông
- Định nghĩa với các giá trị nhân loại
- 事件响应.

Các công việc liên quan bao gồm Sidhpurwala 2024 và Meta của hệ thống cấp độ minh bạch nghiên cứu.

### 20242025 年的发展(2024-2025 Phát triển)

- **CardGen（Liu 等，2024）。**Thông qua LLM tự tạo mô hình thẻ; trên tiêu chuẩn hóa của Mitchell 2019 , tính khách quan của báo cáo cao hơn nhiều thẻ viết nhân tạo.
- **下载量相关性（Download Correlation，Liang 等，2024）。**详尽模型卡与HF下载率最高提高29% 相关,说明 áp lực áp dụng ngày nay cũng đến từ thị trường, không chỉ từ quy định.
- **Laminator（Duddu 等，2024）。**Thông qua Hardware可信执行环境 (TEE) hoặc ký hiệu mật mã học cung cấp chứng minh có thể xác minh, để mô hình có thể mang theo chứng minh của tuyên bố, chứ không chỉ là tuyên bố chính nó.
- **可持续性（Sustainability，Jouneaux 等，2025 年 7 月）。**tăng carbon, nước và năng lượng sử dụng tính toán, và xuất hiện các tiêu chuẩn ISO liên quan.
- **监管卡片（Regulatory Cards）。**欧盟人工智能法案(第 24 课)GPAI 实践守则的透明度章节要求将模型卡作为合规交付物品──

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 2425 课讨论监管与CVE层,第26 课讨论文档层.第27 课讨论训练数据管理,这是数据集说明书的上游. 第28 课讨论研究生态,卡片所引用的评估由此生态产生的评估.

```figure
an-card-scopes
```

## 动手使用(Tận dụng nó)

`code/main.py`Để triển khai các trò chơi, bạn có thể kiểm tra hình thức và so sánh 3 loại hình.

## 交付成果(Ship It)

本课产 出 `outputs/skill-card-audit.md` Đưa ra mô hình thẻ DATACET说明 hoặc hệ thống thẻ, nó sẽ kiểm toán chương bao gồm tình hình  giá trị số liệu phân nhóm, cũng như liệu có chứng minh có thể xác minh 

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ kiểm tra các thẻ được tạo ra, chỉ ra nội dung yếu, chỉ chiếm phần nội dung, và giải thích bằng chứng nào có thể lấp đầy chúng.

2. Mô hình tăng cường bao gồm hai nhóm dân số phân nhóm phân tích định lượng (第 20 课)

3. 阅读 Oreamuno 等人 năm 2023 về 0.3% 采用率研究―― 提出一个结构性修改,以提高伦理考量部分的采用率――

4. Laminator(Duddu等,2024) sử dụng TEE 提供可验证证明──设计一个携带评估结果密码学证明的模型卡字段,并说明验证者的角色──

5. Để bạn có thể viết một dự án hoặc giả định triển khai hệ thống, chú ý là hệ thống và không phải mô hình.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型卡（Model Card） | “Mitchell 卡片” | Mitchell 等人 2019 年提出的机器学习模型标准文档 |
| 数据集说明书（Datasheet） | “Gebru 说明书” | Gebru 等人 2018 年提出的数据集标准文档 |
| 数据卡（Data Card） | “Pushkarna 卡片” | Google 2022 年提出的模块化分层数据文档 |
| 系统卡（System Card） | “部署卡片” | 包含安全工具栈的端到端 AI 系统文档 |
| 边界对象（Boundary Object） | “不同读者，同一文档” | 数据卡的框架：同一文档服务多种受众 |
| 可验证证明（Verifiable Attestation） | “Laminator 证明” | 附在文档声明上的密码学或 TEE 证明 |
| 可持续性字段（Sustainability Field） | “碳／水足迹” | 2025 年开始出现的环境核算字段 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mitchell 等 —《用于模型报告的模型卡》（arXiv:1810.03993，FAT* 2019）](https://arxiv.org/abs/1810.03993) 经典模型卡
- [Gebru 等 —《数据集说明书》（CACM 2021，arXiv:1803.09010）](https://arxiv.org/abs/1803.09010) 数据集说明书论文
- [Pushkarna 等 — 数据卡（Google，2022）](https://arxiv.org/abs/2204.01075) 分层数据文档
- [Sidhpurwala 等 —《信任蓝图》（arXiv:2509.20394）](https://arxiv.org/abs/2509.20394) 系统卡的形式化
