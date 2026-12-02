# 高级 RAG:分块、重排序与混合搜索(Advanced RAG: Chunking, Reranking, Hybrid Search)

> 基础 RAG 检索最相似的顶-k块―― đơn giản các vấn đề có thể, nhưng gặp nhiều suy luận,模糊查询 và các ngôn ngữ lớn là khó để chiến thắng――高级 RAG(Advanced RAG) để chỉ có thể xử lý 10 phần trình bày tài liệu, trở thành một hệ thống xử lý 1000 triệu phần tài liệu――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结合 Vectara/Anthropic 基准,涵盖全部六种分块算法:递归、语义、按句、父文档、晚分块、上下文检索。本课在此基础上介绍混合搜索、重排序、查询变换。

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现保留文档结构与上下文的高级分块策略 (语义、递归、父子)
- 构建结合 BM25 关键词匹配、语义向量搜索和交叉编码器 重排器的混合搜索流水线
- 应用查询变换(Query transformation)技术(HyDE、多查询、退一步), cải thiện模糊或复杂问题的检查
- 诊断并修复常见 RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题(Vấn đề)

Bạn đã xây dựng nền tảng RAG 流水线, có thể xử lý các vấn đề trực tiếp trên các ngôn ngữ nhỏ.

**模糊查询（Ambiguous query）**: doanh thu trong quý trước là bao nhiêu?语义 tìm kiếm trở lại chiến lược doanh thu, dự báo doanh thu, CFO về cách nhìn về tăng trưởng doanh thu, vv.$47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $47.2M                                                                                                                                                                                                                                                              

**多跳问题（Multi-hop question）**: Số điểm hài lòng khách hàng của nhóm nào tăng cao nhất? Điều này cần tìm kiếm số điểm hài lòng của từng nhóm, so sánh và tìm ra giá trị tối đa.

**大型语料问题（Large corpus problem）**Có 200 triệu khối, câu trả lời chính xác ở #1,847,293 khối. Top-5  tìm kiếm nhưng quay lại #14、#89,201、#1,200,000、#44 và #901,333── chúng gần nhau trong không gian nhúng, nhưng không có câu trả lời.

基础 RAG 失败的原因是:向量相似度不等于相关性──块可能与查询语义相似,却无助于回答──高级 RAG dùng bốn loại kỹ thuật giải quyết:

## 概念(The Concept)

### 混合搜索:语义与关键词(Hybrid Search: Từ ngữ + Từ khóa)

语义搜索(向量相似度) giỏi hiểu nghĩa. 如何取消订阅?能匹配终止套餐的步骤, ngay cả khi cả hai không có từ chung.

关键词搜索(BM25) ngược lại,擅长精确匹配──E-4021能完美匹配, nhưng文档若写终止套餐,取消订阅就返回零结果──

混合搜索 (tạm dịch: tìm kiếm lai)

**BM25**(最佳匹配 25,Best Matching 25) là tiêu chuẩn từ khóa tìm kiếm, từ những năm 1990 là cơ sở của công cụ tìm kiếm.

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

Trong số đó, tf(t,d) là từ t trong văn bản d 中的词频,IDF(t) là ngược văn bản频率,

Nói đơn giản, tài liệu chứa các từ hỏi (đặc biệt là những từ hiếm gặp) khi, BM25 đạt phần cao hơn, nhưng lại có lợi nhuận giảm đi.

### 倒数排名融合(Thiết hợp cấp độ tương ứng,RRF)

Hiện nay có hai danh sách xếp hạng, một từ khối lượng tìm kiếm, một từ BM25── làm thế nào để hợp nhất?

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

Trong đó, k là số thường (thường là 60), ngăn chặn kết quả xếp hạng thứ nhất chiếm ưu thế lớn.

向量搜索排 #1、BM25 排 #5 的文档得分为:1/(60+1) + 1/(60+5) = 0.0164 + 0.0154 = 0.0318

向量搜索排 #3、BM25 排 #2 的文档得分为:1/(60+3) + 1/(60+2) = 0.0159 + 0.0161 = 0.0320

