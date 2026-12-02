# Từ từ: từ零实现 Word2Vec(Word Embeddings  Word2Vec từ Scratch)

> 认识一个词, để xem nó với ai đi kèm.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(Vấn đề)

TF-IDF 知道 `dog`和 `puppy`là những từ khác nhau, nhưng không biết chúng có nghĩa gần.`dog`Các phân loại trên không thể được phổ biến về`puppy`Các từ ngữ có thể được khắc phục tạm thời, nhưng đối với các từ hiếm, ngôn ngữ không được dự đoán, phương pháp này sẽ không hiệu quả.

Bạn cần một cách biểu diễn, để `dog`Với`puppy`Trong không gian gần nhau, để `king - man + woman`落在 `queen`附近,使在 `dog`Mô hình trên được đào tạo không phải chi phí phụ`puppy`迁移部分信号――

Word2Vec đã cho chúng ta không gian như thế này: hai tầng mạng thần kinh, một bài tập quy mô hàng triệu từ, được xuất bản vào năm 2013.

## 概念(The Concept)

**分布假说（Distributional hypothesis）**(Tất cả là 1957): nhận biết một từ, để xem nó với ai đi kèm.

Word2Vec có hai hình thức, tất cả sử dụng ý tưởng này.

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗户大小为2 时,`cat -> (the, sat, on)`
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词――`(the, sat, on) -> cat`

跳字模型训练较慢, nhưng xử lý từ hiếm có tốt hơn, do đó trở thành một lựa chọn默认.

网络只有一个隐藏层(Hidden layer),没有非线性──输入是词表上的独热向量(One-hot vector),输出是词表上的软max──训练后丢弃输出层,隐藏层权重就是嵌入(Embedding)──

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

                                                                                                                                                                                                                                                              **负采样（Negative sampling）**Để chuyển đổi thành nhiệm vụ phân loại hai, dự đoán trên đây là từ dưới đây có xuất hiện ở đây từ trung tâm gần đây── mỗi từ đào tạo chỉ dùng cho một số lượng nhỏ không chung hiện tại từ tiêu cực, thay vì tính toán cho toàn bộ từ表 mềm tối đa──

```figure
word-vector-arithmetic
```

## 动手实现(Construit It)

### 步骤 1: từ语料库生成训练词对(Tập huấn cặp từ một tập hợp)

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

窗口内每个(中心词,上下文词)词对都是一个正正训练样本──

### 步骤 2:嵌入表(Tảng nhúng)

Sử dụng hai mô hình:`W`là một biểu tượng của từ "trọng tâm", cũng như biểu tượng "trọng giữ cuối cùng";`W'`là trên, thường bị bỏ rơi, đôi khi với`W`取平均──

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

Sử dụng nhỏ tự nhiên bắt đầu hóa: 10k 词表,10k 维是实际可用规模; trong học tập, 50 词 × 16 维就足以观察几何结构.

### 步骤 3:负采样目标(Negative sampling objective)

Đối với mỗi chữ đúng`(center, context)`, Từ từ biểu diễn theo cách thức`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`Trong trường hợp hợp hợp dương cao hơn, trong trường hợp âm thấp hơn.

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

关键公式是:正例词对的逻辑损失; 想记牢,就用纸笔亲自推一遍;

### 步骤 4: Trong bộ ấu hình chơi ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình ấu hình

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

Trong các bộ phận ngôn ngữ lớn, sau khi tập luyện đủ nhiều vòng, các từ chia sẻ trên các bài viết dưới đây sẽ có các từ nhúng trung tâm tương tự.

### 步骤 5:类比技巧(Mối lừa tương tự)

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

Trong bài tập trước 300d Google News 向量上:

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`Không phải vì mô hình biết nhà vua là gì, mà vì khối lượng.`(king - man)`n nắm bắt những đặc tính giống như nhà vua, thêm vào `woman`上便落到王室女性对应的区域附近.

## 实际应用( Sử dụng nó)

Từ viết Word2Vec là để dạy; sản xuất NLP sử dụng `gensim`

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

Trong thực tế, bạn hầu như không tự tập Word2Vec, mà tải xuống tập luyện trước.

- **GloVe**Stanford  đề xuất của cộng hiện矩阵分解(Co-occurrence-matrix factorization) phương pháp, cung cấp 50d、100d、200d、300d 检查点,通用覆盖较好──第 04 课专门介绍 GloVe──
- **fastText**Facebook đối với Word2Vec mở rộng,为字符 n 元组(Character n-gram) tạo được嵌入, thông qua组合子词处理词表外词──见第04 课──
- **Google News 上的预训练 Word2Vec**:300d,3M 词表, xuất bản năm 2013, cho đến nay vẫn có người tải xuống hàng ngày.

### 2026 năm Word2Vec  vẫn thắng xuất hiện场景(Khi Word2Vec vẫn thắng vào năm 2026)

- 轻量领域专业检查―― 在笔记本电脑上使用医学摘要训练一小时,就能获得通用模型无法捕捉的专业向量――
- 类比式特征工程 (Phương pháp kỹ thuật tính năng tương tự)`gender_vector = mean(man - woman pairs)` Từ các từ khác, giảm nó, có thể có được axis trung lập giới tính.
- 可解释性(Tác giải) ⋅100d 足够小, có thể sử dụng phân tích thành phần chính (PCA) hoặc t-SNE 绘图, thực sự xem的形成──
- Bất cứ thứ gì cũng phải được chạy trên thiết bị không có GPU.

### Word2Vec 的失效场景(Trong nơi Word2Vec thất bại)

Một từ nhiều nghĩa (polyseemia) là một trở ngại.`bank`Chỉ có một khối lượng,`river bank`和 `financial bank`Cùng dùng nó.`table`Các bảng điện tử và các thiết bị có nghĩa là cùng một khối lượng.

上下文嵌入(Contextual embedding), bao gồm ELMo、BERT và các biến thể sau đó, thông qua mỗi lần xuất hiện của từ ngữ trên lưỡi xuống đã giải quyết vấn đề này. Từ Word2Vec đến chuyển động của BERT, chính là từ静态 đến上下文化.

Một vấn đề khác là không có dữ liệu đào tạo.`Zoomer-approved`,Word2Vec 就从未见过它,也没有回归办法──快速文字 用子词组合解决这个问题 (第4 课)

## 交付成果(Ship It)

保存为 `outputs/skill-embedding-probe.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong một bộ bài viết nhỏ, bài viết được viết trên:`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`Nếu không tăng số vòng huấn luyện hoặc từ表大小。
2. **中等。**添加高频词下采样(Subsampling): 频率高于 `10^-5`Từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ
3. **困难。**Trong 20 Newsgroups 语料库上训练模型, tính toán hai phân biệt axis:`he - she`和 `doctor - nurse`                                                                                                                                                                                                                                                              

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546):负采样论文,篇幅短, dễ đọc.
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)Nếu nội dung toán học của bài viết gốc khó đọc, đây cung cấp hướng dẫn độ rõ ràng nhất.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html): thực tế hiệu quả đào tạo thiết lập
