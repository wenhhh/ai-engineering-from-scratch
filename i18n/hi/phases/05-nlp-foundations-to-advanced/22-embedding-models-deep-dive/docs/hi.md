# 嵌入模型:2026 साल गहराई में解析(इम्बेडिंग मॉडल  2026 गहरी गोता)

> Word2Vec प्रत्येक शब्द के लिए तरंग प्रदान करता है। आधुनिक एम्बेडेड मॉडल प्रत्येक खंड के लिए अंतरभाषी तरंग प्रदान करता है, जिसमें दुर्लभ, घनिष्ठ और बहुतरंग दृष्टिकोण होता है, और इसे अनुकूलन सूचकांक के लिए आकार में समायोजित किया जा सकता है।

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(प्रश्न)

आपके RAG सिस्टम में 40% समय है गलत खंडों की खोज करने के लिए। समस्याएं बहुत कम वेक्टर डेटाबेस या सुझाव शब्द में आती हैं, जबकि एम्बेडेड मॉडल में।

2026 साल में चयन में शामिल मॉडल, पांच आयामों पर विचार करने की आवश्यकता हैः

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**प्रत्येक खंड एक तरंग, प्रत्येक शब्द एक तरंग, या दुर्लभ疏加权词袋──
2. **语言覆盖（Language Coverage）。**純英语任务上,单语言英语模型仍胜出;语料混合多种语言时,多语言模型胜出──
3. **上下文长度（Context Length）。**512、8,192 या 32,768 个词元, लेकिन वास्तविक प्रभावी क्षमता आमतौर पर केवल अधिकतम मान के 6070% के रूप में नामित होती है।
4. **维度预算（Dimension Budget）。**कुल सटीकता के 3,072 个浮点 संख्या प्रति वेक्टर 12 KB के बराबर है। भंडारण 100M 个向量时, मासिक शुल्क 1,300 美元 है।
5. **开放或托管（Open / Hosted）。** खुला अधिकार का अर्थ है प्रौद्योगिकी और डेटा का नियंत्रण, प्रशासन द्वारा नियंत्रण के अधिकारों का उपयोग करके नवीनतम मॉडल का उपयोग करना

यह पाठ इन मापों को बताता है, जिससे आप पिछले सीजन के फैशनेबल पैटर्न का पालन करने के बजाय साक्ष्य के आधार पर चयन करें।

## 概念(कन्सेप्ट)

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**प्रत्येक खंड एक आयाम, आमतौर पर 3843,072 维──余弦相似度按语义接近程度对段落排序──代表包括OpenAI `text-embedding-3-large`、BGE-M3 密模式和 Voyage-3,是默认选择──

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中每个词元预测权重,再将大部分置零,得到大小为 口音的稀疏向量──它像BM25一样捕获词汇匹配,但词权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**उदाहरण के लिए, ColBERTv2、Jina-ColBERT, प्रत्येक शब्द एक तरक्की है। MaxSim 评分: प्रत्येक प्रश्न शब्द के लिए सबसे समान दस्तावेज शब्द खोजने के लिए, पुनः तुलनात्मक रूप से, संग्रह और मूल्यांकन अधिक महंगा है, लेकिन लंबे प्रश्न और क्षेत्र में विशेष भाष्य सामग्री पर अधिक लाभ है।

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时,它是默认选择──

**套娃表示学习（Matryoshka Representation Learning）。** प्रशिक्षण से पहले N 个维度 सक्षम होना चाहिए उपयोगी एम्बेडों का निर्माण करना होगा 1,536 维截至 256 维, केवल 1% की सटीकता दर का भुगतान करना होगा, 6 गुना भंडारण बचाने पर।

### MTEB 排行榜 केवल कुछ स्थितियों को दर्शाता है

बड़े पैमाने पर文本嵌入基准(मॉसिव टेक्स्ट एम्बेडिंग बेंचमार्क) 2022 में जारी होने पर 8 类任务 में से 56 个任务,MTEB v2 扩展到100 多个──2026 की शुरुआत में,Gemini Embedding 2 在检索上领先(67.71 MTEB-R),Cohere Embedd-v4 在通用任务领先(65.2 MTEB),BGE-M3 在开放权重多语言模型中领先(先63.0) 排行榜 आवश्यक लेकिन अपर्याप्त,始终在自己的领域做基准测试──

