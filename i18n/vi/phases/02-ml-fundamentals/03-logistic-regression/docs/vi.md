# 逻辑回归(Logistic Regression)

> 逻辑归归将直线成 S形曲线, sử dụng概率 trả lời是非问题──

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 2 第 1–2 课（什么是机器学习、线性回归）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng Sigmoid  hàm và 2元交叉 mất mát, từ zero thực hiện logic trở lại
- 计算并解释二分类精确率、召回率、F1 分数和混矩阵
- 解释 tại sao MSE không phù hợp với phân loại, cũng như phân phối 2元
-  xây dựng cho nhiều loại mô hình Softmax trở lại, và đánh giá  giá trị điều chỉnh cân bằng

## 问题(Vấn đề)

Bạn muốn dự đoán về khối u có thể là xấu hay xấu. Sau khi thử quay lại đường, nó sẽ xuất phát 0.3 ̊1.7 hoặc -0.5 ̊.

Logique retour a résolué le problème. Nó sẽ là cùng một cấu trúc tuyến tính.$wx + b$)输入 Sigmoid 函数,将任意数压缩到 (0, 1) 范围──输出是概率,设置值(值, thường là 0.5) 后即可决策──

Đây là một trong những thuật toán được sử dụng rộng rãi nhất trong thực tế. Mặc dù trong các từ có tên gọi, logic regression là phân loại thuật toán, chứ không phải là regression algorithm.

## 概念(The Concept)

### Tại sao đường dẫn quay lại không phù hợp với phân loại (Why Linear Regression Fails for Classification)

假设根据学习小时数预测通过或未通过(1/0) ――线性归归为数据拟合一条直线:

```
hours:  1   2   3   4   5   6   7   8   9   10
actual: 0   0   0   0   1   1   1   1   1   1
```

