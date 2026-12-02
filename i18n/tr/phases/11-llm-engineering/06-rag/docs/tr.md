# 检索增强生成(Kendirme-Kahşedilen Nesil,RAG)

> LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG)介绍混合搜索、重排序和查询变换──

## 学习目标(Eğitim hedefleri)

- 构建完整RAG 流水线:文档加载、分块、嵌入、向量存储、检索和生成
- kullanmak için doğru bir şekilde oluşturmak için gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge gösterge hile ki,
- Bilgi tabanlı uygulamaların neden RAG'yi küçük değil öncelikli kullanıldığını açıklayın (cost, time efficiency, source attribution)
- Çekim göstergesi (RG) ve üretim göstergesi (RG)

## 问题(Problem)

Şirketler için yapılandırma sohbet makineleri. Müşteriler sorusu Enterprise paketi'nin geri ödeme politikası nedir?LLM  tipik SaaS  geri ödeme politikasının genel durumuna cevap verdi.  Gerçek politika 200 sayfalık iç wiki'de bulunmaktadır.

微调(Fine-tuning) bir programdır: içi dosya eğitimi ile LLM, 再部署更新模型──有效,但问题严重:计算成本需要数千美元;文档一变,模型就过时;你无法知道模型引用了哪个来源;下个月公司若购买新产品线,还得再次微调──

Diğer bir seçenek ise RAG'dir. Sorun geldiğinde, dosya depolarında ilgili bölümleri arama, önerilen sözcükteki soruları yapıştırmadan önce, bu bölümleri kullanarak modelin aşağıdaki cevaplara yerleştirilmesini sağlar.

## 概念(Konsep)

### RAG 模式(RAG Şablonu)

Tüm modül dört aşamaya dönüştürülebilir:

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

查询 -> 检索 -> 增强提示词 -> 生成──每个RAG 系统都遵循这个模式──生产RAG 系统的区别在各步细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词── 查询 -> 检索 -> 增强提示词 -> 生成── 生成── 生成── 生成── 生成── 增强提示词 -> 生成── 生成── 生成── 增强提示词 -> 生成── 生成── 检查── 检查── 检查── 检查── 检索── 检查── 检索── 增强提示词 -> 生成── 生成── 生成── 生成── 检测── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检查── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测── 检测

### RAG Neden İyi Düzenlemeyi Yaptırır?

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──大多数应用需要是临时上下文──

微调占优'un bir durumu: sadece önerilerle sözcüklerin gerçekleştirilmeyen belirli stil, ses veya düşünce biçimlerini kullanmak gerekir.

### 嵌入模型(Embedding Models)

嵌入(Embedding) model, metni 密向量に変換する.  密向量に変換する.  模様文本在高维空间で相近向量に生成する.  密码を再置する.  和  密码の変更が必要.  密码  密码  密码  密码  密码  密码  密码  密量  密量  密量  密量  密量  密量  密量  密量  密量  密量  密量  密量  密量  密量 密量  密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 密量 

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

Bu ders TF-IDF ile kendi kendine basit bir yerleştirme oluşturur. Bu, üretim sistemlerinin TF-IDF ile kullanıldığı için değil, ancak kavramı konkretleştirmek için: giriş metin, çıkış metin, benzer metinlerin benzer metin oluşturması için.

### 向量相似度 (Vektor benzerliği)

 iki vektör belirlenince, benzerliği nasıl ölçülebilir?

**余弦相似度（Cosine similarity）**İki yönlü 角 üyü, aralığı -1 相反) ile 1 相反) arasında.

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**:原始内积──模长更大的向量得分更高──模长携带信息时有用(更长文档可能更相关)。

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**:                                                                                                                                                                                                                                                               

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度 standart bir yöntemdir. Bu yöntem uzunluğunun birleştirilmesine göre, farklı boyutlu dosyaları iyi işleyebilir.

### 分块策略(Kürükleme Strategiları)

文档太长,不适合嵌入单向量──50页 PDF 可能由於包含数十个主题而产生糟糕嵌入──因此应将文档分块,分别嵌入──

**固定大小分块（Fixed-size chunking）**: Her N 词元切分,简单且可预测;;512 词元块、50 词元重叠, 0-511 词元, 462-973 词元重叠, 词元块,重叠, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元块, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词元, 词, 词元, 词元, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词, 词,

**语义分块（Semantic chunking）**:: dans la nature bordre 切分,如段落、章节或 Markdown 标题──每块都是连贯的语义单位──实现更复杂,但检索效果更好──

**递归分块（Recursive chunking）**İlk deneme: First attempt maximum border (→ bölüm başlığı) ・・・ bölüm hala çok büyük zaman, aşamada sınır kesimi; aşamada da çok büyük zaman, aşamada sınır kesimi。 bu LangChain RecursiveCharacterTextSplitter'ın yöntemidir, pratikte iyi etkilidir。

