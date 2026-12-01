# उच्च श्रेणी RAG:分块、重排序与混合搜索(उन्नत RAG: चंकिंग, रैंकिंग, हाइब्रिड खोज)

> 基础 RAG 检索最相似的顶-k块── सरल प्रश्न लागू, लेकिन कई उछाल तर्क,模糊查询 और बड़े भाषणों का सामना करना मुश्किल है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结结合 Vectara/Anthropic 基准,涵盖全部六种分块算法:递归、语义、按句、父文档、晚分块、上下文检索──本课在此基础上介绍混合搜索、重排序、查询变换──

## 学习目标 (शिक्षा उद्देश्य)

- 实现保留文档结构与上下文的高级分块策略 (शब्द义、递归、父子)
- 构建结合 BM25 关键词匹配、语义向量搜索和交叉编码器重排器的混合搜索流水线
- 应用查询变换(Query परिवर्तन) तकनीक(HyDE、多查询、退一步), सुधार模糊 या जटिल समस्या का पता लगाएं
- 诊断并修复常见 RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题(प्रश्न)

आपने कक्षा 06 में बुनियादी RAG 流水线 का निर्माण किया है, जो कि छोटे भाषी सामग्री पर सीधे प्रश्नों को संभाल सकता है।

**模糊查询（Ambiguous query）** पिछले तिमाही में राजस्व कितना है?语义 खोज वापसी राजस्व रणनीति, राजस्व पूर्वानुमान, CFO राजस्व वृद्धि के दृष्टिकोण आदि ब्लॉक।$47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $47.2M  अधिक निकट पूछताछ

**多跳问题（Multi-hop question）** किस टीम में ग्राहक संतुष्टि स्कोर सबसे ज्यादा बढ़ता है? इसके लिए प्रत्येक टीम की संतुष्टि स्कोर को ढूंढना  तुलना करना और अधिकतम मूल्य ढूंढना  कोई एकल ब्लॉक नहीं है जिसमें उत्तर शामिल है, सूचना टीम रिपोर्ट में विखरी है

**大型语料问题（Large corpus problem）**: 2 मिलियन ब्लॉक, सही उत्तर में #1,847,293 ब्लॉक। शीर्ष-5 खोजें #14、#89,201、#1,200,000、#44 और #901,333 पर लौटती हैं। वे इनमेटेड स्पेस में बहुत करीब हैं, लेकिन कोई उत्तर नहीं है। इस पैमाने पर, निकटतम निकटतम खोज उद्धरणों के त्रुटियों को शीर्ष-के बाहर निकालने के लिए पर्याप्त है।

基础 RAG  असफल होने का कारण यह हैः 量相似度不等于相关性──块可能与查询语义相似,但无助于回答──高级 RAG 用四种技术解决:混合搜索(添加关键词匹配)、重排序(更仔细地为候选人评分)、查询变换(搜索前修正查询) 和更好分块(按合适粒度检查)──

## 概念(कन्सेप्ट)

### 混合搜索:语义与关键词(Hybrid Search: अर्थ + कीवर्ड)

语义搜索(向量相似度) 如何取消订阅的意思很好理解. 能匹配的终止套餐的步骤, भले ही दोनों में कोई साझा शब्द न हो. लेकिन यह सटीक匹配 को खो देता है।

关键词搜索(BM25) इसके विपरीत,擅长精确匹配──E-4021能完美匹配,但文档若写终止套餐,取消订阅就返回零结果──

混合搜索 (Hybrid search) एक साथ दोनों का संचालन, पुनः एकत्रित परिणाम

**BM25**(Best Match 25,Best Matching 25) एक मानक खोज शब्द है, जो 20 वीं शताब्दी के 90 के दशक से खोज इंजन का आधार रहा हैः

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

उनमें से tf(t,d) है शब्द t 在文档 d 中的词频,IDF(t) है逆文档频率,

简单说,文档包含查询词 (尤其是罕见词) 时,BM25 得分更高,但重复词的收益递减──含 50 营收文档,相关性不仅含一次文档的50 倍──

### 倒数排名融合(रिस्पोक्रिक रैंक फ्यूजन,RRF)

अब दो श्रेणी सूची है, एक सेक्टर सर्च से है, एक BM25 से है।

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

इनमें से k है सामान्य संख्या (आमतौर पर 60), जो कि शीर्ष स्थान पर पहुंचने से रोकने के लिए है।

向量搜索排 #1、BM25 排 #5 的文档得分为:1/(60+1) + 1/(60+5) = 0.0164 + 0.0154 = 0.0318

向量搜索排 #3、BM25 排 #2 的文档得分为:1/(60+3) + 1/(60+2) = 0.0159 + 0.0161 = 0.0320

आरआरएफ प्राकृतिक संतुलन दो प्रकार के संकेतों में से एक है। यह एक सूची में एक नंबर पर सबसे अधिक अंक प्राप्त करता है। यह बहुत स्थिर है क्योंकि यह रैंकिंग का उपयोग करता है, न कि मूल अंक का, इसलिए दो प्रणालियों में अंक वितरण के अंतर से प्रभावित नहीं होता है।

