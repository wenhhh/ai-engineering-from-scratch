# 嵌入与向量表示(Embedidos y representaciones vectoriales)

> 文本是离散的,数学是连续的. Cada vez que se requiere LLM 查找相似文档、比较含义或进行超越关键词的搜索, usted está dependiendo de la conexión de estos dos mundos.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(Matryoshka truncation) y según cada evaluación dimensiones seleccionar modelos。本课聚焦生产流水线(向量数据库、HNSW、相似度数学)。选择模型前请阅读阶段 5 · 22。

## 学习目标 (Objetivos de aprendizaje)

- Utiliza API  proveedor y modelo de código abierto para generar texto enmembrado,并计算嵌入之间的余弦相似度 (Cosine similarity)
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(Búsqueda semántica) índice
- Utilización de la información sobre el proceso de selección de datos

## 问题(El problema)

Usted tiene 10.000 张支持工单――客户写道我的付款没有成功──你需要搜索类似历史工单──关键词搜索能找到含付款和没有成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单使用完全不同的词形容同一个问题──

Éste es el problema de la falta de coincidencia de los términos. La lengua humana puede expresar lo mismo de varias maneras.

Necesitas un texto que decida de similitud por significado y no por escrito. Necesitas que en algún espacio matemático, mis pagos no tengan éxito y las transacciones sean rechazadas, mientras que mis pagos se retiran por tiempo, aunque todos ellos comparten.

Esta forma de expresar es la inserción.

## 概念(El concepto)

### ¿Qué es un embebimiento?)

嵌入是表示文本含义的浮点数密向量(Dense vector) 密很重要: cada dimensión lleva información, diferente a la mayoría de las dimensiones para el 0 de rara疏表示(Sparse representation,如词袋、TF-IDF) 密很重要: cada dimensión lleva información, diferente a la mayoría de las dimensiones para el 0 de la rara疏表示(Sparse representation,如词袋、TF-IDF) 密很重要:

El gato se sienta en el niño y se transforma en algo parecido.`[0.023, -0.041, 0.087, ..., 0.012]`De acuerdo con el modelo, los números se componen de 768 a 3072 ∞.

### El descubrimiento de Word2Vec)

En 2013, Thomas Mikolov de Google y sus colegas publicaron Word2Vec。

著名的结果是:

```
king - man + woman = queen
```

