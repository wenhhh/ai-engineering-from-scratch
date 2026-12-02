# 综合实践 04:多模态文档问答,视觉优先的 PDF、表格与图表(Capstone 04  Multimodal Document QA)

> 2026 năm Phương tuyến của câu hỏi tài liệu đã chuyển từ OCR tái xử lý văn bản trước, chuyển sang giao tiếp video ưu tiên hơn tương tác cuối cùng (Late Interaction) ――ColPali、ColQwen2.5 和 ColQwen3-omni sẽ đưa mỗi trang PDF vào hình ảnh, để giao tiếp nhiều chiều dài, để truy vấn trực tiếp tập trung vào các khối hình ảnh── trong tài chính 10-K、 bài luận khoa học và ghi chép tay, mô hình này rõ ràng tốt hơn OCR ưu tiên方案── đối với 10k trang xây dựng đến cuối dòng chảy dòng nước, và phát hành với các chương trình văn bản OCR trước đây 列 ngược lại.

**Type:** Capstone
**Languages:** Python (pipeline), TypeScript (viewer UI, retrieval scaffold)
**Prerequisites:** 阶段 4（计算机视觉）、阶段 5（自然语言处理）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P4 · P5 · P7 · P11 · P12 · P17
**Time:** 30 小时

## 问题(vấn đề)

Các doanh nghiệp có rất nhiều PDF được nhận dạng chữ quang học (OPCR) 流水线弄乱:表格旋转扫描 10-K、公式密集的科学论文、只有图像才有意义图片、手写批注――文本优先意味着丢失半信号──2026 năm方案 được thực hiện sau đó trên hình ảnh trang nguyên bản交多向检测索──ColPali(Illuin Tech) đầu tiên đưa ra,ColQwen2.5v0.2 和ColQwen3- 提高准确率──在 ViDoRe v3 上,视觉优先检查明显领先了 OCR 文本后面,且图表、表格和更手写内容差距大大──

代价是存储和延迟──ColQwen mỗi trang tạo ra khoảng 2048 图像块向量, chứ không phải là một khối lượng 1024 维向量, lượng lưu trữ ban đầu tăng lên──DocPruner(2026) có thể cắt giảm 50%, mà không có tổn thất tỷ lệ chính xác đáng đoán──You sẽ chỉ số 10k 页、 đo ViDoRe v3 nDCG@5、 trong 2s cung cấp câu trả lời, và so sánh trực tiếp với trước OCR 后文本基线──

## 概念(Concept)

后期交互 nghĩa là mỗi từ truy vấn đều có cùng với mỗi hình ảnh khối từ đánh giá, tái tạo số lượng lớn nhất của từng từ truy vấn tìm kiếm và. Không cần một khối lượng phân tích, có thể nhỏ nhất phù hợp.

回答器是视觉语言模型(Vision-Language Model,VLM),输入查询和检索出的前 k 页图像,输出附证据区域的回答,证据可为边界框或页引用;;Qwen3-VL-30B、Gemini 2.5 Pro 和 InternVL3 是2026年前沿选择;;公式和科学符号可接入Nougat、dots.ocr等 OCR 后备,作为可选文本通道;;

评估采用二维矩阵──一轴是内容类型:纯文本段落、密集表格、柱状图/折线图、手写笔记、公式──另一轴是检索方法:视觉优先后期交互、先 OCR 后文本、混合──每个单元格填写 nDCG@5 和回答准确率,报告就是交付物──

## 架构(Kiến trúc)

```
PDF -> 页面渲染器（PyMuPDF，180 DPI）
           |
           v
  ColQwen2.5-v0.2 嵌入（每页多向量，约 2048 个图像块）
           |
           +------> DocPruner 50% 压缩
           |
           v
   多向量索引（Vespa 或 Qdrant 多向量）
           |
查询 ------+----> 检索前 k 页（MaxSim）
           |
           v
  VLM 回答器：Qwen3-VL-30B | Gemini 2.5 Pro | InternVL3
    输入：查询 + 前 k 页图像 + 可选 OCR 文本
           |
           v
  回答附引用页码 + 证据区域
           |
           v
  Streamlit / Next.js 查看器：源页面上的高亮框
```

## 技术(Stack)

- 页面染:PyMuPDF(fitz),180 DPI,统一为纵向
- 后期交互模型:ColQwen2.5-v0.2 hoặc ColQwen3-omni, từ hugging face 的 vidore 团队
- 索引:带多向量字段的 Vespa、Qdrant 多向量,或带 MaxSim 的 AstraDB
- 剪枝(Pruning):DocPruner 2026 策略, giữ lại khối hình ảnh cao, nén 50% 时准确率损失 < 0,5%
- OCR 后备,针对公式 / 密集表格:dots.ocr 或 Nougat
- VLM 回答器:自托管 Qwen3-VL-30B 或托管 Gemini 2.5 Pro,InternVL3 作为后备
- 评估:ViDoRe v3 基准,多页推理使用M3DocVQA
- 查看器界面:Next.js 15, sử dụng tấm tranh phủ lớp hiển thị khu vực chứng cứ

```figure
ce-late-interaction
```

## 动手实现(Construit It)

1. **摄取。**遍历包含10K, 10k页的科学论文和扫描文档 PDF语料, sẽ được sơn mỗi trang là 1536x2048 PNG, được kéo dài `{doc_id, page_num, image_path}`

