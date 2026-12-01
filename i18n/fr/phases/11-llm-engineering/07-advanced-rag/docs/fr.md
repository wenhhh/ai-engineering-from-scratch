# RAG:分块、重排序与混合搜索(RAG avancé: Chunking, Reranking, Recherche hybride)

> 基础 RAG 检索最相似的顶-k块―― simple problème utilisable, mais rencontré de nombreuses hypothèses,模糊查询和大型语料就难以胜任――高级 RAG(Advanced RAG) permet de traiter seulement 10 pièces de présentation de documents, devenir capable de traiter 1000 millions de pièces de système de documents――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结结合 Vectara/Anthropic 基准, couvre l'ensemble des six types de segments de calculs:

## Objectifs d'apprentissage)

- 实现保留文档结构与上下文的高级分块策略 (→ L'écriture est une structure de référence)
- Construire un lien avec BM25 关键词匹配、语义向量搜索和交叉编码器 重排器的混合搜索流水线
- 应用查询变换(Transformation de requête) 技术(HyDE、多查询、退一步), amélioration模糊或复杂问题检查
- 诊断并修复常见 RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题(Le problème)

Vous avez construit une base RAG 流水线, capable de traiter les questions directes sur les petits textes.

**模糊查询（Ambiguous query）**Le chiffre d'affaires de la dernière période est de 4,0%, mais il n'y a pas de chiffre d'affaires réel.$47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $47,2M à la recherche.

**多跳问题（Multi-hop question）**: Le nombre de clients satisfaits par l'équipe augmente le plus? Cela nécessite de rechercher le nombre de clients satisfaits par l'équipe, comparer et trouver la valeur maximale. Il n'y a pas de bloc unique contenant la réponse, l'information est dispersée dans le rapport de l'équipe.

**大型语料问题（Large corpus problem）**Il y a 2 millions de blocs, la réponse exacte est dans les blocs #1,847,293 . Le top-5 de la recherche revient à #14 , #89,201 , #1,200,000 , #44 et #901,333 .

La base RAG  Faillite de la cause est: la taille de la comparaison n'est pas égale à la relation. Les blocs peuvent être similaires à la requête, mais sans réponse.

## 概念(Le concept)

### 混合搜索:语义与关键词(Cerche hybride: Sémantique + Mot clé)

语义搜索(向量相似度) est très bien compris.  Comment annuler l'abonnement?能匹配终止套餐的步骤, même si les deux ne sont pas en commun.

关键词搜索(BM25) À l'inverse,擅长精确匹配──E-4021能完美匹配, mais le document si vous écrivez 终止套餐, 取消订阅就返回零结果──

混合搜索 (hybride search) simultanément fonctionnant à deux, re合并结果──

**BM25**(Best Match 25, Best Matching 25) est un algorithme de recherche standard, depuis les années 90 de l'ère 20ème siècle, la base du moteur de recherche.

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

Parmi les thfs, d) sont les mots t, d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les mots d) sont les autres sont les autres sont les autres sont les mots de l'ontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontontont

简单说,文档包含查询词 (尤其是罕见词) 当,BM25 得分更高,但重复词的收益递减──含 50次营收文档,相关性不仅含一次文档的50倍──

### 倒数排名融合(Fusion de rang réciproque,RRF)

Il y a maintenant deux listes de classement, une provenant de la recherche de masse, une provenant de BM25― comment se compose-t-elle?

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

Parmi eux, k est le nombre constant (généralement 60), empêchant les résultats de la première place de prendre de l'avantage.

Pour les résultats de recherche, le nombre de pages de recherche est de 0,0164 + 0,0154 = 0,0318

Pour les résultats de recherche, le nombre de pages de recherche est de 0,0159 + 0,0161 = 0,0320.

RRF naturel équilibre deux types de signaux. Les deux listes sont classées selon le score le plus élevé des documents précédents.

### Révision du classement

检索(无论向量、关键词还是混合)快但不精确──它使用双编码器(Bi-encoder):分别嵌入查询和每份文档,再比较──嵌入只计算一次并缓存,可扩展到数百万文档──

Référencement à l'aide de codeurs intermédiaires: le codeur intermédiaire peut également comprendre le montant des bénéfices de Q3 et le montant des bénéfices de Q3 pour 47,2 M$.

Le prix est: intermédiaire de codeur de traitement de requêtes 文件对,比双编码器慢100-1000倍──你不能为百万文档预计算交叉编码器分数──解决办法是先检索更大候选集(混合搜索的 top-50),再使用交叉编码器重排得到最终 top-5──

