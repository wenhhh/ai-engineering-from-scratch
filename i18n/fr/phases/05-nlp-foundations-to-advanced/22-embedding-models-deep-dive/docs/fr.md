# 嵌入模型:2026 年深入解析(Modèles d'intégration  La plongée profonde de 2026)

> Word2Vec pour chaque mot fournit un flux. Modèles modernes intégrés pour chaque passage fournissent un flux translinguiste, avec un point de vue rare, étroit et à plusieurs flux, et peuvent être ajustés en taille pour s'adapter à un indice.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（Word2Vec）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 60 分钟

## 问题(Le problème)

Le système RAG a 40% du temps pour rechercher des erreurs. Les problèmes apparaissent rarement dans les données de volumes ou les suggestions, mais dans les modèles intégrés.

2026 année de sélection de modèle de mise en place, besoin de considérer cinq dimensions:

1. **稠密、稀疏或多向量（Dense / Sparse / Multi-Vector）。**Chaque émetteur, chaque mot, chaque émetteur, ou rare séquence de poches de mots.
2. **语言覆盖（Language Coverage）。**純英语任务上,单语言英语模型仍然胜出;语料混合多种语言时,多语言模型胜出.
3. **上下文长度（Context Length）。**512 、 8,192 、 32,768 个词元, mais la capacité réelle et efficace n'est généralement que de 60  70% de la valeur maximale.
4. **维度预算（Dimension Budget）。**Le nombre de points de dégagement de 3,072 points de l'exclusivité totale est égal à 12 KB par volume.
5. **开放或托管（Open / Hosted）。**Le pouvoir ouvert signifie le contrôle des technologies et des données, le contrôle des données est le pouvoir de contrôle, le pouvoir de contrôle est le pouvoir de contrôle.

Ce cours explique ces mesures, vous permettant de choisir sur la base de preuves, plutôt que de suivre les tendances de la saison précédente.

## 概念(Le concept)

![稠密、稀疏与多向量嵌入](../assets/embedding-modes.svg)

**稠密嵌入（Dense Embeddings）。**Chaque segment d'un émetteur, généralement de 384 3,072 维──余弦相似度按语义接近程度对段落排序──代表包括OpenAI `text-embedding-3-large`、BGE-M3 密模式和 Voyage-3, sont par défaut choisis―

**稀疏嵌入（Sparse Embeddings）。**SPLADE 风格:Transformer 为词表中每个词元预测权重,再将大部分置零,得到大小为 vocab的稀疏向量──它像BM25一样捕获词汇匹配,但词权重通过学习得到,擅长关键词密集查询──

**多向量（Multi-Vector，后期交互 Late Interaction）。**Par exemple ColBERTv2、Jina-ColBERT, pour chaque mot un émetteur―, utilisez MaxSim 评分: pour chaque mot de recherche trouver les mots de document les plus similaires, revoir le nombre de requêtes et de notes ⋅, mais le stockage et le rating sont plus chers, mais ils ont plus d'avantages sur les langages spécialisés dans les domaines de la recherche et de la communication ⋅.

**BGE-M3：同时提供三者。**单个模型同时输出密、稀疏和多向量表示──各自可独立查询,再通过加权求和融合分数──2026年,希望一个检查点提供灵活性时, it is a默认选择──

**套娃表示学习（Matryoshka Representation Learning）。**訓練使向量的前 N 个维度能够独立构建有用嵌入. 将 1,536维截至 256维,只需付出约1%的准确率,就能节省6倍存储.

### MTEB 排行榜 seulement reflète une partie de la situation

Massive Text Embedding Benchmark) a été publié en 2022 et contient 56 tâches parmi 8 catégories de tâches, MTEB v2 s'est étendu à 100 多个.

### Le modèle à trois niveaux)

| 用例 | 模式 |
|----------|---------|
| 快速首轮检索 | 稠密双编码器（BGE-M3、text-3-small） |
| 提升召回 | 稀疏检索（SPLADE、BGE-M3 稀疏模式）+ RRF 融合 |
| 提高前 50 项精度 | 多向量（ColBERTv2）或交叉编码器重排序器 |

La plupart des techniques de production sont utilisées simultanément.

```figure
gx-matryoshka
```

## 动手实现(Cachez-le)

### 步骤 1:基线, utiliser la phrase-BERT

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

### 步骤 2: Matryoshka 截断(Truncation)

```python
def truncate(vectors, dim):
    out = vectors[:, :dim]
    return out / np.linalg.norm(out, axis=1, keepdims=True)

emb_256 = truncate(emb, 256)
emb_128 = truncate(emb, 128)
```

截断后重新归归一化──Nomique v1.5、OpenAI text-3 和 Voyage-4 entraînement rend les premiers niveaux de la coupe sans perte──non adopté le modèle de Matryoshka, par exemple la première phrase-BERT, la coupe après l'effet va baisser considérablement──

### 步骤 3:BGE-M3 的多功能性(Multi-Functionnalité)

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

Trois indices, une fois de plus une réflexion.

```python
dense_score = ... # cosine over dense_vecs
sparse_score = model.compute_lexical_matching_score(q_lex, d_lex)
colbert_score = model.colbert_score(q_col, d_col)
final = 0.4 * dense_score + 0.2 * sparse_score + 0.4 * colbert_score
```

Dans son domaine, il est en train de se faire remarquer.

