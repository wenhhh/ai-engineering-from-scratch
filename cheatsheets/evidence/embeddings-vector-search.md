# Evidence: cheatsheets/embeddings-vector-search.md

缩写: E = phases/11-llm-engineering/04-embeddings, D = phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive, W2V = phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec, FT = phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword, IR = phases/05-nlp-foundations-to-advanced/14-information-retrieval-search, NORM = phases/01-math-foundations/14-norms-and-distances, KNN = phases/02-ml-fundamentals/06-knn-and-distances, CV = phases/04-computer-vision/20-image-retrieval-metric, HY = phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense.

## 先检索再重排 (architecture, 8 nodes, 7 edges)
- docs "文档库，切分为文本块": E/docs/en.md:165
- enc "双编码器，文本转向量": E/docs/en.md:186
- norm "L2 归一化，单位长度": IR/docs/en.md:112, D/docs/en.md:78
- idx "向量索引，HNSW 或扁平": E/docs/en.md:131, HY/docs/en.md:113
- q "查询，同模型加查询前缀": E/docs/en.md:186, D/docs/en.md:141
- topk "Top 100，ANN 检索": E/docs/en.md:190, 194-195
- rerank "交叉编码器，对配对打分": E/docs/en.md:188, 196
- out "Top 10": E/docs/en.md:190, 197

## 编码、检索与截断 (annotated-code, 12 lines)
- SentenceTransformer("BAAI/bge-small-en-v1.5"): D/docs/en.md:64. 384 维: D/docs/en.md:189
- encode 启用 normalize_embeddings=True: IR/docs/en.md:101, 106
- sims = (embeddings @ q_emb.T).flatten()，点积等于余弦: IR/docs/en.md:107, 112
- order = np.argsort(-sims)[:top_k]: IR/docs/en.md:108
- truncate(vectors, dim) 重新归一化: D/docs/en.md:83-85, 91. emb_256: D/docs/en.md:87
- faiss.IndexFlatL2(dimension)、index.add 与 index.search(query_vectors, k=5): KNN/docs/en.md:343-345. 精确检索: CV/docs/en.md:90

## 常用任务 (task-table, 8)
- truncate_matryoshka(vec, 64): D/code/main.py:34, 88
- binarize(vec): E/code/embeddings.py:94-95
- engine.index.search(query_vec, top_k=5, metric="hamming"): E/code/embeddings.py:372, 117-118
- rrf_fuse([dense_ranked[:5], sparse_scores[:5]]): D/code/main.py:105
- BGEM3FlagModel("BAAI/bge-m3", use_fp16=True): D/docs/en.md:98
- analogy(vocab, W, "man", "king", "woman"): W2V/docs/en.md:168
- fasttext_vector(word, ngram_table): FT/docs/en.md:106
- evaluation.run(encoder, output_folder="./mteb-results"): D/docs/en.md:128-129

## 相似度数学公式 (concepts, 8)
- 余弦相似度范围 -1 到 1，忽略模长: E/docs/en.md:101-105, NORM/docs/en.md:141-145
- 余弦距离 1 - cos，范围 0 到 2: NORM/docs/en.md:147
- 点积求和，单位向量上等于余弦: E/docs/en.md:107-111, NORM/docs/en.md:176
- L2 公式，越小越相近: E/docs/en.md:113-117
- 单位向量 ||a - b||^2 = 2 - 2 cos(a, b): CV/docs/en.md:72
- 汉明距离统计不同比特位数: E/docs/en.md:214, E/code/embeddings.py:90-91
- MaxSim: D/docs/en.md:32
- RRF 1 / (k + rank + 1)，rank 从 0 起: D/code/main.py:59-63

## HNSW 检索流程 (flow, 7)
1. 多层图将节点连至近似近邻: E/docs/en.md:133, NORM/docs/en.md:429
2. 顶层稀疏且长程连接: E/docs/en.md:134
3. 底层稠密: E/docs/en.md:135, 145 ("Layer 0 (dense, all vectors)")
4. 从顶层开始进入: E/docs/en.md:136
5. 贪心逐层下降: E/docs/en.md:136, NORM/docs/en.md:429
6. O(log n) 代替 O(n): E/docs/en.md:137
7. 95-99% 召回，千万级向量毫秒级返回: E/docs/en.md:139

