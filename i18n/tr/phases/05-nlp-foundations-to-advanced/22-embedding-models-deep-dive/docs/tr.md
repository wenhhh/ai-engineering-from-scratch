# 嵌入模型:2026年深入解析(Embedding Models  2026 Deep Dive)

> Word2Vec her kelime için yön yönlendiriyor. Modern yerleşim modeli her aşamada farklı dil yönlendiriyor, nadir, yoğun ve çok yönlendirici bakış açısına sahiptir.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(Problem)

RAG sisteminizde %40'lık bir hata aşamasında bulunur. Sorunlar çok az bir şekilde vektör veritabanında veya bir öneride ortaya çıkar.

2026 yılını seçin, beş boyut düşünme gerekir:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**Her bir yönde, her bir sözde, bir yönde veya nadir bir yönde.
2. **语言覆盖（Language Coverage）。**純英语任务上,单语言英语模型仍然胜出;语料混合多种语言时,多语言模型胜出──
3. **上下文长度（Context Length）。**512、8,192 veya 32,768 个词元, ancak gerçek etkin kapasite genellikle maksimum değerin sadece 60 70% olarak adlandırılır.
4. **维度预算（Dimension Budget）。**Tam doğruluk 3,072 个浮点数 = 12 KB 个向量 ⋅ depolama 100M 个向量时, aylık ücret 1.300 美元 ⋅ Matryoshka 截断 ⋅ 4 倍 ⋅
5. **开放或托管（Open / Hosted）。**Open Weight, teknoloji ve verileri kontrol etmek anlamına gelir.

Bu ders, bu değerleri anlatır ve son dönemdeki popüler programları takip etmek yerine, kanıtlara dayalı seçim yapmanızı sağlar.

## 概念(Konsep)

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**Her bölüm bir yönü, genellikle 384 3,072 维──余弦相似度按语义接近程度对段落排序──代表包括 OpenAI `text-embedding-3-large`、BGE-M3 密模式和 Voyage-3, △默认选择──

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中每个词元预测权重,再将大部分置零,得到大小为 口音的稀疏向量──它像BM25 一样捕获词汇匹配,但词权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**Örneğin ColBERTv2、Jina-ColBERT, her kelime bir 量── MaxSim 评分: her soru kelime için en benzer dosya kelime bul, yeniden %s için arama ve │ depolama ve değerlendirmeler daha pahalı, ancak uzun soru ve alan özel dilde daha fazla avantaj vardır──

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时,它是默认选择──

**套娃表示学习（Matryoshka Representation Learning）。**訓練使向量前 N 个维度能够独立构建有用嵌入. 1,536 维截至 256 维, sadece %1'lik bir doğruluk oranını ödemek gerekir, 6 倍 depolama tasarruf eder.

### MTEB 排行榜只反映部分情况 (MTEB Liderboard)

Massive Text Embedding Benchmark) 2022 yılında yayınlandığında 8 sınıf görevden 56 个任务 içerir, MTEB v2  100 多个に 拡大する.2026 yılının başında, Gemini Embedding 2 检索上领先(67.71 MTEB-R),Cohere Embed-v4 在通用任务领先(65.2 MTEB),BGE-M3 在开放权重多语言模型中领先(先63.0) 排行榜 gerekli ama yeterli değil, daima kendi alanında基准测试---

### Üç katlı model)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

Çoğu üretim teknolojisi aynı anda üç kişi kullanıyor.

```figure
gx-matryoshka
```

## 动手实现(Build It)

### 步骤 1:基线, Sentence-BERT kullanın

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

### 步骤 2:Matryoshka 截断(Trunction)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后再归归一化──Nomic v1.5、OpenAI text-3 和 Voyage-4 eğitimleri önceki birkaç seviye kesimleri bozulmadan sağlar──Matryoshka'nın modelini kullanmamıştır, örneğin orijinal cümle-BERT, kesim sonrası etkileri hızla düşer──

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

Üç ipucu, bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez bir kez

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

Kendi alanında oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu oyu ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo

### 步骤 4: kendi kendini tanımlama görevinde MTEB değerlendirmesi

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

Seçimlerin sırasındaki seçimler, seçimlerin sırasındaki seçimler ve seçimler.

### 5 adım: Zıfırtan Zıfırtan Zıfırlara benzerliği gerçekleştirmek

参见 `code/main.py`△ kullanmak sadece standart kütüphanenin ortalama hash tekniğini kullanmak için kullanılır.

## Tuzaklar

- **查询与文档使用同一模型。**某些模型,例如 Voyage、Jina-ColBERT,采用非对称编码(Asymmetric Encoding),查询和文档经过不同路径──始终检查模型卡──
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "`Unutmak, çağıranların geri dönüş oranları arasındaki farkı yaratacak.
- **Matryoshka 截断过度。**1.536 → 256 Normal güvenlik, 1.536 → 64 否则──应在自己的评估集上验证──
- **上下文截断（Context Truncation）。**Çoğu model, en büyük uzunluğun girişinden daha fazla sessiz kesim yapar.
- **忽视延迟长尾（Latency Tail）。**MTEB % sayısı p99 延迟──600M 模型可能比335M 模型高2点,但每次查询成本高3倍──

## 实际应用(Use It)

2026 yılının teknolojisi:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

2026 yılın modeli: BGE-M3 veya metin-3 büyük  başlayın, MTEB kullanın kendi alanında değerlendirmek; Eğer alan özel modeli 3 puanın üzerinde kazanırsa, yeniden değiştirmek.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-embedding-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Kullan .`bge-small-en-v1.5`100 cümle için tam 384 维编码, tekrar Matryoshka 128 维──10 sorguda ölçüm MRR 下降──
2. **中等。**Bölgede 500 bölümde BGE-M3'in 密、稀疏和 colbert 模式ı ile karşılaştırın. Hangi türden en yüksek raporu?
3. **困难。**İki önemli alan görevinde, üç aday modeline MTEB çalıştırmak için rapor MTEB %s ≠ 100 kez sorgu satışı p99 延期, ve her 1M kez sorgu için dolarlık maliyet, seçin pareto-optimal)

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

## 延伸阅读(Daha Fazla Okumak)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084):双编码器论文──
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316):排行榜论文。
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216):统一三模式模型──
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147): 维度阶梯训练目标──
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488):生产中后期交互──
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard)Gerçekten de çok güzel.
