# 嵌入模型:2026年深入解析(مدن های گنجانده شده  غوطه عمیق 2026)

> Word2Vec برای هر کلمه ارائه دهنده استوانه ها. مدل های داخلی مدرن برای هر بخش ارائه دهنده استوانه های مختلف از زبان، دارای لیدر کمی، خفیف و چند استوانه، می تواند اندازه را برای متناسب با شاخصها تنظیم کند.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(مشکل)

سیستم RAG شما ۴۰ درصد زمان را برای بررسی خطا دارد. مشکلات به ندرت در پایگاه داده و یا نمونه های محور، در حالی که در مدل های داخلی وجود دارد.

سال 2026 انتخاب مدل های داخلی، نیاز به فکر کردن به پنج ابعاد:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**هر بخش یک تارو٬ هر کلمه یک تارو٬ یا کم کم
2. **语言覆盖（Language Coverage）。**純英语任务上,单语言英语模型仍然胜出;语料混合多种语言时,多语言模型胜出.
3. **上下文长度（Context Length）。**512٬8,192 یا 32,768 个词元، اما ظرفیت واقعی موثر معمولا تنها 60 70% از حداکثر ارزش مشخص می شود.
4. **维度预算（Dimension Budget）。**۳,۰۷۲ نقطه فالو در کل دقت برابر با ۱۲ کیلو باطری است.
5. **开放或托管（Open / Hosted）。**فتن حق در مورد کنترل فناوری و داده ها، استفاده از کنترل با استفاده از کنترل به طور مداوم با استفاده از آخرین مدل

این درس این وزن ها را توضیح می دهد و اجازه می دهد که شما بر اساس شواهد انتخاب کنید، نه دنبال روند محبوب فصل گذشته.

## مفهوم

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**هر بخش یک در طول، معمولا 3843,072 维──余弦相似度 مطابق با معنی نزدیک به ترتیب بخش.`text-embedding-3-large`、BGE-M3 密模式 و Voyage-3, 默认选择──

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中每个词元预测权重,再将大部分置零,得到大小为 vocab的稀疏向量──它像BM25一样捕获词汇匹配,但词权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**برای مثال ColBERTv2、Jina-ColBERT، هر کلمه یک قطر٬ استفاده از MaxSim 评分: برای هر کلمه ی جستجو مشابه ترین کلمات مستند را پیدا کنید، دوباره با تعداد ارقام و امتیازها مقایسه کنید٬ ذخیره سازی و ارزیابی گران تر است، اما در زمینه ی طولانی و مطالب تخصصی دارای مزایای بیشتری است٬

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时,它是默认选择──

**套娃表示学习（Matryoshka Representation Learning）。**訓練 کردن برای ساخت یک انبند مفید.                                                                                                                                                                                                                                                          

### MTEB 排行榜 تنها بخشی از وضعیت را منعکس می کند

در سال 2022 منتشر شد که شامل 56 وظیفه از 8 کلاس وظیفه است، MTEB v2  گسترش به 100 多个. در اوایل سال 2026، Gemini Embedding 2 در بررسی پیشرو است.

### 三层模式 ((نمونه سه طبقه)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

多数生产技术同时使用三者──

```figure
gx-matryoshka
```

## 动手实现(بنیادش کنید)

### 步骤 1:基线, با استفاده از جملة-BERT 生成密嵌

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

### 步骤 2:متروشکا 截断(ترونکشن)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后重新归归化──Nomic v1.5、OpenAI text-3 和 Voyage-4 آموزش های چند سطح قبلی بدون قطع ⋅ استفاده نشده از مدل ماتریوشکا، به عنوان مثال اولیه جملة-BERT، قطع پس از اثر به شدت کاهش می یابد──

### 步骤 3:BGE-M3 的多功能性(多功能性)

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

سه تا اشاره، یک بار به نظر می رسد.

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

در حوزه ی خودش

### مرحله 4: ارزیابی MTEB در وظایف خود تعریف

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

در* دارای نمایندگی* زیر مجموعه راه اندازی مدل کاندیدای...

### مرحله 5: از صفر دستکاری به تحقق یوازین رشته

参见 `code/main.py`△ استفاده فقط به استاندارد库 △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △ استفاده می شود △

## 陷(فنگ ها)

- **查询与文档使用同一模型。**某些模型,例如 Voyage、Jina-ColBERT,采用非对称编码(اینکوڈنگ بی همتایی),查询和文档经过不同路径──始终检查模型卡──
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "`فراموشی باعث می شود که نرخ بازپرداخت 35 امتیاز شود
- **Matryoshka 截断过度。**1,536 → 256 معمولاً ایمن، 1,536 → 64 اگر نه٬ باید در مجموعه ارزیابی خود بر روی آزمایش قرار گیرد٬
- **上下文截断（Context Truncation）。**تعداد مدل ها به طور خاموش از حداکثر طول واردات عبور می کنند.
- **忽视延迟长尾（Latency Tail）。**MTEB 分数 پوشش p99 延迟──600M 模型可能比 335M 模型高2点,但每次查询成本高3倍──

## 实际应用(استفاده کنید)

سال 2026:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

مدل سال 2026: از BGE-M3 یا متن-3-بزرگ شروع کنید، با استفاده از MTEB در حوزه خود ارزیابی کنید؛ اگر مدل تخصصی در حوزه بیش از 3 امتیاز را کسب کند، دوباره جایگزین کنید.

## 交付成果(باده اش)

保存为 `outputs/skill-embedding-picker.md`:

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

## تمرینات

1. **简单。**استفاده کن`bge-small-en-v1.5`برای 100 جمله به طور کامل 384 维编码، دوباره استفاده کنید Matryoshka 128 维── در 10 سوال بالا اندازه گیری MRR 下降──
2. **中等。**در 500 قسمت در حوزه شما مقایسه کنید با مدل BGE-M3 密度,稀疏和 colbert 模式. کدام مدل بهترین مدل RRF 融合 را بهتر می کند؟
3. **困难。**در دو مهم ترین حوزه، برای سه مدل کاندیدایی که MTEB را اجرا می کنند، گزارش MTEB تقسیم بندی، 100 بار تاخیر در تعداد تعداد سوالات و همچنین هزینه دلاری هر 1M بار سوال، بهترین گزینه را انتخاب کنید.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读( ادامه مطلب)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084): دو编码器论文──
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316):排行榜论文。
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216):统一三模式模型――
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147):维度阶梯训练目标――
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488): تولید در دوران بعدی交互──
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard):实时排名:
