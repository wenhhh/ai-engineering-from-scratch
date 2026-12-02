# 查询改写:HyDE、多查询与分解(Query Rewriting: HyDE, Multi-Query, và Decomposition)

> Các truy vấn nhập của người dùng không phải là truy vấn mà bộ điều tra muốn.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 04 课（嵌入）、06 课（RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 实现假设文档嵌入(HyDE: tạo các câu trả lời giả tạo并嵌入, sử dụng các định dạng thay thế truy vấn định dạng truy vấn
- 实现多查询扩展:将一个查询改述为N 个查询,分别检索,再使用倒数排名融合合并其并集──
- 实现查询分解:将复杂问题拆为子问题,分别检索并合并──
- Trong các ngôn ngữ cố định trực tiếp so sánh 3 loại viết, giải thích các chiến lược khi nào thắng.
-  kết nối tạo ra sự xác định  thích hợp cho các sản xuất của các ngôn ngữ cố định, để làm cho chuyển đổi vòng lặp có thể hoạt động trên mạng

## 问题(Vấn đề)

Người dùng nhập lên truyền thất bại và ngân sách hết, đội ngũ chúng tôi làm gì?── trong tài liệu trong ngữ料 viết: AbortMultipartOnFail trong quá trình lên truyền thất bại ngừng S3 phân đoạn trên truyền, và giảm bớt ngân sách thử nghiệm tái tạo của mỗi thùng lưu trữ. Tìm kiếm và tài liệu không chia sẻ tên gọi短语,BM25 vì do đó bị bỏ qua kiểm tra.

解决方案是查询接触检索器前改写――2023年高等人的论文无关标签的精确零样本密检索引入 HyDE:让LLM 写出能够回答查询的文件,嵌入该假设文件,并将其嵌入用于检查向量――假设文件采用语料的表达方式,因此落在嵌入空间的正确区域,原始查询向量则没有――

两种近亲技术可与HyDE 合作――多查询扩展(Microsoft GraphRAG 使用术语) tạo ra các câu hỏi N 个改述,分别检索后合并――分解(在2024 Stanford DSPy 工作中以子查询分解推广) đưa ra những lời nói thất bại và ngân sách hết, nhóm của chúng tôi làm thế nào để phân chia thành hai câu hỏi:

Bài học này thực hiện tất cả ba chiến lược, hoạt động trên cùng một ngôn ngữ cố định.

## 概念(The Concept)

```mermaid
flowchart LR
  Query[用户查询] --> HyDE[HyDE：生成虚构答案]
  Query --> MQ[多查询：N 个改述]
  Query --> DC[分解：子问题]
  HyDE --> Embed1[嵌入虚构答案]
  MQ --> Embed2[嵌入各改述]
  DC --> Embed3[嵌入各子问题]
  Embed1 --> Retrieve[混合检索器]
  Embed2 --> Retrieve
  Embed3 --> Retrieve
  Retrieve --> Merge[RRF 合并]
  Merge --> Out[前 K 项]
```

### HyDE 详解(HyDE chi tiết)

HyDE dùng LLM 撰写的假设文档向量替代用户查询向量──提示词很短:

```
你是一位领域专家。写一段回答以下问题的文字。
使用该领域文档会采用的词汇和表达方式。
不要拒绝，不要说自己不知道。

问题：{user_query}

段落：
```

作为事实答案,LLM's answer is erroneous,因为它不了解你的语料――这没关系――检查器关心词元分布,而不是事实正确性――假设段落包含堕胎、多部分、桶、预算等词,因为文档段落就会这样表达――嵌入这个文字,向量会落在真实段落附近――

Trong sản xuất sẽ giả định tài liệu giới hạn cho hai câu.

### 多查询扩展详解(Multi-query mở rộng chi tiết)

生成用户查询的 N 个改述──最简单的提示词:

```
用 {N} 种不同方式改写以下问题。每个改写必须保留原始意图。
按 1 至 {N} 编号。不要添加解释。
```

Để mỗi lần sửa đổi, hãy sử dụng lại RRF (RRF) (第 65 课程相同算法)

Khi người dùng biểu hiện chỉ là một trong nhiều cách thức hỏi hiệu quả, và viết lại có thể hỏi tốt hơn, nhiều truy vấn thắng. Nếu câu hỏi gốc được tiếp tục bởi tất cả các truy vấn được sửa đổi, tất cả các truy vấn đều kém, nó sẽ thất bại.

### 分解详解(Tân hóa chi tiết)

Một lần kiểm tra không thể đáp ứng nhiều vấn đề.

```
以下问题可能需要来自多个不同主题的信息。
将其分解为子问题列表。每个子问题必须能够独立回答。
如果问题已经不可再分，则原样返回。

问题：{user_query}
```

逐子问题检索,再合并―― đối với các vấn đề có chứa các từ 连词、多句比较或两个无关主题, phân giải là một công cụ thích hợp―― đối với các vấn đề nguyên tử thì không phù hợp; trong khi đó các nhà phân giải nên trả về một vấn đề đơn lẻ, thay vì tạo ra các vấn đề giả mạo――

### Tại sao ba loại chiến lược đều tồn tại

三者互补──HyDE 弥合查询与语料的词元差距,多查询覆盖改述差异,分解覆盖多主题查询──生产系统运行三者,并按查询选择策略(第 69 课端到端系统展示选择器)

## 模拟 LLM(The Mock LLM)

本课离线运行──模拟 LLM là một bảng tìm kiếm nhỏ theo chỉ số truy vấn của người dùng,并为未见查询提供回归── tìm kiếm bảng bao gồm:

- Mỗi câu hỏi kiểm tra cố định: một đoạn đã được viết tốt giả định đoạn 3, sửa đổi và phân tích một.
- Không biết hỏi: xác định tính biến đổi,提取查询实词,通过同义词映射扩展并返回结果──

Điều quan trọng là cấu trúc của bộ phận mô hình, không phải dữ liệu.

```figure
cd-hyde-vector
```

## 动手实现(Construit It)

`code/main.py`实现:

- `MockLLM`: trên xác định thay thế
- `HyDERewriter`:调用 LLM 撰写假设文档,以 `RewriteResult`返回改写输出,包含假设文本和检索器应使用的查询──
- `MultiQueryRewriter`:调用 LLM 生成 N 个改述, quay lại danh sách truy vấn
- `DecomposeRewriter`:调用 LLM 分解, trả lại子问题──
- `retrieve_with_rewriter`: nhận được viết và kiểm tra,运行改写并融合结果──
- 演示运行在固定语料上三种改写机,印哪种策略首先返回标准答案文档──

检索器复用第 65 课的结构(混合 BM25 + 密检索),融合 vẫn là RRF──唯一新增结构是小型改写器接口──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出包含各策略排名和最终摘要――HyDE 在表达不匹配查询上胜出,多查询在改述差异查询上胜出,分解在多主题查询上胜出――回归方案 ((无改写器) ít nhất là trong ba loại thất bại――

## 演示会掩盖的失效模式(Phản ứng thất bại demo sẽ ẩn)

**HyDE 错误臆造语料特有标识符。**模型编编函数名──假设文本在正确文档上的BM25 分数骤降, vì编编名称成为没有索引中的高权重词元──限制假设文本长度,并融合中降低BM25 权重──

**多查询改写全部趋同。**Mô hình yếu hơn tạo ra ba sự thay đổi gần như giống nhau, N lần kiểm tra trả lại cùng một điều trước, RRF 合并 không tốt hơn một lần kiểm tra.

**分解过度切分。**Các phân giải viên sẽ biến các vấn đề nguyên tử thành danh sách, mỗi lần kiểm tra đều trở lại cùng một tài liệu, nhưng xếp hạng giảm, hợp hợp lại ngược lại so với các câu hỏi ban đầu hơn.

**延迟倍增。**HyDE 需要一次LLM 调用──多查询需要一次LLM 调用生成 N 个改写,再做 N 次检索──分解需要一次LLM 调用,再做 M 次检索──检索可并行,LLM 调用决定延迟下限──

## 实际应用( Sử dụng nó)

生产模式:

- 按查询长度按查询选择策略:短原子查询用多查询,复杂多句查询用分解,术语密集查询用 HyDE──
- 按查询哈希缓存改写器输出,许多查询会重复──
- Ba chiến lược được thực hiện, tái sử dụng RRF sẽ tập hợp ba kết quả và kết hợp thành một.

## 交付成果(Ship It)

Chương 69 sẽ được thực hiện trong giai đoạn viết lại trước khi kiểm tra 65 và kiểm tra 66 được đánh giá. Chương 68 sẽ đánh giá kiểm tra để tăng tỷ lệ gọi lại.

## 练习(Các bài tập)

1. 实现 RAG-Fusion(2024 年多查询变体),让改写器有意生成多样化改述,再由重排步骤(第 66 课) chọn danh sách cuối cùng。
2. 增加第四种策略:后退提示(Step-back prompting),让LLM 提出更一般的问题,根据此检索,再缩小范围──在固定语料上比较──
3. 加入问题是否原子化判断头,训练分解器识别原子查询──测量前后的过度切分率──
4. Sử dụng mô hình thực tế để thay thế mô hình LLM, đo lường kỹ thuật
5. Đối với mỗi bản viết thêm số lượng tín ngưỡng, bỏ qua thấp hơn giá trị của bản viết, đo lường tác động đến tỷ lệ triệu hồi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 假设文档嵌入（HyDE） | “虚构文档检索” | LLM 写答案，嵌入该答案并据此检索，而不是嵌入查询 |
| 多查询（Multi-query） | “改述扩展” | 查询改写 N 次，检索 N 次，再以 RRF 合并 |
| 分解（Decomposition） | “子查询切分” | 多主题查询拆为子问题，分别检索 |
| 原子查询（Atomic query） | “单主题” | 不编造虚假子问题就无法继续分解 |
| 后退提示（Step-back） | “抽象查询” | 提出更一般的问题，检索，再缩小范围 |

## 延伸阅读(Vì tiếp tục đọc)

- Gao、Ma、Lin、Callan:无相关性标签的精确零样本密检索(Tương tự chính xác Zero Shot Dens Retrieval mà không có nhãn liên quan) (HyDE),2023
- Microsoft Research:检索的多查询扩展(Multi-Query Expansion for Retrieval)
- Stanford DSPy:多跳问答的子查询分解(Subquery Decomposition for Multi-Hop QA)
- [LlamaIndex 查询变换（Query transformations）文档](https://docs.llamaindex.ai/en/stable/optimizing/advanced_retrieval/query_transformations/)
- 阶段 11 第 07 课: cao cấp RAG 模式
- 阶段 19 第 65 课:接收本改写器输入的检索器
- 阶段 19 第 68 课: đo lường cải cách văn học nhận được đánh giá
