# 嵌入与向量表示(درسته ها و نمایشگرهای متری)

> 文本是离散的,数学是连续的. هر بار که شما در مورد جستجوی 文档 相似文档 比较含义 یا انجام بیش از کلید واژه های جستجو می کنید، شما همه به پردازی متصل به این دو جهان وابسته هستید.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(ماتریوشکا تراونکشن) و مطابق با ارزیابی هر نوع درجات انتخاب مدل。本课聚焦生产流水线(向量数据库、HNSW、相似性数学)。选择模型前请阅读阶段 5 · 22。

## 学习目标 (هدف های یادگیری)

- استفاده از API  ارائه دهنده و مدل منبع باز برای تولید متن در،并 محاسبه در، با همبستگی
- توضیح 嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(بحث معنوی)索引
- استفاده از بررسی基准(precision@k、召回率) ارزیابی嵌入质量,为任务选择合适模型

## 问题(مشکل)

شما 10،000张支持工单. 客户写道我的付款没有成功──你需要搜索类似的历史工单. 关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单用完全不同的词来描述同一问题.

این است که واژه ها با هم مطابقت ندارند. مشکل این است که زبان های انسانی در چندین روش برای بیان یک چیز استفاده می کنند.

شما نیاز به یک متن از معنی و نه نوشته شده است که تصمیم به شباهت است. نیاز به یک فضای ریاضی، خواهد بود که پرداخت من موفق نیست و معامله به من رد شده است. در عین حال خواهد بود که پرداخت من به صورت زمان به حساب  پیش فرستاده شده است.

این نوع از نمایش ها هم هست

## مفهوم

### 什么是嵌入 ((بدنوردی چیست؟))

嵌入是表示文本含义的浮点数密向量(密度 ویکتور) 密很重要: هر ابعاد هر یک از آنها حاوی اطلاعات هستند، متفاوت از اکثر ابعاد برای صفر است.

گربه نشسته و به اون شبيه ميشه`[0.023, -0.041, 0.087, ..., 0.012]`از 768 تا 3072 عدد تشکیل شده است.

### شکستن Word2Vec

در سال 2013، توماس میکولوف و همکارانش در Google منتشر کردند Word2Vec。

著名的结果是:

```
king - man + woman = queen
```

