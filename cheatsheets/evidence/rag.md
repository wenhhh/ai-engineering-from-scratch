# Evidence: cheatsheets/rag.md

缩写: P11 = phases/11-llm-engineering, P05 = phases/05-nlp-foundations-to-advanced, P19 = phases/19-capstone-projects, L64 = phases/19-capstone-projects/64-chunking-strategies-advanced, L65 = phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense, L66 = phases/19-capstone-projects/66-reranker-cross-encoder, L67 = phases/19-capstone-projects/67-query-rewriting-hyde, L68 = phases/19-capstone-projects/68-rag-eval-precision-recall, L69 = phases/19-capstone-projects/69-end-to-end-rag-system, d = docs/en.md, c = code/main.py.

## 架构：端到端 RAG 流水线（8 个节点，7 条边）
- 源文档输入: L69/d:26
- Chunker 递归切分: L69/d:94, L69/c:130-138
- HybridIndex BM25 + 稠密索引: L69/d:95, L69/c:212-223
- 用户查询: L69/d:28
- Rewriter HyDE、多查询、分解: L69/d:96, L69/c:249-255
- Retriever RRF、top_n 12: L69/c:200, 220, 476
- Reranker 交叉编码器、top_k 5: L69/d:97, L69/c:477, 515
- Generator 带引用回答或拒答: L69/d:57-60, 98

## 流程：单次查询：Pipeline.query（7 步）
1. pick_strategy 遇 " and " 选 decompose，遇 api/function/endpoint/config 选 hyde，其余选 multiquery: L69/c:250-255, 491
2. HyDE：BM25 查原查询，稠密索引查假设文本: L69/c:225-229, 501-502
3. 子查询各自独立检索并用 rrf 融合: L69/c:503-509
4. BM25 前 8 与稠密前 8 融合，保留 top_n 12: L69/c:220-223, 476, 510-511
5. 交叉编码器加 overlap_weight 0.3 倍词重叠，取 top_k 5: L69/c:397-425, 477, 515
6. 最高分低于 REFUSE_THRESHOLD 返回 "I do not know.": L69/c:431-432, 437-440
7. 最多 2 个块各取首句，每句附 [doc_id:chunk_index] 锚点: L69/c:93-94, 441-455, L69/d:57-60

## 代码中的任务（task-table，8 项）
- fixed_window(doc_id, text, size=400, overlap=80): L64/c:38, 381
- structural_markdown(doc_id, text): L64/c:229
- eval_recall(chunker, fixture, ks=(1, 3, 5)): L64/c:363
- rrf(rankings, k=60, weights=...): L65/c:143-147
- retrieve_with_rewriter(query, rewriter, retriever): L67/c:321-326
- rerank(model, query, candidates, top_k): L69/c:397-398
- ndcg_at_k(retrieved, graded, k): L68/c:84
- python3 code/main.py 遇 FAIL 时退出码为 1: L69/c:14, 704-717, 721

## 使用 RRF 的混合检索（annotated-code，8 行）
- HybridRetriever 组合 BM25Index + DenseIndex: L65/c:166-176
- retriever.add 按文档写入索引: L65/c:232-234
- retriever.search(q, k_each=5, k_out=5): L65/c:247
- 结果键包含 bm25、dense、fused: L65/c:186-190
- BM25Index 参数 k1=1.5、b=0.75、标题 field_weights 为 3: L65/c:50-53
- idf 公式见源码，加 1 保证 IDF 恒正: L65/c:87, L65/d:41
- score += w * (1.0 / (k + rank + 1))，从 0 开始枚举: L65/c:155-156

## 组装并查询流水线（annotated-code，8 行）
- Pipeline() 包含 chunker、index、rewriter、reranker: L69/c:471-477
- p.ingest(CORPUS) 与 p.train_reranker_on(TRAIN_TRIPLES): L69/c:663-667
- Chunker 目标长度 400: L69/c:131
- p.query 返回 Result(answer, citations, top_k, rewriter_strategy, latency_ms): L69/c:462-468, 523-529
- latency 键包括 rewrite、retrieve、rerank、generate: L69/c:496, 512, 517, 521

