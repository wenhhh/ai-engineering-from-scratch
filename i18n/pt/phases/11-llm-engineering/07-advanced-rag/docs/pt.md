# 高级 RAG:分块、重排序与混合搜索(Advanced RAG: Chunking, Reranking, Hybrid Search)

> Base RAG 检索最相似的顶-k块──简单问题适用,但遇到多跳推理、模糊查询和大型语料就难以胜任──高级RAG(Advanced RAG) 让只能处理10份文件演示,变成处理1000万份文件系统──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11，第 06 课（RAG）
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG)结结合 Vectara/Anthropic 基准, abrangem todas as seis espécies de algoritmos:递归、语义、按句、父文档、晚分块、上下文检索。本课在此基础介绍混合搜索、重排序、查询变换。

## Objectivos de aprendizagem)

- 实现保留文档结构与上下文的高级分块策略 (→ "Reserver" ), em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, em tradução livre, tradução livre, tradução livre, tradução livre, tradução livre, tradução livre, tradução livre)
- 构建结合 BM25 关键词匹配、语义向量搜索和交叉编码器 重排器的混合搜索流水线
- 应用查询变换(Query transformation)技术(HyDE、多查询、退一步), melhorar模糊或复杂问题检索
- 诊断并修复常见 RAG 失败:检索块错误、上下文没有答案、多跳推理中断

## 问题(O problema)

Você construiu uma base RAG 流水线, capaz de lidar com problemas diretos sobre pequenos materiais de linguagem em 06 课时.

**模糊查询（Ambiguous query）**O que é o resultado da pesquisa?  Quarta-feira, 31 de janeiro de 2015  Quarta-feira, 31 de janeiro de 2015  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2018  Quarta-feira, 31 de janeiro de 2017  Quarta-feira, 31 de janeiro de janeiro de 2021  Quarta-feira, 31 de janeiro de janeiro de 2021  Quarta-feira, 31 de janeiro de janeiro de 2018  Quarta-feira, 31 de janeiro de 2017 $47.2M”，但用的是“收益（earnings）”而非“营收（revenue）”。嵌入模型认为“营收策略”比“Q3 收益为 $47,2M                                                                                                                                                                                                                                                              

**多跳问题（Multi-hop question）**O que é necessário para encontrar o valor máximo de satisfação de cada equipe? Não há um único bloco contendo respostas, a informação está dispersa no relatório da equipe.

**大型语料问题（Large corpus problem）**Há 200 milhões de blocos, resposta correta em #1,847,293 blocos. Top-5 - pesquisa de volta #14、 #89,201、 #1,200,000、 #44 e #901,333─ eles estão próximos no espaço embuxado, mas não têm resposta.

Base RAG  fracassou por: volume similarity does not equal to correlativity. Blocos podem ser comparados com perguntas, mas não podem ser respondidos.

## 概念(O conceito)

### 混合搜索:语义与关键词(Buscar híbrido: Semântica + Palavra-chave)

语义搜索(向量相似度) é bom em entender o significado.  如何取消订阅? 能匹配终止套餐的步骤, mesmo que ambos não tenham palavras comuns.

关键词搜索(BM25)相反,擅长精确匹配──E-4021能完美匹配,但文档若写终止套餐,取消订阅就返回零结果──

混合搜索 (Híbrido) simultaneamente运行两者,再合并结果──

**BM25**(Best Match 25, Best Matching 25) é um algoritmo de busca de palavras-chave padrão, desde os anos 90 da década de 20 tem sido a base do motor de busca.

```
BM25(q, d) = sum over terms t in q:
    IDF(t) * (tf(t,d) * (k1 + 1)) / (tf(t,d) + k1 * (1 - b + b * |d| / avgdl))
```

Entre eles, tf(t,d) é um termo t, em que o seu tempo de trabalho é de aproximadamente 0,7 segundos.

简单说,文档包含查询词 (尤其是罕见词) 当,BM25 得分更高,但重复词的收益递减──含 50次营收的文档,相关性不仅含一次文档的50倍──

### 倒数排名融合(Fusão de Câncreas Reciprocas, RRF)

Agora há duas listas de classificação, uma de pesquisa de massa, outra de BM25― como se compõe?

```
RRF_score(d) = sum over rankings R:
    1 / (k + rank_R(d))
```

Entre eles, k é o número habitual (normalmente 60), impedindo que os resultados da classificação em primeiro lugar ocupem grandes vantagens.

Para obter resultados em todos os tipos de pesquisas, você deve ter um número de resultados em todos os tipos de pesquisas.

