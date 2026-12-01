# 逻辑回归(लॉजिस्टिक रिग्रेशन)

> 逻辑回归将直线成 S 形曲线,概率 से उत्तर देना是非问题──

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 2 第 1–2 课（什么是机器学习、线性回归）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग सिग्मोइड  फ़ंक्शन और द्विवार्षिक交叉 हानि, शून्य से तर्कगत वापसी को प्राप्त करना
- 计算并解释二分类精确率、召回率、F1 分数和混矩阵
-  व्याख्या क्यों MSE वर्ग के लिए उपयुक्त नहीं है, तथा द्विआधारी विकल्प  क्यों उत्पन्न होता है
-  बहु-वर्ग के सॉफ्टमैक्स लौटने मॉडल के लिए निर्मित, तथा मूल्यांकनमूल्य समायोजन के वजन

## 问题(प्रश्न)

आप क्या चाहते हैं कि 瘤 आकार के आधार पर इसका दुष्प्रभाव या अच्छाई का पूर्वानुमान करें। ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

逻辑归归解决了这个问题―― यह एक ही 线性组合 होगा$wx + b$)输入 सिग्मोइड 函数,将任意数压缩到 (0, 1) 范围──输出是概率,设置值(值,通常为0.5)后即可决策──

यह अभ्यास में उपयोग की जाने वाली सबसे व्यापक एल्गोरिदम में से एक है। यद्यपि नामों में से एक है, तर्कसंगत regression एक वर्गीकृत एल्गोरिदम है, न कि regression एल्गोरिदम है। इसका नाम इसके उपयोग किए जाने वाले तर्कसंगत फ़ंक्शन से आया है।

## 概念(कन्सेप्ट)

### क्यों线性回归不适合分类 (क्यों रैखिक प्रतिगमन वर्गीकरण में विफल रहता है)

假设根据学习小时数预测通过或未通过(1/0) ――线性归归为数据拟合一条直线:

```
hours:  1   2   3   4   5   6   7   8   9   10
actual: 0   0   0   0   1   1   1   1   1   1
```

线性拟合可能在 1 小时时预测 -0.2,在 10 小时时预测 1.3── ये मान 0 से कम या 1 से अधिक हैं, संभावना नहीं है── इससे भी बदतर, एक असामान्य मूल्य (उदाहरण के लिए 50 小时的人) 拉动整条直线,改变所有者的预测──

分类 आवश्यकता इस तरह के फ़ंक्शनः
- 输出 0 से 1 के बीच मूल्य, अर्थात् संभावना
- 形成明确的过渡,即决策边界 (निर्णायक सीमा)
- सीमा से दूर के असामान्य मानों के प्रभाव से विकृत

### सिग्मोइड 函数(सिग्मोइड फ़ंक्शन)

सिग्मोइड  फ़ंक्शन सही ढंग से इस बिंदु को पूरा करने के लिएः

```math
\sigma(z) = \frac{1}{1 + e^{-z}}
```

性质如下:
- $z$बड़ी संख्या में सही समय के लिए,$\sigma(z)$趋近于 1
- $z$जब कोई बड़ी संख्या में नकारात्मकता होती है,$\sigma(z)$趋近于 0
- $z = 0$时,$\sigma(z) = 0.5$
- 输出始终位于0 और 1 के बीच
-  फ़ंक्शन ् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र् र्

इसकी निर्देशांक प्रारूप बहुत सुविधाजनक हैः$\sigma'(z) = \sigma(z) (1 - \sigma(z))$ यह तात्कालिक गणना को बहुत ही उच्च प्रभावशाली बनाता है

### 逻辑回归 = 线性模型 + सिग्मोइड(लॉजिस्टिक रिग्रेशन = रैखिक मॉडल + सिग्मोइड)

模型计算 $z = wx + b$(समान के साथ) और फिर सिग्मोइड लागू करेंः

```mermaid
flowchart LR
    X[输入特征 x] --> L["线性：z = wx + b"]
    L --> S["Sigmoid: p = 1/(1+e^-z)"]
    S --> D{"p >= 0.5?"}
    D -->|是| P[预测 1]
    D -->|否| N[预测 0]
```

输出 $p$ व्याख्या为 $P(y=1 \mid x)$, यानी इनपुट श्रेणी 1 के अंतर्गत आता है।$wx + b = 0$处,此时Sigmoid का आउटपुट恰好为0.5──