## 索引选型 (command-table, 7)
- IndexFlatIP 余弦检索，约 100k: CV/docs/en.md:90, 94
- IndexFlatL2 精确检索无需训练，约 1M: CV/docs/en.md:90
- IndexIVFFlat K 个簇需训练，约 10M: CV/docs/en.md:91, 94
- IndexIVFPQ 适用 100M+: CV/docs/en.md:94
- IndexHNSW 查询最快、索引较大: CV/docs/en.md:92
- LSH 近似去重检测: NORM/docs/en.md:420
- KD 树与球树适用中低维度: NORM/docs/en.md:418-419, KNN/docs/en.md:194

## 体积与压缩 (concepts, 6)
- 1536 维 float32 占 6,144 字节，千万条占 61 GB: E/docs/en.md:212
- 3,072 维浮点数占 12 KB: D/docs/en.md:19
- 二值化 192 字节缩减 32 倍，损失 5-10% 召回: E/docs/en.md:214, 216
- 对 top-1000 全精度重打分: E/docs/en.md:216
- 1536 截到 256 省 6 倍存储，损失 3-5%: E/docs/en.md:208, 441
- 1,536 截到 256 安全，截到 64 不可取: D/docs/en.md:142

## 代码默认值 (defaults, 8)
- chunk_size 为 200: E/code/embeddings.py:6
- overlap 为 50: E/code/embeddings.py:6
- top_k 为 5: E/code/embeddings.py:109
- metric 为 "cosine"，另支持 dot、euclidean、hamming: E/code/embeddings.py:109, 113-118
- RRF k 为 60: D/code/main.py:59
- hash_embed 维度 256: D/code/main.py:16
- n_min 3，n_max 6: FT/docs/en.md:89
- x_max 100，alpha 0.75: FT/docs/en.md:60, 84

## 故障排查 (troubleshooting, 8)
- 缺少 bge 前缀导致召回差 3-5 个点: D/docs/en.md:141
- 截断后重新归一化: D/docs/en.md:91
- 过度裁剪或非 Matryoshka 模型退化: D/docs/en.md:91, 142
- 混用余弦与 L2 约定: CV/docs/en.md:72
- 非对称编码需核查模型卡片: D/docs/en.md:140
- "cosine: dim mismatch" 报错: D/code/main.py:29-30
- 长文档单向量平均化，建议 256-512 Token、50 重叠: E/docs/en.md:165, 182
- OOV 无兜底，改用 FastText: W2V/docs/en.md:220, FT/docs/en.md:16

## 缩略词 (glossary, 8)
- ANN: NORM/docs/en.md:414, 516
- HNSW: NORM/docs/en.md:429, 517
- IVF: NORM/docs/en.md:423-424
- PQ: NORM/docs/en.md:425-426
- LSH: NORM/docs/en.md:420
- MTEB 含 56 项任务，v2 超 100 项: D/docs/en.md:201
- BEIR 含 18 项零样本任务: D/docs/en.md:202
- OOV 未登录词: W2V/docs/en.md:261

## 常见问题 (qa, 5)
- 归一化后二者等价: NORM/docs/en.md:197
- 1M x 1536 约需 15 亿次乘加: E/docs/en.md:129
- 交叉编码器联合打分，更慢但更准: E/docs/en.md:188
- BM25 无界而余弦在 -1 到 1，排名可比: HY/docs/en.md:61
- Recall@k 对 RAG 检索器最关键: IR/docs/en.md:157

## 实用技巧 (tips, 6)
- 始终开启 normalize_embeddings=True: D/docs/en.md:78
- 用自有查询跑基准测试: E/docs/en.md:95, D/docs/en.md:132
- 仅在领域内领先超 3 分再替换: D/docs/en.md:160
- 并列汇报 recall@1、@5 与 @10: CV/docs/en.md:82
- MTEB 隐藏了 p99 延迟: D/docs/en.md:144
- 对比稀疏与稠密排序差异: IR/docs/en.md:159