### 三层模式 (तीन स्तरीय पैटर्न)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

多数生产技术同时使用三者──

```figure
gx-matryoshka
```

## 动手实现(यह निर्माण)

### 步骤 1:基线, उपयोग वाक्य-BERT 生成密嵌入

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

### 步骤 2:मैत्रियोश्का 截断(ट्रांकशन)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后重新归归化──Nomic v1.5、OpenAI text-3 和 Voyage-4 का प्रशिक्षण पहले के कुछ स्तरों के काटने के बिना क्षतिग्रस्त हो गया── अप्रचलित मैट्रियोस्का मॉडल, जैसे मूल वाक्य-BERT, काटने के बाद प्रभाव में तेजी से गिरावट आएगी──

### 步骤 3:BGE-M3 的多功能性(बहु-कार्यात्मकता)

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

तीन सूचकांक, एक बार विचारण调用──分数融合如下:

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

अपने क्षेत्र में सुधार

### 步骤 4: स्व-परिभाषित कार्य पर MTEB  मूल्यांकन करना

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

#अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #अभिभावक #

### 步骤 5: शून्य से हाथ से अतिरिक्त弦 समानता प्राप्त करना

参见 `code/main.py`◊ उपयोग केवल मानक库 के औसत हाशिंग ट्रिक पर निर्भर करता है ◊嵌入 करना ◊ यह ट्रांसफार्मर के साथ नहीं हो सकता 嵌入竞争, लेकिन यह एक प्रक्रम प्रदर्शित करता हैः分词 → 向量 → 归结 → 点积──

## 陷(फंदा)

- **查询与文档使用同一模型。**某些模型, जैसे Voyage、Jina-ColBERT, अप्रयुक्त 非对称编码 (असममित एन्कोडिंग), पूछताछ और दस्तावेज विभिन्न तरीकों से गुजर रहे हैं।
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "` भूलना से पुनः प्राप्ति दर में अंतर 35 点 हो जाता है
- **Matryoshka 截断过度。**1,536 → 256 सामान्य सुरक्षा, 1,536 → 64 अन्यथा---आपको अपने मूल्यांकन संग्रह पर सत्यापित करना चाहिए
- **上下文截断（Context Truncation）。**बहुसंख्यक मॉडल अधिकतम लंबाई के इनपुट से अधिक का चुपचाप खंडन करेंगे।
- **忽视延迟长尾（Latency Tail）。**MTEB की हिस्सेदारी p99 延迟──600M 模型可能比335M 模型高2点, लेकिन प्रति पूछताछ लागत 3 गुना अधिक है──

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

2026 साल का मॉडल: BGE-M3 या text-3-large से शुरू, MTEB का उपयोग अपने क्षेत्र में मूल्यांकन करने के लिए करें; यदि क्षेत्र में विशेष मॉडल 3 अंक से अधिक जीतता है, तो पुनः प्रतिस्थापित करें।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**उपयोग `bge-small-en-v1.5`100 句子 के लिए पूर्ण 384 维编码, पुनः उपयोग Matryoshka 128 维──
2. **中等。**अपने क्षेत्र में 500 से अधिक खंडों पर तुलना करें BGE-M3 के 密、稀疏和 colbert 模式── किस प्रकार का recall@10 सर्वाधिक है?
3. **困难。**अपने दो सबसे महत्वपूर्ण क्षेत्र के कार्यों में, तीन उम्मीदवार मॉडल पर MTEB चलाएं। MTEB की रिपोर्ट करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读( आगे पढ़ना)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084): द्वि编码器论文──
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316):排行榜论文──
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216):统一三模式模型──
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147): 维度阶梯 प्रशिक्षण लक्ष्य
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488): उत्पादन में बाद का समय
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard):实时排名──
