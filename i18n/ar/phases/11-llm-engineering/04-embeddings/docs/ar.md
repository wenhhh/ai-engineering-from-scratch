# 嵌入与向量表示(التركيبات والممثليات المتجهة)

> 文本是离散的,数学是连续的. كل مرة تطلب فيها LLM 查找相似文档、比较含义或进行超越关键词的搜索,你都依赖于连接这两个世界的桥梁──这个桥梁就是嵌入 (嵌入) ──不理解嵌入,就不理解现代 AI,只是在使用它──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(ماتريوشكا قصة) و حسب التقييم الامتعداد 选择模型。本课聚焦生产流水线(向量数据库、HNSW、相似性数学)。选择模型前请阅读阶段 5 · 22。

## 學习目標 (تعليم أهداف)

- استخدام API  مُقدّم وموديل مفتوح المصدر توليد النصّة التّضمين،并计算 التّضمينات بين المتّضمنين
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(بحث معنوي)索引
- استخدام检索基准(precision@k、召回率) تقييم嵌入质量,为任务选择合适模型

## مشكلة (المشكلة)

لديك 10 آلاف 张支持工单──客户写道我的付款没有成功──你需要搜索类似历史工单──关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单用完全不同的词来描述同一个问题──

هذا هو الكلمات غير متطابقة (غير مطابقة الكلمات) مشكلة. يمكن استخدام لغات الإنسان بثلاثة طرق للتعبير عن نفس الشيء.

تحتاج إلى كتاب من المفاهيم بدلا من الكتابة التي تحدد التشابهات. تحتاج في مساحة رياضية معينة، سوف تكون عمليات الدفع غير ناجحة.

هذا هو الإشارة

## مفهوم (المفهوم)

### 什么是嵌入 ((ما هو التثبيت))

