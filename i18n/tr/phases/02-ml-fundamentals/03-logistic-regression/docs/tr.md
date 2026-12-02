# Logistik Geri Dönüş

> 逻辑回归将直线成 S 形曲线,概率 ile yanıtlı olarak是非问题──

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 2 第 1–2 课（什么是机器学习、线性回归）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- Sigmoid  işlevi ve ikili交叉 損失, sıfırdan gerçekleşen mantık geri dönüşü
- 計算并解释二分类精确率、召回率、F1 分数和混矩阵
- 解释为什么MSE不适合分类,以及二元交叉为什么产生凸代价曲面
- Klass için inşa edilmiş Softmax dönüşüm modeli,  değer düzenlemesi  değer değerlendirme

## 问题(Problem)

 You want to predict its for malicious or goodness.  You want to predict its for malicious or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict its for malignancy or goodness.  You want to predict that it will produce 0.3.1.7 or -0.5  After attempting for malignancy, it will produce 0.3 or -1.7 or -0.5                                                                                                                                                 

Logica geri dönüp bu sorunu çözdü. Aynı 線性组合 olacak.$wx + b$) input Sigmoid  işlevi, will arbitrary number compressed to (0, 1) 范围──输出是概率, setting值(Tamaş, genellikle 0.5) 后即可决策──

Bu uygulamada kullanılan en geniş algoritmalardan biridir. Adından 归归 olsa da, logjik 归归 分类算法, 归归算法 değil.

## 概念(Konsep)

### Neden Linear Geri dönüş sınıflandırılmaması için uygun değildir)

假设根据学习小时数预测通过或未通过(1/0) ――线性归归为数据拟合一条直线:

```
hours:  1   2   3   4   5   6   7   8   9   10
actual: 0   0   0   0   1   1   1   1   1   1
```

