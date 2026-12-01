# 词嵌入:从零实现 Word2Vec(Word Embeddings  Word2Vec स्क्रैच से)

> 認識一詞, इसे देखने के लिए किसके साथ साथ साथ है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(प्रश्न)

TF-IDF 知道 `dog`和 `puppy`है अलग शब्द, लेकिन उनके अर्थ को पता नहीं है निकट.`dog`उपरोक्त प्रशिक्षण के वर्गीकरण के बारे में व्यापक रूप से नहीं हो सकता है`puppy`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

तुम एक अभिव्यक्ति की जरूरत है, करने के लिए `dog``puppy`अंतरिक्ष में एक दूसरे के करीब, ताकि `king - man + woman`落在 `queen`附近,使在 `dog`उपरोक्त प्रशिक्षण के मॉडल पर अतिरिक्त लागत नहीं लग सकती है।`puppy`迁移部分信号──

Word2Vec ने हमें इस तरह की जगह दीः दो स्तरीय तंत्रिका नेटवर्क, मिलियन शब्द के आकार का प्रशिक्षण, 2013 में प्रकाशित किया गया।

## 概念(कन्सेप्ट)

**分布假说（Distributional hypothesis）**(पहला, 1957): पहचान एक शब्द, इसे देखने के लिए किसके साथ साथ है। यदि दो शब्द समान रूप से उपरोक्त में दिखाई देते हैं, तो उनका अर्थ भी समान हो सकता है।

Word2Vec के दो रूप हैं, हम इस विचार का उपयोग करते हैं।

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗口大小为2 时,`cat -> (the, sat, on)`
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词──`(the, sat, on) -> cat`

跳字模型 प्रशिक्षण धीमा है, लेकिन दुर्लभ शब्द को बेहतर ढंग से संभालता है, इसलिए यह एक आदर्श विकल्प बन जाता है।