```mermaid
graph LR
    Q["查询"] --> H["混合搜索"]
    H --> C50["前 50 个候选"]
    C50 --> RR["交叉编码器重排序器"]
    RR --> C5["最终前 5 个结果"]
    C5 --> P["构建提示词"]
    P --> LLM["生成答案"]
```

常见重排序模型(2026 年阵容):
- Rencontre de cohérence 3.5: API de gestion, plurilinguisme, langage mixte
- Rencontre de voyage-2.5: API de gestion, retard minimum dans le cadre du programme de gestion
- Jina-Renanker-v2 Multilingue: open access, plus de 100 langues
- bge-renanker-v2-m3: ouvert à la charge,
- - le codeur croisé / ms-marco-MiniLM-L-6-v2: open-weight, utilisable dans le processeur
- ColBERTv2 / Jina-ColBERT-v2:晚交互(Late-interaction)多向量重排序器,评分时为 $O(\text{tokens})$Il n'y a pas de$O(\text{docs})$

### 查询变换(Question de transformation)

Parfois, le problème n'est pas la recherche, mais la recherche elle-même.

**查询改写（Query rewriting）**: mettre en œuvre une requête utilisateur pour une meilleure requête de recherche.

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**: ne nécessite pas de recherche de requête originale, mais génère une hypothèse de réponse, en le déposant, re-recherche similaire à un document réel.

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

嵌入假设答案, recherche avec des documents réels similaires à celui-ci. 直觉是: comparé aux questions originales, les questions et réponses sont plus proches de la vraie réponse dans l'espace de mise en place.

HyDE en recherche préalable à une augmentation de la durée de la formation LLM, retard augmenté de 500 à 2000 ms.

### Père-fils - enfants - parents - enfants

標準分块迫使你取舍:小块检索精确,大块上下文充分──父子分块消除了这个取舍──

Pour un petit bloc, le petit bloc fournit un bon résumé de la requête, ce qui permet à la formation de l'LLM de donner une bonne réponse.

```mermaid
graph TD
    P["父块（512 词元）<br/>退款政策完整章节"]
    C1["子块（128 词元）<br/>标准套餐：30 天退款"]
    C2["子块（128 词元）<br/>企业版：60 天按比例退款"]
    C3["子块（128 词元）<br/>处理时间：5-7 天"]
    C4["子块（128 词元）<br/>如何提交请求"]

    P --> C1
    P --> C2
    P --> C3
    P --> C4

    Q["查询：企业版退款？"] -.->|"匹配子块"| C2
    C2 -.->|"返回父块"| P
```

查询企业版退款?精确匹配子块 C2,但提示词收到完整父块 P,其中包含处理时间和提交流程等周边上下文──

### 元数据过(Filtration des métadonnées)

Pour les résultats de recherche, il est nécessaire de modifier le nombre de pages de recherche.

 个月前安全政策改变了什么? 应只搜索安全类别中最近30天的文档──没有元数据过,就会搜索全部语料,可能搜索到恰好语义相似的两年前的安全文档──

Le système de production RAG est basé sur des données de base de données de base pour chaque bloc: source documentation, création de date, catégorie, auteur, version, etc.

### 评估(Évaluation)

Après avoir construit un système RAG, comment savoir si c'est efficace ?

**检索相关性（Retrieval relevance，Recall@k）**: Pour un ensemble de questions de test sur des documents connexes connus, quelle est la proportion de documents connexes qui ont été publiés dans le top-k ?

**忠实度（Faithfulness）**Le modèle a été créé pour la première fois en 2000 et est actuellement en cours de production en 2000 et est actuellement en cours de production en 2006 et en 2013 et est actuellement en cours de production en 2015.

**答案正确性（Answer correctness）**: est-ce que la réponse générée correspond à la réponse prévue ? c'est un indicateur de bout en bout, combinant la qualité de la demande et la qualité de la production.

简单的忠实检查: chaque test génère une réponse à la question de savoir si la substance apparaît dans le bloc de recherche.

```mermaid
graph TD
    subgraph "评估框架（Evaluation Framework）"
        Q["测试问题<br/>+ 预期答案<br/>+ 相关文档 ID"]
        Q --> Ret["检索评估<br/>Recall@k：是否检索到<br/>正确文档？"]
        Q --> Faith["忠实度评估<br/>答案是否以<br/>检索文档为依据？"]
        Q --> Correct["正确性评估<br/>答案是否匹配<br/>预期答案？"]
    end
```

```figure
agentic-rag-loop
```

