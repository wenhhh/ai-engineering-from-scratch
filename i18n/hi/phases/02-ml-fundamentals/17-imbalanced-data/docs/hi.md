# 处理不平衡数据(असम संतुलित डेटा को संभालना)

> जब 99% डेटा सामान्य है, तो सटीकता झूठ है।

**Type:** Build
**Language:**पायथन
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से SMOTE को प्राप्त करने में अंतर
- उपयोग F1、AUPRC 和马修斯 संबंधित系数(मैथ्यूस सहसंबंध गुणांक) सटीकता दर आकलन के बजाय
- तुलना करें वर्गवर्ग भारोत्तोलन) मूल्य调优 (तारेख समायोजन) और重采样 (उदाहरण) रणनीति,为给定不平衡比例选择合适方法
-  संरचना संयोजन SMOTE 类权重和值优化完整不平衡数据流水线

## 问题(प्रश्न)

आपने एक धोखाधड़ी परीक्षण मॉडल बनाया, सटीकता दर 99.9% तक पहुंच गई, आपने इसे एक बार मनाया, फिर पाया कि यह प्रत्येक लेनदेन के लिए पूर्वानुमान है।

यह कोई प्रक्रिया त्रुटि नहीं है। जब केवल 0.1% के लेनदेन धोखाधड़ी होते हैं, तो ऐसा करना बहुत उचित है।

वास्तविक महत्वपूर्ण विभाजनः रोग निदान सकारात्मकता दर 1% , नेटवर्क घुसपैठ आक्रमण दर 0.01%, निर्माण दोष दर 0.5%, कचरा मेल का 20% , ग्राहक प्रवाह दर 5% 

 सटीकता दर विफलता, क्योंकि यह सभी सही भविष्यवाणियों को समान रूप से देखता है सही ट्रेडिंग को सामान्य ट्रेडिंग के साथ सही पकड़ धोखाधड़ी, सटीकता दर के लिए समान योगदान; लेकिन पकड़ धोखाधड़ी मॉडल के अस्तित्व का पूरा कारण है हमें मॉडल को दुर्लभ लेकिन महत्वपूर्ण वर्गों के संकेतकों, तकनीकों और प्रशिक्षण रणनीतियों पर ध्यान केंद्रित करने की आवश्यकता है

## 核心概念 (कन्सेप्ट)

### 准确率为何失效 (क्यों सटीकता विफल)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

模型 ने किसी भी धोखाधड़ी, बीमारी या कमी को नहीं पकड़ा, लेकिन सटीकता दर 99% कहती है।

### 更好的指标(बेटर मेट्रिक्स)

**精确率（Precision）**= $\text{TP} / (\text{TP} + \text{FP})$ सभी सही नमूने में, क्या सही के लिए कितना सही है? उच्च सटीकता दर का मतलब है कि कम गलत रिपोर्टिंग

**召回率（Recall）**= $\text{TP} / (\text{TP} + \text{FN})$ सभी वास्तविक वास्तविक वर्गों में, पकड़े जाने के लिए कितना? उच्च पुनरावृत्ति दर का मतलब है खोए गए वास्तविक वर्गों में से कम 

**F1 得分（F1 Score）**= $2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$ यह औसत संख्या है, सटीकता दर और पुनर्विक्रय दर के चरम असंतुलन में, जो गणना के औसत से अधिक भारी है