### 重排序(रैंकिंग)

检索(无论向量、关键词还是混合)快但不精确──它使用双编码器(双编码器):分别嵌入查询和每份文件,再比较──嵌入只计算一次并缓存,可扩展到数百万文件──

重排序交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器的使用: 交叉编码器也能理解 Q3 收益是多少? 与含Q3 的 含量: 含量:                                                                                                                            

代价是:交叉编码器联合处理查询文档对,比双编码器慢100-1000倍──你无法为百万文档预计算交叉编码器分数──解决办法是先检索更大候选集(混合搜索的前50),再使用交叉编码器重排得到最终前5──

```mermaid
graph LR
    Q["查询"] --> H["混合搜索"]
    H --> C50["前 50 个候选"]
    C50 --> RR["交叉编码器重排序器"]
    RR --> C5["最终前 5 个结果"]
    C5 --> P["构建提示词"]
    P --> LLM["生成答案"]
```

常见重排序模型(2026 साल阵容):
- सहकारी रेटिंग 3.5:托管 API,多语言,混合语料上召回提升最佳
- यात्रा पुनः रैंक-2.5:托管 API,托管方案中延迟最低
- Jina-Reranker-v2 बहुभाषी: खुला अधिकार, 100+ 种语言
- bge-renanker-v2-m3: खुला权重,较强基线
- क्रॉस-एन्कोडर/ms-marco-MiniLM-L-6-v2: ओपनवेट, CPU 运行以构建原型
- ColBERTv2 / Jina-ColBERT-v2:晚交互(लॉट-इंटरैक्शन)多向量重排序器,评分时为 $O(\text{tokens})$और $O(\text{docs})$

### 查询变换(Query परिवर्तन)

कभी-कभी प्रश्न खोज में नहीं होता है, बल्कि स्वयं में होता है। नई नीति परिवर्तन की यह बात क्या है? खराब खोज खोज है, कोई विशिष्ट शब्द नहीं हैं, इसमें भी अमूर्त हैं।

**查询改写（Query rewriting）**:  उपयोगकर्ता पूछताछ को बेहतर खोज पूछताछ के लिए पुनर्लिखित करें.LLM पूरा किया जा सकता हैः

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**: मूल खोज खोज की आवश्यकता नहीं है, बल्कि यह उत्पन्न करना है कि यह एक वास्तविक खोज है।

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

嵌入假设答案, खोज के समान वास्तविक दस्तावेज──直觉是: तुलना मूल प्रश्न, प्रश्न और उत्तर में वास्तविक उत्तर के निकटतम 嵌入空间 में 嵌入假设答案── प्रश्न और उत्तर में अलग-अलग भाषा संरचनाएं हैं, उत्पन्न假设答案 跨越嵌入中 प्रश्न空间和 उत्तर अंतरिक्ष के अंतर──

HyDE में एक बार LLM 调用 बढ़ाना, देरी बढ़ाना 500-2000ms──

### पिता子分块(माता-पिता-बच्चा चंकिंग)

标准分块迫使你取舍:小块检索精确,大块上下文充分──父子分块消除了这个取舍──

小块(128 词元) जाँच सूचकांक स्थापित करना──检索到小块后,向提示词返回其父块(512 词元)──小块精确匹配查询,父块提供充分上下文,使 LLM 生成良好答案──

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

查询企业版退款?精确匹配子块 C2, लेकिन提示词收到完整的父块 P,其中包含处理时间和提交流程等周边上下文──

### 元数据过(मेटाडेटा फ़िल्टरिंग)

                                                                                                                                                                                                                                                              

 पिछले महीने सुरक्षा नीति में क्या बदलाव आया है? केवल सुरक्षा श्रेणी में हाल के 30 दिनों के दस्तावेज़ों को खोजें कोई डेटा नहीं है, हम सभी सामग्री को खोजेंगे, संभवतः दो साल पहले की सुरक्षा दस्तावेज़ों को खोजें

उत्पादन RAG  प्रणाली प्रत्येक ब्लॉक के लिए अतिरिक्त डेटा के लिए हैः स्रोत दस्तावेज, निर्माण तिथि, श्रेणी, लेखक, संस्करण, और डेटाबेस के लिए एक समानता खोज से पहले डेटा के आधार पर समर्थन, जो बड़े पैमाने पर प्रदर्शन के लिए महत्वपूर्ण है।

### 评估(मूल्यांकन)

RAG सिस्टम बनाने के बाद, यह कैसे पता चलेगा कि यह प्रभावी है?

**检索相关性（Retrieval relevance，Recall@k）**प्रश्न उत्तर #47 ब्लॉक में, #47 क्या शीर्ष-5 में दिखाई दिया?

**忠实度（Faithfulness）**प्रश्नः क्या यह प्रश्न का उत्तर जांच के आधार पर दिया गया है? जांच के आधार पर, मॉडल ने कहा कि यह विश्वासघात है।

