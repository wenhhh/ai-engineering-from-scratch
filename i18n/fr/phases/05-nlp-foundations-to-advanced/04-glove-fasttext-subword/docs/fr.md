# GloVe、FastText 与子词嵌入(GloVe, FastText et les emplacements de sous-parts)

> Word2Vec pour chaque mot entraîne une intégration;GloVe pour déchiffrer la réaction actuelle;FastText pour la composition de l'intégration;BPE pour connecter à Transformer。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（从零实现 Word2Vec，Word2Vec from Scratch）
**Time:** ~45 分钟

## 问题(Le problème)

Word2Vec a laissé deux problèmes non résolus.

D'abord, une étude a été menée pour décomposer directement la matrice de co-occurrence, par exemple LSA, plutôt que pour exécuter le modèle de saut en ligne.**GloVe** Donne la réponse: pour la répartition de la matrice, choisir des pertes adaptées, on peut même rivaliser et même gagner Word2Vec, le coût d'entraînement est encore plus faible.

Deuxièmement, ces deux méthodes sont incapables de traiter les mots inédits:`Zoomer-approved`- Je suis là.`dogecoin`、 上周刚创的专名词, ainsi que les diverses formes de variations déformées des racines de rares mots**FastText**通过嵌入字符 n 元组(Character n-gram) resolver this problem:词是其组成部分之和,其中包括语素(Morpheme),因此词表外(Out-of-vocabulary,OOV)词也能获得合理的向量──

Troisième, le transformateur est apparu, le problème a changé à nouveau. La taille du tableau de classe de mots est d'environ un million d'articles, tandis que le langage réel est beaucoup plus ouvert.**字节对编码（Byte-pair encoding，BPE）**Le langage moderne est un langage qui est utilisé par les utilisateurs de langages modernes.

Le cours est suivi de trois personnes, réexplication de savoir quand choisir lequel.

## 概念(Le concept)

**GloVe（Global Vectors，全局向量）。**构建词与词的共现矩阵 `X`, parmi lesquels `X[i][j]`Prononciation `j`Dans le mot`i`Les échanges de données sont les suivants:`v_i · v_j + b_i + b_j ≈ log(X[i][j])`                                                                                                                                                                                                                                                              

**FastText。**Un mot est son caractère n 元组与整个词自身之和──`where`变为 `<wh, whe, her, ere, re>, <where>`◊ Les mots sont ceux qui composent les mots et les mots, selon la méthode de formation Word2Vec.`whereupon`) peut également être produit par un groupe de composés déjà connues.

**字节对编码（Byte-Pair Encoding，BPE）。**À partir de la liste des mots constitués de caractères ou de caractères, chaque unité adjacente de la base de données statistiques sera la plus fréquente à un seul ensemble de mots, à la répéter.`k`轮── résultat est de contenir des symboles de base`k`Suivre la suite de la suite`k + 256`个词元) 的词表:高频序列`ing`- Je suis là.`tion`- Je suis là.`the`) devenir un seul mot, rares mots se décomposer en un fragment déjà connu.

```figure
n5-subword-merge
```

## 动手实现(Cachez-le)

### GloVe:分解共现矩阵 (factualiser la matrice de co-occurrence)

```python
import numpy as np
from collections import Counter


def build_cooccurrence(docs, window=5):
    pair_counts = Counter()
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    for doc in docs:
        indexed = [vocab[t] for t in doc]
        for i, center in enumerate(indexed):
            for j in range(max(0, i - window), min(len(indexed), i + window + 1)):
                if i != j:
                    distance = abs(i - j)
                    pair_counts[(center, indexed[j])] += 1.0 / distance
    return vocab, pair_counts


def glove_train(vocab, pair_counts, dim=16, epochs=100, lr=0.05, x_max=100, alpha=0.75, seed=0):
    n = len(vocab)
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(n, dim))
    W_tilde = rng.normal(0, 0.1, size=(n, dim))
    b = np.zeros(n)
    b_tilde = np.zeros(n)

    for epoch in range(epochs):
        for (i, j), x_ij in pair_counts.items():
            weight = (x_ij / x_max) ** alpha if x_ij < x_max else 1.0
            diff = W[i] @ W_tilde[j] + b[i] + b_tilde[j] - np.log(x_ij)
            coef = weight * diff

            grad_W_i = coef * W_tilde[j]
            grad_W_tilde_j = coef * W[i]
            W[i] -= lr * grad_W_i
            W_tilde[j] -= lr * grad_W_tilde_j
            b[i] -= lr * coef
            b_tilde[j] -= lr * coef

    return W + W_tilde
```

