# 词嵌入: de零实现 Word2Vec(Inpégements de mots  Word2Vec depuis le début)

> 認識一詞,看它與誰相伴──用這個想法訓練浅層網,几何結構就會出現──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(Le problème)

TF-IDF  知道 `dog`et `puppy`C'est un mot différent, mais je ne sais pas ce qu'il signifie.`dog`Le classement des hauts formateurs ne peut pas être généralisé en termes de`puppy`Les termes de la liste peuvent être temporairement réparés, mais face à des termes rares, des langages de la région et des langues inattendues, cette méthode ne fonctionnera pas.

Tu as besoin d'un signe, faire`dog`Avec `puppy`Dans l'espace, nous nous rapprochons, pour que`king - man + woman`Je suis tombé`queen`- Je suis là.`dog`Le modèle de formation supérieure ne peut pas être dépensé en plus.`puppy`迁移部分信号──

Word2Vec nous a donné un espace comme celui-ci: un entraînement à la taille de deux niveaux de réseaux neuraux, publié en 2013[6]. L'architecture est simplement incroyable, mais ses résultats ont remodelé la PNL de la décennie suivante[6].

## 概念(Le concept)

**分布假说（Distributional hypothesis）**(First, 1957):                                                                                                                                                                                                                                                           

Word2Vec a deux formes, tout le monde utilise cette idée.

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗大小为2 时,`cat -> (the, sat, on)`Il y a une autre.
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词──`(the, sat, on) -> cat`Il y a une autre.

Le modèle de saut est plus lent, mais il est plus facile de traiter les rares mots.

网络只有一个隐藏层(Hidden layer),没有非线性──输入是词表上的独热向量(One-hot vector),输出是词表上的软max──训练后丢弃输出层,隐藏层权重就是嵌入(Embedding)──

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

                                                                                                                                                                                                                                                              **负采样（Negative sampling）**Pour le traduire en tâches de classe 2, prévoir si le mot suivant est présent dans le centre de l'objet.

```figure
word-vector-arithmetic
```

## 动手实现(Cachez-le)

### 步骤 1: From语料库生成训练词对(Les paires de formation d'un corpus)

```python
def skipgram_pairs(docs, window=2):
    pairs = []
    for doc in docs:
        for i, center in enumerate(doc):
            for j in range(max(0, i - window), min(len(doc), i + window + 1)):
                if i == j:
                    continue
                pairs.append((center, doc[j]))
    return pairs
```

```python
>>> skipgram_pairs([["the", "cat", "sat", "on", "mat"]], window=2)
[('the', 'cat'), ('the', 'sat'),
 ('cat', 'the'), ('cat', 'sat'), ('cat', 'on'),
 ('sat', 'the'), ('sat', 'cat'), ('sat', 'on'), ('sat', 'mat'),
 ...]
```

Le mot "centre" est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un mot qui est un autre.

### 步骤 2: les tables de mise en place

Utilisez deux réactions:`W`est le centre des mots emplacés, est le tableau de conservation finale;`W'`est sur la liste des mots, généralement abandonné, parfois avec`W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

Utilisation de la petite taille à la première étape: 10 000 mots, 100 dimensions sont des dimensions réelles disponibles; en cours, 50 mots × 16 dimensions suffisent à observer la structure géographique.

### 步骤 3: objectif de l'échantillonnage négatif)

Pour chaque mot de passe`(center, context)`, du mot à la lettre`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`Dans le cas positif, plus élevé, dans le cas négatif, moins élevé.

```python
def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20, 20)))


def train_pair(W, W_prime, center_idx, context_idx, negative_indices, lr):
    v_c = W[center_idx]
    u_pos = W_prime[context_idx]
    u_negs = W_prime[negative_indices]

    pos_score = sigmoid(v_c @ u_pos)
    neg_scores = sigmoid(u_negs @ v_c)

    grad_center = (pos_score - 1) * u_pos
    for i, u in enumerate(u_negs):
        grad_center += neg_scores[i] * u

    W[context_idx] = W[context_idx]
    W_prime[context_idx] -= lr * (pos_score - 1) * v_c
    for i, neg_idx in enumerate(negative_indices):
        W_prime[neg_idx] -= lr * neg_scores[i] * v_c
    W[center_idx] -= lr * grad_center
```

关键公式是:正例词对的逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 负例; 负例; 负例; 负数; 负数; 负数; 负数; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负; 负;

### 步骤 4: entraînement dans le jeu

```python
def train(docs, dim=16, window=2, k_neg=5, epochs=100, lr=0.05, seed=0):
    vocab = build_vocab(docs)
    vocab_size = len(vocab)
    rng = np.random.default_rng(seed)
    W, W_prime = init_embeddings(vocab_size, dim, seed=seed)
    pairs = skipgram_pairs(docs, window=window)

    for epoch in range(epochs):
        rng.shuffle(pairs)
        for center, context in pairs:
            c_idx = vocab[center]
            ctx_idx = vocab[context]
            negs = rng.integers(0, vocab_size, size=k_neg)
            negs = [n for n in negs if n != ctx_idx and n != c_idx]
            train_pair(W, W_prime, c_idx, ctx_idx, negs, lr)
    return vocab, W