网络只有一个隐藏层(隐藏层),没有非线性──输入是词表上的独热向量(一个热向量(一个热向量),输出是词表上的软max──训练后丢弃输出层,隐藏层权重就是嵌入(嵌入)。

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

 अवधेयः 100k 个词计算软max के लिए लागत उच्च है**负采样（Negative sampling）**इसे दो प्रकार के कार्य में अनुवाद करना, पूर्वानुमान करना इस उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप उप

```figure
word-vector-arithmetic
```

## 动手实现(यह निर्माण)

### 步骤 1: from语料库生成训练词对(एक कोरपस से प्रशिक्षण जोड़े से)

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

窗口内每个(中心词,上下文词) शब्द对都是一个正正训练样本──

### 步骤 2:嵌入表(इम्बेडिंग टेबल)

दो रॉक का उपयोग करेंः`W`यानि, अंतिम रूप से संरक्षित किया गया;`W'`                                                                                                                                                                                                                                                              `W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

प्रयोग लघु के साथ प्रारम्भिककरण ः १०,००० शब्द表, १०० 维= वास्तविक उपयोग योग्य आकार; शिक्षण में, ५० 个词 × १६ 维= पर्याप्त है

### 步骤 3:负采样目标 (निगेटिव नमूना लेने का उद्देश्य)

प्रत्येक सही शब्द के लिए`(center, context)`, से शब्द表随机采样 `k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`सकारात्मक मामलों में उच्च, नकारात्मक मामलों में निम्न।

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

关键公式是:正例词对的逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失; 逻辑损失;  逻辑损失;                                                                                                   

### 步骤 4:在玩具语料库上训练 (खेल के शरीर पर प्रशिक्षण)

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

बड़े भाषी भंडार में पर्याप्त प्रशिक्षण के बाद, साझा करने वाले निम्न में समान केंद्रीय शब्द सम्मिलित होंगे।

### 步骤 5:类比技巧(अनुरूपण चाल)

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

300 डी गूगल समाचार के लिए प्रशिक्षण में वृद्धि

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`यह इसलिए नहीं है क्योंकि मॉडल जानता है कि शाही घर क्या है, बल्कि इसलिए है कि वेक्टर`(king - man)` शाही घर की तरह गुणों को पकड़ लिया, जोड़ा `woman`ऊपर से गिर पड़ते हैं

## 实际应用(इसे उपयोग करें)

Word2Vec का प्रयोग NLP का उत्पादन करने के लिए किया जाता है।`gensim`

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

实际工作中, आप लगभग स्वयं को वर्ड2Vec प्रशिक्षण नहीं देंगे, बल्कि प्री ट्रेनिंग वेटमेंट को डाउनलोड करेंगे।

- **GloVe**स्टैनफोर्ड  ने प्रस्तावित साझा वर्तमान矩阵分解 (Co-occurrence-matrix factorization) विधि, प्रदान 50d、100d、200d、300d 检查点,通用覆盖较好──第 04 课专门介绍 GloVe──
- **fastText**:Facebook के लिए Word2Vec का विस्तार, के लिए字符 n 元组(वर्ण n-ग्राम) उत्पन्न嵌入, के माध्यम से组合子词处理词表外词──见第 04 课──
- **Google News 上的预训练 Word2Vec**: 300d,3M 词表, प्रकाशित 2013 साल, आज भी हर दिन कोई डाउनलोड करता है

### 2026 साल Word2Vec 仍然胜出的场景(जब Word2Vec अभी भी 2026 में जीतता है)

- 轻量领域专业检查――笔记本电脑上使用医学摘要训练一小时,就能获得通用模型无法捕捉的专业向量――
- 类比式特征工程 (अनुरूप शैली की सुविधा इंजीनियरिंग)`gender_vector = mean(man - woman pairs)` अन्य शब्दों से इसे घटाकर, लिंग के मध्यस्थता के आधार पर प्राप्त किया जा सकता है इक्विटी रिसर्च अभी भी इस पद्धति का उपयोग कर रही है
- 可解释性(अनुवादनीयता) ⋅100d 足足小, मुख्य घटक विश्लेषण (PCA) या t-SNE 绘图, वास्तविक रूप से देखें的形成──
- 任何必须在无GPU的设备端运行推理的场景──Word2Vec 搜索只需读一行──

### Word2Vec के विफलता का दृश्य(जहां Word2Vec विफलता)

एक शब्द多义(बहुलता) है बाधा──`bank`केवल एक ही तरंग,`river bank`和 `financial bank`साथ में इसका उपयोग करें`table`इलेक्ट्रॉनिक तालिका और उपकरण का अर्थ एक तरंग से भी मिलता है।

ऊपर नीचे दिए गए शब्दों में सम्मिलित होने वाली विभिन्न प्रकार की समस्याएं हल की गई हैं। वर्ड2वीईसी से लेकर बीईटी के उत्थान तक, यह स्थिति से लेकर ऊपर की संस्कृति तक है।

另一个失效点是词表外(Out-of-vocabulary,OOV) समस्या──如果训练数据没有 `Zoomer-approved`,Word2Vec 就从未见过它,也没有回归办法──快速文字 用子词组合解决这个问题 (第4 课)

## 交付成果(जहाज यह)

保存为 `outputs/skill-embedding-probe.md`:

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

## 练习(अनुশীলन)

1. **简单。**                                                                                                                                                                                                                                                              `nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`; अन्यथा प्रशिक्षण चक्रों की संख्या या शब्द表大小── बढ़ाएं।
2. **中等。**添加高频词下采样(उप नमूनाकरण): आवृत्ति高于 `10^-5`शब्द की संख्या, इसकी आवृत्ति के अनुपात में होने की संभावना को प्रशिक्षण शब्द से बीच में छोड़ दिया गया है।
3. **困难。**20 न्यूजग्रुप में दो भिन्नताएँ गणना करें`he - she`和 `doctor - nurse` इन दो अक्षों पर व्यावसायिक शब्दों को प्रक्षेपित करके, रिपोर्ट करें कि किस पेशे में अंतर सबसे अधिक है इस प्रकार की खोज न्यायसंगतता शोधकर्ताओं द्वारा उपयोग की जाने वाली विधि है

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读( आगे पढ़ना)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546):负采样论文,篇幅短,易读──
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)यदि मूल लेख की गणित सामग्री को पढ़ना कठिन है, तो यहां सबसे स्पष्ट डिग्री का मार्गदर्शन प्रदान किया जाता है।
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html): वास्तविक प्रभावी उत्पादन प्रशिक्षण सेटअप
