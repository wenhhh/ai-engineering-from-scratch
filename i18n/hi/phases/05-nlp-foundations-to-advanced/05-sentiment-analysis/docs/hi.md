# 情感分析(भावना विश्लेषण)

> 经典的NLP 任务──传统文文分类需要掌握的大部分知识,都能在这里看到──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(प्रश्न)

 भोजन अच्छा नहीं था.( खाना नहीं है.

情感判断听起来简单:评论员说喜欢或不喜欢某种东西,给句标标个标签即可──它之所以成为经典的NLP 任务,是因为每种看起来简单的情况背后都藏藏着难例──否定会翻转含义,反也会使其反转──不坏虽然有两个带负意义的词,但整体却正面──情感符号带来的信号可能比周围文字还多──领域词汇也很重要:音乐评论中的词汇`tight`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `tight`अलग है।

情感分析 (情感分析) पारंपरिक एनएलपी के अभ्यास के प्रयोग का मैदान है। प्रत्येक सरल आधार को समझने के लिए (Baseline) क्यों एक विशिष्ट तरीके से विफल हो जाता है, हम समझ सकते हैं कि क्यों बेहतर मॉडल विकसित करना है।

## 概念(कन्सेप्ट)

传统情感分析分两步──

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**उदाहरण के लिए, सरल बेयिस, तर्कात्मक वापसी या समर्थन के लिए एक मॉडल है।

 सरल बेयिस सबसे सरल व्यवहार्य मॉडल है यह मानता है कि एक निश्चित लेबल के बाद, प्रत्येक विशेषता एक दूसरे से स्वतंत्र है; गणना अनुमान से `P(word | positive)``P(word | negative)`, तर्क के दौरान संभावनाओं को गुणा करना है। यह सरलता का आजादी का परिकल्पना स्पष्ट रूप से वास्तविकता के अनुरूप नहीं है, परिणाम आश्चर्यजनक रूप से अच्छे हैं। कारण यह है कि दुर्लभ ग्रंथों की विशेषताओं और मध्यम आकार के डेटा के सामने, वर्गीकरण अधिक ध्यान केंद्रित करता है प्रत्येक शब्द की प्रवृत्ति किस श्रेणी में है, बजाय इसके कि यह किस हद तक अधिक है।

逻辑归归修改了独立性假设── यह प्रत्येक विशेषता के लिए सीखने का अधिकार है, जिसमें नकारात्मक अधिकार शामिल है──`not good` के रूप में दोवचन शब्दकोश विशेषताएँ प्राप्त होती हैं  के लिए जो कभी भी चिह्नित नहीं किए गए दोवचन शब्दकोश, सरल बेयिस इस बिंदु तक नहीं करते हैं

```figure
sentiment-logits
```

## 动手实现(यह निर्माण)

### 步骤 1: वास्तविक迷你数据集(एक असली मिनी डेटासेट)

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

यहाँ छोटे डेटा के साथ काम किया गया है। वास्तविक काम में हजारों नमूने जैसे IMDb, SST-2, येलप ध्रुवीयता, गणित सिद्धांत पूरी तरह से समान हैं।

### 步骤 2: 零实现多项式朴素贝叶斯 (बहुपद साफ़-साफ़ से)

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

加性平滑(Additive smoothing) in alpha=1.0 时就是拉普拉斯平滑 (拉普拉斯平滑) .`alpha=0.01`,教学默认使用 `alpha=1.0`

### 步骤 3: शून्य से实现逻辑归归 (लॉजिकल रिग्रेशन)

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

L2 正则化(L2 नियमितकरण) यहाँ बहुत महत्वपूर्ण है`0.01`开始调参──

### 步骤 4:处理否定这个失效情况(प्रतिक्रिया इनकार)

考虑不好和不坏──词袋分类器 看到的是`{not, good}``{not, bad}`, प्रशिक्षण के आधार पर प्रशिक्षण में से कौन सा समूह अधिक सीखने के लिए आता है।`not_good`和 `not_bad`, उन्हें अलग-अलग लक्षणों के रूप में सीखें, आमतौर पर ऐसा ही पर्याप्त है।

यदि कोई द्विवचन शब्द नहीं है, तो एक और अधिक कड़वा लेकिन प्रभावी तरीका हैः**否定作用域标记（Negation scoping）**在否定词后的词元前加`NOT_`, अगले अंक के लिए जब तक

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

现在 `good``NOT_good`यह अलग-अलग विशेषताएं हैं, वर्गीकरण यंत्र उन्हें विपरीत दिशा में शक्ति दे सकता है।

### 步骤 5: महत्वपूर्ण मूल्यांकन सूचक (important evaluation indicator)

类别不平衡时, केवल看准确率会产生误导―― वास्तविक भावनात्मक语料 में आमतौर पर 70-80% सकारात्मक नमूना या 70-80% नकारात्मक नमूना होता है; हमेशा पूर्वानुमान बहुसंख्यक वर्गों को 80% सटीकता दर प्राप्त होती है, लेकिन कोई मूल्य नहीं है―― निम्नलिखित बातों की रिपोर्ट करनी चाहिएः

- **每类精确率与召回率（Per-class precision and recall）。**प्रत्येक वर्ग एक समूह, प्राप्त करने के लिए एक साधारण औसत (मैक्रो-औसत) प्राप्त किया जा सकता है और एक वर्ग संतुलन के एकल संख्यात्मक मूल्य को ध्यान में रखा जा सकता है।
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**विभिन्न वर्गों F1 विभाजन के बराबर अधिकार औसत  वर्ग असंतुलन में, सटीक दर  के स्थान पर इसका उपयोग करें
- **加权 F1（Weighted-F1，备选指标）。**जबकि, एक प्रकार की आवृत्ति वृद्धि के अनुसार, एक सामान्य औसत के साथ एक व्यापारिक अर्थ है।
- **混淆矩阵（Confusion matrix）。**报告原始计数―― किसी भी मानदंड सूचक को पहले से जांचना चाहिए, यह यह प्रकट कर सकता है कि मॉडल में दो श्रेणियों में से कौन सी मिश्रित है――
- **每类错误样本（Per-class error samples）。**प्रत्येक वर्ग में 5 गलत पूर्वानुमान और पढ़ने के लिए कोई विकल्प नहीं है।

 गंभीर असंतुलन के आंकड़ों के लिए % 95-5 से अधिक), रिपोर्ट **ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**, सटीकता दर से अधिक नहीं। AUPRC अल्पसंख्यक वर्ग के प्रति अधिक संवेदनशील है, जबकि अल्पसंख्यक वर्ग आमतौर पर आपके लिए चिंता का विषय है, जैसे कि कचरा, धोखाधड़ी, दुर्लभ भावनाएं।

