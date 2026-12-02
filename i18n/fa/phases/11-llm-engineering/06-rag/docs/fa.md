# 检索增强生成(بازیافت- افزوده نسل،RAG)

> LLM  می داند که قبل از پایان روز آموزش، همه چیز را نمی داند، اما اسناد شرکت شما را نمی داند ٬ کد کتابخانه یا اسناد جلسه هفته گذشته. ٬RAG ٬ از طریق بررسی اسناد مربوطه و قرار دادن کلمات راهنمایی برای حل این مشکل.٬ این گسترده ترین مدل تولید AI در حال نشر است.٬٬ اگر فقط از این دوره به دست ساخت چیزی را، در ساخت RAG 流水线٬٬٬

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG) معرفی شش گونه الگوی分块及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive) معرفی嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG) معرفی混合搜索、重排序和查询变换──

## 学习目标 (هدف های یادگیری)

- 构建完整RAG 流水线:文档加载、分块、嵌入、向量存储、检索和生成
- استفاده درست برای ایجاد شاخص ها در پایگاه داده های محور (ChromaDB、FAISS یا Pinecone)
- توضیح اینکه چرا استفاده از RAG به جای تنظیمات کوچک به اولویت می آید
- استفاده از شاخص های چک索 (استفاده از شاخص های دقت و تکرار) و شاخص تولید (استفاده از شاخص های وفاداری و ارتباط) ارزیابی کیفیت RAG

## 问题(مشکل)

شما برای شرکت ساخت چت آله ها. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

微调(Fine-Tuning) یک راه حل است: با استفاده از داخلی مستند آموزش LLM,再部署更新模型──有效,但问题严重:计算成本需要数千美元;文档一变,模型就过时;你无法知道模型引用了哪个来源;下个月公司若购买新产品线,还得再次微调──

راه حل دیگر RAG است. نگه داشتن مدل ثابت، مشکل زمانی که مشکل می آید، در جستجوی بخش های مرتبط در ذخیره اسناد، پیوند دادن به سوال در جمله، قبل از اینکه مدل با استفاده از این بخش ها در زیر پاسخ دهید.

## مفهوم

### مدل RAG 模式 ((نمونه RAG)

تمام مدل ها به چهار مرحله خلاصه می شوند:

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

查询 -> 检索 -> 增强提示词 -> 生成──每个RAG 系统都遵循这个模式──生产RAG 系统的区别在各步细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词──

### چرا RAG بهتر از Fine-Tuning است)

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──多数应用需要的是临时上下文──

یک نوع از شرایط: نیاز به مدل های صرفاً با استفاده از کلمات که به سبک مشخصی، زبان یا الگوی استدلال قابل اجرا نیستند.

### 嵌入模型(مدن های گنجانده شده)

嵌入(Embedding) مدل می تواند متن را به 密向量转换 کند.

常见嵌入模型(2026年阵容,完整分析见阶段 5 · 22):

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

این موضوع به خاطر این نیست که سیستم تولید با TF-IDF استفاده می کند، بلکه به منظور مشخص کردن مفهوم: وارد کردن متن، وارد کردن حجم، تولید حجم مشابه متن است.

### 向量相似度 ((شبیه متری)

به دو قطر مشخص شده، چگونه شباهت را اندازه گیری کنیم؟

**余弦相似度（Cosine similarity）**دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی از حروف: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی: دوقطبی:

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**:原始内积──模长更大的向量得分更高──模长携带信息时有用(更长文档可能更相关)。

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: فاصله مستقیم در فضای محيط. فاصله بیشتر از اندازه مشابه، نسبت به تفاوت اندازه حساس.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度 یک روش استاندارد است. به طور معمول به طور کامل به یکپارچه سازی می پردازد، بنابراین می تواند به خوبی با اسناد مختلف در طول انجام شود.

### 分块策略(استراتژی های خرد کردن)

文档太长,不适合嵌入单向量──50页 PDF 可能因为包含数十主题而产生糟糕嵌入──因此应将文档分块,分别嵌入──

**固定大小分块（Fixed-size chunking）**: هر N 词元切分,简单且可预测──512 词元块、50 词元重叠 به معنای 1 块为词元 0-511, 2 块为词元 0-511, 2 块为 462-973,以此类推──重叠确保不会在不合适边界截断句子──

**语义分块（Semantic chunking）**: در مرز طبیعی قطع، مانند段落、章节 یا Markdown عنوانها٬ هر قطعه یک واحد语义连贯 است٬ تحقق پیچیده تر است، اما بررسی بهتر است٬

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ――章节 هنوز هم خیلی بزرگ است،按段落边界切分;段落 هنوز هم خیلی بزرگ است،按句子边界切分──这是LangChain RecursiveCharacterTextSplitter的方法,实践效果良好──

块大小 مهم تر از آنچه مردم تصور می کنند:

- 太小(64-128 词元): هر بلاک کمبود روی زیر.
- 太大(2048+ 词元): هر بلاک شامل موضوعات مختلف است، علاقه ی کمیاب است.
- 适宜范围(256-512 词元): 上下文足够自足,内容也足够聚焦、相关。

