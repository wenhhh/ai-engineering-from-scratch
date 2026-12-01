# 嵌入模型:2026年深入解析(嵌入模型  2026年深入潜水)

> Word2Vec 为每一个词提供向量.现代嵌入模型为每段提供跨语言向量,具有稀疏,密和多向量视角,并可调整大小以适应索引.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题问题问题

你的RAG系统有40%的时间检查错误段落.问题很少出现在向量数据库或提示词中,而是在嵌入式模型中.

需要考虑五个维度:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**每段一个向量、每词元一个向量,或稀疏加权词袋──
2. **语言覆盖（Language Coverage）。**在纯英语任务上,单语言英语模型仍然胜出;语料混合多种语言时,多语言模型胜出.
3. **上下文长度（Context Length）。**实际有效容量通常仅为标称最大值的6070%.
4. **维度预算（Dimension Budget）。**全精度的 3,072 个浮点数等于每向量 12 KB. 储存量 100M 个向量时,月费为 1,300 美元.
5. **开放或托管（Open / Hosted）。**开放权重意味着掌握技术和数据,托管则使用控制权换取始终使用最新模型

本课程说明了这些权衡,让你基于证据的选择,而不是跟随上个季度的流行方案.

## 概念:概念

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**每段向量,通常为3843,072维──余弦相似度按语义接近段落排序──代表包括OpenAI`text-embedding-3-large`密模式和旅行-3,是默认选择.

**稀疏嵌入（Sparse Embeddings）。**变换器 为词表中每个词的预测权重,再将大部分置零,得到大小为 词的稀疏向量.

**多向量（Multi-Vector，后期交互 Late Interaction）。**例如,ColBERTv2、Jina-ColBERT,每个词元一个向量──使用MaxSim 评分:为每个查询词元找到最相似的文档词元,再对分数求和和──存储和评分更昂贵,但在长查询和领域专用语料上有更大的优势──

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时,它是默认选择──

**套娃表示学习（Matryoshka Representation Learning）。**训练使向量前 N 个维度能够独立构成有用的嵌入.将 1,536 维截至 256 维,只需支付约 1% 的准确率,就能节省 6 倍的存储.

### 排行榜只反映部分情况

大规模文本嵌入基准(大规模文本嵌入基准) 在2022年发布时包含8类任务中56个任务,MTEB v2 扩大到100多个.

### 三层模式 (三层模式)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

多数生产技术同时使用三者──

```figure
gx-matryoshka
```

## 动手实现(建立它)

### 步骤1:基线,使用Sentence-BERT 生成密嵌入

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

### 步骤2: 子 截断(断)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后重新归归化――Nomic v1.5、OpenAI文本-3 和 Voyage-4 的训练让前几层级的截断无损――未采用了马特里奥斯卡的模型,例如原始句子-BERT,截断后效果会急剧下降――

### 步骤3:BGE-M3 的多功能性(多功能性)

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

三个索引,一次推理调用,分数融合如下:

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

在自己的领域调优权重.

### 步骤4:在自定义任务上进行MTEB评估

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

在*具有代表性*的子集上运行候选模型――不要只相信排名名次,你的领域很重要――

### 步骤5:从零手工实现余弦相似度

参见`code/main.py`△使用仅依赖标准库的平均哈希技巧 (Hashing Trick) 嵌入──它无法与变压器 嵌入竞争,但显示流程:分词 → 向量 → 归结 → 点积──

## 陷(陷)

- **查询与文档使用同一模型。**某些模型,例如 Voyage、Jina-ColBERT,采用非对称编码,查询和文档经过不同路径──始终检查模型卡──
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上`"Represent this sentence for searching relevant passages: "`忘记会导致召回率差距35点.
- **Matryoshka 截断过度。**其他方面,应在自己的评估集上验证.
- **上下文截断（Context Truncation）。**多数模型会静静切断超过最大长度的输入.长文档需要分块,见第23课.
- **忽视延迟长尾（Latency Tail）。**模型可能比335M模型高2点,但每次查询成本高3倍.

## 实际应用 (使用它)

2026 年技术:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

2026 年的模式:从BGE-M3或文本-3大开始,使用MTEB在自己的领域进行评估;如果领域专业模型胜出超过3点,再替换.

## 交付成果(发送它)

保存为`outputs/skill-embedding-picker.md`其他:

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

## 练习(练习)

1. **简单。**用`bge-small-en-v1.5`在10个查询中,测量MRR下降.
2. **中等。**您的领域的500个段落比较BGE-M3的密度,稀疏和高尔伯特模式.
3. **困难。**在您的两个最重要的领域任务中,对三个候选模型运行MTEB――报告MTEB 分数、100次查询批次的99个延迟,以及每100万次查询的美元成本,选择帕累托最优的利优化方案――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读(进一步阅读)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084)编码器论文:
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316)排行榜论文
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216)统一三模式模型――
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147)维度阶梯训练目标.
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488)产业中后期交互――
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard)现在,我在做什么?
