# 检索增强生成(Génération accrue de récupération,RAG)

> LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG)介绍混合搜索、重排序和查询变换──

## Objectifs d'apprentissage)

- Construire un RAG complet: document chargement, déploiement, emplacement, stockage de données, recherche et génération
- Utiliser correctement pour créer une base de données de données de référence (ChromaDB、FAISS, Pinecone)
- Expliquer pourquoi l'application basée sur le savoir utilise avant tout le RAG plutôt que le micro-modulation (cost, time efficiency, source attribution)
- Utilisation de l'indicateur de recherche (%) pour évaluer la qualité des RAG

## 问题(Le problème)

Vous avez créé un chat pour les entreprises. Les clients se demandent: qu'est-ce que la politique de remboursement de l'entreprise ? LLM répond à la situation générale de la politique de remboursement typique de SaaS. La politique réelle se trouve dans un wiki interne de 200 pages, qui prévoit que les clients d'entreprise ont 60 jours de fenêtre, pour un remboursement proportionnel. LLM n'a jamais vu ce document, il est impossible de savoir ce qui n'est pas dans la formation.

微调(Fine-tuning) est une méthode: utiliser un programme de formation en archives internes LLM, re déployer un nouveau modèle. Il est efficace, mais le problème est grave: calculer le coût nécessite des milliers de dollars; document un changement, le modèle est passé; vous ne pouvez pas savoir quel modèle a cité la source;

Une autre solution est RAG. Garder le modèle inchangé, le problème arrive, chercher des passages connexes dans le stockage de documents, coller à la question dans le message avant de répondre, faire en sorte que le modèle utilise ces passages.

## 概念(Le concept)

### RAG 模式(Le modèle RAG)

L'ensemble du modèle peut être résumé en quatre étapes:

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

### Pourquoi RAG bat le fine-tuning)

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──la plupart des applications nécessitent une modification temporaire.

Une situation est la suivante: il faut adopter un modèle uniquement sur la base de propositions, des mots qui ne peuvent être réalisés avec un style spécifique, un langage ou un mode de raisonnement.

### 嵌入模型(Modèles d'intégration)

嵌入(Embedding) Modèle va transformer le texte en 密向量──相似文本在高维空间产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但向量几乎相同──猫坐子上则生成很不同的向量──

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

Ce n'est pas parce que les systèmes de production utilisent TF-IDF, mais pour concrétiser le concept:

### À la même échelle que la même échelle

 à deux dimensions, comment mesurer la similitude ?

**余弦相似度（Cosine similarity）**: 角的余弦, rangée de -1 (相反) à 1 (相反) 相同) 忽略模长, 只有关注方向,是RAG 默认选择──

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**Le modèle de l'écriture est le plus grand et le plus grand.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: distance de ligne directe dans l'espace de volume.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

La similitude des cordes est un moyen standard. Elle est assimilée par la longueur, de sorte qu'elle peut être bien traitée avec les documents de différentes longitudes.

### 分块策略(Strategie de déchiquetage)

Le document est trop long, il ne convient pas à une seule dimension.

**固定大小分块（Fixed-size chunking）**: pour chaque N 词元切分,简单且可预测──512 词元块、50 词元重叠 signifie 1er bloc pour les mots 0-511, 2er bloc pour les 462-973, dans ce genre de recommandations──重叠 assurer ne pas être dans des interceptions de limite inappropriées──

**语义分块（Semantic chunking）**: dans les limites naturelles, comme les paragraphes, les chapitres ou les titres de marquage. Chaque bloc est un ensemble de mots qui se compose de plusieurs parties.

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ――章节仍然太大时,按段落边界切分;段落仍然太大时,按句子边界切分──这是LangChain RecursiveCharacterTextSplitter的方法,实践效果良好──

Les blocs sont plus importants que les gens ne le pensent:

- 太小(64-128 词元): chaque bloc manque sur la suite.
- 太大(2048+ 词元): chaque bloc couvre plusieurs sujets, rar释相关性── recherche de données, mais ne reçoit que 10% 讲营收、90% 讲人数块──
- 适宜范围(256-512 词元): 上下文足够自足,内容也足够聚焦、相关。

La plupart des producteurs utilisent des termes 256 à 512, 50 à 50 fois.

### 向量数据库 (bases de données vectorielles)

 obtenir des emplacements, besoin de les stocker et de les rechercher là où  options:

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

