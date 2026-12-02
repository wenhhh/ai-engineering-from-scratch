# 情感分析(تحليل احساسات)

> 经典的NLP 任务――传统文本分类需要掌握大部分知识,都能在这里看到――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(مشکل)

غذا خوب نبود. غذا خوب نبود.

情感判断听起来简单:评论员说喜欢或不喜欢某种东西,给句子标签个标签即可. 之所以成为经典的NLP 任务,是因为每种看起来简单的情况背后都藏藏着难例. 否定会翻转含义,反也会使其反转. 不坏虽然有两个带负意义的词,整体却正面. 情感符号带来的信号可能比周围文字还多. 领域词汇也很重要:音乐评论中的词汇`tight`با توجه به زمان`tight`...به طور مختلف

情感分析是传统NLP的实践实验场――理解每个朴素基线 (Baseline) چرا به شیوه خاصی ناکامی می شود،就能理解为什么需要发明更强的模型――本课从零实现朴素贝叶斯基线,加入逻辑归归 (Logistic regression) ),并指出哪些陷使生产情感分析成为需要按照标准处理的问题――

## مفهوم

传统情感分析分两步――

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**در نمایه های برچسب ها، مدل های خطی مناسب، به عنوان مثال ساده بیلیز، بازگشت منطقی یا پشتیبانی از دستگاه های محور (SVM)

ساده ترین مدل قابل اجرا است. این فرضیه نشان داده می شود که هر ویژگی مستقل از یکدیگر است.`P(word | positive)`با`P(word | negative)`در این زمینه، احتمالات را افزایش می دهد. این فرضیه مستقل بودن ساده بودن به وضوح با واقعیت مطابقت ندارد، اما نتایج به طور شگفت انگیز خوب است. دلیل این است که در مقابل ویژگی های کمیاب و داده های متوسط، طبقه بندی بیشتر به هر نوع کلمه توجه می کند، نه به میزان تمایل به پایان.

逻辑归归修正了独立性假设──它为每个特征学习权重,包括负权重──`not good`作为二元词组特征会得到负权重.

```figure
sentiment-logits
```

## 动手实现(بنیادش کنید)

### 步骤 1: واقعی迷你数据集 ((یک مجموعه داده کوچک واقعی)

```python
POSITIVE = [
    "absolutely loved this movie",
    "beautiful cinematography and a great story",
    "one of the best films of the year",
    "brilliant acting from the lead",
    "heartwarming and funny",
]

NEGATIVE = [
    "boring and far too long",
    "not worth your time",
    "the plot made no sense",
    "terrible acting, awful script",
    "i want my two hours back",
]
```

اینجا قصد استفاده از داده های کوچک است. در واقع، هزاران نمونه از IMDb، SST-2، polarity یلپ، اصول ریاضی کاملا یکسان است.

### 步骤 2: از零实现多项式朴素贝叶斯(Multinomial Naive Bayes از ابتدا)

```python
import math
from collections import Counter


def train_nb(docs_by_class, vocab, alpha=1.0):
    class_priors = {}
    class_word_probs = {}
    total_docs = sum(len(d) for d in docs_by_class.values())

    for cls, docs in docs_by_class.items():
        class_priors[cls] = len(docs) / total_docs
        counts = Counter()
        for doc in docs:
            for token in doc:
                counts[token] += 1
        total = sum(counts.values()) + alpha * len(vocab)
        class_word_probs[cls] = {
            w: (counts[w] + alpha) / total for w in vocab
        }
    return class_priors, class_word_probs


def predict_nb(doc, class_priors, class_word_probs):
    scores = {}
    for cls in class_priors:
        s = math.log(class_priors[cls])
        for token in doc:
            if token in class_word_probs[cls]:
                s += math.log(class_word_probs[cls][token])
        scores[cls] = s
    return max(scores, key=scores.get)
```

加性平滑(ادتیوی صاف کردن) در الفا=1.0 时就是拉普拉斯平滑 (拉普拉斯平滑) .`alpha=0.01`,教学默认使用 `alpha=1.0`