RRF tự nhiên cân bằng hai loại tín hiệu. Trong hai danh sách đều xếp hạng dựa trên điểm số tài liệu trước nhất. Trong một danh sách xếp hạng #1, điểm số tài liệu thiếu danh sách khác là phù hợp. Nó rất ổn định, vì sử dụng xếp hạng thay vì số điểm nguyên thủy, vì vậy không bị ảnh hưởng bởi sự phân bố phân số của hai hệ thống.

### 重排序(Tân hạng)

检索(无论向量、关键词还是混合)快但不精确──它使用双编码器(Bi-encoder):分别嵌入查询和每份文件,再比较──嵌入只计算一次并缓存,可扩展到数百万文件──

重排序使用交叉编码器(Cross-encoder): truy vấn và ứng cử viên tài liệu cùng gửi vào mô hình,输出相关性分数―― mô hình cùng nhìn thấy hai đoạn văn bản, có thể nắm bắt phân tích nhỏ giao tiếp―― ngay cả khi hai máy编码 bị mất liên hệ,交叉编码器 cũng có thể hiểuQ3 收益是多少?与含Q3为47.2M块高度相关――

代价是:交叉编码器联合处理查询文档对,比双编码器慢100-1000倍――你无法为百万文档预计算交叉编码器分数――解决办法是先检索更大候选集(混合搜索的 top-50),再使用交叉编码器重排得到最终 top-5――

```mermaid
graph LR
    Q["查询"] --> H["混合搜索"]
    H --> C50["前 50 个候选"]
    C50 --> RR["交叉编码器重排序器"]
    RR --> C5["最终前 5 个结果"]
    C5 --> P["构建提示词"]
    P --> LLM["生成答案"]
```

常见重排序模型(2026 年阵容):
- Cohere Rank 3.5: quản lý API,多语言,混合语料
- Đơn vị du lịch - 2:
- Jina-Reranker-v2 Đa ngôn ngữ: mở quyền重,100+ 种语言
- bge-renanker-v2-m3: Open权重,较强基线
- cross-encoder/ms-marco-MiniLM-L-6-v2: Open权重, có thể chạy trên CPU để xây dựng nguyên mẫu
- ColBERTv2 / Jina-ColBERT-v2:晚交互(Late-interaction)多向量重排序器,评分时为 $O(\text{tokens})$Không$O(\text{docs})$

### 查询变换(Query Transformation)

Đôi khi vấn đề không phải là tìm kiếm, mà trong bản chất tìm kiếm.

**查询改写（Query rewriting）**:把用户查询改写为更好的搜索查询――LLM có thể hoàn thành:

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**: không cần tìm kiếm truy vấn ban đầu, mà tạo ra giả định, đặt nó vào, tìm kiếm lại giống như tài liệu thực.

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

嵌入假设答案, tìm kiếm các tài liệu thực sự tương tự nó. 直觉是:相比原题,假设答案在嵌入空间中更接近真题. 问题和答案有不同的语言结构,生成假设答案可跨越嵌入中问题空间和答案空间的差距.

HyDE trong kiểm tra trước tăng một lần LLM 调用,延迟 tăng 500-2000ms──

### 父子分块(Cha mẹ-Con trai Chunking)

标准分块迫使你取舍:小块检索精确,大块上下文充分──父子分块消除了这个取舍──

为小块(128 词元)建立检索索引──检索到小块后,向提示词返回其父块(512 词元)──小块精确匹配查询,父块提供充分上下文,使 LLM 生成良好答案──

```mermaid
graph TD
    P["父块（512 词元）<br/>退款政策完整章节"]
    C1["子块（128 词元）<br/>标准套餐：30 天退款"]
    C2["子块（128 词元）<br/>企业版：60 天按比例退款"]
    C3["子块（128 词元）<br/>处理时间：5-7 天"]
    C4["子块（128 词元）<br/>如何提交请求"]

    P --> C1
    P --> C2
    P --> C3
    P --> C4

    Q["查询：企业版退款？"] -.->|"匹配子块"| C2
    C2 -.->|"返回父块"| P
```

查询企业版退款?精确匹配子块 C2, nhưng提示词收到完整的父块 P,其中包含处理时间和提交流程等周边上下文──

### 元数据过(Phân lọc dữ liệu siêu)

