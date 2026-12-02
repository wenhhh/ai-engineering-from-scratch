# ColPali 与视觉原生文档检索增强生成(ColPali và Vision-Native Document RAG)

> 传统检索增强生成(RAG) sẽ phân tích PDF thành văn bản、切断块、嵌入这些块并存储向量──每一步都会丢失信号:OCR 丢失图表数据,分块断表格行,文本嵌入忽略图片──ColPali(Faysse 等人,2024 年 7 月) đưa ra câu hỏi đơn giản hơn: tại sao lại cần rút văn bản? trực tiếp thông qua PaliGemma 嵌入页面图像, sử dụng ColBERT 风格后期交互Late tương tác) kiểm tra, lưu trữ tất cả các văn bản mang theo 图片、字体与格式课程──已发表准则信号: trên các văn bản về sự giàu có, kết thúc đến kết thúc tỷ lệ准则 của văn bản RAG 20-40% 高索G QQQQS Col2S Col2S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S S  S S  S S                                                                    

**Type:** Build
**Languages:** Python（标准库，多向量索引器 + MaxSim 评分器）, TypeScript
**Prerequisites:** 阶段 11（LLM 工程：RAG 基础），阶段 12 · 05（LLaVA）
**Time:** ~180 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释双编码器检索(每个文档一个向量) 与后期交互检索(每个文档多个向量) 的区别──
- Mô tả tính toán tương tự lớn nhất của ColBERT, cũng như cách ColPali đưa nó từ văn bản word元 quảng bá đến hình ảnh khối.
- 构建微型类型 ColPali 索引器:页面 → 图像块嵌入 → 对查询词嵌入执行 MaxSim → 前 k 个页面──
- Trong trường hợp sử dụng báo cáo tài chính, so sánh ColPali + Qwen2.5-VL 生成器与文本 RAG + GPT-4──

## 问题(Vấn đề)

Đối với PDF sử dụng văn bản RAG sẽ bỏ rơi phần lớn nội dung tài liệu.

文本 RAG 流水线:

1. PDF → 通过OCR / pdftotext 得到文本。
2. 文本 → 300-500 词元分块。
3. 分块 → 双编码器嵌入(一个向量) 』
4. User query → 嵌入 → 余弦相似度 → 前 k 个分块。
5. 分块 + 查询 → 大语言模型 (Làm bài học)

5 bước bị mất tích: hình ảnh không được bắt, hình ảnh bị chia cắt, nhiều trang bị được phẳng, hình ảnh bị đánh dấu biến mất.

Giải pháp của ColPali: nhảy qua OCR, trực tiếp nhúng vào hình ảnh trang. Sử dụng ColBERT 风格的后期交互检查, để mô hình trong truy vấn có thể chú ý đến các khối hình ảnh nhỏ.

## 概念(The Concept)

### ColBERT(2020)

ColBERT(Khattab 和 Zaharia,arXiv:2004.12832) là một phương pháp kiểm tra văn bản.

- 查询词元获得各自嵌入($N_q$个向量) ⋅
- 文档词元获得嵌入($N_d$个向量, thường缓存)
- 分数 = Đối với mỗi từ truy vấn lấy sự tương tự lớn nhất của nó với từ văn bản, truy vấn lại:$\sum_i \max_j \cos(q_i, d_j)$

Đây là MaxSim 运算. Mỗi từ truy vấn được chọn để phù hợp nhất với các từ văn bản.

优点:召回率高,处理词项级语义──缺点:每个文档有 $N_d$个向量, lưu trữ đắt tiền

### ColPali(ColPali)

ColPali(Faysse 等人,arXiv:2407.01449) sẽ sử dụng ColBERT 模式 để sử dụng hình ảnh

- Mỗi trang bởi PaliGemma(ViT + 语言)编码为图像块嵌入: mỗi trang $N_p$个向量.
- Mỗi người dùng truy vấn (文本)编码为查询词元嵌入:$N_q$个向量.
- 分数 = $\sum_i \max_j \cos(q_i, p_j)$, tức là để thực hiện các từ văn bản truy vấn và các trang hình ảnh khối MaxSim.
- 根据总分检索前 k 个页面──

文档摄取时: dùng PaliGemma 嵌入每页, lưu trữ tất cả các hình ảnh khối 嵌入──查询时:嵌入查询词元,对全部已存储页面嵌入计算MaxSim,返回前 k个页面──

优点: trên các tài liệu về hình ảnh phong phú, kết thúc biểu hiện cao hơn văn bản RAG 20-40%── mỗi khối khối hình ảnh lấy khối lượng lấy lại cấu trúc và nội dung của địa phương──

缺点: mỗi trang$N_p$个图像块 × 4 字节浮点数 × $D$维向量, lưu trữ tăng trưởng nhanh chóng.

### ColQwen2 và ColSmol

ColQwen2(illuin-tech,2024-2025) sẽ PaliGemma 换 thành Qwen2-VL。基础编码器更好,检索也更好。

ColSmol là một biến thể quy mô nhỏ của cảnh bản địa / 边缘.

### VisRAG(VisRAG)

VisRAG(Yu 等人,arXiv:2410.10594) là một biến thể khác: không phải đối với khối hình ảnh thực hiện MaxSim, mà trước tiên sử dụng VLM sẽ phân tích mỗi trang thành một khối lượng đơn, tiếp tục thực hiện kiểm tra bộ lập trình đôi.

质量与成本的权衡:质量优先选 ColPali,规模优先选 VisRAG。

### M3DocRAG(M3DocRAG)

