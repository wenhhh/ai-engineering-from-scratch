# 检索增强生成(Generación de recuperación y aumento, RAG)

> LLM  sabe todo lo que antes de la fecha límite de entrenamiento, pero no entiende los documentos de su empresa DATABOOK o los registros de las reuniones de la semana pasada.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG)介绍混合搜索、重排序和查询变换──

## 学习目标 (Objetivos de aprendizaje)

- Construir RAG 流水线:文档加载分块,嵌入,向量存储,检索和生成
- Usar correctamente la base de datos de la dirección de la búsqueda (ChromaDB, FAISS o Pinecone)
- Explicar por qué la aplicación basada en el conocimiento utiliza prioridad RAG y no micro-modular (cost, time efficiency, source attribution)
- Usando los indicadores de detección de precisión y de generación de datos, evaluar la calidad de los RAG

## 问题(El problema)

¿Para la empresa construir chatbotar.org.p> ¿Qué es la política de devolución de paquetes de empresas?LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

微调(Fine-tuning) es una solución: utilizar el entrenamiento interno de documentos LLM, volver a implementar un nuevo modelo.

Otra alternativa es RAG. Mantener el modelo invariable, el problema llega, en el archivo de archivos buscar los fragmentos relacionados, pegar a la pregunta en el comentario, antes de que el modelo use estos fragmentos de la respuesta a continuación.

## 概念(El concepto)

### RAG 模式(El patrón RAG)

Todo el modelo se puede dividir en cuatro pasos:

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

查询 -> 检索 -> 增强提示词 -> 生成──每一个RAG 系统都遵循这个模式──生产RAG 系统的区别在各步细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词──

### RAG ¿qué hace el RAG?

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──la mayoría de las aplicaciones necesitan ser temporales sobre la siguiente siguiente siguiente.

Una de las situaciones de la micro-reforma es: se necesita un modelo que se adopte sólo por la sugerencia de palabras que no pueden realizarse en un estilo específico, lenguaje o modelo de raciocinio.

### 嵌入模型(Modelos de incorporación)

嵌入(Embedding) Modelo transformará el texto en 密向量──相似文本在高维空间产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但向量却几乎相同──猫坐在子上则生成很不同的向量──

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

Este curso utiliza TF-IDF para construir fácilmente un mismo emplazamiento. Esto no es porque los sistemas de producción usan TF-IDF, sino para concretizar el concepto:

### 向量相似度 (separalidad vectorial)

Dado dos dimensiones, ¿cómo medir la similitud?

**余弦相似度（Cosine similarity）**Dos movimientos de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**El contenido de la información es más amplio que el contenido de la información.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: distancia de línea recta en el espacio de velocidad.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

La analogía de los cuerpos es un método estándar. Se ha integrado en el formato de los cuerpos, por lo que se puede tratar bien los diferentes archivos de longitud.

### 分块策略(Estrategias de descomposición)

文档太长,不适嵌入单向量──50 páginas PDF, es posible que se produzca un mal emplazamiento debido a que contiene decenas de temas── por lo tanto, se debe integrar el archivo en bloques, en partes distintas──

**固定大小分块（Fixed-size chunking）**: cada N 词元切分,简单且可预测;; 512 词元块、50 词元重叠 significa 1 块为词元 0-511, 2 块为词元 462-973,以此类推;;重叠确保不会在不合适边界截断句子;;

**语义分块（Semantic chunking）**En la naturaleza, los segmentos son más complejos, pero el resultado es mejor.

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ――章节仍太大时,按段落边界切分;段落仍太大时,按句子边界切分──这是LangChain RecursiveCharacterTextSplitter's method,实践效果良好──

块大小 es más importante que lo que la gente piensa:

- 太小(64-128 词元): por cada bloque falta sobre la siguiente.
- 太大(2048+ 词元): cada bloco abarca varios temas, rara释相关性── buscar datos de ingresos, pero sólo obtiene el 10% 讲营收、90% 讲人数块──
- 适宜范围(256-512 词元): 上下文足够自足, contenido también足够聚焦、相关。

La mayoría de la producción RAG 系统 utiliza 256-512 词元块、50 词元重叠──Antropic's RAG 指南推此范围──

### 向量数据库 (basas de datos vectoriales)

 Obtener los emplazamientos, necesitar almacenarlos y buscarlos en el lugar.

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