## 动手实现(Cachez-le)

### 第 1 步:BM25 实现(Étapes 1: Implementation du BM25)

```python
import math
from collections import Counter

class BM25:
    def __init__(self, k1=1.2, b=0.75):
        self.k1 = k1
        self.b = b
        self.docs = []
        self.doc_lengths = []
        self.avg_dl = 0
        self.doc_freqs = {}
        self.n_docs = 0

    def index(self, documents):
        self.docs = documents
        self.n_docs = len(documents)
        self.doc_lengths = []
        self.doc_freqs = {}

        for doc in documents:
            words = doc.lower().split()
            self.doc_lengths.append(len(words))
            unique_words = set(words)
            for word in unique_words:
                self.doc_freqs[word] = self.doc_freqs.get(word, 0) + 1

        self.avg_dl = sum(self.doc_lengths) / self.n_docs if self.n_docs else 1

    def score(self, query, doc_idx):
        query_words = query.lower().split()
        doc_words = self.docs[doc_idx].lower().split()
        doc_len = self.doc_lengths[doc_idx]
        word_counts = Counter(doc_words)
        score = 0.0

        for term in query_words:
            if term not in word_counts:
                continue
            tf = word_counts[term]
            df = self.doc_freqs.get(term, 0)
            idf = math.log((self.n_docs - df + 0.5) / (df + 0.5) + 1)
            numerator = tf * (self.k1 + 1)
            denominator = tf + self.k1 * (1 - self.b + self.b * doc_len / self.avg_dl)
            score += idf * numerator / denominator

        return score

    def search(self, query, top_k=10):
        scores = [(i, self.score(query, i)) for i in range(self.n_docs)]
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_k]
```

### 第 2 步:倒数排名融合(Étape 2: Fusion de rang réciproque)

```python
def reciprocal_rank_fusion(ranked_lists, k=60):
    scores = {}
    for ranked_list in ranked_lists:
        for rank, (doc_id, _) in enumerate(ranked_list):
            if doc_id not in scores:
                scores[doc_id] = 0.0
            scores[doc_id] += 1.0 / (k + rank + 1)
    fused = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return fused
```

### 第 3 步:混合搜索流水线(Étapes 3: Pipeline de recherche hybride)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第 4 步:简单重排序器(Étapes 4: Ranger simple)

Il est également utilisé pour la répartition des données, la répartition des données et la répartition des données.

```python
def rerank(query, candidates, chunks):
    query_words = set(query.lower().split())
    stop_words = {"the", "a", "an", "is", "are", "was", "were", "what", "how",
                  "why", "when", "where", "do", "does", "for", "of", "in", "to",
                  "and", "or", "on", "at", "by", "it", "its", "this", "that",
                  "with", "from", "be", "has", "have", "had", "not", "but"}
    query_terms = query_words - stop_words

    scored = []
    for doc_id, initial_score in candidates:
        chunk = chunks[doc_id].lower()
        chunk_words = set(chunk.split())

        term_overlap = len(query_terms & chunk_words)

        query_bigrams = set()
        q_list = [w for w in query.lower().split() if w not in stop_words]
        for i in range(len(q_list) - 1):
            query_bigrams.add(q_list[i] + " " + q_list[i + 1])
        bigram_matches = sum(1 for bg in query_bigrams if bg in chunk)

        position_boost = 0
        for term in query_terms:
            pos = chunk.find(term)
            if pos != -1 and pos < len(chunk) // 3:
                position_boost += 0.5

        rerank_score = (
            term_overlap * 1.0
            + bigram_matches * 2.0
            + position_boost
            + initial_score * 5.0
        )
        scored.append((doc_id, rerank_score))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored
```

### 第 5 步:假设文档嵌入(Étape 5: HyDE / Embedding du document hypothétique)

```python
def hyde_generate_hypothesis(query):
    templates = {
        "what": "The answer to '{query}' is as follows: Based on our documentation, {topic} involves specific policies and procedures that define how the process works.",
        "how": "To address '{query}': The process involves several steps. First, you need to initiate the request. Then, the system processes it according to the defined rules.",
        "default": "Regarding '{query}': Our records indicate specific details and policies related to this topic that provide a comprehensive answer."
    }
    query_lower = query.lower()
    if query_lower.startswith("what"):
        template = templates["what"]
    elif query_lower.startswith("how"):
        template = templates["how"]
    else:
        template = templates["default"]

    topic_words = [w for w in query.lower().split()
                   if w not in {"what", "is", "the", "how", "do", "does", "a", "an",
                                "for", "of", "to", "in", "on", "at", "by", "and", "or"}]
    topic = " ".join(topic_words) if topic_words else "this topic"

    return template.format(query=query, topic=topic)


def hyde_search(query, chunks, vector_embeddings, vocab, idf, top_k=5):
    hypothesis = hyde_generate_hypothesis(query)
    hypothesis_emb = tfidf_embed(hypothesis, vocab, idf)
    results = search(hypothesis_emb, vector_embeddings, top_k)
    return results, hypothesis
```

