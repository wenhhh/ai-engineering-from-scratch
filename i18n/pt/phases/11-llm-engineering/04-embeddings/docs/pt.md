# 嵌入与向量表示(Embutidos & Representações Vétorais)

> 文本是离散的,数学是连续的. Em cada requisito LLM 查找相似文档、比较含义或进行超越关键词的搜索, você depende de uma ligação entre estes dois mundos.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(Matryoshka truncation) 和根据各评估维度选模型──本课聚焦生产流水线(向量数据库、HNSW、相似度数学)──选择模型前请阅读阶段 5 · 22──

## Objectivos de aprendizagem)

- Utilize API provedor e modelo de código aberto gerar texto embutidos,并计算 embutidos entre o restante semelhança de cordas (Cosine similarity)
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(Search semântico) índice
- Utilize检索基准(precision@k、召回率) avalia emplaçado质量,为任务选择合适模型

## 问题(O problema)

Você tem 10.000 张支持工单――客户写道我的付款没有成功──你需要搜索类似历史工单――关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单使用完全不同的词词描述同一个问题──

É o problema da falta de correspondência do vocabulário. Há dezenas de maneiras de expressar a mesma coisa.

Você precisa de um texto que decida semelhança por significado e não por escrita. Em algum espaço matemático, o meu pagamento não será bem sucedido e a transação será rejeitada, ao mesmo tempo em que o meu pagamento será adiado, embora eles compartilhem o meu pagamento.

É assim que se diz.

## 概念(O conceito)

### O que é um embuxo?)

嵌入是表示文本含义的浮点数密向量(Dense vector) 密很重要: cada dimensão todos carregam informações, diferente da maioria das dimensões为零的稀疏表示(Sparse representation,如词袋、TF-IDF) 密很重要:

O gato está sentado no seu filho.`[0.023, -0.041, 0.087, ..., 0.012]`De acordo com o modelo, os números são compostos por 768 a 3072 números.

### O Word2Vec (O Word2Vec)

Em 2013, o Google, Tomas Mikolov  e seus colegas publicaram Word2Vec。

著名的结果是:

```
king - man + woman = queen
```

O estudo da teoria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria da geometria do geometria da geometria do geometria do geometria da geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geometria do geomet

O Word2Vec é um termo que se traduz em 300 维向量── como quer que seja, cada palavra tem apenas um 向量──河岸 (em inglês) e银行账户 (em inglês) 银行账户 (em inglês) 银行账户 (em inglês) 银行账户 (em inglês) 银行账户)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em inglês)  (em alemão)  (em alemão)  (em alemão) )  (em inglês)  (em alemão )  (em alemão )  (em alemão ) )  (em alemão )  (em alemão )  (em alemão    )      

### 从词到句子(De palavras para frases)

O sistema de produção precisa de inserir toda a frase, o segmento ou o documento, por isso surgem quatro métodos:

**取平均（Averaging）**O que é um problema é que o que você está fazendo é não ter a certeza de que o seu nome é o mesmo.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**Reimers e Gurevych (2019) adotaram este método, tornando-se a base do modelo moderno de inserção.

**指令微调嵌入（Instruction-tuned embeddings）**:最新方法──E5、GTE 等模型接收任务前(search_query:、search_document:),告诉模型应生成哪类嵌入,使一个模型可服务多项任务──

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

### Modelos de incorporação moderna

O mercado já formou uma pequena variedade de categorias de produção (MTEB v2) até 2026:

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

Masselha文本嵌入基准(Massive Text Embedding Benchmark,MTEB) v2 覆盖检索分类、聚类、重排序和摘要等 100+ 项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;Voyage/Cohere 在特定领域;;金融、法律、代码)领先──决定采用前,务必使用自己的查询进行基准测试──

### O valor de um produto é igual ao valor de um produto.

Dado dois valores de inserção, três métodos podem ser usados para medir a similaridade:

**余弦相似度（Cosine similarity）**O que é um "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" de um conjunto de palavras que se pode definir como "conjunto" ou "conjunto" de um conjunto de palavras que se pode definir como "conjunto" ou "conjunto" de um conjunto de palavras que se pode definir como "conjunto" ou "conjunto" de um conjunto de palavras".

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**O valor de um átomo é igual a um átomo de dois átomos.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**A posição absoluta no espaço não é apenas a direção importante quando usada.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

De acordo com o tempo:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW(Vector Databases e HNSW)

暴力相似度搜索 (Brut-force similarity search) irá comparar a pesquisa com cada volume de armazenamento.

Para quantidade de dados usados em proximidade do próximo vizinho (HNSW):

1. Detail diagram de construção
2.                                                                                                                                                                                                                                                               
3. Base de densidade, estabelecer ligação de pequenas dimensões entre os veículos vizinhos
4. Busca de cima para baixo, ganância para baixo e detalhamento gradual
5. É$O(\log n)$Não é$O(n)$O tempo de volta quase superior

A taxa de convocação é geralmente de 95 a 99%) em troca de uma rápida subida.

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

### 分块策略(Estratégias de desmantelamento)

文档太长,不适用只用一个量嵌入──50页 PDF 涵盖了数十个主题,其嵌入会变成所有内容的平均值,但不与任何具体内容相似──因此, é preciso cortar o documento em pedaços,分别嵌入──

**固定大小分块（Fixed-size chunking）**Cada N 个词元切分,保留 M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**Em um ponto de partida, a frase é dividida em dois e cada um contém pelo menos uma frase completa.