Para obter resultados em todos os tipos de pesquisas, você deve ter um número de resultados em todos os tipos de pesquisas.

RRF natural balance dos sinais. Em duas listas, o ranking é baseado no maior número de dados de um dos sistemas.

### 重排序(Ranking)

检索(无论向量、关键词还是混合)快但不精确──它使用双编码器(Bi-encoder):分别嵌入查询和每份文档,再比较──嵌入只计算一次并缓存,可扩展到数百万文档──

Grav排序使用交叉编码器(Cross-encoder): consulta e candidato documentos juntos enviados para o modelo, saída de correlação分数―― modelo simultaneamente ver dois fragmentos de texto, capturação de pequena interação―― mesmo que o duplo编码器 omita o contacto,交叉编码器 também pode entenderQ3 收益是多少?与含Q3为47.2M块高度相关

代价是:交叉编码器联合处理查询文档对,比双编码器慢100-1000倍──你无法为百万文档预计算交叉编码器分数──解决办法是先检索更大候选集(混合搜索的 top-50),再使用交叉编码器重排得到最终 top-5──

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
- Rango de coesão 3.5: APIs de gestão,多语言,混合语料
- Rango de viagem-2.5: API de gestão, programa de gestão
- Jina-Reranker-v2 Multilingue:开放权重,100+ 种语言
- bge-renanker-v2-m3: Open power, maior forte base
- cross-encoder/ms-marco-MiniLM-L-6-v2: OpenWay, operacional na CPU para construir o modelo original
- ColBERTv2 / Jina-ColBERT-v2:晚交互(Late-interacção)多向量重排序器,评分时为 $O(\text{tokens})$Não é$O(\text{docs})$

### 查询变换(Query Transformação)

Às vezes, o problema não é a pesquisa, mas a pesquisa em si mesma. O que é que vem a acontecer?

**查询改写（Query rewriting）**O processo de pesquisa pode ser concluído:

```
用户：“新政策变化那件事是什么来着？”
改写：“近期政策变化与更新”
```

**假设文档嵌入（Hypothetical Document Embeddings，HyDE）**Não é necessário pesquisar a pesquisa original, mas gerar hipóteses, embutidos, re-pesquisar como o arquivo real.

```
查询：“企业版的退款政策是什么？”
假设答案：“企业客户可在购买后 60 天内获得全额退款。
退款根据剩余订阅期按比例计算，
并在 5-7 个工作日内处理。”
```

Emplacamento de hipóteses respostas, pesquisa com documentos reais semelhantes à mesma. Intuition é: comparado com o problema original, hipóteses respostas estão mais próximas da verdade em um espaço emplacado.

HyDE  调用,延迟 增加 500-2000ms── original inquérito 检索质量差时, vale a pena adotar──

### Pai-coco-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-co-

O que é que você tem de fazer?

Por isso, o programa de ensino superior é um dos principais programas de ensino superior da região.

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

### 元数据过(Filtração de metadados)

Para quantidade de pesquisa, em termos de data, de origem, de categoria, de autor, de linguagem, etc.

 个月安全政策改变了什么? 应只搜索安全类别中最近30天的文档──没有元数据过,就会搜索全部语料,可能搜索到恰好语义相似的两年前的安全文档──

O sistema RAG é usado para cada bloco de dados adicionados: fonte documentário, criação de datas, categorias, autores, versões, e também para o desenvolvimento de dados de grande escala.

### 评估(Evaluation)

Depois de construir o RAG, como é que sabemos que é eficaz?

**检索相关性（Retrieval relevance，Recall@k）**A resposta ao questionamento é #47 blocos, #47 se ele apareceu no top-5?

**忠实度（Faithfulness）**O modelo diz que, embora existam correções, ainda surgem ilusões.

**答案正确性（Answer correctness）**A resposta gerada é a resposta esperada? É um indicador de ponta a ponta, combinado com a qualidade da procura e a qualidade da produção.

简单的忠实检查: cada teste gerando resposta, a questão se o material aparece no bloco de pesquisa.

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

## 动手实现(Construir)

### 第 1 步:BM25 实现(Passo 1: Implementação do BM25)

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

### 第 2 步:倒数排名融合(Passo 2: Fusão de Câncreas Reciprocas)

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

### 第 3 步:混合搜索流水线(Passo 3: Pipeline de busca híbrida)

