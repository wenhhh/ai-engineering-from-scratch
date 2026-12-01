# RAG 分块策略(Strategie de déchiquetage pour les RAG)

> Les éléments de la configuration des blocs ont également été modifiés en fonction de la qualité des recherches et de la taille des blocs de sélection de modèles.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 14（信息检索 Information Retrieval）、阶段 5 · 22（嵌入模型 Embedding Models）
**Time:** 约 60 分钟

## 问题(Le problème)

Vous avez mis un contrat de 50 pages dans le système RAG, l'utilisateur demande:  Termin止条款是什么?检查器返回封面──为什么?

La méthode de réparation n'est pas de l'achat de meilleurs modèles de mise en place, mais plutôt de la répartition de blocs:

Le bas de page du 2 février 2026 a donné des résultats imprévus:

- Vectara 2026 année de recherche: retour à 512 词元分块胜过语义分块, taux de précision de 69% contre 54%。
- Question naturelle 上的 SPLADE + Mistral-8B:重叠没有可测量的收益──
- Réponse: Le nombre de réactions est en baisse.

Les réponses évidentes à ces questions, par exemple, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, le langage, etc.

## 概念(Le concept)

![在同一段落上可视化六种分块策略](../assets/chunking.svg)

**固定分块（Fixed Chunking）。**Chaque N 个字符或词元分分一次, est la ligne de base la plus simple.

**递归分块（Recursive Chunking）。**LangChain `RecursiveCharacterTextSplitter`✿ Précédent`\n\n`, à nouveau`\n`- Je suis là.`.`、空格切分,能够顺回退,是2026年默认方案──

**语义分块（Semantic Chunking）。**嵌入每句,计算相邻句的余弦相似度,在相似度低于值处分. 保留主题连贯性,但速度较慢,有时只产生40个词元的小碎片,损害检索.

**句子分块（Sentence Chunking）。**按句子边界切分, per block一句或N 句窗口── la taille atteint environ 5k 词元, jusqu'à ce que le coût de l'utilisation soit bien inférieur au coût du bloc de la phrase  句子  句子  句子  句窗口──

**父文档分块（Parent-Document）。**Les réserves existantes sont utilisées pour la recherche de petits blocs, ainsi que les réserves de petits blocs, qui sont disponibles pour la recherche de petits blocs, et qui peuvent être utilisées pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs, qui peuvent être utilisés pour la recherche de petits blocs.

**后期分块（Late Chunking，2024）。**Pour la première fois, le contenu de l'article est en mode intégration, puis le contenu est en mode intégration.

**上下文化检索（Contextual Retrieval，Anthropic，2024）。**Dans chaque bloc, le résumé de la formation de LLM est ajouté, par exemple, à la section 3.2 du règlement de mise à jour.

### 优于任何默认值的规则(La règle qui vainc toutes les défauts)

让分块大小匹配 type de requête:

| 查询类型 | 分块大小 |
|------------|-----------|
| 事实型，例如“CEO 叫什么？” | 256–512 词元 |
| 分析型 / 多跳 | 512–1024 词元 |
| 整节理解 | 1024–2048 词元 |

C'est le résultat de NVIDIA 2026 √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

```figure
n5-chunk-cuts
```

## 动手实现(Cachez-le)

### 步骤 1: Chunking fixe et récursif)

```python
def chunk_fixed(text, size=512, overlap=0):
    step = size - overlap
    return [text[i:i + size] for i in range(0, len(text), step)]


def chunk_recursive(text, size=512, seps=("\n\n", "\n", ". ", " ")):
    if len(text) <= size:
        return [text]
    for sep in seps:
        if sep not in text:
            continue
        parts = text.split(sep)
        chunks = []
        buf = ""
        for p in parts:
            if len(p) > size:
                if buf:
                    chunks.append(buf)
                    buf = ""
                chunks.extend(chunk_recursive(p, size=size, seps=seps[1:] or (" ",)))
                continue
            candidate = buf + sep + p if buf else p
            if len(candidate) <= size:
                buf = candidate
            else:
                if buf:
                    chunks.append(buf)
                buf = p
        if buf:
            chunks.append(buf)
        return [c for c in chunks if c.strip()]
    return chunk_fixed(text, size)
```

