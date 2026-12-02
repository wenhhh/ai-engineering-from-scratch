# 检索增强生成(Tái phát-Tăng thế hệ,RAG)

> LLM  biết mọi thứ trước thời hạn đào tạo, nhưng không hiểu được tài liệu của công ty bạn ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư ư

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG)介绍混合搜索、重排序和查询变换──

## Học tập mục tiêu (Sự học tập mục tiêu)

-  cấu trúc RAG 流水线:文档 tải, phân khối, đính kèm, lưu trữ khối lượng, tìm kiếm và tạo
- Sử dụng chính xác xây dựng chỉ dẫn của khối lượng cơ sở dữ liệu (ChromaDB、FAISS hoặc Pinecone) thực hiện语义搜索 (Seantic search)
- 解释 lý do tại sao ứng dụng dựa trên kiến thức ưu tiên sử dụng RAG thay vì điều chỉnh nhỏ (cost, time efficiency, source attribution)
- Sử dụng chỉ số kiểm tra (định确率, quay trở lại) và chỉ số sản xuất (định hành độ, liên quan) đánh giá chất lượng RAG

## 问题(Vấn đề)

Bạn xây dựng chat máy tính. Khách hàng hỏi chính sách hoàn trả của gói kinh doanh là gì? LLM trả lời các câu hỏi chung của chính sách hoàn trả SaaS điển hình. Chính sách thực tế nằm trong wiki 200 trang trong, quy định khách hàng doanh nghiệp có 60 cửa sổ, có thể hoàn trả theo tỷ lệ. LLM chưa từng thấy tài liệu này, không thể biết nội dung trong đào tạo.

微调(Fine-tuning) là một cách thức: sử dụng nội bộ tài liệu đào tạo LLM, tái triển khai mới mô hình. Nó hiệu quả, nhưng vấn đề nghiêm trọng: tính toán chi phí cần hàng ngàn đô la; tài liệu biến đổi, mô hình đã qua thời gian; bạn không thể biết mô hình trích dẫn nguồn gốc; nextmonth công ty nếu mua dòng sản phẩm mới, cũng có thể tái điều chỉnh.

Một cách khác là RAG. Để giữ mô hình không thay đổi, khi vấn đề đến, hãy tìm kiếm các đoạn liên quan trong kho lưu trữ tài liệu, dán vào câu hỏi trong lời khuyên trước khi, hãy để mô hình sử dụng những đoạn này để trả lời.

## 概念(The Concept)

### RAG 模式(Mẫu RAG)

Toàn bộ mô hình có thể được kết hợp thành bốn bước:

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

### RAG 为什么优于微调 (( Tại sao RAG đánh bại Fine-Tuning)

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──大多数应用需要的是临时上下文──

Một tình huống nhỏ là: cần mô hình sử dụng chỉ dựa trên lời khuyên không thể thực hiện được phong cách cụ thể, ngữ ngữ hoặc mô hình suy luận.

### 嵌入模型(Tài đặt mô hình)

嵌入(Embedding) mô hình sẽ chuyển văn bản thành 密向量──相似文本在高维空间产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但向量几乎相同──猫坐子上则产生很不同的向量──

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

Đây không phải là vì hệ thống sản xuất đều sử dụng TF-IDF, mà là để cụ thể hóa khái niệm: nhập văn bản,输出向量, tương tự văn bản tạo ra tương tự向量.

### 向量相似度 ((Vêctor tương tự)

 Đưa ra hai phương pháp đo lường sự tương tự như thế nào?

**余弦相似度（Cosine similarity）**: 两向量角的余弦,范围从-1(相反) 到1(相同) ・忽略模长, chỉ关注方向,是RAG 默认选择。

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**:原始内积──模长更大的向量分更高──模长携带信息时有用(更长文档可能更相关)。

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: đường thẳng trong không gian khối lượng.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度 là phương pháp tiêu chuẩn. Nó được phân tích theo mô hình, do đó có thể xử lý tốt các tài liệu dài khác nhau.

### 分块策略(Chunking Chiến lược)

文档太长,不适合嵌入单向量──50页 PDF có thể do chứa hàng chục chủ đề và tạo ra sự嵌入 tồi.

**固定大小分块（Fixed-size chunking）**: mỗi N 词元切分,简单且可预测;; 512 词元块、50 词元重叠 có nghĩa là 1 块为词元 0-511, 2 块为词元 462-973,以此类推;;重叠确保不会在不合适边界截断句子;;

**语义分块（Semantic chunking）**Trong các phân đoạn tự nhiên, như đoạn, chương hoặc Markdown tiêu đề. Mỗi phần là các đơn vị ngữ nghĩa liên tục.

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ――章节 vẫn quá lớn,按段落边界切分;段落 vẫn quá lớn,按句子边界切分──这是LangChain RecursiveCharacterTextSplitter的方法,实践效果良好──

块大小 quan trọng hơn mọi người nghĩ:

- 太小(64-128 词元): mỗi khối thiếu trên 下文。它上季度增长 15%若不知它指什么,就没有意义。
- 太大(2048+ 词元): mỗi khối bao gồm nhiều chủ đề, hiếm释相关性;; tìm kiếm thu nhập dữ liệu, nhưng chỉ có 10% thu nhập; 90% thu nhập của khối lượng người.
- 适宜范围(256-512 词元): 上下文足够自足,内容也足够聚焦、相关。

多数生产 RAG 系统使用 256-512 词元块、50 词元重叠──Anthropic's RAG 指南推此范围──

### 向量数据库(Dữ liệu vector)

 nhận được cài đặt, cần lưu trữ và tìm kiếm chúng ở đâu.

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

Bài học này xây dựng một bộ lưu trữ khối lượng trong bộ nhớ đơn giản, sẽ đặt khối lượng trong danh sách, thực hiện tìm kiếm tương tự của các dây.

### 完整流水线(Tổng đường ống)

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

Trong quá trình sản xuất, chỉ mục có thể mất vài giờ để xử lý hàng triệu tài liệu, truy vấn phải được trả lời trong một giây.

### 实际数值(Tài thực)

多数生产 RAG 系统采用这些参数:

- Mỗi lần hỏi hỏi**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: Mỗi lần truy vấn nội dung truy vấn là 2.500-5.000 词元
- **完整提示词**: khoảng 8.000-16.000 词元( hệ thống提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**:依模型而定,为 384-3072
- **索引吞吐量**: sử dụng API 嵌入时, mỗi giây 100-1,000 份文档
- **查询延迟**:检索 50-200ms, tạo 500-3000ms

```figure
rag-chunking
```

## 动手实现(Construit It)

### 第 1 步:文档分块(Bước 1: Chunking tài liệu)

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

### 第 2 步:TF-IDF 嵌入(Bước 2: TF-IDF Embeddings)

Chúng tôi xây dựng đơn giản được nhúng vào hàm. Từ ngữ thường xuyên ngược tần số tài liệu.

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

### 第 3 步:余弦相似度搜索(Bước 3: Tìm kiếm sự tương đồng của vũ trụ)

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

### 第 4 步:提示词构建(Bước 4: Xây dựng nhanh chóng)

Trong RAG, tăng cường                                                                                                                                                                                                                                                            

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

### 第 5 步:完整RAG 流水线(Bước 5: Đường ống dẫn RAG hoàn chỉnh)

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

Trong môi trường sản xuất, trong đây có thể sử dụng LLM API.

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

## 实际应用( Sử dụng nó)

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

hoặc sử dụng Anthropic:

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

流水线相同, chỉ cần thay thế các hàm cài đặt và hàm tạo── bất kể sử dụng mô hình nào, kiểm tra logic、分块和提示词构建都一致──

需要大规模向量存储时, dùng cơ sở dữ liệu向量 chính thức để thay thế tìm kiếm bạo lực:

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

Chroma trong trong nội bộ xử lý cài đặt (默认使用全MiniLM-L6-v2), sẽ lưu trữ khối lượng vào cơ sở dữ liệu của mình.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-rag-architect.md`: hướng dẫn về thiết kế RAG 系统
- `outputs/skill-rag-pipeline.md`: dạy kỹ năng xây dựng và điều chỉnh các cơ thể thông minh RAG 流水线

## 练习(Các bài tập)

1. Để thay thế TF-IDF vào đơn giản từ: Bag-of-words (tổ túi từ) method (tổ túi từ)

2. 块大小实验: trên cùng tập tài liệu cố gắng 50、100、200、500 từ. Mỗi hành trình lớn cũng có 5 câu hỏi, thống kê bao nhiêu lần trở lại các khối liên quan trong top-3 để tìm ra phạm vi tốt nhất của chất lượng truy vấn.

3. Vì mỗi khối thêm元数据 (từ: nguồn văn档名称, khối vị trí) ⋅ sửa đổi lời khuyên từ:

4. 实现简单评估:给定 10 个问答对,将每个问题送进RAG流水线,测量检索块中包含答案的百分比――这是前 k项检索召回率(Retrieval recall at k)―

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

## 延伸阅读(Vì tiếp tục đọc)

- Lewis 等,面向知识密集型 NLP 任务的检索增强生成(Tái phát-Tăng thế hệ cho NLP Nhiệm vụ-Thiết-Tăng cường NLP,2020):Facebook AI Research's original RAG 论文,将先检索后生成模式形式化
- 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- Pinecone 学习中心,什么是RAG?(RAG là gì?):清晰展示RAG 流水线,并讨论生产考量
- Câu-BERT:Reimers 与 Gurevych(2019):all-MiniLM 嵌入模型背后的论文, trình bày làm thế nào để đào tạo cho các trình lập trình đôi tương tự ngữ义
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906):DPR 论文,证明开放领域问答中密双编码器检索优于BM25,奠定现代RAG 检索器的模式──
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): xây dựng RAG 流水线应掌握主要概念: dữ liệu tải bộ, phân tích các điểm, chỉ dẫn, kiểm tra bộ, trả lời bộ tổng hợp bộ.
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): Một kiểu khác của bộ sắp xếp, để thực hiện cùng một mô hình tạo trước và sau khi truy cập.
