# 词嵌入: از零实现 Word2Vec(Word Embeddings  Word2Vec از ابتدا)

> 认识一个词,看它与谁相伴―― با استفاده از این ایده آموزش شبکه های سطح پایین,几何结构就会出现――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(مشکل)

TF-IDF 知道 `dog`و`puppy`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`dog`طبقه بندی آموزش بالا نمی تواند به طور کلی در مورد`puppy`نظرات. لیست معانی می تواند به طور موقت اصلاح شود، اما در مقابل کلمات نادر، حوزه ی صحبت و زبان های پیش بینی نشده، این روش به طور موقت به کار نمی رود.

شما نیاز به یک کلمه دارید`dog`با`puppy`در فضا با هم نزديک ميشيم`king - man + woman`. در حال سقوط`queen`نزدیک، در کنار`dog`مدل آموزش بالا نمی تواند هزینه اضافی را صرف کند`puppy`迁移部分信号――

Word2Vec به ما فضایی را به دست آورد: دو سطح شبکه عصبی٬ آموزش در مقیاس میلیون ها کلمه، منتشر شده در سال ۲۰۱۳٬ ساختار ساده و شگفت انگیز است، اما نتایج آن به شکل نوین در دهه بعدی NLP٬

## مفهوم

**分布假说（Distributional hypothesis）**(اولین,1957): شناخت یک کلمه، برای دیدن آن با چه کسی همراه است.

کلمه 2Vec دو شکل داره، از این ایده استفاده می کنه

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗户大小为2时,`cat -> (the, sat, on)`
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词――`(the, sat, on) -> cat`

跳字模型训练较慢, اما پردازش کلمات نادر وجود دارد بهتر, بنابراین تبدیل به یک انتخاب默认.

网络只有一个隐藏层(隐藏层),没有非线性──输入是单热向量在词表上(One-hot vector),输出是软max在词表上──训练后丢弃输出层,隐藏层权重就是嵌入(嵌入)──

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

 در:                                                                                                                                                                                                                                                             **负采样（Negative sampling）**به عنوان یک وظیفه دو طبقه ترجمه کنید، پیش بینی کنید که آیا کلمه زیر در این مرکز در نزدیکی کلمه قرار دارد.

```figure
word-vector-arithmetic
```

## 动手实现(بنیادش کنید)

### 步骤 1: از语料库生成训练词对(دو زوج آموزش از یک کورپوس)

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

窗内每个(中心词,上下文词)词对都是一个正正训练样本──

### 步骤 2:嵌入表(منظور های گنجانده شده)

دو تا روکت استفاده کن`W`در اینجا، این یک صفحه است که در آن قرار دارد.`W'`                                                                                                                                                                                                                                                              `W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

استفاده از کوچکترین مقدار اولیه: 10K 词表,1000 维是实际可用的规模; در آموزش,50 词 × 16 维就足以观察几何结构.

### 步骤 3:负采样目标 (هدف نمونه گیری منفی)

برای هر کلمه درست`(center, context)`, از کلمه表 به صورت`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`در موارد مثبت بالاتر، در موارد منفی پایین تر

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

关键公式是:正例词对的逻辑损失(لۆژیستیک از دست دادن،期望 sigmoid 接近 1),加上负例词对的逻辑损失(期望 sigmoid 接近 0) ・・・梯度流向两张表──完整推导见原始论文;想记牢,就用纸笔亲自推一遍──

### مرحله 4: در آموزش در یک دستگاه بازی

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

در کتابخانه های بزرگ زبان، پس از تمرین های کافی، کلمات زیر به اشتراک گذاشته شده دارای کلمات مرکزی مشابه هستند. در مواد زبان بازی، این اثر واضح نیست؛ در میلیاردها کلمه، بسیار واضح است.

### 步骤 5:类比技巧 (خدمت شبیه سازی)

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

در آموزش پیش 300d گوگل اخبار به سمت:

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`.این بخاطر اینکه مدل میدونست که کاوشینگ چیه بلکه بخاطر حجم`(king - man)`‫به عنوان یک خانوم سلطنتی ‫به دست آوردم`woman`بالا便落到王室女性对应的区域附近──

## 实际应用(استفاده کنید)

از صفر نوشتن Word2Vec برای آموزش است؛ تولید NLP استفاده `gensim`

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

در کار واقعی، شما تقریباً خود را آموزش نمی دهید Word2Vec، بلکه به صورت پیش تر آموزش می دهید.

- **GloVe**: استنفورد  پیشنهاد مشترک موجود矩阵分解 (Co-occurrence-matrix factorization) روش، ارائه 50d、100d、200d、300d 检查点,通用覆盖较好──第 04 课专门介绍 GloVe──
- **fastText**:Facebook برای Word2Vec گسترش,为字符 n 元组(کاراکتر n-گرام) تولید嵌入,通过组合子词处理词表外词──见第04 课──
- **Google News 上的预训练 Word2Vec**۳۰۰d، ۳M 词表, منتشر شده در سال ۲۰۱۳, تا امروز هنوز هم هر روز有人下载──

### 2026 سال Word2Vec  هنوز هم برنده شدن صحنه است ((وقتی Word2Vec هنوز در سال 2026) برنده می شود

-                                                                                                                                                                                                                                                               
- 类比式特征工程 (اینجنیری ویژگی های سبک انالوژی)`gender_vector = mean(man - woman pairs)` از دیگر کلمات حذف آن را می توان حاصل کرد                                                                                                                                                                                                                                                         
- 可解释性(تفسیر) ・100d 足够小, می توان با استفاده از تجزیه و تحلیل اصلی ترکیب شده است
- هر چیزی که باید در دستگاه بدون GPU اجرا شود، در صحنه های زیر قرار دارد.

### صحنه ی ناکامی Word2Vec

یک کلمه多义(پلیسمی) یک مانع است.`bank`فقط يک تار`river bank`و`financial bank`با هم استفاده کن`table`در این صفحه، یک صفحه ی الکترونیکی و یک صفحه ی فرنیچر وجود دارد.

上下文嵌入 (嵌入) 

另一个失效点是词表外(Out-of-vocabulary,OOV) مشکل`Zoomer-approved`,word2Vec 就从未见过它,也没有回归办法──快速文字 用子词组合解决这个问题 (第4 课)

## 交付成果(باده اش)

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

## تمرینات

1. **简单。**در قالب "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولیدات" در "تولید "تولید "تولید "تولید "تولید "ت "تولید "تولید "ت "تولید "ت "ت "تولید "ت "ت "تولید "ت "ت "ت "ت "ت "تولید "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت "ت`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`در غیر این صورت افزایش تعداد تمرینات یا کلمات表大小。
2. **中等。**添加高频词下采样(ذیلی نمونه گیری): 频率高于 `10^-5`احتمال نسبت به فرکانس از کلمه های تمرین به کلمه های ترک شده است.
3. **困难。**در 20 گروه خبری 语料库上训练模型، محاسبه دو محور偏差:`he - she`و`doctor - nurse` در این دو محور، به گزارش دو نوع حرفه، بیشترین تفاوت را بیان کنید

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读( ادامه مطلب)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546):负采样论文,篇幅短,易读──
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)اگر محتوای ریاضی مقاله اصلی دشوار باشد، اینجا واضح ترین راهنمایی را ارائه می دهد.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html): عملی فعال آموزش تولید تنظیم شده است