Il y a deux parties clés à expliquer.`f(x) = (x/x_max)^alpha`降低极高频词对(如 `(the, and)`Il est possible de les utiliser pour les autres.`W`(centre de mots)`W_tilde`(上下文) 两张表之和──将两者相加是已发表的技巧,往往优于只使用其中一个表──

### FastText:感知子词的嵌入 (enregistrements de sous-parts)

```python
def char_ngrams(word, n_min=3, n_max=6):
    wrapped = f"<{word}>"
    grams = {wrapped}
    for n in range(n_min, n_max + 1):
        for i in range(len(wrapped) - n + 1):
            grams.add(wrapped[i:i + n])
    return grams
```

```python
>>> char_ngrams("where")
{'<where>', '<wh', 'whe', 'her', 'ere', 're>', '<whe', 'wher', 'here', 'ere>', '<wher', 'where', 'here>'}
```

Chaque mot est représenté par son n' 元组集合, généralement de 3 à 6 caractères.

```python
def fasttext_vector(word, ngram_table):
    grams = char_ngrams(word)
    vecs = [ngram_table[g] for g in grams if g in ngram_table]
    if not vecs:
        return None
    return np.sum(vecs, axis=0)
```

Pour les mots non connus, tant qu'une partie d'entre eux n'est connue, on peut encore générer des états.`whereupon`Avec `where`Partage`<wh`- Je suis là.`her`- Je suis là.`ere`et `<where`Alors, les deux sont proches de l'espace.

### BPE: apprendre子词表 (voir le vocabulaire du sous-mot)

```python
def learn_bpe(corpus, k_merges):
    vocab = Counter()
    for word, freq in corpus.items():
        tokens = tuple(word) + ("</w>",)
        vocab[tokens] = freq

    merges = []
    for _ in range(k_merges):
        pair_freq = Counter()
        for tokens, freq in vocab.items():
            for a, b in zip(tokens, tokens[1:]):
                pair_freq[(a, b)] += freq
        if not pair_freq:
            break
        best = pair_freq.most_common(1)[0][0]
        merges.append(best)

        new_vocab = Counter()
        for tokens, freq in vocab.items():
            new_tokens = []
            i = 0
            while i < len(tokens):
                if i + 1 < len(tokens) and (tokens[i], tokens[i + 1]) == best:
                    new_tokens.append(tokens[i] + tokens[i + 1])
                    i += 2
                else:
                    new_tokens.append(tokens[i])
                    i += 1
            new_vocab[tuple(new_tokens)] = freq
        vocab = new_vocab
    return merges


def apply_bpe(word, merges):
    tokens = list(word) + ["</w>"]
    for a, b in merges:
        new_tokens = []
        i = 0
        while i < len(tokens):
            if i + 1 < len(tokens) and tokens[i] == a and tokens[i + 1] == b:
                new_tokens.append(a + b)
                i += 2
            else:
                new_tokens.append(tokens[i])
                i += 1
        tokens = new_tokens
    return tokens
```

```python
>>> corpus = Counter({"low": 5, "lower": 2, "newest": 6, "widest": 3})
>>> merges = learn_bpe(corpus, k_merges=10)
>>> apply_bpe("lowest", merges)
['low', 'est</w>']
```

La première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois que la première fois la première fois que la première fois la première fois que la première fois la première fois la première fois que la première fois la première fois la première fois la première fois que la première fois la première fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la plus fréquence la plus fréquente la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la plus fréquente la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la fois la plus fréquence la plus fréquente la plus fréquente la plus fréquente la plus fréquente la plus fréquente la plus fréquente`low`- Je suis là.`est`- Je suis là.`tion`) deviendra un seul mot, les rares mots seront clairement décomposés.

实际 GPT / BERT / T5 分词器学习 30k-100k 次合并──结果是任意文本都能被转换为长度有界的已知 ID 序列,不再出现词表外词──

## 实际应用(Utilisez-le)

En pratique, vous faites peu de vous-même ces modèles, mais vous chargez un pré-entraînement.

```python
import fasttext.util
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
print(ft.get_word_vector("whereupon").shape)
print(ft.get_word_vector("zoomerapproved").shape)
```