```

Après avoir été formés sur de grandes bases de langage, les mots de partage des textes suivants auront des emplacements de mots centraux similaires.

### 步骤 5: la ruse de l'analogie)

```python
def nearest(vocab, W, target_vec, topk=5, exclude=None):
    exclude = exclude or set()
    inv_vocab = {i: w for w, i in vocab.items()}
    norms = np.linalg.norm(W, axis=1, keepdims=True) + 1e-9
    W_norm = W / norms
    target = target_vec / (np.linalg.norm(target_vec) + 1e-9)
    sims = W_norm @ target
    order = np.argsort(-sims)
    out = []
    for i in order:
        if i in exclude:
            continue
        out.append((inv_vocab[i], float(sims[i])))
        if len(out) == topk:
            break
    return out


def analogy(vocab, W, a, b, c, topk=5):
    v = W[vocab[b]] - W[vocab[a]] + W[vocab[c]]
    return nearest(vocab, W, v, topk=topk, exclude={vocab[a], vocab[b], vocab[c]})
```

Dans le pré-entraînement de 300d Google News

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`Ce n'est pas parce que le modèle sait ce qu'est la salle, mais parce que le volume.`(king - man)`Il a pris des qualités similaires à celles de la maison royale.`woman`À proximité de la région où les femmes de la chambre royale se trouvent.

## 实际应用(Utilisez-le)

De l'écriture à la conception Word2Vec est pour l'enseignement; produire la PNL utilisation `gensim`Il y a une autre.

```python
from gensim.models import Word2Vec

sentences = [
    ["the", "cat", "sat", "on", "the", "mat"],
    ["the", "dog", "ran", "across", "the", "room"],
]

model = Word2Vec(
    sentences,
    vector_size=100,
    window=5,
    min_count=1,
    sg=1,
    negative=5,
    workers=4,
    epochs=30,
)

print(model.wv["cat"])
print(model.wv.most_similar("cat", topn=3))
```

Œuvre pratique, vous ne pratiquement pas vous entraîner Word2Vec, mais télécharger le pré-entraînement à la main.

- **GloVe**Le système de calcul de la co-occurrence-matrice est un système de calcul de la co-occurrence-matrice.
- **fastText**Le code de la page d'accueil est le code de la page d'accueil de Word2Vec.
- **Google News 上的预训练 Word2Vec**Le nombre de téléchargements est de 300 000 personnes.

### 2026 année Word2Vec  encore gagner 场景(Quand Word2Vec encore gagner en 2026)

- En une heure de formation en résumé médical sur ordinateur portable, on peut obtenir des volumes spéciaux généraux que le modèle général ne peut pas capturer.
- 类比式特征工程 (ingénierie des caractéristiques à la manière d'une analogie)`gender_vector = mean(man - woman pairs)`                                                                                                                                                                                                                                                              
- 可解释性(Interpretability)──100d 足足小, peut être utilisé pour l'analyse des principaux composants (PCA) ou t-SNE 绘图, voir réellement的形成──
- Tout ce qui doit être utilisé sur un appareil sans GPU est une expérience.

### Word2Vec's failure scene (où Word2Vec échoue)

Un mot pour dire que la polysémie est un obstacle.`bank`Il n'y a qu'une seule quantité,`river bank`et `financial bank`Je l'utilise.`table`Les tableaux électroniques et les meubles ont également un seul mot de passe.

La mise en place de la version de texte de la version de texte de la version de texte de la version de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte de texte

另一个失效点是词表外(Out-of-vocabulary,OOV) problème──如果训练数据没有 `Zoomer-approved`Le mot2Vec, comme je ne l'ai jamais vu, n'a pas de moyen de revenir en arrière.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-embedding-probe.md`- Le numéro de la liste:

```markdown
---
name: embedding-probe
description: 检查 word2vec 模型，执行类比（Analogy）、查找邻居并诊断质量。
version: 1.0.0
phase: 5
lesson: 03
tags: [nlp, embeddings, debugging]
---

你探查训练好的词嵌入，验证它们能否正常工作。给定 `gensim.models.KeyedVectors` 对象和词表，执行：

1. 三项经典类比测试：`king : man :: queen : woman`、`paris : france :: tokyo : japan`、`walking : walked :: swimming : ?`。报告排名第 1 的结果及其余弦值。
2. 对用户提供的领域专用词执行五项最近邻（Nearest-neighbor）测试，打印前 5 个邻居及其余弦值。
3. 一项对称性检查：在浮点精度范围内满足 `similarity(a, b) == similarity(b, a)`。
4. 一项退化检查：若任意嵌入的范数（Norm）低于 0.01 或高于 100，说明模型有训练缺陷，应标记出来。

拒绝仅凭类比准确率就判定模型良好。类比基准可以被针对性优化，且不能迁移到下游任务。建议结合内在评估（Intrinsic evaluation）与下游评估（Downstream evaluation）。
```

## 练习(Les exercices)

1. **简单。**Dans le micro-type de la bibliothèque de la langue, 20 phrases sur les chats et les chiens)`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`; sinon augmenter le nombre de tours de formation ou la taille de la phrase.
2. **中等。**添加高频词下采样(Subéchantillonnage): fréquence élevée`10^-5`Les résultats de la formation sont les résultats de la formation et de la formation.
3. **困难。**Dans 20 groupes de nouvelles 语料库上训练模型, calculer deux axes de parité:`he - she`et `doctor - nurse` Pour les deux axes, les résultats des recherches sont les plus courants.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读(Profondir la lecture)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546)Le texte est très simple à lire.
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)Si le contenu mathématique de l'article original est difficile à lire, il fournit ici les indications les plus claires.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html)La production de produits de haute qualité est un processus de production efficace.
