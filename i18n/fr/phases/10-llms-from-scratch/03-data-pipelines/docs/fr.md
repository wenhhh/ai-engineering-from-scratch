# 预训练数据流水线(Pipelines de données pour la pré-formation)

> Le modèle est un miroir, tu lui donnes ce que tu veux, il te montre ce que tu veux, il te jette dans la poubelle, il te réplique la poubelle.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- 构建流式数据流水线(Streaming data pipeline), pour le TB 级文本分词、切块、打乱和组批, sans avoir besoin de tout charger dans la mémoire
- 实现真实预训练 (pré-entraînement) 流水线使用的数据质量过器,包括去重、语言检测和内容过
- 创建定长训练序列,正确设置注意力掩码(Mask Attention)并处理文档边界
- 剖析流水线吞吐量, assurer la vitesse de formation du chargement de données

## 问题(Le problème)

Vous avez déjà un "tokenizer" et vous avez besoin de données.

Ce n'est pas un ensemble de données, ni un fichier CSV, mais un texte de classe TB: fini de nettoyer, de décharger, de traiter la qualité, de partager des données en séquence, de les fournir à la fois, de façon rapide et rapide pour que votre groupe de données 8GPU ne s'attend pas à ce que les données suivantes soient fournies.

La plupart des gens pensent que le modèle de langage (Language Modèle Large, LLM) est essentiel à l'architecture de modèle, en réalité ce n'est pas le cas.

Le thème de Chinchilla de DeepMind donne une description précise de ce sujet. Il existe une proportion optimale entre le budget de calcul, les paramètres de modèles et le nombre de mots d'entraînement. Chinchilla montre que la formation de la plupart des modèles en 2022 est très insuffisante: par rapport à la quantité de données qu'ils voient, les paramètres sont trop nombreux.

Le modèle de décision est le langage ou le bruit.

## 概念(Le concept)

### (D'où viennent les données)

Tous les grands modèles linguistiques utilisent des formations de données à source mixte. La plupart des laboratoires respectent strictement les caractéristiques de ces données, mais les informations connues sont suffisantes pour nous aider à comprendre ces catégories.

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

Llama 3  Déclaration de données proportionnelle est d'environ: 50%  pages données 25%  code  13%  livres et travaux académiques  8%  données mathématiques  4%  données pages web multilingues ⋅ un total de 15,6 milliards de mots, source de texte original de plus de 5 TB ⋅

Le modèle est trop petit, il ne peut pas être programmé; la mathématique est trop petite, il ne peut pas être évalué.

### Numéro de données de nettoyage

Un référentiel de la page Web est un référentiel de la page Web.

- HTML 标签 et JavaScript
- 模板化页面眉、页脚、导航菜单
- Page de révision, comprenant la révision complète et la révision proche
- Contenu de déchets généré par les machines
- 个人可识别信息 (Information personnelle identifiable, PII)
- 低质量文本,如关键词列表、搜索引擎优化(Search Engine Optimization,SEO) contenu dépourvu de contenu
- Contenu non-textuel codé en texte

Le nettoyage n'est pas une étape choisie. Il décide du modèle généré par un lien entre les étapes, ou encore la liste de produits.

```mermaid
graph TD
    A[原始文本] --> B[去除 HTML]
    B --> C[语言检测]
    C --> D[质量过滤]
    D --> E[去重]
    E --> F[移除 PII]
    F --> G[干净文本]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style C fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#e94560,color:#fff
```

Chaque étape élimine un type de bruit:

**去除 HTML：**删除所有标记, seulement conserver visible文本──`trafilatura`Ou `readability`Écoutez-moi, je vais vous dire ce que vous avez à dire.

**语言检测（Language detection）：**Utilisez le modèle de reconnaissance de langage de FastText.176.bin pour chaque catégorie de documents, ne conservez que les langues cibles.

**质量过滤（Quality filtering）：**Il s'agit d'un outil de filtration basé sur la confusion (perplexité): dans Wikipedia, il est utilisé pour former un petit modèle de langage, pour donner une fraction à chaque document.

**去重（Deduplication）：**C'est le plus grand effet d'un seul processus de nettoyage. Le crawling commun a une grande quantité de pages de répétition, par exemple la loi de mise en liberté de la responsabilité, les cookies et les clauses de service.

**移除个人可识别信息（PII）：**Les données de référence sont les données de référence de l'entreprise, les données de référence sont les données de référence de l'entreprise, les données de référence sont les données de référence de l'entreprise.

### Utilisation de MinHash 去重(Duplication avec MinHash)

精确去重很简单: calculer, supprimer et réécrire des récapitulations pour chaque document. Mais le plus difficile est de récapituler des récapitulations approximatives.

Le dernier cas de la série de "Hashing" est le cas de la série de "Hashing" (Hashing) qui a été lancé en septembre.

