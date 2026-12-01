---
id: embeddings-vector-search
title: 嵌入向量与向量检索
code: EV
subtitle: 文本编码、度量选型、向量压缩、索引选择与召回率排障。基于 Python、NumPy 与 FAISS。
hue: 170
sources: phases/11-llm-engineering/04-embeddings, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword, phases/05-nlp-foundations-to-advanced/14-information-retrieval-search, phases/01-math-foundations/14-norms-and-distances, phases/02-ml-fundamentals/06-knn-and-distances, phases/04-computer-vision/20-image-retrieval-metric, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense
source_hash: 16665e2c8ff93f4e
---

## 先检索再重排
type: architecture
from: phases/11-llm-engineering/04-embeddings/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/05-nlp-foundations-to-advanced/14-information-retrieval-search/docs/en.md

```arch
node | docs | 1,1 | 文档库 | 切分为文本块
node | enc | 2,1 | 双编码器 | 文本转向量
node | norm | 3,1 | L2 归一化 | 单位长度
node | idx | 4,1 | 向量索引 | HNSW 或扁平
node | q | 1,2 | 查询 | 同模型加查询前缀
node | out | 2,2 | Top 10 | 送入阅读器
node | rerank | 3,2 | 交叉编码器 | 对配对打分
node | topk | 4,2 | Top 100 | ANN 检索
edge | docs | enc | 分块
edge | q | enc | 编码
edge | enc | norm |
edge | norm | idx | 入库
edge | idx | topk | 检索
edge | topk | rerank |
edge | rerank | out | top 10
```

## 编码、检索与截断
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/14-information-retrieval-search/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md