线性拟合可能在 1 小时时预测 -0.2,在 10 小时时预测 1.3──这些值低于0或高于1,不是概率──更糟的是, một bất thường值 ((例如学习了50小时的人)就会拉动整条直线,改变所有者的预测──

分类 cần hàm như thế này:
- 输出 giá trị giữa 0 đến 1, tức tỷ lệ
- hình thành rõ ràng của quá trình,即决策边界 (Chân giới quyết định)
- Không bị ảnh hưởng bởi các giá trị bất thường ở xa biên giới

### Sigmoid 函数(Công trình Sigmoid)

Các hàm Sigmoid  hàm chính xác thực hiện điều này:

```math
\sigma(z) = \frac{1}{1 + e^{-z}}
```

性质如下:
- $z$Vì một số lượng lớn,$\sigma(z)$趋近于 1
- $z$Với giá trị tuyệt đối là rất lớn số lượng âm,$\sigma(z)$趋近于 0
- $z = 0$时,$\sigma(z) = 0.5$
- 输出始终位于0 和 1 之间
- 函数光滑且处可微

Các hình thức dẫn đường rất thuận tiện:$\sigma'(z) = \sigma(z) (1 - \sigma(z))$ Điều này làm cho tính toán thang độ rất hiệu quả

### 逻辑回归 = 线性模型 + Sigmoid(Logistic Regression = Mô hình tuyến tính + Sigmoid)

模型计算 $z = wx + b$(与线性归归相同), sau đó áp dụng Sigmoid:

```mermaid
flowchart LR
    X[输入特征 x] --> L["线性：z = wx + b"]
    L --> S["Sigmoid: p = 1/(1+e^-z)"]
    S --> D{"p >= 0.5?"}
    D -->|是| P[预测 1]
    D -->|否| N[预测 0]
```

输出 $p$解释为 $P(y=1 \mid x)$, tức là nhập thuộc loại 1 của xác suất.$wx + b = 0$Trong khi đó, hiệu suất của Sigmoid là 0,5

### 二元交叉损失(Trong số lỗ hổng giao thông)

逻辑归归不能使用均方误差(Mean Square Error,MSE) ――MSE 与Sigmoid 结合会产生含有许多局部最小值的非凸代价曲面──应使用二元交叉(Binary Cross-entropy),也称对数损失(Log Loss):

```math
\text{Loss} = -\frac{1}{n} \sum \left( y \log(p) + (1-y) \log(1-p) \right)
```

Tại sao hiệu quả:
- $y=1$且 $p$接近 1 时:$\log(1) = 0$, vì vậy mất gần 0(预测正确,代价低)
- $y=1$且 $p$接近 0 时:$\log(0)$趋向负无穷, do đó mất mát rất lớn(预测错误,代价高)
- $y=0$且 $p$接近 0 时:$\log(1) = 0$, vì vậy mất gần 0(预测正确,代价低)
- $y=0$且 $p$接近 1 时:$\log(0)$趋向负无穷, do đó mất mát rất lớn(预测错误,代价高)

Đối với logic regression, hàm mất mát này là con, vì vậy mỗi hàm tối thiểu là hàm tối thiểu toàn bộ, độ giảm không rơi vào hàm tối thiểu của hàm tối thiểu. Trong dữ liệu có thể phân tích hoàn toàn tuyến tính, khi trọng lượng tăng lên, mất mát sẽ tiếp tục giảm, vì không có giá trị tối thiểu giới hạn; L2 chính thức có thể giải quyết vấn đề này, làm cho giá trị tối thiểu duy nhất.

### 逻辑回归的梯度下降(Tăng trầm cấp cho Lập ngược Logistics)

Hai元交叉 với Sigmoid 结合后的梯度形式简洁:

```math
\begin{aligned}
\frac{\partial L}{\partial w} &= \frac{1}{n} \sum (p - y) \, x \\
\frac{\partial L}{\partial b} &= \frac{1}{n} \sum (p - y)
\end{aligned}
```

Chúng trông giống như một mức độ quay lại tuyến tính.$p = \sigma(wx + b)$, thay vì $p = wx + b$ Sigmoid  đã đưa ra không tuyến tính, nhưng độ cập nhật quy tắc vẫn không thay đổi.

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

### 决策边界 (Chân giới quyết định)

Đối với hai chiều nhập (trong hai đặc điểm), biên giới quyết định là đáp ứng theo đường thẳng:

```math
w_1 x_1 + w_2 x_2 + b = 0
```

Một mặt của các điểm được phân loại là 1, một mặt khác là 0. Lập ngược logic thường là tạo ra giới hạn quyết định tuyến tính. Nếu cần giới hạn đường cong, nên thêm nhiều tính năng hoặc sử dụng mô hình không tuyến tính.

### 用 Softmax  tiến hành nhiều类(Tân loại đa lớp với Softmax)

2 phân loại đối với$k$个类别, sử dụng hàm Softmax:

```math
\text{softmax}(z_i) = \frac{e^{z_i}}{\sum_j e^{z_j}}
```

Mỗi loại có trọng lực riêng của mình.$z_i$, sau đó bởi Softmax sẽ chuyển đổi số phân tích thành tổng và tỷ lệ xác suất là 1.

损失函数变为类别交叉(Categorical Cross-entropy):

```math
\text{Loss} = -\frac{1}{n} \sum \sum_k y_k \log(p_k)
```

Trong số đó, thực sự có thể đối phó với$y_k$为 1,其他类别为 0, đây là mã độc lập

### 评估指标(Thêm số đánh giá)

Chỉ nhìn tỉ lệ xác thực (đúng lượng) còn không đủ. Nếu tập dữ liệu có 95% ốp tích, 5% ốp tích, luôn luôn dự đoán một mô hình có thể đạt tỉ lệ xác thực 95%, nhưng không có giá trị thực tế.

**混淆矩阵（Confusion Matrix）**- Có thể là:

| | 预测为正 | 预测为负 |
|---|---|---|
| 实际为正 | 真阳性（True Positive，TP） | 假阴性（False Negative，FN） |
| 实际为负 | 假阳性（False Positive，FP） | 真阴性（True Negative，TN） |

**精确率（Precision）**Trong tất cả các dự đoán, có bao nhiêu thực tế đúng?
```math
\text{Precision} = \frac{TP}{TP + FP}
```

**召回率（Recall）**, cũng gọi là độ nhạy cảm: trong tất cả các trường hợp thực tế, chúng ta đã tìm thấy bao nhiêu?
```math
\text{Recall} = \frac{TP}{TP + FN}
```

**F1 分数（F1 Score）**: tỷ lệ chính xác và tỷ lệ thu hồi trung bình, để cân bằng hai chỉ số.
```math
F_1 = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
```

如何确定优先级:
- **精确率**:假阳性代价高时, ví dụ như thư rác quá, không muốn chặn thư bình thường
- **召回率**: giả阴性代价高时,例如癌查,不希望漏掉瘤
- **F1**: cần chỉ số cân bằng đơn lẻ

```figure
logistic-sigmoid
```

## 动手实现(Construit It)

### 第 1 步:Sigmoid 函数与数据生成 (Phương thức và dữ liệu của Sigmoid)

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

### 第 2 步: Từ零实现逻辑回归 (được chuyển đổi từ đầu)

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

### 第 3 步: Từ零实现混矩阵与指标 (từ đầu)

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

### 第4 步: quyết định biên giới phân tích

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

### 第 5 步: dùng Softmax  thực hiện nhiều lớp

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

### 第 6 步:值调优 (định hướng ngưỡng)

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

## 实际应用( Sử dụng nó)

Giờ thì chỉ cần học chút thôi.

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

Từ phiên bản thực hiện từ zero tạo ra cùng một biên giới và chỉ số quyết định. Scikit-learn cũng cung cấp các lựa chọn giải pháp:

## 交付成果(Ship It)

本课产 出:
- `code/logistic_regression.py`Từ zero thực hiện về logic và đánh giá chỉ số
- `code/main.rs`: chỉ sử dụng các chức năng tương tự của standard库 Rust 实现,可使用 `rustc --edition 2021 code/main.rs && ./main`运行

## 练习(Các bài tập)

1. 生成一个非线性可分数据集 (如两个同心圆) ⋅训练逻辑回归并观察它的失败,然后添加多项式特征 (如两个同心圆)$x_1^2, x_2^2, x_1 x_2$(c) Cải tiến, chứng minh sự tăng trưởng của tỷ lệ độ chuẩn bị:
2. Đối với 3 loại Softmax mô hình thực hiện nhiều loại hỗn hợp矩阵, tính toán tỷ lệ chính xác và tỷ lệ triệu hồi của mỗi loại.
3. Từ零 cấu trúc người thụ hưởng 工作特征曲线(Receiver Operating Characteristic,ROC) ⋅ trong 0 đến 1 之间取 100 个值,计算真阳性率和假阳性率,并用梯形法则计算曲线下面积(Area Under the Curve,AUC) ⋅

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
