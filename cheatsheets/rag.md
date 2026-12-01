---
id: rag
title: 检索增强生成（RAG）
code: RA
subtitle: 切分、索引、检索、融合、重排、带引用生成并逐阶段评估。源自课程 Python 实现。
hue: 100
sources: phases/11-llm-engineering/06-rag, phases/11-llm-engineering/07-advanced-rag, phases/05-nlp-foundations-to-advanced/13-question-answering, phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag, phases/19-capstone-projects/64-chunking-strategies-advanced, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense, phases/19-capstone-projects/66-reranker-cross-encoder, phases/19-capstone-projects/67-query-rewriting-hyde, phases/19-capstone-projects/68-rag-eval-precision-recall, phases/19-capstone-projects/69-end-to-end-rag-system
source_hash: daba05d015cad49c
---

## 端到端 RAG 流水线
type: architecture
from: phases/19-capstone-projects/69-end-to-end-rag-system/docs/en.md, phases/19-capstone-projects/69-end-to-end-rag-system/code/main.py

```arch
node | docs | 1,1 | 文档 | 离线索引
node | chunk | 2,1 | Chunker | 递归切分
node | index | 3,1 | HybridIndex | BM25 + 稠密向量
node | gen | 4,1 | Generator | 带引用回答或拒答
node | query | 1,2 | 用户查询 |
node | rewrite | 2,2 | Rewriter | HyDE、多查询、分解
node | retr | 3,2 | Retriever | RRF，top_n 12
node | rerank | 4,2 | Reranker | 交叉编码器，top_k 5
edge | docs | chunk |
edge | chunk | index | 文本块
edge | query | rewrite |
edge | rewrite | retr | 改写结果
edge | index | retr | 检索
edge | retr | rerank | top_n
edge | rerank | gen | top_k
```

## 单次查询：Pipeline.query
type: flow
from: phases/19-capstone-projects/69-end-to-end-rag-system/code/main.py, phases/19-capstone-projects/69-end-to-end-rag-system/docs/en.md

1. **Rewriter**: `pick_strategy` 对 `" and "` 选分解，对 api 或 config 选 HyDE，否则用多查询。
2. **HyDE**: BM25 检索原查询；稠密索引检索假设段落。
3. **子查询**: 每条改写独立检索，再由 `rrf` 融合排序列表。
4. **HybridIndex**: 取 BM25 前 8 与稠密前 8 融合，保留 `top_n` 12。
5. **Reranker**: 交叉编码器分数加 0.3 倍查询词重叠度，保留 `top_k` 5。
6. **Generator**: 最高分低于 `REFUSE_THRESHOLD` 时返回 `"I do not know."`。
7. **Generator**: 否则从最多 2 个块各取首句，每句附 `[doc_id:chunk_index]` 锚点。

## 代码中的任务
type: task-table
from: phases/19-capstone-projects/64-chunking-strategies-advanced/code/main.py, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/code/main.py, phases/19-capstone-projects/67-query-rewriting-hyde/code/main.py, phases/19-capstone-projects/68-rag-eval-precision-recall/code/main.py, phases/19-capstone-projects/69-end-to-end-rag-system/code/main.py

| 任务 | 代码 |
|---|---|
| 固定窗口切分 | `fixed_window(doc_id, text, size=400, overlap=80)` |
| 按标题切分 | `structural_markdown(doc_id, text)` |
| 评估切分器 | `eval_recall(chunker, fixture, ks=(1, 3, 5))` |
| 融合排序列表 | `rrf(rankings, k=60, weights=[1.0, 1.0])` |
| 经改写器检索 | `retrieve_with_rewriter(query, rewriter, retriever)` |
| 重排候选块 | `rerank(model, query, candidates, top_k)` |
| 分级相关性指标 | `ndcg_at_k(retrieved, graded, k)` |
| 运行门禁演示 | `python3 code/main.py` 失败时退出码为 1 |

## 使用 RRF 的混合检索
type: annotated-code
lang: python
from: phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/code/main.py

