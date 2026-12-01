# RAG 分块策略(Estrategias de descomposición para RAG)

> La configuración de los bloques en el impacto de la calidad de la búsqueda con la selección de modelos de inserción es similar a la de Vectara, NAACL 2025)

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 14（信息检索 Information Retrieval）、阶段 5 · 22（嵌入模型 Embedding Models）
**Time:** 约 60 分钟

## 问题(El problema)

Cuando se coloca un contrato de 50 páginas en el sistema RAG, el usuario pregunta: ¿qué es la disposición de terminación? ¿El buscador vuelve a la portada? ¿Por qué?

修复方法 no es comprar un mejor modelo de emplazamiento, sino dividir los bloques: ¿Cuánto? ¿Está sobrepuesto? ¿En qué partes? ¿No hay alrededor?

El marco de la 2 de febrero de 2026 dio resultados inesperados:

- Vectara 2026年研究:递归 512 词元分块胜过语义分块,准确率为69%对54%.
- Preguntas naturales 上的 SPLADE + Mistral-8B:重叠没有可测量的收益──
- 上下文断崖(Context Cliff): arriba abajo alcanzó alrededor de 2.500 个词元时,响应质量急剧下降──

Las respuestas evidentes, por ejemplo, en el lenguaje, se pueden ver en un 20% de un bloco de palabras, sobre un 20% de un peso, y en el 1000 palabras, a menudo no se oponen.

## 概念(El concepto)

![在同一段落上可视化六种分块策略](../assets/chunking.svg)

**固定分块（Fixed Chunking）。**Cada N caracteres o palabras separados una vez, es la línea de base más simple.

**递归分块（Recursive Chunking）。**La cadena de lang`RecursiveCharacterTextSplitter`✿ primero intentar por `\n\n`, re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re`\n`¿Qué es esto?`.`、空格切分,能够顺回退, es el programa de 2026 años.

**语义分块（Semantic Chunking）。**嵌入每句子,计算相邻句子的余弦相似度,在相似度低于值处分──保留主题连贯性,但速度较慢,有时只产生40个词元的小碎片,损害检索──

**句子分块（Sentence Chunking）。**按句子边界切分, por bloque一句或N 句窗口── hasta que el tamaño alcanzara aproximadamente 5k 词元, se podía utilizar mucho menos que el costo de los bloques de palabras para obtener un efecto considerable──

**父文档分块（Parent-Document）。**El almacenamiento existente para la recopilación de pequeños bloques, también se proporciona en el siguiente gran bloque.

**后期分块（Late Chunking，2024）。**Antes para todo el artículo de archivos generar palabras en un módulo de inserción, volver a introducir palabras en un módulo de inserción.

**上下文化检索（Contextual Retrieval，Anthropic，2024）。**En cada bloque anterior a la incorporación del resumen de posición de LLM, por ejemplo, este bloque es el párrafo 3.2 de la sección de terminación de la cláusula.

### 优于任何默认值的规则(La regla que vence a cada defecto)

让分块大小匹配 enquiry tipo:

| 查询类型 | 分块大小 |
|------------|-----------|
| 事实型，例如“CEO 叫什么？” | 256–512 词元 |
| 分析型 / 多跳 | 512–1024 词元 |
| 整节理解 | 1024–2048 词元 |

Este es el resultado de NVIDIA 2026 años de base. Los bloques deben ser lo suficientemente grandes, capacitar la respuesta y la ubicación en el siguiente; también lo suficientemente pequeño, hacer que los resultados de la búsqueda se centren en la respuesta, en lugar de en el ruido de la siguiente.

```figure
n5-chunk-cuts
```

## 动手实现(Construirlo)

### 步骤 1: fijo y递归分块 (Cunqueo fijo y recurrente)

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

### 步骤 2:语义分块(Chuncamiento semántico)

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

En su propio campo .`threshold`Todavía alto producirá trozos, demasiado bajo obtendrá un gran pedazo

### 步骤 3: padre文档(documento de los padres)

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