### 步骤 3: از صفر实现逻辑回归(رجس منطقی از ابتدا)

```python
import numpy as np


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20, 20)))


def train_lr(X, y, epochs=500, lr=0.05, l2=0.01):
    n_features = X.shape[1]
    w = np.zeros(n_features)
    b = 0.0
    for _ in range(epochs):
        logits = X @ w + b
        preds = sigmoid(logits)
        err = preds - y
        grad_w = X.T @ err / len(y) + l2 * w
        grad_b = err.mean()
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b


def predict_lr(X, w, b):
    return (sigmoid(X @ w + b) >= 0.5).astype(int)
```

L2 正则化(L2 تنظیم) در اینجا بسیار مهم است.`0.01`شروع به ترمیم کنید

### 步骤 4:处理否定这一失效情况(تصرف انکار)

فکر کنم خوب نیست و بد نیست`{not, good}`با`{not, bad}`, به اساس آموزش کدام گروه بیشتر برای یادگیری ظاهر می شود.`not_good`و`not_bad`، آنها را به عنوان ویژگی های مختلف یادگیری، معمولا این کافی است.

اگر بدون دو元词组، یک راه خشن تر اما موثر وجود دارد:**否定作用域标记（Negation scoping）**在否定词后的词元前加`NOT_`تا آخرين نقطه

```python
NEGATION_WORDS = {"not", "no", "never", "nor", "none", "nothing", "neither"}
NEGATION_TERMINATORS = {".", "!", "?", ",", ";"}


def apply_negation(tokens):
    out = []
    negate = False
    for token in tokens:
        if token in NEGATION_TERMINATORS:
            negate = False
            out.append(token)
            continue
        if token in NEGATION_WORDS:
            negate = True
            out.append(token)
            continue
        out.append(f"NOT_{token}" if negate else token)
    return out
```

```python
>>> apply_negation(["not", "good", "at", "all", ".", "but", "funny"])
['not', 'NOT_good', 'NOT_at', 'NOT_all', '.', 'but', 'funny']
```

حالا`good`با`NOT_good`در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حال حال حاضر، در حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال حال

### 步骤 5: شاخص ارزیابی مهم (مترات ارزیابی مهم)

类别不平衡时,只看准确率会产生误导. 类别不平衡时,只看准确率会产生误导. 类别不平衡时,只看准确率会产生误导. 类别不平衡时,只看准确率会产生误导. 类别不平衡时,只看准确率会产生误导. 语料真情语通常有70-80%正面样本或70-80%负面样本.

- **每类精确率与召回率（Per-class precision and recall）。**هر گروه، از میانگین بزرگ (ماکرو متوسط) می تواند به طور کامل با ارزش یک عدد از توازن طبقه بندی باشد.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**در هر دسته F1، نرخ دقیق را جایگزین کنید.
- **加权 F1（Weighted-F1，备选指标）。**با متوسط بزرگ مشابه، اما با توجه به فرکانس طبقه بندی افزایش یافت.
- **混淆矩阵（Confusion matrix）。**報告原始计数──在信任任何标标指标前都应检查它,它能揭示模型混了哪两个类──
- **每类错误样本（Per-class error samples）。**هر کلاس 5 تا اشتباه پیش بینی و خواندن دارد. هیچ چیز نمی تواند جایگزین خواندن واقعی باشد.

 نسبت به داده های شدید عدم تعادل (%) بیشتر از 95-5**ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**، نه نرخ دقیق. AUPRC نسبت به اقلیت حساس تر است، در حالی که اقلیت معمولاً دقیقاً چیزی است که شما نگران آن هستید، مانند پست های کثیف، فریب، احساسات نادر.