### द्विआधारी क्रॉस-एंट्रोपी हानि)

逻辑回归不能使用均方误差(Mean Square Error,MSE) ――MSE 与Sigmoid 结合会产生含有许多局部最小值的非凸代价曲面──应使用二元交叉(बाइनरी क्रॉस-एंट्रोपी),也称对数损失(लॉग लॉस):

```math
\text{Loss} = -\frac{1}{n} \sum \left( y \log(p) + (1-y) \log(1-p) \right)
```

क्यों प्रभावीः
- $y=1$且 $p$接近 1 时:$\log(1) = 0$, इसलिए हानि करीब 0( पूर्वानुमान सही, कीमत कम)
- $y=1$且 $p$接近 0 时:$\log(0)$趋向负无穷,因此损失极大(预测错误,代价高)
- $y=0$且 $p$接近 0 时:$\log(1) = 0$, इसलिए हानि करीब 0( पूर्वानुमान सही, कीमत कम)
- $y=0$且 $p$接近 1 时:$\log(0)$趋向负无穷,因此损失极大(预测错误,代价高)

 लॉजिक रिटर्न के लिए, यह हानि फ़ंक्शन गुंबद है, इसलिए प्रत्येक स्थानिक न्यूनतम मूल्य समग्र न्यूनतम मूल्य है, तरंग घटना खराब स्थानिक न्यूनतम मूल्य में नहीं फंसता है।  पूर्णतया रैखिक कूटनीय डेटा पर, वजन बढ़ने के साथ, हानि लगातार घटती रहती है, क्योंकि कोई सीमित न्यूनतम मूल्य नहीं है; L2 सामान्यीकरण इस समस्या को हल कर सकता है, जिससे न्यूनतम मूल्य अद्वितीय हो जाता है

### 逻辑回归的梯度下降 (लॉजिस्टिक गिरावट के लिए ग्रेडिएंट डाउन)

द्विवित्त交叉 से सिग्मोइड 结合后的梯度形式简洁:

```math
\begin{aligned}
\frac{\partial L}{\partial w} &= \frac{1}{n} \sum (p - y) \, x \\
\frac{\partial L}{\partial b} &= \frac{1}{n} \sum (p - y)
\end{aligned}
```

वे समान रूप से दिखते हैं।$p = \sigma(wx + b)$, बजाय $p = wx + b$सिग्मोइड  ने गैर-रेखीयता का परिचय दिया, लेकिन ददर अद्यतन नियमन में परिवर्तन नहीं हुआ 

```mermaid
flowchart TD
    A[初始化 w=0, b=0] --> B[前向传播：z = wx+b, p = sigmoid z]
    B --> C[计算损失：二元交叉熵]
    C --> D["计算梯度：dw = (1/n) * sum((p-y)*x)"]
    D --> E[更新：w = w - lr*dw, b = b - lr*db]
    E --> F{已收敛？}
    F -->|否| B
    F -->|是| G[模型训练完成]
```

### 决策边界 (निर्णय सीमा)

                                                                                                                                                                                                                                                              

```math
w_1 x_1 + w_2 x_2 + b = 0
```

एक तरफ के बिंदुओं को 1 में वर्गीकृत किया जाता है, दूसरी ओर 0 में। तर्कगत वापसी में सामान्य रूप से रैखिक निर्णय सीमा उत्पन्न होती है। यदि रैखिक सीमा की आवश्यकता होती है, तो कई प्रकार के लक्षण या गैर रैखिक मॉडल का उपयोग करना चाहिए।

### उपयोग सॉफ्टमैक्स  आयोजित बहु-वर्ग

दो प्रकार के लिए$k$个类别, Softmax 函数 का उपयोग करें:

```math
\text{softmax}(z_i) = \frac{e^{z_i}}{\sum_j e^{z_j}}
```

प्रत्येक वर्ग का अपना वजन होता है।$z_i$, फिर सॉफ्टमैक्स द्वारा अंक को कुल और 1 के लिए संभावना में बदल दिया जाएगा। सबसे अधिक संभावना वाला वर्ग भविष्यवाणी वर्ग है।

损失函数变为类别交叉(श्रेणीगत क्रॉस-एंट्रोपी):

