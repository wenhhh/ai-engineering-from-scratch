# Transformer 之前的文本生成:N 元语法语言模型(Transformers'tan önce metin jenerasyonu  N-gram Dil Modelleri)

> Bir kelimeden modelin şaşırtılmasını, modelin yeterince iyi olmadığını göstermek için bir kelime vardır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## 问题(Problem)

Transformer、RNN 和词嵌入出现之前,语言模型通过统计一个词接在前 `n-1`个词后面的频率来预测 下一个词──统计发现,猫 → sat 出现 47 次,猫 → 跳 出现 12 次,猫 → 冰箱 出现 0 次──归结后便得到概率分布──

İşte N 元语法语言模型 (N-gram Language Model) 〜 1980'den 2015'e kadar tüm ses tanımlayıcıları, yazım denetleyicileri ve kısa sözlere dayalı makinelerle çeviri sistemini destekledi.

İlginç bir soru, görülmemiş N 元语法── nasıl ele alınmasıdır. İlk sayısal model herhangi bir görülmemiş diziyi sıfır olasılıkla dağıtır. Bu felaketli sonuçlar doğurur: cümle uzun, neredeyse her uzun cümle en az bir görülmemiş diziyi içerir.

## 概念(Konsep)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(Önüm Oyun)

Bu mekanizmalar ortaya çıkmadan önce bir deney, bir dil modelinin ne olduğunu tanımlamıştı. İngilizce cümlelerin bir sonraki harfini gizlerek, bir kişiyi tahmin etmeye, tahmin etmeye, tahmin sayısını kaydetmeye, yüzlerce harfine tekrarlamaya izin verir.

Tahmin etme sıraları önemli ayrıntılar değildir. Bunlar metnin zararsız yeniden kodlanmasıdır: sayı sıralarını tamamen aynı tahminciye teslim edin, diğerleri her harfi yeniden inşa edebilirler, çünkü her yerde tahmin sırasını kesinlikle bilirler. Daha az bir simgeyle yeniden kodlanmış mesajla, her bir simgeyle taşıyan daha az bilgi ile, bu nedenle tahmin sayısal istatistikleri İngilizce'de sınırlandırılmıştır.

Shannon 1951 yılında bu deneyi yaptı ve bu alanın sayısal değerini bugün de etkileyen bir deney elde etti.`log2(27) ≈ 4.75`Bit'in bilgileri: %100 karakterli bir insan tahmincisi vardır, sonuçları her karakter için 0.6 ile 1.3 karakter arasında bulunur. İngilizce'de yaklaşık dörtte üç seçeneğin seçimi aşağıda belirlenmiştir.

Sonraki her dil modeli bu oyunun makinelerinin oyuncusu, bu dersdeki her değer değerinin oyunun puanları:

- **交叉熵损失（Cross-Entropy Loss）**Bu model, her bir simge için gereken ortalama bit sayısını kodlamaktadır.
- **困惑度（Perplexity）**Evet .`2^bits`(Yada `e^nats`), modelin tamamlanması tahmin sonrası hâlâ karşı karşıya olan 分支因子──27 符号上平均猜测时困惑度为 27;
- **上下文长度就是玩家的记忆。**Üç Yönlü dilbilim modeli hatıraları sadece iki kelime, Transformer 100K kelime hatıraları ile aynı oyun oynadı. Kurallar asla değişmedi, sadece oyuncu güçlendi.

