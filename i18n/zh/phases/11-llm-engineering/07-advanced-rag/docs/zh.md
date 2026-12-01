# 高级RAG:分块、重排序与混合搜索

> 基础RAG 检查最相似的顶级k块――简单的问题适用,但遇到多跳推理、模糊查询和大型语料就难以胜任――高级RAG(先进RAG) 让只能处理10份文件演示,变成处理1000万份文件的系统――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结合Vectara/Anthropic基准,涵盖全部六种分块算法:递归、语义、按句、父文档、晚分块、上下文检索――本课在此基础上介绍混合搜索、重排序、查询变换――

## 学习目标 (学习目标)

- 实现保留文档结构与上下文的高级分块策略 (语义、递归、父子)
- 构建结合BM25 关键词匹配、语义向量搜索和交叉编码器重排器的混合搜索流水线
- 应用查询变换(查询转换) 技术(HyDE、多查询、退一步),改善模糊或复杂问题的检查
- 诊断并修复常见RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题问题问题

你在第06课中构建了基础RAG流水线,能处理小语料上的直接问题.

**模糊查询（Ambiguous query）**上个季度营收是多少?语义搜索回归营收策略,营收预测,CFO对营收增长看法等块.$47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $查询时间:

**多跳问题（Multi-hop question）** 哪个团队的客户满意度分数增长最多? 需要查找各团队满意度分数、比较并找到最大值──没有单个块包含答案,信息分散在团队报告中──

**大型语料问题（Large corpus problem）**搜索返回#14、#89,201、#1,200,000、#44 和 #901,333──它们在嵌入空间中相近,但没有答案──在这种规模下,近似近邻搜索引入的差距足以挤出相关结果.

基础RAG 失败的原因是:向量相似度不等于相关性.块可能与查询语义相似,但没有帮助回答.高级RAG 用四种技术解决:混合搜索.

## 概念:概念

### 混合搜索:语义与关键词(混合搜索:语义 +关键词)

语义搜索(向量相似度) 擅长理解含义──如何取消订阅?能匹配终止套餐的步骤,即使两者没有共同词──但它会错失精确匹配──如果嵌入模型把E-4021当噪音,错误码E-4021可能不匹配含E-4021的块──

关键词搜索(BM25) 相反,擅长精确匹配──E-4021能完美匹配,但文档若写终止套餐,取消订阅就返回零结果──

混合搜索 (混合搜索) 同时运行两者,再合并结果──

**BM25**(最佳匹配 25,最佳匹配 25) 是搜索算法的标准关键词,自20世纪90年代以来一直是搜索引擎的基础.公式如下:

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

其中 tf(t,d) 是词 t 在文档 d 中的词频,IDF(t) 是逆文档频率,

简单地说,文档包含查询词 (尤其是罕见词) 当BM25得分更高,但重复词的收益递减.

### 倒数排名融合 (RRF)

现在有两个排名列表,一个来自向量搜索,一个来自BM25──如何组合?标准方法是倒数排名融合(RRF)──

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

其中,k是常数 (通常是60),防止排名第一的结果占据过大优势.

向量搜索排 #1、BM25 排 #5 的文档得分为:1/(60+1) +1/(60+5) =0.0164 +0.0154 =0.0318

向量搜索排 #3、BM25 排 #2 的文档得分为:1/(60+3) +1/(60+2) =0.0159 +0.0161 =0.0320

RRF自然平衡两种信号――在两个列表中排名的文档分数最高――在一个列表排名#1,另一个列表缺席的文档分数适中――它很稳定,因为使用排名而不是原始分数,因此不受两个系统分数分布差异的影响――

### 重排序(排名)

检索 (无论向量、关键词还是混合) 快但不精确――它使用双编码器 (双编码器):分别嵌入查询和每份文档,再比较――嵌入只计算一次并缓存,可扩展到数百万文档――

重排序使用交叉编码器(跨编码器):查询和候选文档一起送入模型,输出相关性分数――模型同时看到两段文本,可捕捉细粒度交互――即使双编码器漏了联系,交叉编码器也能理解Q3 收益是多少?与含Q3为47.2M块高度相关

代价是:交叉编码器联合处理查询文档对,比双编码器慢100-1000倍――你无法为百万文档预计算交叉编码器分数――解决方案是先检查更大候选集(混合搜索的前50),再使用交叉编码器重新排名得到最终前五――

```mermaid
graph LR
    Q["查询"] --> H["混合搜索"]
    H --> C50["前 50 个候选"]
    C50 --> RR["交叉编码器重排序器"]
    RR --> C5["最终前 5 个结果"]
    C5 --> P["构建提示词"]
    P --> LLM["生成答案"]
```

常见重排序模型(2026年阵容):
- 统一排名3.5:托管API,多语言,混合语料上的召回提升最佳
- 旅行重级-2.5:托管API,托管方案中延迟最低
- 简单: 开放权重100+种语言
- 开放权重,较强基线
- 开放权重,可在CPU运行以构建原型
- 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间: 时间:  时间: 时间:   时间: 时间: 时间:$O(\text{tokens})$而不是$O(\text{docs})$

### 查询变换(查询转换)