```mermaid
graph LR
    A[文档] --> B[切片]
    B --> C[MinHash 签名]
    C --> D[LSH 分桶]
    D --> E[候选对]
    E --> F[雅卡尔相似度]
    F --> G[去重后的集合]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style C fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#e94560,color:#fff
```

Je pense que c'est comme ça:

1. **切片（Shingling）：**Pour les autres, il est nécessaire de prendre en compte les caractéristiques de la couleur de la couleur de la couleur.

2. **最小哈希（MinHash）：**Pour chaque ensemble de pièces de documents, la valeur de chaque pièce est la plus petite de toutes les pièces de la fonction de chaque pièce.

3. **局部敏感哈希（LSH）：**根据 MinHash 签名的分带(Band) 将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**Pour chaque candidat, la similitude de calcul exacte avec le Yakkal dépasse la valeur, généralement de 0,8, on supprime une copie de celui-ci.

Llama 团队 rapport, en supprimant de nouveau environ 38% des données de la page web. Ce n'est pas un petit chiffre: le crawling commun dépasse les trois quarts du contenu.

### 序列打包(Packing de séquence)

Le modèle exige une longueur définie de la séquence d'entrée, mais la longueur du dossier varie.

La pratique simple est de remplir chaque document à la longueur maximale de la séquence, mais cela entraîne une perte de calcul considérable sur les mots de remplissage sans aide à l'apprentissage.

Une meilleure pratique est de mettre plusieurs documents en un ensemble, en utilisant le même ensemble de mots. Par exemple, un ensemble de 2048 mots peut contenir trois documents courts, en utilisant le même ensemble de mots.

```mermaid
graph TD
    subgraph Naive["简单打包"]
        A1["文档 A (200 个词元)"] --> P1["[PAD] x 1848"]
        A2["文档 B (500 个词元)"] --> P2["[PAD] x 1548"]
        A3["文档 C (100 个词元)"] --> P3["[PAD] x 1948"]
    end

    subgraph Efficient["高效打包"]
        B1["文档 A (200) | 文档 B (500) | 文档 C (100) | 文档 D (400) | 文档 E (848)"]
    end

    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style P1 fill:#333,stroke:#666,color:#999
    style P2 fill:#333,stroke:#666,color:#999
    style P3 fill:#333,stroke:#666,color:#999
    style B1 fill:#1a1a2e,stroke:#16c784,color:#fff
```

Attention masquer doit être correctement configuré. Dans le même ordre de coupe, les mots de la catégorie A ne doivent pas être associés à ceux de la catégorie B, ce qui nécessite un bloc à l'angle attention masquer.

Le long du dossier sera coupé, ou coupé en morceaux de bord de séquence. La position de coup est importante: coupé en morceaux de morceaux, il oblige le modèle à voir le sens incomplet.

### La loi de l'échelle de Chinchilla)

 pour le budget fixe $C$,以浮点运算次数(opérations de point flottant,FLOPs) Mesurer, la taille optimale du modèle $N$et la taille des données$D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

Le sens réel est que la taille du modèle et la taille du groupe de données doivent être largement élargies.

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

Llama 3 a l'intention de ne pas suivre la loi de Chinchilla. Meta a découvert que, dans le plus de données, la meilleure proportion de surcoût de formation, peut être obtenue plus adaptée à la théorie de l'inference.

```figure
l5-data-pipeline
```

## 动手实现(Cachez-le)

### 步骤 1: 文本清洗(Étapes 1: Nettoyage du texte)

Pour le projet Gutenberg, nous utilisons le texte public comme petit langage.

```python
import re

def clean_text(text):
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"[^\x20-\x7E\n]", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r" {2,}", " ", text)
    return text.strip()

def quality_filter(text, min_words=50, max_ratio_caps=0.3, max_ratio_special=0.1):
    words = text.split()
    if len(words) < min_words:
        return False
    caps_ratio = sum(1 for w in words if w.isupper()) / len(words)
    if caps_ratio > max_ratio_caps:
        return False
    special_chars = sum(1 for c in text if not c.isalnum() and not c.isspace())
    if special_chars / max(len(text), 1) > max_ratio_special:
        return False
    return True
```

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特殊字符比例高) 和过短的存储页面──仅仅这些三项检查,就能从网页抓取结果中删除大量垃圾──

### 步骤 2: MinHash 去重(Étapes 2: Déduplication de MinHash)

De la réalisation de MinHash, sans besoin de trésorerie externe, seulement utilisez `hashlib`Il y a une autre.

