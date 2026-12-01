# 情感分析(تحليل المشاعر)

> المهام التقليدية للطبيعة النووية.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## مشكلة (المشكلة)

الطعام لم يكن جيداً. هل هذا صحيح أم سيء؟

يبدو الحكم العاطفي بسيطًا: يقول المعلقين أنّه يحب أو لا يحب شيئاً ما، ويعطي العبارات علامة على ذلك. أصبح ذلك مهمة NLP كلاسيكية، لأن كل حالة تبدو بسيطة خلفها كلّها محصنة على وجود مثالات صعبة.`tight`مع عصريات`tight`على خلاف ذلك

تحليل العاطفة هو تجربة عملية من التقليدية النمط النووي. فهم كل نقطة بسيطة (بداية) لماذا سوف يفشل بطريقة محددة، على القدرة على فهم لماذا يجب أن تصنع نموذج أقوى.

## مفهوم (المفهوم)

传统情感分析分两步──

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**في نموذج العلامات على النموذج الخطى الملائم، على سبيل المثال بسيطة بيبيس، والعودة المنطقية أو دعم محركات النمو ((SVM) 』.

الباييس البسيط هو أسهل نموذج يمكن القيام به. يفترض أنه بعد إعطاء علامة محددة، كل خصائص مستقلة عن بعضها البعض.`P(word | positive)`مع`P(word | negative)`ويتمثل في التفكير في احتمالية ارتفاع الاحتمالات. هذا الافتراض عن استقلالية البسيطة لا يتوافق بشكل واضح مع الواقع، ولكن النتيجة كانت رائعة.

عاد إلى المنطق تحديدا افتراض استقلالية.`not good`作为二元词组特征会得到负权重.

```figure
sentiment-logits
```

## 动手实现(بنيها)

### الخطوة 1: مجموعة بيانات صغيرة حقيقية))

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

هنا تصميم مع بيانات صغيرة. عملي استخدام عشرات الآلاف من العينات، مثل IMDb.

### الخطوة الثانية: من صفر لتحقيق العديد من التقاطعات بسيطة بيبيس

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

加性平滑(ضافية تسطيع) في الفا=1.0 时就是拉普拉斯平滑 (拉普拉斯平滑) .`alpha=0.01`, تدريس默认使用 `alpha=1.0`.

### 步骤 3: من صفر实现逻辑回归(التراجع اللوجستي من الصفر)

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

L2 正则化(L2 تنظيم) هنا مهم جدا.`0.01`開始调参──

### 步骤 4:处理否定这一失效情况(تعامل الرفض)

考虑not good和not bad──词袋分类器看到的是 `{not, good}`مع`{not, bad}`, سوف اعتمد على أي مجموعة من التدريبات تظهر المزيد للتعلم.`not_good`和 `not_bad`، واعتبروا أنها مختلفة عن التعلم، عادة ما يكون هذا كافيا.

إذا لم يكن هناك كلمة ثنائية، هناك طريقة أكثر قاسية ولكن فعالة:**否定作用域标记（Negation scoping）**在否定词后的词元前加`NOT_`حتى النقطة التالية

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

الآن`good`مع`NOT_good`ويعتبر الجهاز المختلف لهذه الخصائص، ويمكن أن يمنحها الوزن في الاتجاه المعاكس.

### الخطوة 5: مؤشر تقييم مهم

عندما تكون الفئات غير متوازنة، فإن المعدل فقط من المواصفات المباشرة قد يسبب خطأ.

- **每类精确率与召回率（Per-class precision and recall）。**كل فئة واحدة، متوسط الكلي (ماكرو-متوسط) يمكن الحصول عليها مع التوازن الفئة واحدة قيمة.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**ف ف1 ف1 ف ف ف1 ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف ف
- **加权 F1（Weighted-F1，备选指标）。**عندما يكون هناك معدل تجاري، فإن معدل F1
- **混淆矩阵（Confusion matrix）。**報告原始計数──在信任任何标标标前都应检查它,它能揭示模型混混了哪两个类型──
- **每类错误样本（Per-class error samples）。**كل فئة تستخرج 5 أخطاء التنبؤات والقراءة. لا يوجد شيء يمكن استبدال القراءة الحقيقية.

بالنسبة للبيانات التي لا توازن فيها بشكل كبير (النسبة تزيد عن 95-5) ، تقرير**ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**وبدلاً من معدل الدقة، فإنّ الـAUPRC أكثر حساسية للقسم الأقليمي، بينما يكون العدد الأقليمي عادة ما يكون من الأمور التي تهتم بها، مثل البريد المزعج، والاحتيال، والعاطفة النادرة.

**应避免的常见错误。**في بيانات غير متوازنة تقرير متوسط صغير F1 ((Micro-F1) بدلا من متوسط كبير F1 ، سوف تظهر على أنها عالية جدا من النقاط في غالبية الفئات.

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

## 实际应用(استعمل ذلك)

تعلم قليلاً باستخدام 6 صفوف كود على أن يتم ذلك بشكل صحيح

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

انتباه ثلاثة:`stop_words=None`保留否定词`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(سكيت-تعلم 用空格连接两个词);`sublinear_tf=True`抑制重复词── these three开关,正是区别在SST-2上准确率 75% 的基线与 85% 的基线之间──

### 何时使用 محول (عندما يصل إلى محول)

- رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد: رد:
- 文档中途情感发生转变的长评论──
- 基于方面情感分析(基于方面情感) ―― الكاميرا كانت رائعة ولكن البطارية كانت رهيبة.(相机 جيدة، ولكن الكهرباء هي سيئة للغاية。) You need to将情感归属到具体方面,只能使用变压器或结构化输出模型。
- غير英语、低资源语言(لغة ذات موارد منخفضة)。多语言 BERT 可直接提供零样本(零-shot)基线。

إذا كان هناك حاجة إلى إمكانية إعادة التأهيل، قفز مباشرة إلى المرحلة 7 ((Transformer deep into resolution) )) وإلا، فإن TF-IDF 加二元词组、否定处理،再配朴素贝叶斯或逻辑归归,就是你的2026年生产基线

### مرة أخرى: فخ التكرار

تعتبر النموذج العاطفي الجديد عملية عادية، ولكن لا يتم إعادة تقييمها. يتم استخدام معدل تحديد المعلومات على المعلومات المحددة.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في التعلم القليل 流水线中将 `apply_negation`إضافة إلى خطوات التحكم في الحالات، في مجموعة بيانات عاطفية صغيرة
2. **中等。**实现类别加权逻辑回归(التراجع اللوجستي الموزن للطبقة):给 little-learn 传入 `class_weight="balanced"`أو التدابير المتحركة الذاتية.
3. **困难。**في دراسة النموذج العاطفي المتبقية على التدريب على جهاز فصيل الثاني، بناء جهاز فصيل الثاني، إعداد تجربة التسجيل، وإذا كان معدل الوقوف أقل من المستوى المتوقع، تحذير القارئ: مستوى فصيل الثاني للمهمات المتضاربة هو حوالي 50٪، معظم المحاولات الأولى تقع في هذا المستوى.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(تعالي القراءة)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html):奠基性综述,篇幅长, ولكن الأقسام الأربعة السابقة قد غطت جميع المحتوى التقليدي.
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/): عرض ثنائي الكلمات المرتبطة بسهولة بيس في مقالات قصيرة صعوبة في تجاوز مقالاتها.
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction):`CountVectorizer`.`TfidfVectorizer`及各调节参数的参考──