## 切分策略（command-table，8 项）
- recursive_split 用于无结构散文，是最强单一基线: L64/d:114, 120
- structural_markdown 用于 Markdown / RFC / API 文档: L64/d:64, 115
- sentence_chunks 用于单主题长段落，目标 500: L64/d:117
- semantic_chunks 用于混合主题短段落，阈值 0.6: L64/d:118
- fixed_window 仅作对照，会在符号中间截断: L64/d:48, 100
- 父文档检索，搜子块返回父块并去重: P05/23-chunking-strategies-rag/d:36, 152
- 上下文检索，前置 50-100 词上下文: P05/23-chunking-strategies-rag/d:40, 161
- 延迟切分，先词元级嵌入再池化: P05/23-chunking-strategies-rag/d:38

## 核心公式（concepts，8 项）
- 余弦相似度范围 -1 到 1: P11/06-rag/d:95-99
- BM25 词项公式: P11/07-advanced-rag/d:42-47
- RRF 公式: P11/07-advanced-rag/d:55-60
- Precision@k: L68/d:47, L68/c:39-45
- Recall@k: L68/d:51, L68/c:48-52
- MRR: L68/d:57
- DCG 增益 (2^rel - 1) / log2(i + 2): L68/c:74-81
- nDCG@k = DCG / IDCG，范围 0 到 1: L68/d:63, L68/c:84-91

## 默认值与关键参数（defaults，8 项）
- BM25 k1 默认 1.5（L65/c:51, L65/d:90），11.07 课用 1.2: P11/07-advanced-rag/d:47, 186
- b 默认 0.75，0 忽略长度，1 完全归一化: L65/c:52, L65/d:135
- RRF k 默认 60，第 1 名加 1/61: L65/c:145, L65/d:55
- 块大小 256-512，重叠 50 词元: P11/06-rag/d:131
- 每次查询 5 to 10 个块，2,500-5,000 词元: P11/06-rag/d:174, 176
- 重排候选池 N 为 50 to 200: L66/d:26
- top_n 12，top_k 5: L69/c:476-477
- REFUSE_THRESHOLD 为 0.05 及 REFUSE_TEXT: L69/c:431-432

## 故障排查（troubleshooting，8 项）
- 低召回与低精确率，排查切分器或检索器: L68/d:132
- 召回高但 MRR 低，加入重排器: L68/d:133
- MRR 高但忠实度低，强制引用或拒答: L68/d:134
- 忠实度高但相关性低，改写查询: L68/d:135
- 向量嵌入漏掉 E-4021（P11/07-advanced-rag/d:34），BM25 精确匹配补齐: P11/07-advanced-rag/d:36-38
- N = K 时无提升，N 至少取 K 的 3 倍: L66/d:94
- HyDE 编造标识符时限长并降权 BM25: L67/d:129
- 40 词元碎片块，强制设置 min_tokens: P05/23-chunking-strategies-rag/d:189

## 缩写词表（glossary，8 项）
- RAG: P11/06-rag/d:417
- BM25 即 Best Matching 25: P11/07-advanced-rag/d:40, 515
- RRF: P11/07-advanced-rag/d:517
- HyDE: P11/07-advanced-rag/d:105
- MRR: L68/d:55, 174
- nDCG: L68/d:63
- Qrels: L68/d:178
- 双编码器与交叉编码器: L66/d:126-127

## 常见问题（qa，5 项）
- RRF 与分数插值对比，BM25 无上界: L65/d:61
- 交叉编码器慢 100-1000 倍: P11/07-advanced-rag/d:74
- 必须测 recall@k，生成器无法使用未召回的块: L68/d:53
- 错误的 HyDE 回答也有用，提供词汇分布: L67/d:58
- 事实知识选 RAG，风格语气推理选微调: P11/06-rag/d:70

## 实用技巧（tips，6 项）
- 递归 512 切分，在 50 条查询集测 recall@5: P05/23-chunking-strategies-rag/d:207
- 仅依据上下文回答并会说 "I don't know": P05/13-question-answering/d:106, 111
- 固定双编码器、交叉编码器与 N 联合评测: L66/d:106
- 选用不同模型家族担任评审裁判: L68/d:140
- 按查询类别切分 qrels: L68/d:146
- 分层评测 20 / 200 / 2000 条: L68/d:154
