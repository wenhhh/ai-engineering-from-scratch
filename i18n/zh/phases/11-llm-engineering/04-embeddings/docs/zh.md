# 嵌入与向量表示(嵌入式和向量表示)

> 文本是离散的,数学是连续的. 每次要求LLM 查找相似文档,比较含义或进行超越关键词的搜索,你都依赖于连接这两个世界的桥梁.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,嵌入模型深入潜入)介绍密、稀疏与多向量的对比、套娃截断(马特里奥斯卡切割) 和根据各评估尺度选模型。本课聚焦生产流水线(向量数据库、HNSW、相似性数学) 选择模型前请阅读阶段 5 · 22。

## 学习目标 (学习目标)

- 使用API 提供商和开源模型生成文本嵌入,并计算嵌入之间的余弦相似度 (邻相似性)
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(语义搜索)索引
- 使用检索基准(precision@k、召回率) 评估嵌入质量,为任务选择合适模型

## 问题问题问题

你有1万张支持工单.客户写道我的付款没有成功.你需要寻找类似的历史工单.

这就是词汇不匹配 (词汇不匹配) 问题.人类语言可用数十种方式表达相同的事情.

你需要一个由含义而不是拼写决定相似性的文本表示.需要在某个数学空间中,将我的付款没有成功,交易被拒绝,同时将我的付款按时到账推远,尽管它们共享付款一词.

这种表示就是嵌入.

## 概念:概念

### 什么是嵌入?

嵌入是表示文本含义的浮点数密向量密向量密向量密很重要:每个维度都携带信息,不同于大多数维度为零的稀疏表示

猫坐着子上会变为类似`[0.023, -0.041, 0.087, ..., 0.012]`根据视模型,由768至3072个数字组成.

### 言2Vec 的突破

2013年,谷歌的托马斯·米科洛夫及其同事发表了Word2Vec──核心洞见是:训练神经网络根据相邻词预测一个词(或根据一个词预测相邻词),隐藏层权重就会成为有意义的向量表示──

著名的结果是:

```
king - man + woman = queen
```

词嵌上的向量运算能够捕捉语义关系――从男 (男) 到女人 (女人) 的方向,大致与从国王 (国王) 到女王 (女王) 的方向相同――此时,研究领域意识到几何可以编码含义――

无论上下文如何,每个词只有一向量.

### 从词到句子 (从字到句子)

词嵌表示单个词元――生产系统需要嵌入整个句子、段落或文档,因此出现了四种方法:

**取平均（Averaging）**对于句子中所有词量求平均值. 成本低,有损,但短文本效果不错.

**CLS 词元（CLS token）**转换器 模型(BERT,2018)输出特殊的 [CLS] 词元嵌入,用于表示整个输入――它优于取平均,但 [CLS] 词元的训练目标是下一句预测,而不是相似度――

**对比学习（Contrastive learning）**简介:明确训练模型拉近相似对对对对推远不相似对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对

**指令微调嵌入（Instruction-tuned embeddings）**模型应生成哪类嵌入,使一个模型可服务多项任务.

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

### 现代嵌入模型 (现代嵌入模型)

市场已形成少数种生产阶级选择:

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

大规模文本嵌入基准(大规模文本嵌入基准,MTEB) v2 覆盖检索,分类,聚类,重排序和摘要等 100+项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已经达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;旅行/Cohere 在特定领域(金融、法律、代码) 领先──决定采用前,必需使用自己的查询进行基准测试──

### 相似度指标 (相似度指标)

给定两个嵌入式向量,可用三种方法来衡量相似程度:

**余弦相似度（Cosine similarity）**两个向量角的余弦,范围从 -1 反向) 到 1 同向) .它忽略模长:10 词句与 500 词文档若方向相同,也能得到 1.0 .这是 90% 使用场景的默认选择.

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**两个向量的原始内积──向量归结 (积) 之后,它等于余弦相似度,且计算更快──开AI嵌入已归结,因此点积与余弦得到相同排名──

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**空间中的直线距离越来越相似,对模长差异敏感.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

适用时间:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与HNSW (HNSW)

暴力相似度搜索 (Brute-force similarity search) 将查询与每个存储量相比.

为了解决这个问题,主要算法是分层可导航小世界:

1. 构建向量的多层图
2. 层稀疏,在较远距离之间建立长距离连接
3. 密层,建立相邻量之间的细粒度连接
4. 搜索从顶层开始,贪心下降并逐渐细化
5. 以 $O(\log n)$而不是$O(n)$的时间回归近似的结果

为了实现1000万向量,暴力搜索需要几秒钟,HNSW只需要毫秒.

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

### 分块策略(碎策略)

文档太长,不适合只使用一个量嵌入. 文件包含数十个主题,其嵌入会变成所有内容的平均值,但不像任何具体内容.

**固定大小分块（Fixed-size chunking）**每个N个词元切分,保留M个词元重叠――简单、可预测,适合没有清晰结构的文档――512个词元块、50个词元重叠时,第1个块为词元0-511,第二个块为 462-973――

**按句分块（Sentence-based chunking）**在句子边界切分,将句子组合到词元上限. 每块至少包含一个完整的句子.

**递归分块（Recursive chunking）**首先尝试在最大边界,然后是字符上限.`RecursiveCharacterTextSplitter`适合混合语料

**语义分块（Semantic chunking）**首先嵌入每个句子,再嵌入类似连续句子组合――嵌入相似度低于值时开始新块――成本高――需要单独嵌入每个句子),但生成的块连贯性最好――

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