```math
\text{Loss} = -\frac{1}{n} \sum \sum_k y_k \log(p_k)
```

इनमें से, वास्तविक वर्ग$y_k$为 1,其他类别为 0,这是独热编码(One-hot Encoding)

### 评估指标(मूल्यांकन मेट्रिक्स)

केवल देखते हैं सटीकता दर (असत्यता) भी नहीं है। यदि डेटा संग्रह में 95% नकारात्मक उदाहरण हैं, 5% सही उदाहरण, हमेशा नकारात्मक मॉडल के लिए पूर्वानुमान 95% सटीकता दर प्राप्त कर सकते हैं, लेकिन कोई व्यावहारिक मूल्य नहीं है।

**混淆矩阵（Confusion Matrix）**:

| | 预测为正 | 预测为负 |
|---|---|---|
| 实际为正 | 真阳性（True Positive，TP） | 假阴性（False Negative，FN） |
| 实际为负 | 假阳性（False Positive，FP） | 真阴性（True Negative，TN） |

**精确率（Precision）**सभी पूर्वानुमानों में, वहाँ कितने वास्तविक रूप से सही है?
```math
\text{Precision} = \frac{TP}{TP + FP}
```

**召回率（Recall）**, भी कहा जाता है संवेदनशीलता: सभी वास्तविक सही मामलों में, हम कितना पाया है?
```math
\text{Recall} = \frac{TP}{TP + FN}
```

**F1 分数（F1 Score）**: सटीकता दर और पुनरावृत्ति दर के बीच के औसत अनुपात, दो संकेतकों को संतुलित करने के लिए।
```math
F_1 = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
```

कैसे निर्धारित करें प्राथमिकताएंः
- **精确率**:假阳性代价高时,例如垃圾邮件过,不希望拦截正常邮件
- **召回率**:假阴性高价时,例如癌查,不希望漏掉瘤
- **F1**: एकाकी संतुलन सूचक की आवश्यकता होती है

```figure
logistic-sigmoid
```

## 动手实现(यह निर्माण)

### 第 1 步:सिग्मोइड 函数与数据生成

```python
import random
import math

def sigmoid(z):
    z = max(-500, min(500, z))
    return 1.0 / (1.0 + math.exp(-z))


random.seed(42)
N = 200
X = []
y = []

for _ in range(N // 2):
    X.append([random.gauss(2, 1), random.gauss(2, 1)])
    y.append(0)

for _ in range(N // 2):
    X.append([random.gauss(5, 1), random.gauss(5, 1)])
    y.append(1)

combined = list(zip(X, y))
random.shuffle(combined)
X, y = zip(*combined)
X = list(X)
y = list(y)

print(f"Generated {N} samples (2 classes, 2 features)")
print(f"Class 0 center: (2, 2), Class 1 center: (5, 5)")
print(f"First 5 samples:")
for i in range(5):
    print(f"  Features: [{X[i][0]:.2f}, {X[i][1]:.2f}], Label: {y[i]}")
```

### 第 2 步: 零实现逻辑归归 (零实现逻辑归归)

