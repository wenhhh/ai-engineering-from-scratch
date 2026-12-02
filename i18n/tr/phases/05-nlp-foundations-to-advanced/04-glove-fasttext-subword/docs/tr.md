# GloVe、FastText 与子词嵌入(GloVe, FastText ve Alt Sözcük Sarımsakları)

> Word2Vec için her kelime bir yerleşim;GloVe 分解共现矩阵;FastText 嵌词的组成片段;BPE 则连接到变压器──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（从零实现 Word2Vec，Word2Vec from Scratch）
**Time:** ~45 分钟

## 问题(Problem)

Word2Vec'de iki çözülmemiş sorun kaldı.

İlk olarak, bir işlem yürütülmüştür ve bir çalışmanın yolu doğrudan ortaklık düzenini parçalayarak, örneğin LSA、HAL, değil bir çalışmanın sonucu olarak bu görünümü oluşturur.**GloVe** cevap vermiştir:                                                                                                                                                                                                                                                            

İkincisi, bu iki yöntem de görülmemiş kelimeleri işleyemez:`Zoomer-approved`- Evet.`dogecoin`、上周刚创作专名词, yanı sıra nadir sözcük köklerinin çeşitli eğilime değişim biçimleri**FastText**通过嵌入字符 n 元组 (N-gram) 解决这个问题:词是其组成部分之和,其中包括语素 (语素)  (Morpheme) ),因此词表外 (词表外)  (OV) 词也能获得合理的向量──

Üçüncü, Transformer ortaya çıktıktan sonra, sorun tekrar değişiyor.**字节对编码（Byte-pair encoding，BPE）**及其近亲通过学习覆盖一切的高频子词单元词表解决了这个问题──所有现代大语言模型 (LLM) 的现代分词器都是子词分词器──

Bu ders, hangi seçeneği seçmeli olduğunu tekrar açıklıyor.

## 概念(Konsep)

**GloVe（Global Vectors，全局向量）。**构建词与词的共现矩阵 `X`, içinden `X[i][j]` 表示词`j`Sözcük`i`Üst aşağıdaki metinlerde ortaya çıkan frekans¬¬ı, eğitim ve ı`v_i · v_j + b_i + b_j ≈ log(X[i][j])`                                                                                                                                                                                                                                                              

**FastText。**Bir kelime onun karakterini n 元组 と全体語自身之和──`where`变为 `<wh, whe, her, ere, re>, <where>`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △       △ △                                        `whereupon`) ayrıca bilinen n 元组组合出来──

**字节对编码（Byte-Pair Encoding，BPE）。**Tek bir harf veya harf oluşturan kelimeler listesi ile başlayanda, statistik dilbizimat defterindeki her bir çiftin, en yüksek sıklığın bir çiftin yeni bir kelime olarak birleşmesi, tekrarlanmaktadır.`k`轮── sonuçta temel simgeler eklenir.`k`Şöyle bir şey yapıyorum.`k + 256`个词元) 的词表:高频序列(`ing`- Evet.`tion`- Evet.`the`) tek kelime bir kelime haline gelmek, nadir kelime bir parçaya ayrılır.

```figure
n5-subword-merge
```

## 动手实现(Build It)

### GloVe:分解共现矩阵 (Köreş matrisi faktörleştir)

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

İki önemli bölüm vardır.`f(x) = (x/x_max)^alpha`降低极高频词对(如 `(the, and)`Bu da bir diğer önemli etken.`W`(中心词) 与 `W_tilde`(上下文) 两张表之和──将两者相加是已发表的技巧,往往优于只使用其中一个表──

### FastText:感知子词的嵌入 (Yazı kelime farkındalıklı yerleşimler)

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

Her kelime n 元组集合 tarafından ifade edilir, genellikle uzunluğu 3 ila 6 karakterdir. Sözleşme bu n 元组嵌入之和── atlama modeli eğitimi yaparken, orijinal Word2Vec'in yerini almıştır.

```python
def fasttext_vector(word, ngram_table):
    grams = char_ngrams(word)
    vecs = [ngram_table[g] for g in grams if g in ngram_table]
    if not vecs:
        return None
    return np.sum(vecs, axis=0)
```

⇒ Görülmemiş kelimeler için, bunların bir kısmı n 元组已知, hala yönü oluşturabilir.`whereupon`ile`where`共享 `<wh`- Evet.`her`- Evet.`ere`和 `<where`Bu yüzden ikisi de uzayda birbirine yakındır.

### BPE:学习子词表 (BİP:学习子词表)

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

İlk sıra en sıklıkta olan komşu birimleri karşı karşı.`low`- Evet.`est`- Evet.`tion`) tek kelime birim haline gelir, nadir kelime açıkça ayrılır.

实际 GPT / BERT / T5 分词器学习 30k-100k 次合并──结果是任意文本都能被转换为长度有界的已知 ID 序列,不再出现词表外词──

## 实际应用(Use It)

Bu modelleri çok az kendiniz eğitirsiniz.

```python
import fasttext.util
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
print(ft.get_word_vector("whereupon").shape)
print(ft.get_word_vector("zoomerapproved").shape)
```

Bu nedenle, Transformer 时代,BPE 式子词分词可这样使用:

```python
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("gpt2")
print(tok.tokenize("unbelievably tokenized"))
```

```
['un', 'bel', 'iev', 'ably', 'Ġtoken', 'ized']
```

`Ġ`Ön标记词边界,这是GPT-2 的约定──现代分词器都属于BPE 变体、WordPiece(BERT) 或SentencePiece(T5、LLaMA)──

### 何時选择哪一种 (Ne zaman hangi seçimi yapayım)

| 场景 | 选择 |
|-----------|------|
| 需要预训练通用词向量，不要求容忍词表外词 | GloVe 300d |
| 需要预训练通用词向量，必须处理拼写错误、新造词或形态丰富的语言 | FastText |
| 任何要输入 Transformer 的内容，无论训练还是推理 | 使用模型配套分词器，绝不替换。 |
| 从零训练自己的语言模型 | 先在语料库上训练 BPE 或 SentencePiece 分词器 |
| 使用线性模型的生产文本分类 | 仍然选择 TF-IDF，见第 02 课。 |

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-embeddings-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**运行  İşlem`char_ngrams("playing")`和 `char_ngrams("played")`,计算两个 n 元组集合的 Jaccard 重叠度──你应看到大量共享片段(`pla`- Evet.`lay`- Evet.`play`), Bu da FastText'in farklı biçim değişkenleri arasında etkili bir şekilde hareket etmesinin nedeni.
2. **中等。**扩展 `learn_bpe`E takip kelimeler çizim büyüme, her sözcük harfleri karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı kelimeler sayısı, her zaman değişen bir eğilimi görmelisiniz.
3. **困难。**Shakespeare'de 1k kez BPE'yi birleştirerek, ortalama bir sözcük sayısını ölçerek, alışılmadık bir keşif için yazın.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 共现矩阵（Co-occurrence matrix） | 词与词的频率表 | `X[i][j]` = 词 `j` 在词 `i` 周围窗口内出现的频率。 |
| 子词（Subword） | 词的一部分 | 字符 n 元组（FastText），或学习得到的词元（BPE/WordPiece/SentencePiece）。 |
| 字节对编码（BPE） | 字节对编码 | 迭代合并最高频的相邻单元对，直到词表达到目标大小。 |
| 词表外（OOV） | 不在词表中 | 模型从未见过的词。Word2Vec/GloVe 无法处理，FastText 和 BPE 可以。 |
| 字节级 BPE（Byte-level BPE） | 在原始字节上执行 BPE | GPT-2 的方案。词表从 256 个字节开始，因此不会有词表外输入。 |

## 延伸阅读(Daha Fazla Okumak)

- [Pennington、Socher、Manning（2014）：GloVe，用于词表示的全局向量（Global Vectors for Word Representation）](https://nlp.stanford.edu/pubs/glove.pdf):GloVe 论文,共七页, bugüne kadar hâlâ kaybı işlevi için en iyi öneridir.
- [Bojanowski 等（2017）：用子词信息丰富词向量（Enriching Word Vectors with Subword Information）](https://arxiv.org/abs/1607.04606):FastText 论文。
- [Sennrich、Haddow、Birch（2016）：使用子词单元进行稀有词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):将 BPE 引入现代 NLP 的论文──
- [Hugging Face 分词器概览（Tokenizer summary）](https://huggingface.co/docs/transformers/tokenizer_summary):BPE、WordPiece 和 SentencePiece thực tế应用中的区别──