M3DocRAG(Cho 等人,arXiv:2411.04952) sẽ đa hình thức kiểm tra mở rộng đến nhiều trang, đa tài liệu

### ViDoRe:基准(ViDoRe  điểm tham chiếu)

Đây là bộ phận của ColPali, tức là đánh giá kiểm tra tài liệu thị giác (Visual Document Retrieval Evaluation) ⋅ nhiệm vụ bao gồm báo cáo tài chính, nghiên cứu khoa học, tài liệu hành chính, hồ sơ y tế và sách.

ColPali-v1 trên ViDoRe trên nDCG@5 khoảng 80%; trên cùng tài liệu văn bản RAG khoảng 50-60%。

### 端到端 RAG 流水线(Đường ống dẫn RAG cuối đến cuối)

视觉原生 RAG 的流程:

1. 摄取:PDF → 页面图像 → PaliGemma 编码 → 存储全部图像块嵌入──
2. 查询:用户文本 → 查询词元嵌入 → 对所有已索引页面执行 MaxSim → 前 k 个页面──
3. 生成:前 k 个页面图像 + 查询 → VLM(Qwen2.5-VL 或 Claude)→ 答案。

Không có OCR nào. Hình ảnh, biểu đồ, chữ và thiết kế đều tham gia vào việc tạo ra câu trả lời.

### 存储计算(Thông toán lưu trữ)

Một bản báo cáo tài chính 50 trang, mỗi trang 729 个图像块,嵌入为 128 维:

- ColPali:50 * 729 * 128 * 4 byte = 约 18 MB原始存储,8x PQ 后约 2.3 MB。
- 文本 RAG:50 mảnh * 768-dim * 4 byte = 约150 kB。

ColPali Kho lưu trữ ban đầu của mỗi tài liệu là khoảng 120x. Trong trường hợp quy mô lớn, 8x OPQ / PQ sẽ giảm xuống còn khoảng 15x, thường có thể chấp nhận.

### 文本 RAG 何时仍然胜出 ((Khi văn bản-RAG vẫn thắng)

- Không có thiết kế tín hiệu của văn bản văn bản.
- Ưu điểm lưu trữ chiếm hàng triệu trang chủ yếu.
- 严格监管要求检索时同时 cung cấp có thể lấy được OCR 文本

Đối với tất cả các trường hợp khác của năm 2026, bao gồm báo cáo tài chính, luận văn khoa học, hợp đồng pháp lý, hồ sơ y tế, tài liệu kinh nghiệm người dùng, RAG 胜出.

```figure
mm-maxsim
```

## 动手使用(Tận dụng nó)

`code/main.py`- Có thể là:

- 简化图像块编码器:将页面(特征向量组成的小网格)映射为图像块嵌入数组──
- MaxSim 评分器:计算查询词元嵌入集合与页面图像块集合之间的 ColBERT 风格分数──
- 索引 5 个简化页面,运行 3 个查询, trả lại với số lượng phần tử của trước k 个结果──

## 交付成果(Ship It)

本课产 出 `outputs/skill-vision-rag-designer.md`△给定文档 RAG 项目,选择 ColPali / ColQwen2 / VisRAG / 文本 RAG,并估算储存──

## 练习(Các bài tập)

1. 200 trang báo chí, mỗi trang 729 个图像块,128 维嵌入,4 字节浮点数――计算原始存储和PQ 压缩(8x)后的存储――

2. MaxSim là $\sum_i \max_j \cos(q_i, p_j)$                                                                                                                                                                                                                                                              

3. ColPali sẽ chỉ số trang cho tập thể hình ảnh. Nếu thay đổi thành chỉ số từ ngữ như ColBERT, sẽ xảy ra những thay đổi gì? Có những cân bằng nào?

4. Đối với 1M trang thiết kế từ đầu đến cuối dòng nước, mỗi truy vấn chậm ngân sách là 500ms.

5. 阅读 M3DocRAG(arXiv:2411.04952)  mô tả nhiều trang mô hình chú ý, cũng như nó với một trang ColPali 检索 có gì khác biệt 

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late interaction） | “ColBERT 风格” | 使用逐词元或逐图像块嵌入 + MaxSim 检索，而非单个文档向量 |
| 最大相似度（MaxSim） | “对图像块取最大值” | 为每个查询词元选择相似度最高的文档词元，再沿查询求和 |
| 双编码器（Bi-encoder） | “单向量” | 每个文档一个向量；更快，但丢失细粒度信息 |
| 多向量（Multi-vector） | “每文档多个向量” | 每个文档 / 页面存储 $N_p$ 个向量；存储成本增加，但召回率提高 |
| 图像块嵌入（Patch embedding） | “页面特征” | VLM 编码器为每个图像块产生一个向量，按页面缓存 |
| ViDoRe | “视觉文档基准” | ColPali 的视觉文档检索基准套件 |
| PQ 量化（PQ quantization） | “乘积量化” | 保持向量相似度、同时将存储缩小约 8x 的压缩 |

## 延伸阅读(Vì tiếp tục đọc)

- [Faysse 等人：ColPali（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449)
- [Khattab 与 Zaharia：ColBERT（arXiv:2004.12832）](https://arxiv.org/abs/2004.12832)
- [Yu 等人：VisRAG（arXiv:2410.10594）](https://arxiv.org/abs/2410.10594)
- [Cho 等人：M3DocRAG（arXiv:2411.04952）](https://arxiv.org/abs/2411.04952)
- [illuin-tech/colpali 的 GitHub 仓库](https://github.com/illuin-tech/colpali)