**F-beta 得分（F-beta Score）**= $(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$$\beta > 1$时更重视召回率,$\beta < 1$时更重视精确率──欺诈检测常用F2,因为漏掉欺诈比误报更糟──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）** AUC-ROC के समान है, लेकिन असंतुलित डेटा के लिए अधिक जानकारी है  AUPRC के साथ-साथ वर्गों के समान है, जो कि 0.5 के रूप में नहीं है, इसलिए सुधार को देखना आसान है

**马修斯相关系数（Matthews Correlation Coefficient）**= $(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$॰ श्रेणी -1 से +1 तक है, केवल दो श्रेणियों के मॉडल ही अच्छा प्रदर्शन करते हैं।

उपरोक्त के लिए  हमेशा  नकारात्मक प्रकार के मॉडल:$\text{precision} = 0/0$, अपरिभाषित, आमतौर पर 0 के लिए सेट किया जाता है;$\text{recall} = 0/10 = 0$.$\text{F1} = 0$.$\text{MCC} = 0$ ये संकेत सही ढंग से मॉडल की कोई मूल्य नहीं है

### 不平衡数据流水线 (असंतुलित डेटा पाइपलाइन)

```mermaid
flowchart TD
    A[不平衡数据集] --> B{不平衡比例？}
    B -->|轻度：80/20| C[类别权重]
    B -->|中度：95/5| D[SMOTE + 阈值调优]
    B -->|重度：99/1| E[SMOTE + 类别权重 + 阈值]
    C --> F[训练模型]
    D --> F
    E --> F
    F --> G[使用 F1 / AUPRC / MCC 评估]
    G --> H{足够好吗？}
    H -->|否| I[尝试其他策略]
    H -->|是| J[部署并监控]
    I --> B
```

### 合成少数类过采样技术(SMOTE: सिंथेटिक अल्पसंख्यक ओवरसैम्पलिंग तकनीक)

随机过采样复制现有少数类样本―― यह प्रभावी है, लेकिन मॉडल बार-बार पूरी तरह से एक ही बिंदु देखते हैं, वहाँ过拟风险――

SMOTE 创建合理但并非副本的新合成少数类样本──算法如下:

1. प्रत्येक अल्पसंख्यक के लिए$x$, अन्य कुछ प्रकार के नमूनों में से खोजें$k$个最近邻
2. 随机选择一个邻居
3. $x$पड़ोसी के साथ लाइन पर नया नमूना बनाएं

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

यह वास्तविक वर्ग बिंदुओं के बीच में एक नमूना उत्पन्न करता है, एक ही विशेषता वाले स्थानिक क्षेत्र में, न कि केवल प्रतिकृति डेटा में।

```mermaid
flowchart LR
    subgraph Original["原始少数类点"]
        P1["x1 (1.0, 2.0)"]
        P2["x2 (1.5, 2.5)"]
        P3["x3 (2.0, 1.5)"]
    end
    subgraph SMOTE["SMOTE 生成"]
        direction TB
        S1["选择 x1，邻居 x2"]
        S2["随机取 t = 0.4"]
        S3["new = x1 + 0.4*(x2-x1)"]
        S4["new = (1.2, 2.2)"]
        S1 --> S2 --> S3 --> S4
    end
    Original --> SMOTE
    subgraph Result["增广后的集合"]
        R1["x1 (1.0, 2.0)"]
        R2["x2 (1.5, 2.5)"]
        R3["x3 (2.0, 1.5)"]
        R4["合成点 (1.2, 2.2)"]
    end
    SMOTE --> Result
```

### 采样策略比较(सैंपलिंग रणनीतियों की तुलना)

**随机过采样（Random Oversampling）**: कम वर्गों के नमूने को दोहराएं, संख्या को बहुमत वर्ग के समान बनाएं।
- 优点:简单, कोई सूचना हानि नहीं
- 缺点: पूर्ण重复的点导致过适合, प्रशिक्षण समय बढ़ गया

**随机欠采样（Random Undersampling）**: हटाएं बहुमत वर्ग नमूना, संख्या को अल्पसंख्यक वर्ग के समान बनाएं
- 优点: प्रशिक्षण快,简单
- 缺点: बहुसंख्यक उपयोगी डेटा को छोड़ना, अधिक

**SMOTE**: जोड़कर मूल्य उत्पन्न करके संश्लेषित कुछ प्रकार के नमूने
- 优点: नए डेटा पॉइंट उत्पन्न करना, तुलनात्मक रूप से अनुकूलित
- 缺点: संभवतः निर्णय सीमा के पास उत्पन्न शोर नमूना, मतलबी वर्ग वितरण पर विचार न करें

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(कक्षा भार)

डेटा को नहीं, बल्कि मॉडल को गलतियों के प्रति व्यवहार करने के तरीके को बदलना है।

950 नकारात्मक वर्गों के साथ 50 सकारात्मक वर्गों के प्रश्नों के लिएः
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- 正类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

सही वर्ग का भार नकारात्मक वर्ग के 19 गुना है। गलत वर्ग के एक नकारात्मक वर्ग के नमूने की कीमत, गलत वर्ग के 19 नकारात्मक वर्ग के नमूने के बराबर है, इसलिए मॉडल को अल्पसंख्यक वर्ग पर ध्यान केंद्रित करना पड़ता है।

तर्कात्मक वापसी में, यह हानि समारोह को संशोधित करेगाः

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

उनमें से $w_i$取決于样本 $i$के प्रकार ः

अपेक्षा से, वर्ग भार और नमूना गणित में समान हैं, लेकिन नए डेटा बिंदु बनाने की आवश्यकता नहीं है, इसलिए अधिक तेज़ी से, पुनरावृत्ति के लिए भी संभव है।

### 值调优(तारे की समायोजन)

अधिकांश वर्गों में आउटपुट की संभावना, मान 0.5: यदि$P(\text{positive}) \ge 0.5$, पर अनुमान सही वर्गों में से है, लेकिन 0.5 किसी भी प्रकार का चयन है।

过程如下:
1. 训练模型
2. 获取验证集预测概率
3.                                                                                                                                                                                                                                                               
4. प्रत्येक मूल्य F1 या चयनित सूचक में गणना
5. 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

模型可能为一个欺诈交易输出 $P(\text{fraud}) = 0.15$                                                                                                                                                                                                                                                              

### 成本敏感学习(कस्ट-सेंसिटिव लर्निंग)

यह श्रेणी अधिकारों का प्रचार है।

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

漏掉欺诈交易 (एफएन) का खर्च गलत सूचना (एफपी) का 100 गुना है।

 वास्तविक लागत का अनुमान लगाने का यह सबसे सिद्धान्तपूर्ण तरीका है कैंसर के लिए अतिरिक्त जीवन परीक्षण की लागत में अंतर है

### 决策流程图(निर्णय प्रवाह चार्ट)

```mermaid
flowchart TD
    A[开始：不平衡数据集] --> B{不平衡程度？}
    B -->|"< 70/30"| C["轻度：先尝试类别权重"]
    B -->|"70/30 to 95/5"| D["中度：SMOTE + 类别权重"]
    B -->|"> 95/5"| E["重度：组合多种策略"]
    C --> F{数据足够吗？}
    D --> F
    E --> F
    F -->|"< 1000 个样本"| G["过采样或 SMOTE，避免欠采样"]
    F -->|"1000-10000"| H["SMOTE + 阈值调优"]
    F -->|"> 10000"| I["可欠采样，或使用类别权重"]
    G --> J[训练，并用 F1/AUPRC 评估]
    H --> J
    I --> J
    J --> K{召回率足够高吗？}
    K -->|否| L[降低阈值]
    K -->|是| M{精确率可接受吗？}
    M -->|否| N[提高阈值或增加特征]
    M -->|是| O[交付]
```

```figure
class-imbalance
```

## 动手实现(यह निर्माण)

### 第 1 步:生成不平衡数据集 (असम संतुलित डेटासेट उत्पन्न करें)

```python
import numpy as np


def make_imbalanced_data(n_majority=950, n_minority=50, seed=42):
    rng = np.random.RandomState(seed)

    X_maj = rng.randn(n_majority, 2) * 1.0 + np.array([0.0, 0.0])
    X_min = rng.randn(n_minority, 2) * 0.8 + np.array([2.5, 2.5])

    X = np.vstack([X_maj, X_min])
    y = np.concatenate([np.zeros(n_majority), np.ones(n_minority)])

    shuffle_idx = rng.permutation(len(y))
    return X[shuffle_idx], y[shuffle_idx]
```

### 第 2 步: शून्य से SMOTE को प्राप्त करना

```python
def euclidean_distance(a, b):
    return np.sqrt(np.sum((a - b) ** 2))


def find_k_neighbors(X, idx, k):
    distances = []
    for i in range(len(X)):
        if i == idx:
            continue
        d = euclidean_distance(X[idx], X[i])
        distances.append((i, d))
    distances.sort(key=lambda x: x[1])
    return [d[0] for d in distances[:k]]


def smote(X_minority, k=5, n_synthetic=100, seed=42):
    rng = np.random.RandomState(seed)
    n_samples = len(X_minority)
    k = min(k, n_samples - 1)
    synthetic = []

    for _ in range(n_synthetic):
        idx = rng.randint(0, n_samples)
        neighbors = find_k_neighbors(X_minority, idx, k)
        neighbor_idx = neighbors[rng.randint(0, len(neighbors))]
        t = rng.random()
        new_point = X_minority[idx] + t * (X_minority[neighbor_idx] - X_minority[idx])
        synthetic.append(new_point)

    return np.array(synthetic)
```

### 第3 步:随机过采样与缺采样 (随机过采样和缺采样)

```python
def random_oversample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    max_count = counts.max()

    X_resampled = list(X)
    y_resampled = list(y)

    for cls, count in zip(classes, counts):
        if count < max_count:
            cls_indices = np.where(y == cls)[0]
            n_needed = max_count - count
            chosen = rng.choice(cls_indices, size=n_needed, replace=True)
            X_resampled.extend(X[chosen])
            y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]


def random_undersample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    min_count = counts.min()

    X_resampled = []
    y_resampled = []

    for cls in classes:
        cls_indices = np.where(y == cls)[0]
        chosen = rng.choice(cls_indices, size=min_count, replace=False)
        X_resampled.extend(X[chosen])
        y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]
```

### 第 4 步:带类别权重的逻辑归归(वर्ग भार के साथ लॉजिस्टिक रिग्रेशन)

```python
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))


def logistic_regression_weighted(X, y, weights, lr=0.01, epochs=200):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = sigmoid(z)
        error = pred - y
        weighted_error = error * weights

        gradient_w = (X.T @ weighted_error) / n_samples
        gradient_b = np.mean(weighted_error)

        w -= lr * gradient_w
        b -= lr * gradient_b

    return w, b


def compute_class_weights(y):
    classes, counts = np.unique(y, return_counts=True)
    n_samples = len(y)
    n_classes = len(classes)
    weight_map = {}
    for cls, count in zip(classes, counts):
        weight_map[cls] = n_samples / (n_classes * count)
    return np.array([weight_map[yi] for yi in y])
```

### 第 5 步:值调优 (तारे की समायोजन)

```python
def find_optimal_threshold(y_true, y_probs, metric="f1"):
    best_threshold = 0.5
    best_score = -1.0

    for threshold in np.arange(0.05, 0.96, 0.01):
        y_pred = (y_probs >= threshold).astype(int)
        tp = np.sum((y_pred == 1) & (y_true == 1))
        fp = np.sum((y_pred == 1) & (y_true == 0))
        fn = np.sum((y_pred == 0) & (y_true == 1))

        if metric == "f1":
            precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            score = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0
        elif metric == "recall":
            score = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        elif metric == "precision":
            score = tp / (tp + fp) if (tp + fp) > 0 else 0.0

        if score > best_score:
            best_score = score
            best_threshold = threshold

    return best_threshold, best_score
```

### 第 6 步: मूल्यांकन फ़ंक्शन (आवेदन फ़ंक्शन)

```python
def confusion_matrix_values(y_true, y_pred):
    tp = np.sum((y_pred == 1) & (y_true == 1))
    tn = np.sum((y_pred == 0) & (y_true == 0))
    fp = np.sum((y_pred == 1) & (y_true == 0))
    fn = np.sum((y_pred == 0) & (y_true == 1))
    return tp, tn, fp, fn


def compute_metrics(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix_values(y_true, y_pred)
    accuracy = (tp + tn) / (tp + tn + fp + fn)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0

    denom = np.sqrt(float((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)))
    mcc = (tp * tn - fp * fn) / denom if denom > 0 else 0.0

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "mcc": mcc,
    }
```

### 第 7 步:比较所有方法(सभी दृष्टिकोणों की तुलना करें)

```python
X, y = make_imbalanced_data(950, 50, seed=42)
split = int(0.8 * len(y))
X_train, X_test = X[:split], X[split:]
y_train, y_test = y[:split], y[split:]

# Baseline: no treatment
w_base, b_base = logistic_regression_weighted(
    X_train, y_train, np.ones(len(y_train)), lr=0.1, epochs=300
)
probs_base = sigmoid(X_test @ w_base + b_base)
preds_base = (probs_base >= 0.5).astype(int)

# Oversampled
X_over, y_over = random_oversample(X_train, y_train)
w_over, b_over = logistic_regression_weighted(
    X_over, y_over, np.ones(len(y_over)), lr=0.1, epochs=300
)
preds_over = (sigmoid(X_test @ w_over + b_over) >= 0.5).astype(int)

# SMOTE
minority_mask = y_train == 1
X_minority = X_train[minority_mask]
synthetic = smote(X_minority, k=5, n_synthetic=len(y_train) - 2 * int(minority_mask.sum()))
X_smote = np.vstack([X_train, synthetic])
y_smote = np.concatenate([y_train, np.ones(len(synthetic))])
w_sm, b_sm = logistic_regression_weighted(
    X_smote, y_smote, np.ones(len(y_smote)), lr=0.1, epochs=300
)
preds_smote = (sigmoid(X_test @ w_sm + b_sm) >= 0.5).astype(int)

# Class weights
sample_weights = compute_class_weights(y_train)
w_cw, b_cw = logistic_regression_weighted(
    X_train, y_train, sample_weights, lr=0.1, epochs=300
)
probs_cw = sigmoid(X_test @ w_cw + b_cw)
preds_cw = (probs_cw >= 0.5).astype(int)

# Threshold tuning (tune on a validation slice of the training set, not the test set)
val_split = int(0.75 * len(y_train))
X_tr, X_val = X_train[:val_split], X_train[val_split:]
y_tr, y_val = y_train[:val_split], y_train[val_split:]
w_val, b_val = logistic_regression_weighted(
    X_tr, y_tr, compute_class_weights(y_tr), lr=0.1, epochs=300
)
probs_val = sigmoid(X_val @ w_val + b_val)
best_thresh, best_f1 = find_optimal_threshold(y_val, probs_val, metric="f1")
preds_thresh = (probs_cw >= best_thresh).astype(int)
```

代码文件在单一脚本中运行以上全部内容并印结果──

## 实际应用(इसे उपयोग करें)

प्रयोग स्किट-लर्निंग व असंतुलित-लर्निंग, ये तकनीकें सर्वशक्तिमान एक पंक्ति调用:

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from imblearn.pipeline import Pipeline

X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y)

model_weighted = LogisticRegression(class_weight="balanced")
model_weighted.fit(X_train, y_train)
print(classification_report(y_test, model_weighted.predict(X_test)))

smote = SMOTE(random_state=42)
X_resampled, y_resampled = smote.fit_resample(X_train, y_train)
model_smote = LogisticRegression()
model_smote.fit(X_resampled, y_resampled)
print(classification_report(y_test, model_smote.predict(X_test)))

pipeline = Pipeline([
    ("smote", SMOTE()),
    ("model", LogisticRegression(class_weight="balanced")),
])
pipeline.fit(X_train, y_train)
print(classification_report(y_test, pipeline.predict(X_test)))
```

शून्य से प्राप्त करने से स्पष्ट रूप से प्रत्येक प्रकार की तकनीक के प्रभाव को प्रदर्शित किया गया हैः SMOTE  केवल अल्पसंख्यक वर्ग के लिए निकटतम प्रतिफल मूल्य, वर्ग के लिए हानि पर भार गुणा, मूल्य समायोजन मूल्य निर्धारण  चक्र के लिए विच्छेदन बिंदुओं के लिए ️ है।

## 交付成果(जहाज यह)

本课产出:
- `outputs/skill-imbalanced-data.md`: असंतुलन के मुद्दों को संभालने के लिए निर्णय लेने की सूची

## 练习(अनुশীলन)

1. **边界 SMOTE（Borderline-SMOTE）：**संशोधित SMOTE, केवल निर्णय सीमा के निकट के कुछ वर्ग बिंदुओं के लिए संश्लेषित नमूना उत्पन्न करना, अर्थात् k निकट पड़ोस में अधिकांश वर्गों के नमूने के बिंदु शामिल हैं।

2. **成本矩阵优化：** लागत रक्छा के लिए घटक लागत संवेदनशील सीख  निर्माण फ़ंक्शन, इनपुट लागत रक्छा, न्यूनतम अपेक्षित लागत के सर्वोत्तम पूर्वानुमान  परीक्षण  1:10:100、1:1000 आदि लागत अनुपात, सटीकता दर  कॉल-अप दर वजन कैसे बदलता है 

3. **阈值校准：**实现Platt 缩放(Platt Scaling), मॉडल के मूल आउटपुट पर उपयुक्त तर्क पर लौटने, निर्माण校准概率── तुलना校准前后的精确率召回率曲线──展示校准不改变排序,AUC 保持相同,但让概率更有意义──

4. **平衡装袋集成（Balanced Bagging）：** प्रशिक्षण कई मॉडल, प्रत्येक संतुलन के स्वयं सहायता नमूना, अर्थात् सभी अल्पसंख्यक वर्गों के साथ-साथ अधिकांश वर्गों के समूहों के लिए  औसत, एक एकल SMOTE के मॉडल के साथ तुलना 

5. **不平衡比例实验：** एक संतुलित डेटासेट ले लो, धीरे-धीरे असंतुलित अनुपात बढ़ाएंः50/50、70/30、90/10、95/5、99/1── प्रत्येक अनुपात में अलग-अलग उपयोग और उपयोग नहीं करते हैं SMOTE  प्रशिक्षण, दो प्रकार के तरीकों का चित्रण F1  अनुपात के साथ परिवर्तन की वक्रों SMOTE किस अनुपात से स्पष्ट प्रभाव उत्पन्न करना शुरू करता है?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 类别不平衡（Class Imbalance） | “一个类别样本多得多” | 数据集类别分布显著偏斜，使模型偏向多数类 |
| SMOTE | “合成过采样” | 在现有少数类样本与其 k 个最近少数类邻居间插值，创建新少数类样本 |
| 类别权重（Class Weights） | “稀有类犯错代价更高” | 用类别特定权重乘损失函数，让模型更重地惩罚少数类误分类 |
| 阈值调优（Threshold Tuning） | “移动决策边界” | 将分类概率截断点从默认 0.5 改为优化目标指标的值 |
| 精确率–召回率权衡（Precision-Recall Tradeoff） | “不能两全” | 降低阈值捕捉更多正类、提高召回率，但也标记更多假阳性、降低精确率；反之亦然 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 将 PR 曲线汇总为一个数字，类别严重不平衡时比 AUC-ROC 更有信息量 |
| 马修斯相关系数（Matthews Correlation Coefficient） | “平衡的指标” | 预测与实际标签之间的相关性，只有模型对两类均表现良好时才得到高分 |
| 成本敏感学习（Cost-Sensitive Learning） | “不同错误代价不同” | 将真实误分类成本纳入训练目标，使模型优化总成本而非错误数量 |
| 随机过采样（Random Oversampling） | “复制少数类” | 重复少数类样本以平衡数量，简单但可能对重复点过拟合 |

## 延伸阅读( आगे पढ़ना)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813):SMOTE मूल निबंध, अभी भी असंतुलित सीखने के क्षेत्र में सबसे अधिक उद्धृत कार्य हैं
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907): ढाँचा, लागत संवेदनशीलता एवं एल्गोरिथ्म विधि का व्यापक विवरण
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/): प्रदान करना SMOTE 变体、欠采样策略和流水线集成的Python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): असंतुलन समस्या में किस समय और क्यों PR 曲线 का उपयोग करना चाहिए