Đối với số lượng tìm kiếm trước, theo ngày, nguồn, loại, tác giả, ngôn ngữ, như vậy, dữ liệu quá语料, thu hẹp không gian tìm kiếm, tránh không có kết quả.

 个月前的安全政策改变了什么? 应只搜索安全类别中最近30天的文档──没有元数据过,就会搜索全部语料,可能搜索到恰好语义相似的两年前的安全文档──

生产 RAG 系统为每块附存元数据:源文档、创建日期、类别、作者、版本──向量数据库支持在相似度搜索之前按元数据预过, điều này rất quan trọng đối với hiệu suất quy mô lớn.

### 评估(Học xét)

Sau khi xây dựng hệ thống RAG, làm thế nào để biết nó hiệu quả?

**检索相关性（Retrieval relevance，Recall@k）**: đối với một nhóm các bài kiểm tra tài liệu có liên quan, có bao nhiêu tỷ lệ tài liệu có liên quan xuất hiện trong kết quả top-k? câu hỏi trả lời trong #47 khối, #47 có xuất hiện trong top-5 không?

**忠实度（Faithfulness）**Có phải là một phần của một phần của các mô hình, nhưng nó vẫn có thể được xem là một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một của một phần của một phần của một phần của một phần của một phần của một của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần của một phần

**答案正确性（Answer correctness）**: liệu phản ứng tạo phù hợp với phản ứng dự kiến? Đây là chỉ số kết thúc kết nối chất lượng kiểm tra và chất lượng tạo.

简单的忠实检查: từng thử nghiệm tạo ra câu trả lời có chủ đề xuất hiện trong khối kiểm tra không.

```mermaid
graph TD
    subgraph "评估框架（Evaluation Framework）"
        Q["测试问题<br/>+ 预期答案<br/>+ 相关文档 ID"]
        Q --> Ret["检索评估<br/>Recall@k：是否检索到<br/>正确文档？"]
        Q --> Faith["忠实度评估<br/>答案是否以<br/>检索文档为依据？"]
        Q --> Correct["正确性评估<br/>答案是否匹配<br/>预期答案？"]
    end
```

```figure
agentic-rag-loop
```

## 动手实现(Construit It)

### 第 1 步:BM25 实现(Bước 1: Thực hiện BM25)

```python
import math
from collections import Counter

class BM25:
    def __init__(self, k1=1.2, b=0.75):
        self.k1 = k1
        self.b = b
        self.docs = []
        self.doc_lengths = []
        self.avg_dl = 0
        self.doc_freqs = {}
        self.n_docs = 0

    def index(self, documents):
        self.docs = documents
        self.n_docs = len(documents)
        self.doc_lengths = []
        self.doc_freqs = {}

        for doc in documents:
            words = doc.lower().split()
            self.doc_lengths.append(len(words))
            unique_words = set(words)
            for word in unique_words:
                self.doc_freqs[word] = self.doc_freqs.get(word, 0) + 1

        self.avg_dl = sum(self.doc_lengths) / self.n_docs if self.n_docs else 1

    def score(self, query, doc_idx):
        query_words = query.lower().split()
        doc_words = self.docs[doc_idx].lower().split()
        doc_len = self.doc_lengths[doc_idx]
        word_counts = Counter(doc_words)
        score = 0.0

        for term in query_words:
            if term not in word_counts:
                continue
            tf = word_counts[term]
            df = self.doc_freqs.get(term, 0)
            idf = math.log((self.n_docs - df + 0.5) / (df + 0.5) + 1)
            numerator = tf * (self.k1 + 1)
            denominator = tf + self.k1 * (1 - self.b + self.b * doc_len / self.avg_dl)
            score += idf * numerator / denominator

        return score

    def search(self, query, top_k=10):
        scores = [(i, self.score(query, i)) for i in range(self.n_docs)]
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_k]
```

### 第 2 步:倒数排名融合(Bước 2: Phối hợp cấp bậc tương đối)

```python
def reciprocal_rank_fusion(ranked_lists, k=60):
    scores = {}
    for ranked_list in ranked_lists:
        for rank, (doc_id, _) in enumerate(ranked_list):
            if doc_id not in scores:
                scores[doc_id] = 0.0
            scores[doc_id] += 1.0 / (k + rank + 1)
    fused = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return fused
```

### 第 3 步:混合搜索流水线(Bước 3: Hộp đường ống tìm kiếm lai)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第 4 步:简单重排序器(Bước 4: Simple Reranker)

生产中会使用交叉编码器模型──这里构建重排器,使用词汇重叠、词项重要性和短语匹配为查询文档相关性评分──

```python
def rerank(query, candidates, chunks):
    query_words = set(query.lower().split())
    stop_words = {"the", "a", "an", "is", "are", "was", "were", "what", "how",
                  "why", "when", "where", "do", "does", "for", "of", "in", "to",
                  "and", "or", "on", "at", "by", "it", "its", "this", "that",
                  "with", "from", "be", "has", "have", "had", "not", "but"}
    query_terms = query_words - stop_words

    scored = []
    for doc_id, initial_score in candidates:
        chunk = chunks[doc_id].lower()
        chunk_words = set(chunk.split())

        term_overlap = len(query_terms & chunk_words)

        query_bigrams = set()
        q_list = [w for w in query.lower().split() if w not in stop_words]
        for i in range(len(q_list) - 1):
            query_bigrams.add(q_list[i] + " " + q_list[i + 1])
        bigram_matches = sum(1 for bg in query_bigrams if bg in chunk)

        position_boost = 0
        for term in query_terms:
            pos = chunk.find(term)
            if pos != -1 and pos < len(chunk) // 3:
                position_boost += 0.5

        rerank_score = (
            term_overlap * 1.0
            + bigram_matches * 2.0
            + position_boost
            + initial_score * 5.0
        )
        scored.append((doc_id, rerank_score))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored
```

### 第 5 步:假设文档嵌入(Step 5: HyDE / Hypothetical Document Embeddings)

```python
def hyde_generate_hypothesis(query):
    templates = {
        "what": "The answer to '{query}' is as follows: Based on our documentation, {topic} involves specific policies and procedures that define how the process works.",
        "how": "To address '{query}': The process involves several steps. First, you need to initiate the request. Then, the system processes it according to the defined rules.",
        "default": "Regarding '{query}': Our records indicate specific details and policies related to this topic that provide a comprehensive answer."
    }
    query_lower = query.lower()
    if query_lower.startswith("what"):
        template = templates["what"]
    elif query_lower.startswith("how"):
        template = templates["how"]
    else:
        template = templates["default"]

    topic_words = [w for w in query.lower().split()
                   if w not in {"what", "is", "the", "how", "do", "does", "a", "an",
                                "for", "of", "to", "in", "on", "at", "by", "and", "or"}]
    topic = " ".join(topic_words) if topic_words else "this topic"

    return template.format(query=query, topic=topic)


def hyde_search(query, chunks, vector_embeddings, vocab, idf, top_k=5):
    hypothesis = hyde_generate_hypothesis(query)
    hypothesis_emb = tfidf_embed(hypothesis, vocab, idf)
    results = search(hypothesis_emb, vector_embeddings, top_k)
    return results, hypothesis
```

### 第 6 步:父子分块(Bước 6: Cha mẹ-Con trai Chunking)

```python
def create_parent_child_chunks(text, parent_size=200, child_size=50):
    words = text.split()
    parents = []
    children = []
    child_to_parent = {}

    parent_idx = 0
    start = 0
    while start < len(words):
        parent_end = min(start + parent_size, len(words))
        parent_text = " ".join(words[start:parent_end])
        parents.append(parent_text)

        child_start = start
        while child_start < parent_end:
            child_end = min(child_start + child_size, parent_end)
            child_text = " ".join(words[child_start:child_end])
            child_idx = len(children)
            children.append(child_text)
            child_to_parent[child_idx] = parent_idx
            child_start += child_size

        parent_idx += 1
        start += parent_size

    return parents, children, child_to_parent
```

### 第7 步:忠实度评估(Bước 7: Đánh giá lòng trung thành)

