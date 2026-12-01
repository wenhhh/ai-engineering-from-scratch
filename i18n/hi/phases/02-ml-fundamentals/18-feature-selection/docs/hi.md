# विशेषता चयन

> विशेषता अधिक से अधिक नहीं है, बल्कि प्रतिभा के प्रति चयन है।

**Type:** Build
**Language:**पायथन
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
-  परस्पर सूचनाएँ क्यों सम्बंधितता के अपशिष्ट के अप्राकृतिक लक्षणों को पकड़ सकती हैं
- तुलना करें L1 正则化 (嵌入式选择) और RFE (包装式选择)
- ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ्

## 问题(प्रश्न)

आपके पास 500 विशेषताएं हैं। मॉडल प्रशिक्षण धीमा, लगातार अनुकूलित होता है, कोई भी यह समझा नहीं सकता कि यह क्या सीखा है। आप विशेषताओं को बढ़ाकर प्रदर्शन में सुधार करना चाहते हैं, परिणाम बदतर हैं।

यह आयाम की समस्या है। (अर्थात् आयाम की दुर्बलता) । (अर्थात् आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम की वृद्धि, या आयाम, या आयाम की वृद्धि या आयाम, या आयाम की वृद्धि या आयाम की वृद्धि या आयाम, या आयाम, या आयाम की वृद्धि या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या आयाम, या या आयाम, या या या या या या या या या या या या या या या या या या या या या या या या या या या या या याम, या या या या याम, या या या या याम, या या या या या याम, या या या या याम या या या या याम याम या या याम

विशेषता चयन ही समाधान हैः शोर को हटाना, अपर्याप्तता को हटाना, लक्ष्य जानकारी के लक्षणों को सही ढंग से बनाए रखना। परिणाम अधिक तेजी से प्रशिक्षण है, बेहतर सामान्यीकरण, मॉडल भी स्पष्ट रूप से समझा सकता है।

 लक्ष्य सभी उपलब्ध सूचनाओं का उपयोग नहीं करना है, बल्कि सही सूचनाओं का उपयोग करना है।

## 核心概念 (कन्सेप्ट)

### विशेषता चयन के तीन प्रकार के तरीके

प्रत्येक विशेषता चयन विधि निम्नलिखित तीन श्रेणियों में से एक में से एक हैः

```mermaid
flowchart TD
    A[特征选择方法] --> B[过滤法]
    A --> C[包装法]
    A --> D[嵌入法]

    B --> B1["方差阈值"]
    B --> B2["互信息"]
    B --> B3["卡方检验"]
    B --> B4["相关性过滤"]

    C --> C1["递归特征消除"]
    C --> C2["前向选择"]
    C --> C3["后向消除"]

    D --> D1["L1 / Lasso 正则化"]
    D --> D2["基于树的重要性"]
    D --> D3["弹性网络"]
```

**过滤法（Filter Methods）**प्रयोग करें आनुवंशिकता स्वतंत्र मूल्यांकन प्रत्येक विशेषता, मॉडल का उपयोग नहीं करते हैं।

**包装法（Wrapper Methods）** प्रशिक्षण मॉडल के माध्यम से गुणों का मूल्यांकन करें, मॉडल प्रदर्शन को स्कोर के रूप में देखें। परिणाम बेहतर हैं, लेकिन कई बार पुनः प्रशिक्षण की आवश्यकता है, लागत उच्च है।

**嵌入法（Embedded Methods）**मॉडल प्रशिक्षण के दौरान विशेषताएं चुनें। L1 विधिबद्धता वजन को शून्य तक दबाएगी, निर्णय के पेड़ को सबसे उपयोगी विशेषताओं के अनुसार विभाजित किया जाएगा। चयन एक साथ तैयार होने के दौरान होता है, न कि एक एकल चरणों में।

### 方差值(वैरिएंसी थ्रॉश)

सबसे सरल तरीका है। यदि एक विशेषता अलग-अलग नमूने में लगभग अपरिवर्तित है, तो इसमें लगभग कोई जानकारी नहीं है।

∙ एक विशेषता पर विचार करें, 1000 नमूनों में से 999 में से सभी 0.0 हैं, इसकी तुलना शून्य के करीब है।

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

设置值, उदाहरण के लिए 0.01, हटाने के लिए उस मूल्य से कम है सभी विशेषताएं── यह नियमित मात्रा या निकट-सामान्य मात्रा विशेषताएं हटा देगा, पूरी तरह से लक्ष्य परिवर्तन देखना आवश्यक नहीं──

适用时机: अन्य तरीकों से पहले पूर्व प्रसंस्करण के रूप में, लगभग शून्य लागत से स्पष्ट रूप से बेकार लक्षणों को पाया गया।

सीमा: उच्चतर भिन्नता का गुण अभी भी शुद्ध शोर हो सकता है।

### 互信息(आपसी जानकारी)

互信息衡知道特征 $X$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Y$अनिश्चितता में कमी आई है।

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

यदि $X$$Y$独立,$p(x, y) = p(x) \cdot p(y)$, पर संख्याएँ शून्य के लिए,$I(X; Y) = 0$$X$ प्रदान की गई $Y$信息越多,互信息越高──

संबंधिता के मुकाबले, महत्वपूर्ण लाभ यह है कि यह गैर-रेखीय संबंध को पकड़ सकता है। लक्षणों और उद्देश्यों के संबंधिता शून्य हो सकते हैं, लेकिन यदि संबंध दोहरे या आवृत्तिपूर्ण हैं, तो परस्पर सूचना अभी भी बहुत अधिक है।

连续特征先分箱离散化,即直方图估计――箱数影响估计: बहुत कम जानकारी खोई, बहुत अधिक शोर बढ़ी――常见选择为$\sqrt{n}$个箱,或斯特吉斯规则(Sturges' नियम,$1 + \log_2 n$)。

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除(रिकर्सिव फीचर उन्मूलन,RFE)

आरएफई एक पैकेजिंग विधि है, जो मॉडल के अपने लक्षणों का उपयोग करती हैः

1. सभी विशेषताएं प्रशिक्षण मॉडल के साथ
2. ⇒ महत्व क्रम, 线性模型 उपयोग系数, वृक्ष उपयोग शुद्धता नहीं घट
3.  सबसे महत्वपूर्ण लक्षणों में से एक या अधिक को हटाना
4. 重复, जब तक शेष लक्ष्य संख्या के लक्षण

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

模型 एक ही समय में सभी शेष लक्षणों को देखता है, इसलिए RFE 能考虑特征交互── हटाने से एक लक्षण अन्य लक्षणों को बदलने का महत्व है, जो इसे अधिक पूर्णता से अधिक बनाता है।

代价是训练模型 $N - \text{target}$Next── यदि 500 विशेषताएं हैं, तो लक्ष्य 10 को बनाए रखें, तो 490 बार प्रशिक्षण लेना चाहिए।

### L1 / लासो 正则化(L1 / लासो नियमन)

L1 औचित्य भारहीनता और अतिरिक्त हानि फ़ंक्शन

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

अल्फा  नियंत्रण विशेषता काटना ताकत──अल्फा 越高,越多权重会精确变为零──

                                                                                                                                                                                                                                                              

यह है एम्बेडेड विशेषता चयनः मॉडल प्रशिक्षण में सीखने में कौन सी विशेषताएं अनदेखी करती है, शून्य भार विशेषताएं वास्तव में हटा दी जाती हैं।

优点: केवल एक बार प्रशिक्षण,能处理相关特征, चुनें एक और अन्य权重置零, अधिकांश线性模型实现已内置支持──

सीमाएँ: केवल रैखिक मॉडल के लिए उपयुक्त, अप्रा रैखिक विशेषताओं का महत्व नहीं समझ सकते हैं।

### 基于树的特征重要性 (वृक्ष आधारित विशेषता महत्व)

决策树及其集成,如随机森林、梯度升升,天然能对特征排序──每次分化降低不纯度,分类使用基尼不纯度或,归用方差──带来更大不纯度降低的特征更重要──

समाहित करने के लिए$T$樹樹的随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

यह प्रत्येक विशेषता के लिए एकीकरण के महत्व के लिए एक अंक प्रदान करता है, जो कि गैर-रेखीय संबंधों और विशेषता के आदान-प्रदान को स्वचालित रूप से संसाधित करता है।

ध्यान देंः पेड़ की महत्व की ओर रुख कई अलग-अलग विशेषताएं हैं, अर्थात् उच्च आधार संख्या (उच्च कार्डिनलता) विशेषताएं हैं।

### 置换重要性(परिवर्तन महत्व)

एक प्रकार का मॉडल से जुड़ा नहीं तरीकाः

1.  प्रशिक्षण मॉडल, रिकॉर्ड सत्यापन डेटा पर आधारभूत प्रदर्शन
2. प्रत्येक विशेषता के लिए, माप प्रदर्शन में गिरावट आई है।
3. नीचे गिरना, विशेषताएं बढ़ना

打乱特征不影响性能,说明模型不依赖它;性能崩,则说明它至关重要──

परिवर्तन महत्व महत्वपूर्णता के आधारभूत अंतर से बचें, लेकिन गति धीमीः प्रत्येक विशेषता का एक बार पूर्ण मूल्यांकन किया जाना चाहिए, और स्थिर परिणाम प्राप्त करने के लिए कई बार दोहराया जाना चाहिए

### 方法对照表(तुलना तालिका)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(निर्णय प्रवाह चार्ट)

```mermaid
flowchart TD
    A[开始：特征选择] --> B{有多少特征？}
    B -->|"< 50"| C["从方差阈值 + 互信息开始"]
    B -->|"50-500"| D["先方差阈值，再 L1 或树重要性"]
    B -->|"> 500"| E["先方差阈值，再互信息过滤，对剩余特征运行 RFE"]

    C --> F{使用线性模型？}
    D --> F
    E --> F

    F -->|是| G["用 L1 正则化完成最终选择"]
    F -->|否：树模型| H["树重要性 + 置换重要性"]
    F -->|否：其他模型| I["用你的模型执行 RFE"]

    G --> J[验证：比较选中特征与全部特征]
    H --> J
    I --> J

    J --> K{性能改善了吗？}
    K -->|是| L["使用选中特征交付"]
    K -->|否| M["尝试其他方法或保留全部特征"]
```

```figure
f3-feature-prune
```

## 动手实现(यह निर्माण)

### 第 1 步:生成特征结构已知的合成数据 (ज्ञात विशेषता संरचना के साथ सिंथेटिक डेटा उत्पन्न करना)

```python
import numpy as np


def make_feature_selection_data(n_samples=500, seed=42):
    rng = np.random.RandomState(seed)

    x1 = rng.randn(n_samples)
    x2 = rng.randn(n_samples)
    x3 = rng.randn(n_samples)
    x4 = x1 + 0.1 * rng.randn(n_samples)
    x5 = x2 + 0.1 * rng.randn(n_samples)

    informative = np.column_stack([x1, x2, x3, x4, x5])

    correlated = np.column_stack([
        x1 * 0.9 + 0.1 * rng.randn(n_samples),
        x2 * 0.8 + 0.2 * rng.randn(n_samples),
        x3 * 0.7 + 0.3 * rng.randn(n_samples),
        x1 * 0.5 + x2 * 0.5 + 0.1 * rng.randn(n_samples),
        x2 * 0.6 + x3 * 0.4 + 0.1 * rng.randn(n_samples),
    ])

    noise = rng.randn(n_samples, 10) * 0.5

    X = np.hstack([informative, correlated, noise])
    y = (2 * x1 - 1.5 * x2 + x3 + 0.5 * rng.randn(n_samples) > 0).astype(int)

    feature_names = (
        [f"info_{i}" for i in range(5)]
        + [f"corr_{i}" for i in range(5)]
        + [f"noise_{i}" for i in range(10)]
    )

    return X, y, feature_names
```

हम जानते हैं कि वास्तविक संरचनाः विशेषता 04  में जानकारी है, जिसमें से 3 和 4 भी 0 和 1 के संबंधित प्रतिकृति हैं; विशेषता 59  के साथ संबंधित है; विशेषता 1019  शुद्ध शोर है।

### 第 2 步:方差值 (व्यारीएंस थ्रॉश)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### 第 3 步:离散互信息(आपसी जानकारी, विवशता)

```python
def discretize(x, n_bins=10):
    min_val, max_val = x.min(), x.max()
    if max_val == min_val:
        return np.zeros_like(x, dtype=int)
    bin_edges = np.linspace(min_val, max_val, n_bins + 1)
    binned = np.digitize(x, bin_edges[1:-1])
    return binned


def mutual_information(X, y, n_bins=10):
    n_samples, n_features = X.shape
    mi_scores = np.zeros(n_features)

    y_vals, y_counts = np.unique(y, return_counts=True)
    p_y = y_counts / n_samples

    for f in range(n_features):
        x_binned = discretize(X[:, f], n_bins)
        x_vals, x_counts = np.unique(x_binned, return_counts=True)
        p_x = dict(zip(x_vals, x_counts / n_samples))

        mi = 0.0
        for xv in x_vals:
            for yi, yv in enumerate(y_vals):
                joint_mask = (x_binned == xv) & (y == yv)
                p_xy = np.sum(joint_mask) / n_samples
                if p_xy > 0:
                    mi += p_xy * np.log(p_xy / (p_x[xv] * p_y[yi]))
        mi_scores[f] = mi

    return mi_scores
```

### 第 4 步:递归特征消除 (अवसरात्मक विशेषता समाप्ति)

```python
def simple_logistic_importance(X, y, lr=0.1, epochs=100):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y
        w -= lr * (X.T @ error) / n_samples
        b -= lr * np.mean(error)

    return w, b


def rfe(X, y, n_features_to_select=5, lr=0.1, epochs=100):
    n_total = X.shape[1]
    remaining = list(range(n_total))
    rankings = np.ones(n_total, dtype=int)
    rank = n_total

    while len(remaining) > n_features_to_select:
        X_subset = X[:, remaining]
        w, _ = simple_logistic_importance(X_subset, y, lr, epochs)
        importances = np.abs(w)

        least_idx = np.argmin(importances)
        original_idx = remaining[least_idx]
        rankings[original_idx] = rank
        rank -= 1
        remaining.pop(least_idx)

    for idx in remaining:
        rankings[idx] = 1

    selected_mask = rankings == 1
    return selected_mask, rankings
```

### 第 5 步:L1 特征选择(L1 विशेषता चयन)

```python
def soft_threshold(w, alpha):
    return np.sign(w) * np.maximum(np.abs(w) - alpha, 0)


def l1_feature_selection(X, y, alpha=0.1, lr=0.01, epochs=500):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y

        gradient_w = (X.T @ error) / n_samples
        gradient_b = np.mean(error)

        w -= lr * gradient_w
        w = soft_threshold(w, lr * alpha)
        b -= lr * gradient_b

    selected_mask = np.abs(w) > 1e-6
    return selected_mask, w
```

### 第6 步:基于简单决策树的重要性 (आधारित महत्व, सरल निर्णय वृक्ष)

```python
def gini_impurity(y):
    if len(y) == 0:
        return 0.0
    classes, counts = np.unique(y, return_counts=True)
    probs = counts / len(y)
    return 1.0 - np.sum(probs ** 2)


def best_split(X, y, feature_idx):
    values = np.unique(X[:, feature_idx])
    if len(values) <= 1:
        return None, -1.0

    best_threshold = None
    best_gain = -1.0
    parent_gini = gini_impurity(y)
    n = len(y)

    for i in range(len(values) - 1):
        threshold = (values[i] + values[i + 1]) / 2.0
        left_mask = X[:, feature_idx] <= threshold
        right_mask = ~left_mask

        n_left = np.sum(left_mask)
        n_right = np.sum(right_mask)

        if n_left == 0 or n_right == 0:
            continue

        gain = parent_gini - (n_left / n) * gini_impurity(y[left_mask]) - (n_right / n) * gini_impurity(y[right_mask])

        if gain > best_gain:
            best_gain = gain
            best_threshold = threshold

    return best_threshold, best_gain


def tree_importance(X, y, n_trees=50, max_depth=5, seed=42):
    rng = np.random.RandomState(seed)
    n_samples, n_features = X.shape
    importances = np.zeros(n_features)

    for _ in range(n_trees):
        sample_idx = rng.choice(n_samples, size=n_samples, replace=True)
        feature_subset = rng.choice(n_features, size=max(1, int(np.sqrt(n_features))), replace=False)

        X_boot = X[sample_idx]
        y_boot = y[sample_idx]

        tree_imp = _build_tree_importance(X_boot, y_boot, feature_subset, max_depth)
        importances += tree_imp

    total = importances.sum()
    if total > 0:
        importances /= total

    return importances


def _build_tree_importance(X, y, feature_subset, max_depth, depth=0):
    n_features = X.shape[1]
    importances = np.zeros(n_features)

    if depth >= max_depth or len(np.unique(y)) <= 1 or len(y) < 4:
        return importances

    best_feature = None
    best_threshold = None
    best_gain = -1.0

    for f in feature_subset:
        threshold, gain = best_split(X, y, f)
        if gain > best_gain:
            best_gain = gain
            best_feature = f
            best_threshold = threshold

    if best_feature is None or best_gain <= 0:
        return importances

    importances[best_feature] += best_gain * len(y)

    left_mask = X[:, best_feature] <= best_threshold
    right_mask = ~left_mask

    importances += _build_tree_importance(X[left_mask], y[left_mask], feature_subset, max_depth, depth + 1)
    importances += _build_tree_importance(X[right_mask], y[right_mask], feature_subset, max_depth, depth + 1)

    return importances
```

### 第7 步:运行并比较所有方法(सभी विधियों को चलाएं और तुलना करें)

कोड फ़ाइल एक ही संश्लेषित डेटासेट पर सभी पांच तरीकों से काम करती है, प्रिंट करने के लिए एक पत्रक, प्रत्येक विधि के चयन के लक्षणों को प्रदर्शित करती है।

## 实际应用(इसे उपयोग करें)

उपयोग करके, आप इनपुट में चयनित कर सकते हैंः

```python
from sklearn.feature_selection import (
    VarianceThreshold,
    mutual_info_classif,
    RFE,
    SelectFromModel,
)
from sklearn.linear_model import Lasso, LogisticRegression
from sklearn.ensemble import RandomForestClassifier

vt = VarianceThreshold(threshold=0.01)
X_filtered = vt.fit_transform(X)

mi_scores = mutual_info_classif(X, y)
top_k = np.argsort(mi_scores)[-10:]

rfe_selector = RFE(LogisticRegression(), n_features_to_select=10)
rfe_selector.fit(X, y)
X_rfe = rfe_selector.transform(X)

lasso_selector = SelectFromModel(Lasso(alpha=0.01))
lasso_selector.fit(X, y)
X_lasso = lasso_selector.transform(X)

rf = RandomForestClassifier(n_estimators=100)
rf.fit(X, y)
importances = rf.feature_importances_
```

शून्य से प्राप्त करने से प्रत्येक विधि के भीतर की वास्तविक प्रक्रिया का प्रदर्शन किया गया हैः`var(X, axis=0)`तथा लागू करना; परस्पर सूचना को एक साथ संयोजित करना; र्फ्रेशिंग का एक चक्र है; र्फ्रेशिंग का एक चक्र है; र्फ्रेशिंग का एक चक्र है; र्फ्रेशिंग का एक चक्र है; र्फ्रेशिंग का एक चरण है; र्फ्रेशिंग का एक चरण है; र्फ्रेशिंग का एक चरण है।

 संस्करण में वृद्धि हुई है रू棒性, उदाहरण के लिए पारस्परिक_info_classif उपयोग के द्वारा निकट निकटता घनत्व अनुमान और न कि विभाजन बॉक्स, भी के माध्यम से 实现加速,并支持流水线集成──

## 交付成果(जहाज यह)

本课产出:
- `outputs/skill-feature-selector.md`: चुनें सही विशेषता चुनने के तरीके का त्वरित खोज निर्णय वृक्ष

## 练习(अनुশীলन)

1. **前向选择（Forward Selection）：** RFE की विपरीत प्रक्रिया को प्राप्त करना                                                                                                                                                                                                                                                          

2. **稳定性选择（Stability Selection）：**运行 L1 विशेषता चयन 50 बार, प्रति बार उपयोग के साथ 80% डेटा से नमूना और थोड़ा अलग अल्फा है।

3. **多重共线性检测（Multicollinearity Detection）：**计算所有特征的相关矩阵――实现函数,给定相关值,例如 0.9, प्रत्येक उच्चतम संबंधित विशेषता में से एक को हटाना, लक्ष्य परस्पर सूचना से अधिक उच्च को बरकरार रखना――合成数据集 पर परीक्षण,验证 यह冗余相关特征 को हटाने में सक्षम है――

4. **特征选择流水线：**एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा में एक धारा एक धारा एक धारा में एक धारा एक धारा एक धारा में एक धारा में एक धारा में एक धारा एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा एक धारा एक धारा में एक धारा में एक धारा में एक धारा में एक धारा एक धारा एक धारा में एक धारा एक धारा एक धारा में एक धारा में एक धारा में एक धारा में एक धारा एक धारा में एक धारा में एक धारा एक धारा में एक धारा में एक धारा में एक धारा में एक धारा

5. **从零实现置换重要性：**प्रत्येक विशेषता के लिए 10 बार, F1 का औसत घटता है।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过滤法（Filter Method） | “独立评价特征” | 不训练模型，使用统计量分别评估和排序每个特征的选择方法 |
| 包装法（Wrapper Method） | “让模型挑特征” | 训练模型评估特征子集，以性能为选择标准的方法 |
| 嵌入法（Embedded Method） | “模型训练时选择特征” | 在拟合过程中进行特征选择，例如 L1 正则化将权重压到零 |
| 互信息（Mutual Information） | “一个变量告诉你多少另一个变量的信息” | 衡量已知 $X$ 后 $Y$ 的不确定性降低多少，同时捕捉线性和非线性依赖 |
| 递归特征消除（Recursive Feature Elimination） | “训练、排序、剪除、重复” | 训练模型、移除最不重要特征、重复直到目标数量的迭代包装法 |
| L1 / Lasso 正则化（L1 / Lasso Regularization） | “杀掉特征的惩罚” | 将权重绝对值之和加入损失，把不重要特征的权重精确压到零 |
| 方差阈值（Variance Threshold） | “移除常量特征” | 删除跨样本方差低于指定阈值的特征，过滤无信息特征 |
| 特征重要性（Feature Importance） | “哪些特征最重要” | 表示各特征对预测贡献的得分，来自树分裂增益或线性模型系数大小 |
| 置换重要性（Permutation Importance） | “打乱并测量损害” | 随机打乱各特征值，测量模型性能下降，以评估重要性 |
| 维度灾难（Curse of Dimensionality） | “特征太多，数据不够” | 增加特征使特征空间体积指数增长，数据变稀疏、距离失去意义的现象 |

## 延伸阅读( आगे पढ़ना)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): विशेषता चयन विधि का आधार, आज तक व्यापक रूप से उद्धृत
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html):带代码示例的过法、包装法和嵌入法实践参考
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932): संयोजन एवं विशेषता चयन, प्राप्त करने योग्य परिणाम
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25): दिखाएँ कि वृक्ष महत्व का आधार संख्यात्मक अंतर, और विकल्प के रूप में शर्त महत्व का प्रस्ताव
