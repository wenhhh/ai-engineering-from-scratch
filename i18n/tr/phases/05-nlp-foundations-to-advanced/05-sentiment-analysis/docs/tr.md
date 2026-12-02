# 情感分析(Sentiment Analizi)

> Klasik NLP  görevleri, geleneksel metin sınıflarının sahip olması gereken bilgilerin büyük bir kısmını burada görebilirsiniz.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(Problem)

Yemek çok iyi değildi. Yemek nasıl?

情感判断听起来简单:评论员说喜欢或不喜欢某种东西,给句标标个标签即可──它之所以成为经典 NLP 任务,是因为每种看似简单的情况背后都藏藏着难例──否定会翻转含义,反也会使它反转──不坏虽然有两个带负面的意思,整体却正面──表情符号带带来的信号可能比周围文字还多──领域词汇也很重要:音乐评论中的词汇`tight`Zamanla birlikte`tight`Farklı bir şey.

情感分析, geleneksel NLP'nin pratik deney alanıdır. Her basit temelini anlamak, daha güçlü bir model geliştirmek için neden başarısız olduğunu anlamak, 情感分析'ın neden belirli bir şekilde başarısız olduğunu anlamak, 情感分析'ın neden başarısız olduğunu anlamak, 情感分析'ın neden daha güçlü bir model geliştirilmesi gerektiğini anlamak, 情感分析'ın neden başarısız olduğunu anlamak, 情感分析'ın neden başarısız olduğunu anlamak, 情感分析'ın neden standart standartlara göre işlenmesi gerektiği konusunda bir sorun oluşturduğunu belirtmek.

## 概念(Konsep)

傳統情感分析分兩步──

1. **表示（Represent）。**Bunu yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak, bu tür bir şey yaparak,
2. **分类（Classify）。**Etiket örneğinde, örneğin basit bir model için uygun bir model olarak, basit bir model olarak, mantıksal bir dönüşüm veya destekleme için bir model olarak,

Basitçe Bayes en basit uygulanabilir modeldir. Her özellik birbirinden bağımsız olarak belirlenmiş bir etiket verildiği varsayılır.`P(word | positive)`ile`P(word | negative)`Bu basit bağımsızlık varsayımının gerçekle uyumlu olmadığı açıkça görülüyor, sonuçlar ise garip bir şekilde iyi. Sebep ise, nadir metin özellikleri ve orta ölçekli verilerle karşı karşıya kalmak, sınıflandırma makinesi, her kelimenin hangi sınıfın eğilimine daha fazla önem veriyor, daha büyük bir eğilim derecesine değil.

逻辑归修改了独立性假设──它为每个特征学习权重,包括负权重──`not good`Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak,

```figure
sentiment-logits
```

## 动手实现(Build It)

### 步骤 1: gerçek迷你数据集(Gerçek bir mini-data set)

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

Bu yüzden, bu yöntemin en iyi yolu, bu yöntemin en iyi yönünü ve en iyi yönünü öğrenmek.

### 步骤 2: from零实现多项式朴素贝叶斯(Multinomial Naive Bayes sıfırdan)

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

加性平滑(Additive smoothing) 在 alfa=1.0 时就是拉普拉斯平滑 (Laplace smoothing) ⋅没有它,某类别中未见过的词概率为零,取对数就会出问题──实践中常用`alpha=0.01`,教学默认使用 `alpha=1.0`- Evet.

### 步骤 3: 零实现逻辑回归 (sırftan başlangıçta lojistik geri dönüş)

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

L2 düzenlenmesi (L2 düzenlenmesi) burada çok önemlidir.`0.01`開始调参。

### 步骤 4:处理否定这个失效情况(Handelment negation)

考虑not good和not bad──词袋分类器 görüyorum `{not, good}`ile`{not, bad}`, eğitimden hangi grubu daha fazla öğrenmek için ortaya çıkacak.`not_good`和 `not_bad`Bu, öğrenme özellikleri olarak görme, genellikle yeterli.

Eğer ikili kelime yoksa, daha kaba ama etkili bir yöntem vardır:**否定作用域标记（Negation scoping）**──在否定词后的词元前加 `NOT_`Sonraki noktaya kadar.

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