词嵌上向量运算能够捕捉语义关系──从男((((男人) 到女人(((女人) 的方向,大致与从王(((国王) 到女王(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

Word2Vec 生成 300 维向量──无论上下文如何,每个词只有一个向量──河岸) 和银行账户(银行账户) 银行 (银行账户)  (银行账户)  (银行账户)  (银行账户) )  (银行账户)  (银行账户)  (银行账户)  (银行账户) )  (银行账户)  (银行账户)    银行账户)   银行账户 (银行账户)   银行账户)    银行账户     银行账户   银行账户   银行账户   银行账户  账户  账  账   账   账     账                                                                                                                             

### 从词到句子 (De las palabras a las oraciones)

词嵌入表示单个词元―― un sistema de producción necesita integrar toda la frase、段落 o archivo, por lo que surgen cuatro métodos:

**取平均（Averaging）**Por lo tanto, el nombre de la palabra "página" se encuentra en el texto de la frase: "página" en el texto.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**Reimers y Gurevych, 2019) adoptan este método, convirtiéndose en la base del modelo moderno de inserción.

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

### Modelos de incorporación moderna

El mercado ha formado una minoría de clases de producción seleccionadas (MTEB v2) hasta el inicio del año 2026:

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

En el marco de la investigación, el grupo de expertos de la industria de la información (MIT) ha desarrollado un sistema de análisis de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

### Metales de similitud

Dado dos dimensiones de inserción, se pueden utilizar tres formas de medir la similitud:

**余弦相似度（Cosine similarity）**Se puede obtener 1.0── es el 90% de la elección de la escena de uso.

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**Después de la longitud de dos átomos, es igual a la similitud de los átomos y calcula más rápido.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**La posición absoluta en el espacio no sólo es la dirección importante cuando se utiliza.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Cada uno de ellos:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW (basas de datos vectoriales y HNSW)

暴力相似度搜索 (Brut-force similarity search) se comparará la consulta con cada volumen de almacenamiento. Para 100 millones de 1536 dimensiones, cada consulta requiere 15 mil millones de veces más de cálculo, demasiado lento.

Algorithms para resolver este problema. El algoritmo principal es el pequeño mundo de navegación jerárquica.

1. Multilayer gráfico de la construcción de la energía
2.                                                                                                                                                                                                                                                               
3. La profundidad de la superficie es la densidad de la superficie.
4. Buscar desde arriba, empezando, descendiendo y gradualmente detallado
5. Es$O(\log n)$Y no$O(n)$El tiempo de regreso de casi top-k  resultados

HNSW a menor cantidad de pérdida de precisión (la tasa de recuperación es normalmente de 95-99%) a cambio de una gran velocidad de aumento.

```mermaid
graph TD
    subgraph "HNSW 层级（HNSW Layers）"
        L2["第 2 层（稀疏）"] -->|"长距离跳转"| L1["第 1 层（中等密度）"]
        L1 -->|"较短距离跳转"| L0["第 0 层（稠密，全部向量）"]
    end

    Q["查询向量"] -->|"从顶层进入"| L2
    L0 -->|"最近邻"| R["Top-k 结果"]
```

Productos y condiciones de vida

| 数据库 | 类型 | 最适合 | 最大规模 |
|----------|------|----------|-----------|
| Pinecone | 托管 SaaS | 零运维生产 | 数十亿 |
| Weaviate | 开源 | 自托管、混合搜索 | 100M+ |
| Qdrant | 开源 | 高性能、过滤 | 100M+ |
| ChromaDB | 嵌入式 | 原型、本地开发 | 1M |
| pgvector | Postgres 扩展 | 已在使用 Postgres | 10M |
| FAISS | 库 | 进程内、研究 | 1B+ |

### 分块策略(Estrategias de descomposición)

文档太长,不适用只用一个量嵌入──50 páginas PDF 涵盖了数十个主题, su嵌入会变成所有内容的平均值,但不与任何具体内容相似──因此, hay que cortar el archivo en pedazos,分别嵌入──

**固定大小分块（Fixed-size chunking）**Cada N 个词元切分,保留 M 个词元重叠――简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**En la sección de límites de la frase, se puede dividir la frase en un conjunto de palabras. Cada pieza contiene al menos una frase completa.

**递归分块（Recursive chunking）**Si todavía es demasiado grande, vuelve a intentar el límite de la frase, y finalmente es el límite de los caracteres.`RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**Primero se inserta en cada frase, luego se inserta en un conjunto de secuencias similares.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

El rango de adaptación de un sistema de múltiples números es: 256-512 palabras por bloque, 50 palabras por sobreposición.

### 双编码器与交叉编码器(Bi-Encoders vs Cross-Encoders)

双编码器(Bi-encoder) entre entre entre encuestas y archivos, recomparar a la velocidad.

交叉编码器(Cross-encoder) hará la consulta y el documento como una entrada, salida de la relación entre el número de partes.

El modelo de producción es: doble codificador busque el top-100 候选,交叉编码器将其重排为前-10──这是先检索后重排序(Retrieve-then-re-rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

Cohere Rerank 3.5 ((per 1000 veces consulta $2) ✓ BGE-renanker-v2(免费、开源) ✓ Jina Reranker v2(免费、开源) ✓

### 套娃嵌入 (Matryoshka Embeddings)

传统嵌入只能完整使用──1536 维向量需要1536 个浮点数,不重训就无法截断为 256 维──

套娃表示学习(Matryoshka Representation Learning, Kusupati etc,2022) resuelve este problema── entrenamiento hace que el modelo de N 维 capture información más importante,就像俄罗斯套娃──将1536 维套娃嵌入截截截至 256 维会损失一些精度,但仍可使用──

OpenAI de texto-embedado-3-pequeño 和 texto-embedado-3-gran 通过 `dimensions`参数支持套娃截断──请求 256维而不是 1536维,可储存降至六分之一, en MTEB 基准准准准准准率损失约3-5%.

### 二值量化(Cuantización binaria)

1536 维嵌以 float32 存储需要 6,144 字节──乘以1000万份文件,仅向量占据61 GB──

La cuantización binaria) convertirá cada unidad de datos en uno: valor justo 1, valor negativo 0;.

检索召回率约损失 5-10%──常见模式是: primero se realiza una búsqueda de la segunda calificación en millones de vectores, se vuelve a utilizar el vector de toda precisión para los primeros 1000 重新评分── así, con una memoria de tres docenas, se obtiene una precisión total de 95%+ de precisión──

```figure
cosine-similarity
```

## 动手实现(Construirlo)

Nosotros desde zero construimos un motor de búsqueda. No necesitamos una base de datos de datos de velocidad, no necesitamos una API externa.

### Paso 1: Despejar el texto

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

### Paso 2: Construir Embeddings desde cero)

Usamos TF-IDF y L2 para lograr una simple incorporación secreta. No es una incorporación neuronal, sino que sigue el mismo acuerdo:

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

### 第 3 步:相似度函数( Etapa 3: Funciones de similitud)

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

### Paso 4: Indício vectorial con búsqueda de fuerza bruta)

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

### 第 5 步:语义搜索引擎(Pase 5: El motor de búsqueda semántica)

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

### Sección 6: Comparar las métricas de similitud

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

接入生产嵌入 API 时, la arquitectura mantenerse uniforme, sólo necesita cambiar el emplazador:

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

Utiliza OpenAI  realizar la recortada de sujeto: el mismo modelo, menor dimensión, menor almacenamiento:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

El almacenamiento de 256 dimensiones se redujo a seis por ciento. Para 1000 millones de archivos, fue de 10 GB frente a 61 GB. La tasa de precisión en el estándar de base fue de alrededor del 3-5% de pérdida.

Usado en cohesión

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

No depende de la API de las instalaciones locales:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

Nuestro construido VectorIndex 类与这些方案均兼容.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-embedding-advisor.md`: para un escenario específico seleccionar modelos y estrategias de inserción
- `outputs/skill-embedding-patterns.md`: enseñar a los cuerpos inteligentes a utilizar eficazmente las habilidades de inserción en el entorno de producción

## 练习(Ejercicios)

1. **指标比较**: Se diferencian con la similitud de los cuerpos, puntos y distancia de los cuerpos, se ejecutan 5 consultas similares en el archivo de ejemplos.

2. **块大小实验**: Se dividen en 50、100、200、500 palabras de bloques de tamaño para ejemplos de archivos de construcción de índices. Cada tipo de ejecución 5 preguntas, registrar el top-1 de la similaridad.

3. **套娃模拟**Construir un SimpleEmbedder de 500 dimensiones, dividido en 50、100、200、500 dimensiones, medir cómo se degrada cada corte bajo la tasa de reclamo.

4. **二值量化**El resultado de la búsqueda de la búsqueda se compara con el resultado de la similitud de la línea de la precisión, la medida se superpone por ciento.

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Mikolov 等,向量空间中词表示的高效估计(Eficiente Estimación de las Representaciones de Palabras en el Espacio Vectorial,2013):Word2Vec 论文, 通过国王女王类比开启嵌入革命
- Reimers 与 Gurevych,Sentence-BERT:使用生 BERT 网络生成句子嵌入(Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks,2019):介绍: cómo entrenar para usar un código binario de similitud en el nivel de la frase, es la base de un modelo moderno de inserción
- Kusupati 等,套娃表示学习(Matryoshka Representation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- Malkov y Yashunin, utilizan la gráfica de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra de la Tierra.
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):text-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): define lista de informes 8 clases de tareas ((分类、聚类、成对分类、重排序、检索、语义文本相似度 STS、摘要、双语文本挖掘); creer cualquier unidad MTEB 分数前应先阅读──
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)En el caso de los sistemas de codificación binaria y de codificación intermedia, las estrategias de acumulación y la autoridad de los sistemas de almacenamiento RAG 流水线 en el proceso de captación de los componentes de este curso.
