# 高级 RAG:分块、重排序与混合搜索(RAG پیشرفته: چانکینگ، رینکینگ، جستجوی هیبریدی)

> 基础 RAG 检索最相似的顶-k块―― ساده ترین سوال قابل استفاده، اما با بسیاری از استدلال ها٬模糊 پرسش ها و کلمات بزرگ مواجه است، دشوار است برای پیروزی――高级 RAG(Rag پیشرفته) اجازه می دهد فقط قادر به پردازش 10 نسخه از اسناد باشد، تبدیل به قادر به پردازش 1000 میلیون نسخه از اسناد سیستم――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结合 Vectara/Anthropic 基准,涵盖全部六种分块算法:递归、语义、按句、父文档、晚分块、上下文检索。本课在此基础上介绍混合搜索、重排序、查询变换。

## 学习目标 (هدف های یادگیری)

- 实现 حفظ ساختار اسناد و استراتژی های بالا و پایین
- 构建结合 BM25 关键词匹配、语义向量搜索和交叉编码器 重排器的混合搜索流水线
- 应用查询变换(تحول سوال)技术(HyDE、多查询、退一步), بهبود模糊 یا پیچیدگی مشکلات
- 诊断并修复常见 RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题(مشکل)

شما در کلاس 06                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

**模糊查询（Ambiguous query）** درآمد سه ماهه گذشته چقدر بود؟ 语义 جستجو بازگشت به استراتژی های درآمد, پیش بینی درآمد, CFO در مورد رشد درآمد و غیره.$47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $47.2م نزدیک تر به پرسش

**多跳问题（Multi-hop question）**:                                                                                                                                                                                                                                                              

**大型语料问题（Large corpus problem）**: 2 میلیون بلاک، پاسخ درست در #1,847,293 بلاک. 5  بررسی اما بازگشت #14 ٬ #89,201 ٬ #1,200,000 ٬ #44 و #901,333 ٬ آنها در فضای داخلی نزدیک هستند، اما هیچ پاسخ ندارد. در این مقیاس، تقریباً اشتباهات واردات جستجوی نزدیک به نزدیک به اندازه کافی برای حذف نتایج مربوط به بالا است.

基础RAG 失败的原因是:向量相似度不等于相关性──块可能与查询语义相似,但无助于回答──高级RAG 用四种技术解决:混合搜索(添加关键词匹配)、重排序(更仔细为候选评分)、查询变换(搜索前修正查询) 和更好的分块(按合适粒度检查)──

## مفهوم

### 混合搜索:语义与关键词(Hybrid Search: سیمانیک + کلید واژه)

语义搜索(向量相似度)擅长理解含义──如何取消订阅?能匹配终止套餐的步骤,即使两者没有共同词──但它会错失精确匹配──如果嵌入模型把E-4021当噪音,错码E-4021可能不匹配到含E-4021的块──

关键词搜索(BM25) برعکس،擅长精确匹配──E-4021能完美匹配,但文档若写终止套餐,取消订阅就返回零结果──

混合搜索 (بحث ترکیبی) همزمان در دو مورد، دوباره در دو مورد

**BM25**(Best Match 25,Best Matching 25) یک استاندارد کلیدی کلمه جستجو است که از دهه ۱۹۰۹ به همین ترتیب در سیستم جستجو استفاده می شود.

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

در میان این جمله ، tf(t ،d) 是词 t 在文档 d 中的词频,IDF(t) 是逆文档频率,

به عبارت ساده، اسناد شامل کلمات جستجو شده است (به خصوص نادر کلمات) در زمان BM25 امتیاز بیشتری دارد، اما بازده های بازده شده از جمله 50 بار در دست نوشته های بازده شده، ارتباط فقط 50 برابر در دست نوشته های بازده شده نیست.

### 倒数排名融合 ((مجموعه ی رتبه های متقابل،RRF)

در حال حاضر دو لیست رتبه بندی وجود دارد، یکی از جستجو در حجم و یکی از BM25.

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

از جمله k (معمولا 60) ، جلوگیری از نتایج رتبه اول از مزایای زیادی برخوردار است.

به اندازه جستجو شده # 1 、BM25 排 #5 的文档得分为:1/(60+1) + 1/(60+5) = 0.0164 + 0.0154 = 0.0318

به اندازه جستجو # 3٬BM25 排 #2 的文档得分为:1/(60+3) +1/(60+2) = 0.0159 + 0.0161 = 0.0320

RRF طبیعی توازن دو نوع سیگنال است. در هر دو لیست رتبه بندی بر اساس بالاترین امتیاز اسناد در یک لیست رتبه بندی #1 است. در یک لیست دیگر، امتیاز اسناد در لیست های غیر موجود در میان است.