```python
import hashlib
from collections import defaultdict

def get_shingles(text, k=5):
    words = text.lower().split()
    if len(words) < k:
        return set()
    return {" ".join(words[i:i+k]) for i in range(len(words) - k + 1)}

def minhash_signature(shingles, num_hashes=128):
    signature = []
    for i in range(num_hashes):
        min_hash = float("inf")
        for shingle in shingles:
            h = int(hashlib.sha256(f"{i}:{shingle}".encode()).hexdigest(), 16)
            min_hash = min(min_hash, h)
        signature.append(min_hash)
    return signature

def lsh_buckets(signature, bands=16):
    rows_per_band = len(signature) // bands
    buckets = []
    for b in range(bands):
        start = b * rows_per_band
        band_data = tuple(signature[start:start + rows_per_band])
        bucket_hash = hashlib.md5(str(band_data).encode()).hexdigest()
        buckets.append((b, bucket_hash))
    return buckets

def deduplicate(documents, threshold=0.8, num_hashes=128, bands=16):
    signatures = []
    shingle_sets = []
    for doc in documents:
        shingles = get_shingles(doc)
        shingle_sets.append(shingles)
        signatures.append(minhash_signature(shingles, num_hashes))

    bucket_map = defaultdict(list)
    for doc_idx, sig in enumerate(signatures):
        for band_id, bucket_hash in lsh_buckets(sig, bands):
            bucket_map[(band_id, bucket_hash)].append(doc_idx)

    duplicate_pairs = set()
    for bucket_docs in bucket_map.values():
        if len(bucket_docs) < 2:
            continue
        for i in range(len(bucket_docs)):
            for j in range(i + 1, len(bucket_docs)):
                duplicate_pairs.add((bucket_docs[i], bucket_docs[j]))

    removed = set()
    for i, j in duplicate_pairs:
        if i in removed or j in removed:
            continue
        s1, s2 = shingle_sets[i], shingle_sets[j]
        if not s1 or not s2:
            continue
        jaccard = len(s1 & s2) / len(s1 | s2)
        if jaccard >= threshold:
            removed.add(j)

    return [doc for idx, doc in enumerate(documents) if idx not in removed], len(removed)
```

`num_hashes=128`et `bands=16`控制精确率和召回率 (→ Réponse de précision)                                                                                                                                                                                                                                                       

### 步骤 3:分词与序列打包(Étapes 3: Séquences de jetons et de paquets)

Pour le nettoyage 〜 le retrait du poids, re-envelopper la séquence de formation nécessaire.

```python
def tokenize_corpus(documents, tokenizer):
    all_tokens = []
    for doc in documents:
        tokens = tokenizer.encode(doc)
        all_tokens.extend(tokens)
        all_tokens.append(tokenizer.eos_id)
    return all_tokens

def pack_sequences(token_ids, seq_length, pad_id=0):
    sequences = []
    attention_masks = []
    for i in range(0, len(token_ids), seq_length):
        seq = token_ids[i:i + seq_length]
        mask = [1] * len(seq)
        if len(seq) < seq_length:
            pad_count = seq_length - len(seq)
            seq = seq + [pad_id] * pad_count
            mask = mask + [0] * pad_count
        sequences.append(seq)
        attention_masks.append(mask)
    return sequences, attention_masks
```

### 步骤 4: train données loaders(Étapes 4: DataLoader pour la formation)

产出随机化打包序列批次,供训循环消费──

```python
import random

class PreTrainingDataLoader:
    def __init__(self, sequences, attention_masks, batch_size, shuffle=True):
        self.sequences = sequences
        self.attention_masks = attention_masks
        self.batch_size = batch_size
        self.shuffle = shuffle

    def __len__(self):
        return (len(self.sequences) + self.batch_size - 1) // self.batch_size

    def __iter__(self):
        indices = list(range(len(self.sequences)))
        if self.shuffle:
            random.shuffle(indices)
        for start in range(0, len(indices), self.batch_size):
            batch_idx = indices[start:start + self.batch_size]
            batch_seqs = [self.sequences[i] for i in batch_idx]
            batch_masks = [self.attention_masks[i] for i in batch_idx]
            yield batch_seqs, batch_masks
```

### 步骤 5: données collectives statistiques

计算关键数字:词元总数、不同词元数、压缩比、文档长度分布──

```python
from collections import Counter

def compute_statistics(documents, token_ids, sequences, tokenizer_vocab_size):
    total_chars = sum(len(d) for d in documents)
    total_tokens = len(token_ids)
    unique_tokens = len(set(token_ids))
    compression_ratio = total_chars / total_tokens

    doc_lengths = [len(d.split()) for d in documents]
    avg_doc_length = sum(doc_lengths) / max(len(doc_lengths), 1)
    max_doc_length = max(doc_lengths) if doc_lengths else 0
    min_doc_length = min(doc_lengths) if doc_lengths else 0

    token_counts = Counter(token_ids)
    top_tokens = token_counts.most_common(10)

    non_pad_tokens = sum(sum(1 for t in seq if t != 0) for seq in sequences)
    total_positions = sum(len(seq) for seq in sequences)
    utilization = non_pad_tokens / max(total_positions, 1)

    stats = {
        "total_documents": len(documents),
        "total_characters": total_chars,
        "total_tokens": total_tokens,
        "unique_tokens": unique_tokens,
        "vocab_utilization": unique_tokens / tokenizer_vocab_size,
        "compression_ratio": compression_ratio,
        "avg_doc_length_words": avg_doc_length,
        "max_doc_length_words": max_doc_length,
        "min_doc_length_words": min_doc_length,
        "num_sequences": len(sequences),
        "sequence_utilization": utilization,
        "top_10_tokens": top_tokens,
    }
    return stats
```