```python
class LogisticRegression:
    def __init__(self, n_features, learning_rate=0.01):
        self.weights = [0.0] * n_features
        self.bias = 0.0
        self.lr = learning_rate
        self.loss_history = []

    def predict_proba(self, x):
        z = sum(w * xi for w, xi in zip(self.weights, x)) + self.bias
        return sigmoid(z)

    def predict(self, x, threshold=0.5):
        return 1 if self.predict_proba(x) >= threshold else 0

    def compute_loss(self, X, y):
        n = len(y)
        total = 0.0
        for i in range(n):
            p = self.predict_proba(X[i])
            p = max(1e-15, min(1 - 1e-15, p))
            total += y[i] * math.log(p) + (1 - y[i]) * math.log(1 - p)
        return -total / n

    def fit(self, X, y, epochs=1000, print_every=200):
        n = len(y)
        n_features = len(X[0])
        for epoch in range(epochs):
            dw = [0.0] * n_features
            db = 0.0
            for i in range(n):
                p = self.predict_proba(X[i])
                error = p - y[i]
                for j in range(n_features):
                    dw[j] += error * X[i][j]
                db += error
            for j in range(n_features):
                self.weights[j] -= self.lr * (dw[j] / n)
            self.bias -= self.lr * (db / n)
            loss = self.compute_loss(X, y)
            self.loss_history.append(loss)
            if epoch % print_every == 0:
                print(f"  Epoch {epoch:4d} | Loss: {loss:.4f} | w: [{self.weights[0]:.3f}, {self.weights[1]:.3f}] | b: {self.bias:.3f}")
        return self

    def accuracy(self, X, y):
        correct = sum(1 for i in range(len(y)) if self.predict(X[i]) == y[i])
        return correct / len(y)


split = int(0.8 * N)
X_train, X_test = X[:split], X[split:]
y_train, y_test = y[:split], y[split:]

print("\n=== Training Logistic Regression ===")
model = LogisticRegression(n_features=2, learning_rate=0.1)
model.fit(X_train, y_train, epochs=1000, print_every=200)

print(f"\nTrain accuracy: {model.accuracy(X_train, y_train):.4f}")
print(f"Test accuracy:  {model.accuracy(X_test, y_test):.4f}")
print(f"Weights: [{model.weights[0]:.4f}, {model.weights[1]:.4f}]")
print(f"Bias: {model.bias:.4f}")
```

### 第3 步: 零实现混矩阵与指标 (शून्य से भ्रमित मैट्रिक्स और माप)

```python
class ClassificationMetrics:
    def __init__(self, y_true, y_pred):
        self.tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
        self.tn = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 0)
        self.fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
        self.fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)

    def accuracy(self):
        total = self.tp + self.tn + self.fp + self.fn
        return (self.tp + self.tn) / total if total > 0 else 0

    def precision(self):
        denom = self.tp + self.fp
        return self.tp / denom if denom > 0 else 0

    def recall(self):
        denom = self.tp + self.fn
        return self.tp / denom if denom > 0 else 0

    def f1(self):
        p = self.precision()
        r = self.recall()
        return 2 * p * r / (p + r) if (p + r) > 0 else 0

    def print_confusion_matrix(self):
        print(f"\n  Confusion Matrix:")
        print(f"                  Predicted")
        print(f"                  Pos   Neg")
        print(f"  Actual Pos     {self.tp:4d}  {self.fn:4d}")
        print(f"  Actual Neg     {self.fp:4d}  {self.tn:4d}")

    def print_report(self):
        self.print_confusion_matrix()
        print(f"\n  Accuracy:  {self.accuracy():.4f}")
        print(f"  Precision: {self.precision():.4f}")
        print(f"  Recall:    {self.recall():.4f}")
        print(f"  F1 Score:  {self.f1():.4f}")


y_pred_test = [model.predict(x) for x in X_test]
print("\n=== Classification Report (Test Set) ===")
metrics = ClassificationMetrics(y_test, y_pred_test)
metrics.print_report()
```

### 第4 步: निर्णय सीमा विश्लेषण (Decision boundary analysis)

```python
print("\n=== Decision Boundary ===")
w1, w2 = model.weights
b = model.bias
print(f"Decision boundary: {w1:.4f}*x1 + {w2:.4f}*x2 + {b:.4f} = 0")
if abs(w2) > 1e-10:
    print(f"Solved for x2:     x2 = {-w1/w2:.4f}*x1 + {-b/w2:.4f}")

print("\nSample predictions near the boundary:")
test_points = [
    [3.0, 3.0],
    [3.5, 3.5],
    [4.0, 4.0],
    [2.5, 2.5],
    [5.0, 5.0],
]
for point in test_points:
    prob = model.predict_proba(point)
    pred = model.predict(point)
    print(f"  [{point[0]}, {point[1]}] -> prob={prob:.4f}, class={pred}")
```

### 第 5 步: Softmax के साथ बहु-वर्ग आयोजित करना