### 重排序(درجات رتبه بندی)

检索(无论向量、关键词还是混合)快但不精确――它使用双编码器(双编码器):分别嵌入查询和每份文档,再比较――嵌入只计算一次并缓存,可扩展到数百万文档――

重排序使用交叉编码器(十字编码器): پرسش و کاندید文档 با هم ارسال به مدل،输出相关性分数――模型同时看两段文本,可捕捉细粒度交互―― حتی اگر دو编码器漏联系,交叉编码器也能理解Q3 收益是多少?与含Q3为47.2M块高度相关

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

常见重排序模型(2026年阵容):
- Cohere Rerank 3.5: مدیریت API,多语言,混合语料
- رتبه بندی مجدد سفر-2.5: API مدیریت، تاخیر در برنامه مدیریت حداقل
- Jina-Renanker-v2 چند زبانی:开放权重,100+ 种语言
- bge-reranker-v2-m3:                                                                                                                                                                                                                                                          
- کراس کدر/ms-marco-MiniLM-L-6-v2: OpenWight, قابل اجرا در CPU برای ساخت
- ColBERTv2 / Jina-ColBERT-v2:晚交互( دیر تعامل)多向量重排序器,评分时为 $O(\text{tokens})$و نه$O(\text{docs})$

### 查询变换(تحول سوال)

گاهی اوقات مشکل در جستجوی نیست، بلکه در خود جستجو است. این موضوع چیست؟  تغییر سیاست جدید؟ سوال جستجوی بد است، هیچ کلمه خاصی وجود ندارد، در هر سیستم جستجو نمی تواند مستندات درست را پیدا کند.

**查询改写（Query rewriting）**:把用户查询改写为更好的搜索查询――LLM می تواند انجام شود:

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**:: نه به جستجوی اصلی، بلکه به تولید فرضیه پاسخ، به جای آن، دوباره جستجو شبیه به مستندات واقعی

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

嵌入假设答案,搜索与它相似的真实文档――直觉是:相比原题,假设答案在嵌入空间中更接近真题――问题和答案有不同的语言结构,生成假设答案可跨越嵌入中问题空间和答案空间的差距――

HyDE در بررسی قبلی یک بار افزایش LLM 调用, تاخیر افزایش 500-2000ms──

### پدر子分块(پدر و فرزند چکنگ)

标准分块迫使你取舍:小块检索精确,大块上下文充分──父子分块消除了这个取舍──

برای کوچکترین قطعه (۱۲۸ کلمه) ایجاد چک索引. برای کوچکترین قطعه (۱۲۸ کلمه) ایجاد چک索引. برای کوچکترین قطعه (۱۲۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۲۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۲۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۲۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۳۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۳۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۳۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۳۸ کلمه) ، به عنوان یک چک索引. برای کوچکترین قطعه (۱۳۸ کلمه) ، برای کوچکترین قطعه (۱۳۵) ، برای کاملترین مقدار، برای کامل شدن در زیر صفحه (۱۳) ، برای LLM، برای رسیدن به یک پاسخ خوب، برای LLM، برای کسب کردن پاسخ های خوب.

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

查询企业版退款?精确匹配子块 C2,但提示词收到完整父块 P,其中包含处理时间和提交流程等周边上下文──

### 元数据过(فلتری متاداتا)

به اندازه جستجو قبل، بر اساس روز تاریخ، منبع، دسته بندی، نویسنده، زبان و غیره

 个月前的安全政策改变了什么? 应只搜索安全类别中最近30天的文档──没有元数据过,就会搜索全部语料,可能搜索到恰好语义相似的两年前的安全文档──

تولید RAG 系统 برای هر بلاک داده های موجود: منبع مستندات, ایجاد تاریخ, طبقه بندی, نویسنده, نسخه, پشتیبانی از پایگاه داده های محرک در جستجوی مشابهی قبل از پیش بینی داده های محرک, این برای عملکرد در مقیاس بزرگ بسیار مهم است.

### 评估(مقدره)

پس از ساخت سیستم RAG چطور میدونیم که کار میکنه؟

**检索相关性（Retrieval relevance，Recall@k）**در مورد یک گروه از سوالات آزمون در مورد اسناد مرتبط با: چه میزان از اسناد مرتبط در نتایج بالا ظاهر شده است؟ سوال پاسخ در #47 بلاک زمانی، #47 آیا در top-5 ظاهر شده است؟

**忠实度（Faithfulness）**: آیا پاسخ به این سوال بر اساس اسناد چکرو است؟ چکرو بلاک نوشته شده است60 天退款窗口, مدل می گوید90 天退款窗口,就是忠诚度失败.

