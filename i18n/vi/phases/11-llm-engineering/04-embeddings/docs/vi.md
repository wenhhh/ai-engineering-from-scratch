# 嵌入与向量表示(Tài nhập & đại diện vector)

> 文本是离散的,数学是连续的. Mỗi lần yêu cầu LLM 查找相似文档、比较含义或进行超越关键词的搜索时,你都依赖连接这两个世界的桥梁──这个桥梁就是嵌入 (嵌入) ⋅ không hiểu嵌入,就不理解现代AI,只是在使用它──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(Matryoshka truncation) 和根据各评估维度选模型。本课聚焦生产流水线(向量数据库、HNSW、相似度数学)。选择模型前请阅读阶段 5 · 22。

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng API  nhà cung cấp và mô hình nguồn mở tạo văn bản nhúng,并计算 nhúng tương tự giữa các ký tự tương tự
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(Seantic search) chỉ dẫn
- 使用检索基准(precision@k、召回率) đánh giá嵌入质量,为任务选择合适模型

## 问题(Vấn đề)

Bạn có 10.000 张支持工单. 客户写道我的付款没有成功──你需要搜索类似的历史工单. 关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单用完全不同的词描述同一个问题.

Đây là vấn đề của từ ngữ không phù hợp. Các ngôn ngữ của con người có thể thể nói ra hàng chục cách để thể hiện điều tương tự.

Bạn cần một văn bản có ý nghĩa thay vì chữ viết quyết định sự tương tự. Bạn cần trong một không gian toán học nào đó, sẽ  thanh toán của tôi không thành công và giao dịch sẽ bị từ chối, đồng thời sẽ  thanh toán của tôi theo thời gian đến tài khoản                                                                                                                                                                                                                                

Đây là biểu hiện của việc đặt vào.

## 概念(The Concept)

### 什么是嵌入 ((What is an Embedding?)

嵌入是表示文本含义的浮点数密向量(Dens vector) 密 rất quan trọng: mỗi chiều đều mang thông tin, khác với hầu hết các chiều dài为零的稀疏表示(Sparse representation,如词袋、TF-IDF) 密

猫 ngồi 子上会变为类似 `[0.023, -0.041, 0.087, ..., 0.012]`Các số này có nghĩa là bạn sẽ không nhìn trực tiếp từng cái mà so sánh chúng.

### Word2Vec's突破 (The Word2Vec Breakthrough)

Năm 2013, Thomas Mikolov của Google và các đồng nghiệp xuất bản Word2Vec。 lõi洞见是: đào tạo mạng thần kinh dựa trên từ tương ứng dự đoán một từ(hoặc dựa trên một từ dự đoán một từ tương ứng), ẩn tầng quyền lực sẽ trở thành biểu hiện khối lượng có ý nghĩa──

Kết quả nổi tiếng là:

```
king - man + woman = queen
```