```python
encoder = SentenceTransformer("BAAI/bge-small-en-v1.5")  # 384 维
embeddings = encoder.encode(corpus, normalize_embeddings=True)  # 单位向量
q_emb = encoder.encode([query], normalize_embeddings=True)
sims = (embeddings @ q_emb.T).flatten()  # 点积等价于余弦相似度
order = np.argsort(-sims)[:top_k]        # 得分从高到低
def truncate(vectors, dim):              # 套娃截断（Matryoshka）
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)  # 重新归一化
emb_256 = truncate(emb, 256)
index = faiss.IndexFlatL2(dimension)     # 精确检索
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 常用任务
type: task-table
from: phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/code/main.py, phases/11-llm-engineering/04-embeddings/code/embeddings.py, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 任务 | 代码 |
|---|---|
| 截断单个向量 | `truncate_matryoshka(vec, 64)` |
| 向量二值化 | `binarize(vec)` |
| 按汉明距离检索 | `engine.index.search(query_vec, top_k=5, metric="hamming")` |
| 融合稠密与稀疏排序 | `rrf_fuse([dense_ranked[:5], sparse_scores[:5]])` |
| 加载 BGE-M3 | `BGEM3FlagModel("BAAI/bge-m3", use_fp16=True)` |
| 执行词类比推理 | `analogy(vocab, W, "man", "king", "woman")` |
| 生成未登录词向量 | `fasttext_vector(word, ngram_table)` |
| 在 MTEB 任务上评测 | `evaluation.run(encoder, output_folder="./mteb-results")` |

## 相似度数学公式
type: concepts
from: phases/11-llm-engineering/04-embeddings/docs/en.md, phases/11-llm-engineering/04-embeddings/code/embeddings.py, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/code/main.py

- **余弦相似度**: $\cos(a, b) = \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}$，范围 -1 到 1，忽略向量模长。
- **余弦距离**: $1 - \cos(a, b)$，范围 0 到 2。
- **点积**: $\sum_i a_i b_i$，在单位向量上等于余弦相似度。
- **L2 距离**: $\sqrt{\sum_i (a_i - b_i)^2}$，数值越小越相近。
- **单位向量关系**: $\lVert a - b \rVert^2 = 2 - 2 \cos(a, b)$。
- **汉明距离**: 二值化后不同比特位的数量。
- **MaxSim**: 为每个查询 Token 找最匹配的文档 Token 再求和。
- **RRF**: 对各路排名（从 0 起）计算 $\sum \frac{1}{k + \text{rank} + 1}$。

## HNSW 检索流程
type: flow
from: phases/11-llm-engineering/04-embeddings/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md

1. **建图**: 将每个向量放入多层图结构，连接至近似近邻节点。
2. **顶层**: 连接稀疏，包含跨越远距离簇的长程边。
3. **底层**: 连接稠密，包含全部向量与短距离局部边。
4. **入口**: 查询从图的最顶层进入。
5. **下探**: 贪心移动到更近的节点，无法更近时下移一层。
6. **返回**: 在 $O(\log n)$ 而非 $O(n)$ 时间内返回近似 Top-k。
7. **开销**: 通常达到 95%-99% 召回率，千万级向量仅需毫秒级。

## 索引选型
type: command-table
from: phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md

| 索引或方法 | 适用说明 |
|---|---|
| `IndexFlatIP` | 精确内积，单位向量即余弦。适用约 10 万向量 |
| `IndexFlatL2` | 精确 L2，无需训练。最高适用约 100 万向量 |
| `IndexIVFFlat` | 划分 K 个簇，仅搜最近几簇。需训练，适用约 1000 万 |
| `IndexIVFPQ` | 倒排索引加乘积量化，适用 1 亿级以上 |
| `IndexHNSW` | 图索引，高并发查询最快，索引占用内存较大 |
| LSH | 随机哈希投影，适合近似去重检测 |
| KD 树、球树 | 精确检索，仅适用于低维与中等维度 |

## 体积与压缩
type: concepts
from: phases/11-llm-engineering/04-embeddings/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md

- **float32 1536 维**: 每向量 6,144 字节，1000 万条需 61 GB。
- **3,072 维**: 全精度下每向量占 12 KB。
- **二值向量**: 每向量 192 字节，压缩 32 倍，召回损失约 5-10%。
- **二阶段重打分**: 先用二值粗筛，再对 Top 1000 用全精度重算。
- **套娃截断 1536 到 256**: 存储降至 1/6，损失约 3-5%。
- **安全截断区间**: 1,536 截到 256 通常安全，截到 64 往往退化严重。

## 代码默认值
type: defaults
from: phases/11-llm-engineering/04-embeddings/code/embeddings.py, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/code/main.py, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `chunk_size` | 200 | `chunk_text` 每块词数 |
| `overlap` | 50 | 相邻两块的重叠词数 |
| `top_k` | 5 | 每次检索返回条数 |
| `metric` | `"cosine"` | 还支持 dot、euclidean、hamming |
| RRF `k` | 60 | `rrf_fuse` 平滑常数 |
| `hash_embed` 维度 | 256 | 哈希技巧演示嵌入器维度 |
| `n_min` | 3 | FastText n-gram 最小长度（`n_max` 为 6） |
| `x_max` | 100 | GloVe 权重截断（`alpha` 为 0.75） |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/code/main.py, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/11-llm-engineering/04-embeddings/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| bge 模型召回低 3 到 5 个点 | 未加查询前缀 | 按模型卡片要求添加前缀 |
| 截断后向量排序混乱 | 截断后未重新归一化 | 再次除以自身 L2 范数 |
| 截断后召回率骤降 | 截断过短或未做 Matryoshka 训练 | 在自身评测集上校验维度下限 |
| 最近邻结果发生改变 | 混用了余弦与 L2 约定 | 与模型训练时的度量保持一致 |
| 查询与文档匹配不上 | 使用了非对称编码模型 | 检查模型卡片的 query/doc 说明 |
| `cosine: dim mismatch` | 向量维度不一致 | 查询与文档使用同模型同维度 |
| 长文档匹配不到任何查询 | 单个向量平均掉了所有主题 | 切分为 256-512 Token、重叠 50 |
| 未登录词找不到向量 | Word2Vec 与 GloVe 无兜底 | 改用 FastText 子词 n-gram |

## 缩略词
type: glossary
from: phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/11-llm-engineering/04-embeddings/docs/en.md, phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md

- **ANN**: 近似最近邻检索。牺牲极小精度换取大幅速度提升。
- **HNSW**: 分层可导航小世界图，多层图向量索引。
- **IVF**: 倒排文件索引，仅搜索最邻近的少数簇。
- **PQ**: 乘积量化，在压缩后的子空间中直接检索。
- **LSH**: 局部敏感哈希，通过随机投影哈希近似去重。
- **MTEB**: 大规模文本嵌入基准。初版 56 项任务，v2 超 100 项。
- **BEIR**: 包含 18 项零样本检索评测任务。
- **OOV**: 未登录词，即训练词表中未曾出现过的词。

## 常见问题
type: qa
from: phases/11-llm-engineering/04-embeddings/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/docs/en.md, phases/05-nlp-foundations-to-advanced/14-information-retrieval-search/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md

- **选余弦还是点积？** 在 L2 归一化后的单位向量上两者等价，选哪个都可以。
- **为什么用 ANN？** 100 万条 1536 维向量暴力检索每次查询需 15 亿次乘加。
- **为什么需要重排？** 交叉编码器同时读取查询与文档，虽慢但精度显著更高。
- **为什么用 RRF 而非直接相加分数？** BM25 分数无上界而余弦在 -1 到 1 之间，只有排名具备可比性。
- **RAG 检索器最该看哪个指标？** Recall@k。找不出正确段落，后续就无法生成正确答案。

## 实用技巧
type: tips
from: phases/05-nlp-foundations-to-advanced/22-embedding-models-deep-dive/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/05-nlp-foundations-to-advanced/14-information-retrieval-search/docs/en.md, phases/11-llm-engineering/04-embeddings/docs/en.md

- 始终设置 `normalize_embeddings=True`。
- 在自己的业务查询上跑基准测试，公开榜单排名不够可靠。
- 仅当新模型在你的领域领先 3 个百分点以上时再替换。
- 同时对比报告 recall@1、@5 和 @10。
- 实测 p99 延迟，MTEB 平均分不会反映尾延迟。
- 遇到失败查询时，对照排查稀疏检索与稠密检索的排名差异。