**应避免的常见错误。**در گزارش داده های بی توازن متوسط F1 ((Micro-F1) ، به جای متوسط F1 ، به نظر می رسد که به نظر می رسد که توسط اکثر کلاس ها غالب است.

```python
def evaluate(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    tn = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 0)
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    return {"tp": tp, "fp": fp, "tn": tn, "fn": fn, "precision": precision, "recall": recall, "f1": f1}
```

## 实际应用(استفاده کنید)

با استفاده از 6 خط کد به طور درست انجامش میدی

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

pipe = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, stop_words=None)),
    ("clf", LogisticRegression(C=1.0, max_iter=1000)),
])
pipe.fit(X_train, y_train)
print(pipe.score(X_test, y_test))
```

توجه کنید:`stop_words=None`保留否定词`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(scikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词── این سه کلید، دقیقاً تفاوت بین 75% از خطوط اصلی و 85% از خطوط اصلی است.

### 何时使用 ترانسفورماتور (وقت رسیدن به ترانسفورماتور)

- 反检测(تحقق سارکاسم) 
- 文档中途情感发生变变长评论──
- 基于方面情感分析 (基于方面情感)  دوربین عالی بود اما باتری وحشتناک بود. (相机 خیلی خوب بود، اما电池 خیلی بد بود.
- غیر英语、低资源语言(دلیل منابع زبان)。多语言 BERT 可直接提供零样本(零射)基线。

اگر نیاز به ذکر بالا任一能力، مستقیما به مرحله 7 (Transformer deep into analysis) پرتاب کنید.

### دوباره صحبت کنید در مورد تله بازتولید

重新训练情感模型是常规操作,重新评估却不是――论文准确率 با استفاده از تجزیه اطلاعات مشخص, پردازش خاص و分词器.٬ اگر مقایسه مدل جدید با خط اصلی با خط اصلی کاملاً یکسان نباشد، تفاوت ارزش شما را گمراه می کند٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

## 交付成果(باده اش)

保存为 `outputs/prompt-sentiment-baseline.md`:

```markdown
---
name: sentiment-baseline
description: 为新数据集设计情感分析（Sentiment analysis）基线。
phase: 5
lesson: 05
---

根据数据集描述（领域、语言、规模、标签粒度、延迟预算），输出：

1. 特征提取方案：指定分词器、n 元词组范围、停用词策略（通常保留）、否定处理（作用域前缀或二元词组）。
2. 分类器：基线用朴素贝叶斯，生产用逻辑回归；只有领域需要反讽、方面分析或跨语言能力时才用 Transformer。
3. 评估计划：报告精确率、召回率、F1、混淆矩阵和每类错误样本，而不只是标量。
4. 部署后应监控的一种失效情况。领域漂移（Domain drift）和反讽是最主要的两种。

拒绝为情感任务推荐移除停用词。类别不平衡（如 90% 正面）时，拒绝只报告准确率。指出子词丰富的语言需要 FastText 或 Transformer 嵌入，而不是词级 TF-IDF。
```

## تمرینات

1. **简单。**در حالي که به اين موضوع توجه مي کنم`apply_negation`برای مراحل پیشگیری از تغییر در مجموعه داده های کوچک احساسات F1
2. **中等。**实现类别加权逻辑回归(رجسوی لوژیستیک با وزن کلاس):给 scikit-learn 传入 `class_weight="balanced"`، یا خود به طور خودکار در حال حرکت در درجه بندی.
3. **困难。**در مدل عاطفی باقی مانده آموزش دومین دسته بندی، ساخت ضد چک کننده٬ ضبط آزمایش تنظیم٬ زمانی که میزان دقت پایین تر از سطح تصادفی است هشدار دهنده: سطح تصادفی وظایف دومین دسته بندی در حدود ۵۰٪ است، اکثر تلاش های اولیه در این سطح قرار دارند٬

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读( ادامه مطلب)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html):奠基性综述,篇幅长, اما قسمت های اول چهار تمام محتوای روش های سنتی را پوشش داده است.
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/): نشان دادن دوگانه کلمات اضافه ساده بیلیز در کوتاه متن سخت به فراتر رفتن از مقالات
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction):`CountVectorizer``TfidfVectorizer`及各调节参数的参考