### étape 4: évaluation du MTEB sur des tâches de définition personnelle

```python
from mteb import MTEB

tasks = ["ArguAna", "SciFact", "NFCorpus"]
evaluation = MTEB(tasks=tasks)
results = evaluation.run(encoder, output_folder="./mteb-results")
```

Dans le cadre de la formation des candidats, il est important de ne pas se limiter à la liste des candidats.

### Étape 5: réaliser la similitude des équivoques à partir de zéro

参见 `code/main.py`◊ utiliser uniquement en fonction de la moyenne de la bibliothèque de normes techniques de hachage) emplacement── il ne peut pas être comparé à Transformer 嵌入竞争, mais il montre le processus:分词 → 向量 → 归一化 → 点积──

## Les pièges

- **查询与文档使用同一模型。**某些模型, par exemple Voyage、Jina-ColBERT, adopter des non-comparatifs avec des codes de codage, des requêtes et des documents traversant différents chemins.
- **缺少前缀（Missing Prefix）。**`bge-*`模型要求在查询前加上 `"Represent this sentence for searching relevant passages: "`L'oubli entraînera une différence de taux de recul de 3 à 5 points.
- **Matryoshka 截断过度。**Il est nécessaire de vérifier les résultats de l'évaluation de la qualité de l'information.
- **上下文截断（Context Truncation）。**Le nombre de modèles sera réduit au maximum par les entrées.
- **忽视延迟长尾（Latency Tail）。**MTEB a couvert le nombre de points de p99 延迟──600M 模型可能比335M 模型高2点,但每次查询成本高3倍──

## 实际应用(Utilisez-le)

2026:

| 场景 | 选择 |
|-----------|------|
| 纯英语、快速、API | `text-embedding-3-large` 或 `voyage-3-large` |
| 开放权重、英语 | `BAAI/bge-large-en-v1.5` |
| 开放权重、多语言 | `BAAI/bge-m3` 或 `Qwen3-Embedding-8B` |
| 长上下文（32k 以上） | Voyage-3-large、Cohere embed-v4、Qwen3-Embedding-8B |
| 仅 CPU 部署 | Nomic Embed v2（137M 参数，MoE） |
| 存储受限 | Matryoshka 截断 + int8 量化 |
| 关键词密集查询 | 添加 SPLADE 稀疏检索，通过 RRF 与稠密检索融合 |

Modèle de 2026: à partir de BGE-M3 ou texte-3-grand, utiliser MTEB dans son domaine d'évaluation; si le modèle spécialisé dans son domaine a gagné plus de 3 points, le remplacer à nouveau.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-embedding-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**- Je veux le faire .`bge-small-en-v1.5`Pour 100 phrases selon le code complet, reutilisez Matryoshka 128 维── en 10 requêtes sur mesure MRR 下降──
2. **中等。**Comparer les 500 segments de votre domaine avec les modèles BGE-M3 de densité, rareté et colbert.
3. **困难。**Dans vos deux tâches les plus importantes, vous devez utiliser trois modèles candidats pour exécuter MTEB. Rapportez MTEB par nombre de demandes de 100 fois pour les lots de p99 retardés, ainsi que pour chaque 1M de demandes de coûts en dollars, choisissez le meilleur par rapport à l'optimal.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 稠密嵌入（Dense Embedding） | 那个向量 | 每段文本一个固定大小向量，使用余弦相似度排序。 |
| 稀疏嵌入（Sparse Embedding） | 学习型 BM25 | 每个词表词元一个权重，大多为零，端到端训练。 |
| 多向量（Multi-Vector） | ColBERT 风格 | 每词元一个向量，MaxSim 评分，索引更大，召回更好。 |
| Matryoshka | 俄罗斯套娃技巧 | 前 N 维本身就是有效的较小嵌入。 |
| MTEB | 那个基准 | 大规模文本嵌入基准，发布时 56 个任务，v2 超过 100 个。 |
| BEIR | 检索基准 | 18 个零样本检索任务，常用于说明跨领域鲁棒性。 |
| 非对称编码（Asymmetric Encoding） | 查询路径 ≠ 文档路径 | 模型对查询和文档使用不同投影。 |

## 延伸阅读(Profondir la lecture)

- [Reimers、Gurevych（2019）：Sentence-BERT](https://arxiv.org/abs/1908.10084): Double édition
- [Muennighoff 等（2022）：MTEB：大规模文本嵌入基准（Massive Text Embedding Benchmark）](https://arxiv.org/abs/2210.07316)Le groupe de travail a été créé en 1999 par le groupe de travail de la société.
- [Chen 等（2024）：BGE-M3：多语言、多功能、多粒度（Multi-lingual, Multi-functionality, Multi-granularity）](https://arxiv.org/abs/2402.03216)Le modèle de l'équipe de formation
- [Kusupati 等（2022）：套娃表示学习（Matryoshka Representation Learning）](https://arxiv.org/abs/2205.13147)Le but de la formation est de:
- [Santhanam 等（2022）：ColBERTv2：通过轻量后期交互实现有效且高效的检索（Effective and Efficient Retrieval via Lightweight Late Interaction）](https://arxiv.org/abs/2112.01488): production dans le dernier cycle de l'échange.
- [Hugging Face 上的 MTEB 排行榜](https://huggingface.co/spaces/mteb/leaderboard): 实时排名:
