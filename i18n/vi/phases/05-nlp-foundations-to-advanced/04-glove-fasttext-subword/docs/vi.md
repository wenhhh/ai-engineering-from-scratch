# GloVe、FastText 与子词嵌入(GloVe, FastText, và Subword Embeddings)

> Word2Vec 为每个词训练一个嵌入;GloVe 分解共现矩阵;FastText 嵌入词的组成片段;BPE 则连接到变压器──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（从零实现 Word2Vec，Word2Vec from Scratch）
**Time:** ~45 分钟

## 问题(Vấn đề)

Word2Vec ở lại hai vấn đề chưa được giải quyết.

Đầu tiên, có một bài viết trên một phương pháp nghiên cứu trực tiếp phân tích các mô hình hiện tại (đặc biệt là LSA, HAL, thay vì thực hiện mô hình nhảy chữ trên mạng)**GloVe** Đưa ra câu trả lời: cho các mô hình phân giải lựa chọn thích hợp của lỗ, có thể cạnh tranh thậm chí thắng Word2Vec, chi phí đào tạo còn thấp hơn.

Thứ hai, hai phương pháp này không thể xử lý những từ chưa từng thấy:`Zoomer-approved``dogecoin`、上周刚创的专名词,以及稀有词根的各种折曲变形式──**FastText**通过嵌入字符 n 元组 (N-gram) 解决这个问题:词是其组成部分之和,其中包括语素 (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n)

Thứ ba, Transformer xuất hiện, vấn đề thay đổi một lần nữa.**字节对编码（Byte-pair encoding，BPE）**及其近亲通过学习覆盖一切的高频子词单元词表解决了这个问题──所有现代大语言模型 (LLM) 使用的现代分词器都是子词分词器──

本课依次介绍三者,再解释何时该选择哪一种──

## 概念(The Concept)

**GloVe（Global Vectors，全局向量）。**构建词与词的共现矩阵 `X`, trong số đó `X[i][j]`表示词 `j`Trong từ `i`Trong các bài viết trên, có thể thấy các bài tập được tập trung vào các nhóm.`v_i · v_j + b_i + b_j ≈ log(X[i][j])` đối với mất mát, tránh cao频词 đối với kết quả chủ đạo

**FastText。**Một từ là ký tự của nó n 元组与整个词自身之和──`where`变为 `<wh, whe, her, ere, re>, <where>`◊ Từ向量 là những từ cấu thành từ và, theo cách huấn luyện của Word2Vec.`whereupon`) cũng có thể được biết đến với các nguyên组组合 xuất hiện.

**字节对编码（Byte-Pair Encoding，BPE）。**Từ đơn chữ hoặc từ hình thành từ, bắt đầu, mỗi đối tượng trong bộ nhớ ngôn ngữ tương ứng, sẽ cao nhất thường xuyên một đối tượng hợp hợp thành từ mới, lặp lại `k`Kết quả là bao gồm các biểu tượng cơ bản cộng với`k`次合并(从字节开始时为 `k + 256`个词元) 的词表:高频序列`ing``tion``the`(văn) trở thành một từ đơn lẻ, hiếm có từ bị chia thành từng đoạn.

```figure
n5-subword-merge
```

## 动手实现(Construit It)

### GloVe:分解共现矩阵 (Để tính toán các matrix co-occurrence)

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

Có hai phần quan trọng đáng chú ý.`f(x) = (x/x_max)^alpha`降低极高频词对(如 `(the, and)`(văn) của trọng lượng, tránh chúng gây mất mát.`W`(中心词) 与 `W_tilde`(上下文) 两张表之和──将两者相加是已发表的技巧,往往优于只使用其中一个表──

### FastText:感知子词的嵌入 (đã được biết đến với các từ ngữ)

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

Mỗi từ từ từ n tập hợp 元组 biểu thị, thường dài từ 3 đến 6 ký tự. Từ nhúng là những n tập hợp n tập hợp nó và.

```python
def fasttext_vector(word, ngram_table):
    grams = char_ngrams(word)
    vecs = [ngram_table[g] for g in grams if g in ngram_table]
    if not vecs:
        return None
    return np.sum(vecs, axis=0)
```

Đối với những từ chưa thấy, miễn là một phần trong số đó n 元组 đã biết, vẫn có thể tạo ra khối lượng.`whereupon`Với`where`共享 `<wh``her``ere`和 `<where`Vì vậy, hai bên trong không gian gần nhau.

### BPE:学习子词表 (đọc từ ngữ phụ)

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

Đầu tiên, kết hợp với các đơn vị gần nhau với nhau.`low``est``tion`(văn) sẽ trở thành một từ đơn lẻ, những từ hiếm có sẽ được tách ra rõ ràng.

Thực tế GPT / BERT / T5 分词器学习 30k-100k 次合并── kết quả là bất kỳ văn bản nào có thể được chuyển đổi thành chuỗi ID đã biết về độ dài có giới hạn, không còn xuất hiện từ表外词──

## 实际应用( Sử dụng nó)

Thực tế, bạn rất ít tự tập luyện những mô hình này, thay vì tải trước tập luyện kiểm tra điểm (checkpoint)

```python
import fasttext.util
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
print(ft.get_word_vector("whereupon").shape)
print(ft.get_word_vector("zoomerapproved").shape)
```

Trong thời đại biến thể, BPE 式子词分词可这样使用:

```python
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("gpt2")
print(tok.tokenize("unbelievably tokenized"))
```

```
['un', 'bel', 'iev', 'ably', 'Ġtoken', 'ized']
```

`Ġ`Trước đây, đây là một trong những định nghĩa của GPT-2.

### 何時選擇哪一种 (Khi nào chọn)

| 场景 | 选择 |
|-----------|------|
| 需要预训练通用词向量，不要求容忍词表外词 | GloVe 300d |
| 需要预训练通用词向量，必须处理拼写错误、新造词或形态丰富的语言 | FastText |
| 任何要输入 Transformer 的内容，无论训练还是推理 | 使用模型配套分词器，绝不替换。 |
| 从零训练自己的语言模型 | 先在语料库上训练 BPE 或 SentencePiece 分词器 |
| 使用线性模型的生产文本分类 | 仍然选择 TF-IDF，见第 02 课。 |

## 交付成果(Ship It)

保存为 `outputs/skill-embeddings-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**运行 `char_ngrams("playing")`和 `char_ngrams("played")`,计算两个 n 元组集合的 Jaccard 重叠度──你应该看到大量共享片段(`pla``lay``play`), đây chính là lý do FastText có thể di chuyển hiệu quả giữa các biến thể khác nhau.
2. **中等。**扩展 `learn_bpe`以跟踪词表增长──绘制 từng chữ ngữ đối ứng với số chữ số theo đường cong thay đổi số lần và lần. Bạn nên thấy khi bắt đầu nén nhanh, sau đó dần dần gần mỗi chữ khoảng 2-3 chữ số.
3. **困难。**Trong tập thể Shakespeare tập luyện một tập hợp 1k lần BPE── so sánh từ thông thường với từ đặc biệt hiếm có, đo trước sau trung bình mỗi từ từ số lượng, viết lệnh cho bạn bất ngờ phát hiện──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 共现矩阵（Co-occurrence matrix） | 词与词的频率表 | `X[i][j]` = 词 `j` 在词 `i` 周围窗口内出现的频率。 |
| 子词（Subword） | 词的一部分 | 字符 n 元组（FastText），或学习得到的词元（BPE/WordPiece/SentencePiece）。 |
| 字节对编码（BPE） | 字节对编码 | 迭代合并最高频的相邻单元对，直到词表达到目标大小。 |
| 词表外（OOV） | 不在词表中 | 模型从未见过的词。Word2Vec/GloVe 无法处理，FastText 和 BPE 可以。 |
| 字节级 BPE（Byte-level BPE） | 在原始字节上执行 BPE | GPT-2 的方案。词表从 256 个字节开始，因此不会有词表外输入。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Pennington、Socher、Manning（2014）：GloVe，用于词表示的全局向量（Global Vectors for Word Representation）](https://nlp.stanford.edu/pubs/glove.pdf):GloVe 论文,共七页, cho đến nay vẫn là lời khuyên tốt nhất về hàm mất mát.
- [Bojanowski 等（2017）：用子词信息丰富词向量（Enriching Word Vectors with Subword Information）](https://arxiv.org/abs/1607.04606):FastText 论文。
- [Sennrich、Haddow、Birch（2016）：使用子词单元进行稀有词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):将 BPE 引入现代 NLP 的论文──
- [Hugging Face 分词器概览（Tokenizer summary）](https://huggingface.co/docs/transformers/tokenizer_summary):BPE、WordPiece 和 SentencePiece trong thực tế ứng dụng khác biệt.
