# 词嵌入:从零实现 Word2Vec(Word Embeddings  Word2Vec من الصفر)

> 認識一字, 看到它与谁相伴──用这个想法训练浅层网络,几何结构就会涌现──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## مشكلة (المشكلة)

TF-IDF  知道 `dog`和 `puppy`هو كلمة مختلفة، ولكن لا أعرف معناها تقرب.`dog`لا يمكن أن يتم توحيد التدريبات`puppy`تعليقات. يمكن تعويضها لفترة، ولكن في مواجهة الكلمات النادرة.

أنت بحاجة إلى طريقة للتعبير، لجعلها`dog`مع`puppy`في الفضاء تقترب من بعضها البعض، حتى `king - man + woman`-أقف في`queen`قرب، جعل في`dog`النموذج الذي تم تدريبه لا يتكلف ثمنًا إضافيًا`puppy`迁移部分信号──

Word2Vec أعطى لنا مساحة مثل: شبكة عصبية مزدوجة تدريب على نطاق مليارات الكلمات، نشرت في عام 2013.

## مفهوم (المفهوم)

**分布假说（Distributional hypothesis）**(أول، 1957): عرف كلمة، لترى من يرافقها.

كلمة2Vec هناك نوعان من الأشكال، كلنا نستخدم هذه الفكرة.

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗口大小为2 时,`cat -> (the, sat, on)`.
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词――`(the, sat, on) -> cat`.

跳字模型训练较慢,但处理稀有词更好,因此成为默认选择──

网络只有层藏️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

 في: لـ 100k 个词计算软max 成本高得难以承受──Word2Vec استخدام**负采样（Negative sampling）**تحويلها إلى قسم ثانوي من المهام، التنبؤ هل هذا العبارة التالية على هذا المركز كلمة قريبة── كل كلمة تدريب على مجرد استنتاج عدد قليل من غير المشتركة من الكلمات السلبية، بدلا من حساب لغة كاملة表软max────

```figure
word-vector-arithmetic
```

## 动手实现(بنيها)

### 步骤 1: from语料库生成训练词对(تدريب الأزواج من الجسم)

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

窗口内每个(中心词,上下文词) كلمة对都是正正训练样本──

### 步骤 2:嵌入表(جداول إضافة)

استخدمين:`W`يَعْنِيَةَ التركيزِ، وَهُوَ التركيزِ النهائيِ.`W'`هو على أسفل الكلمات، عادة ما يتم التخلي عنها، أحيانا مع`W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

استخدام 幅小随机值初始化──10k 词表、100 维是实际可用规模; 在教学中,50 词 × 16 维就足以观察几何结构──

### 步骤 3:负采样目标 (هدف أخذ العينات السلبي)

لكل كلمة صحيحة`(center, context)`, من كلمة表随机采样`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`في الحالات الصحية أعلى، في الحالات السلبية أقل.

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

关键公式是:正例词对的逻辑损失((خسارة منطقية، توقعات sigmoid 接近 1),加上负例词对的逻辑损失( توقعات sigmoid 接近 0) ・・・梯度流向两张表──完整推导见原始论文;想记牢,就用纸笔亲自推一遍──

### الخطوة الرابعة: تدريب على اللعبة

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

بعد تدريب طويل في المكتبات الكبيرة، يكون هناك تركيبات مركزية مشابهة في الكلمات المشتركة. في المواد اللعبية، لا يظهر هذا التأثير. في مليارات الكلمات، يبدو واضحًا للغاية.

### الخطوة 5:类比技巧 (حيلة التشابه)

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

في التدريب المقبل 300d أخبار جوجل إلى:

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`ليس لأن النموذج يعرف ما هو المكتب، بل لأن الكمية`(king - man)`لقد تمكننا من التعرف على صفات مثل العائلة الملكية`woman`على متن غرفة النساء المقتربين

## 实际应用(استعمل ذلك)

من كتابة Word2Vec هو لتعليمها؛ إنتاج NLP استخدام `gensim`.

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

في العمل العملي، أنت تقريبا لن تدرب نفسك Word2Vec، بل تحميل التدريبات المسبقة إلى النطاق.

- **GloVe**: ستانفورد  طرحت طريقة تحليل الموجات المشتركة المشتركة، وتقديم 50d、100d、200d、300d  نقطة فحص،
- **fastText**فيسبوك على Word2Vec التوسع، والتي تمتلكها في صفحة:
- **Google News 上的预训练 Word2Vec**:300d,3M 词表, نشرت في 2013 , حتى الآن لا يزال هناك شخص ينزل كل يوم

### 2026 سنة Word2Vec 仍然胜出的场景(عندما Word2Vec لا يزال يفوز في 2026)

- في مجال الاختبار الخاص في مجال الجهاز المكتبية على جهاز الكمبيوتر المكتبية، يمكنك الحصول على حجم خاص غير قابل للاستيعاب من النموذج العام.
- 类比式特征工程 ((هندسة الميزات في نمط التناظر)`gender_vector = mean(man - woman pairs)`                                                                                                                                                                                                                                                              
- 可解释性(تفسير) ――100d 足足小, يمكن استخدام التحليل المكون الرئيسي (PCA) أو t-SNE 绘图,实际看的形成──
- أي شيء يجب أن يُشغّل على جهاز بدون جيبو.

### حالة فشل Word2Vec

一词多义(多义) هي عائق`bank`فقط حركة واحدة`river bank`和 `financial bank`مع استخدامها.`table`المعدات الإلكترونية والعلبة المشتركة هي أيضاً مجموعة واحدة.

上下文嵌入(التركيب السياقي) ، بما في ذلك ELMo、BERT وآخر مختلف Transformer، من خلال كل ظهور من الكلمات حولها على نطاق مختلف من الموجات حل هذه المشكلة.

另一个失效点是词表外(خارج المفردات،OOV) مشكلة`Zoomer-approved`,Word2Vec 就从未见过它,也没有回归方式──快速文字 用子词组合解决这个问题 (第4 课) ──

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في قاعدة بيانات صغيرة ((20 عبارات عن القط الكلب) على عمل تدريب دورة`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`؛ وإلا زيادة عدد الجولات التدريبية أو الكلمات表大小。
2. **中等。**添加高频词下采样(تعيين فرعي):`10^-5`تعادل احتمالية تعادل تعدد الكلمات من كلمة تدريب على تركها.
3. **困难。**في 20 مجموعة أخبار 语料库上训练模型، حساب اثنين من الاختلافات:`he - she`和 `doctor - nurse`إذا تم إلقاء الصفحة المهنية على هذين المحاورين، فمن الممكن أن يكون هناك أكبر اختلاف في الفوارق المهنية.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读(تعالي القراءة)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546):负采样论文,篇幅短,易读──
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)إذا كان المحتوى الرياضي في المقالة الأصلية صعب القراءة، فهنا يقدم أفضل دليل على الدرجة.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html): عملية فعالة التدريب على الإنتاج