Dans le Transformer 时代, BPE 式子词分词可这样使用:

```python
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("gpt2")
print(tok.tokenize("unbelievably tokenized"))
```

```
['un', 'bel', 'iev', 'ably', 'Ġtoken', 'ized']
```

`Ġ`Il est également connu pour être un instrument de référence dans la musique, comme le mot "B" ou "B" (B).

### 何時選擇哪一种 (Quand choisir lequel)

| 场景 | 选择 |
|-----------|------|
| 需要预训练通用词向量，不要求容忍词表外词 | GloVe 300d |
| 需要预训练通用词向量，必须处理拼写错误、新造词或形态丰富的语言 | FastText |
| 任何要输入 Transformer 的内容，无论训练还是推理 | 使用模型配套分词器，绝不替换。 |
| 从零训练自己的语言模型 | 先在语料库上训练 BPE 或 SentencePiece 分词器 |
| 使用线性模型的生产文本分类 | 仍然选择 TF-IDF，见第 02 课。 |

## 交付成果(Envoyez-le)

保存为 `outputs/skill-embeddings-picker.md`- Le numéro de la liste:

```markdown
---
name: tokenizer-picker
description: 为新的语言模型或文本流水线选择分词（Tokenization）方法。
version: 1.0.0
phase: 5
lesson: 04
tags: [nlp, tokenization, embeddings]
---

根据任务和数据集描述，输出：

1. 分词策略（词级、BPE、WordPiece、SentencePiece、字节级），用一句话说明原因。
2. 目标词表大小，例如纯英语语言模型为 32k，多语言为 64k-100k。
3. 库调用及精确的训练命令，给出库名并列出参数。
4. 一个可复现性陷阱。分词器与模型不匹配是最常见的静默生产缺陷，应指出哪一对必须配套使用。

用户微调（Fine-tuning）预训练 LLM 时，拒绝推荐训练自定义分词器。拒绝为任何面向生产推理的模型推荐词级分词。指出非英语或多书写系统语料库需要带字节回退（Byte fallback）的 SentencePiece。
```

## 练习(Les exercices)

1. **简单。**运行  référencement`char_ngrams("playing")`et `char_ngrams("played")`, calculé deux n 元组集合的Jaccard 重叠度──你应看到大量共享片段(`pla`- Je suis là.`lay`- Je suis là.`play`), c'est la raison pour laquelle le FastText peut être efficacement déplacé entre les différents modèles de texte.
2. **中等。**扩展 `learn_bpe`Pour suivre le nombre de mots, il faut tracer le nombre de mots correspondant à chaque mot.
3. **困难。**Dans Shakespeare, on apprend à lire un ensemble de 1 000 mots de BPE.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 共现矩阵（Co-occurrence matrix） | 词与词的频率表 | `X[i][j]` = 词 `j` 在词 `i` 周围窗口内出现的频率。 |
| 子词（Subword） | 词的一部分 | 字符 n 元组（FastText），或学习得到的词元（BPE/WordPiece/SentencePiece）。 |
| 字节对编码（BPE） | 字节对编码 | 迭代合并最高频的相邻单元对，直到词表达到目标大小。 |
| 词表外（OOV） | 不在词表中 | 模型从未见过的词。Word2Vec/GloVe 无法处理，FastText 和 BPE 可以。 |
| 字节级 BPE（Byte-level BPE） | 在原始字节上执行 BPE | GPT-2 的方案。词表从 256 个字节开始，因此不会有词表外输入。 |

## 延伸阅读(Profondir la lecture)

- [Pennington、Socher、Manning（2014）：GloVe，用于词表示的全局向量（Global Vectors for Word Representation）](https://nlp.stanford.edu/pubs/glove.pdf):GloVe 论文,共七页, jusqu'à présent toujours la meilleure recommandation de la fonction de perte.
- [Bojanowski 等（2017）：用子词信息丰富词向量（Enriching Word Vectors with Subword Information）](https://arxiv.org/abs/1607.04606)Le texte rapide
- [Sennrich、Haddow、Birch（2016）：使用子词单元进行稀有词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):将 BPE 引入现代 NLP 的论文──
- [Hugging Face 分词器概览（Tokenizer summary）](https://huggingface.co/docs/transformers/tokenizer_summary):BPE、WordPiece 和 SentencePiece dans les applications réelles