词嵌上向量运算能够捕捉语义关系──从男(((((男人) 到女人(((((女人) 的方向,大致与从国王(((国王) 到女王((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

Word2Vec 生成 300 维向量──无论上下文如何,每个词只有一个向量──河岸) 河岸) 银行账户银行账户银行账户中银行具有相同的嵌入性──这一局限推动了随后十年的研究──

### از کلمه تا جمله ((از کلمات به جملات)

词嵌表示单个词元―― سیستم تولید نیاز به嵌入 کل جمله、段落 یا文档 دارد، بنابراین چهار روش وجود دارد:

**取平均（Averaging）**: برای جملات تمام کلمات در میانگین نرخ دریافت می کنند. هزینه پایین است.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**: واضح آموزش مدل拉近相似对、推远不相似对──Sentence-BERT(Reimers 与 Gurevych,2019) این روش را اتخاذ کرده و به پایه مدل های مدرن ی داخلی تبدیل شده است──

**指令微调嵌入（Instruction-tuned embeddings）**: آخرین روشها: E5、GTE 等 مدل پذیرش وظایف پیش(search_query:、search_document:), tell the model should generate which types of embeddings, make a model can serve multiple tasks。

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

### 现代嵌入模型 (نمادها گنجانده شدن مدرن)

بازار چند دسته تولیداتی تشکیل شده است تا سال 2026 MTEB 分数,MTEB v2):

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

متن گسترده در قالب قالب بندی基准(Masssive Text Embedding Benchmark,MTEB) v2 覆盖检索分类、聚类、重排序和摘要等 100+项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已经达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;旅行/Cohere 在特定领域(金融、法律、代码)领先──决定采用前,必需用自己的查询进行基准测试──

### مشابهی (شبیه)

به دو اندازه ی ی یكپارچه سازی، سه روش برای اندازه گیری میزان شباهت استفاده می شود:

**余弦相似度（Cosine similarity）**: دو سیمه角的余弦, دامنه از -1(反向) تا 1(同向) ◦ آن را نادیده می گیرد:

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**: دو تار اصلی در داخل积── در بعد، آن برابر با با弦 شباهت است، و محاسبه سریعتر── در داخل داخل داده شده است، بنابراین نقطه جمع با با弦 به همان رتبه بندی می شود٬

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: فاصله مستقیم در فضای محوری٬ بیشتر شبیه، نسبت به تفاوت های اندازه حساس٬ در فضا موقعیت مطلق نه تنها جهت مهم است٬ استفاده می شود٬

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

زمان استفاده:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW (بایس های داده ویکتور و HNSW)

暴力相似度搜索 (Brute-force similarity search) به طور کامل با هر محفظه محفظه مقایسه می شود. برای هر یک از 100 میلیون محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محفظه محه محم محفظه محفظه محفظه محفظه محفظه محه محم محه محه محه محفظه محه محفظه محفظه محه محفظه محه محه محم

به طور کلی، این سیستم عامل برای حل این مشکل است.

1.  نمودار چند لایه از حجم ساخت
2.                                                                                                                                                                                                                                                               
3. 密层, بین حجم های در کنار هم ایجاد ارتباط کوچک
4.  جستجوی از طبقه بالا شروع شد، غرور پایین آمد و به تدریج به دست آمد
5. 以$O(\log n)$و نه$O(n)$                                                                                                                                                                                                                                                              

HNSW با کاهش دقت کم است، نرخ بازپرداخت معمولا 95-99 درصد است، در عوض سرعت قابل توجهی افزایش می یابد. برای 1000 میلیون تار، جستجوی خشونت آمیز به چند ثانیه نیاز دارد.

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

### 分块策略(استراتژی های خرد کردن)

文档太长,不适用只用一个量嵌入──50页 PDF 涵盖数十主题,其嵌入会变成所有内容的平均值,但不与任何具体内容相似──因此要把文档切成块,分别嵌入──

**固定大小分块（Fixed-size chunking）**: هر N 个词元切分,保留 M 个词元重叠――简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**در حد حاشیه جملات، ترکیب جملات را به حد بالا محدود کنید. هر قطعه حداقل شامل یک جمله کامل است.

**递归分块（Recursive chunking）**:اول سعی در بزرگترین مرز باشد، اگر هنوز خیلی بزرگ باشد، دوباره سعی در حد بندی شود، سپس حد بندی شود، آخر کار حرف بالا باشد.`RecursiveCharacterTextSplitter`,适合混合格式语料

**语义分块（Semantic chunking）**: ابتدا هر جمله را در یک مجموعه مشابه متصل کنید. سپس به یک مجموعه مشابه متصل شوید.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

دامنه مناسب سیستم های متعدد این است: هر بلاک 256-512 کلمه، 50 کلمه.

### 双编码器与交叉编码器(Bi-Encoders vs Cross-Encoders)

دو کدگر (دو کدگر) به طور جداگانه وارد سوالات و اسناد، دوباره مقایسه با حجم، سرعت، سرعت: پرسش فقط وارد یک بار، دوباره وارد اسناد پیش بینی شده با مقایسه، استفاده می شود برای بررسی.

交叉编码器(Cross-encoder) خواهد پرس و جوی به عنوان یک واردات، خروج ارتباط است.

مدل تولید این است: دو کدگر چکش top-100  کاندید،交叉编码器将其重排为 top-10──这是先检索后重排序(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

重排序模型:Cohere Rerank 3.5( प्रति 1000 بار سوال $2)、BGE-renanker-v2(免费、开源)、Jina Reranker v2(免费、开源)。

### 套娃嵌入 (متروشکا)

传统嵌入只能完整使用──1536 维向量需要1536 个浮点数,不重训就无法截断为256 维──

套娃表示学习(Matryoshka Representation Learning,Kusupati 等,2022) این مشکل را حل کرد. آموزش به مدل قبل از N 维 گرفتن مهمترین اطلاعات، مثل روس套娃.

OpenAI's متن-بند-۳- کوچک 和 متن-بند-۳- بزرگ 通过 `dimensions`参数 پشتیبانی 套娃截断―― درخواست 256 维 و نه 1536 维، می تواند ذخیره سازی به شش درصد کاهش یابد، در MTEB 基准 准确率 حدود 3-5% کاهش یابد―

### 二值量化(باینری کوانتزی)

1536 维嵌入以 float32 存储需要 6,144 字节──乘以 10000000份文档,仅向量占据 61 GB──

二值量化(باینری کوانتزیشن) هر浮点数 را به یکی تبدیل می کند:正值为1,负值为0。 ذخیره از 6,144 字节降至 192 字节,缩小 32 倍。相似度使用汉明距离 ((Hamming distance,统计不同位数) محاسبه,CPU 可用单条指令完成。

检索召回率约损失 5-10%──通常模式是: با استفاده از دو ارزش量化 در چندین میلیون وکتور اولین جستجوی را انجام دهید، دوباره با استفاده از تمام دقت وکتور به بالاترین 1000 重新评分── به این ترتیب با حافظه در سه و دو درصد، به دست آوردن تمام دقت 95% + دقت٬٬

```figure
cosine-similarity
```

## 动手实现(بنیادش کنید)

ما از صفر ساخت و ساز استفاده می کنیم.

### 第 1 步:文本分块( مرحله 1: متن شکستن)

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

### 第2 步: از零构建嵌入( مرحله 2: ساخت ادغام از ابتدا)

ما با استفاده از TF-IDF و L2 归结实现 ساده 密嵌入──它不是嵌入神经,但遵循同一契约:输入文本,输出固定大小向量,相似文本生成相似向量──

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

### 第3 步:相似度函数( مرحله 3: عملکردهای مشابه)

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

### 第4 步:支持暴力搜索的向量索引( مرحله 4: شاخص ویکتور با جستجوی نیروی خشن)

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

### 第 5 步:语义搜索引擎( مرحله 5: موتور جستجوی معنوی)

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

### 第6 步: مقایسه مشابهت شاخص (پای 6: مقایسه متریک شباهت)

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

## 实际应用(استفاده کنید)

接入生产嵌入 API 时,架构保持一致, فقط نیاز به تغییر嵌入器:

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

استفاده از OpenAI  انجام طرح: همان مدل, کمتر اندازه, ذخیره کمتر:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

256 维向量存储量降至六分之一―― برای 1000 میلیون پرونده، 10 GB در مقایسه با 61 GB――در استاندارد پایه، نرخ دقت حدود 3-5% کاهش یافته است――

استفاده کنین 重排序:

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

وابسته به API:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

ما ساخت وکتور انڈیکس 类与这些方案均兼容.

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-embedding-advisor.md`: برای موقعیت های خاص انتخاب مدل و استراتژی های پکیج
- `outputs/skill-embedding-patterns.md`آموزش مهارت های گنجانده شده توسط بدن هوشمند در محیط تولید

## تمرینات

1. **指标比较**: جدا از با وجود وجود رشته های مشابهت٬ نقطه جمع و فاصله، برای نمونه اسناد اجرا 5 سوال مشابه٬ ثبت هر 3 نتایج٬ کدام از شاخص های سوال نتیجه متفق نیست؟ چرا؟

2. **块大小实验**: تقسیم بندی: 50٬100٬200٬500 کلمه بلوک اندازه برای نمونه اسناد ساخت شاخصها٬ هر نوع 5 سوال، ثبت top-1 شباهت اندازه٬ نقشه برداری از رابطه بلوک اندازه با کیفیت جستجو، پیدا کردن بلوک ادامه رشد ادامه شروع به آسیب اثر موقعیت٬

3. **套娃模拟**: ساخت تولید 500 维 维 SimpleEmbedder, جدا جدا جدا جدا جدا جدا جدا 50、100、200、500 维, اندازه گیری هر قطع زیر بررسی و طلب طلب نرخ بازگشت چگونه به عقب می رود.

4. **二值量化**: خواهد شد که در موتور جستجو به 2 ارزش تبدیل شود ((正为 1,负为 0), به تحقق رسیدن به فاصله جستجو. خواهد بود که در 10 结果 با تمام دقت و باقی مانده شبیه سازی نتایج مقایسه, اندازه گیری تعدد.

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块――运行 同样查询,比较检索分数――遵循句子边界是否改善结果?

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- Mikolov 等,向量空间中词表示的高效估计(تقدیر موثر نمایش کلمات در فضای ویکتور (2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- Reimers 与 Gurevych,Sentence-BERT: استفاده از生 BERT 网络生成句子嵌入(Sentence-BERT: جملات گنجانده با استفاده از شبکه های سیام BERT,2019):介绍 چگونه برای تمرین برای استفاده از دو کدگر مشابه در درجه جملات، است پایه از مدل های مدرن嵌入
- Kusupati 等,套娃表示学习(Matryoshka Representation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- مالکوف و یاسونین، استفاده از طبقه بندی قابل هدایت小世界图 برای تحقق高效稳健的近似近邻(کارآمد و قوی نزدیکترین همسایه با استفاده از جدول های جهان کوچک شناور سلسله مراتبی2018):HNSW 论文,多数生产向量搜索背后的算法
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings): متن-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): تعریف لیست لیست گزارش شده 8 دسته از وظایف ((分类、聚类、成对分类、重排序、检索、语义文本相似度 STS、摘要、双语文本挖掘); باور هر یک از MTEB 分数前应先阅读。
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)در مورد دو کدگر و کدگر متقابل، استراتژی های پیک سازی و همچنین استفاده از این کلاس در ذخیره سازی RAG
