# 情感分析(Sentiment Analysis)

> 经典 NLP 任务──传统文文分类需要掌握大部分知识,都能在这里看到──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(Vấn đề)

Món ăn không tuyệt vời.(món ăn không sao.

情感判断听起来简单:评论员说喜欢或不喜欢某种东西,给句标标个标签即可──它之所以成为经典的NLP 任务,是因为每种看似简单的情况背后都藏藏着难例──否定会翻转含义,反也会使它反转──不坏虽然有两个带负意义的词,整体却是正面的──表情符号带带来的信号可能比周围文字还多──领域词汇也很重要:音乐评论中的词汇`tight`Trong khi đó,`tight`Không giống nhau.

情感分析 là một thực tế thực tế của NLP truyền thống.  hiểu mỗi đơn giản cơ sở (Baseline) tại sao sẽ thất bại theo một cách cụ thể,就能理解为什么需要发明更强的模型.  Bán bài học từ零实现朴素贝叶斯基线,加入逻辑归归 (Logistic regression),并指出哪些陷使生产情感分析成为需要按照规范标准处理的问题.

## 概念(The Concept)

传统情感分析分两步──

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**Trong mô hình biểu thị được thiết kế trên mô hình xích đạo, ví dụ: đơn giản Bayes, logic regression hoặc hỗ trợ mô hình máy (SVM)

朴贝叶斯 là mô hình dễ thực hiện đơn giản nhất. Nó giả định được đặt nhãn, mỗi đặc điểm độc lập với nhau; từ ước tính số.`P(word | positive)`Với`P(word | negative)`, lý thuyết sẽ tăng tỷ lệ. giả định độc lập của  đơn giản  này rõ ràng không phù hợp với thực tế, kết quả là khá kỳ lạ.

Logica regression sửa đổi giả thuyết độc lập. Nó cho mỗi đặc điểm học tập trọng lượng, bao gồm cả trọng lượng负.`not good`作为二元词组特征会得到负权重. Đối với các từ组二元 chưa từng được đánh dấu, đơn giản là BYES không làm đến điểm này.

```figure
sentiment-logits
```

## 动手实现(Construit It)

### 步骤 1: thực tế迷你数据集(Một bộ dữ liệu mini thực sự)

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

Đây là một trong những cách để sử dụng dữ liệu nhỏ. Thực tế, nó sử dụng hàng ngàn mẫu, như IMDb, SST-2, và các nguyên tắc toán học là hoàn toàn giống nhau.

### 步骤 2: Từ零实现多项式朴素贝叶斯(Multinomial Naive Bayes từ đầu)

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

加性平滑(Additive smoothing) 在 alpha=1.0 时就是拉普拉斯平滑 (Laplace smoothing) ⋅没有它,某类别中未见过的词概率为零,取对数就会出问题──实践中常用`alpha=0.01`,教学默认使用 `alpha=1.0`

### 步骤 3: Từ zero实现逻辑回归(Logistic regression từ đầu)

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

L2 正则化(L2 regularisation) ở đây rất quan trọng.`0.01`开始调参。

### 步骤 4: xử lý từ chối tình huống này thất bại

考虑không tốt和không xấu──词袋分类器看的是`{not, good}`Với`{not, bad}`, sẽ dựa trên tập luyện trong nhóm nào xuất hiện nhiều hơn để học.`not_good`和 `not_bad`, coi chúng là các đặc điểm khác nhau, thường là đủ.

Nếu không có từ ngữ hai元, có một cách thô hơn nhưng hiệu quả hơn:**否定作用域标记（Negation scoping）**                                                                                                                                                                                                                                                              `NOT_`, cho đến điểm tiếp theo cho đến điểm tiếp theo.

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

现在 `good`Với`NOT_good`Các phân loại có thể cung cấp cho chúng trọng lượng ngược lại.

### 步骤 5: quan trọng đánh giá chỉ số

Khi phân loại không cân bằng, chỉ có tỷ lệ xác định sẽ tạo ra sai lầm. Thuật ngữ cảm xúc thực thường có 70-80% mẫu hình chính xác hoặc 70-80% mẫu tiêu cực.

- **每类精确率与召回率（Per-class precision and recall）。**Mỗi nhóm, lấy trung bình lớn (Macro-average) có thể được xem xét như một số lượng đơn lẻ của các nhóm cân bằng.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**Các loại F1 phân số của bình đẳng quyền trung bình.
- **加权 F1（Weighted-F1，备选指标）。**Khi không cân bằng có ý nghĩa kinh doanh, báo cáo với trung bình F1
- **混淆矩阵（Confusion matrix）。**报告原始计数―― 在信任任何标标标前都应检查它, nó có thể tiết lộ mô hình trộn lẫn hai loại nào──
- **每类错误样本（Per-class error samples）。**Mỗi lớp rút ra 5 个错误预测并阅读──没有什么能替代阅读真错──

Đối với dữ liệu bất cân nặng ( tỷ lệ lớn hơn 95-5), báo cáo**ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**, thay vì tỷ lệ xác thực. AUPRC nhạy cảm hơn với các nhóm thiểu số, trong khi nhóm thiểu số thường là những gì bạn quan tâm, chẳng hạn như thư rác, lừa đảo, tình cảm hiếm hoi.

**应避免的常见错误。**Trong dữ liệu không cân bằng, báo cáo trung bình nhỏ F1 (Micro-F1) thay vì trung bình lớn F1, sẽ được thống trị bởi đa số các loại và có vẻ như có tỷ lệ rất cao.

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

## 实际应用( Sử dụng nó)

Làm gì để học được với 6 code thì có thể hoàn thành đúng.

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

chú ý 3 điểm:`stop_words=None`保留否定词;`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词──Thês ba关, chính là sự khác biệt giữa SST-2 trên tỷ lệ xác thực 75% của đường gốc và 85% của đường gốc──

### 何时使用 Transformer(Khi để đạt đến một biến thể)

- 反检测(Sarkast detection) : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : 
- 文档中途情感发生变变长评论──
- 基于方面情感分析 (基于方面情感分析) Camera rất tuyệt nhưng pin rất tệ. (相机 rất tốt, nhưng电池 rất kém.
- Không tiếng Anh, ngôn ngữ có nguồn lực thấp, nhiều ngôn ngữ, có thể cung cấp trực tiếp không mẫu, không có nguồn lực.

Nếu cần phải đề cập đến năng lực, nhảy trực tiếp đến giai đoạn 7 (Transformer deep into resolution) ⋅ nếu không, TF-IDF 加二元词组、否定处理,再配朴素贝叶斯或逻辑归归,就是你的2026年生产基线──

### Nói về cái bẫy tái hiện (The reproducibility trap)

Một mô hình cảm xúc mới được đào tạo là một hoạt động thông thường, nhưng không phải là một đánh giá lại. Tỷ lệ chính xác của bài luận sử dụng phân vùng dữ liệu cụ thể, xử lý trước và phân từ cụ thể. Nếu so sánh mô hình mới với dòng chữ không sử dụng dòng chảy hoàn toàn giống nhau, giá trị khác biệt sẽ sai lầm bạn.

## 交付成果(Ship It)

保存为 `outputs/prompt-sentiment-baseline.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong một chút học 流水线中将 `apply_negation`Ngoài ra, trong các bước xử lý trước, F1 thay đổi trong tập dữ liệu tình cảm nhỏ.
2. **中等。**实现类别加权逻辑归归(Trong lớp trọng lượng hậu cần regression):给 little-learn 传入 `class_weight="balanced"`, hoặc tự hướng gradient                                                                                                                                                                                                                                                            
3. **困难。**Trong mô hình cảm xúc còn lại, tập luyện các phân loại thứ hai, xây dựng các kiểm tra phản, lập trình các thí nghiệm ghi chép.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html):奠基性综述,篇幅长, nhưng phần trước đã bao gồm toàn bộ nội dung của phương pháp truyền thống.
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/): trình bày 2元词组加朴素贝叶斯 trong văn bản ngắn khó vượt qua bài luận.
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)- Có thể là:`CountVectorizer``TfidfVectorizer`及各调节参数的参考──
