# 文献检索(Tại học văn học)

> 提出假设成本低, xác định liệu có người nào đã chứng minh là tốn kém không.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 路线 A 第 20–29 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 建模小型论文记录,包含循环下游读取的字段──
- Chỉ sử dụng cấu trúc dữ liệu cơ sở dữ liệu tiêu chuẩn, xây dựng chỉ số BM25 trên bản tóm tắt.
- 遍历引用图(Citation graph), tìm kiếm từ ngữ tìm kiếm遗漏的论文──
- 按稳定论文 ID, đối với từ ngữ pháp và hình ảnh trải qua cuộc đời để重复
- Để kết nối hai mô hình bên ngoài API 包在同一客户端后, kết nối thực端点时上游调点不变.

## Tại sao lại có hai lần truy cập)

摘要关键词搜索回归与查询共享词汇的论文,覆盖大部分情况,却错失两类──第一,奠基论文使用不同词汇,例如搜索稀疏注意力会错失标题Transformer路由中的块选择的论文──第二,相关论文是引用已知点的后续工作;先找点再向前遍历,比暴力搜索摘要池高效──第二,相关论文是引用已知点的后续工作;先找点再向前遍历,比暴力搜索摘要池高效──第二,相关论文是引用已知点的后续工作;先找点再向前遍历,比暴力搜索摘要池高效──第二, 基论的后续工作,但错失了两类.

本课实现两次――摘要 BM25 捕捉词法命中;引用图遍历将种子集向前、向后扩展一至两跳──并集按论文 ID 去重,以简单组合分数排序──

## 论文结构(Tình hình giấy)

```text
Paper
  id          : str           （稳定标识符，模拟语料使用 "p001"）
  title       : str
  abstract    : str
  year        : int
  authors     : list[str]
  references  : list[str]     （本论文引用的论文 ID）
  citations   : list[str]     （引用本论文的论文 ID）
  source      : str           （提供记录的模拟 API，"arxiv" 或 "s2"）
```

References and citations 字段组成有向引用图──两个模拟 API 返回字段重叠但不完全相同,语料加载器按 `id`合并──

```figure
cg-citation-hops
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
    Q[查询字符串] --> A[arXiv 模拟客户端]
    Q --> S[Semantic Scholar 模拟客户端]
    A --> L[加载语料]
    S --> L
    L --> B[BM25 索引]
    L --> G[引用图]
    Q --> B
    B --> R1[词法命中]
    R1 --> H[扩展 1 至 2 跳]
    G --> H
    H --> R2[图命中]
    R1 --> M[合并并去重]
    R2 --> M
    M --> O[排序论文列表]
```

检索客户端负责两次检索及合并──调用者传入查询,得到排序列表,每条含解释排序的个论文评分字段(`bm25_score``graph_distance``recency_score``final_score`(■)

## Từ零实现 BM25(BM25 từ đầu)

实现采用标准 Okapi BM25,默认参数 `k1=1.5``b=0.75`索引是两个字典:`term -> doc_frequency`Với`term -> list of (doc_id, term_count)`◊ Document length for summary words, average length in building indexing once.`idf * tf_norm`之和,`tf_norm`Yêu chuẩn BM25 长度归一化词频──

分词器先 `lower`,再按非字母数字拆分,不做词干提取(Stemming) ――生产系统可换小型词干提取器,接口不变──

```math
\begin{aligned}
\text{idf}(t) &= \log\!\left(\frac{N - \text{df} + 0.5}{\text{df} + 0.5} + 1.0\right) \\
\text{tf\_norm}(t) &= \frac{f \cdot (k_1 + 1)}{f + k_1 \cdot \left(1 - b + b \cdot \text{dl} / \text{avgdl}\right)} \\
\text{score}(d, q) &= \sum_{t \in q} \text{idf}(t) \cdot \text{tf\_norm}(t)
\end{aligned}
```

## 引用图遍历(Citation graph traversal)

图从语料构建一次──正向边由论文指向其参考文献,反向边由论文指向引用其论文──以排名最高的BM25命中为种子执行广度优先搜索(Lần rộng-lần tìm kiếm đầu tiên),最多两跳──

两跳是刻意上限──一跳太浅,智能体往往需要直接祖先或后继──三跳会在连通图上使结果规模爆炸,且易偏题──本课将跳数上限暴露为配置,供下游循环收紧──

## 去重与排序 (được xếp hạng và xếp hạng)

两次返回重叠集合,按论文 ID 合并──每论文最终分数为加权组合──

```text
final_score = w_bm25 * bm25_score_norm
            + w_graph * graph_score
            + w_recency * recency_score
```

`bm25_score_norm`Vì BM25 phân số chia để tập trung tập trung tối đa BM25 phân số, do đó ở giữa 0 đến 1.`graph_score`Đối với một lời nói trực tiếp, một nhảy`0.6`, 两跳为 `0.3`, khác vì không.`recency_score`Từ ngôn ngữ năm đầu tiên của 0, đường tính tăng lên năm cuối cùng của một.

默认权重为 `0.5``0.3``0.2`, thuộc về cấu hình; phát triển chậm chủ đề có thể điều chỉnh thời gian hiệu quả trọng lượng, phát triển nhanh chủ đề là调高.

## 模拟语料(Mốc cớp)

`build_corpus()`Có 100 bài luận. Mỗi bài viết có tiêu đề và bản tóm tắt được viết tay, thuộc về một trong 5 chủ đề: chú ý hiếm hóa, tìm kiếm tăng cường, kiểm tra phù hợp thấp, tập hợp dữ liệu, đánh giá và kết nối các chủ đề.

两个模拟 API 客户端(`ArxivMockClient``SemanticScholarMockClient`(x2) 读取同一语料,暴露不同字段──arXiv 返回标题、摘要、年份、作者,Semantic Scholar 增加参考与引用──客户端按ID 合并;跨客户端字段分歧处理留给后续课程──

## 第 52、53 课读取什么(Đọc bài học 52 và 53 là gì)

第 52 课运行器读取 `paper.id``paper.title`和摘要前三句,作为实验上下文──第 53 课评器读取 `paper.year`和 `paper.references`, sẽ được chuyển sang các bài luận cụ thể.

检索客户端返回 `RetrievalResult`, đồng thời bao gồm danh sách thứ tự và chỉ số truy vấn: số lượng dự đoán, trung bình, cao nhất, tổng thời gian thực tế, các nhà điều hành ghi lại chúng, làm cho các quy trình có thể vẽ chất lượng theo thời gian thay đổi.

## 如何阅读代码(Làm thế nào để đọc mã)

`code/main.py`定义 `Paper``ArxivMockClient``SemanticScholarMockClient``BM25Index``CitationGraph``RetrievalClient`Và xác định tính trình bày. 模拟客户端与语料与文件,保持可移植.

`code/tests/test_retrieval.py`覆盖词法路径、图路径、合并、去重与空查询──

## Trong quá trình này, vị trí của bạn là ở đâu.

Chương 50  Khóa tạo giả thuyết, Chương 51  Khóa tìm kiếm văn bản kiểm tra xem liệu nó đã có quyết định hay chưa được giải quyết Chương 52  Khóa thực hiện thí nghiệm.
