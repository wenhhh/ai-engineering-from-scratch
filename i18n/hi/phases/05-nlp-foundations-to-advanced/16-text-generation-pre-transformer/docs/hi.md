# ट्रांसफार्मर 之前的文本生成:N 元语法语言模型(ट्रांसफार्मर से पहले पाठ पीढ़ी  N-gram भाषा मॉडल)

> एक शब्द करे मॉडल अकल्पनीय, व्याख्या करे मॉडल ना पर्याप्त अच्छा है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## 问题(प्रश्न)

∈ Transformer、RNN 和词嵌入出现之前,语言模型通过统计一个词接在前 `n-1`个词后面的频率来预测下一个词――统计发现,猫 → sat 出现 47 次,猫 → 跳 出现 12 次,猫 → 冰箱 出现 0 次――归结后便得到概率分布──

यही है N 元语法语言模型 (N-gram Language Model)  1980 से 2015 तक, इसने सभी भाषा पहचानकर्ता,拼写检查器 और लघुभाषा आधारित मशीन अनुवाद प्रणाली का समर्थन किया।

दिलचस्प प्रश्न यह है कि अप्रत्याशित N 元语法 को कैसे संभालना है। मूल गणना मॉडल किसी भी अप्रत्याशित अनुक्रम को शून्य संभावनाओं का वितरण करता है, जिससे आपदाजनक परिणाम होते हैंः वाक्य लंबे हैं, लगभग प्रत्येक दीर्घ वाक्य में कम से कम एक अप्रत्याशित अनुक्रम होता है।

## 概念(कन्सेप्ट)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(अभियान खेल)

इन तंत्रों के उद्भव से पहले, एक प्रयोग ने परिभाषित कर दिया था कि भाषा मॉडल क्या है। अंग्रेजी वाक्य के अगले अक्षर को अवरुद्ध कर दिया गया था, जिससे व्यक्ति को अनुमान लगाने तक, अनुमान लगाने तक, और अनुमान लगाने की संख्या को रिकॉर्ड करने तक, इस प्रक्रिया को दोहराया गया था।

 अनुमान संख्याएँ महत्वपूर्ण विवरण नहीं हैं वे पाठ का निर्दोष पुनःसंहिताएँ हैंः एक दूसरे को एक ही अनुमानकर्ता को संख्याओं की अनुक्रम सौंप दें, प्रत्येक वर्ण को पुनःनिर्माण करने में सक्षम है, क्योंकि प्रत्येक स्थान पर प्रत्येक निश्चित रूप से अनुमान क्रम को जानता है कम संख्याओं के साथ पुनःसंहिता संदेशों का उपयोग कर सकता है, प्रत्येक संख्याओं में कम जानकारी है, इसलिए अनुमान संख्याओं के आंकड़े अंग्रेजी में अधिक सीमाएं प्रदान करते हैं

शैनन ने 1951 में यह प्रयोग किया, एक ऐसा प्रयोग प्राप्त किया जो आज भी इस क्षेत्र के संख्यात्मक मूल्य को प्रभावित करता है। इसमें 27 प्रतीक वर्णमाला शामिल है।`log2(27) ≈ 4.75`बीट की जानकारी── 100 अक्षरों पर नीचे मानव अनुमानकर्ता, परिणाम प्रति अक्षर 0.6 से 1.3 बिट के बीच है── अंग्रेजी में लगभग चार तिहाई चयन ऊपर नीचे सीमित है── किसी भी मॉडल में भाषा संरचना सीखने की क्षमता है, इस संरचना को मापा गया है──

इसके बाद प्रत्येक भाषा मॉडल इस खेल के मशीन प्लेयर हैं, इस वर्ग में प्रत्येक मूल्यांकन संख्या इसके खेल स्कोर हैंः

- **交叉熵损失（Cross-Entropy Loss）**यह प्रत्येक प्रतीक के लिए आवश्यक औसत बिट संख्या को कोडित करता है।
- **困惑度（Perplexity）**`2^bits`(या `e^nats`), दिखाता है कि मॉडल पूरा अनुमान लगाने के बाद भी सामना करने के लिए अलग-अलग कारक हैं।
- **上下文长度就是玩家的记忆。**तीनवचन भाषा विधि मॉडल की स्मृति केवल दो शब्दों में है, ट्रांसफार्मर एक ही खेल खेलने के लिए 100K शब्दों की स्मृति का उपयोग करता है। नियम कभी नहीं बदलते, केवल खिलाड़ी मजबूत हो गया है।