多数生产 RAG 系统使用 256-512 词元块、50 词元重叠──Anthropic's RAG 指南推此范围──

### 向量数据库 (بایس داده های ویکتور)

 پس از ورود به سایت، نیاز به ذخیره و جستجو برای آنها وجود دارد.

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

در این دوره ساخت یک ذخیره ی ساده در حافظه وکتور، وکتور را در لیست قرار می دهد، و به دنبال شبیه سازی وکتور را انجام می دهد. این برابر با شاخص 平 FAISS است. ممکن است تا زمانی که به ۱۰۰ هزار وکتور شروع به تغییر کند.

### 完整流水线 (مجموع خط لوله)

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

در مرحله ای که هر پرونده ای به صورت یک بار اجرا می شود، مرحله ای که هر درخواست کاربر به صورت یک بار اجرا می شود، مرحله ای که هر درخواست کاربر به صورت یک بار اجرا می شود، مرحله ای که ممکن است چند ساعت طول بکشد تا چندین میلیون پرونده مورد بررسی قرار گیرد، مرحله ای که باید در یک ثانیه پاسخ داده شود.

### 实际数值(عدد های واقعی)

多数生产 RAG 系统 با استفاده از این پارامترها:

- هر بار که ازم پرسيدم**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: هر بار پرسش و بررسی محتوا 2500 تا 5000 کلمه است
- **完整提示词**: حدود 8000-16,000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
- **索引吞吐量**: استفاده از API 嵌入时, هر ثانیه 100-1,000 份文档
- **查询延迟**:检索 50-200ms، تولید 500-3000ms

```figure
rag-chunking
```

## 动手实现(بنیادش کنید)

### 第 1 步:文档分块( مرحله 1: کج کردن اسناد)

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

### 第 2 步:TF-IDF 嵌入( مرحله 2: TF-IDF ایمبید)

ما ساخت ساده گنجانده تابع. کلمات. متغیر در قالب فکانس.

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

### 第3 步:余弦相似度搜索( مرحله 3: جستجوی شباهت کوزین)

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

### 第 4 步:提示词构建( مرحله 4: ساخت سریع)

در RAG 增强就在这里发生了──取出检索块,格式化为提示词,要求LLM 根据所提供的上下文答──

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

### 第 5 步:完整RAG 流水线( مرحله 5: خط لوله کامل RAG)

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

در محیط تولید، در اینجا استفاده از LLM API.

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

## 实际应用(استفاده کنید)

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

یا استفاده از Anthropic:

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

流水线相同, فقط نیاز به جایگزینی تابع های داخلی و تابع تولید دارد.

需要大规模向量存储时, با پایگاه داده رسمی向量 جایگزین خشونت جستجویی:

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

Chroma در پردازش داخلی嵌入 شده است، با استفاده از تمام MiniLM-L6-v2 ، حجم ذخیره شده در پایگاه داده های محلی است.

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-rag-architect.md`: برای استفاده خاص از صحنه طراحی RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`آموزش مهارت های ساخت و ساز بدن هوشمند RAG 流水线

## تمرینات

1. برای مقایسه با نمونه های مستندات، کیفیت جستجو و بررسی. برای مثال، برای مقایسه با نمونه های مختلف، کیفیت جستجو و بررسی بهتر است.

2. 块大小实验: در یک مجموعه اسناد، سعی کنید 50、100、200、500 کلمه را انجام دهید. هر یک از آنها 5 سوال مشابه را انجام می دهد.

3. برای هر بلاک اضافه کنید: 源文档名称、块位置) ・修改提示词模板,加入来源归属,使 LLM 引用来源──

4. 实现简单评估:给定10个问答对,将每一个问题送进RAG流水线,测量检索块中含答案的百分比.

5. 构建对话感知 RAG 流水线:保留最近3次交互历史,与检索块一起放进提示词――用追问测试,例如问价后继续问企业版?

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- لیوس 等,面向知识密集型 NLP 任务的检索增强生成(بازیافت- افزوده نسل برای وظایف NLP دانش فشرده,2020): مقاله RAG اصلی تحقیق فیس بوک AI,将先检索后生成模式形式化
- 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- Pinecone 学习中心,什么是RAG?(RAG چیست؟):清晰展示RAG 流水线,并讨论生产考量
- جمله-BERT:Reimers 与 Gurevych(2019):تمام-MiniLM 嵌入模型背后的论文, نشان دادن چگونگی آموزش برای استفاده از دو کدگر
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906):DPR مقالات, اثبات open field سوال جواب中密双编码器检索优于BM25,奠定现代RAG 检索器的模式──
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): ساخت RAG 流水线应掌握 اصلی مفهوم: داده بارنده٬节点解析器٬索引٬检索器٬ پاسخ دهنده٬
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): یک نوع دیگر از تنظیم کننده سبک، با استفاده از دیدگاه های زنجیره ی واحد قابل اجرا برای تحقق همان مدل تولید پس از بررسی
