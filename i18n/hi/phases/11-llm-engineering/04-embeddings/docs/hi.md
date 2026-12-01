# 嵌入与向量表示(इम्बेडिंग्स और वेक्टर प्रतिनिधित्व)

> 文本是离散的,数学是连续的──每次要求LLM 查找相似文档、比较含义或进行超越关键词的搜索时,你都依赖于连接这两个世界的桥梁──这个桥梁就是嵌入 (嵌入)──不理解嵌入,就不理解现代AI,只是在使用它──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(मातृशोष्का काटना) तथा विभिन्न आकलनों के अनुसार आयाम चयन मॉडल。本课聚焦生产流水线(向量数据库、HNSW、相似度数学)。 चयन मॉडल 选择模型前请阅读阶段 5 · 22。

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग एपीआई  प्रदाता और ओपन सोर्स मॉडल उत्पन्न पाठ एम्बेड,并计算 एम्बेड के बीच余弦相似度 (कोसिन समानता)
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(समानात्मक खोज) सूचकांक
- प्रयोग检索基准(precision@k、召回率) मूल्यांकन嵌入质量,为任务选择合适模型

## 问题(प्रश्न)

आपके पास 10,000 张支持工单──客户写道我的付款没有成功──你需要搜索类似的历史工单──关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单用完全不同的词来描述同一个问题──

यही है शब्दकोश असंगत (शब्दों में असंगतता) समस्या── मानव भाषा में एक ही बात व्यक्त करने के लिए दर्जनों तरीके हैं── प्रत्येक शब्द को अर्थहीन, स्वतंत्र प्रतीक के रूप में देखा जाएगा, यह पता नहीं चल सकता कि  अस्वीकार और  असफल एक ही अवधारणा की ओर इशारा करते हैं──

आपको एक ऐसी पाठ की आवश्यकता है जो अर्थ से नहीं बल्कि शब्द से निर्णय लेता है कि समानता का क्या अर्थ है। आपको एक गणितीय स्थान पर, मेरे भुगतान को विफल करने और लेनदेन को अस्वीकार करने की आवश्यकता है, जबकि मेरे भुगतान को समय पर खाते में वापस ले जाने की आवश्यकता है, हालांकि वे एक शब्द में साझा हैं।

यह एक प्रकार का इम्बेड है।

## 概念(कन्सेप्ट)

### 什么是嵌入(क्या है एक एम्बेडिंग है?

嵌入是表示文本含义的浮点数密向量(घनत्व वेक्टर) 密 बहुत महत्वपूर्ण हैः प्रत्येक आयाम में जानकारी होती है, अधिकांश आयामों के विपरीत शून्य के लिए दुर्लभ अभिव्यक्ति है।

 बिल्ली बैठती है 子上会变为类似 `[0.023, -0.041, 0.087, ..., 0.012]`इसका अर्थ है कि आप सीधे एक एक करके नहीं देखेंगे, बल्कि उनकी तुलना करेंगे।

### Word2Vec के突破(The Word2Vec के सफलता)

2013 में, Google के टोमस मिकोलोव और उनके सहयोगियों ने वर्ड2वीसी को प्रकाशित किया।

著名的结果是:

```
king - man + woman = queen
```