```python
class SoftmaxRegression:
    def __init__(self, n_features, n_classes, learning_rate=0.01):
        self.n_features = n_features
        self.n_classes = n_classes
        self.lr = learning_rate
        self.weights = [[0.0] * n_features for _ in range(n_classes)]
        self.biases = [0.0] * n_classes

    def softmax(self, scores):
        max_score = max(scores)
        exp_scores = [math.exp(s - max_score) for s in scores]
        total = sum(exp_scores)
        return [e / total for e in exp_scores]

    def predict_proba(self, x):
        scores = [
            sum(self.weights[k][j] * x[j] for j in range(self.n_features)) + self.biases[k]
            for k in range(self.n_classes)
        ]
        return self.softmax(scores)

    def predict(self, x):
        probs = self.predict_proba(x)
        return probs.index(max(probs))

    def fit(self, X, y, epochs=1000, print_every=200):
        n = len(y)
        for epoch in range(epochs):
            grad_w = [[0.0] * self.n_features for _ in range(self.n_classes)]
            grad_b = [0.0] * self.n_classes
            total_loss = 0.0
            for i in range(n):
                probs = self.predict_proba(X[i])
                for k in range(self.n_classes):
                    target = 1.0 if y[i] == k else 0.0
                    error = probs[k] - target
                    for j in range(self.n_features):
                        grad_w[k][j] += error * X[i][j]
                    grad_b[k] += error
                true_prob = max(probs[y[i]], 1e-15)
                total_loss -= math.log(true_prob)
            for k in range(self.n_classes):
                for j in range(self.n_features):
                    self.weights[k][j] -= self.lr * (grad_w[k][j] / n)
                self.biases[k] -= self.lr * (grad_b[k] / n)
            if epoch % print_every == 0:
                print(f"  Epoch {epoch:4d} | Loss: {total_loss / n:.4f}")
        return self

    def accuracy(self, X, y):
        correct = sum(1 for i in range(len(y)) if self.predict(X[i]) == y[i])
        return correct / len(y)


random.seed(42)
X_3class = []
y_3class = []

centers = [(1, 1), (5, 1), (3, 5)]
for label, (cx, cy) in enumerate(centers):
    for _ in range(50):
        X_3class.append([random.gauss(cx, 0.8), random.gauss(cy, 0.8)])
        y_3class.append(label)

combined = list(zip(X_3class, y_3class))
random.shuffle(combined)
X_3class, y_3class = zip(*combined)
X_3class = list(X_3class)
y_3class = list(y_3class)

split_3 = int(0.8 * len(X_3class))
X_train_3 = X_3class[:split_3]
y_train_3 = y_3class[:split_3]
X_test_3 = X_3class[split_3:]
y_test_3 = y_3class[split_3:]

print("\n=== Multi-class Softmax Regression (3 classes) ===")
softmax_model = SoftmaxRegression(n_features=2, n_classes=3, learning_rate=0.1)
softmax_model.fit(X_train_3, y_train_3, epochs=1000, print_every=200)
print(f"\nTrain accuracy: {softmax_model.accuracy(X_train_3, y_train_3):.4f}")
print(f"Test accuracy:  {softmax_model.accuracy(X_test_3, y_test_3):.4f}")

print("\nSample predictions:")
for i in range(5):
    probs = softmax_model.predict_proba(X_test_3[i])
    pred = softmax_model.predict(X_test_3[i])
    print(f"  True: {y_test_3[i]}, Predicted: {pred}, Probs: [{', '.join(f'{p:.3f}' for p in probs)}]")
```

### 第 6 步:值调优 (तारे की समायोजन)

```python
print("\n=== Threshold Tuning ===")
print("Default threshold: 0.5. Adjusting the threshold trades precision for recall.\n")

thresholds = [0.3, 0.4, 0.5, 0.6, 0.7]
print(f"{'Threshold':>10} {'Accuracy':>10} {'Precision':>10} {'Recall':>10} {'F1':>10}")
print("-" * 52)

for t in thresholds:
    y_pred_t = [1 if model.predict_proba(x) >= t else 0 for x in X_test]
    m = ClassificationMetrics(y_test, y_pred_t)
    print(f"{t:>10.1f} {m.accuracy():>10.4f} {m.precision():>10.4f} {m.recall():>10.4f} {m.f1():>10.4f}")
```

## 实际应用(इसे उपयोग करें)

अब थोड़ा सीखकर उसी काम को पूरा कर लो।