### 第 6 步:父子分块(Étapes 6: Parent-Child Chunking)

```python
def create_parent_child_chunks(text, parent_size=200, child_size=50):
    words = text.split()
    parents = []
    children = []
    child_to_parent = {}

    parent_idx = 0
    start = 0
    while start < len(words):
        parent_end = min(start + parent_size, len(words))
        parent_text = " ".join(words[start:parent_end])
        parents.append(parent_text)

        child_start = start
        while child_start < parent_end:
            child_end = min(child_start + child_size, parent_end)
            child_text = " ".join(words[child_start:child_end])
            child_idx = len(children)
            children.append(child_text)
            child_to_parent[child_idx] = parent_idx
            child_start += child_size

        parent_idx += 1
        start += parent_size

    return parents, children, child_to_parent
```

### 第7 步:忠实度评估(Étapes 7: Évaluation de la fidélité)

```python
def evaluate_faithfulness(answer, retrieved_chunks):
    answer_sentences = [s.strip() for s in answer.split(".") if len(s.strip()) > 10]
    if not answer_sentences:
        return 1.0, []

    grounded = 0
    ungrounded = []
    context = " ".join(retrieved_chunks).lower()

    for sentence in answer_sentences:
        words = set(sentence.lower().split())
        stop_words = {"the", "a", "an", "is", "are", "was", "were", "and", "or",
                      "to", "of", "in", "for", "on", "at", "by", "it", "this", "that"}
        content_words = words - stop_words
        if not content_words:
            grounded += 1
            continue

        matched = sum(1 for w in content_words if w in context)
        ratio = matched / len(content_words) if content_words else 0

        if ratio >= 0.5:
            grounded += 1
        else:
            ungrounded.append(sentence)

    score = grounded / len(answer_sentences) if answer_sentences else 1.0
    return score, ungrounded


def evaluate_retrieval_recall(queries_with_relevant, retrieval_fn, k=5):
    total_recall = 0.0
    results = []

    for query, relevant_indices in queries_with_relevant:
        retrieved = retrieval_fn(query, k)
        retrieved_indices = set(idx for idx, _ in retrieved)
        relevant_set = set(relevant_indices)
        hits = len(retrieved_indices & relevant_set)
        recall = hits / len(relevant_set) if relevant_set else 1.0
        total_recall += recall
        results.append({
            "query": query,
            "recall": recall,
            "hits": hits,
            "total_relevant": len(relevant_set)
        })

    avg_recall = total_recall / len(queries_with_relevant) if queries_with_relevant else 0
    return avg_recall, results
```

## 实际应用(Utilisez-le)

Utiliser le référencement réel:

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

def rerank_with_cross_encoder(query, candidates, chunks, top_k=5):
    pairs = [(query, chunks[doc_id]) for doc_id, _ in candidates]
    scores = reranker.predict(pairs)
    scored = list(zip([doc_id for doc_id, _ in candidates], scores))
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:top_k]
```

Utilisation de l'équipement de répartition:

```python
import cohere

co = cohere.Client()

def rerank_with_cohere(query, candidates, chunks, top_k=5):
    docs = [chunks[doc_id] for doc_id, _ in candidates]
    response = co.rerank(
        model="rerank-english-v3.0",
        query=query,
        documents=docs,
        top_n=top_k
    )
    return [(candidates[r.index][0], r.relevance_score) for r in response.results]
```

Uzal真实 LLM 实现 HyDE:

```python
import anthropic

client = anthropic.Anthropic()

def hyde_with_llm(query):
    response = client.messages.create(
        model="claude-sonnet-5",
        max_tokens=256,
        messages=[{
            "role": "user",
            "content": f"Write a short paragraph that would be a good answer to this question. Do not say you don't know. Just write what the answer would look like.\n\nQuestion: {query}"
        }]
    )
    return response.content[0].text
```

Utilisation de l'utilisation de la technologie

```python
import weaviate

client = weaviate.connect_to_local()

