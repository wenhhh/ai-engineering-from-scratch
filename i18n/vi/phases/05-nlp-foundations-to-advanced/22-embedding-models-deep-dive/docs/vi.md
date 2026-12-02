# 嵌入模型:2026 年深入解析(Embedding Models  The 2026 Deep Dive)

> Word2Vec cho mỗi từ cung cấp chiều dài. Mô hình nhúng hiện đại cho mỗi đoạn cung cấp chiều dài xuyên ngôn ngữ, có góc nhìn hiếm, mật và đa chiều,并可调整大小以适应索引.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(Vấn đề)

Hệ thống RAG của bạn có 40% thời gian tìm kiếm sai đoạn. Vấn đề ít xuất hiện trong cơ sở dữ liệu hoặc các từ gợi ý, trong khi trong mô hình nhúng.

2026 năm chọn các mô hình, cần phải xem xét 5 chiều:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**Mỗi đoạn một向量、 mỗi từ元 một向量, hoặc hiếm疏加权词袋──
2. **语言覆盖（Language Coverage）。**Trong nhiệm vụ đơn thuần, mô hình tiếng Anh đơn thuần vẫn thắng;语料混合多种语言时,多语言模型胜出.
3. **上下文长度（Context Length）。**512、8,192 hoặc 32,768 个词元, nhưng dung lượng thực sự hiệu quả thường chỉ có 6070% của giá trị tối đa.
4. **维度预算（Dimension Budget）。**Tổng số 3.072 điểm nổi bằng với mỗi khối lượng 12 KB. Kho lưu trữ 100M khối lượng, chi phí hàng tháng là 1.300 USD.
5. **开放或托管（Open / Hosted）。** Open power means control of technology and data, quản lý bằng quyền kiểm soát thay đổi luôn luôn sử dụng mô hình mới nhất

Bài học này giải thích những cân nhắc này, để bạn dựa trên các lựa chọn bằng chứng, thay vì theo các quy trình phổ biến của mùa trước.

## 概念(The Concept)

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**Mỗi đoạn một khối lượng, thường là 3843,072 维──余弦相似度按语义接近程度对段落排序──代表包括OpenAI`text-embedding-3-large`、BGE-M3 密模式和 Voyage-3, là lựa chọn默认.

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中的每个词元预测权重,再将大部分置零,得到大小为 果果果果果果的稀疏向量──它 giống như BM25 giống như bắt bắt từ汇匹配, nhưng từ权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**Ví dụ ColBERTv2、Jina-ColBERT, mỗi từ là một khối lượng── sử dụng MaxSim 评分: để mỗi từ truy vấn tìm thấy các từ văn bản tương tự nhất, đối với số lượng truy vấn và 评价 là đắt hơn, nhưng có ưu thế hơn trên các từ ngữ chuyên dụng trong lĩnh vực truy vấn và.

**BGE-M3：同时提供三者。**Một mô hình đồng thời xuất khẩu 密、稀疏和多向量表示── từng mô hình có thể tự do tìm kiếm, tái thông qua tăng quyền truy vấn và kết hợp số phân tử──2026 năm, hy vọng một điểm kiểm tra cung cấp linh hoạt, nó là lựa chọn mặc định──

**套娃表示学习（Matryoshka Representation Learning）。**训练使向量的前 N个维度能够独立构建有用嵌入. 将 1,536维截至 256维, chỉ cần trả khoảng 1% tỷ lệ xác định,就能节省 6 倍存储.

### MTEB 排行榜 chỉ phản ánh một phần tình hình

Lịch sử: MTEB v2  mở rộng lên 100 多个. Đầu năm 2026, Gemini Embedding 2 đang dẫn đầu trong kiểm tra.

### 三层模式 (Mẫu ba cấp)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

多数生产技术同时使用三者──

```figure
gx-matryoshka
```

## 动手实现(Construit It)

### 步骤 1:基线, sử dụng Sentence-BERT 生成密嵌入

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

截断后重新归归化──Nomic v1.5、OpenAI text-3 和 Voyage-4 训练让前几层级的截断无损──未采用Matryoshka's model,例如原始 Sentence-BERT,截断后效果会急剧下降──

### 步骤 3:BGE-M3 的多功能性(Multi-Functionality)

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

Ba chỉ dẫn, một lần suy luận调用,

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

Trong lĩnh vực của mình trên调优权重――

### Bước 4: Cử lý MTEB trên nhiệm vụ tự xác định

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

Trong các tập hợp có đại diện, không chỉ tin vào danh sách xếp hạng, lĩnh vực của bạn rất quan trọng.

### Bước 5: Từ 0手工 để đạt được sự tương tự của các dây

参见 `code/main.py`△ sử dụng chỉ dựa trên các tiêu chuẩn △ Hỗn Hỗn 嵌入── nó không thể được sử dụng với Transformer 嵌入竞争, nhưng đã hiển thị quy trình:分词 → 向量 → 归结 → 点积──

## 陷(Thân thủng)

- **查询与文档使用同一模型。**Một số mô hình, ví dụ như Voyage、Jina-ColBERT, sử dụng không đối称编码, Quý vị và tài liệu qua các đường khác nhau.
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "` quên sẽ dẫn đến sự khác biệt về tỷ lệ triệu hồi 35 điểm
- **Matryoshka 截断过度。**1,536 → 256 thường安全, 1,536 → 64 否则──应在自己的评估集上验证──
- **上下文截断（Context Truncation）。**Nhiều mô hình sẽ được cắt khớp hơn các input dài nhất.
- **忽视延迟长尾（Latency Tail）。**MTEB phân số che phủ p99 延迟──600M 模型可能比335M 模型高2点, nhưng mỗi lần truy vấn chi phí cao hơn 3 lần──

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

Mô hình năm 2026: Từ BGE-M3 hoặc text-3-large  bắt đầu, sử dụng MTEB trong lĩnh vực của mình để đánh giá; Nếu mô hình chuyên dụng trong lĩnh vực này vượt qua 3 điểm, hãy thay thế lại.

## 交付成果(Ship It)

保存为 `outputs/skill-embedding-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**用 `bge-small-en-v1.5`Đối với 100 câu theo toàn bộ 384 维编码, sử dụng lại Matryoshka 128 维── trong 10 câu hỏi trên đo MRR 下降──
2. **中等。**Trong 500 đoạn trong lĩnh vực của bạn so sánh BGE-M3 密度,稀疏和 colbert 模式.
3. **困难。**Trong hai nhiệm vụ quan trọng nhất của bạn, hãy chọn 3 mô hình ứng cử viên chạy MTEB.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084): 双编码器论文──
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316):排行榜论文──
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216):统一三模式模型──
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147):维度阶梯训练目标──
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488):生产中后期交互──
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard): thực时排名──