```python
from sklearn.linear_model import LogisticRegression as SklearnLR
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.metrics import confusion_matrix, classification_report
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import numpy as np

np.random.seed(42)
X_0 = np.random.randn(100, 2) + [2, 2]
X_1 = np.random.randn(100, 2) + [5, 5]
X_sk = np.vstack([X_0, X_1])
y_sk = np.array([0] * 100 + [1] * 100)

X_tr, X_te, y_tr, y_te = train_test_split(X_sk, y_sk, test_size=0.2, random_state=42)

scaler = StandardScaler()
X_tr_sc = scaler.fit_transform(X_tr)
X_te_sc = scaler.transform(X_te)

lr = SklearnLR()
lr.fit(X_tr_sc, y_tr)
y_pred = lr.predict(X_te_sc)

print("=== Scikit-learn Logistic Regression ===")
print(f"Accuracy:  {accuracy_score(y_te, y_pred):.4f}")
print(f"Precision: {precision_score(y_te, y_pred):.4f}")
print(f"Recall:    {recall_score(y_te, y_pred):.4f}")
print(f"F1:        {f1_score(y_te, y_pred):.4f}")
print(f"\nConfusion Matrix:\n{confusion_matrix(y_te, y_pred)}")
print(f"\nClassification Report:\n{classification_report(y_te, y_pred)}")
```

शून्य के कार्यान्वयन के संस्करण से समान निर्णय सीमा और संकेत उत्पन्न होते हैं।

## 交付成果(जहाज यह)

本课产出:
- `code/logistic_regression.py`: शून्य से प्राप्ति के लिए तर्कगत वापसी तथा मूल्यांकन सूचक
- `code/main.rs`: केवल मानक पुस्तकालय के समान कार्य का उपयोग करना रुस्ट 实现, उपयोग करने योग्य `rustc --edition 2021 code/main.rs && ./main`运行

## 练习(अनुশীলन)

1. एक अपाहिज काटि योग्य डेटा संग्रह बनायें जैसे दो समवर्ती चक्र (दो समवर्ती चक्र) ◊ अभ्यास तर्क वापस आकर उसकी विफलता का निरीक्षण करें, फिर कई प्रकार के लक्षण जोड़ें।$x_1^2, x_2^2, x_1 x_2$) पुनः प्रशिक्षण, सटीकता दर में वृद्धि का प्रदर्शन करना
2.  3 वर्ग सॉफ्टमैक्स  मॉडल बहु वर्ग मिश्रण रचने, प्रत्येक वर्ग की सटीकता दर और पुनर्विक्रय दर की गणना करें।
3. 零构建受试者工作特征曲线 (REC) ⋅ 0 से 1 के बीच 100 个值, वास्तविकता दर और नकलीता दर का गणना करें, और 梯形法则计算曲线下面积 (AUC) ⋅ Area Under the Curve (AUC) ⋅

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 逻辑回归（Logistic Regression） | “用于分类的回归” | 在线性模型后接 Sigmoid 函数，输出类别概率 |
| Sigmoid 函数（Sigmoid Function） | “S 形曲线” | 将任意实数映射到 (0, 1) 范围的函数 $1/(1+e^{-z})$ |
| 二元交叉熵（Binary Cross-entropy） | “对数损失” | 损失函数 $-[y \log(p) + (1-y) \log(1-p)]$，对置信度高但错误的预测施加重罚 |
| 决策边界（Decision Boundary） | “分界线” | 模型输出概率等于 0.5 的曲面，将预测类别分开 |
| Softmax | “多分类的 Sigmoid” | 将分数向量转换为总和为 1 的概率的函数 |
| 精确率（Precision） | “选中的有多少相关” | $TP / (TP + FP)$，预测正例中实际为正的比例 |
| 召回率（Recall） | “相关的有多少被选中” | $TP / (TP + FN)$，实际正例中被模型正确识别的比例 |
| F1 分数（F1 Score） | “平衡的准确率” | 精确率与召回率的调和平均数：$2PR / (P+R)$ |
| 混淆矩阵（Confusion Matrix） | “错误明细” | 展示各类别对的 TP、TN、FP、FN 计数的表格 |
| 阈值（Threshold） | “分界值” | 模型在概率超过该值时预测类别 1，默认 0.5，可调整 |
| 独热编码（One-hot Encoding） | “用二进制列表示类别” | 用一个除第 $k$ 位为 1 外其余均为零的向量表示类别 $k$ |
| 类别交叉熵（Categorical Cross-entropy） | “多分类对数损失” | 使用独热编码标签，将二元交叉熵扩展到 $k$ 个类别 |
