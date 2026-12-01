# 检索增强生成(الإنتاج المُعزز من التمديد،RAG)

> علم ماجستير في التدريب كل شيء قبل الموعد النهائي، ولكن لا يعرف أي وثائق أو كود مكتبة أو سجلات الاجتماع السابقة.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG)介绍混合搜索、重排序和查询变换──

## 學习目標 (تعليم أهداف)

- 构建完整 RAG 流水线:文档加载、分块、嵌入、向量存储、检索和生成
- استخدام صحيح建立索引的向量数据库(ChromaDB、FAISS أو Pinecone)实现语义搜索(بحث معنوي)
- شرح تطبيقات القائمة على المعرفة لماذا تستخدم RAG أولاً بدلاً من التغييرات الصغيرة
- تستخدم معايير التحقق (معدل الدقة، ومعدل الدعوة) ومعايير إنتاج (معدل الوفاء، والرتباط) لتقييم جودة الجرعة

## مشكلة (المشكلة)

هل تقوم ببناء شركة؟ سؤال العملاء: ما هي سياسة إعادة الائتمان في مجموعة الأعمال؟ LLM  أجاب على حالة عامة بسياسة إعادة الائتمان في SaaS ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

微调( Fine-tuning) هو أحد الحلول: باستخدام داخل المستندات تدريب LLM، 再部署更新模型── إنها فعالة، ولكن المشكلة خطيرة: حساب تكلفة تحتاج إلى آلاف دولار؛

الحفاظ على النموذج لا يتغير، عندما تأتي المشاكل، قبل البحث عن المواد المتعلقة في مخزن المستندات، ضغط على النص في الملفات، دع النموذج يستخدم هذه المواد على النص على النص التالي.

## مفهوم (المفهوم)

### نمط RAG 模式 ((نمط RAG)

يمكن أن يتم تقسيم النموذج بأربعة مراحل:

```mermaid
graph LR
    Q["用户查询"] --> R["检索"]
    R --> A["增强提示词"]
    A --> G["生成"]
    G --> Ans["答案"]

    subgraph "检索（Retrieve）"
        R --> Embed["嵌入查询"]
        Embed --> Search["搜索向量存储"]
        Search --> TopK["返回 top-k 块"]
    end

    subgraph "增强（Augment）"
        TopK --> Format["将块格式化为提示词"]
        Format --> Combine["与用户问题组合"]
    end

    subgraph "生成（Generate）"
        Combine --> LLM["LLM 生成答案"]
        LLM --> Cite["答案以检索文档为依据"]
    end
```

查询 -> 检索 -> 增强提示词 -> 生成── كل نظام RAG 系统都遵循此模式──生产 RAG 系统的区别在各步细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词──

### لماذا (راغ) يضرب (راغ) التنسيق الجيد

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──大多数应用需要的是临时上下文──

الوضع الاخير هو: تحتاج النموذج إلى اعتماد فقط على النص المحدد لا يمكن تحقيقه.

### 嵌入模型(موديلات الإدمج)

嵌入(Embedding) نموذج سوف تحويل النص إلى 密向量──相似文本在高维空间产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但量几乎相同──猫坐子上则生成很不同的向量──

常见嵌入模型(2026 年阵容,完整分析见阶段 5 · 22):

| 模型 | 维度 | 提供商 | 说明 |
|-------|-----------|----------|-------|
| text-embedding-3-small | 1536（套娃，Matryoshka） | OpenAI | 多数场景中性价比最佳 |
| text-embedding-3-large | 3072（套娃） | OpenAI | 准确率更高，可截断至 256/512/1024 |
| Gemini Embedding 2 | 3072（套娃） | Google | MTEB 检索领先；8K 上下文 |
| voyage-4 | 1024/2048（套娃） | Voyage AI | 领域变体（代码、金融、法律） |
| Cohere embed-v4 | 1024（套娃） | Cohere | 多语言能力强，128K 上下文 |
| BGE-M3 | 1024（稠密 + 稀疏 + ColBERT） | BAAI（开放权重） | 一个模型提供三种视图 |
| Qwen3-Embedding | 4096（套娃） | Alibaba（开放权重） | 开放权重模型检索分数领先 |
| all-MiniLM-L6-v2 | 384 | 开放权重（Sentence Transformers） | 原型基线 |