词嵌上向量运算能够捕捉语义关系──从男(((男人) 女 (女人) के दिशा,大致与从国王((国王) 女王(((女王) के दिशा समान──此时,研究领域意识到几何可以编码含义──

Word2Vec उत्पन्न 300 维向量── चाहे ऊपर नीचे कैसे हो, प्रत्येक शब्द केवल एक 向量── नदी के तट पर  बैंक खाते  बैंक खाते  बैंक खाते में  बैंक  एक ही अंतर्निहितता है। इस सीमा ने बाद के दशक के शोध को बढ़ावा दिया।

### शब्द से वाक्य तक

词嵌表示单个词元――生产系统需要嵌入整个句子、段落或文档, इसलिए चार प्रकार के तरीके सामने आएः

**取平均（Averaging）**: वाक्य में सभी शब्द मात्रा में औसत मूल्य की मांग करते हैं। लागत कम है, लेकिन परिणाम अप्रत्याशित रूप से गलत है।

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**: स्पष्ट प्रशिक्षण मॉडल ला近相似对、推远不相似对──Sentence-BERT(Reimers 与 Gurevych,2019) इस पद्धति को आधुनिक एम्बेडेड मॉडल का आधार बनाकर अपनाएं──

**指令微调嵌入（Instruction-tuned embeddings）**: नवीनतम विधि──E5、GTE 等模型接收任务前(search_query:、search_document:), बताएं मॉडल को किस प्रकार का इम्बेड करना चाहिए, जिससे एक मॉडल कई कार्यों की सेवा कर सके──

```mermaid
graph LR
    subgraph "2013: Word2Vec"
        W1["国王（king）"] --> V1["[0.2, -0.1, ...]"]
        W2["女王（queen）"] --> V2["[0.3, -0.2, ...]"]
    end

    subgraph "2019: Sentence-BERT"
        S1["如何重置密码？"] --> E1["[0.04, 0.12, ...]"]
        S2["我需要修改密码"] --> E2["[0.05, 0.11, ...]"]
    end

    subgraph "2024：指令微调（Instruction-Tuned）"
        I1["search_query: 密码重置"] --> T1["[0.08, 0.09, ...]"]
        I2["search_document: 要重置密码，请点击……"] --> T2["[0.07, 0.10, ...]"]
    end
```

### 现代嵌入模型 (आधुनिक एम्बेडिंग मॉडल)

बाजार में कुछ उत्पादन वर्गों का चयन किया गया है।

| 模型 | 提供商 | 维度 | MTEB | 上下文 | 每 1M 词元成本 |
|-------|----------|-----------|------|---------|------------------|
| Gemini Embedding 2 | Google | 3072（套娃，Matryoshka） | 67.7（检索） | 8192 | $0.15 |
| embed-v4 | Cohere | 1024（套娃） | 65.2 | 128K | $0.12 |
| voyage-4 | Voyage AI | 1024/2048（套娃） | 66.8 | 32K | $0.12 |
| text-embedding-3-large | OpenAI | 3072（套娃） | 64.6 | 8192 | $0.13 |
| text-embedding-3-small | OpenAI | 1536（套娃） | 62.3 | 8192 | $0.02 |
| BGE-M3 | BAAI | 1024（稠密+稀疏+ColBERT） | 63.0 多语言 | 8192 | 开放权重 |
| Qwen3-Embedding | Alibaba | 4096（套娃） | 66.9 | 32K | 开放权重 |
| Nomic-embed-v2 | Nomic | 768（套娃） | 63.1 | 8192 | 开放权重 |

बड़े पैमाने पर文本嵌入基准(मॉसिव टेक्स्ट एम्बेडिंग बेंचमार्क,MTEB) v2 覆盖检索、分类、聚类、重排序和摘要等 100+ 项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;旅行/Cohere 在特定领域;;金融、法律、代码) 领先──决定采用前,必需用自己的查询进行基准测试──

### समानता संकेतक (Similarity Metrics)

 दो इम्बेडमेंट वेटर्स को दिए गए, समानता की डिग्री को मापने के तीन तरीके उपलब्ध हैंः

**余弦相似度（Cosine similarity）**: दो आयामों के 角 के余弦, दायरा -1 से 1 तक                                                                                                                                                                                                                                                      

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**दो तारों की मूल में积──向量归结 (Unit length) के बाद, यह शेष弦 की समानता के बराबर है, और गणना अधिक तेजी से।

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: द्रव्यमान अंतरिक्ष में सीधी रेखा की दूरी                                                                                                                                                                                                                                                          

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

अलग-अलग समय

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW(वेक्टर डेटाबेस और HNSW)

暴力相似度搜索 (Brute-force similarity search) प्रत्येक भंडारण के आकार के साथ तुलना करेगा।

向量数据库用近似近邻 (अंदाजी निकटतम पड़ोसी,ANN)算法 इस समस्या को हल करना

1. निर्माण के आकार का बहुस्तरीय चित्र
2.  शीर्ष स्तरीय दुर्लभ, दूरस्थ दूरी पर  के बीच लंबी दूरी की कड़ी स्थापित करना
3. 密層, परस्पर परस्पर द्रव्यमानों के बीच सूक्ष्मता का निर्माण
4.  खोज शीर्ष से शुरू, लालच नीचे और धीरे धीरे विस्तृत
5. 以 $O(\log n)$और $O(n)$का समय वापस आ रहा है

एचएनएसडब्ल्यू में कम सटीकता हानि (उपयोग दर आमतौर पर 95-99%) होती है, जिससे बड़ी गति से वृद्धि होती है।

```mermaid
graph TD
    subgraph "HNSW 层级（HNSW Layers）"
        L2["第 2 层（稀疏）"] -->|"长距离跳转"| L1["第 1 层（中等密度）"]
        L1 -->|"较短距离跳转"| L0["第 0 层（稠密，全部向量）"]
    end

    Q["查询向量"] -->|"从顶层进入"| L2
    L0 -->|"最近邻"| R["Top-k 结果"]
```

生产环境选择:

| 数据库 | 类型 | 最适合 | 最大规模 |
|----------|------|----------|-----------|
| Pinecone | 托管 SaaS | 零运维生产 | 数十亿 |
| Weaviate | 开源 | 自托管、混合搜索 | 100M+ |
| Qdrant | 开源 | 高性能、过滤 | 100M+ |
| ChromaDB | 嵌入式 | 原型、本地开发 | 1M |
| pgvector | Postgres 扩展 | 已在使用 Postgres | 10M |
| FAISS | 库 | 进程内、研究 | 1B+ |

### 分块策略(चक्रण रणनीतियाँ)

文档太长,不适合只用一个量嵌入──50页 PDF 涵盖了数十个主题,其嵌入会变成所有内容的平均值,但不像任何具体内容──因此要把文档切成块块,分别嵌入──

**固定大小分块（Fixed-size chunking）**: प्रत्येक N 个词元切分,保留 M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**: वाक्यों की सीमा में काटने में, वाक्यों को शब्दों की सीमा तक जोड़ना। प्रत्येक खंड में कम से कम एक पूर्ण वाक्य होता है। यह निश्चित आकार से बेहतर है, क्योंकि यह एक विचार को दो भागों में नहीं काटता है।

**递归分块（Recursive chunking）**: पहले प्रयास करें सबसे बड़ी सीमा में (Cutting) ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️`RecursiveCharacterTextSplitter`,适合混合形式语料──

**语义分块（Semantic chunking）**: पहले प्रत्येक वाक्य में इम्बेड करें, फिर से समान निरंतर वाक्य संयोजन में इम्बेड करें। मूल्य से कम इम्बेड करें जब नया ब्लॉक शुरू करें।

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

多数系统的适宜范围是: प्रति块 256-512 词元,重叠 50 词元──

### 双编码器与交叉编码器(बाइ-एन्कोडर बनाम क्रॉस-एन्कोडर)

双编码器(双编码器) 分别嵌入查询和文档,再比较向量──速度快:查询只嵌入一次,再与预计算的文档嵌入比较── इसे检索 हेतु प्रयोग किया जाता है──

交叉编码器(क्रॉस-एन्कोडर) एक इनपुट, आउटपुट संबंधितता के रूप में जांच और दस्तावेज को संकलित करेगा।

生产模式是: द्वि编码器检索前-100 候选人,交叉编码器将其重排列为前-10──这是先检索后重排列(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

重排序模型:Cohere Rerank 3.5( प्रति 1000 बार पूछताछ $ 2) ✓ BGE-renanker-v2(免费、开源) ✓ जिना Reranker v2(免费、开源) ✓

### 套娃嵌入 (मैत्रियोश्का एम्बेडिंग)

传统嵌入只能完整使用──1536 维向量需要1536 个浮点数,不重训就无法截断为 256 维──

套娃表示学习(Matryoshka Representation Learning,Kusupati आदि,2022) ने इस समस्या को हल किया।

OpenAI का पाठ-एम्बेडिंग-3-छोटा 和 पाठ-एम्बेडिंग-3-बड़ा 通过`dimensions`参数 समर्थन套娃截断── अनुरोध 256 维 बजाय 1536 维, भंडारण को घटाकर छक्का से एक कर सकता है, MTEB 基准 पर सटीकता दर में लगभग 3-5% का नुकसान──

### 二值量化(बाइनरी क्वांटिज़ेशन)

1536 维嵌入以 float32  भंडारण आवश्यकता 6,144 字节── गुणा 1000 मिलियन दस्तावेज़, केवल तरल मात्रा में 61 GB──

二值量化(बाइनरी क्वांटिज़ेशन) प्रत्येक浮点数转为一个:正值为 1,负值为 0── भंडारण 6,144 字节降至 192 字节,缩小 32 倍──相似度使用汉明距离(Hamming distance,统计不同位数)计算,CPU 可用单条指令完成──

检索召回率 लगभग 5-10% का नुकसान है। आम तरीका यह हैः पहले दो-मूल्य माप के साथ लाखों वेक्टरों पर पहली बार खोज करें, फिर से शीर्ष-1000 के लिए पूर्ण सटीकता वेक्टर का उपयोग करें।

```figure
cosine-similarity
```

## 动手实现(यह निर्माण)

हम शून्य से निर्माण भाषाई खोज इंजनों से हैं।

### 第 1 步:文本分块(चरण 1: पाठ Chunking)

```python
def chunk_text(text, chunk_size=200, overlap=50):
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks


def chunk_by_sentences(text, max_chunk_tokens=200):
    sentences = text.replace("\n", " ").split(".")
    sentences = [s.strip() + "." for s in sentences if s.strip()]
    chunks = []
    current_chunk = []
    current_length = 0
    for sentence in sentences:
        sentence_length = len(sentence.split())
        if current_length + sentence_length > max_chunk_tokens and current_chunk:
            chunks.append(" ".join(current_chunk))
            current_chunk = []
            current_length = 0
        current_chunk.append(sentence)
        current_length += sentence_length
    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return chunks
```

### 第 2 步: from零构建嵌入(चरण 2: खरोंच से निर्माण एम्बेडमेंट्स)

हम TF-IDF और L2 का उपयोग करके सरल गुप्त इम्बेडमेंट को प्राप्त करने के लिए करते हैं। यह तंत्रिका इम्बेडमेंट नहीं है, लेकिन एक ही अनुबंध का पालन करता हैः पाठ में प्रवेश, पाठ में स्थिर आकार का इम्बेडमेंट, पाठ में समान आकार का उत्पादन।

```python
import math
import numpy as np
from collections import Counter

class SimpleEmbedder:
    def __init__(self):
        self.vocab = []
        self.idf = []
        self.word_to_idx = {}

    def fit(self, documents):
        vocab_set = set()
        for doc in documents:
            vocab_set.update(doc.lower().split())
        self.vocab = sorted(vocab_set)
        self.word_to_idx = {w: i for i, w in enumerate(self.vocab)}
        n = len(documents)
        self.idf = np.zeros(len(self.vocab))
        for i, word in enumerate(self.vocab):
            doc_count = sum(1 for doc in documents if word in doc.lower().split())
            self.idf[i] = math.log((n + 1) / (doc_count + 1)) + 1

    def embed(self, text):
        words = text.lower().split()
        count = Counter(words)
        total = len(words) if words else 1
        vec = np.zeros(len(self.vocab))
        for word, freq in count.items():
            if word in self.word_to_idx:
                tf = freq / total
                vec[self.word_to_idx[word]] = tf * self.idf[self.word_to_idx[word]]
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec
```

### 第 3 步:相似度函数(चरण 3: समानता फ़ंक्शन)

```python
def cosine_similarity(a, b):
    dot = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(dot / (norm_a * norm_b))


def dot_product(a, b):
    return float(np.dot(a, b))


def euclidean_distance(a, b):
    return float(np.linalg.norm(a - b))
```

### 第 4 步:支持暴力搜索的向量索引(चरण 4: ब्रूट-फोर्स सर्च के साथ वेक्टर इंडेक्स)

```python
class VectorIndex:
    def __init__(self):
        self.vectors = []
        self.texts = []
        self.metadata = []

    def add(self, vector, text, meta=None):
        self.vectors.append(vector)
        self.texts.append(text)
        self.metadata.append(meta or {})

    def search(self, query_vector, top_k=5, metric="cosine"):
        scores = []
        for i, vec in enumerate(self.vectors):
            if metric == "cosine":
                score = cosine_similarity(query_vector, vec)
            elif metric == "dot":
                score = dot_product(query_vector, vec)
            elif metric == "euclidean":
                score = -euclidean_distance(query_vector, vec)
            else:
                raise ValueError(f"Unknown metric: {metric}")
            scores.append((i, score))
        scores.sort(key=lambda x: x[1], reverse=True)
        results = []
        for idx, score in scores[:top_k]:
            results.append({
                "text": self.texts[idx],
                "score": score,
                "metadata": self.metadata[idx],
                "index": idx
            })
        return results

    def size(self):
        return len(self.vectors)
```

### 第 5 步:语义搜索引擎(चरण 5: अर्थपूर्ण खोज इंजन)

```python
class SemanticSearchEngine:
    def __init__(self, chunk_size=200, overlap=50):
        self.embedder = SimpleEmbedder()
        self.index = VectorIndex()
        self.chunk_size = chunk_size
        self.overlap = overlap

    def index_documents(self, documents, source_names=None):
        all_chunks = []
        all_sources = []
        for i, doc in enumerate(documents):
            chunks = chunk_text(doc, self.chunk_size, self.overlap)
            all_chunks.extend(chunks)
            name = source_names[i] if source_names else f"doc_{i}"
            all_sources.extend([name] * len(chunks))
        self.embedder.fit(all_chunks)
        for chunk, source in zip(all_chunks, all_sources):
            vec = self.embedder.embed(chunk)
            self.index.add(vec, chunk, {"source": source})
        return len(all_chunks)

    def search(self, query, top_k=5, metric="cosine"):
        query_vec = self.embedder.embed(query)
        return self.index.search(query_vec, top_k, metric)

    def search_with_scores(self, query, top_k=5):
        results = self.search(query, top_k)
        return [
            {
                "text": r["text"][:200],
                "source": r["metadata"].get("source", "unknown"),
                "score": round(r["score"], 4)
            }
            for r in results
        ]
```

### 第 6 步: तुलना तुलना समानता मापदंड (Step 6: समानता मापदंडों की तुलना)

```python
def compare_metrics(engine, query, top_k=3):
    results = {}
    for metric in ["cosine", "dot", "euclidean"]:
        hits = engine.search(query, top_k=top_k, metric=metric)
        results[metric] = [
            {"score": round(h["score"], 4), "preview": h["text"][:80]}
            for h in hits
        ]
    return results
```

## 实际应用(इसे उपयोग करें)

接入生产嵌入 API 时,架构保持一致, बस में嵌入器 बदलने की आवश्यकता हैः

```python
from openai import OpenAI

client = OpenAI()

def openai_embed(texts, model="text-embedding-3-small", dimensions=None):
    kwargs = {"model": model, "input": texts}
    if dimensions:
        kwargs["dimensions"] = dimensions
    response = client.embeddings.create(**kwargs)
    return [item.embedding for item in response.data]
```

OpenAI का उपयोग करके                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

256 维向量的 भंडारण घटकर छ分之一 हो गया है। 1000 मिलियन दस्तावेजों के लिए, यह 10 GB है, जबकि 61 GB पर सटीकता दर मानक आधार पर लगभग 3-5% है।

उपयोग करें Cohere 重排序:

```python
import cohere

co = cohere.ClientV2()

results = co.rerank(
    model="rerank-v3.5",
    query="What is the refund policy?",
    documents=["Full refund within 30 days...", "No refunds after 90 days..."],
    top_n=3
)
```

API के स्थानीय एम्बेड पर निर्भर नहींः

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

हम निर्माण वेक्टर इंडेक्स 类与这些方案均兼容.

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-embedding-advisor.md`: विशिष्ट परिदृश्य के लिए चयन में एम्बेड मॉडल और रणनीति के सुझाव शब्द
- `outputs/skill-embedding-patterns.md`: उत्पादन वातावरण में कुशलतापूर्वक उपयोग करने के लिए बुद्धिमान शरीर को कौशल का उपयोग करना सिखाएं

## 练习(अनुশীলन)

1. **指标比较**: अलग से अतिरिक्त स्ट्रिंग समानता, बिंदु और यू से दूरी के साथ, उदाहरण दस्तावेज के लिए एक ही 5 प्रश्नों का संचालन करें।

2. **块大小实验**: 50、100、200、500 个单词的块大小以分别为例文档建索引── प्रत्येक प्रकार के 5 个查询,记录 top-1相似度分数──块大小与检索质量关系的绘图,找出块继续增长开始损害效果位置──

3. **套娃模拟**: 500 维 के लिए सरलEmbedder का निर्माण, अलग से काटने के लिए 50、100、200、500 维, प्रत्येक काटने के लिए मापने के लिए जांच और पुनः प्राप्ति दर कैसे घटती है।

4. **二值量化**:  खोज इंजन के एम्बेड को दो मानों में परिवर्तित करना                                                                                                                                                                                                                                                      

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 嵌入（Embedding） | “文本转数字” | 用几何邻近性编码语义相似度的稠密向量 |
| Word2Vec | “最早的经典嵌入” | 2013 年通过预测上下文词学习词向量的模型，证明向量运算可以编码含义 |
| 余弦相似度（Cosine similarity） | “两个向量有多相似” | 向量夹角的余弦；1 = 同向，0 = 正交，-1 = 反向 |
| HNSW | “快速向量搜索” | 分层可导航小世界图，多层结构支持 $O(\log n)$ 近似最近邻搜索 |
| 双编码器（Bi-encoder） | “分别嵌入，快速比较” | 分别将查询与文档编码为向量，支持预计算和快速检索 |
| 交叉编码器（Cross-encoder） | “慢但准确的重排序器” | 将查询—文档对联合送入完整模型处理，准确率更高，不支持预计算 |
| 套娃嵌入（Matryoshka embeddings） | “可截断向量” | 训练使前 N 维捕捉最重要信息的嵌入，支持可变大小存储 |
| 二值量化（Binary quantization） | “1 位嵌入” | 将浮点向量转为二值（仅符号位），配合汉明距离搜索，存储缩小 32 倍 |
| 分块（Chunking） | “切文档以便嵌入” | 将文档拆为 256-512 词元片段，使每段能独立嵌入和检索 |
| 向量数据库（Vector database） | “嵌入搜索引擎” | 为向量存储和大规模近似最近邻搜索优化的数据存储 |
| 对比学习（Contrastive learning） | “通过比较来训练” | 拉近相似对嵌入、推远不相似对嵌入的训练方法 |
| MTEB | “嵌入基准” | 大规模文本嵌入基准，覆盖 8 类任务的 56 个数据集，是比较嵌入模型的标准 |

## 延伸阅读( आगे पढ़ना)

- Mikolov 等,向量空间中词表示的高效估计(वेक्टर स्पेस में वर्ड प्रतिनिधित्व का कुशल अनुमान,2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- रीमरस और गुरेविच,Sentence-BERT: उपयोग生 BERT 网络生成句子嵌入(Sentence-BERT: सिआमी BERT-Networks का उपयोग करके वाक्य एम्बेडिंग,2019):介绍: कैसे अभ्यास करने के लिए प्रयोग करने के लिए वाक्य स्तर की समानता के द्वि编码器, है आधुनिक嵌入模型 का आधार
- कुसुपति 等,套娃表示学习(मैत्र्योश्का प्रतिनिधित्व शिक्षण,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文字嵌入-3
- मालकोव और यशूनिन, का उपयोग करके अलग-अलग स्तर पर可导航小世界图实现高效稳健的近似近邻(प्रभावी और मजबूत निकटतम पड़ोसी उपयोग करके पदानुक्रमित नेविगेबल लघु दुनिया ग्राफ,2018):HNSW 论文,多数生产向量搜索背后的算法
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):टेक्स्ट-एम्बेडिंग-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): परिभाषित सूची सूची रिपोर्ट्स के 8 प्रकार के कार्य ((分类、聚类、成对分类、重排序、检索、语义文本相似度 STS、摘要、双语文本挖掘); विश्वास किसी भी एकल MTEB 分数前应先阅读──
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/): दोहरे कोडिंग मशीन और पारस्परिक कोडिंग मशीन, इकोडिंग रणनीति, तथा इस पाठ्यक्रम के कार्यान्वयन के लिए संग्रहण 切分嵌入  भंडारण RAG 流水线 के अधिकार संदर्भ