collection = client.collections.get("Documents")
response = collection.query.hybrid(
    query="enterprise refund policy",
    alpha=0.5,
    limit=10
)
```

alpha 参数控制平衡:0.0 = 纯关键词(BM25),1.0 = 纯向量,0.5 = 等权重──多数生产系统使用 0.3 至 0.7 的 alpha──

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-advanced-rag-debugger.md`: Diagnosis et réparation RAG 质量问题提示词
- `outputs/skill-advanced-rag.md`: compétences de RAG à l'aide de la recherche mixte et de la réorganisation de la construction de la production de classe

## 练习(Les exercices)

1. Dans les documents d'exemple, comparez BM25 ≈ recherche à volume et recherche à mélange ⋅ sur 5 requêtes de test, enregistrez quelles méthodes mettre les blocs les plus pertinents en premier position ⋅ recherche à mélange doit être au moins 3 sur 5 gagnants ⋅

2. 实现元数据过器──为每份文档添加category字段(sécurité、 facturation、api、产品)──向量搜索前只保留相关类别的块──用使用什么加密?测试,验证只搜索安全类别的块──

3. Utiliser la fonction de génération simple du cours 06 pour construire une HyDE complète 流水线。 pour toutes les 5 requêtes de test, comparer la recherche de recherche directe et la recherche de recherche de HyDE 检查质量(top-3 相关性)。HyDE 应改善模糊查询结果。

4. Dans l'exemple de documentation, pour réaliser le partage de blocs, utilisez child_size=30、parent_size=100、utiliser le partage de blocs de recherche, mais dans le langage de suggestion retournez le partage de blocs。

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、((d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图,找出重排序帮助最大的地方──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| BM25 | “关键词搜索” | 按词频、逆文档频率和文档长度归一化为文档评分的概率排名算法 |
| 混合搜索（Hybrid search） | “兼取两者之长” | 并行运行语义（向量）搜索与关键词（BM25）搜索，再用排名融合合并结果 |
| 倒数排名融合（Reciprocal Rank Fusion） | “合并排名列表” | 对每份文档在所有列表中的 1/(k + rank) 求和，组合多个排名列表 |
| 重排序（Reranking） | “第二轮评分” | 用更昂贵的交叉编码器模型，为初次检索候选集重新评分 |
| 交叉编码器（Cross-encoder） | “查询—文档联合模型” | 将查询与文档作为一个输入、生成相关性分数的模型；比双编码器准，但用于全语料搜索太慢 |
| 双编码器（Bi-encoder） | “独立嵌入模型” | 独立嵌入查询和文档的模型；嵌入预计算使其速度快，但不如交叉编码器准确 |
| HyDE | “用假答案搜索” | 生成查询的假设答案，嵌入后搜索与其相似的真实文档 |
| 父子分块（Parent-child chunking） | “小块搜索，大块上下文” | 索引小块以精确检索，却返回较大父块以提供充分上下文 |
| 元数据过滤（Metadata filtering） | “先缩范围再搜索” | 向量搜索前按属性（日期、来源、类别）过滤文档，缩小搜索空间 |
| 忠实度（Faithfulness） | “是否有依据” | 生成答案是否得到检索文档支持，而非由模型训练数据引发幻觉 |

## 延伸阅读(Profondir la lecture)

- Robertson et Zaragoza,概率相关性框架:BM25 及其扩展(Le cadre de pertinence probabiliste:BM25 et au-delà,2009):BM25 权威参考,解释公式背后的概率基础
- Cormack et autres, 倒数排名融合优于Condorcet 和独立排名学习方法(La fusion réciproque de rang dépasse les méthodes d'apprentissage du condorcet et du rang individuel (2009): un article initial de la RRF, montrant son avantage sur une méthode de fusion plus complexe
- Gao 等,无需相关性标签的精确零样本密检索(Précises récupération de zéro prise dense sans étiquettes de pertinence,2022):HyDE 论文,展示假设文档嵌入无需训练数据即可改善检索
- Nogueira et Cho, utiliser BERT pour effectuer un segment de réétablissement(Passage Re-ranking avec BERT,2019): indiquer que le BM25 之上添加交叉编码器重排,可显著提高检索质量
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714)Le programme de formation et de formation de l'enseignement supérieur est un programme de formation supérieur à l'enseignement supérieur.
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130):GraphRAG 论文, utilisant le lien physique extraire + Leiden 社区检测实现查询聚焦摘要,区分全局与局部检索──
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511)Le RAG est le premier modèle de recherche de l'intelligence.
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/)Comment la recherche de langage naturel peut être transformée en une recherche de base de données structurée ?