**递归分块（Recursive chunking）**Se ainda é muito grande, tente novamente o limite do parágrafo, e depois o limite do parágrafo, e finalmente o limite do símbolo.`RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**Primeiro, embuxar cada frase, re-embuxar um conjunto de palavras semelhantes.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

O número de sistemas de adaptação é: por bloco 256-512 palavras, sobrepondo 50 palavras.

### 双编码器与交叉编码器(Bi-Encoders vs Cross-Encoders)

双编码器(Bi-encoder)分别嵌入查询和文档,再比较向量──速度快:查询只嵌入一次,再与预计算的文档嵌入比较── é usado para pesquisa──

交叉编码器(Cross-encoder) irá consultar e documentar como uma entrada, saída de correlação porcentagem.

O modelo de produção é: duplo codificador de pesquisa top-100 candidatos,交叉编码器将其重排序为 top-10──这是先检索后重排序(Retrieve-then-re-rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

Cohere Rerank 3.5 ((per 1000 vezes consulta $2) ✓ BGE-renanker-v2(免费、开源) ✓ Jina Reranker v2(免费、开源) ✓

### 套娃嵌入 (Matryoshka Embeddings)

O tradicional embuxo só pode ser usado completamente.

套娃表示学习(Matryoshka Representation Learning, Kusupati etc,2022) resolveu este problema── treinamento para fazer o modelo de N 维 capturar as informações mais importantes, assim como o russo 套娃── será 1536 维套娃嵌入截截截至 256 维会损失一些精度,但仍可使用──

OpenAI's text-embedding-3-small 和 text-embedding-3-large 通过 `dimensions`参数支持套娃截断──请求 256 维而不是 1536 维,可将存储降至六分之一,在MTEB基准上准确率约损失3-5%.

### 二值量化(Quantização binária)

1536 维嵌以 float32 存储需要 6,144 字节──乘以1000万份文件,仅向量占据61 GB──

二值量化 (二进制量化) (Binary quantization) vai transformar cada浮点数为一个:正值为 1,负值为 0──存储从 6,144 字节降至 192 字节,缩小32 倍──相似度使用汉明距离 (Hamming distance,统计不同位数) 计算,CPU 可用单条指令完成──

检索召回率约损失 5-10%──conveniente modelo é: primeiro fazer uma primeira pesquisa em milhões de vectores com quantificação de valores, reutilizar o vector de precisão total para o top-1000 重新评分── assim, com memória de três doze por cento, obter uma precisão total de 95%+ de precisão──

```figure
cosine-similarity
```

## 动手实现(Construir)

Nós somos um engenheiro de pesquisa sem volume, sem API externa embutida, sem Python, sem numpy, sem matemática.

### 第 1 步:文本分块(Passo 1: Chunking de texto)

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

### 第 2 步: desde zero construir嵌入(Passo 2: Construir Embeddings do zero)

Usamos TF-IDF 和 L2 para realizar simples emplacamentos secretos. Não é um emplacamento neuronal, mas segue o mesmo acordo:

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

### 第 3 步:相似度函数(Passo 3: Funções de semelhança)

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

### 第 4 步:支持暴力搜索的向量索引(Passo 4: Índice de vetores com pesquisa de força bruta)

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

### 第 5 步:语义搜索引擎(Passo 5: O mecanismo de busca semântica)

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

### 第 6 步: Comparar índices de similaridade (Etapho 6: Comparar métricas de semelhança)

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

## 实际应用(Use It)

接入生产嵌入 API 时, arquitetura manter uniforme, apenas precisa mudar o emplacador:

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

Utilize OpenAI  realizar sujeto de corte: o mesmo modelo, menor dimensão, menor armazenamento:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

O volume de armazenamento de 256 dimensiones diminuiu para seis por cento. Para 1000 milhões de documentos, foi de 10 GB em relação a 61 GB.

Use Cohere 重排序:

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

Não depende da API de localização:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

Nós construímos o VectorIndex 类与这些方案均兼容.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-embedding-advisor.md`: para cenários específicos escolher modelos e estratégias de inserção
- `outputs/skill-embedding-patterns.md`: ensinar os seres inteligentes a usar eficazmente as habilidades embutidas no ambiente de produção

## 练习(Exercícios)

1. **指标比较**A diferença entre o número de pontos de comparação e o número de pontos de comparação é que os resultados das pesquisas são diferentes.

2. **块大小实验**A partir de 15 de janeiro de 2010, o grupo de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de pesos de

3. **套娃模拟**A construção gerou um SimpleEmbedder de 500 dimensiones, dividindo a intercepção em 50、100、200、500 dimensiones, medindo como a taxa de recomposição de cada intercepção se decompõe.

4. **二值量化**O resultado da pesquisa será o de uma linha de comparação entre os resultados do primeiro e o segundo.

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Mikolov 等,向量空间中词表示的高效估计(Eficiente Estimação de Representações de Palavras no Espaço Vétorial, 2013):Word2Vec 论文, 通过国王女王类比开启嵌入革命
- Reimers 与 Gurevych,Sentence-BERT:使用生 BERT 网络生成句子嵌入(Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks,2019):介绍: como treinar para usar um sistema de codificação binária de semelhança de nível de frase, é a base de um modelo moderno de inserção
- Kusupati 等,套娃表示学习(Matryoshka Representation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- Malkov e Yashunin, usando o gráfico de pequeno mundo para alcançar uma aproximação mais próxima e mais eficiente e robusta usando gráficos de pequeno mundo hierárquicos navegáveis (2018):HNSW 论文,多数生产向量搜索背后的算法
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):text-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316)O que é que é o que você quer fazer?
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)Relativamente ao código binário e ao código intercampeão, estratégias de acumulação, bem como à autoridade de esta aula para a realização de um processo de captação de componentes embutidos no armazenamento RAG 流水线.