### 步骤 2: Sémantique déchiquetage

```python
def chunk_semantic(text, encoder, threshold=0.6, min_chars=200, max_chars=2048):
    sentences = split_sentences(text)
    if not sentences:
        return []
    embs = encoder.encode(sentences, normalize_embeddings=True)
    chunks = [[sentences[0]]]
    for i in range(1, len(sentences)):
        sim = float(embs[i] @ embs[i - 1])
        current_len = sum(len(s) for s in chunks[-1])
        if sim < threshold and current_len >= min_chars:
            chunks.append([sentences[i]])
        else:
            chunks[-1].append(sentences[i])

    result = []
    for group in chunks:
        text_group = " ".join(group)
        if len(text_group) > max_chars:
            result.extend(chunk_recursive(text_group, size=max_chars))
        else:
            result.append(text_group)
    return result
```

Dans son domaine, il est en train de se mettre à l'épreuve.`threshold`Trop haut produira des morceaux, trop bas obtiendra un énorme bloc.

### 步骤 3: Père文档(Document de la famille)

```python
def chunk_parent_child(text, parent_size=2048, child_size=256):
    parents = chunk_recursive(text, size=parent_size)
    mapping = []
    for p_idx, parent in enumerate(parents):
        children = chunk_recursive(parent, size=child_size)
        for child in children:
            mapping.append({"child": child, "parent_idx": p_idx, "parent": parent})
    return mapping


def retrieve_parent(child_query, mapping, encoder, top_k=3):
    child_embs = encoder.encode([m["child"] for m in mapping], normalize_embeddings=True)
    q_emb = encoder.encode([child_query], normalize_embeddings=True)[0]
    scores = child_embs @ q_emb
    top = np.argsort(-scores)[:top_k]
    seen, parents = set(), []
    for i in top:
        if mapping[i]["parent_idx"] not in seen:
            parents.append(mapping[i]["parent"])
            seen.add(mapping[i]["parent_idx"])
    return parents
```

关键洞见: plusieurs blocs peuvent être déplacés sur le même bloc, tous retournent à la réunion sur le débit de la suite.

### 步骤 4: 上下文化检索(Anthropique 模式)

```python
def contextualize_chunks(document, chunks, llm):
    context_prompts = [
        f"""<document>{document}</document>
Here is the chunk to situate: <chunk>{c}</chunk>
Write 50-100 words placing this chunk in the document's context."""
        for c in chunks
    ]
    contexts = llm.batch(context_prompts)
    return [f"{ctx}\n\n{c}" for ctx, c in zip(contexts, chunks)]
```

Pour les blocs de la culture postérieure, les références sont créées.

### 步骤 5: évaluer

```python
def recall_at_k(queries, corpus_chunks, encoder, k=5):
    chunk_embs = encoder.encode(corpus_chunks, normalize_embeddings=True)
    hits = 0
    for q_text, gold_idxs in queries:
        q_emb = encoder.encode([q_text], normalize_embeddings=True)[0]
        top = np.argsort(-(chunk_embs @ q_emb))[:k]
        if any(i in gold_idxs for i in top):
            hits += 1
    return hits / len(queries)
```

始终做基准测试── pour votre contenu, la meilleure stratégie, peut être différente de tout article de blog.

## Les pièges

- **只在事实型查询上评估分块。**Les enquêtes ont révélé des gagnants totalement différents.
- **语义分块没有最小大小。**Il y a 40 mots qui font des dégâts.`min_tokens`Il y a une autre.
- **盲从重叠（Overlap）。**En 2026 une étude a révélé que la superposition ne procure pas de bénéfice, mais qu'elle permet de doubler le coût de l'indexation.
- **不强制最小或最大大小。**5 词元和 5000 词元的块都破坏检索,应限制范围──
- **跨文档分块（Cross-Doc Chunking）。**绝不让一个块跨越两篇文档――始终逐个文档分块,再合并结果――

## 实际应用(Utilisez-le)

2026:

| 场景 | 策略 |
|-----------|----------|
| 首次构建，语料未知 | 递归，512 词元，无重叠 |
| 事实型问答 | 递归，256–512 词元 |
| 分析型 / 多跳 | 递归，512–1024 词元 + 父文档 |
| 大量交叉引用（合同、论文） | 后期分块或上下文化检索 |
| 对话语料 | 按轮次分块 + 说话者元数据 |
| 短话语（推文、评论） | 一篇文档 = 一个块 |

Depuis le 512 de la réception, en 50 enquêtes évaluées, la mise à jour a été effectuée.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-chunker.md`- Le numéro de la liste:

```markdown
---
name: chunker
description: 根据给定语料库与查询分布选择分块策略、大小和重叠。
version: 1.0.0
phase: 5
lesson: 23
tags: [nlp, rag, chunking]
---

给定语料库（文档类型、平均长度、领域）和查询分布（事实型 / 分析型 / 多跳），输出：

1. 策略（Strategy）。递归、句子、语义、父文档、后期或上下文化，说明理由。
2. 分块大小（Chunk Size）。词元数量，结合查询类型说明理由。
3. 重叠（Overlap）。默认 0，大于 0 时说明依据。
4. 最小与最大大小约束。`min_tokens`、`max_tokens` 防护。
5. 评估计划（Evaluation Plan）。在 50 查询分层评估集（事实型、分析型、多跳）上测量 Recall@5。

拒绝任何不强制最小与最大块大小的策略。没有消融实验显示收益，就拒绝超过 20% 的重叠。对没有最小词元下限的语义分块建议提出警示。
```

## 练习(Les exercices)

1. **简单。**Il est également possible de calculer les données de la valeur de l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 5 à l'article 6 à l'article 6 à l'article 6 à l'article 6 à l'article 6 à l'article 6 à l'article 6 à l'article 7 à l'article 7 à l'article 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 à la page 7 de la page 7 à la page 7 à la page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page du page page page page page page page page page page page page page page page page page page page page page page
2. **中等。**周围 5篇文档构建 30 查询评估集,测量递归、语义和父文档策略的回忆@5──谁胜出?
3. **困难。** réaliser des recherches culturelles, des mesures de la RMR en hausse par rapport à la répartition des données, des coûts de référence (LLM) et des taux de précision

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 块（Chunk） | 文档的一部分 | 被嵌入、索引和检索的子文档单位。 |
| 重叠（Overlap） | 安全余量 | 相邻块共享 N 个词元；在 2026 年基准中通常无用。 |
| 语义分块（Semantic Chunking） | 智能分块 | 在相邻句子嵌入相似度下降处切分。 |
| 父文档（Parent-Document） | 两级检索 | 检索小子块，返回大父块。 |
| 后期分块（Late Chunking） | 嵌入后再分块 | 先对全文做词元级嵌入，再池化成块向量。 |
| 上下文化检索（Contextual Retrieval） | Anthropic 的技巧 | 索引前在每个块前加入 LLM 生成的摘要。 |
| 上下文断崖（Context Cliff） | 2500 词元墙 | 2026 年 1 月观察到，RAG 在约 2.5k 上下文词元附近质量下降。 |

## 延伸阅读(Profondir la lecture)

- [Yepes 等 / LangChain：递归字符切分文档](https://python.langchain.com/docs/how_to/recursive_text_splitter/)Le programme de production est le plus important.
- [Vectara（2024，NAACL 2025）：分块配置分析（Chunking Configurations Analysis）](https://arxiv.org/abs/2410.13070): le choix des blocs et de l'intégration est également important.
- [Jina AI：长上下文嵌入模型中的后期分块（Late Chunking in Long-Context Embedding Models，2024）](https://jina.ai/news/late-chunking-in-long-context-embedding-models/)Le thème de la rédaction de l'article
- [Anthropic：上下文化检索（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)Le taux de chômage est de 35 à 50%.
- [NVIDIA 2026 年分块大小基准：Premai 摘要](https://blog.premai.io/rag-chunking-strategies-the-2026-benchmark-guide/): selon la demande