```python
retriever = HybridRetriever()                # BM25Index + DenseIndex
for d in CORPUS:
    retriever.add(d)                         # 同时建立双模态索引
result = retriever.search(q, k_each=5, k_out=5)
result["bm25"], result["dense"], result["fused"]  # 三个排序列表
bm25 = BM25Index(k1=1.5, b=0.75)             # 标题词权重为 3 倍
idf = math.log((n - df + 0.5) / (df + 0.5) + 1.0)  # 保持 IDF 为正
score[doc.doc_id] += w * (1.0 / (k + rank + 1))    # rank 从 0 开始
```

## 组装并查询流水线
type: annotated-code
lang: python
from: phases/19-capstone-projects/69-end-to-end-rag-system/code/main.py

```python
p = Pipeline()                        # 切分器、索引、改写器、重排器
p.ingest(CORPUS)                      # 递归切分，目标长度 400
p.train_reranker_on(TRAIN_TRIPLES)    # 拟合轻量交叉编码器
result = p.query("<question>")
result.answer                         # 带锚点标记的句子
result.citations                      # doc_id:chunk_index 列表
result.rewriter_strategy              # hyde、multiquery 或 decompose
result.latency_ms                     # 改写、检索、重排、生成耗时
```

## 切分策略
type: command-table
from: phases/19-capstone-projects/64-chunking-strategies-advanced/docs/en.md, phases/19-capstone-projects/64-chunking-strategies-advanced/code/main.py, phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/docs/en.md

| 策略 | 作用 |
|---|---|
| `recursive_split` | 适合无结构散文；最强的单一基线方法 |
| `structural_markdown` | Markdown、RFC 与 API 文档；按标题边界切分 |
| `sentence_chunks` | 单主题长段落；目标长度 500 |
| `semantic_chunks` | 混合主题短段落；语义相似度阈值 0.6 |
| `fixed_window` | 仅作对照组；会在代码符号中间截断 |
| 父文档检索 | 检索细粒度子块，返回完整父块并去重 |
| 上下文增强检索 | 为每个块前置 50-100 词的 LLM 上下文说明 |
| 延迟切分 | 先对整篇文档做词元级嵌入，再按块池化 |

## 核心公式
type: concepts
from: phases/11-llm-engineering/06-rag/docs/en.md, phases/11-llm-engineering/07-advanced-rag/docs/en.md, phases/19-capstone-projects/68-rag-eval-precision-recall/docs/en.md, phases/19-capstone-projects/68-rag-eval-precision-recall/code/main.py

- **余弦相似度**: $\cos(a, b) = \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}$，范围从 -1 到 1。
- **BM25 词项分**: $\mathrm{IDF}(t) \frac{tf \, (k_1 + 1)}{tf + k_1 (1 - b + b \, |d| / \mathrm{avgdl})}$
- **RRF**: $\mathrm{RRF}(d) = \sum_R \frac{1}{k + \mathrm{rank}_R(d)}$
- **Precision@k**: 前 k 个结果中的标准相关文档数除以 k。
- **Recall@k**: 前 k 个结果中的标准相关文档数除以全部相关文档数。
- **MRR**: 首个相关文档命中位次倒数（1 / rank）的均值。
- **DCG 增益**: 位置 $i$（从 0 起）为 $\frac{2^{rel} - 1}{\log_2(i + 2)}$。
- **nDCG@k**: 实际 DCG 除以理想排序的 IDCG，范围 0 到 1。

## 默认值与关键参数
type: defaults
from: phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/code/main.py, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/docs/en.md, phases/11-llm-engineering/06-rag/docs/en.md, phases/11-llm-engineering/07-advanced-rag/docs/en.md, phases/19-capstone-projects/66-reranker-cross-encoder/docs/en.md, phases/19-capstone-projects/69-end-to-end-rag-system/code/main.py

