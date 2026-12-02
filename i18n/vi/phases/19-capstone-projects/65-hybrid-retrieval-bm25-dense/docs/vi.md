# BM25 với 密嵌入的混合检索(Hybrid Retrieval với BM25 và Thiết bị Nhập)

> 词法检索与语义检索 trong phân bố truy vấn ngược lại thất bại.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64 课（分块策略）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Theo các công thức của Robertson và Sparck Jones từ zero thực hiện BM25, bao gồm: 字段加权、文档长度归结,以及可调的 k1 和 b。
- 基于确定性模拟嵌入构建密检查器,让循环可离线运行.
- Theo Cormack、Clarke 和 Buettcher trong một bài đăng năm 2009 về thực hiện sự kết hợp xếp hạng số lượng, và giải thích lý do tại sao nó lại tốt hơn so với số lượng cộng thêm giá trị nhập vào.
- 调整 RRF của k 常数和各模态权重, quan sát trọng lượng trên các cụm từ cố định nhỏ.

## 问题(Vấn đề)

Khi truy vấn có ngôn ngữ xuất hiện trong nguyên bản như các biểu tượng, từ法 tìm kiếm thắng xuất.`AbortMultipartOnFail`Khi,BM25 có thể trở lại đúng trong một cấp độ nhỏ của hàm Go.

Khi truy vấn được chuyển đổi từ từ từ từ từ từ từ từ, người dùng hỏi chúng ta xử lý như thế nào để xóa bỏ các từ từ trên, không có nhập bỏ hoặc đa phần.

两者间的选择不是固定的,变量是查询分布――生产RAG 系统通过同一端点处理两类查询,因此查询必须同时支持两者――这是混合查询 (混合检索)  (Hybrid检索),而合并步骤必须正确――

## 概念(The Concept)

```mermaid
flowchart LR
  Query[查询] --> BM25[BM25 索引]
  Query --> Dense[稠密索引]
  BM25 --> RanksA[排序列表 A]
  Dense --> RanksB[排序列表 B]
  RanksA --> RRF[倒数排名融合]
  RanksB --> RRF
  RRF --> Top[前 k 个块]
```

### 一段话 hiểu BM25(BM25 trong một đoạn)

BM25 đối với mỗi từ trong truy vấn, sẽ ngược lại các tài liệu tần số nhân nhân bao gồm độ dài và các từ tần số sửa đổi, truy vấn lại và nhận được truy vấn và số phần của tài liệu. Nó có hai điều chỉnh.`k1`控制词频和,默认 1.5 是论文推值,没有基准测试支持不要修改──`b`控制文档长度影响;默认 0.75 表示惩罚较长文档,但不是线性惩罚──

IDF sử dụng bình thường của Robertson và Sparck Jones  định nghĩa, tức là `log((N - df + 0.5) / (df + 0.5) + 1)`◊ đối với số lượng trong nội dung, để một từ xuất hiện trong một nửa hơn các ngôn ngữ, IDF vẫn là đúng.

字段加权 (字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字段加权 (字段加权) 字段加权) 字符 (字段加权) 字符 (字段) 字符) 字段加权 (字符) 字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符

### 一段话理解密检索(Tái lấy mật độ trong một đoạn)

Thông qua mô hình nhúng sẽ chuyển đổi mỗi khối thành khối lượng chiều dài cố định. Khi tìm kiếm, nó sẽ được chuyển đổi thành khối lượng nhúng, tương tự theo các chuỗi khác nhau đối với tất cả các khối, trở lại trước k 项. mô hình là sự thay đổi của chất lượng quyết định.

Bài học này sử dụng tính xác định của hash embed,让你无需网络调用即可阅读融合数学──哈希将以词元为键的偏移累加至96维向量,再归结──跨次运行的余弦排列确定,这正是测试套件所需──

### 倒数排名融合的原始公式(Thiết hợp cấp bậc đối phương, công thức được công bố)

给定两个排列列表, đối với mỗi ứng cử viên xuất hiện trong danh sách任一,将其倒数排列贡献求和──2009年论文采用 `1 / (k + rank)`,默认 k 为 60...按总分排序,就是整个算法.

Số thường trong bài luận k = 60 không phải là tùy ý được chọn; k = 60 时,第 1 名贡献 1/61,第 10 名贡献 1/70;; đóng góp suy giảm chậm, ứng cử viên vị trí sâu hơn vẫn có thể bỏ phiếu;

Chúng tôi đã thực hiện hai điều kiện:`k`常数,以及对模态权重―― Khi có bằng chứng cho thấy một cách nào đó phù hợp hơn với các ngôn ngữ, có thể nâng cao BM25 hoặc 密检索权重―― sẽ đóng góp xếp hạng nhân trọng, là thực hiện đơn giản nhất và có nguyên tắc; nó giữ lại hình dạng suy giảm xếp hạng, không phụ thuộc vào số lượng thước――

### 融合为何优于分数加权插值 ((Tại sao sự hợp nhất vượt qua sự phân cực cân bằng điểm số)

BM25 分数无界且依赖语料, 余弦相似度范围为 -1 至 1──线性组合`alpha * bm25 + (1 - alpha) * cosine`需要按语料调整 alpha,每次重建索引都会失效. 基于排名的融合不会如此. 基于排名的融合不会如此. 基于排名的不同模式的排名可以比较.

VESPA và Weaviate 文档 về RankFusion và RRF cũng thảo luận cùng một luận điểm. Kết luận là giống nhau: trừ khi có nhiều bằng chứng mạnh mẽ hỗ trợ số lượng nhập giá trị, nếu không thì duy trì dựa trên xếp hạng.

```figure
rrf-fusion
```

## 动手实现(Construit It)

`code/main.py`实现:

- `tokenize(text)`:快速正则分词器──
- `BM25Index`:字段加权,提供 `add`和 `search`, hỗ trợ điều chỉnh k1 、b。
- `mock_embed``DenseIndex`: sử dụng các định tính nhúng tương tự, làm cho khối có thể so sánh.
- `rrf(rankings, k, weights)`:附带多模态权重的原始融合公式──
- `HybridRetriever`Bộ phận BM25 và kiểm tra mật
- 演示 `main()`: tải các nội dung cố định nhỏ, chạy 3 truy vấn về các điểm ưu điểm của các máy kiểm tra, in các mô hình xếp hạng và kết hợp danh sách.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

Và xếp hạng đọc bài phát hành.                                                                                                                                                                                                                                                           

## 调节参数(Tuning các nút)

| 参数 | 默认值 | 何时调高 | 何时调低 |
|------|---------|----------------|------------------|
| BM25 k1 | 1.5 | 文档中词语重复，希望词频影响更大 | 文档短，词语重复只是噪声 |
| BM25 b | 0.75 | 长文档确实每词信息更少 | 文档长度与主题无关 |
| RRF k | 60 | 较深候选应继续投票 | 第 1 名应占主导 |
| BM25 权重 | 1.0 | 语料包含字面标识符，查询与之匹配 | 查询是用户改述 |
| 稠密权重 | 1.0 | 查询经过改述 | 查询是字面匹配 |

应在留出查询集中重新运行第68课评审框架来调调,而不是凭直觉.

## 演示会掩盖的失效模式(Phản ứng thất bại demo sẽ ẩn)

**词表外词元（Out-of-vocabulary tokens）。**BM25 của IDF dựa trên ngôn ngữ tính toán, do đó chỉ có những từ xuất hiện trong truy vấn đóng góp là 0.密嵌会 để cùng một từ tạo ra một định lượng giả định. Đối với các biểu tượng ngoài ngôn ngữ, 密模态 trở lại giống như hợp lý hóa sai lầm của hàng xóm.

**停用词元主导（Stop-token domination）。**Đối với the 一词运行 BM25, sẽ tạo ra 均排名 trên toàn bộ语料──可在索引器中除停用词元,或接受高 IDF 词自然占主导──

**跨模态相同内容（Identical content across modalities）。**Nếu ngôn ngữ đủ nhỏ, BM25 sẽ có cùng vị trí đầu tiên với các truy vấn bí mật, RRF sẽ cung cấp cùng vị trí đầu tiên với các hàng xóm tương tự.

## 实际应用( Sử dụng nó)

生产模式:

- Trong quá trình xây dựng BM25 索引;瓶是词频字典,不是向量──
- Để được đưa vào kho lưu trữ độc lập
- Và hành trình hai loại truy vấn; sự kết hợp là sự kết hợp thời gian thường xuyên của tập hợp.
- 保存每个检索命中模态,供下游重排器查看哪种模态为其投票──

## 交付成果(Ship It)

Chương 66  Học tập nhận bài học này sau khi kết hợp, sử dụng bộ lập trình giao tiếp để xếp hạng lại. Chương 68  Học tập sử dụng tỷ lệ xác định, tỷ lệ triệu hồi, MRR và nDCG để đánh giá toàn bộ dòng chảy.

## 练习(Các bài tập)

1. 用服务商的真实模型替换 `mock_embed` tái triển khai bài báo, báo cáo về sự thay đổi trong danh sách mật độ của các truy vấn
2. 添加第三种模态:单独索引块摘要,作为第三排列表融合──测量收益──
3. 扫描 RRF k 值 10、30、60、100、200, vẽ k 曲线 recall@k 曲线 của bài học thứ 68, báo cáo về độ cao của k 曲线 đối với bài học của bạn
4. Thực hiện chính xác BM25F (trong các phương pháp khác nhau, không phải là phương pháp nhân số), trong các phương pháp quan trọng nhất của các phương pháp so sánh.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| BM25 | “词法搜索” | idf x 饱和 tf x 长度归一化的概率排序 |
| 倒数排名融合（RRF） | “排名融合” | 跨排序列表对 1 / (k + rank) 求和；默认 k = 60 |
| k1 | “词频饱和” | 控制重复词多久后不再增加多少分数 |
| b | “长度惩罚” | 0 表示忽略文档长度，1 表示完全归一化 |
| 字段加权（Field weighting） | “符号提升” | 索引时重复词元，提高该字段匹配的权重 |
| 排名融合与分数融合（Rank-based vs score-based fusion） | “为何 RRF 优于线性组合” | 排名跨模态可比，分数不可比 |

## 延伸阅读(Vì tiếp tục đọc)

- Cormack、Clarke、Buettcher:倒数排名融合优于 Condorcet 和独立排名学习方法(Reciprocal Rank Fusion vượt trội hơn Condorcet và các phương pháp học cấp riêng lẻ),SIGIR 2009
- Robertson、Walker、Beaulieu、Gatford、Payne:TREC-3 中的Okapi(Okapi tại TREC-3)(原始 BM25 论文)
- [Vespa：BM25 与嵌入的混合检索（Hybrid Retrieval with BM25 and Embeddings）](https://docs.vespa.ai/en/tutorials/hybrid-search.html)
- [Weaviate：混合搜索（Hybrid Search）](https://weaviate.io/developers/weaviate/search/hybrid)
- 阶段 11 第 06 课: RAG 基础
- 阶段 19 第 64 课: 本课索引输入的分块器
- 阶段 19 第 66 课:消费融合后前 k 项的交叉编码器重排器
