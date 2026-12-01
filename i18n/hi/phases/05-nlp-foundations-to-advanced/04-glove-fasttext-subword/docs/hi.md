# GloVe、FastText 与子词嵌入(GloVe, FastText, और उपशब्द एम्बेडिंग)

> Word2Vec 为每一个词训练一个嵌入;GloVe 分解共现矩阵;FastText 嵌入词的组成片段;BPE 则连接到变压器──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（从零实现 Word2Vec，Word2Vec from Scratch）
**Time:** ~45 分钟

## 问题(प्रश्न)

Word2Vec  दो अनसुलझे प्रश्न 

首先, एक并行研究路线直接分解共现矩阵 (Co-occurrence matrix) (उदाहरण के लिए LSA、HAL) है, जो कि वर्ड 2Vec के 代方式本质上更好? या दो तरीकों से गणना में अंतर का सामना करने के लिए इस तरह के प्रदर्शन का कारण बनता है?**GloVe** उत्तर दियाः रचने के लिए उपयुक्त नुकसान का चयन करने के लिए, वर्ड 2Vec से भी अधिक मैच करने में सक्षम, प्रशिक्षण लागत भी कम है

दूसरे, ये दो तरीके अदृश्य शब्दों को संभाल नहीं सकते:`Zoomer-approved``dogecoin`、上周刚创的专名词,以及稀有词根的各种折曲变形式──**FastText**通过嵌入字符 n 元组(वर्ण n-ग्राम) हल इस समस्या:词是其组成部分之和,其中包括语素(मोरफिम),因此词表外(Out-of-vocabulary,OOV)词也能获得合理的向量──

तृतीय,ट्रांसफॉर्मर के प्रकट होने के बाद, समस्या फिर से बदल जाती है।**字节对编码（Byte-pair encoding，BPE）** और उसके निकटतम माध्यम से सीखने से सब कुछ को कवर करने का प्रश्न हल हो गया है  सभी आधुनिक बड़े भाषा मॉडल (LLM) का उपयोग करने वाले आधुनिक分词器 हैं 子词分词器

इस विषय में, इस विषय में, हम आपको बता रहे हैं कि किस प्रकार का चयन करना है।

## 概念(कन्सेप्ट)

**GloVe（Global Vectors，全局向量）。**构建词与词的共现矩阵 `X`, उनमें से `X[i][j]`表示词 `j`में शब्द `i`                                                                                                                                                                                                                                                              `v_i · v_j + b_i + b_j ≈ log(X[i][j])`                                                                                                                                                                                                                                                              

**FastText。**एक शब्द है उसके वर्ण n 元组与 संपूर्ण शब्द स्वयं के है और ⋅`where`变为 `<wh, whe, her, ere, re>, <where>`词向量是这些组成的向量之和, Word2Vec के अनुसार प्रशिक्षण।`whereupon`) भी ज्ञात पूर्व-संयुक्त तत्वों द्वारा निकाला जा सकता है।

**字节对编码（Byte-Pair Encoding，BPE）。**एकल वर्ण या वर्णों से बने शब्दों की सूची से प्रारंभ, सांख्यिकीय भाषा सामग्री संग्रह में प्रत्येक प्रति आसन्न इकाई, उच्चतम आवृत्ति में एक प्रति एक नए शब्द के लिए संयुक्त होगी, दोहराएँ `k`轮── परिणाम 包含基础符号加上 `k`次合并(从字节开始时为 `k + 256`个词元) 的词表:高频序列`ing``tion``the`) एक एकल शब्द बन जाते हैं, दुर्लभ शब्द पहले से ज्ञात टुकड़ों में विभाजित होते हैं। प्रत्येक वाक्य में प्रत्येक शब्द को अलग-अलग शब्दों में विभाजित किया जा सकता है।

```figure
n5-subword-merge
```

## 动手实现(यह निर्माण)

### GloVe:分解共现矩阵 (समीक्षा मैट्रिक्स का कारक)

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

दो महत्वपूर्ण भागों को समझाया जाना चाहिए।`f(x) = (x/x_max)^alpha`降低极高频词对(如 `(the, and)`) के वजन को, उन्हें प्रमुख हानि से बचने के लिए।`W`(中心词) 与 `W_tilde`(上下文) 两张表之和──将两者相加是已发表的技巧,往往优于只使用其中一个表──

### FastText:感知子词的嵌入 (उपशब्द-जागरूक एम्बेडिंग)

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

प्रत्येक शब्द से उसका n 元组集合 का प्रतिनिधित्व करता है, आमतौर पर लंबाई 3 से 6 个字符──词嵌入是这些 n 元组嵌入之和──跳字模型训练时,用它替代 Word2Vec मूल एकल向量──

```python
def fasttext_vector(word, ngram_table):
    grams = char_ngrams(word)
    vecs = [ngram_table[g] for g in grams if g in ngram_table]
    if not vecs:
        return None
    return np.sum(vecs, axis=0)
```