Le ratio de compression est généralement réduit à environ 3 à 4 caractères par mot. Si seulement 1,5 caractères, le ratio de compression est réduit à 8 caractères, le ratio de compression est réduit à 3 caractères.

序列利用率 (sequence utilization) indique la proportion de données réelles et de frais de remplissage dans la séquence de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de frais de fra

## 实际应用(Utilisez-le)

### Avec EmbracerFace Datasets comparer avec EmbracerFace Datasets)

通过 HuggingFace's datasets 库加载同语料,比较流水线速度──

```python
from datasets import load_dataset
from transformers import AutoTokenizer

ds = load_dataset("wikitext", "wikitext-2-raw-v1", split="train")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Meta-Llama-3-8B")

import time

start = time.time()
tokenized = ds.map(
    lambda x: tokenizer(x["text"], truncation=True, max_length=2048),
    batched=True,
    num_proc=4,
)
hf_time = time.time() - start
total_tokens = sum(len(t) for t in tokenized["input_ids"])
print(f"HuggingFace: {total_tokens:,} tokens in {hf_time:.2f}s ({total_tokens/hf_time:,.0f} tokens/sec)")
```

HuggingFace 流水线底层使用Rust 分词器,并行处理四个核心上并行处理──纯Python 流水线会慢10-50倍──这就是生产团队使用编译型分词器的原因:算法相同,区别是实现语言──

## 交付成果(Envoyez-le)

Le cours est une formation de formation en langue et langue.`outputs/prompt-data-quality-checker.md`Il y a une autre.

## 练习(Les exercices)

1. **简单：**Utiliser le système d'analyse des caractères, pour nettoyer le flux d'eau, pour effectuer un examen de langue.
2. **中等：**À l'exception de MinHash 近似去重外, reutilisez SHA-256 哈希 pour réaliser un récapitulatif de la récapitulation.
3. **困难：**Construire un filtre à haute qualité basé sur la confusion ⋅ dans le texte de Wikipédia ⋅ dans le texte de formation de modèle de langage à grande échelle ⋅ dans le texte de formation de modèle de langage à grande échelle ⋅ dans le texte de confusion, en supprimant les 20% de la qualité la plus mauvaise ⋅ en utilisant le modèle de production de données ⋅ dans le cadre de la formation de données non-exécutées ⋅

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| Common Crawl | “互联网” | 每月抓取网页的非营利组织，原始数据约 250TB，是多数大语言模型训练数据的起点 |
| 最小哈希（MinHash） | “某种哈希技巧” | 用定长签名估计集合间雅卡尔相似度的技术，支持大规模近似重复检测 |
| 局部敏感哈希（Locality-Sensitive Hashing，LSH） | “局部敏感哈希” | 将相似项放进同一桶的方法，把两两比较从 $O(n^2)$ 降到近线性 |
| 序列打包（Sequence packing） | “拼接文档” | 将多份文档装入定长序列并正确设置注意力掩码，消除填充浪费 |
| Chinchilla 缩放（Chinchilla scaling） | “用更多数据训练” | 固定计算预算下，最优性能要求模型规模和训练词元数大致同比例扩展 |
| 词元繁殖率（Fertility） | “每词词元数” | 每个词的平均词元数，GPT-4 的英文为 1.3，非拉丁文字更高 |
| 数据混合（Data mixing） | “选择训练数据” | 代码、文本、数学、多语言数据之间的比例，没有公式，需实验确定 |
| 困惑度过滤器（Perplexity filter） | “质量打分” | 用小型语言模型给文档打分，高困惑度表示文本不像干净的参考数据 |
| 去重（Deduplication） | “删除副本” | 消除完全重复和近似重复文档，通常删除原始网页数据的 30-40% |
| 注意力掩码（Attention mask） | “关注哪些词元” | 防止打包序列跨文档边界计算注意力的二值掩码 |

## 延伸阅读(Profondir la lecture)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  modifier notre compréhension de la taille des données
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- 如何将 Common Crawl 过成高质量数据
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Llama 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- Pourquoi être plus lourd que vous ne le pensez ?
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- Originaire MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)- 15,6T 词元、数据混合比例、过流水线