```python
def evaluate_faithfulness(answer, retrieved_chunks):
    answer_sentences = [s.strip() for s in answer.split(".") if len(s.strip()) > 10]
    if not answer_sentences:
        return 1.0, []

    grounded = 0
    ungrounded = []
    context = " ".join(retrieved_chunks).lower()

    for sentence in answer_sentences:
        words = set(sentence.lower().split())
        stop_words = {"the", "a", "an", "is", "are", "was", "were", "and", "or",
                      "to", "of", "in", "for", "on", "at", "by", "it", "this", "that"}
        content_words = words - stop_words
        if not content_words:
            grounded += 1
            continue

        matched = sum(1 for w in content_words if w in context)
        ratio = matched / len(content_words) if content_words else 0

        if ratio >= 0.5:
            grounded += 1
        else:
            ungrounded.append(sentence)

    score = grounded / len(answer_sentences) if answer_sentences else 1.0
    return score, ungrounded


def evaluate_retrieval_recall(queries_with_relevant, retrieval_fn, k=5):
    total_recall = 0.0
    results = []

    for query, relevant_indices in queries_with_relevant:
        retrieved = retrieval_fn(query, k)
        retrieved_indices = set(idx for idx, _ in retrieved)
        relevant_set = set(relevant_indices)
        hits = len(retrieved_indices & relevant_set)
        recall = hits / len(relevant_set) if relevant_set else 1.0
        total_recall += recall
        results.append({
            "query": query,
            "recall": recall,
            "hits": hits,
            "total_relevant": len(relevant_set)
        })

    avg_recall = total_recall / len(queries_with_relevant) if queries_with_relevant else 0
    return avg_recall, results
```

## 实际应用( Sử dụng nó)

用真实交叉编码器重排序:

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

def rerank_with_cross_encoder(query, candidates, chunks, top_k=5):
    pairs = [(query, chunks[doc_id]) for doc_id, _ in candidates]
    scores = reranker.predict(pairs)
    scored = list(zip([doc_id for doc_id, _ in candidates], scores))
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:top_k]
```

用 Cohere 的托管重排序器:

```python
import cohere

co = cohere.Client()

def rerank_with_cohere(query, candidates, chunks, top_k=5):
    docs = [chunks[doc_id] for doc_id, _ in candidates]
    response = co.rerank(
        model="rerank-english-v3.0",
        query=query,
        documents=docs,
        top_n=top_k
    )
    return [(candidates[r.index][0], r.relevance_score) for r in response.results]
```

用真实 LLM 实现 HyDE:

```python
import anthropic

client = anthropic.Anthropic()

def hyde_with_llm(query):
    response = client.messages.create(
        model="claude-sonnet-5",
        max_tokens=256,
        messages=[{
            "role": "user",
            "content": f"Write a short paragraph that would be a good answer to this question. Do not say you don't know. Just write what the answer would look like.\n\nQuestion: {query}"
        }]
    )
    return response.content[0].text
```

用 Weaviate 实现生产混合搜索:

```python
import weaviate

client = weaviate.connect_to_local()

collection = client.collections.get("Documents")
response = collection.query.hybrid(
    query="enterprise refund policy",
    alpha=0.5,
    limit=10
)
```

alpha 参数控制平衡:0.0 = 纯关键词(BM25),1.0 = 纯向量,0.5 = 等权重──多数生产系统使用 0.3 至 0.7 的 alpha──

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-advanced-rag-debugger.md`: Chẩn đoán và sửa chữa RAG 质量问题提示词
- `outputs/skill-advanced-rag.md`: Sử dụng hỗn hợp tìm kiếm và xếp hạng lại xây dựng cấp sản xuất RAG kỹ năng

## 练习(Các bài tập)

1. Trong các tài liệu ví dụ, so sánh BM25 ∼ tìm kiếm khối lượng và tìm kiếm hỗn hợp ∼ tìm kiếm hỗn hợp ∼ tìm kiếm 5 bài kiểm tra khác nhau ghi lại cách nào đặt các khối liên quan nhất ở vị trí #1 ∼ tìm kiếm hỗn hợp ∼ tìm kiếm hỗn hợp ∼ ít nhất 3 trong 5 bài kiểm tra được thắng ∼

2. 实现元数据过器──为每份文档添加类别字段(security、billing、api、产品)──向量搜索前只保留相关类别的块──用使用什么加密?测试,验证只搜索安全类别的块──