ध्यान इकाई के परिवर्तनः यह खेल अक्षरों के अनुसार है`log2`) गिनती, जबकि निम्न के N 元语法公式按词级词元以奈特(Nats,自然对数) गिनती.`e^H`जैसे कि बिटकॉइन गणना के रूप में `2^H`, दो अलग अलग अलग इकाई के समान है।

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})` तय `n`, आमतौर पर तीन भाषाएँ 3, 4 भाषाएँ 4, के अनुसार गणना गणनाः

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。** प्रशिक्षण में नहीं देखे गए N 元语法都得到零概率── 2007 में ब्राउन 语料库 पर एक अध्ययन में पाया गया कि, भले ही चार元语法 मॉडल का उपयोग किया जाए, डेटा में अभी भी 30% के चार元语法 का अभ्यास में नहीं देखा गया है──

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。** प्रत्येक गणना में 1  सरल है, लेकिन दुर्लभ घटनाओं के लिए प्रभाव बहुत खराब है
2. **Good-Turing。**आवृत्ति की आवृत्ति के अनुसार, उच्च आवृत्ति घटनाओं से अप्रत्याशित घटनाओं में संभावना की गुणवत्ता को पुनः वितरित करें।
3. **插值（Interpolation）。**उपयोग कर सकते हैं N 元语法、(N-1) 元语法等估值──
4. **回退（Backoff）。**यदि N 元语法计数为零,就退回 (N-1) 元语法──Katz 回退会对此进行归结──
5. **绝对折扣（Absolute Discounting）。**सभी खातों से घटाए गए फिक्स्ड डिस्काउंट`D`, रिहाई की संभावनाओं की मात्रा को अप्रत्याशित घटनाओं पर पुनः वितरित करें
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(继续概率)*, यानी एक शब्द जो मूल आवृत्ति के बजाय निम्न में कई प्रकार के रूप में आता है।

Kneser-Ney का洞见很深刻──San Francisco是常见的二元语法──单词 Francisco 主要出现了San 之后──朴素绝对折扣会给Francisco 很高的概率,因为其计数很高──Kneser-Ney नोटिस Francisco只出现了上下文中,因此降低了其续续概率──结果是:

**评估：困惑度（Perplexity）。**पर छोड़ने वाले परीक्षण संग्रह में, गणना प्रत्येक शब्द के औसत नकारात्मक प्रति संख्या समान है, पुनः प्राप्ति सूचकांक──越低越好── उलझन से 100, जिसका अर्थ है कि मॉडल की उलझन की डिग्री 100 शब्दों के बीच औसत चयन के बराबर है──

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(यह निर्माण)

### 步骤 1:三元语法计数(ट्रिग्राम गणना)

```python
from collections import Counter, defaultdict


def train_ngram(corpus_tokens, n=3):
    ngrams = Counter()
    contexts = Counter()
    for sentence in corpus_tokens:
        padded = ["<s>"] * (n - 1) + sentence + ["</s>"]
        for i in range(len(padded) - n + 1):
            ctx = tuple(padded[i:i + n - 1])
            word = padded[i + n - 1]
            ngrams[ctx + (word,)] += 1
            contexts[ctx] += 1
    return ngrams, contexts


def raw_probability(ngrams, contexts, context, word):
    ctx = tuple(context)
    if contexts.get(ctx, 0) == 0:
        return 0.0
    return ngrams.get(ctx + (word,), 0) / contexts[ctx]
```

输入是分词后的句子列表,输出是 N 元语法计数和上下文计数──`<s>`和 `</s>`                                                                                                                                                                                                                                                              

### 步骤 2: लैप्रास平滑(लैपलेस चिकनाई)

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

 प्रत्येक गणना को 1 जोड़ें यद्यपि समतलता प्राप्त हुई है, लेकिन अप्रत्याशित घटनाओं की संभावना गुणस्तर को बहुत अधिक वितरित किया गया है, तथा ज्ञात लेकिन दुर्लभ घटनाओं को नुकसान पहुंचाएगा

### 步骤 3:Kneser-Ney(二元语法、插值形式)

```python
def kneser_ney_bigram_model(corpus_tokens, discount=0.75):
    unigrams = Counter()
    bigrams = Counter()
    unigram_contexts = defaultdict(set)

    for sentence in corpus_tokens:
        padded = ["<s>"] + sentence + ["</s>"]
        for i, w in enumerate(padded):
            unigrams[w] += 1
            if i > 0:
                prev = padded[i - 1]
                bigrams[(prev, w)] += 1
                unigram_contexts[w].add(prev)

    total_unique_bigrams = sum(len(ctx_set) for ctx_set in unigram_contexts.values())
    continuation_prob = {
        w: len(ctx_set) / total_unique_bigrams for w, ctx_set in unigram_contexts.items()
    }

    context_totals = Counter()
    for (prev, w), count in bigrams.items():
        context_totals[prev] += count

    unique_follow = defaultdict(set)
    for (prev, w) in bigrams:
        unique_follow[prev].add(w)

    def prob(prev, w):
        count = bigrams.get((prev, w), 0)
        denom = context_totals.get(prev, 0)
        if denom == 0:
            return continuation_prob.get(w, 1e-9)
        first_term = max(count - discount, 0) / denom
        lambda_prev = discount * len(unique_follow[prev]) / denom
        return first_term + lambda_prev * continuation_prob.get(w, 1e-9)

    return prob
