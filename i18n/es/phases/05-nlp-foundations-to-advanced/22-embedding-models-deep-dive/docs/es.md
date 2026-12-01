# 嵌入模型:2026年深入解析(Modelos de incorporación  La inmersión profunda de 2026)

> Word2Vec para cada palabra proporciona velocidad. Modelo de inserción moderna para cada segmento proporciona velocidad translingüística, con un punto de vista de raridad, densidad y variedad, y puede ajustarse en tamaño para adaptarse a la indicación.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(El problema)

Su sistema RAG tiene un 40% de tiempo de búsqueda de errores en los segmentos.

2026 años de seleccionar un modelo de inserción, necesita considerar cinco dimensiones:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**Cada uno de los dos grupos de la población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de los dos grupos de población, cada uno de población, cada uno de los dos grupos de población, cada uno de población, cada uno de los cuales es un grupo de población, cada uno de los cuales es un grupo de población, cada uno de los cuales es un grupo de población, cada uno de los cuales es un grupo de población,
2. **语言覆盖（Language Coverage）。**En la mayoría de los casos, el modelo de inglés de un idioma es diferente.
3. **上下文长度（Context Length）。**512、8,192 o 32,768 个词元, pero el volumen efectivo real suele ser de sólo 60 70% del valor máximo de la marca.
4. **维度预算（Dimension Budget）。**El total de 3,072 puntos de flujo de la precisión es igual a 12 KB por volumen.
5. **开放或托管（Open / Hosted）。**Open Weight significa control de la tecnología y los datos, administrando los controles en cambio de utilizar siempre el modelo más reciente.

Este curso explica estas medidas, para que se basen en la elección de la evidencia, en lugar de seguir el esquema popular de la temporada pasada.

## 概念(El concepto)

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**Cada segmento de un eje, normalmente 384 3,072 维──余弦相似度按语义接近程度对段落排序──代表包括OpenAI `text-embedding-3-large`、BGE-M3 密模式和Voyage-3,是默认选择──

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中每个词元预测权重,再将大部分置零,得到大小为 口的稀疏向量──它像BM25一样捕获词汇匹配,但词权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**Por ejemplo, ColBERTv2、Jina-ColBERT, cada palabra es una gama. Utiliza MaxSim 评分: para cada palabra de consulta encontrar los términos de archivo más similares, re-contrar el porcentaje de la demanda y la evaluación más caro, pero tiene más ventajas en el campo de la consulta y el lenguaje especializado.

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时,它是默认选择──

**套娃表示学习（Matryoshka Representation Learning）。**訓練使向量的前 N 个维度能够独立构建有用嵌入. 将 1,536维截至 256维,只需付出约1%的准确率,就能节省6倍存储.

### MTEB 排行榜 sólo refleja parte de la situación

En el año 2022 se publicaron 56 tareas de 8 clases, MTEB v2 se expandió a 100 多个. A principios de 2026, Gemini Embedding 2 encabezó la búsqueda de datos.

### El patrón de tres niveles)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

La mayoría de las tecnologías de producción se utilizan simultáneamente.

```figure
gx-matryoshka
```

## 动手实现(Construirlo)

### Paso 1: base, usar Sentencia-BERT para crear un emplazamiento secreto

```python
from sentence_transformers import SentenceTransformer
import numpy as np

encoder = SentenceTransformer("BAAI/bge-small-en-v1.5")
corpus = [
    "The first iPhone launched in 2007.",
    "Apple released the iPod in 2001.",
    "Android is an operating system from Google.",
]
emb = encoder.encode(corpus, normalize_embeddings=True)

query = "When was the iPhone released?"
q_emb = encoder.encode([query], normalize_embeddings=True)[0]
scores = emb @ q_emb
print(sorted(enumerate(scores), key=lambda x: -x[1]))
```

`normalize_embeddings=True`让点积等于余弦相似度──始终设置它──