Esta clase construye un simple almacenamiento de velocidades en memoria, coloca los velocidades en la lista, realiza búsquedas de similitud de los cuerpos violentos. Esto es equivalente a la 平索引 de FAISS, que puede llegar a los 100.000 velocidades cuando empiezan a ser lentas.

### 完整流水线(El oleoducto completo)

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

En la producción, la indicación puede necesitar horas para procesar millones de documentos, la consulta debe responder en un segundo.

### 实际数值 (números reales)

La mayoría de las producciones de RAG 系统 utilizan estos parámetros:

- Cada consulta de la inspección**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: Contenido de la consulta por consulta: 2.500-5.000 词元
- **完整提示词**: alrededor de 8.000-16.000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**Según el modelo, para 384-3072
- **索引吞吐量**: usar API 嵌入时, por segundo 100-1,000 份文档
- **查询延迟**: Reacción 50-200ms, generación 500-3000ms

```figure
rag-chunking
```

## 动手实现(Construirlo)

### 第 1 步:文档分块(Etap 1: Desguace de documentos)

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

### Paso 2: Embebidos de TF-IDF)

Nosotros construimos una simple función de inserción. La frecuencia del texto es inversa. La frecuencia del documento es inversa.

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

### 第 3 步:余弦相似度搜索(Pase 3: Buscar similitud cosínica)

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

### 第 4 步:提示词构建(Pase 4: Construcción rápida)

El programa de formación de la RG se desarrolla en el campo de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación en la formación de la formación en la formación de la formación de la formación en la formación de la formación de la formación en la formación de la formación de la formación en la formación de la formación en la formación de la formación de la formación de la formación de la formación en la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación de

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

### 第 5 步:完整RAG 流水线(Pase 5: El oleoducto completo de RAG)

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

### Sección 6: Generación (simulada)

En el ambiente de producción, aquí se utiliza la API de LLM.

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

接入真实嵌入模型和LLM, código casi no cambia:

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

O usar Antropic:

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

流水线相同, sólo se necesita reemplazar la función de inserción y la función de generación── independientemente de qué modelo se utilice, la lógica de la búsqueda、 los bloques y los elementos de la propuesta son compatibles──

Necesita almacenamiento de volumen en gran escala, con la base de datos de volumen oficial sustituir por búsqueda violenta:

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

Chroma en el procesamiento interno de los emplazamientos (en inglés) se utiliza como estándar todo MiniLM-L6-v2), se almacenará el volumen en la base de datos local.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-rag-architect.md`: para un uso específico de escenario diseño RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`: enseñar a construir y modificar cuerpos inteligentes RAG 流水线

## 练习(Ejercicios)

1. La información de la información de la base de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

2. 块大小实验: en el mismo archivo ensayase 50、100、200、500 词── cada grande running hace 5 preguntas de la misma manera, estadísticas de cuántas veces entre los 3 primeros regresan los bloques relacionados, para encontrar el mejor alcance de la calidad de la búsqueda──

3. Para cada bloque de datos, el programa de estudios de la Universidad de California de Los Angeles (UIC) se ha convertido en un programa de estudios de la Universidad de Los Angeles (UIC) y se ha convertido en un programa de estudios de la Universidad de Los Angeles (UIC).

4. 实现简单评估:给定 10 个问答对,将每一个问题送进RAG流水线,测量检索块中包含答案的百分比――这是前 k项检索召回率――

5. 构建对话感知 RAG 流水线:保留近期 3次交互历史,与检索块一起放进提示词──用追问测试,例如问价后继续问企业版?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Lewis etc,facing towards knowledge intensive type NLP 任务的检索增强生成(Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks,2020):El original RAG de Facebook AI Research, será primero la investigación y luego la generación de modelos formalizados
- Antropic 的 RAG 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- Pinecone 学习中心,什么是RAG?(¿Qué es RAG?):清晰展示 RAG 流水线,并讨论生产考量
- Sentencia-BERT:Reimers 与 Gurevych(2019): todo-MiniLM 嵌入模型背后的论文, mostrar cómo entrenar para utilizar los codadores binarios de similaridad de lenguaje
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906)El análisis de los sistemas de codificación de datos es un ejemplo de la evolución de los sistemas de codificación de datos.
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): Construir RAG 流水线应掌握的主要概念: datoscarga器、节点解析器、索引、检索器、回答合成器──
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): otro tipo de ordenador de estilo, con el punto de vista de la cadena de unidades operables para lograr el mismo modelo de generación previa y posterior.