嵌入是表示文本含义的浮点数密向量(密度矢量) 密很重要: كل طول يحمل معلومات، على عكس معظم الامتدادات 零的稀疏表示(

القط يجلس على الدوام سوف يتغير لتشبه`[0.023, -0.041, 0.087, ..., 0.012]`تعبير: نظرة على النموذج، من 768 إلى 3072 个数字组成── هذه الأرقام رمزية تعني── أنت لن تلقي نظرة مباشرة على كل واحد منهم، ولكن مقارنة لهم──

### كلمة2Vec's突破(الكتبة2Vec's Breakthrough)

2013، توماس ميكولوف من جوجل وزملاؤه نشرت Word2Vec。 رؤيتهم الأساسية هي: تدريب شبكة العصبية على أساس كلمة قريبة توقع كلمة واحدة (أو على أساس كلمة قريبة توقع كلمة واحدة) ، أصبح الوزن المخفي على الطبقة المُعنى تعبيرات التيارات.

著名的结果是:

```
king - man + woman = queen
```

词嵌上向量运算能够捕捉语义关系──从男(((((男人) 到女人((((女人) 的方向,大致与从国王(((国王) 到女王(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

Word2Vec 生成 300 维向量── مهما كان ذلك، كل كلمة فقط واحد 向量──河岸) و银行 حسابات((银行 حسابات) 银行                                                                                                                                                                                                                                         

### 从词到句子 ((من الكلمات إلى الجملة)

词嵌入表示单个词元―― نظام الإنتاج يحتاج إلى إدخال جملة كاملة、段落或文档، لذلك ظهرت أربعة طرق:

**取平均（Averaging）**: للفصائل جميع الكلمات المتوسطة للحصول على متوسط القيمة. التكلفة منخفضة.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**: واضحة تدريب النموذج لا قريب مماثل إلى 推远不相似 إلى  احساس-BERT(Reimers و Gurevych,2019) تبني هذا النهج ، لتصبح أساسا لنموذج التثبيت الحديث  إعطاء  كيفية إعادة وضع الكلمة؟  و أحتاج إلى تعديل الكلمة ، فإن النموذج سيتعلم أن الاثنين يجب أن يكون لديهم نفس قطر تقريبا ً‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**指令微调嵌入（Instruction-tuned embeddings）**:最新方法──E5、GTE 等模型接收任务前(search_query:、search_document:), أخبر النموذج أن يخلق أي نوع من التثبيتات، يجعل النموذج يمكن أن يخدم العديد من المهام──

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

### 现代嵌入模型(موديلات إضافة حديثة)

تم تشكيل عدد قليل من فئات الإنتاج المختارة في السوق حتى بداية عام 2026:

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

كتب واسعة النطاق تمثيل في基准(Masssive Text Embedding Benchmark,MTEB) v2 覆盖检索分类、聚类、重排序和摘要等 100+ 项任务,分数越高越好──截至 2026 年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已经达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;Voyage/Cohere 在特定领域(金融、法律、代码) 领先──决定采用前,务必用自己的查询进行基准测试──

### (مقاييس التشابه)

عطيا اثنين من الاختبارات المثبتة، يمكن استخدام ثلاثة طرق لقياس درجة التشابه:

**余弦相似度（Cosine similarity）**: اثنين من حبال 角 余弦، المدى من -1(反向) إلى 1(同向) ・・・ فإنه يتجاهل模长:10 词句子与500 词文档若方向相同,也能得 1.0──这是90% 场景使用场景的默认选择──

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**: النقطة الأولى من اثنين من القطاعات. بعد ذلك، فإنه يساوي إلى الصورة المتوازية، وتحسب أسرع.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: المسافة المباشرة في الفضاء الحدودي.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

في وقت مناسب:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW(قواعد بيانات المتجهات و HNSW)

暴力相似度搜索(بحث عن تشابه قوة البروت) سوف يسأل مقارنة مع كل حجم تخزين.

إلى حجم قاعدة بيانات باستخدام قريبا قريبا قريبا قريبا قريبا قريبا قريبا،ANN) الخوارزمية لحل هذه المشكلة.

1.  صور متعددة المستويات من حجم البناء
2. الصفوف العالية والقليلة، وتحقيق اتصال طويل بين الصفوف العالية
3. الصفوف الوقوفية ، وتحقيق صلة صغيرة بين الصفوف الوقوفية
4. البحث من الأعلى من المستوى بدأ، الغرور ينخفض و يتفصّل تدريجياً
5. $O(\log n)$و لا$O(n)$                                                                                                                                                                                                                                                              

HNSW باستخدام ضياع الدقة القليل ((معدل استدعاء عادة ما يكون 95-99%) مقابل ارتفاع كبير في السرعة.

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

### 分块策略(استراتيجيات التجزئة)

الملفات طويلة جدا، غير مناسبة فقط مع تسلسل واحد. 50 صفحة PDF تغطي عشرات المواضيع، وتصبح تسلسلها متوسط قيمة كل المحتوى، ولكن لا تشبه أي محتوى محدد.

**固定大小分块（Fixed-size chunking）**: كل N 个词元切分,保留 M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**: في الحدود الحدودية للقواعد، تحديد مجموعة القواعد إلى الحدود العليا للقواعد. كل قطعة تحتوي على جملة كاملة على الأقل.

**递归分块（Recursive chunking）**: أولا حاول في الحدود الأكبر (→ الصفحة العنوان)                                                                                                                                                                                                                                                       `RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**: أولاً إدخال كل جملة، وإعادة إدخال مجموعة من جملات سلسلة مماثلة.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

المدى الملائم لعدد النظم هو: لكل قطعة 256-512 كلمة، و 50 كلمة تمتدد على نفسها.

### 双编码器与交叉编码器(بيكودرز مقابل كروس كودرز)

双编码器(Bi-encoder)分别嵌入查询和文档,再比较向量──速度快:查询只嵌入一次,再与预计算的文档嵌入比较──它用于检索──

交叉编码器(Cross-encoder) سوف تسأل والوثائق كدليل واحد من الدخول والخروج 相关性分数――速度慢: كل استفسار 文档 على كل ما يصل إلى النموذج الكامل―― ولكن معدل الدقة مرتفع جدا، لأنه يمكن أن يتركز في نفس الوقت على السؤال والوثائق الكلمات――

النمط الناتج هو: دوء编码器检索前-100 候选,交叉编码器将其重排为前-10──这就是先检索后重排序(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

重排序模型:Cohere Rerank 3.5( لكل 1000 مرة استفسار $ 2)、BGE-reranker-v2(免费、开源)、Jina Reranker v2(免费、开源)。

### 套娃嵌入(مدرشات ماتريوشكا)

传统嵌入只能完整使用──1536 维向量需要1536 个浮点数,不重训就无法截断为 256 维──

套娃表示学习(Matryoshka Representation Learning,Kusupati等,2022) حل هذه المشكلة── تدريب جعل النموذج من قبل N 维 التقاط المعلومات الأكثر أهمية، مثل روسيا套娃── سيتم 1536 维套娃嵌入截截至 256 维会损失一些精度، ولكن لا يزال يمكن استخدامها──

OpenAI's إضافة نصية-3-صغيرة 和 إضافة نصية-3-كبير 通過 `dimensions`参数支持套娃截断──请求 256维而不是 1536维,可储存降至六分之一,在MTEB基准上准确率约损失3-5%──

### 二值量化(تعدد ثنائي)

1536 维嵌入以 float32 存储需要 6,144 字节──乘以 10000000份文件, 只有向量占比 61 GB──

二值量化(بيناري كمية) سوف تحويل كل浮点数为一个:正值为 1,负值为 0。 تخزين من 6,144 字节降至 192 字节,缩小 32 倍──相似度使用汉明距离(Hamming distance,统计不同位数)计算,CPU 可用单条指令完成──

检索召回率约损失 5-10%──模式常见是: أولاً استخدام القيمة الثانية لتقييم البحث الأول على عدد من القيم المليونية، ثم استخدام القيمة الكاملة للتقييمات الجديدة على أعلى 1000.

```figure
cosine-similarity
```

## 动手实现(بنيها)

نحن نستخدم محركات البحث من الصفر، لا نستخدم قاعدة بيانات حجم، لا نستخدم API خارجية، لا نستخدم Python، ولا نستخدم numpy، لا نستخدم حسابات رياضية.

### 第 1 步:文本分块(خطوة 1: تحطيم النص)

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

### 第2 步: من零构建嵌入(خطوة 2: بناء التوابل من الصفر)

نحن نستخدم TF-IDF و L2 لتحقيق التثبيتات السرية البسيطة.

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

### 第3 步:相似度函数(الخطوة 3: وظائف التشابه)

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

### 第4 步:支持暴力搜索的向量索引(خطوة 4: مؤشر الناقل مع البحث عن القوة الخام)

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

### 第 5 步:语义搜索引擎(خطوة 5: محرك البحث التمويلي)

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

### 第 6 步: مقارنة مقارنة المقاييس المماثلة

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

## 实际应用(استعمل ذلك)

接入生产嵌入 API 时,架构保持一致,只需更换嵌入器:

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

استخدام OpenAI  إجراء قطعة قطعة: نفس النموذج، أقل درجة، أقل تخزين:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

خفضت نسبة تخزين 256 维向量的 تخزين إلى 6分之一. بالنسبة لمليون وثائق، كان 10 جيجابايت مقابل 61 جيجابايت.

استخدام المجموعة 重排序:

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

لا تعتمد على إدخال API:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

نحن نبني مجموعة من النقاط المتحركة المتحركة و هذه المخططات هي متوافقة.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-embedding-advisor.md`: تحذيرات لخيار المشهد المحدد
- `outputs/skill-embedding-patterns.md`: تعليم المهارات المضافة للكويت الذكية في بيئة الإنتاج بشكل فعال

## 练习(تمارين)

1. **指标比较**: تفرق بين شبيهة السيناريوات، والنقاط، والمسافة، على أوراق النسخة المثالية، 5 استفسارات متطابقة.

2. **块大小实验**: تخصيص حجم الكتل بـ 50٬100٬200٬500 كلمة كرمز بناء مؤشرات المثالية. كل نوع من 5 استفسارات، سجل العدد الأول من التشابهات. رسم العلاقة بين حجم الكتل والجودة المفتشة.

3. **套娃模拟**: بناء إنتاج 500 维  SimpleEmbedder، تقطع على حدة 50、100、200、500 维، قياس كل قطع تحت معدل الاحتجاز والردود.

4. **二值量化**: سيتم تحويل إدخال محرك البحث إلى ثاني قيمة ((صادقة = 1 ، ضئيلة = 0) ، لتحقيق المسافة بين البحث. سيتم مقارنة أفضل 10 نتائج مع نتائج التشابه بين كل الحبل والحبل.

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- ميكولوف 等,向量空间中词表示的高效估计(تقدير فعال لممثلي الكلمات في الفضاء المتجه (2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- ريمرز ومع Gurevych,Sentence-BERT: استخدام生 BERT 网络生成句子嵌入(Sentence-BERT: جملة تضمين باستخدام صيامية BERT-Networks,2019):介绍 كيفية التدريب على استخدام جملة درجة التشابه من جهاز إعداد جوهري,是现代嵌入模型的基础
- كوسوباتي 等,套娃表示学习(ماتريوشكا تمثيل التعلم,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- مالكو و ياشونين، استخدام فصيلة قابل للاستقبال في العالم الصغير، لتحقيق التقارير القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة القريبة،2018):HNSW 论文,多数生产向量搜索背后的算法
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):ترجمة النص-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): تعريف المجموعة المذكورة في تقرير 8 فئات من المهام ((分类、聚类、成对分类、重排序、检索、语义文本相似性 STS、摘要、双语文本挖掘);
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/): حول المعدل المزدوج والمعدل المتبادل استراتيجيات التجميع، وكذلك هذه الدورة تطبيقات الاختصاصية في الاحتفاظ RAG 流水线