Notes: Bu oyun harflerle bit`log2`) 计分,而下文的 N 元语法公式按词级词元以奈特(Nats,自然对数) 计分──由于以奈特计算的困惑度 `e^H`Bu da bir hesaplama.`2^H`, iki bakış açısı aynı ölçüm, sadece farklı birim.

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})`❖ Düzeltme`n`, genellikle üçlüçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçeçe

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。**訓練 sırasında görülmemiş olan N 元语法都得到零概率── 2007 yılında Brown 语料库'na yönelik bir araştırmada, dörtlü语法 modeli kullanılarak bile, verilerden kalan dörtlü语法ların %30'u eğitim sırasında ortaya çıkmamıştı── hiç düzleşmemiş, hiçbir gerçek metinde değerlendirilebilmiyor──

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。**Her bir sayıya 1 ekle. Ama nadir olaylara karşı çok kötü bir etki.
2. **Good-Turing。**Sıklıkların sıklığına göre, olasılık kalitesini yüksek sıklıklı olaylardan görülmemiş olaylara yeniden dağıtmak.
3. **插值（Interpolation）。**Kullanılabilir güçlemeleme değerleri N 元语法、(N-1) 元语法等估值──
4. **回退（Backoff）。**Eğer N 元语法计数为零,就退回 (N-1) 元语法──Katz 回退会对此进行归归化──
5. **绝对折扣（Absolute Discounting）。**Tüm hesaplardan sabit indirimleri çıkarmak`D`, serbest bırakılmasının olasılık kalitesini görülmemiş olaylara yeniden dağıtmak
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(继续概率) *,即一个词出现多少种上下文中,而不是原始频率──

Kneser-Ney'in açıları çok derin. San Francisco is common of 2元语法──单词 Francisco 主要出现 San 之后──朴素绝对折扣会给 Francisco 很高的概率,因为其计数很高──Kneser-Ney'in belirttiği gibi Francisco 只出现一种上下文中,因此降低其续接概率──结果是: Francisco 结尾的新二元语法会得到适当的概率──

**评估：困惑度（Perplexity）。**Kalmış test kitlerinde, hesaplanan her kelimenin ortalama negatif oranı, tekrar alınma göstergesi, daha düşük ve daha iyi bir şekilde kullanılır.

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(Build It)

### 步骤 1: 三元语法计数(Trigram Sayılar)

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

输入是分词后的句列表,输出是 N 元语法计数和上下文计数──`<s>`和 `</s>`Bu bir sınır.

### 步骤 2: 拉普拉斯平滑(Laplace Smoothing)

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

 1                                                                                                                                                                                                                                                              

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

Üç parça var.`continuation_prob`捕获这个词出现多少种不同上下文中, Kneser-Ney'in yeniliği.`lambda_prev`Bu, indirimli bir ödeme için kullanılacak olan bir olasılık kalitesi.

### 步骤 4: 通过采样生成文本(Sampling)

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

概率 oranına göre farklı türlerin her zaman farklı çıkışları elde edilir.  Beam Search'ın çıkışları elde etmek için, her adım argmax (süreklilik) seçilebilir.

### 步骤 5:困惑度(çılgınlık)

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

越低越好── Brown 语料库上调优良好的四元 KN 模型困惑度约140──Transformer 语言模型在同一试试集上可达到1530──差距约10倍,这是领域转向新方法的原因──

## 实际应用(Use It)

- **经典 NLP 教学。**Bu, anlaşılmanın en net yolu ve en açık tahmin.
- **KenLM。**Üretim sınıfı N 元语法库,重视低延迟的语音和机器翻译系统中充当重评分器(Rescorer) ⋅
- **端侧自动补全（On-Device Autocomplete）。**键盘中的三元语法模型,至今如此──
- **基线（Baselines）。**N  元语法语言模型的困惑度── Transformer KN'den çok daha iyi değilse, sorun ortaya çıkar.

## 交付成果(Gemiş Yap)

保存为 `outputs/prompt-lm-baseline.md`- ...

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

## 练习(Eğitimler)

1. **简单。**1000 cümle içeren Shakespeare'in dil dil kütüphanesi üzerinde eğitimli üçlü dil dil dil dil dil modeli, 20 cümle üretir.
2. **中等。**Kayıplık hesaplama ve rapla karşılaştırma yaparak, Kayıplık hesaplama ve kayıplık biçiminde %30'dan %50'e düşecek.
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选,按语言模型中的上下文概率排序──在公开的Birkbeck 拼写语料库上评估──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读(Daha Fazla Okumak)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf): Guess game experiment, tüm dil modellerini tanımladı ve bugüne kadar optimize edilme hedefi olarak kullanılmıştır.
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf):N 元语法语言模型与平滑方法的经典讲解──
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739)Kneser-Ney'i en iyi N 元语法平滑方法的论文 olarak tanımlayın.
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):原始 KN 论文。
- [KenLM](https://kheafield.com/code/kenlm/):快速的生产级 N 元语法语言模型,2026 yıl hâlâ geçebilir uygulamalarda kullanılıyor.