多数系统的适宜范围是:每块 256-512 词元,重叠 50 词元.

### 双编码器与交叉编码器 (双编码器与交叉编码器)

双编码器 (双编码器) 分别嵌入查询和文档,再比较向量――速度快:查询只嵌入一次,再与预计算的文档嵌入比较――它用于检查――

交叉编码器 (交叉编码器) 将查询和文档作为一个输入,输出相关性分数.速度慢:每个查询文档都必须经历完整模型.

生产模式是:双编码器检索前-100 候选人,交叉编码器将其重排为前-10──这就是先检索后重排(恢复然后重排)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

重排序模型:Cohere Rerank 3.5(每1000次查询 $2) ‧BGE-renanker-v2(免费、开源) ‧Jina Reranker v2(免费、开源) ‧

### 套娃嵌入 (Matryoshka嵌入)

传统嵌入式只能完全使用,1536 维向量需要1536 个浮点数,不重新训练就无法切断为 256 维.

套娃表示学习(Matryoshka 代表性学习,Kusupati 等,2022年) 解决了这个问题──训练使模型的前N维捕捉最重要的信息,就像俄罗斯套娃──将1536维套娃嵌入截截至256维会损失一些精度,但仍然可使用──

通过 OpenAI 的文字嵌入3小 和文字嵌入3大`dimensions`参数支持套套截断――要求 256维而不是 1536维,可将存储降至六分之一,在MTEB基准上准确率约损失3-5%.

### 二值量化 (二进制量化)

存储需要6,144字节,乘以1000万份文件,仅占61GB.

二值量化 (二进制量化) 将每个浮点数转为一个:正值为 1,负值为 0──存储从 6,144 字节降至 192 字节,缩小 32 倍──相似度使用汉明距离 (汉明距离) 统计不同位数) 计算,CPU 可用单条指令完成──

检索召回率约损失5-10%──常见模式是:先使用二值量化在数百万向量上进行首轮搜索,再使用全精度向量对上1000重重评分──这样以三十二分之一内存,获得全精度95%+的准确率──

```figure
cosine-similarity
```

## 动手实现(建立它)

我们从零构建语义搜索引擎――不用向量数据库,不用外部嵌入式API――使用纯Python,并使用numpy 处理数学计算――

### 第1步:文本分块(第一步:文本分块)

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

### 第2步:从零构建嵌入(步骤2:从零构建嵌入)

我们使用TF-IDF和L2 归结实现简单的密嵌入. 它不是神经嵌入,但遵循相同的契约:输入文本,输出固定大小向量,相似文本生成相似向量.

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

### 第3步:相似度函数(步骤3:相似性函数)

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

### 第4步:支持暴力搜索的向量索引(步骤4: 矢量索引与残酷力搜索)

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

### 第5步:语义搜索引擎 (第5步:语义搜索引擎)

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

### 第6步:比较相似度指标 (第6步:比较相似度指标)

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

## 实际应用 (使用它)

接入生产嵌入式API 时,架构保持一致,只需更换嵌入器:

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

使用OpenAI 进行套娃截断:相同模型,更少维度,更低存储:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

对于1000万份文件,则10GB对61GB的准确率约为3-5%.

用Cohere 重排序:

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

不依赖API的本地嵌入:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

我们构建的向量索引类型和这些方案均兼容.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-embedding-advisor.md`针对特定场景选择嵌入模型和策略的提示词
- `outputs/skill-embedding-patterns.md`智能体在生产环境中有效使用嵌入式技能

## 练习(练习)

1. **指标比较**分别使用余弦相似度、点积和欧氏距离,对示例文档运行相同的5个查询.记录各自的前3个结果.

2. **块大小实验**分别以50、100、200、500个单词的块大小为例文档建索引. 每种运行 5个查询,记录前-1的相似度分数.

3. **套娃模拟**构建生成500维向量的简单Embedder,分别切断为50、100、200、500维,测量每种切断下检索召回率如何退化.

4. **二值量化**搜索引擎的嵌入转为二值(正为1,负为0),实现汉明距离搜索――将前十 结果与全精度余弦相似度的结果进行比较,测量重叠百分比――

5. **按句分块**使用`chunk_by_sentences`换固定大小分块――运行同样查询,比较检索分数――遵循句子边界是否改善结果?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 微量空间中词表示的高效估计(向量空间中的词表现的有效估计,2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- 雷默斯与古雷维奇,Sentence-BERT:使用生BERT 网络生成句子嵌入(Sentence-BERT:使用西安式BERT-Networks的句子嵌入,2019):介绍如何训练用于句子级相似度的双编码器,是现代嵌入模型的基础
- 套娃表示学习(马特里奥斯卡表示学习,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- 马尔科夫与雅舒宁,使用分层可导航小世界图实现高效稳健的近似近邻(有效和强大的近邻使用等级导航小世界图,2018):HNSW 论文,多数生产向量搜索背后的算法
- 嵌入指南 (Embeddings Guide,platform.openai.com/docs/guides/embeddings):文本嵌入-3 模型的实践参考,包括套娃降维
- 排行榜:跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316)根据"中国"的定义,该报告的8类任务分类,聚类,成对分类,重排序,检索,语义文本相似度,STS,摘要,双语文本挖掘;相信任何单一的MTEB 分数前应先阅读――
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)关于双编码器和交叉编码器,以及本课程实现的摄取切分分嵌入存储 RAG流水线权力参考.
