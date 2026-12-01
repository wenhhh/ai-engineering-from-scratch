# 嵌入与向量表示(Émbuées et représentations vectorielles)

> Le texte est dispersé, la mathématique est continuelle. Chaque fois que vous demandez à un LLM de trouver des mots similaires à des documents, de comparer des significations ou de faire une recherche de mots clés, vous êtes tous dépendants du lien entre ces deux mondes. Ce pont est un emplacement.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量的对比、套娃截断(Matryoshka truncation) 和根据各评估维度选模型。本课聚焦生产流水线(向量数据库、HNSW、相似度数学)。选择模型前请阅读阶段 5 · 22。

## Objectifs d'apprentissage)

- Utilisation API provider et modèle open source générer texte emplacement,并计算 emplacement entre les équations de résonance
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而不是按精确关键词匹配的语义搜索(Récherche sémantique) Indice
- Utilisation de la méthode de recherche et de recherche

## 问题(Le problème)

Vous avez 10 000 张支持工单──客户写道我的付款没有成功──你需要搜索类似历史工单──关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单使用完全不同的词来描述同一个问题──

C'est le problème du mot non correspondant. Il existe plusieurs façons d'exprimer la même chose.

Vous avez besoin d'un texte qui décide de la similitude par le sens et non par l'écriture. Vous avez besoin, dans un espace mathématique, de mes paiements non réussis et de mes transactions refusées, tout en faisant avancer mes paiements par temps, même si ils partagent les mêmes termes.

C'est une forme de mise en place.

## 概念(Le concept)

### Qu'est-ce qu'un intégré ?

嵌入是表示文本含义的浮点数密向量(Dense vector) 密很重要: chaque dimension porte des informations, différente de la plupart des dimensions pour le zéro

Le chat est assis sur son fils.`[0.023, -0.041, 0.087, ..., 0.012]`Les chiffres sont composés de 768 à 3072 chiffres.

### Le mot2Vec de rupture

En 2013, Thomas Mikolov de Google et ses collègues publient Word2Vec。

著名的结果是:

```
king - man + woman = queen
```

Le développement de la science est un processus de recherche qui permet de comprendre les relations entre hommes et femmes.

Le terme "Vec" est utilisé pour désigner les banques de la même taille que les banques de la même taille.

### Du mot à la phrase (de la phrase aux phrases)

Le système de production doit intégrer l'ensemble des phrases, des paragraphes ou des documents, et il existe quatre méthodes:

**取平均（Averaging）**Pour les mots, tous les mots ont une valeur moyenne. Le coût est faible.

**CLS 词元（CLS token）**:Transformer 模型(BERT,2018)输出特殊 [CLS] 词元嵌入, utilisé pour représenter l'ensemble de l'entrée── il est préférable de prendre en moyenne, mais l'objectif de l'entraînement de [CLS] 词元是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**Reimers et Gurevych (2019) adoptent cette méthode, devenant la base du modèle moderne de mise en place.

**指令微调嵌入（Instruction-tuned embeddings）**: le dernier moyen. E5、GTE 等模型接收任务前(search_query:、search_document:), dites au modèle quels types de placements il faut générer, pour qu'un modèle puisse servir plusieurs tâches。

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

### Modèles modernes d'intégration

Le marché a formé quelques catégories de production choisies (MTEB v2) jusqu'au début de l'année 2026:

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

Les résultats de l'étude ont été obtenus en raison de la présence de la population de l'entreprise dans le monde entier. Les résultats de l'étude ont été obtenus en raison de la présence de la population de l'entreprise dans le monde entier.

### S'il y a des différences entre les deux types de données, il est possible de les calculer en fonction de la taille de la valeur de la valeur de la valeur.

détablir deux dimensions de l'intégration, trois façons de mesurer la similarité:

**余弦相似度（Cosine similarity）**Il est également possible de trouver une résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de résolution de la résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de rés

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**Après le même classement, il est égal à la similitude des deux étoiles, et calculé plus rapidement.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: la distance de ligne directe dans l'espace de dimension.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Pour chaque occasion:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW(Databases de vecteurs et HNSW)

暴力相似度搜索 (Brut-force similarity search) sera une comparaison entre chaque volume de stockage et le volume de stockage.

À l'aide de la base de données de proximité proche du voisinage (ANN)

1.  diagramme à plusieurs couches de la construction
2. Rares, à long terme, entre les deux parties
3. La couche inférieure est étroite, établissant une connexion de petite taille entre les volumes voisins.
4. La recherche commence par le haut, le cœur descend et s'étend progressivement.
5. É$O(\log n)$Il n'y a pas de$O(n)$Le temps de retour approximatif

Le taux de récupération est généralement de 95 à 99%, en échange d'une augmentation de la vitesse. Pour les milliards de volumes, la recherche violente prend quelques secondes, le HNSW seulement quelques millisecondes.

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

### 分块策略(Strategie de déchiquetage)

Le document est trop long, il ne convient pas à un seul emplacement en taille. Il couvre une dizaine de sujets, dont l'emballage devient la valeur moyenne de tout le contenu, mais ne ressemble à aucun contenu spécifique.

**固定大小分块（Fixed-size chunking）**: chaque N 个词元切分, conserver M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**: dans les limites des phrases, mettre les phrases en groupe jusqu'aux limites des mots. Chaque morceau contient au moins une phrase complète.

**递归分块（Recursive chunking）**Si c'est encore trop grand, réessayez de revenir à la limite, puis la limite des phrases, enfin le caractère au-dessus de la limite.`RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**: d'abord empléter chaque phrase, puis empléter un ensemble de phrases de continuité similaire.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

Le nombre de systèmes est de 256 à 512 mots par bloc, 50 mots par bloc.

### 双编码器与交叉编码器(Bi-Encoders vs Cross-Encoders)

双编码器(Bi-encoder) séparément emplacé dans la requête et le document, recomparer à la taille.

交叉编码器(Cross-encoder) va interroger et documenter en tant qu'entrée, sortie de la connexion.

Le modèle de production est: Double编码器检索 top-100 候选,交叉编码器将其重排为 top-10──这就是先检索后重排序(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

Réglage de classement:Cohere Rerank 3.5( par 1000 fois de requête $2) ✓ BGE-renanker-v2(免费、开源) ✓ Jina Reranker v2(免费、开源) ✓

### 套娃嵌入 (Matryoshka Embeddings)

Le nombre de points de transition est de 1536 points, sans refaire de formation, il est impossible de le décomposer à 256 points.

套娃表示学习(Matryoshka Representation Learning,Kusupati etc,2022) a résolu ce problème.

OpenAI's text-embedding-3-small 和 text-embedding-3-large 通过`dimensions`参数支持套娃截断── request 256 维而不是 1536 维,可可储存降至六分之一, sur le MTEB 基准, le taux de précision est de 3 à 5% ⋅

### Deuxièmement, la quantité de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de

1536 维嵌以 float32 存储需要 6,144 字节──乘以1000万份文件,仅向量占据61 GB──

La quantification binaire) transformera chaque élément en un: valeur correcte est 1, valeur négative est 0。 stockage de 6,144 字节 à 192 字节, réduit à 32 倍。 similitude utilisée pour la détermination de la distance (Hamming distance, statistique de différents niveaux de nombre) calcul, CPU 可用单条指令完成。

Le taux de récupération est de 5 à 10%. Le modèle habituel est de faire une première recherche sur plusieurs millions de vecteurs en utilisant la quantification de valeur secondaire, puis de recourir à la recherche de la précision totale sur les 1000 premiers.

```figure
cosine-similarity
```

## 动手实现(Cachez-le)