**答案正确性（Answer correctness）**: آیا پاسخ تولید با پاسخ انتظار می رود؟ این شاخص از پایان به پایان است، که کیفیت جستجو را با کیفیت تولید ترکیب می کند.

简单的忠实检查: در هر آزمون، پرسش در مورد اینکه آیا در بلاک های چک وجود دارد، مطرح می شود.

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

## 动手实现(بنیادش کنید)

### 第 1 步:BM25 实现( مرحله 1: اجرای BM25)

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

### 第 2 步:倒数排名融合( مرحله 2: ادغام درجه متقابل)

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

### 第3 步:混合搜索流水线( مرحله 3: لوله جستجوی ترکیبی)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第4 步:简单重排序器( مرحله 4: ساده ررنکر)

در اینجا، استفاده از کلمات و کلمات و کلمات برای بررسی اسناد مرتبط با رتبه بندی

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

### 第 5 步:假设文档嵌入( مرحله 5: HyDE / فرضیه ثبت اسناد)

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

### 第6 步:父子分块( مرحله 6: پدر و مادر-بچه چکنگ)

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

### 第7 步:忠实度评估 ( مرحله 7: ارزیابی وفاداری)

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

## 实际应用(استفاده کنید)

استفاده از واقعی交叉编码器重排序:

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

استفاده از Cohere's托管重排序器:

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

استفاده از Weaviate 实现 تولید ترکیبی جستجو:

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

الفا 参数控制平衡:0.0 = 纯关键词(BM25),1.0 = 纯向量,0.5 = 等权重──多数生产系统使用 0.3 تا 0.7 的 الفا──

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-advanced-rag-debugger.md`: تشخیص و اصلاح RAG 质量问题提示词
- `outputs/skill-advanced-rag.md`: با استفاده از مخلوط جستجو و تنظیم مجدد ساخت و تولید درجه RAG مهارت

## تمرینات

1. در نمونه اسناد مقایسه BM25 ٬ جستجو و جستجو ترکیبی ٬ در 5 آزمون جستجو به طور جداگانه ثبت کنید که چگونه مربوط ترین بلوک را قرار دهید #1٬ جستجو ترکیبی باید حداقل در 3 از 5 مورد برنده شود٬

2. 实现元数据过器──为每份文档添加类别字段(安全性、结账、api、产品)──向量搜索前只保留相关类别的块──用使用什么加密?测试,验证只搜索安全性 类别的块──

3. با استفاده از بخش 6  کلاس ساده تولید تابع ساخت کامل HyDE 流水线。 برای تمام 5 آزمون سوال، مقایسه مستقیم سوال جستجو و HyDE 搜索的检索质量(top-3 相关性)。HyDE 应改善模糊查询结果。

4. در نمونه اسناد برای پیاده سازی پدر/بچه تقسیم بندی، با استفاده از child_size=30、parent_size=100、 با استفاده از تلاش برای فرزند/بچه، اما در پیشنهاد کلمه بازگشت پدر/بچه٬ پاسخ با استاندارد تقسیم بندی از chunk_size=50 تولید خواهد شد.

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、((d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图,找出重排序帮助最大的地方──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- رابرتسون و ساراگوزا،概率 مرتبط性框架:BM25 及其扩展( چارچوب مرتبطی احتمالی:BM25 و فراتر از آن,2009):BM25 权威参考,解释公式背后的概率基础
- Cormack 等,倒数排名融合优于Condorcet 和独立排名学习方法(مجموعه های متقابل رتبه از روش های یادگیری کاندورcet و درجه فردی (2009) بهتر است: مقاله اولیه RRF، نشان می دهد که روش های ترکیب پیچیده تر آن را بهتر می کند
- Gao 等,无需相关性标签的精确零样本密检索(精确 صفر شوت کثافت بازیافت بدون برچسب های مرتبط,2022):HyDE 论文,展示假设文档嵌入无需训练数据即可改善检索
- Nogueira 与 Cho, با استفاده از BERT 进行段落重排(پاسج ری ریکنگ با BERT,2019): نشان می دهد که در BM25 之上添加交叉编码器重排,可显著提高检索质量
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714):把提示词构建和权重选择视为检索流水线上的优化问题;希望编程 LLM而非提示 LLM时可读──
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130):گرافراگ 论文, استفاده از روابط فیزیکی استخراج + لیدن 社区检测实现查询聚焦摘要,区分全局与局部检索――
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511): با استفاده از反思词元实现自评估RAG، است فوق静态 پیش بررسی پس از تولید هوشیار جسم式 پیش沿――
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/)چگونه در چک索 پیش از آن به زبان طبیعی تبدیل به ساختار داده های پایگاه داده سوال
