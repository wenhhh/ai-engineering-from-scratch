# المحول 之前的文本生成:N 元语法语言模型(توليد النص قبل المحولين  نموذجات اللغة N-gram)

> كلمة جعل النموذج غير متوقع، تشرح أن النموذج ليس جيداً.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## مشكلة (المشكلة)

في تحويلات 、RNN 和词嵌入出现之前, 语言模型通过统计一个词接在前 `n-1`个词后面的频率来预测 下一个词――统计发现,猫 → sat 出现 47 次,猫 → 跳 出现 12 次,猫 → 冰箱 出现 0 次――归结后便得到概率分布──

هذا هو نموذج N 元语法语言模型 (N-gram Language Model)  من عام 1980 إلى عام 2015 ، دعم جميع جهازات تحديد الصوت ، ومراقبة النصوص ، ونظام ترجمة الآلات القصرية على أساس القصص.

المشكلة المثيرة للاهتمام تكمن في كيفية التعامل مع غير المرئية N 元语法。 نموذج الحسابات الأصلية توزيع صفر احتمالات لأي تسلسل غير المرئي، مما يؤدي إلى نتائج كارثية: العبارات طويلة، تقريبا كل عبارة طويلة تحتوي على على الأقل على تسلسل غير المرئي。 حل بحث سليم لمدة خمس سنوات هذه المشكلة، كنيسر-ني سليم هو النتيجة، وقد ورثت التعلم العميق الحديث أيضا تقليدها الواقعي.

## مفهوم (المفهوم)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(لعبة التنبؤ)

قبل ظهور هذه الآليات، كان هناك تجربة قد حددت ما هو نموذج اللغة.

猜次数并非无关紧要细节──它们是文本的无损重编码: قم بتسليم الترتيبات إلى أحد المُخمنين المُتطابقين تماماً، والآخر قادر على إعادة بناء كل حرف، لأن في كل موقع يعرفون بشكل مؤكد ترتيب الاحتمالات── يمكن استخدام أقل رموز لإعادة تشفير الرسائل، كل رموز تحمل معلومات أقل، وبالتالي فإن إحصاءات عدد الاحتمالات يفرض حدوداً لللغة الإنجليزية.

شنون أجرى هذه التجربة في عام 1951 ، والتي لا تزال تؤثر على قيمة عدد هذه المجال.`log2(27) ≈ 4.75`هناك 100 حرف على اللغة التالية، والنتيجة تتراوح بين 0.6 إلى 1.3 حرف على اللغة الإنجليزية حوالي أربعة من ثلاثة من اختياراتها محددة على اللغة التالية.

كل نموذج لغوي في هذا اللعبة هو لاعب الآلي لهذا اللعبة، كل قيمة تقييم في هذه الدورة هي نتيجة لعبة:

- **交叉熵损失（Cross-Entropy Loss）**نموذج تعديل كل رمز متوسط عدد الحصص المطلوبة.
- **困惑度（Perplexity）**نعم`2^bits`(أو `e^nats`), يعبر عن نموذج الانتهاء من التخمين بعدما يواجه العوامل المتعددة.
- **上下文长度就是玩家的记忆。**تذكّر نموذج ثلاثي الفئة من اللغة فقط كلمتين، المتحول يستخدم ذكّر 100 ألف كلمة للعب في نفس اللعبة. القواعد لم تتغير أبداً، فقط اللاعب أصبح قوياً.

