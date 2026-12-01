# 检索增强生成(恢复增强代,RAG)

> 士知道训练截止日期前的一切,但不知道你的公司的文档,代码库或上周会议记录.RAG通过检查相关文档并插入提示词来解决这个问题.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景――阶段 5 · 22(深入嵌入模型,嵌入模型深入潜入)介绍嵌入器选择――阶段 11 · 07(高级RAG,先进RAG)介绍混合搜索、重排序和查询变换――

## 学习目标 (学习目标)

- 构建完整的RAG流水线:文档加载分块嵌入量存储检索和生成
- 使用正确建立索引的向量数据库 (ChromaDB、FAISS 或 Pinecone)实现语义搜索 (Semantic search)
- 解释知识基础应用为什么优先使用RAG而不是微调 (成本,时效性,来源归属)
- 用检索指标 (精确率,召回率) 和生成指标 (忠诚度,相关性) 评估RAG质量

## 问题问题问题

您为公司构建聊天机器人.客户问企业套餐的退款政策是什么?LLM 回答典型的SaaS退款政策的一般情况.实际政策藏在200页内部维基中,规定企业客户有60天窗口,可按比例退款.

微调(细调) 是一种方案:使用内部文档训练LLM,再部署更新模型――它有效,但问题严重:计算成本需要数千美元;文档一变,模型就过时;你无法知道模型引用了哪个来源;下个月公司若购买新产品线,还得再次微调――

另一种方案是RAG. 保持模型不变,问题到来时,在文档存储中搜索相关段落,粘贴到提示词中的问题之前,让模型使用这些段落作文下文回答.

## 概念:概念

### 模式 (RAG模式)

整个模式可归纳为四步:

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

查询 -> 检索 -> 增强提示词 -> 生成──每个RAG系统都遵循这个模式──生产RAG系统的区别在各个步骤细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词──

### 拉格为什么优于微调 ((为什么拉格比细调)

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文――大多数应用需要是临时上下文――

微调占优的一个情况是:需要模型采用仅靠提示词无法实现的特定风格,语气或推理模式.

### 嵌入模型(嵌入模型)

嵌入(嵌入) 模型将文本转换为密向量──相似文本在高维空间中产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但向量几乎相同──猫坐在子上则产生很不同的向量──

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

本课程使用TF-IDF自行构建简单嵌入.这不是因为生产系统都使用TF-IDF,而是为了具体化概念:输入文本,输出向量,相似文本产生相似向量.

### 向量相似度 (向量相似度)

给定两个向量,如何衡量相似性?

**余弦相似度（Cosine similarity）**两向量角的余弦,范围从 -1 相反) 到 1 相反) 

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**模长携带信息时有用 (更长文档可能更相关)

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**距离越小越相似,对模长差异敏感.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度是标准方法. 它按长度归结,因此可以处理不同长度文档.

### 分块策略(碎策略)

文档太长,不适合单个向量嵌入. 50页的PDF可能是因为包含数十个主题而产生糟糕的嵌入.

**固定大小分块（Fixed-size chunking）**五十二 词元块、50 词元重叠意味着第1块为词元0-511,第2块为 462-973,以此类推──重叠确保不会在不合适边界截断句子──

**语义分块（Semantic chunking）**在自然界中切分,如段落、章节或标题.

**递归分块（Recursive chunking）**首先尝试最大边界 (章节标题) 章节仍然太大时,按段落边界切分;段落仍然太大时,按句子边界切分──这是LangChain RecursiveCharacterTextSplitter的方法,实践效果良好──

块大小比人们想象的更重要:

- 太小(64-128 词元):每块缺少上下文──它上季度增长15%若不知道它指什么,就没有意义──
- 太大(2048+ 词元):每块涵盖多个主题,稀释相关性;;搜索营收数据,但只获得10%的营收、90%的人数块──
- 适宜范围(256-512 词元):上下文足够自足,内容也足够聚焦、相关。

多数生产RAG 系统使用 256-512 词元块、50 词元重叠──人类的RAG 指南推此范围──