Şimdi .`good`ile`NOT_good`Bu özellikler, sınıflandırıcıların, karşı yönde ağırlık verebildikleri için farklı özellikler içerir.

### 步骤 5: önemli değerlendirme göstergesi (important evaluation indicator)

类不平衡时,只看准确率会产生误导――真情语料通常有70~80%正面样本或70~80%负面样本;始终预测大多数类分类器可获得80%准确率,但无价值──以下各项应报告:

- **每类精确率与召回率（Per-class precision and recall）。**Her sınıf bir grup, makro ortalama elde edilebilir ve sınıf dengelenmesinin tek bir değeri vardır.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**F1 sınıfı bölü sayısı eşitlik ortalaması.
- **加权 F1（Weighted-F1，备选指标）。**Büyük ortalama ile benzer, ancak sınıf sıklığı oranı arttırmakla birlikte.
- **混淆矩阵（Confusion matrix）。**報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告原始計. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告. 報告.
- **每类错误样本（Per-class error samples）。**Her sınıf çekmek 5 yanlış tahmin ve okumak. Gerçek yanlışları okumak için hiçbir şey değiştiremez.

 ciddi dengesizlik verileri için % 95-5'ten fazla) rapor**ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**AUPRC, azınlığa daha duyarlı, azınlık genellikle sizin için önemli olan şeylerden biridir, örneğin çöp posta, aldatmaca, nadir duygulara.

**应避免的常见错误。**Mikro-F1'den daha yüksek bir ortalama olarak görünebilir.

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

## 实际应用(Use It)

Küçük bir öğrenme, tam olarak tamamlanacak.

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

Dikkat et üç nokta:`stop_words=None`保留否定词;`ngram_range=(1, 2)`加入二元词组,使 `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词──These three key, is exactly the difference between SST-2'nin %75'lik ve %85'lik doğruluk oranı arasındaki fark──

### 何时使用 Transformer(Transformer için ne zaman ulaşmak)

- Karşılıklı bir şekilde, bu konuda bir istisna yok.
- 文档中途情感发生变变长评论──
- 基于方面情感分析(Aspect-based sentiment) ・・・Kamera harika ama batarya korkunçtu. (相机 çok iyi, ama bateri çok kötü。) You need to将情感归归属到具体方面, only can use Transformer 或结构化输出模型。
- Non英语、低资源语言(Low-resource language) ・・・多语言 BERT 可直接提供零样本(Zero-shot)基线。

Eğer yukarıda anlatılan bir yeteneğe ihtiyacın varsa, doğrudan aşama 7'ye atla.

### Yeniden tekrarlanabilirlik tuzağı)

Yeni bir eğitim duygusal modeli, normal bir işlemdir, yeniden değerlendirilmek değil. Çalışma doğruluğu oranı belirli veri ayırt etme, belirli önceden işleme ve belirli bir sözcük aracı kullanır. Yeni bir model ile temel hattı karşılaştırırken tamamen aynı akış hattı kullanmazsanız, fark değeri sizi yanıltır.

## 交付成果(Gemiş Yap)

保存为 `outputs/prompt-sentiment-baseline.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Küçük bir öğrenme akışında .`apply_negation`Daha önceden işleme adımları için, küçük duygusal veri kümesi üzerinde ölçüm F1  değişimleri
2. **中等。**实现类别加权逻辑回归(Sınıf ağırlıklı lojistik geri dönüşü):给 little-learn 传入 `class_weight="balanced"`, veya kendiliğinden yönlendirilmiş derecede.
3. **困难。**Duygu modelinin geri kalanında antrenman ikinci sınıflandırma makinesi, inşa etmek için bir antı tester. Kayıt deney ayarlaması.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(Daha Fazla Okumak)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html)Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir de, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, bir de, de, de, bir de, de, de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/)Bu nedenle, bu konularda, bir teklifinin daha fazla kullanımı için daha fazla bilgi verilmesi gerekir.
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)- ...`CountVectorizer`- Evet.`TfidfVectorizer`及各调节参数的参考──