Nous avons commencé à utiliser le langage de recherche à partir de zéro. Nous n'avons pas besoin de la base de données à volume, nous n'avons pas besoin d'une API à l'extérieur. Nous utilisons Python pur, et nous n'avons pas besoin de numérique pour traiter les calculs mathématiques.

### 第 1 步:文本分块(Étapes 1: Chunking du texte)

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

### 第 2 步: de la création à partir de zéro

Nous utilisons TF-IDF et L2 pour réaliser des emplacements simples. Ce n'est pas un emplacement neuronal, mais il suit le même accord:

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

### 第 3 步:相似度函数(Étape 3: Fonctions de similitude)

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

### 第 4 步:支持暴力搜索的向量索引(Étapes 4: Indice vectoriel avec recherche par force brute)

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

### 第 5 步:语义搜索引擎(Étapes 5: Le moteur de recherche sémantique)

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

### 第 6 étape: Comparer les indicateurs de similitude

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

## 实际应用(Utilisez-le)

接入生产嵌入 API 时, l'architecture reste cohérente, il suffit de changer le placage:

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

Utilisation d'OpenAI  pour effectuer des coupes de filet: le même modèle, moins de dimension, moins de stockage:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

Le stockage de 256 dimensions est réduit à 6%, soit 10 Go par rapport à 61 Go par rapport à 1 000 000 de documents.

Uzz Cohere 重排序:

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

Ne dépend pas de l'API de l'intégration locale:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

Nous avons construit un vectorindex de classe avec ces programmes sont compatibles.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-embedding-advisor.md`: pour des scénarios spécifiques sélectionner des modèles et des stratégies
- `outputs/skill-embedding-patterns.md`: apprendre à l'intelligence à utiliser efficacement les compétences de l'intégration dans l'environnement de production

## 练习(Les exercices)

1. **指标比较**: séparés par la similitude des autres cordes, la distance des points et de l'O.C., 5 requêtes identiques pour les archives d'exemple.

2. **块大小实验**: séparément à 50、100、200、500 unités de blocs de taille pour l'exemple de fichier de construction de l'index. Pour chaque type de fonctionnement, 5 requêtes, enregistrer le top-1 de la comparabilité.

3. **套娃模拟**La construction génère un simple embedder de 500 dimensions, séparément coupé à 50、100、200、500 dimensions, mesurant comment chaque coupé dédégrade le taux de réception et de réception.

4. **二值量化**: le moteur de recherche sera intégré à 2 valeurs (((c'est à 1, négatif à 0), réaliser une recherche à distance déterminée ~~ le top 10 sera comparé aux résultats de la comparaison avec la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de résolution de la résolution de résolution de la résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution

5. **按句分块**: usage `chunk_by_sentences`替换固定大小分块──运行同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- Mikolov 等,向量空间中词表示的高效估计(Évaluation efficace des représentations de mots dans l'espace vectoriel,2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- Reimers et Gurevych,Sentence-BERT: utilisation 生 BERT 网络生成句子嵌入(Sentence-BERT: Embeddings de phrases en utilisant les réseaux siames BERT,2019):介绍 comment entraîner à utiliser un codeur à double similitude de niveau de phrases, est la base du modèle moderne de mise en place
- Kusupati 等,套娃表示学习(Matryoshka Representation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- Malkov et Yashunin, utilisant des plans de petit monde à bord de la navigation à niveau pour réaliser des approximations rapprochées rapprochées rapprochées avec des approximations rapprochées efficaces et robustes à l'aide de graphiques hiérarchiques de petits mondes navigables (2018):HNSW 论文,多数生产向量搜索背后的算法
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):text-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): définir les 8 catégories de tâches du rapport de liste de liste de références; croire n'importe quel seul MTEB
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)Le programme de formation de la formation en matière de formation professionnelle et de formation professionnelle a été lancé en juin 2006 par le Comité de la formation professionnelle de la formation professionnelle de la formation professionnelle.