هذا ليس لأن النظم الإنتاجية كلها تستخدم TF-IDF، ولكن من أجل تحديد المفهوم: إدخال المقال، حجم الخروج، حجم المقال مماثل لتوليد حجم مماثل.

### 向量相似度 ((مثل المتجه)

‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**余弦相似度（Cosine similarity）**: 两向量角的余弦,范围从 -1(相反) 到 1(相同)

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**:原始内积──模长更大的向量得分更高──模长携带信息时有用(更长文档可能更相关)。

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: المسافة المباشرة في المجال الحدودي. المسافة أكثر مماثلة.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度是标准方法──它按模长归纳化,因此能处理不同长度文档──人们说向量搜索时,几乎总是指余弦相似度──

### 分块策略(استراتيجيات التجزئة)

الملفات طويلة جدا، لا تناسب التثبيت في حجم واحد. 50 صفحة PDF ربما تكون بسبب وجود عشرات المواضيع وتتسبب في التثبيت السيئ.

**固定大小分块（Fixed-size chunking）**: كل N 词元切分,简单且可预测──512 词元块、50 词元重叠 يعني 1 块为词元 0-511, 2 块为 462-973,以此类推──重叠确保不会在不合适边界截断句子──

**语义分块（Semantic chunking）**: في الحدود الطبيعية قطع، مثل段落、章节 أو Markdown 标题── كل قطعة هي وحدات لغوية متسلطة── تحقيق أكثر تعقيدًا، ولكن نتائج البحث أفضل──

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ――章节仍然太大时,按段落边界切分;段落仍然太大时,按句子边界切分──这是方法的LangChain RecursiveCharacterTextSplitter,实践效果良好──

الحجم الأكبر من الناس يعتقدون أنه أكثر أهمية

- 太小(64-128 词元): كل قطعة نقص على النص التالي.
- 太大(2048+ 词元): كل قطعة تغطي العديد من الموضوعات، نادر释相关性── البحث عن بيانات الإيرادات، لكنها تحصل على 10% فقط من مجموعات الإيرادات、90% من عدد الكتل.
- 适宜范围(256-512 词元): 上下文足够自足,内容也足够聚焦、相关。

多数生产 RAG 系统使用 256-512 词元块、50 词元重叠──Anthropic 的 RAG 指南推此范围──

### 向量数据库(قواعد بيانات المتجهات)

بعد الحصول على إدخالها، تحتاج إلى تخزين وتحقيقها في مكان:

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

هذا الدروس يُبني مخزنًا بسيطًا لقطرات الحمية، ويتم وضع القطرات في القائمة، ويتم البحث عن شبيهات الأوتار العنفية. هذا يعادل مؤشر FAISS ، ويمكن أن يبدأ التباطؤ في 100،000 قطرة فقط عندما يبدأ الإنتاج.

### 完整流水线 ((الأنابيب الكاملة)

```mermaid
graph TD
    subgraph "索引构建（Indexing，离线）"
        D["文档"] --> C["分块"]
        C --> E["嵌入每个块"]
        E --> S["存储向量 + 文本"]
    end

    subgraph "查询（Querying，在线）"
        Q["用户查询"] --> QE["嵌入查询"]
        QE --> VS["向量搜索（top-k）"]
        VS --> P["用块构建提示词"]
        P --> LLM["LLM 生成答案"]
    end

    S -.->|"同一向量空间"| VS
```

في مرحلة الإنترنت، قد يستغرق الإنترنت ساعات معالجة الملايين من المستندات، يجب أن تستجيب في ثانية واحدة.

### 实际数值(أرقام حقيقية)

多数生产 RAG 系统采用 هذه العناصر:

- كل استفسار**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: كل استفسار استفسار محتويات 2500-5000 词元
- **完整提示词**: حوالي 8000-16,000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**: حسب المثال و حسب، 384-3072
- **索引吞吐量**: استخدام API 嵌入时, في كل ثانية 100-1,000 份文档
- **查询延迟**:检索 50-200ms، توليد 500-3000ms

```figure
rag-chunking
```

## 动手实现(بنيها)