关键洞见: padres de los bloques de volver a recargar.

### 步骤 4: 上下文化检索 (Antropic 模式)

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

Para la creación de índices en los bloques de la cultura posterior, la investigación se beneficia de información adicional de la cultura.

### 步骤 5: evaluar (Evaluación)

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

Siempre hacer pruebas de base. La mejor estrategia para tu material, puede ser diferente a cualquier artículo de blog.

## 陷(Trampas)

- **只在事实型查询上评估分块。**La encuesta de varios saltos revela ganadores completamente diferentes.
- **语义分块没有最小大小。**Se producen 40 fragmentos de daño.`min_tokens`¿Qué es eso?
- **盲从重叠（Overlap）。**En el año 2026 el estudio encontró que la superposición de las cuentas no tiene ningún beneficio, pero que el costo de la indicación se duplica.
- **不强制最小或最大大小。**5 词元和 5000 词元的块都破坏检索,应限制范围──
- **跨文档分块（Cross-Doc Chunking）。**绝不让一个块跨越两篇文档――始终逐个文档分块,再合并结果――

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 策略 |
|-----------|----------|
| 首次构建，语料未知 | 递归，512 词元，无重叠 |
| 事实型问答 | 递归，256–512 词元 |
| 分析型 / 多跳 | 递归，512–1024 词元 + 父文档 |
| 大量交叉引用（合同、论文） | 后期分块或上下文化检索 |
| 对话语料 | 按轮次分块 + 说话者元数据 |
| 短话语（推文、评论） | 一篇文档 = 一个块 |

Desde el regreso 512 开始, en 50 查询评估集上测量 recall@5,再据此调优──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-chunker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**Con fijo, 0, recursivo y recursivo, 512, 100) para un bloco de 20 páginas, comparar el número de bloques y la calidad de la frontera.
2. **中等。**周围 5篇文档构建 30 查询评估集,测量递归、语义和父文档策略的回忆@5──谁胜出? ¿Están los resultados de acuerdo con las palabras del blog?
3. **困难。** la aplicación de la política de gestión de la población en el sector de la información, la mejora de la calidad de vida y la mejora de la calidad de vida y la calidad de vida de los trabajadores.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 块（Chunk） | 文档的一部分 | 被嵌入、索引和检索的子文档单位。 |
| 重叠（Overlap） | 安全余量 | 相邻块共享 N 个词元；在 2026 年基准中通常无用。 |
| 语义分块（Semantic Chunking） | 智能分块 | 在相邻句子嵌入相似度下降处切分。 |
| 父文档（Parent-Document） | 两级检索 | 检索小子块，返回大父块。 |
| 后期分块（Late Chunking） | 嵌入后再分块 | 先对全文做词元级嵌入，再池化成块向量。 |
| 上下文化检索（Contextual Retrieval） | Anthropic 的技巧 | 索引前在每个块前加入 LLM 生成的摘要。 |
| 上下文断崖（Context Cliff） | 2500 词元墙 | 2026 年 1 月观察到，RAG 在约 2.5k 上下文词元附近质量下降。 |

## 延伸阅读(Lea más)

- [Yepes 等 / LangChain：递归字符切分文档](https://python.langchain.com/docs/how_to/recursive_text_splitter/)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la investigación y desarrollo de la tecnología.
- [Vectara（2024，NAACL 2025）：分块配置分析（Chunking Configurations Analysis）](https://arxiv.org/abs/2410.13070): La selección de bloques y los emplazamientos es igual de importante.
- [Jina AI：长上下文嵌入模型中的后期分块（Late Chunking in Long-Context Embedding Models，2024）](https://jina.ai/news/late-chunking-in-long-context-embedding-models/)El tema es:
- [Anthropic：上下文化检索（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval)El aumento de la tasa de ingresos de los estudiantes en el sector de la educación superior
- [NVIDIA 2026 年分块大小基准：Premai 摘要](https://blog.premai.io/rag-chunking-strategies-the-2026-benchmark-guide/): según la consulta tipo de bloque de selección