有时问题不在查询,而在查询本身. 什么是新政策变化? 是糟糕的查询,没有具体词项,嵌入也模糊.

**查询改写（Query rewriting）**您可以完成:

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**没有原始查询搜索,而是生成假设答案,将其嵌入,再搜索相似真实文档.

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

嵌入假设答案,搜索与它相似的真实文档――直觉是:相比原始问题,假设答案在嵌入空间中更接近真实答案――问题和答案有不同的语言结构,生成假设答案可跨越嵌入中问题空间和答案空间的差距――

延迟增加500-2000ms──原始查询检索质量差时,值得采用──

### 父子分块 (父母-孩子的)

标准分块迫使你取舍:小块检索精确,大块上下文充分――父子分块消除了这个取舍――

为小块(128 词元) 建立检索索引――检索到小块后,向提示词返回其父块(512 词元) ――小块精确匹配查询,父块提供充分上下文,使 LLM 生成良好答案――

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

查询企业版退款?精确匹配子块C2,但提示词收到完整的父块P,其中包含处理时间和提取交流程等周边上下文──

### 元数据过(元数据过)

根据日期,来源,类别,作者,语言等元数据过语料,缩小搜索空间,避免无关结果.

上个月安全政策发生了什么变化?应只搜索安全类别中最近30天的文档――没有数据过,就会搜索全部语料,可能搜索到恰好语义相似的两年前的安全文档――

生产RAG 系统为每块附存的数据:源文档、创建日期、类别、作者、版本──向量数据库支持在相似性搜索之前按元数据预测过,这对大规模性能至关重要──

### 评估

如何知道它有效?

**检索相关性（Retrieval relevance，Recall@k）**问题答案在#47块时,#47是否出现在前五?

**忠实度（Faithfulness）**查询块写60天退款窗,模型却说90天退款窗,就是忠诚度失败.模型虽然有正确的下文,但仍然产生幻觉.

**答案正确性（Answer correctness）**产量质量与产量质量结合的端到端指标.

简单的忠实检查:每次验证生成答案中的主张是否存在实质在检查块中.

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

## 动手实现(建立它)

### 第1步:BM25实现 (步骤1:BM25实施)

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

### 第2步:倒数排名融合(步骤2:相互级别融合)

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

### 第3步:混合搜索流水线(步骤3:混合搜索管道)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第4步:简单重排序器(步骤4:简单重排器)

生产中会使用交叉编码器模型──这里构建重排器,使用词汇重叠、词项的重要性和短语匹配查询文档相关性评分──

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

### 第5步:假设文档嵌入(步骤5:HyDE /假设文件嵌入)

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

### 第6步:父子分块(第6步:父母-孩子的碎)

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

### 第7步:忠实度评估 (第7步:忠实度评估)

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

## 实际应用 (使用它)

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

用Cohere的托管重排序器:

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

用真实LLM 实现HyDE:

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

用 实现生产混合搜索:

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

基本的生产系统使用0.3至0.7的阿尔法──

## 交付成果(发送它)

本课产出:
- `outputs/prompt-advanced-rag-debugger.md`诊断和修复RAG质量问题提示词
- `outputs/skill-advanced-rag.md`混合搜索和重排构建生产级RAG的技能

## 练习(练习)

1. 在示例文档中比较BM25、量量搜索和混合搜索――对5个测试查询分别记录了哪种方法将最相关的块放在#1.──混合搜索应至少在5个中3个中获胜──

2. 实现元数据过器──为每份文档添加类型字段(安全性、结账、片、产品)──向量搜索前只保留相关类块──用使用什么加密?测试,验证只搜索安全性 类块──

3. 用第06课的简单生成函数构建完整的HyDE流水线――对全部5个测试查询,比较直接查询查询和HyDE查询的查询质量――前三相关性――HyDE应改善模糊查询结果――

4. 在示例文档中实现父子分块,使用 child_size=30、parent_size=100──用子块搜索,但在提示词返回父块──将生成答案与 chunk_size=50 的标准分块比较──

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、(d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图,找出重排序帮助最大的地方──

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 罗伯逊与萨拉戈萨,概率相关性框架:BM25 及其扩展(概率相关性框架:BM25及以上,2009):BM25 权威参考,解释公式背后的概率基础
- 康德克等,倒数排名融合优于康德克和独立排名学习方法(互惠排名融合优于康德克和个人排名学习方法,2009):最初的RRF论文,表明其优于更复杂的融合方法
-  Gao 等,无需相关性标签的精确零样本密检索(精确零射密度检索没有相关性标签,2022):HyDE 论文,展示假设文档嵌入无需训练数据即可改善检索
- 诺格拉与乔,使用BERT进行段落重排(通过BERT,2019):表明在BM25上添加交叉编码器重排,可显著提高检索质量
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714)作为检索流水线上优化问题,希望编程LLM而不是提示LLM时可读.
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130)图:graphRAG论文,使用实体关系抽取 + 莱登 社区检测实现查询聚焦摘要,区分全局与局部检索――
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511)通过反思词元实现自评估RAG,是超越静态先检查后生成的智能体式前沿.
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/)如何在检索前将自然语言查询转换为结构化数据库查询 (text-to-SQL、Cypher)
