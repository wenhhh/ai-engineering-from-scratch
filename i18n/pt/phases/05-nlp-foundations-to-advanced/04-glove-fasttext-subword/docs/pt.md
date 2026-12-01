# GloVe、FastText 与子词嵌入(GloVe, FastText, e Subword Embeddings)

> Word2Vec 为每个词训练一个嵌入;GloVe 分解共现矩阵;FastText 嵌入词的组成片段;BPE 则连接到变压器──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 03（从零实现 Word2Vec，Word2Vec from Scratch）
**Time:** ~45 分钟

## 问题(O problema)

O Word2Vec deixou dois problemas não resolvidos.

Primeiro, há uma linha de estudo que diz que a matriz de co-ocorrência é mais fácil de resolver, por exemplo, LSA, HAL, e não é a mesma que a palavra 2Vec.**GloVe** dá a resposta: para a matriz de decomposição escolher correta de perda, em forma a combinar até mesmo vencer Word2Vec, o custo de treinamento é ainda menor.

Em segundo lugar, estes dois métodos são incapazes de lidar com palavras inéditas:`Zoomer-approved`- Não.`dogecoin`、 上周刚创的专名词, bem como as diversas variações de forma de variação das raízes raras de palavras.**FastText**通过嵌入字符 n 元组 (N-gram) 解决这个问题:词是其组成部分之和,其中包括语素 (n)  ,因此词表外 (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n)  (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (n) (

Terceiro, Transformador Após a aparição, o problema mudou novamente.**字节对编码（Byte-pair encoding，BPE）**及其近亲通过学习覆盖一切的高频子词单元词表解决了这个问题──所有现代大语言模型 (LLM) 现代分词器都是子词分词器──

O que é que é que é o que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é

## 概念(O conceito)

**GloVe（Global Vectors，全局向量）。**构建词与词的共现矩阵 `X`, entre os `X[i][j]`Expressão `j`Em palavras`i`A frequência de formação em cada um dos casos é de`v_i · v_j + b_i + b_j ≈ log(X[i][j])`                                                                                                                                                                                                                                                              

**FastText。**Um termo é seu caracter n 元组与整个词自身之和──`where`变为 `<wh, whe, her, ere, re>, <where>`◊ palavras são as palavras que compõem as palavras, de acordo com o método de treinamento do Word2Vec.`whereupon`) também pode ser produzido por um grupo de elementos já conhecidos.

**字节对编码（Byte-Pair Encoding，BPE）。**A partir de um único caracteres ou caracteres constituídos de um vocabulário, cada um dos conjuntos de linguagem em conjunto, será o mais frequente um conjunto de palavras para novos conjuntos, repetindo.`k`轮── resultando em um símbolo base`k`次合并(从字节开始时为 `k + 256`个词元) 的词表:高频序列`ing`- Não.`tion`- Não.`the`(em inglês) tornar-se uma palavra única, rara palavra que se desmembrar em um pedaço já conhecido.

```figure
n5-subword-merge
```

## 动手实现(Construir)

### GloVe:分解共现矩阵 (factorizar a matriz de co-ocorrência)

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

Há duas partes importantes que devem ser explicadas.`f(x) = (x/x_max)^alpha`降低极高频词对(如 `(the, and)`O peso do peso é o que é o peso do peso, evitando que o peso do peso seja o que é o peso do peso.`W`(中心词) 与 `W_tilde`(上下文) 两张表之和──将两者相加是已发表的技巧,往往优于只使用其中一个表──

### FastText:感知子词的嵌入 (embutições conscientes de subpalavras)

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

Cada palavra é representada por seu n 元组集合, normalmente com duração de 3 a 6 caracteres.

```python
def fasttext_vector(word, ngram_table):
    grams = char_ngrams(word)
    vecs = [ngram_table[g] for g in grams if g in ngram_table]
    if not vecs:
        return None
    return np.sum(vecs, axis=0)
```

Para palavras não vistas, enquanto uma parte delas n 元组已知, ainda pode gerar um volume.`whereupon`Com`where`Compartilhamento`<wh`- Não.`her`- Não.`ere`和 `<where`Então, os dois estão próximos no espaço.

### BPE: aprender子词表 (Lerado vocabulário de subpalavras)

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

Primeiro ciclo de juntas de maior frequência de unidades próximas à mesma.`low`- Não.`est`- Não.`tion`) se tornarão singles palavras, raras palavras são claramente desmontadas.

实际 GPT / BERT / T5 分词器学习 30k-100k 次合并──结果是任意文本都能被转换为长度有界的已知 ID 序列,不再出现词表外词──

## 实际应用(Use It)

Na prática, você muito pouco se treina estes modelos, mas carrega pré-treinamento checkpoint (checkpoint)

```python
import fasttext.util
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
print(ft.get_word_vector("whereupon").shape)
print(ft.get_word_vector("zoomerapproved").shape)
```

Em Transformer 时代, BPE 式子词分词可这样使用:

```python
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("gpt2")
print(tok.tokenize("unbelievably tokenized"))
```

```
['un', 'bel', 'iev', 'ably', 'Ġtoken', 'ized']
```

`Ġ`Antes de começar, a palavra "GPT-2" é usada para expressar um termo que é "GPT-2".

### 何時選擇哪一种 (quando escolher qual)

| 场景 | 选择 |
|-----------|------|
| 需要预训练通用词向量，不要求容忍词表外词 | GloVe 300d |
| 需要预训练通用词向量，必须处理拼写错误、新造词或形态丰富的语言 | FastText |
| 任何要输入 Transformer 的内容，无论训练还是推理 | 使用模型配套分词器，绝不替换。 |
| 从零训练自己的语言模型 | 先在语料库上训练 BPE 或 SentencePiece 分词器 |
| 使用线性模型的生产文本分类 | 仍然选择 TF-IDF，见第 02 课。 |

## 交付成果(Enviá-lo)

保存为 `outputs/skill-embeddings-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**运行 `char_ngrams("playing")`和 `char_ngrams("played")`, calcular dois n 元组集合的Jaccard 重叠度──你应看到大量共享片段(`pla`- Não.`lay`- Não.`play`), esta é a razão pela qual o FastText pode ser efetivamente transferido entre diferentes formatos de variação.
2. **中等。**扩展 `learn_bpe`Em seguida, o gráfico de cada palavra-chave é feito de um gráfico de cada palavra-chave.
3. **困难。**Em Shakespeare, um conjunto completo de treinos em que você pode comparar um BPE de 1k vezes com um fração de um termo comum, antes de medir o número de palavras em média, depois de escrever um texto que lhe ordena uma descoberta inesperada.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 共现矩阵（Co-occurrence matrix） | 词与词的频率表 | `X[i][j]` = 词 `j` 在词 `i` 周围窗口内出现的频率。 |
| 子词（Subword） | 词的一部分 | 字符 n 元组（FastText），或学习得到的词元（BPE/WordPiece/SentencePiece）。 |
| 字节对编码（BPE） | 字节对编码 | 迭代合并最高频的相邻单元对，直到词表达到目标大小。 |
| 词表外（OOV） | 不在词表中 | 模型从未见过的词。Word2Vec/GloVe 无法处理，FastText 和 BPE 可以。 |
| 字节级 BPE（Byte-level BPE） | 在原始字节上执行 BPE | GPT-2 的方案。词表从 256 个字节开始，因此不会有词表外输入。 |

## 延伸阅读(Ler mais)

- [Pennington、Socher、Manning（2014）：GloVe，用于词表示的全局向量（Global Vectors for Word Representation）](https://nlp.stanford.edu/pubs/glove.pdf):GloVe 论文,共七页, até hoje ainda é a melhor recomendação da função de perda.
- [Bojanowski 等（2017）：用子词信息丰富词向量（Enriching Word Vectors with Subword Information）](https://arxiv.org/abs/1607.04606)O "FastText" é um texto de texto.
- [Sennrich、Haddow、Birch（2016）：使用子词单元进行稀有词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):将 BPE 引入现代 NLP 的论文──
- [Hugging Face 分词器概览（Tokenizer summary）](https://huggingface.co/docs/transformers/tokenizer_summary):BPE、WordPiece 和 SentencePiece em aplicações reais