Từ từ 嵌入上的向量运算能够捕捉语义关系──从男(((男人) 到女人(女人) 的方向,大致与从王((国王) 到女王(((女王) 的方向相同──此时,研究领域意识到几何可以编码含义──

Word2Vec sinh thành 300 维向量── bất kể trên dưới đây như thế nào, mỗi từ chỉ có một 量──河岸) và银行账户(银行账户) trong银行 có cùng một nhúng vào.

### Từ từ từ câu đến câu

词嵌表示单个词元―― hệ thống sản xuất cần phải嵌入 toàn bộ câu, đoạn hoặc tài liệu, do đó xuất hiện bốn phương pháp:

**取平均（Averaging）**: đối với các từ trong câu tất cả các từ trong câu đều tìm kiếm giá trị trung bình.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**Reimers và Gurevych,2019) sử dụng phương pháp này, trở thành cơ sở của mô hình nhúng hiện đại.

**指令微调嵌入（Instruction-tuned embeddings）**:最新方法──E5、GTE 等模型接收任务前(search_query:、search_document:), nói với mô hình nên tạo ra những loại cài đặt nào, để một mô hình có thể phục vụ nhiều nhiệm vụ──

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

### 现代嵌入模型 (Modern Embedding Models)

Thị trường đã hình thành một số ít các loại sản xuất chọn lọc (trong năm 2026 đầu năm MTEB phân số, MTEB v2):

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

Lập trình lớn 嵌入基准(Massive Text Embedding Benchmark,MTEB) v2 覆盖检索分类、聚类、重排序和摘要等 100+项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已经达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;Voyage/Cohere 在特定领域(金融、法律、代码) 领先──决定采用前,务必使用自己的查询进行基准测试──

### 相似度指标 (Tương tự số điểm)

Đưa ra hai khối lượng nhúng, có thể dùng ba cách đo độ tương tự:

**余弦相似度（Cosine similarity）**: hai đường 角 của các ký tự còn lại, phạm vi từ -1(反向) đến 1(同向) ⋅ nó bỏ qua:

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**: 2 khối lượng nguyên bản được tích hợp. Dưới đó, nó tương đương với sự tương tự của các mô hình, và tính nhanh hơn.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: khoảng cách đường thẳng trong không gian khối lượng.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Thời gian thích hợp:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW(Các cơ sở dữ liệu vector và HNSW)

暴力相似度搜索 (Brut-force similarity search) sẽ hỏi với mỗi khối lượng lưu trữ so sánh. Đối với 100 triệu khối lượng 1536 维, mỗi lần hỏi cần 15 tỷ lần tăng vận chuyển, quá chậm.

向量数据库用近似近邻 (Nước gần nhất của hàng xóm,ANN)算法 giải quyết vấn đề này.

1. 图 đa tầng của khối lượng xây dựng
2.  tầng hiếm, tạo ra mối liên hệ dài giữa các khoảng cách xa hơn
3. 密层, thiết lập kết nối nhỏ giữa các khối lượng lân cận
4. Tìm kiếm từ tầng trên bắt đầu, tham lam giảm xuống và dần dần phân tích
5. 以 $O(\log n)$Không$O(n)$                                                                                                                                                                                                                                                              

HNSW với ít lượng mất độ chính xác (khá suất gọi lại thường là 95-99%) thay vì tăng tốc độ đáng kể. Đối với 1000.000 khối lượng, tìm kiếm bạo lực cần vài giây, HNSW chỉ cần vài giây.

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

### 分块策略(Chunking Chiến lược)

文档太长,不适用只用一个量嵌入──50页 PDF 涵盖数十 chủ đề, các bản嵌入 sẽ trở thành giá trị trung bình của tất cả nội dung, nhưng không giống như bất kỳ nội dung cụ thể nào── vì vậy nên cắt các tài liệu thành từng mảnh, từng mảnh, từng phần嵌入──

**固定大小分块（Fixed-size chunking）**Mỗi N 个词元切分,保留 M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**Trong các câu giới hạn chia, hãy kết hợp câu đến giới hạn trên của từ. Mỗi phần ít nhất chứa một câu hoàn chỉnh. Nó tốt hơn là cố định kích thước, vì không cắt một ý tưởng thành hai nửa.

**递归分块（Recursive chunking）**: First try at the biggest border (nói: "đầu nhất thử ở giới hạn lớn nhất") 切分── Nếu vẫn quá lớn, hãy thử lại đoạn đoạn落边界, rồi là giới hạn của câu, cuối cùng là chữ trên giới hạn── đây là LangChain `RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**: Đầu tiên nhúng vào mỗi câu, sẽ nhúng lại các kết hợp chuỗi tương tự hơn  giá trị.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

Mức độ thích hợp của hệ số là: mỗi khối 256-512 từ, chồng lên 50 từ.

### 双编码器与交叉编码器(Bi-Encoders vs Cross-Encoders)

双编码器(Bi-encoder) phân biệt được đặt vào truy vấn và tài liệu, tái so sánh向量──速度快: truy vấn chỉ được đặt vào một lần, tái so sánh với dự tính của các tài liệu đặt vào so sánh── nó được sử dụng để truy vấn──

交叉编码器(Cross-encoder) sẽ truy vấn và tài liệu như một nhập, xuất liên quan số lượng.

Mô hình sản xuất là: 双编码器检索 top-100 候选人,交叉编码器将其重排为 top-10──这就是先检索后重排序(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

重排序模型:Cohere Rerank 3.5( mỗi 1000 lần truy vấn $ 2) Ь BGE-renanker-v2(免费、开源) 、Jina Reranker v2(免费、开源) ✿

### 套娃嵌入 (Matryoshka Embeddings)

传统嵌入只能完整使用,1536 维向量需要1536 个浮点数,不重训就无法截断为 256 维──

套娃表示学习(Matryoshka Representation Learning,Kusupati等,2022) giải quyết vấn đề này. 套娃的训练使模型的前 N 维捕捉最重要的信息,就像俄罗斯套娃的. 套娃的嵌入截截切到256 维会损失一些精度,但仍可使用──

OpenAI của văn bản-đã-năm-3-chúng 和 văn bản-đã-năm-3-lớn 通过`dimensions`参数 hỗ trợ 套娃截断── yêu cầu 256 维 thay vì 1536 维, có thể sẽ giảm lưu trữ xuống còn sáu phần một, tỷ lệ chính xác trên MTEB 基准 mất khoảng 3-5%──

### 二值量化(Tình số hóa nhị phân)

1536 维嵌入以 float32 存储 cần 6.144 字节──乘以 1000.000份文档, chỉ với khối lượng chiếm 61 GB──

二值量化(Tình số hóa nhị phân) sẽ chuyển đổi số lượng mỗi浮点 thành một:正值为 1,负值为 0。 lưu trữ từ 6,144 字节 giảm xuống còn 192 字节,缩小 32 倍。相似度使用汉明距离(Hamming distance,统计不同位数)计算, CPU 可用单条指令完成。

检索召回率约损失 5-10%── phổ biến là: trước tiên sử dụng định lượng 2 trị giá để tìm kiếm lần đầu trên hàng triệu định lượng, sử dụng lại định lượng độ chính xác hoàn toàn đối với top-1000 重新评分── như vậy với bộ nhớ trong 三十二分之一, đạt được độ chính xác hoàn toàn 95%+──

```figure
cosine-similarity
```

## 动手实现(Construit It)

Chúng tôi từ zero xây dựng ngôn ngữ nghĩa tìm kiếm. Không sử dụng dữ liệu khối lượng, không sử dụng bên ngoài được nhúng vào API.

### 第 1 步:文本分块(Bước 1: Chunking văn bản)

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

### 第 2 步: từ零构建嵌入(Bước 2: Xây dựng Nhập từ đầu)

Chúng tôi sử dụng TF-IDF và L2 để thực hiện các cài đặt bí mật đơn giản. Nó không phải là cài đặt thần kinh, nhưng theo cùng một hiệp ước: nhập văn bản, xuất khẩu khối lượng lớn cố định, tạo khối lượng tương tự.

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

### 第 3 步:相似度函数(Bước 3: Các chức năng tương tự)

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

### 第 4 步:支持暴力搜索的向量索引(Bước 4: Chỉ số vector với Brute-Force Search)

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

### 第 5 步:语义搜索引擎(Bước 5: Máy tìm kiếm ngữ nghĩa)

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

### 第 6 步: Bước 6: So sánh các chỉ số tương tự)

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

## 实际应用( Sử dụng nó)

接入生产嵌入 API 时, cấu trúc giữ nguyên, chỉ cần thay đổi các bộ cài đặt:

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

Sử dụng OpenAI  thực hiện các bộ phận cắt: mô hình giống nhau, hơn ít kích thước, lưu trữ thấp hơn:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

256 维向量的 lưu trữ giảm xuống còn 6分之一. Đối với 1000 triệu tài liệu, là 10 GB so với 61 GB.

用 Cohere 重排序:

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

Không phụ thuộc vào API của bản địa cài đặt:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

Chúng tôi xây dựng VectorIndex 类与这些方案均兼容. thay thế các hàm nhúng, giữ lại logic tìm kiếm.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-embedding-advisor.md`: cho các tình huống cụ thể chọn các mô hình và chiến lược
- `outputs/skill-embedding-patterns.md`: dạy các kỹ năng được tích hợp trong môi trường sản xuất hiệu quả

## 练习(Các bài tập)

1. **指标比较**: phân biệt với sự tương tự của các dây, điểm积 và khoảng cách của các mô hình, 5 câu hỏi tương tự trên các tài liệu thí dụ.

2. **块大小实验**: chia sẻ khối lượng 50、100、200、500 từ để ví dụ tài liệu xây dựng chỉ số. Mỗi hoạt động 5 câu hỏi, ghi lại số lượng tương tự hàng đầu.

3. **套娃模拟**: xây dựng tạo ra 500 维 量的 SimpleEmbedder, phân biệt cắt 50、100、200、500 维, đo từng cắt giảm 检索召回率如何退化.

4. **二值量化**: sẽ tìm kiếm động cơ của nhúng chuyển thành 2 giá trị(正为 1,负为 0), thực hiện tìm kiếm khoảng cách hiểu biết.

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- Mikolov 等,向量空间中词表示的高效估计(Tương hiệu quả ước tính đại diện từ trong không gian vector,2013):Word2Vec 论文, thông qua国王女王类比开启嵌入革命
- Reimers 与 Gurevych,Sentence-BERT: sử dụng生 BERT 网络生成句子嵌入(Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks,2019):介绍如何训练用于句子级相似度的双编码器,是现代嵌入模型的基础
- Kusupati 等,套娃表示学习(Matryoshka Representation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文字嵌入-3
- Malkov và Yashunin, sử dụng phân tầng可导航小世界图实现高效稳健的近似近邻(Quá gần nhất gần gũi hiệu quả và mạnh mẽ sử dụng Đường dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn dẫn
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):text-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): định nghĩa danh sách đơn vị báo cáo 8 loại nhiệm vụ ((分类、聚类、成对分类、重排序、检索、语义文本相似度 STS、摘要、双语文本挖掘); tin bất kỳ đơn vị nào của MTEB 分数前应先阅读。
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)Về bộ lập trình và bộ lập trình giao dịch, chiến lược quy hoạch, cũng như quyền lực của các bộ nhớ RAG 流水线 được thực hiện trong bài học này.