अदृश्य शब्दों के लिए, जब तक उनमें से कुछ भाग n 元组 ज्ञात है, तब भी वेव उत्पन्न हो सकते हैं`whereupon``where`共享 `<wh``her``ere`和 `<where`, तो दोनों अंतरिक्ष में एक दूसरे के करीब हैं.

### BPE:学习子词表 (शिक्षित उपशब्द शब्दावली)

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

प्रथम दौर संयुक्त उच्चतम आवृत्ति के आस-पास के इकाइयों के लिए`low``est``tion`) एक एकल शब्दवंश बन जाएगा, दुर्लभ शब्द स्पष्ट रूप से विघटित हो जायेंगे।

实际 GPT / BERT / T5 分词器学习 30k-100k 次合并── परिणाम यह है कि किसी भी लेख को किसी भी सीमा के ज्ञात आईडी 序列 में परिवर्तित किया जा सकता है, शब्द से बाहर शब्द नहीं दिखाई देते हैं──

## 实际应用(इसे उपयोग करें)

實踐中,你很少自己训练这些模型,而加载预训练检查点 (检查点) 

```python
import fasttext.util
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
print(ft.get_word_vector("whereupon").shape)
print(ft.get_word_vector("zoomerapproved").shape)
```

में ट्रांसफार्मर 时代,BPE 式子词分词可这样使用:

```python
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("gpt2")
print(tok.tokenize("unbelievably tokenized"))
```

```
['un', 'bel', 'iev', 'ably', 'Ġtoken', 'ized']
```

`Ġ`पूर्व标记词边界, यह GPT-2 का约定──现代分词器都属于BPE 变体、WordPiece(BERT) या SentencePiece(T5、LLaMA)──

### 何時選擇哪一种 (कब कौन सा चुनना है)

| 场景 | 选择 |
|-----------|------|
| 需要预训练通用词向量，不要求容忍词表外词 | GloVe 300d |
| 需要预训练通用词向量，必须处理拼写错误、新造词或形态丰富的语言 | FastText |
| 任何要输入 Transformer 的内容，无论训练还是推理 | 使用模型配套分词器，绝不替换。 |
| 从零训练自己的语言模型 | 先在语料库上训练 BPE 或 SentencePiece 分词器 |
| 使用线性模型的生产文本分类 | 仍然选择 TF-IDF，见第 02 课。 |

## 交付成果(जहाज यह)

保存为 `outputs/skill-embeddings-picker.md`:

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

## 练习(अनुশীলन)

1. **简单。**运行 `char_ngrams("playing")`和 `char_ngrams("played")`, गणना दो n 元组集合 के जैकर्ड 重叠度──आपको बड़ी संख्या में साझा किए गए टुकड़े देखने चाहिए`pla``lay``play`), यही कारण है कि फास्ट टेक्स्ट विभिन्न स्वरूपों के बीच प्रभावी रूप से स्थानांतरित हो सकता है।
2. **中等。**扩展 `learn_bpe`以跟踪词表增长──绘制每语料字符对应的词数随并次数变化的曲线──你应看到当开始时快速缩小,之后逐渐趋近每词约2-3字符──
3. **困难。**शेक्सपियर में एक पूर्ण संग्रह में एक संयुक्त 1k बार BPE को प्रशिक्षित करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 共现矩阵（Co-occurrence matrix） | 词与词的频率表 | `X[i][j]` = 词 `j` 在词 `i` 周围窗口内出现的频率。 |
| 子词（Subword） | 词的一部分 | 字符 n 元组（FastText），或学习得到的词元（BPE/WordPiece/SentencePiece）。 |
| 字节对编码（BPE） | 字节对编码 | 迭代合并最高频的相邻单元对，直到词表达到目标大小。 |
| 词表外（OOV） | 不在词表中 | 模型从未见过的词。Word2Vec/GloVe 无法处理，FastText 和 BPE 可以。 |
| 字节级 BPE（Byte-level BPE） | 在原始字节上执行 BPE | GPT-2 的方案。词表从 256 个字节开始，因此不会有词表外输入。 |

## 延伸阅读( आगे पढ़ना)

- [Pennington、Socher、Manning（2014）：GloVe，用于词表示的全局向量（Global Vectors for Word Representation）](https://nlp.stanford.edu/pubs/glove.pdf): ग्लोवे 论文,共七页, आज भी हानि फ़ंक्शन का सबसे अच्छा सुझाव है।
- [Bojanowski 等（2017）：用子词信息丰富词向量（Enriching Word Vectors with Subword Information）](https://arxiv.org/abs/1607.04606):FastText 论文──
- [Sennrich、Haddow、Birch（2016）：使用子词单元进行稀有词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):将 BPE 引入现代 NLP 的论文──
- [Hugging Face 分词器概览（Tokenizer summary）](https://huggingface.co/docs/transformers/tokenizer_summary):BPE、WordPiece 和 SentencePiece वास्तविक अनुप्रयोगों में अंतर──