线性拟合可能在 1 小时时预测 -0.2,在 10 小时时预测 1.3── bunlar 0'dan düşük veya 1'den yüksek değerdir, olasılığı değil── daha da kötüsü, bir anormal değer (((örneğin 50 小时的人学会) 拉动整条直线,改变所有者的预测──

分类需要这样的函数:
- 输出 0 ile 1 arasındaki değer, yani olasılık
- 形成明确的过渡,即决策边界 (Şeirleri belirlemek)
- Sınırların dışındaki anormal değerlerin etkisi ve çarpıklığı

### Sigmoid 函数(Sigmoid Fonksiyonu)

Sigmoid 函数 bunu gerçekleştirmek için iyi bir yöntem:

```math
\sigma(z) = \frac{1}{1 + e^{-z}}
```

Seks质如下:
- $z$Çok büyük bir sayı için,$\sigma(z)$趋近于 1
- $z$Kesinlikle çok büyük negatif sayılarda,$\sigma(z)$趋近于 0
- $z = 0$时,$\sigma(z) = 0.5$
- 输出始终位于 0 ve 1 arasında
- 函数光滑且处可微

Bu çok kolay bir biçimdir:$\sigma'(z) = \sigma(z) (1 - \sigma(z))$Bu, seviye hesaplama konusunda çok etkili bir yöntemdir.

### 逻辑回归 = 线性模型 + Sigmoid(Logistik Geri Dönüş = Düzsel Model + Sigmoid)

模型计算 $z = wx + b$(与线性归归相同) sonra Sigmoid uygulamak:

```mermaid
flowchart LR
    X[输入特征 x] --> L["线性：z = wx + b"]
    L --> S["Sigmoid: p = 1/(1+e^-z)"]
    S --> D{"p >= 0.5?"}
    D -->|是| P[预测 1]
    D -->|否| N[预测 0]
```

输出 $p$Açıklama$P(y=1 \mid x)$, yani giriş 1 sınıfına aittir.$wx + b = 0$处,此时Sigmoid'in çıkışı恰好为0.5──

### İkili çapraz entropik kaybı)

逻辑回归不能使用均方误差(Mean Square Error,MSE) ――MSE ile Sigmoid 结合会产生含有许多局部最小值的非凸代价曲面──应使用二元交叉(Binary Cross-entropy),也称对数损失(Log Loss):

```math
\text{Loss} = -\frac{1}{n} \sum \left( y \log(p) + (1-y) \log(1-p) \right)
```

Neden geçerli:
- $y=1$Ve$p$接近 1 时:$\log(1) = 0$, bu yüzden kayıp yakın 0(预测正确,代价低)
- $y=1$Ve$p$接近 0 时:$\log(0)$趋向负无穷,因此损失极大(预测错误,代价高)
- $y=0$Ve$p$接近 0 时:$\log(1) = 0$, bu yüzden kayıp yakın 0(预测正确,代价低)
- $y=0$Ve$p$接近 1 时:$\log(0)$趋向负无穷,因此损失极大(预测错误,代价高)

Logiği geri dönüş için, bu kayıp işlevi çarpıcıdır, bu nedenle her yerin en az değeri tüm yerin en az değeri, derecede düşüş kötü kalite yerin en küçük değerine düşmez. Tam olarak doğrusal olarak ayırt edilebilir verilerde, ağırlık arttıkça kayıp sürekli düşer, çünkü sınırlı en az değeri yoktur; L2 düzeltme bu sorunu çözebilir, en az değeri tek yapar.

### 逻辑回归的梯度下降 (Lojistik Geri dönüş için dereceli düşüş)

İki Dolar交叉 Sigmoid 结合后的梯度形式简洁:

```math
\begin{aligned}
\frac{\partial L}{\partial w} &= \frac{1}{n} \sum (p - y) \, x \\
\frac{\partial L}{\partial b} &= \frac{1}{n} \sum (p - y)
\end{aligned}
```

Lineal geri dönüş derecesi ile aynı görünüyor. $p = \sigma(wx + b)$- Hayır .$p = wx + b$Sigmoid                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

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

### 决策边界 (Kesin karar sınırları)

二维输入 (İki özellik) için, karar sınırları aşağıdaki düz çizgiden oluşmaktadır:

```math
w_1 x_1 + w_2 x_2 + b = 0
```

Bir tarafta nokta 1 olarak sınıflandırılır, diğer tarafta 0 olarak. Düzgün geri dönüşü genellikle doğrusal kararlar çizgisine dönüştürülür. Eğer eğri bir sınır gerekirse, çoklu özellikler eklenmelidir veya doğrusal olmayan modeller kullanmalıdır.

### Softmax ile çok sınıflı sınıflandırma

İki sınıfı için.$k$个类别, Softmax 函数 kullanın:

```math
\text{softmax}(z_i) = \frac{e^{z_i}}{\sum_j e^{z_j}}
```

Her sınıfın kendi ağırlık ve ağırlık ölçüsü vardır.$z_i$, sonra Softmax tarafından, oranı toplam ve 1 olasılığına dönüştürür. En yüksek olasılıkla sınıf öngörülmüştür.

损失函数变为类别交叉(Kategoriyal Cross-entropy):

```math
\text{Loss} = -\frac{1}{n} \sum \sum_k y_k \log(p_k)
```

Bu tür bir durum var.$y_k$Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekilme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekme, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekmek, Çekekmek, Çekmek, Çekmek, Çekmek, Çekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekekek

### 评估指标(Başlamadan Göreçler)

Sadece doğruyu görebilirsiniz. %95  negatif örnekler varsa %5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

**混淆矩阵（Confusion Matrix）**- ...

| | 预测为正 | 预测为负 |
|---|---|---|
| 实际为正 | 真阳性（True Positive，TP） | 假阴性（False Negative，FN） |
| 实际为负 | 假阳性（False Positive，FP） | 真阴性（True Negative，TN） |

**精确率（Precision）**Tüm tahminlerin içinde, ne kadar gerçekçi var?
```math
\text{Precision} = \frac{TP}{TP + FP}
```

**召回率（Recall）**, ayrıca "Sensitivity" olarak da adlandırılır.
```math
\text{Recall} = \frac{TP}{TP + FN}
```

**F1 分数（F1 Score）**: iki göstergeyi dengelemek için, kesinlik oranı ve geri çağırma oranının düzenlenmesi ve ortalaması
```math
F_1 = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
```

如何确定优先级:
- **精确率**Bu yüzden, bu durumun bir parçası olarak, bu durumun bir parçası olarak, bir diğerinden daha fazla bilgi almak için kullanılabilir.
- **召回率**Bu nedenle, bu durumun bir sonucu olarak, bir hastanın daha fazla kanseri olduğunu göstermek için kullanılabilir.
- **F1**: tek bir dengeleme göstergesi gerekir

```figure
logistic-sigmoid
```

## 动手实现(Build It)

### 第 1 步:Sigmoid 函数与数据生成(Sigmoid işlevi ve veri üretimi)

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

### 第 2 步: 零实现逻辑回归 (Logistik geri dönüş sıfırdan)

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

### 第 3 步: From zero realization混矩阵与指标(Konuşma matrisi ve metrikleri sıfırdan)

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

### 第4 步:决策边界分析 (Kesin karar sınırları analizi)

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

### 第 5 步: Softmax ile  进行多类(Multi-class with softmax)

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

### 第 6 步:值调优 (Sözleme)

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

## 实际应用(Use It)

Şimdi küçük bir öğrenme ile aynı işi tamamlayacağım.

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

Zero'dan gerçekleşen sürüm aynı karar sınırı ve göstergeyi oluşturur.

## 交付成果(Gemiş Yap)

本课产 出:
- `code/logistic_regression.py`0'dan gerçekleştirilen mantıksal geri dönüş ve değerlendirme göstergesi
- `code/main.rs`: Sadece standart kütüphanenin benzer işlevlerini kullanmak Rust 实现,可使用 `rustc --edition 2021 code/main.rs && ./main`运行

## 练习(Eğitimler)

1. Bir de iki ortak yönlü bir veri kümesi oluşturmak için, bir de iki ortak yönlü bir veri kümesi oluşturmak için, bir de iki ortak yönlü bir veri kümesi oluşturmak için, bir de iki farklı yönlü bir veri kümesi oluşturmak için, bir de iki farklı yönlü bir veri kümesi oluşturmak için, bir de iki farklı yönlü bir veri kümesi oluşturmak için, bir de iki farklı yönlü bir veri kümesi oluşturmak için, bir de iki farklı yönlü bir veri kümesi oluşturmak için, bir de bir de bir de bir de bir de bir dizi yönlü bir özellik eklemek için, bir de bir de bir de bir de bir dizi yönlü bir özellik eklemek için, bir de bir de bir de bir de bir dizi yönlü bir özellik eklemek için, bir de bir de bir de bir de bir de bir dizi yönlendirmek için, bir de bir de bir de bir de bir dizi yönlü bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik düzen oluşturmak için, bir de bir de bir de bir de bir de bir de bir de bir de bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik bir stratejik düzen düzen düzen düzen düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzenle düzen$x_1^2, x_2^2, x_1 x_2$) Yeniden eğitim, doğruluk oranının yükselmesini göstermek.
2. Üç sınıf Softmax  modelinde birçok sınıf karışıklığı matçını gerçekleştirmek, her sınıfın doğrulama oranını ve çağırma oranını hesaplamak. Hangi sınıfı ayırmak en zor?
3. 0 ile 1 arasında 100 个值, gerçek 阳性率 ile sahte 阳性率 hesaplanır,并使用梯形法则计算曲线下面积,AUC)

## 关键术语(Key Terms)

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