### 步骤 2:Matryoshka 截断(Truncation)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后重新归归一化──Nomic v1.5、OpenAI text-3 和 Voyage-4 訓練讓前幾層級的截断無损──未采用Matryoshka's model,例如原始 Sentence-BERT,截断后效果会急剧下降──

### 步骤 3:BGE-M3 的多功能性(Multi-Funcionalidad)

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel("BAAI/bge-m3", use_fp16=True)

output = model.encode(
    corpus,
    return_dense=True,
    return_sparse=True,
    return_colbert_vecs=True,
)
# output["dense_vecs"]:    (n_docs, 1024)
# output["lexical_weights"]: list of dict {token_id: weight}
# output["colbert_vecs"]:  list of (n_tokens, 1024) arrays
```

Tres indicios, una vez la razón de la regla.

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

En su propio campo, el poder de la fuerza.

### Paso 4: Evaluación de MTEB en tareas de autodefinición

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

En el subconjunto de la lista de candidatos, no sólo en el ranking, tu área es importante.

### Paso 5: Realizar la similitud de los cuerpos desde el cero

参见 `code/main.py`△ utiliza sólo depende de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de datos de la base de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

## 陷(Trampas)

- **查询与文档使用同一模型。**Algunos modelos, por ejemplo Voyage、Jina-ColBERT, adoptan código de codificación asimetrica, consulta y archivos a través de diferentes caminos.
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "` olvidar se llevará a una diferencia de la tasa de llamadas 35 puntos
- **Matryoshka 截断过度。**1.536 → 256 normalmente segur, 1.536 → 64 si no.
- **上下文截断（Context Truncation）。**La mayoría de los modelos se interrumpen en silencio por encima de la entrada de mayor longitud.
- **忽视延迟长尾（Latency Tail）。**MTEB el porcentaje oculta p99 延迟──600M 模型可能比335M 模型高2点, pero el costo de cada consulta es 3 veces mayor──

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

Modelo de 2026: desde BGE-M3 o texto-3-large  Inicio, utilizando MTEB en su propio campo de evaluación; si el modelo especializado en el campo de la evaluación supera los 3 puntos, reubicarse 

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-embedding-picker.md`¿Qué es esto ?

```markdown
---
name: embedding-picker
description: 根据给定语料库和部署环境选择嵌入模型、维度与检索模式。
version: 1.0.0
phase: 5
lesson: 22
tags: [nlp, embeddings, retrieval]
---

给定语料库（规模、语言、领域、平均长度）、部署目标（云 / 边缘 / 本地机房）、延迟预算和存储预算，输出：

1. 模型（Model）。具体检查点或 API，用一句话说明理由。
2. 维度（Dimension）。完整维度、Matryoshka 截断或 int8 量化，结合存储预算说明理由。
3. 模式（Mode）。稠密、稀疏、多向量或混合，说明理由。
4. 若模型卡要求，给出查询前缀或模板。
5. 评估计划（Evaluation Plan）。与领域相关的 MTEB 任务，加上使用 nDCG@10 的领域留出评估。

未经领域验证，拒绝推荐将 Matryoshka 截断到少于 64 维。语料不足 10k 个段落时拒绝 ColBERTv2，因为额外开销不合理。对将超过 8k 词元的长文档语料送入 512 词元窗口模型的方案提出警示。
```

## 练习(Ejercicios)

1. **简单。**¿ Qué ?`bge-small-en-v1.5`Para 100 frases en su totalidad, vuelva a utilizar Matryoshka 128 维── en 10 consultas, la cantidad de MRR se reduce.
2. **中等。**En su campo, 500 fragmentos comparan el modo de BGE-M3 con el modo de recall@10 más alto. ¿Es la combinación de RF mejor que el mejor modo de recalcar?
3. **困难。**En sus dos tareas más importantes, para tres modelos candidatos, ejecutar MTEB.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读(Lea más)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084): 双编码器论文──
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316)El artículo de la lista de los países miembros de la UE
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216)Unidad de modelos.
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147)El objetivo de la formación es:
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488): producción en el último período de interacción
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard):实时排名──: en el tiempo