2. **嵌入。**Đối với mỗi trang hình ảnh chạy ColQwen2.5-v0.2,输出 khoảng 2048 个 128 维图像块嵌入──应用 DocPruner, giữ lại một nửa tín hiệu mạnh nhất, viết vào Vespa 多向量字段或 Qdrant 多向量──

3. **查询。**Sử dụng mã số truy vấn để nhập truy vấn được nhúng vào từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ

4. **生成。**Để trả lời câu hỏi với hình ảnh 5 trang trước, hãy chỉ sử dụng các trang được cung cấp.

5. **证据区域。**后处理答案以提交易用区域──如果VLM 输出边界框,Qwen3-VL 支持,将其作为覆盖层显示在查看器中──

6. **OCR 后备。**Đối với các trang dựa trên hình ảnh khác biệt được xác định là một phần form thi,运行 Nougat hoặc dots.ocr, sẽ nhập văn bản OCR như một đường dẫn bổ sung với hình ảnh.

7. **评估。**运行 ViDoRe v3, đo kiểm tra nDCG@5, cũng như M3DocVQA, đo nhiều trang câu trả lời xác định tỷ lệ── sử dụng cùng một语料 và máy phát hành

8. **界面。**Trước dùng Streamlit 原型, tái cấu trúc Next.js 15 生产查看器, từng trang chồng lên证据区域──

## 实际应用( Sử dụng nó)

```
$ doc-qa ask "what was the 2024 operating margin change for segment EMEA?"
[retrieve]   top-5 pages in 320ms (ColQwen2.5, MaxSim, Vespa)
[synth]      qwen3-vl-30b, 1.4s, cited (form-10k-2024, p. 88) + (..., p. 92)
answer:
  EMEA operating margin moved from 18.2% to 16.8%, a 140bp decline.
  cited: 10-K-2024.pdf p.88 (Table 4, Segment Operating Margin)
         10-K-2024.pdf p.92 (MD&A, Operating Performance)
[viewer]     open with highlighted bounding boxes overlaid on p.88 Table 4
```

## 交付成果(Ship It)

`outputs/skill-doc-qa.md`描述交付物: nhắm vào các cụm từ cụ thể 调优的视觉优先多模态文档问答系统, và ViDoRe v3 上与先前OCR 后文本基线比较.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | ViDoRe v3 / M3DocVQA 准确率 | 对比 OCR 文本基线与公开排行榜的基准结果 |
| 20 | 证据区域依据关联 | 引用区域确实包含答案片段的比例 |
| 20 | 存储与延迟工程 | DocPruner 压缩比、索引 p95、回答 p95 |
| 20 | 多页推理 | 人工标注的 100 问题多页集合上的准确率 |
| 15 | 源文档检查体验 | 查看器清晰度、覆盖层保真度、并列比较工具 |
| **100** | | |

## 练习(Các bài tập)

1. Trong cùng một ngữ cảnh so sánh ColQwen2.5-v0.2 với ColQwen3-omni──.

2. 激进剪枝嵌入, lấy 75%、90%── tìm ra điểm临界压缩, tức là ViDoRe nDCG@5 低于 OCR基线位置──

3. 构建混合方案:并行运行先 OCR 后文本和 ColQwen,通过倒数排名融合(Reciprocal Rank Fusion,RRF) 合并,再使用交叉编码器重排──混合是否优于任一单独方案?哪里帮助最大?

4. Để thay đổi Qwen3-VL-30B thành một VLM nhỏ hơn, chẳng hạn như Qwen2.5-VL-7B, đo lường tỷ lệ chính xác với đường cong chi phí USD.

5. 添加手写笔记支持──染手写语料, dùng ColQwen 嵌入并衡检索, với viết tay OCR 流水线比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late Interaction） | “ColPali 风格检索” | 查询词元独立对页面图像块评分，由 MaxSim 聚合 |
| 多向量（Multi-vector） | “逐图像块嵌入” | 每份文档有多个向量，而非一个池化向量 |
| MaxSim | “后期交互评分” | 对每个查询词元取文档向量上的最大相似度，再求和 |
| DocPruner | “图像块压缩” | 2026 年的剪枝方法，保留 50% 图像块且准确率损失可忽略 |
| ViDoRe v3 | “文档检索基准” | 2026 年衡量视觉文档检索的标准 |
| 证据区域（Evidence Region） | “引用边界框” | 源页面上用于定位答案片段的边界框 |
| OCR 后备（OCR Fallback） | “公式通道” | 公式或表格密集页面中，与视觉一起使用的文本流水线 |

## 延伸阅读(Vì tiếp tục đọc)

- [ColPali（Illuin Tech）仓库](https://github.com/illuin-tech/colpali):后期交互文档检索参考
- [ColPali 论文（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449): cơ sở phương pháp
- [Hugging Face 上的 ColQwen 系列](https://huggingface.co/vidore): Địa điểm kiểm tra có thể sử dụng trong sản xuất
- [M3DocRAG（Adobe）](https://arxiv.org/abs/2411.04952):多页多模态 RAG 基线
- [Vespa 多向量教程](https://docs.vespa.ai/en/colpali.html):服务技术参考
- [Qdrant 多向量支持](https://qdrant.tech/documentation/concepts/vectors/#multivectors):替代索引
- [AstraDB 多向量](https://docs.datastax.com/en/astra-db-serverless/databases/vector-search.html):替代托管索引
- [Nougat OCR](https://github.com/facebookresearch/nougat): hỗ trợ公式的 OCR 后备