| 参数 | 默认值 | 说明 |
|---|---|---|
| BM25 `k1` | 1.5 | 第 11.07 课代码使用 1.2 |
| BM25 `b` | 0.75 | 0 忽略文档长度，1 完全归一化 |
| RRF `k` | 60 | 第 1 名贡献 1/61 |
| 文本块大小 | 256-512 | 单位为词元，重叠 50 个词元 |
| 每次查询块数 | 5 to 10 | 约 2,500-5,000 词元上下文 |
| 重排候选池 N | 50 to 200 | 交叉编码器从中保留前 K 项 |
| `top_n`、`top_k` | 12 | 流水线在重排后保留 5 项 |
| `REFUSE_THRESHOLD` | 0.05 | 低于该阈值时拒答 `"I do not know."` |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/68-rag-eval-precision-recall/docs/en.md, phases/11-llm-engineering/07-advanced-rag/docs/en.md, phases/19-capstone-projects/66-reranker-cross-encoder/docs/en.md, phases/19-capstone-projects/67-query-rewriting-hyde/docs/en.md, phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| recall@k 与 precision@k 均低 | 切分切断了答案，或检索器漏检 | 调整切分边界或补充检索模态 |
| recall@k 高但 MRR 低 | 正确文本块未排到第 1 位 | 增加交叉编码器重排器 |
| MRR 高但忠实度低 | 生成器自行编造内容 | 在提示词中强制要求引用或拒答 |
| 忠实度高但相关性低 | 回答有依据但偏离问题 | 改写或扩展用户查询 |
| 精确编码 `E-4021` 漏检 | 向量嵌入将其视为噪声 | 引入 BM25 并通过 RRF 融合 |
| 重排未见指标提升 | 候选池 N 等于输出数 K | 将 N 设为至少 K 的 3 倍 |
| HyDE 丢掉正确文档 | 假设段落中编造了错误标识符 | 限制生成长度，调低 BM25 权重 |
| 出现 40 词元碎片块 | 语义切分未设置最小长度下限 | 强制执行 `min_tokens` 下限 |

## 缩写词表
type: glossary
from: phases/11-llm-engineering/06-rag/docs/en.md, phases/11-llm-engineering/07-advanced-rag/docs/en.md, phases/19-capstone-projects/66-reranker-cross-encoder/docs/en.md, phases/19-capstone-projects/68-rag-eval-precision-recall/docs/en.md

- **RAG**: 检索增强生成。先检索资料写入提示词，再生成回答。
- **BM25**: Best Matching 25。结合 IDF 与长度归一化的关键词排序算法。
- **RRF**: 倒数排序融合。对多个排序列表累加 1/(k + rank)。
- **HyDE**: 假设文档嵌入。先生成假设回答，再以其向量检索真实文档。
- **MRR**: 平均倒数排名。首个命中项位次倒数的平均值。
- **nDCG**: 归一化折损累计增益。衡量分级相关性排序的质量。
- **Qrels**: 标准相关标注集。包含查询及其标注文档和参考答案。
- **双编码器 / 交叉编码器**: 前者分别编码查询与文档；后者将两者拼接共同打分。

## 常见问题
type: qa
from: phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/docs/en.md, phases/11-llm-engineering/07-advanced-rag/docs/en.md, phases/19-capstone-projects/68-rag-eval-precision-recall/docs/en.md, phases/19-capstone-projects/67-query-rewriting-hyde/docs/en.md, phases/11-llm-engineering/06-rag/docs/en.md

- **为何用 RRF 而非分数线性插值?** BM25 分数没有上界，而名次可以跨模态直接比较。
- **为何只重排前 N 项?** 交叉编码器比双编码器慢 100-1000 倍。
- **为何必须报告 recall@k?** 生成器可以舍弃无用块，但无法利用未召回的块。
- **为何错误的 HyDE 回答也有帮助?** 检索器匹配的是词汇分布，而非其中事实对错。
- **选 RAG 还是微调?** 事实知识用 RAG；风格、语气或推理模式用微调。

## 实用技巧
type: tips
from: phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/19-capstone-projects/66-reranker-cross-encoder/docs/en.md, phases/19-capstone-projects/68-rag-eval-precision-recall/docs/en.md

- 起步先用 512 词元递归切分，在 50 条查询集上测 recall@5。
- 指示模型仅依据上下文作答，不知时回答 `"I don't know."`。
- 将双编码器、交叉编码器与候选池 N 作为固定组合绑定评测。
- 选用与生成器不同模型家族的模型担任评审裁判。
- 按查询类型切分 qrels：字面匹配、改写释义、多主题复合。
- 分层运行评测：CI 跑 20 条，夜间跑 200 条，每周跑 2000 条。