انتباه تغير الوحدة: هذه اللعبة حسب الحروف الحرفية`log2`) 计分,而下文的 N 元语法公式按词级词元以奈特(Nats,自然对数) 计分──由于以奈特计算的困惑度 `e^H`مثل حسابات`2^H`, 2 وجهات النظر هي نفس القياس , مجرد وحدات مختلفة

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})` ثابتة`n`، عادة ثلاثي الفئة لغة 3، أربع فئة لغة 4، حسب الحساب:

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。**يُحصل على احتمالات صفر في التدريبات على أشكال اللغة النيونية التي لم يسبق لها أن تمت في التدريبات. اكتشاف بحث عام 2007 لمكتبة براون للكلمات، حتى باستخدام نموذج اللغة النيونية، لا يزال هناك 30% من اللغة النيونية التي لم تظهر في التدريبات.

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。**وكل واحد يُضيف رقم واحد، لكنّه لا يُمكن أن يُنجح في الحوادث النادرة.
2. **Good-Turing。**وفقاً لتردد التردد، قم بتوزيع نوعية الاحتمالات من الأحداث المتكررة إلى الأحداث غير المرئية.
3. **插值（Interpolation）。**استخدام قابل للتحكم في التركيب N 元语法、(N-1) 元语法等估值──
4. **回退（Backoff）。**إذا كان N 元语法计数为零،就退回 (N-1) 元语法──Katz 回退会对此进行归归化──
5. **绝对折扣（Absolute Discounting）。**من جميع الحسابات تخفيض خصم ثابت`D`، إعادة توزيع نوعية احتمالية الإفراج على الأحداث غير المرئية
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(延续概率) *,即一个词出现多少种上下文中,而不是原始频率──

إنّه من المفترض أن يكون هناك احتمالات كبيرة لـ (فرانسيسكو) ، لأنّه يحتوي على عدد كبير. يلاحظ (فرانسيسكو) فقط على نوعٍ ما من النص، وبالتالي يقلل من احتمالات استمرارها.

**评估：困惑度（Perplexity）。**في مجموعة اختبارات خارجة، الحساب متوسط السلبية لكل كلمة على عدد مماثل، إعادة أخذ مؤشر.

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(بنيها)

### 步骤 1: 三元语法计数(تراجم العد)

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

输入是分词后的句子列表,输出是 N 元语法计数和上下文计数──`<s>`和 `</s>`"إنها الحدود"

### الخطوة 2: لا يزال هناك

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

给每一个计数加 1.  虽然实现平滑,但分配给未见事件的概率质量过多,也会损害已知但罕见事件.

### 步骤 3: كنيسر-ني ((二元语法、插值形式)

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

هناك ثلاثة أجزاء`continuation_prob`捕获这个词出现多少种不同上下文中,这是Kneser-Ney创新`lambda_prev`هو نوعية احتمالية إطلاق خصم، للاستخدام في إضافة الخصم إلى العودة.

### 步骤 4: من خلال الاختبار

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

根据概率比例采样,不同种子总会得到不同输出──为了 الحصول على مثل束搜索(Beam Search) 的输出,可以每步选择 argmax(贪心),再加入一个小的随机性调节参数,即温度(温度)──

### الخطوة 5:困惑度(الارتباك)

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

越低越好── على قاعدة البحرية، تصل نسبة الارتباط في نموذج KN إلى 140 ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 实际应用(استعمل ذلك)

- **经典 NLP 教学。**هذا هو فهم المواصفات، أكبر تشبيهات، والحيرة أكثر وضوحا الطريق.
- **KenLM。**生产级 N 元语法库,在重视低延迟的语音和机器翻译系统中充当重评分器(Rescorer) 』
- **端侧自动补全（On-Device Autocomplete）。**键盘中的三元语法模型,至今如此──
- **基线（Baselines）。**قبل أن يعلن أن نموذج اللغة العصبية يعمل بشكل جيد، يجب أولاً حساب مشاكل نموذج اللغة العصبية العصبية.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في مجموعة من القواعد اللغوية التي تحتوي على 1000 جملة، تمارس ثلاثية الفقرات من القواعد اللغوية، وتنتج 20 جملة.
2. **中等。**في النسخة التي تمت من شيكسبير، تم تحديد النسبة المرتبطة بالشكل المختلف، وتقارن مع اللابراس.
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选,按语言模型中的上下文概率排序──在公开的伯克贝克拼写语料库上评估──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读(تعالي القراءة)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf): تجربة اللعبة، تحدد جميع نموذج اللغة حتى الآن لا يزال في محاولة لتحسينها.
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf):N 元语法语言模型与平滑方法的经典讲解──
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739): established Kneser-Ney 为最佳 N 元语法平滑方法的论文──
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):原始 KN 论文。
- [KenLM](https://kheafield.com/code/kenlm/): سريع الانتاج من نوتوينغ فا لسان موديل،2026 سنة لا تزال تستخدم للتطبيقات المتأخرة.