Ce cours consiste à construire un simple stockage de vecteurs en interne, à placer les vecteurs dans la liste, à effectuer une recherche de similitude de violents étoiles.

### Le pipeline complet)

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

L'indexation est une phase de traitement de plusieurs millions de documents, la requête doit être traitée en une seconde.

###  réel (nombre réel)

La production de RAG 系统 utilise ces paramètres:

- Chaque enquête est une enquête .**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: pour chaque enquête, le contenu de l'enquête est de 2500 à 5000 mots
- **完整提示词**: environ 8 000 à 16 000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**Il est également possible de faire des recherches sur les produits de la société.
- **索引吞吐量**: utiliser API 嵌入时, par seconde 100 à 1000 份文档
- **查询延迟**: 50-200ms, générer 500-3000ms

```figure
rag-chunking
```

## 动手实现(Cachez-le)

### 第 1 步:文档分块(Étapes 1: Chunking du document)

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

### 第 2 步:TF-IDF 嵌入(Étape 2: Embedding TF-IDF)

Nous construisons une simple intégration de fonctionnement. Les mots fréquentés sont inversés à la fréquence du document. Les deux sont multiples et se forment en une fréquence de formation plus élevée.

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

### 第 3 步: 余弦相似度搜索(Étapes 3: Recherche de similitude cosine)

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

### 第 4 步:提示词构建(Étapes 4: Construction rapide)

Le programme de recherche et de formation en matière de formation professionnelle (RAG) est un programme de recherche et de formation en formation professionnelle (RAG) qui consiste à fournir des informations et des conseils sur les questions de formation professionnelle.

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

### 第 5 步:完整 RAG 流水线(Étapes 5: Le pipeline complet du RAG)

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

En milieu de production, il est utilisé dans les cours de l'API de LLM.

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

## 实际应用(Utilisez-le)

接入真实嵌入模型和LLM, codes presque inchangés:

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

Ou utiliser Anthropic:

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

流水线相同, il suffit de remplacer les fonctions de mise en place et de génération de fonctionnement── peu importe le modèle utilisé, le processus de recherche logique、分块和提示词构建都一致──

 lorsque vous avez besoin de stockage de volume à grande échelle, utilisez la base de données officielle de volume pour remplacer la recherche violente:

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

Chroma dans le traitement interne de l'intégration (en utilisant par défaut tout-MiniLM-L6-v2), va faire entrer le volume dans la base de données locale.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-rag-architect.md`: pour une utilisation spécifique des scénarios de conception RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`: apprendre les compétences de la RAG 流水线 en matière de construction et de réparation d'un corps intelligent

## 练习(Les exercices)

1. Pour le traitement de la demande, le texte doit être remplacé par un texte de référence.

2. 块大小实验: dans le même document, essayez 50、100、200、500 词──, chaque grande partie de l'expérience a effectué 5 requêtes similaires, en calculant combien de fois les 3 premiers ont été retournés dans les blocs correspondants, pour trouver la meilleure couche de la qualité des requêtes.

3. Pour chaque bloc de données, le nom du groupe est modifié.

4. 实现简单评估: donner 10 questions à répondre, envoyer chaque question dans RAG 流水线, mesurer le pourcentage de réponse contenue dans le bloc de recherche.

5. 构建对话感知 RAG 流水线:保留近期 3次交互历史,与检索块一起放进提示词──用追问测试,例如问价后继续问企业版?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- Lewis et autres,  face à la recherche de tâches de PNL de type connaissances intensive                                                                                                                                                                                                                                                    
- Les données de l'Institut de l'Anthropologie 文档(docs.anthropic.com): bloc大小、提示词构建和评估的实践指南
- Pinecone Learning Centre,what is RAG?(Qu'est-ce que le RAG?): clairement montrer le RAG 流水线,并讨论生产考量
- Rédaction-BERT:Reimers et Gurevych(2019): tout-MiniLM 嵌入模型背后的论文, démontrant comment entraîner à utiliser des codeurs à double ressemblance de langage
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906)Le RDA a été créé par le gouvernement de l'État de l'Occident pour la création de l'Union européenne.
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): Construire RAG 流水线应掌握的主要概念: données loaders、节点解析器、索引、检索器、回答合成器──
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): un autre type de coordonnée, en réalisant le même mode de production de pré-requisition et de post-production à partir du point de vue d'une chaîne de composants fonctionnables