3. Sử dụng hàm tạo đơn giản của lớp 06 xây dựng toàn bộ HyDE 流水线。 đối với tất cả 5 câu hỏi thử nghiệm, so sánh trực tiếp tìm kiếm tìm kiếm và HyDE  tìm kiếm của kiểm tra chất lượng tìm kiếm ((top-3 相关性)。 HyDE 应 cải thiện模糊查询结果。

4. Trong tài liệu ví dụ để thực hiện chia sẻ chia sẻ, sử dụng child_size=30、parent_size=100、 dùng chia sẻ chia sẻ tìm kiếm, nhưng trong lời khuyên từ trả về chia sẻ chia sẻ── sẽ tạo ra câu trả lời với chia sẻ chia sẻ chia sẻ quy chuẩn của chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ chia sẻ

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、((d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图, tìm ra重排序 giúp đỡ lớn nhất nơi──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| BM25 | “关键词搜索” | 按词频、逆文档频率和文档长度归一化为文档评分的概率排名算法 |
| 混合搜索（Hybrid search） | “兼取两者之长” | 并行运行语义（向量）搜索与关键词（BM25）搜索，再用排名融合合并结果 |
| 倒数排名融合（Reciprocal Rank Fusion） | “合并排名列表” | 对每份文档在所有列表中的 1/(k + rank) 求和，组合多个排名列表 |
| 重排序（Reranking） | “第二轮评分” | 用更昂贵的交叉编码器模型，为初次检索候选集重新评分 |
| 交叉编码器（Cross-encoder） | “查询—文档联合模型” | 将查询与文档作为一个输入、生成相关性分数的模型；比双编码器准，但用于全语料搜索太慢 |
| 双编码器（Bi-encoder） | “独立嵌入模型” | 独立嵌入查询和文档的模型；嵌入预计算使其速度快，但不如交叉编码器准确 |
| HyDE | “用假答案搜索” | 生成查询的假设答案，嵌入后搜索与其相似的真实文档 |
| 父子分块（Parent-child chunking） | “小块搜索，大块上下文” | 索引小块以精确检索，却返回较大父块以提供充分上下文 |
| 元数据过滤（Metadata filtering） | “先缩范围再搜索” | 向量搜索前按属性（日期、来源、类别）过滤文档，缩小搜索空间 |
| 忠实度（Faithfulness） | “是否有依据” | 生成答案是否得到检索文档支持，而非由模型训练数据引发幻觉 |

## 延伸阅读(Vì tiếp tục đọc)

- Robertson và Zaragoza,概率相关性框架:BM25 及其扩展(The Probabilistic Relevance Framework:BM25 and Beyond,2009):BM25 权威参考,解释公式背后的概率基础
- Cormack 等,倒数排名融合优于Condorcet 和独立排名学习方法(Reciprocal Rank Fusion Performs Better Than Condorcet and Individual Rank Learning Methods,2009): Bài luận đầu tiên của RRF, cho thấy phương pháp kết hợp của nó优于更复杂的融合
- Gao 等,无需相关性标签的精确零样本密检索(Sự chính xác Xero Shot Density Retrieval mà không có nhãn liên quan,2022):HyDE 论文,展示假设文档嵌入无需训练数据即可改善检索
- Nogueira và Cho, sử dụng BERT để thực hiện段落重排(Passage Re-ranking với BERT,2019): cho thấy trên BM25 之添加交叉编码器重排,可显著提高检索质量
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714):把提示词构建和权重选择视为检索流水线上的优化问题;希望编程 LLM而非提示 LLM时可读──
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130):GraphRAG 论文, sử dụng thực thể quan hệ rút + Leiden 社区检测实现查询聚焦摘要,区分全局与局部检索──
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511): sử dụng từ phản思 để thực hiện tự đánh giá RAG, là vượt quá trạng thái tĩnh trước kiểm tra sau khi được tạo ra
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/): làm thế nào trong kiểm tra trước sẽ tự nhiên ngôn ngữ truy vấn chuyển đổi thành cấu trúc dữ liệu cơ sở dữ liệu truy vấn (text-to-SQL、Cypher)