İnsanların hayal etmesinden daha önemli olan:

- 太小(64-128 词元): 它上季度增长15%若不知道它指什么,就没有意义──
- 太大(2048+ 词元): Her blok çok sayıda konuyu kapsar,稀释相关性── arama gelir verileri, ancak sadece %10 讲营收、90% 讲人数块──
- 适宜范围(256-512 词元): 上下文足够自足,内容也足够聚焦、相关。

Çoğu üretim RAG 系统使用 256-512 词元块、50 词元重叠──Antropic's RAG 指南推此范围──

### 向量数据库 (Vektor Veritabanları)

嵌入bildikten sonra, depolama ve arama yapılması gereken yerler.

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

Bu ders basit bir内存向量存储 oluşturur, vektörleri bir listeye yerleştirecek, şiddetli 弦 benzerliği arama yapacaktır. Bu, FAISS'ın 平索引ine eşittir.

### 完整流水线 (Tüm boru hattı)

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

İndeks aşaması, her belge bir kez çalıştırılır, sorgu aşaması, her kullanıcı istekleri çalıştırılır.

### 实际数值(Gerçek Sayılar)

Çoğu üretim RAG  sistemi bu parametreleri kullanıyor:

- Her sorgu sorgu**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: Her sorgu sorgu içeriği 2.500-5.000 词元
- **完整提示词**: yaklaşık 8.000-16.000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**: 依模型而定,为 384-3072
- **索引吞吐量**: API kullan 嵌入时,每秒 100-1,000 份文档
- **查询延迟**:检索 50-200ms, üretmek 500-3000ms

```figure
rag-chunking
```

## 动手实现(Build It)

### 第 1 步:文档分块(Adım 1: Belge Çunking)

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

### 第 2 步:TF-IDF 嵌入(Adım 2: TF-IDF Eklemleri)

Biz basit bir yerleştirme işlevi oluştururuz. Sözcük sıklığı/öntemli bir belge sıklığı (Term Frequency-Inverse Document Frequency, TF-IDF) ne de sinir yerleştirme değildir.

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

### 第 3 步:余弦相似度搜索(Adım 3: Kosin benzerliği arama)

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

### 第 4 步:提示词构建(Adım 4: Hızlı İnşaat)

RAG'de 增强就在这里发生──取出检索块,形式化为提示词,要求LLM 根据所提供的上下文答──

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

### 第 5 步:完整RAG 流水线(Adım 5: Tam RAG boru hattı)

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

Üretim ortamında, burada LLM API kullanmak için kullanılır.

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

## 实际应用(Use It)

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

veya kullan Anthropic:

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

流水线相同, sadece yerleştirme işlevi ve oluşturma işlevi değiştirmek gerekir.

需要大规模向量存储时,正式向量数据库的替代暴力搜索:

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

Chroma içinde işleme gömülmesi içinde tüm MiniLM-L6-v2 kullanımı ile varsayılır), kendiliğinden veritabanına depolama yöntemi olacaktır.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-rag-architect.md`: belirli kullanım sahnesinin tasarımı için RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`Akıllı vücut inşa etme ve düzenleme becerilerini öğretmek

## 练习(Eğitimler)

1. TF-IDF'yi değiştirmek için basit bir kelime çantası (Bag-of-words) yöntemini kullanmak için kullanılır.

2. 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 块大小实验: 试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试试

3. Bu nedenle, bu bilgiyi kullanmak için, bir programın oluşturulmasını ve bir programın oluşturulmasını ve bir programın oluşturulmasını ve bir programın oluşturulmasını sağlayın.

4. 实现简单评估:给定10个问答对,将每个问题送进RAG流水线,测量检索块中包含答案的百分比――这是前 k项检索召回率―― k) ⋅

5. 构建对话感知 RAG 流水线:保留近 3次交互历史,与检索块一起放进提示词──用追问测试,例如问价后继续问企业版?

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- Lewis 等,facing towards knowledge intensive type NLP task 检索增强生成(Bilgi yoğun NLP görevleri için geri kazanma-genişlendirilmiş nesil,2020):Facebook AI Araştırmasının orijinal RAG makalesi, önce检索后生成模式形式化
- Anthropic 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- Pinecone öğrenme merkezi,what is RAG?(RAG nedir?): klar klar klar zeigen RAG 流水线,并讨论生产考量
- Ceza-BERT:Reimers 与 Gurevych(2019):all-MiniLM 嵌入模型背后的论文, nasıl eğitim görüleceğini gösterir
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906):DPR 论文,证明开放领域问答中密双编码器检索优于BM25,奠定现代RAG 检索器的模式──
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): RAG 流水线 yapılandırma: Data loaders、节点解析器、索引、检索器、回答合成器──
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): Diğer bir biçim düzenleyici, aynı ön kontrol ve sonrası üretim modunu gerçekleştirmek için, yürütülebilir birim zincirinin bakış açısını kullanır.