### 第 1 步:文档分块(خطوة 1: تحطيم الوثائق)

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
```

### 第 2 步:TF-IDF 嵌入(خطوة 2: TF-IDF Embeddings)

نحن نبني وظيفة تسلط بسيطة. كلمة频逆文档频率 (((Term Frequency-Inverse Document Frequency,TF-IDF) ليست تسلط عصبي، ولكن يمكن تحويل النص إلى تسلط أهمية الكلمات.

```python
import math
from collections import Counter

def build_vocabulary(documents):
    vocab = set()
    for doc in documents:
        vocab.update(doc.lower().split())
    return sorted(vocab)

def compute_tf(text, vocab):
    words = text.lower().split()
    count = Counter(words)
    total = len(words)
    return [count.get(word, 0) / total for word in vocab]

def compute_idf(documents, vocab):
    n = len(documents)
    idf = []
    for word in vocab:
        doc_count = sum(1 for doc in documents if word in doc.lower().split())
        idf.append(math.log((n + 1) / (doc_count + 1)) + 1)
    return idf

def tfidf_embed(text, vocab, idf):
    tf = compute_tf(text, vocab)
    return [t * i for t, i in zip(tf, idf)]
```

### 第 3 步:余弦相似度搜索(خطوة 3: بحث عن تشابه الكويسين)

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)

def search(query_embedding, stored_embeddings, top_k=5):
    scores = []
    for i, emb in enumerate(stored_embeddings):
        sim = cosine_similarity(query_embedding, emb)
        scores.append((i, sim))
    scores.sort(key=lambda x: x[1], reverse=True)
    return scores[:top_k]
```

### 第 4 步:提示词构建(خطوة 4: بناء سريع)

في RAG 增强就在这里发生──取出检索块,格式化为提示词,要求LLM 根据所提供的上下文答──

```python
def build_rag_prompt(query, retrieved_chunks):
    context = "\n\n---\n\n".join(
        f"[Source {i+1}]\n{chunk}"
        for i, chunk in enumerate(retrieved_chunks)
    )
    return f"""Answer the question based ONLY on the following context.
If the context doesn't contain enough information, say "I don't have enough information to answer that."

Context:
{context}

Question: {query}

Answer:"""
```

### 第 5 步: كامل RAG 流水线(خطوة 5: خط أنابيب RAG الكامل)

```python
class RAGPipeline:
    def __init__(self):
        self.chunks = []
        self.embeddings = []
        self.vocab = []
        self.idf = []

    def index(self, documents):
        all_chunks = []
        for doc in documents:
            all_chunks.extend(chunk_text(doc))
        self.chunks = all_chunks
        self.vocab = build_vocabulary(all_chunks)
        self.idf = compute_idf(all_chunks, self.vocab)
        self.embeddings = [
            tfidf_embed(chunk, self.vocab, self.idf)
            for chunk in all_chunks
        ]

    def query(self, question, top_k=5):
        query_emb = tfidf_embed(question, self.vocab, self.idf)
        results = search(query_emb, self.embeddings, top_k)
        retrieved = [(self.chunks[i], score) for i, score in results]
        prompt = build_rag_prompt(
            question, [chunk for chunk, _ in retrieved]
        )
        return prompt, retrieved
```

### 第 6 步:生成(模拟)

في بيئة النمو، هنا تستخدم إيه بي إيه الـ LLM.

```python
def simple_generate(prompt, retrieved_chunks):
    query_words = set(prompt.lower().split("question:")[-1].split())
    best_sentence = ""
    best_score = 0
    for chunk in retrieved_chunks:
        for sentence in chunk.split("."):
            sentence = sentence.strip()
            if not sentence:
                continue
            words = set(sentence.lower().split())
            overlap = len(query_words & words)
            if overlap > best_score:
                best_score = overlap
                best_sentence = sentence
    return best_sentence if best_sentence else "I don't have enough information."
```

## 实际应用(استعمل ذلك)

接入真实嵌入模型和LLM,代码几乎不变:

```python
from openai import OpenAI

client = OpenAI()

def embed(text):
    response = client.embeddings.create(
        model="text-embedding-3-small",
        input=text
    )
    return response.data[0].embedding

def generate(prompt):
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return response.choices[0].message.content
```

أو استخدام الأنثروبيك:

```python
import anthropic

client = anthropic.Anthropic()

def generate(prompt):
    response = client.messages.create(
        model="claude-sonnet-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}]
    )
    return response.content[0].text
```

