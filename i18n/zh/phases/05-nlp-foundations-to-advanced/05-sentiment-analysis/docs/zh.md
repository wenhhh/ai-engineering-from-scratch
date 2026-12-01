# 情感分析 (情感分析)

> 经典的NLP任务. 传统文本分类需要掌握的大部分知识,都能在这里看到.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题问题问题

食物不好吃.食物不怎么样.

情感判断听起来很简单:评论员说喜欢或不喜欢某种东西,给句子标签个标签即可.它成为经典的NLP任务,因为每种看起来很简单的情况背后都藏着难例.`tight`时尚评论中`tight`没有什么不同.

情感分析是传统NLP的实践实验场所.理解每个简单基线 (基本线) 为什么会以特定的方式失败,就能理解为什么要发明更强大的模型. 本课从零实现简单贝叶斯基线,加入逻辑回归 (逻辑回归),并指出导致生产情感分析成为需要按照规范标准处理的问题.

## 概念:概念

传统情感分析分两步.

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**在标记样本上拟合线性模型,例如朴素贝叶斯、逻辑归归或支持向量机 ((SVM) ⋅

简单的贝叶斯是最简单的可行模型. 它假设给定标签后,每个特征是相互独立的.`P(word | positive)`与`P(word | negative)`由于这种理论的概率相乘. 对于单纯的独立性假设显然不符合现实,结果却很出色.

逻辑归归修改了独立性假设――它为每个特征学习权重,包括负权重――`not good`作为二元词组特征会得到负权重.

```figure
sentiment-logits
```

## 动手实现(建立它)

### 步骤1:真实的迷你数据集 (一个真正的迷你数据集)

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

实际工作使用了数万个样本,如IMDb,SST-2,Yelp极度,数学原理完全相同.

### 步骤2:从零实现多项式朴素贝叶斯(多数字天真贝伊斯从零开始)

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

加性平滑 (加性平滑) 添加式平滑 (加性平滑) 在alpha=1.0 时就是拉普拉斯平滑 (拉普拉斯平滑) 没有它,某类中未见过的词概率为零,取对数就会出现问题――实践中常用`alpha=0.01`,教学默认使用 `alpha=1.0`,我知道.

### 步骤3:从零实现逻辑回归 (从零实现逻辑回归)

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

图文特征稀疏,不加 L2,模型就会记住训练样本.`0.01`开始调参.

### 步骤 4:处理否定这一失效情况

考虑不好和不坏──词袋分类器看到的是`{not, good}`与`{not, bad}`根据训练中哪一组出现更多的学习.`not_good`和 `not_bad`它们通常是足够的.

如果没有二元词组,有一个更粗但有效的方法:**否定作用域标记（Negation scoping）**在否定词后的词元前加`NOT_`直到下一个标点.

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

现在`good`与`NOT_good`它们的重量可以相反方向.

### 步骤5:重要评估指标 (重要评估指标)

类别不平衡时,只看准确率会产生误导. 实际情感语料通常有70-80%正面样本或70-80%负面样本.

- **每类精确率与召回率（Per-class precision and recall）。**每类一组,取宏平均 (宏平均) 可以得到兼顾类平衡的单一数值.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**类别F1 分数等权平均――类别不平衡时,用它取代准确率――
- **加权 F1（Weighted-F1，备选指标）。**与宏平均相似,但按类别频率加权.
- **混淆矩阵（Confusion matrix）。**报告原始计数――在信任中任何标志标志前都应检查它,它可以揭示模型混了哪两个类型――
- **每类错误样本（Per-class error samples）。**每类抽取 5个错误预测并阅读.没有什么可以替代阅读真实错误.

对于严重不平衡的数据 (比率超过95-5),报告**ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**少数人群对少数人群更敏感,而少数人群通常是你关心的,如垃圾邮件,欺诈,稀有情感.

**应避免的常见错误。**在不平衡数据上报告微平均F1 (微F1) 而不是宏平均F1,会因为大多数类主导而得到很高的分数.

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

## 实际应用 (使用它)

简单学习用六行代码就能正确完成.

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

注意三点:`stop_words=None`保留否定词;`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词――这三个关键,正是SST-2上确率的75%基线与85%基线之间的区别――

### 何时使用变压器(什么时候达到变压器)

- 反检测 (刺检测) 传统模型在这里失效,没有例外.
- 文档中途情感发生变化长评论.
- 基于面积情感分析 (基于面积情感) 摄像头很棒,但电池很糟糕.
- 非英语、低资源语言(低资源语言)。多语言BERT可直接提供零样本(零射)基线。

如果需要上述任一能力,直接跳到阶段7 ((转former深入解析) 否则,TF-IDF加二元词组、否定处理,再配朴素贝叶斯或逻辑回归,就是你的2026年生产基线――

### 复现性陷 (复现性陷)

重新训练情感模型是常规操作,重新评估却不是――论文准确率使用特定数据分分,特定预处理和特定分词器――如果比较新模型与基线时不使用完全相同的流线,差值就会误导你――必须在自己的流线上重新运行基线,而不是直接引用论文数字――

## 交付成果(发送它)

保存为`outputs/prompt-sentiment-baseline.md`其他:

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

## 练习(练习)

1. **简单。**在小学学习中流水线将`apply_negation`为了预处理步骤,在小型情感数据集中测量F1变化.
2. **中等。**实现类别加权逻辑回归(类权重物流回归):给小学学习 传入 `class_weight="balanced"`综合 90-10 类不平衡数据的测量影响
3. **困难。**在情感模型残差上训练第二分类器,构建反检测器――记录实验设置――当准确率低于随机水平时警告读者:二分类反任务的随机水平约为50%,大多数初次尝试都落在这个水平――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(进一步阅读)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html)基本的综述,篇幅长,但前四节已经覆盖了传统方法的全部内容.
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/)简单的文本上难以超越的论文.
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)其他:`CountVectorizer`,我知道.`TfidfVectorizer`及各调节参数的参考.