**答案正确性（Answer correctness）**: क्या उत्पादन प्रतिक्रिया अपेक्षित उत्तर से मेल खाती है? यह एक अंत-अंत सूचक है, जो जांच गुणवत्ता और उत्पादन गुणवत्ता को जोड़ता है।

简单的忠实检查: प्रत्येक परीक्षण में उत्पन्न उत्तर में मुख्य प्रश्न यह है कि क्या जांच खंड में वस्तुगत रूप से दिखाई देता है।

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

## 动手实现(यह निर्माण)

### 第 1 步:BM25 实现(चरण 1: BM25 कार्यान्वयन)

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

### 第 2 步:倒数排名融合(चरण 2: पारस्परिक रैंक फ्यूजन)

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

### 第 3 步:混合搜索流水线(चरण 3: हाइब्रिड खोज पाइपलाइन)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第 4 步:简单重排序器(चरण 4: सरल रेंकर)

生产中会使用交叉编码器模型──这里构建重排序器,词汇重叠、词项重要性和短语匹配为查询文档相关性评分──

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

### 第 5 步:假设文档嵌入(चरण 5: हाइडे / परिकल्पनात्मक दस्तावेज़ एम्बेडिंग)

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

### 第 6 步:父子分块(चरण 6: माता-पिता-बच्चा चकनाचूर)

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

### 第7 步:忠实度评估(चरण 7: वफादारी मूल्यांकन)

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

## 实际应用(इसे उपयोग करें)

उपयोग करें वास्तविक交叉编码器重排序:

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

उपयोग कोहरे के प्रबंधन के लिए पुनः व्यवस्थित करनेवालाः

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

उपयोग करने के लिए वास्तविक LLM 实现 HyDE:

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

उपयोग Weaviate 实现生产混合搜索:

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

अल्फा 参数控制平衡:0.0 = 纯关键词(BM25),1.0 = 纯向量,0.5 = 等权重──多数生产系统使用 0.3 至 0.7 的 अल्फा──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-advanced-rag-debugger.md`: निदान एवं सुधार RAG 质量问题提示词
- `outputs/skill-advanced-rag.md`: मिश्रित खोज और पुनः क्रमबद्धता के साथ निर्माण उत्पादन स्तर RAG के कौशल

## 练习(अनुশীলन)

1. उदाहरण दस्तावेजों में तुलना BM25 ≈ द्रव्यमान खोज और मिश्रित खोज ∞ 5 परीक्षण प्रश्नों पर अलग-अलग रिकॉर्ड किस विधि से सबसे संबंधित ब्लॉक को #1 ∞ में रखा जाना चाहिए ∞ मिश्रित खोज कम से कम 5 में से 3 में से एक पर जीत हासिल करना चाहिए ∞

2. 实现元数据过器──为每份文档添加类别字段(सुरक्षा、结算、api、产品)──向量搜索前只保留相关类别的块──用使用什么加密?测试,验证只搜索安全 类别的块──

3. ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒    ⇒                                                                                                        

4. उदाहरण दस्तावेज़ में, child_size=30、parent_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=30। child_size=30। child_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=100── child_size=30। child_size=30। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50। child_size=50।

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、((d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图,找出重排序帮助最大的地方──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- रॉबर्टसन और सारगोसा,概率相关性框架:BM25 及其扩展(प्रोबालिस्टिक प्रासंगिकता ढांचा:BM25 और Beyond,2009):BM25 权威参考,解释公式背后的概率基础
- कॉर्मेक 等,倒数排名融合优于康多塞 和独立排名学习方法(रिस्पोक्रल रैंक फ्यूजन कंडोसेट और व्यक्तिगत रैंक सीखने के तरीकों से बेहतर प्रदर्शन करता है,2009): आरआरएफ के मूल 论文, दिखाता है कि इसकी बेहतर है अधिक जटिल के लिए एकीकरण विधि
- Gao 等,无需相关性标签的精确零样本密检索(सटीक शून्य-शॉट घन निकासी बिना प्रासंगिकता लेबल,2022):HyDE 论文, प्रदर्शन假设文档嵌入无需训练数据即可改善检索
- Nogueira 与 Cho,BERT के साथ 段落重排序(Passage Re-ranking with BERT,2019): दिखाया गया कि BM25 पर जोड़ने के लिए交叉编码器重排序, महत्वपूर्ण रूप से सुधार कर सकता है
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714): 提示词构建和权重选择视为检索流水线上优化问题;希望编程 LLM而非提示 LLM时可读──
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130):GraphRAG 论文, प्रयोग实体关系抽取 + लीडेन 社区检测实现查询聚焦摘要,区分全局与局部检索──
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511): रिफ्सेक्स वर्ड के साथ आत्म-अभ्याख्याकरण आरएजी को प्राप्त करना, एक बुद्धिमान शरीर के रूप में विकसित होता है जो पहले से ही स्थिर है।
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/): कैसे में जाँच पूर्व में प्राकृतिक भाषा पूछताछ में परिवर्तित संरचनात्मक डेटाबेस पूछताछ में