流水线相同, فقط تحتاج إلى استبدال وظيفة إدخال و وظيفة إنتاج.

需要大规模向量存储时, باستخدام قاعدة بيانات رسمية للحد الأقصى

```python
import chromadb

client = chromadb.Client()
collection = client.create_collection("my_docs")

collection.add(
    documents=chunks,
    ids=[f"chunk_{i}" for i in range(len(chunks))]
)

results = collection.query(
    query_texts=["What is the refund policy?"],
    n_results=5
)
```

Chroma في المعالجة الداخلية التثبيتات ، حيث يتم الوصول إلى جميع المينيLM-L6-v2 ، وسوف يتم تخزين الكمية في قاعدة البيانات المحلية.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-rag-architect.md`: لتصميم المشهد المحدد للمستخدمين RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`: تعليم مهارات بناء وترتيب الأجهزة الذكية RAG 流水线

## 练习(تمارين)

1. أن تكون الأرقام المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة في الملفات المستخدمة.

2. 块大小实验: تجربة 50、100、200、500 كلمة على نفس الملفات. كل عمل كبير يقدم 5 استفسارات نفسها، ويحسب عدد المرات التي يعود فيها الكتلة ذات الصلة إلى المجموعة الأولى.

3. 为每块添加元数据(源文档名称、块位置) 修改提示词模板,加入来源归属,使 LLM 引用来源──

4. 实现简单评估:给定 10 个问答对,将每一个问题送进RAG 流水线,测量检索块中包含答案的百分比.

5. 构建对话感知 RAG 流水线:保留近 3次交互历史,与检索块一起放进提示词──用追问测试,例如询问价格后继续问企业版 ??

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| RAG | “读你文档的 AI” | 检索相关文档，粘贴进提示词，并以这些文档为依据生成答案 |
| 嵌入（Embedding） | “文本转数字” | 文本的稠密向量表示，相似含义产生相似向量 |
| 向量数据库（Vector database） | “AI 搜索引擎” | 为向量存储和按相似度查找最近邻优化的数据存储 |
| 分块（Chunking） | “把文档切碎” | 将文档分为较小片段（通常 256-512 词元），使每段可独立嵌入与检索 |
| 余弦相似度（Cosine similarity） | “两个向量有多像” | 两向量夹角的余弦；1 = 同向，0 = 正交，-1 = 反向 |
| Top-k 检索（Top-k retrieval） | “取 k 个最佳匹配” | 从向量存储返回与查询最相似的 k 个块 |
| 上下文窗口（Context window） | “LLM 能看到多少文本” | LLM 单次请求可处理的最大词元数；检索块必须能容纳于其中 |
| 增强生成（Augmented generation） | “用给定上下文回答” | 以检索文档为上下文生成回答，而不只依赖训练知识 |
| TF-IDF | “词重要性评分” | 词频乘以逆文档频率，按词在语料中的区分度赋权 |
| 索引构建（Indexing） | “让文档可供搜索” | 对文档分块、嵌入和存储的离线过程，使其可在查询时搜索 |

## 延伸阅读(تعالي القراءة)

- لويس وغيره،الجهة نحو المهام المكثفة المعرفة من نوع NLP التفتيش زيادة إنتاج(التحقيق-الجيول المزدوجة لمهام المعرفة المكثفة من NLP،2020):مقال RAG الأصلي للبحث في الفيسبوك عن الذكاء الاصطناعي، سيتم أولاً الاختبار و بعد إنتاج النموذج شكلي
- الأنثروبات 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- مركز علم باينكون،ما هو RAG؟(ما هو RAG؟): واضحة عرض RAG 流水线,并讨论生产考量
- جملة-BERT:Reimers 与 Gurevych(2019):كل-MiniLM 嵌入模型背后的论文,展示如何训练用于语义相似度的双编码器
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906): دراسة الديمقراطية ، دليل على مجال مفتوحة في الأسئلة والإجابات 密双编码器检索优于BM25,奠定现代RAG 检索器的模式──
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): بناء RAG 流水线应掌握主要概念:数据加载器、节点解析器、索引、检索器、回答合成器──
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): نوع آخر من الوسائط المرتبطة، لتحقيق نفس النمط التجاري الأول والآخر للسلسلة الوحيدة التي يمكن تشغيلها.