**应避免的常见错误。**एक छोटे से औसत F1 (Micro-F1) के बजाय एक बड़े औसत F1 (Migro-F1) पर रिपोर्ट करते हुए, यह बहुसंख्यक वर्गों द्वारा अभिप्रेत है और आपको बहुत अधिक अंक प्राप्त होता है।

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

## 实际应用(इसे उपयोग करें)

थोड़ा सीखें, सही ढंग से पूरा कर सकते हैं।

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

ध्यान तीनः`stop_words=None`保留否定词;`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词── ये तीनों कीमती बातें, एसएसटी-2 के बीच की अंतर है, जो 75% की सटीकता दर और 85% की सटीकता दर के बीच है──

### 何時使用 ट्रांसफार्मर(जब एक ट्रांसफार्मर के लिए पहुँचने के लिए)

- 反检测(सर्कस्म का पता लगाने)  परंपरागत मॉडल यहाँ विफल होगा, कोई अपवाद नहीं 
- 文档中途情感发生变变的长评论──
- 基于方面情感分析 (आसपेक्ट आधारित भावना)  कैमरा बढ़िया था लेकिन बैटरी भयानक थी. (相机 अच्छा था, लेकिन电池 बहुत खराब है।
- गैर-अंग्रेजी, कम संसाधन भाषा (Low-resource language)

यदि उपरोक्त में से किसी एक क्षमता की आवश्यकता हो, तो सीधे चरण 7 तक कूदें।

### पुनः चर्चा可复现性陷(पुनर्निमाणता जाल)

重新训练情感模型是常规操作,重新评估却不是――论文准确率使用特定数据划分、特定预处理和特定分词器―― यदि नए मॉडल की तुलना मूल लाइन के साथ पूरी तरह से समान प्रवाह लाइन के साथ नहीं की जाती है, तो差值就会误导你――必需在自己的流水线上重新运行基线,而不是直接引用论文数字――

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**流水线中将 `apply_negation`इसके अतिरिक्त, छोटे से संवेदना डेटासेट पर माप F1  परिवर्तन।
2. **中等。**实现类别加权逻辑归归(वर्ग-वेट लॉजिस्टिक रेग्रिशन):给小学学习 传入 `class_weight="balanced"`, या स्व-निर्देशित आयामों में 90-10  श्रेणी के असंतुलन के आंकड़ों पर माप प्रभाव
3. **困难。**भावुक मॉडल अवशेष पर प्रशिक्षण दूसरा वर्गीकरण, निर्माण प्रतिकूलता परीक्षक, रिकॉर्ड प्रयोग सेटअप, जब सटीकता दर आकस्मिक स्तर से कम है, चेतावनी पाठक:

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读( आगे पढ़ना)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html):奠基性综述,篇幅长, लेकिन पहले चार भाग पारंपरिक तरीकों की पूरी सामग्री को कवर कर चुके हैं।
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/): दिखाएँ द्विवचन शब्द组加朴素贝叶斯短文上难以超越的论文──
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction):`CountVectorizer``TfidfVectorizer`及各调节参数的参考──
