# 分块策略对比(Chunking Strategies, So sánh)

> 分块 quyết định kiểm tra máy có thể thực sự hiển thị gì.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）、07 课（高级 RAG）；阶段 19 路线 B 基础（第 20–29 课）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Từ thực hiện零五种分块策略: cửa sổ cố định,按句,递归切分,语义聚类和结构化 Markdown 标题.
- Trong một số bài kiểm tra cố định được đánh dấu trong một số bài kiểm tra, các bài kiểm tra được đánh giá là có thể được sử dụng để đánh giá các bài kiểm tra.
- 阅读块长度分布,识别各策略带来的失效模式: cách ly các câu 符号中断、 chỉ có chứa các khối và các ngữ nghĩa di chuyển.
- Không cần phải chạy Kiểm tra chuẩn, thông qua kiểm tra loại tài liệu, độ dài trung bình của đoạn văn, hình thức có có cấu trúc rõ ràng hay không, để chọn các phương pháp cố định cho các ngôn ngữ mới.

## 问题(Vấn đề)

Mỗi đoạn RAG 流水线都先将源文档切成片段:小到能放入嵌入模型,大到每段承载一个自足的意思――切分位置的选择不仅仅是超参数,而是检查器能回归什么的上限――

 Ngân sách ngừng giá trị là gì loại truy vấn này, chỉ có thể tìm kiếm cho đến khi có một khối lượng được ngừng giá trị để thành công. Nếu một cửa sổ cố định cắt giá trị và các dòng chữ bên cạnh được cắt, việc nhúng vào sẽ di chuyển sang những thứ khác, số lượng phân tích giảm, bộ phận xếp hạng nhìn thấy tiếng ồn, LLM cuối cùng tạo ra lỗi trả lời.

Bài học này cũng xây dựng 5 chiến lược, chạy trên các cụm từ cố định được ghi trong các vùng trả lời tiêu chuẩn, để bạn tự đọc số giá trị tỷ lệ quay lại.

## 概念(The Concept)

```mermaid
flowchart LR
  Doc[源文档] --> S1[固定窗口]
  Doc --> S2[按句]
  Doc --> S3[递归切分]
  Doc --> S4[语义聚类]
  Doc --> S5[结构化 Markdown]
  S1 --> Chunks1[块]
  S2 --> Chunks2[块]
  S3 --> Chunks3[块]
  S4 --> Chunks4[块]
  S5 --> Chunks5[块]
  Chunks1 --> Index[嵌入索引]
  Chunks2 --> Index
  Chunks3 --> Index
  Chunks4 --> Index
  Chunks5 --> Index
  Index --> Eval[相对于标准区间的 Recall@k]
```

### 固定窗口(Fixed-window)

暴力基线: mỗi N 个字符切一次── có thể đặt chồng lên, để ở vị trí N được cắt các câu hoàn chỉnh xuất hiện từ N - chồng lên 开始的块中──速度快、确定性强,但边界效差──用它作对照,不要作为默认策略──

### 按句分块(Cảm giác)

Sử dụng biểu hiện chính thức hoặc đơn giản trạng thái cơ bản theo các câu giới hạn chia, tái đóng một hoặc nhiều câu đọng vào mục tiêu ký tự ngân sách. Không còn từ từ từ giữa cắt, nhưng vẫn sẽ cắt đoạn đoạn và chương. Đây là cách mặc định của nhiều RAG 流水线 sớm, đối với các văn bản thông thường không có cấu trúc khác cũng hợp lý.

### 递归切分(Tổ phân lặp lại)

Chiến lược cấp độ của các bộ thư viện tiếp thị trước và sau năm 2023。 trước thử phân chia mạnh nhất (双换行、段落), không đi就退到下层 (不行就退到下层) 单换行),再退到句子,最后退到字符──块符合预算时递归终止── nó sẽ phù hợp theo khu vực, do đó giỏi xử lý các tài liệu không phù hợp cấu trúc。

### 语义聚类(Sêmantic cluster)

Đối với mỗi câu tạo ra nhúng, sẽ chia sẻ các câu lân cận của chất lượng chủ đề tập hợp thành một. Khi sự tương đồng với chất lượng hiện tại thấp hơn  giá trị khi chia phân. Biên giới phản ánh ý nghĩa, chứ không phải số chữ số.

### 结构化 Markdown 标题(Tên tiêu đề Markdown cấu trúc)

Đối với các tài liệu có cấu trúc hiển nhiên, nó tạo ra các khối nhỏ nhất theo chủ đề, nhưng giả định là quy tắc cấu trúc ngôn ngữ.

### recall@k 如何衡量边界选择(How recall@k measures the boundary choice)

带标准标签查询包含答案区间在源文档中的精确字符偏移. 分块后, kiểm tra kiểm tra kiểm tra máy trả lại trước k 个块 có bất kỳ một phần nào có chồng lên với chuẩn区间 không. Có khi truy vấn này recall@k为 1,否为 0,再对查询集取平均值.

```figure
ci-chunk-boundaries
```

## 动手实现(Construit It)

`code/main.py`实现:

- `fixed_window(text, size, overlap)`:基线――
- `sentence_chunks(text, target)`:简单句子打包器──
- `recursive_split(text, separators, target)`: cấp độ chuyển tiếp
- `semantic_chunks(text, similarity_threshold)`: dựa trên xác định hình thức được tích hợp chất lượng tập trung.
- `structural_markdown(text)`:识别标题的切分器──
- `mock_embed(text, dim)`: dựa trên các cài đặt hash, làm cho vòng lặp có thể hoạt động trên mạng.
- `DenseIndex`:与阶段 19 路线 B 的混合检索课采用相同结构──
- `eval_recall(strategy, corpus, queries, k)`: đối với vòng lặp
- `main()`: trên các phương pháp cố định và sử dụng các phương pháp cố định

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出为小表,每行一种策略,每列一个k.按句策略在结构化测试语料上落败;结构化Markdown在Markdown语料上胜出;递归策略因能自适应,表现稳健在混合语料上;在缺乏有效结构线索的普通文文语料上,语义聚类胜出.

## 表格不会掩盖的失效模式(Phản ứng thất bại bảng sẽ không ẩn)

**孤立句子（Orphan sentences）。**句子打包产生缺失主题句的块,嵌入随着指向错误──

**符号中间截断（Mid-symbol cuts）。**Các cửa sổ cố định trong mã hoặc YAML sẽ cắt các mã thông báo thành hai nửa, hai nửa của các nhúng đều trở thành tiếng ồn.

**仅含标题的块（Header-only chunks）。** cấu trúc Markdown có thể xuất chỉ `## Title`Các khối.  bỏ chúng, hoặc thêm vào các đoạn đầu của một phần.

**语义漂移（Semantic drift）。**Khi chủ đề ngữ料 phù hợp, ngữ义聚类分分不足―― một khối 5000 ký tự sẽ đặt nhiều câu trả lời cụ thể vào một模糊嵌入――应将语义策略与硬字的上限结合――

**嵌入过期（Stale embeddings）。**语义聚类使用嵌入模型──更换模型也将改变块──将分块模型与检索模型分别固定版本,或一起重建索引──

## 不运行基准测试时如何选择默认策略(Sử chọn mặc định mà không chạy tiêu chuẩn)

Ba thuộc tính quyết định các bộ phận định dạng của các ngôn ngữ mới:

| 属性 | 取值 | 默认策略 |
|----------|-------|---------|
| 文档类型 | 无结构普通文本 | 递归切分，目标 800 |
| 文档类型 | Markdown / RFC / API 文档 | 结构化 Markdown |
| 文档类型 | 代码 | 感知抽象语法树（AST-aware，本课范围外；见阶段 19 第 02 课） |
| 段落长度 | 长、单一主题 | 按句，目标 500 |
| 段落长度 | 短、混合主题 | 语义策略，阈值 0.6 |

拿不准时,选递归切分――它 là một chiến lược mạnh nhất.

## 实际应用( Sử dụng nó)

生产模式:

- 交付新流水线前运行评估; đừng blind信库的默认策略──
- Chuyển đổi mô hình hoặc cấu trúc ngôn ngữ khi đánh giá lại; chiến lược tốt nhất phụ thuộc vào ngôn ngữ.
- Để giữ tên chiến lược tồn tại trong dữ liệu của mỗi khối, để sau đó trở lại vấn đề.

## 交付成果(Ship It)

Chương 69 课路线 F 的端到端 RAG 系统将在这里选定的分块器作为第一阶段――第 68 课的评估框架读取的回忆@k 结构,与本课 `eval_recall`                                                                                                                                                                                                                                                              

## 练习(Các bài tập)

1. 增加第六种策略: sử dụng `tiktoken`Trong khi đó, các chữ số không phải là chữ số của các cửa sổ từ.
2. Đối với các bài viết thử nghiệm văn bản thông thường, gia nhập chiếm 30% các khối mã, tái tạo biểu đồ.
3. Phân tích định nghĩa sẽ thay thế cho sự tích hợp của các nhà dịch vụ thực tế của dự án.
4. 为每块增加 `summary`字段:一句话的质心描述──将摘要附在块正文后重新评估,测量召回率提升──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前 k 项召回率（Recall@k） | “找到正确块了吗？” | 前 k 块中任意一块与标准答案区间重叠的查询比例 |
| 块重叠（Chunk overlap） | “滑动窗口” | 将上一块最后 N 个字符再次包含到下一块中 |
| 结构化切分器（Structural splitter） | “识别标题的块” | 在 H1/H2/H3 边界切分；标题文本属于块 |
| 语义分块器（Semantic chunker） | “识别主题的块” | 嵌入句子，按质心相似度聚类，在漂移时切分 |
| 质心漂移（Centroid drift） | “主题转变” | 当前均值向量与下一句的余弦相似度降至阈值以下 |

## 延伸阅读(Vì tiếp tục đọc)

- [LongRAG：借助长上下文 LLM 增强检索增强生成（LongRAG: Enhancing Retrieval-Augmented Generation with Long-context LLMs，arXiv 2406.15319）](https://arxiv.org/abs/2406.15319)
- [Anthropic：上下文检索（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)
- [LlamaIndex：生产 RAG 分块策略（Chunking strategies for production RAG）](https://docs.llamaindex.ai/en/stable/optimizing/production_rag/)
- 阶段 11 第 06 课: RAG 基础
- 阶段 11 第 07 课: cao cấp RAG
- 阶段 19 第 65 课: đối với các khối được tạo ra ở đây
- 阶段 19 第 68 课: trong môi trường sản xuất đánh giá chiến lược lựa chọn của khung đánh giá