```python
def hybrid_search(query, chunks, vector_embeddings, vocab, idf, bm25_index, top_k=5, fusion_k=60):
    query_emb = tfidf_embed(query, vocab, idf)
    vector_results = search(query_emb, vector_embeddings, top_k=top_k * 3)
    bm25_results = bm25_index.search(query, top_k=top_k * 3)
    fused = reciprocal_rank_fusion([vector_results, bm25_results], k=fusion_k)
    return fused[:top_k]
```

### 第 4 步:简单重排序器(Passo 4: Reranker simples)

O sistema de classificação de dados é um sistema de classificação de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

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

### 第 5 步:假设文档嵌入(Passo 5: HyDE / Hipótese de Documentos Embeddings)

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

### 第 6 步:父子分块(Passo 6: Parente-Criança Chunking)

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

### 第 7 步:忠实度评估 (Evaluar a fidelidade)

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

## 实际应用(Use It)

Usar um verdadeiro crossword editor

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

Use Cohere's托管重排序器:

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

Use real LLM 实现 HyDE:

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

Usar Weaviate 实现生产混合搜索:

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

Alfa 参数控制平衡:0.0 = 纯关键词(BM25),1.0 = 纯向量,0.5 = 等权重──多数生产系统使用 0.3 至 0.7 的 alpha──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-advanced-rag-debugger.md`: diagnóstico e modificação RAG 质量问题提示词
- `outputs/skill-advanced-rag.md`: Habilidades de RAG de produção de construção de classificação e reorganização misturada

## 练习(Exercícios)

1. Em documentos de exemplo, compare BM25 ∼ pesquisa em massa e pesquisa misturada ∼ para 5 pesquisas de teste registar que método colocar o bloco mais relevante em # 1 ∼ Pesquisa misturada deve ser vencido em pelo menos 3 de 5 ∼

2. 实现元数据过器──为每份文档添加category字段(segurança、 facturação、api、product)──向量搜索前只保留相关类别的块──用使用什么加密?测试,验证只搜索安全类别的块──

3. Use a função de gerar simples do curso 06 para construir um HyDE completo 流水线。 para todas as 5 perguntas de teste, comparar pesquisa direta e pesquisa de HyDE 搜索的检索质量(top-3 相关性)。HyDE 应改善模糊查询结果──

4. Em documentos de exemplo, implementar o parentesco, usando child_size=30、parent_size=100、 usando o parentesco, mas em palavras de sugestão retornar o parentesco, irá gerar a resposta com o parentesco de 50 △.

5. 创建评估数据集:10 个已知答案块问题──分别测量 (a) 仅向量搜索、((b) 仅 BM25、((c) 混合搜索、((d) 混合 + 重排序的 Recall@3、Recall@5、Recall@10──绘图,找出重排序帮助最大的地方──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Robertson e Zaragoza,概率相关性框架:BM25 及其扩展(The Probabilistic Relevance Framework:BM25 and Beyond,2009):BM25 权威参考,解释公式背后的概率基础
- Cormack 等,倒数排名融合优于Condorcet 和独立排名学习方法(Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods,2009): inicial RRF 论文, demonstrando seu优于更复杂的融合方法
- Gao 等,无需相关性标签的精确零样本密检索(Precisão Zero-Shot Dense Retrieval sem etiquetas de relevância,2022):HyDE 论文,展示假设文档嵌入无需训练数据即可改善检索
- Nogueira e Cho, usando BERT  para realizar um re-requisito (Passage Re-ranking com BERT,2019): demonstrou que em BM25 之上添加交叉编码器重排序,可显著提高检索质量
- [Khattab 等，《DSPy：将声明式语言模型调用编译为自我改进的流水线》（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines，2023）](https://arxiv.org/abs/2310.03714)O programa de formação e de seleção de recursos humanos é um dos principais programas de formação de pesquisa e desenvolvimento de pesquisa em matéria de desenvolvimento de pesquisa e desenvolvimento de pesquisa.
- [Edge 等，《从局部到全局：面向查询聚焦摘要的图 RAG 方法》（From Local to Global: A Graph RAG Approach to Query-Focused Summarization，Microsoft Research 2024）](https://arxiv.org/abs/2404.16130)Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico: Grafico:
- [Asai 等，《Self-RAG：通过自我反思学习检索、生成和批评》（Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection，ICLR 2024）](https://arxiv.org/abs/2310.11511)O RAG, que é o primeiro e mais rápido processo de análise, é o primeiro e mais rápido processo de avaliação.
- [LangChain 查询构建博文（Query Construction blog）](https://blog.langchain.dev/query-construction/)Como fazer uma pesquisa de linguagem natural para uma base de dados estruturada?