### 向量数据库 (向量数据库)

获取嵌入后,需要存储和搜索它们的地方.

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

本课程构建简单的内存向量存储,将向量放在列表中,进行暴力余弦相似性搜索. 这相当于FAISS的平索引,可能在10万个向量时才开始变慢.

### 完整流水线 (完整流水线)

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

索引阶段每份文件运行一次 (或文档更新时运行),查询阶段每次用户请求都运行――在生产中,索引可能需要数小时处理数百万文档,查询则必须在一秒内响应――

### 实际数值 (实际数值)

多数生产RAG系统采用这些参数:

- 每次查询检查**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**重叠 50 词元
- **上下文预算**查询内容为2500-5000词元
- **完整提示词**:约8,000-16,000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**根据模型而定,为384-3072
- **索引吞吐量**通过 API 嵌入时,每秒100-1,000 份文档
- **查询延迟**检索50-200ms,生成500-3000ms

```figure
rag-chunking
```

## 动手实现(建立它)

### 第1步:文档分块(第一步:文件碎)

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

### 第2步:TF-IDF 嵌入(步骤2:TF-IDF嵌入)

我们构建简单嵌入函数――词频逆文档频率(Term Frequency-Inverse Document Frequency,TF-IDF) 不是神经嵌入,但可以将文本转化为捕捉词的重要量――文档中的高频词获得更高的TF,语料中的罕见词获得更高的IDF――两者乘积形成向量,其中重要且有区别的词值更高――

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

### 第3步:余弦相似度搜索(步骤3:宇宙相似性搜索)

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

### 第4步:提示词构建(步骤4:快速建设)

取出检索块,格式化为提示词,要求LLM根据所提供的上下文答案.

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

### 第5步:完整的RAG流水线(第5步:完整的RAG管道)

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

### 第6步:生成(模拟)

在生产环境中,在这里调用LLM API──本课从检索上下文抽取最相关的句子,模拟生成──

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

## 实际应用 (使用它)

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

或使用人类:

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

流水线相同,只需替换嵌入函数和生成函数――无论使用什么模型,检索逻辑、分块和提示词构建都一致――

需要大规模向量存储时,使用正式向量数据库替换暴力搜索:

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

Chroma 在内部处理嵌入式中默认使用全MiniLM-L6-v2),将向量存入本地数据库.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-rag-architect.md`针对特定使用场景设计的RAG系统的提示词
- `outputs/skill-rag-pipeline.md`训练智能体构建和调试RAG流水线的技能

## 练习(练习)

1. 将TF-IDF 嵌入替换为简单词袋(Bag-of-words)方法(二值:词存在为 1,否则为 0) ・・・比较例文档的检索质量──TF-IDF 应更好,因为它给罕见词更高权重──

2. 块大小实验:在同一文档集中尝试50、100、200、500个词.

3. 为每块添加元数据(源文档名称、块位置) ・修改提示词模板,加入来源归属,使LLM 引用来源──

4. 实现简单评估:给定10个问答对,将每个问题送入RAG流水线,测量检索块中包含答案的百分比.

5. 构建对话感知 RAG 流水线:保留最近3次交互历史,与检索块一起放进提示词――用追问测试,例如问价后继续问企业版?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 面向知识密集型NLP任务的检查增强生成(恢复-增强知识密集型NLP任务的生成,2020):Facebook AI研究的原始RAG论文,将先检查后生成模式形式化
- 人类的RAG文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- 松学习中心,什么是RAG?(RAG是什么?):清晰展示RAG流水线,并讨论生产考量
- 文本:Reimers 与 Gurevych (简称:Reimers 与 Gurevych) 文本:全MiniLM 嵌入模型背后的论文,展示如何训练用于语义相似度的双编码器
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906)据报道,该报告显示,该报告的内容是:
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html)构建RAG 流水线应掌握的主要概念:数据加载器、节点解析器、索引、检索器、回答合成器──
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/)其他风格编排器,以可运行单元链的视角实现相同的前检查后生成模式.