```

इसमें तीन घटक हैं।`continuation_prob`捕获 यह शब्द वर्तमान में कई प्रकार से भिन्न है, यह Kneser-Ney का आविष्कार है`lambda_prev`यह छूट रिहाई की संभावना की गुणवत्ता है, जिसका उपयोग अतिरिक्त छूट पर किया जाता है।

### 步骤 4: 通过采样生成文本(样本)

```python
import random


def generate(prob_fn, vocab, prefix, max_len=30, seed=0):
    rng = random.Random(seed)
    tokens = list(prefix)
    for _ in range(max_len):
        candidates = [(w, prob_fn(tokens[-1], w)) for w in vocab]
        total = sum(p for _, p in candidates)
        r = rng.random() * total
        acc = 0.0
        for w, p in candidates:
            acc += p
            if r <= acc:
                tokens.append(w)
                break
        if tokens[-1] == "</s>":
            break
    return tokens
```

概率 अनुपात के अनुसार, विभिन्न बीज हमेशा अलग-अलग आउटपुट प्राप्त करते हैं।

### 步骤 5:困惑度(मिथडपन)

```python
import math


def perplexity(prob_fn, sentences):
    total_log_prob = 0.0
    total_tokens = 0
    for sentence in sentences:
        padded = ["<s>"] + sentence + ["</s>"]
        for i in range(1, len(padded)):
            p = prob_fn(padded[i - 1], padded[i])
            total_log_prob += math.log(max(p, 1e-12))
            total_tokens += 1
    return math.exp(-total_log_prob / total_tokens)
```

越低越好── ब्राउन 语料库 पर,调优良好的四元 KN 模型困惑度约为140── ट्रांसफॉर्मर 语言模型 पर एक ही परीक्षण सेट पर 1530── अंतर लगभग 10 गुना है, यही क्षेत्र में नए तरीकों की ओर रुख करने का कारण है──

## 实际应用(इसे उपयोग करें)

- **经典 NLP 教学。**यह समझना है कि सरल, सबसे बड़ा अनुमान है और सबसे स्पष्ट तरीका है।
- **KenLM。**生产级 N 元语法库,重视低延迟的语音和机器翻译系统中充当重评分器(Rescorer) ⋅
- **端侧自动补全（On-Device Autocomplete）。**键盘中的三元语法模型,至今如此──
- **基线（Baselines）。** जब तक निरोधी भाषा मॉडल का अच्छा प्रदर्शन नहीं होता, तब तक निरोधी भाषा मॉडल की उलझन को पहले गणना करनी चाहिए।

## 交付成果(जहाज यह)

保存为 `outputs/prompt-lm-baseline.md`:

```markdown
---
name: lm-baseline
description: 在训练神经语言模型之前，构建可复现的 N 元语法语言模型基线。
phase: 5
lesson: 16
---

给定语料库和目标用途（预测下一个词、重评分、困惑度基线），输出：

1. N 元语法阶数（N-gram Order）。普通英语使用三元语法，语料库很大时使用四元语法，语音重评分使用五元语法。
2. 平滑（Smoothing）。默认使用改进 Kneser-Ney；拉普拉斯平滑仅用于教学。
3. 库（Library）。生产环境使用 `kenlm`，教学使用 `nltk.lm`，只有为了学习才自己实现。
4. 评估（Evaluation）。报告留出集困惑度，训练集与测试集保持一致的分词方式。

拒绝报告所比较系统使用不同分词方式计算出的困惑度：只有在分词完全相同时，困惑度数值才可比较。标注测试集的词表外词（OOV）比例；除非训练时预留特殊的 <UNK> 词元，否则 KN 对 OOV 的处理效果很差。
```

## 练习(अनुশীলन)

1. **简单。**1000 वाक्य युक्त शेक्सपियर भाषा सामग्री के भंडार पर प्रशिक्षण तीन भाषा भाषा मॉडल, 20 वाक्य उत्पन्न करते हैं।
2. **中等。**                                                                                                                                                                                                                                                              
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选人,按语言模型中的上下文概率排序──在公开的Birkbeck 拼写语料库上评估──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读( आगे पढ़ना)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf): अनुमान खेल प्रयोग, सभी भाषा मॉडल को परिभाषित किया है जो आज भी अनुकूलन के लक्ष्य में है।
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf):N 元语法语言模型与平滑方法的经典讲解──
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739): 确立 Kneser-Ney 为最佳 N 元语法平滑方法的论文──
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):原始 KN 论文──
- [KenLM](https://kheafield.com/code/kenlm/):快速的生产级 N 元语法语言模型,2026 साल में भी देरी से संवेदनशील अनुप्रयोगों में उपयोग किया जाता है。
