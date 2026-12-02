# 线性回归 (Hızlı Geri Dönüş)

> 线性归归为数据拟合最合适的直线,是机器学习 (Machine Learning) hello world──

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数、微积分、优化），阶段 2 第 1 课
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 推导平均差的梯度下降更新规则,并从零实现线性回归
- Düzgün denklemlerle karşılaştırıldığında, derecelerin düşmesi ve kendi uygulama durumlarının karmaşıklığı
-  Standartlanmış çok yönlü geri dönüş modeli oluşturmak,                                                                                                                                                                                                                                                        
- 解释回归(Ridge Regression) 的 L2 正则化 如何通过惩罚大权重防止过拟合

## 问题(Problem)

Yeni bir evin alanı tahmin fiyatına göre bir grup ev alanı ve satış fiyatı verisi var.

线性归归能给出这个直线――更重要的是,它引发了完整的机器学习训练循环:定义模型、定义代价函数、优化参数―― 线性归归能给出这个直线―― daha da önemlisi, tam bir makine öğrenme eğitim döngüsünü ortaya çıkardı: define model、 define price function、 optimize parameters―― her bir makine öğrenme algoritması bu modeli takip eder.

Bu sadece basit sorunlar için geçerli değildir. İsteğe yönelik tahminler, A/B test analizi ve finansal inşaat için üretim sistemleri ile geri dönüşü kullanmak için de geçerlidir.

## 概念(Konsep)

### Model)

线性回归假设输入($x$) ile çıkış$y$) arasında bir ilişki vardır:

```math
y = wx + b
```

- `w`(权重/斜率,Kilo/Slope):$x$增加 1 时 $y$Değişiklik
- `b`(偏置/截距,Bias/Intercept):$x = 0$时  $y$≈ değer

对于多个输入(特征,Feature), genişletilmesi için:

```math
y = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b
```

Ya da şöyle yazıyor:$y = w^T x + b$

目標是找到  hedef bulmak$w$和 $b$, tüm antrenman örneklerinin tahminini yapın $y$- Evet . - Evet .$y$- Evet.

### 代价函数:均方误差(Kost Fonksiyonu: Orta Çekirde Hata)

如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 如何衡量尽可能接近? 需要使用一个数概括预测错了多少;;

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{predicted}} - y_{\text{actual}})^2
```

Neden karşılanacak? iki nedeni vardır. Birincisi, büyük hataların cezası daha ağırdır: 10'un cezası 1'nin 100 katı, 10 katı değil.

代价函数 曲面── 单个权重 $w$Ve öne çık$b$,MSE 曲面像一碗 (凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面,凸抛物面面,凸抛物面面,凸抛物面面,凸抛物面面面,凸抛物面面,凸抛物面面,凸抛物面面面,凸抛物面面,凸抛物面面,凸抛物面面面,凸抛物面面,凸抛物面面面, etc.

### 梯度下降 (Gradyen İndirimi)

梯度下降通过逐步下坡寻找碗底──

```mermaid
flowchart TD
    A[随机初始化 w 和 b] --> B[计算预测值：y_hat = wx + b]
    B --> C[计算代价：MSE]
    C --> D[计算梯度：dMSE/dw, dMSE/db]
    D --> E[更新参数]
    E --> F{代价足够低了吗？}
    F -->|否| B
    F -->|是| G[完成：找到最优 w 和 b]
```

梯度 size iki şeyi söyler: her parametre hangi yöne hareket etmesi gerektiği ve ne kadar hareket etmesi gerektiği.

- Evet .$\hat{y} = wx + b$时,MSE 的梯度为:

```math
\begin{aligned}
\frac{\partial \text{MSE}}{\partial w} &= \frac{2}{n} \sum (\hat{y} - y) \, x \\
\frac{\partial \text{MSE}}{\partial b} &= \frac{2}{n} \sum (\hat{y} - y)
\end{aligned}
```

更新规则如下:

```math
\begin{aligned}
w &= w - \text{learning\_rate} \cdot \frac{\partial \text{MSE}}{\partial w} \\
b &= b - \text{learning\_rate} \cdot \frac{\partial \text{MSE}}{\partial b}
\end{aligned}
```

Öğrenme oranı (Learning Rate) kontrol gösterir.

### 正规方程:闭式解 (Normal denklem: Kapalı biçim çözümü)

线性回归 için, bir formülü doğrudan kullanabilirsiniz, 代即可求出最优权重:

```math
w = (X^T X)^{-1} X^T y
```

Bu yöntem, bir matçın arkasından bir adım atarak bir adım atarak çıkıyor.$w$, adaptato小数据集──大数据集(数百万行或数千特征) öncelikli olarak 梯度下降 (ağırlık) kullanılır, çünkü 矩阵, 特征数 karşısında ters gerektiren karmaşıklığa göre $O(n^3)$- Evet.

### 多元线性回归 (Küplü Düzsel Geri Dönüş)

存在多特征时,模型变为:

```math
y = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b
```

工作原理不变: MSE olarak fiyat işlevi ile, gradiente aşağı aşağı giderek tüm hakkı yenilemek. Tek fark şu anda düz düz değil, süper düz düz düzlemdir.

Bu nedenle, bir özellik 0 ila 1 arasında değişirse, diğer bir özellik 0 ila 1,000,000 arasında değişir.

### 多项式回归 (polinom geri dönüşü)

Eğer bir ilişki doğrusal değilse, bir çok özellik oluşturarak, yine de doğrusal geri dönüşü kullanabilirsiniz:

```math
y = w_1 x + w_2 x^2 + w_3 x^3 + b
```

Bu hala 线性归归, çünkü model ağırlık hakkında$w_1, w_2, w_3$- İşe yaratan seks.$x$Bu özellikler

Yüksek bir çok sayısal biçim daha karmaşık bir eğirde uyum sağlayabilir, ancak daha fazla uyum sağlayan bir risk vardır. 10 kez çok sayısal biçim 10 puan içeren bir veri kümesindeki her noktayı geçebilir, ancak yeni verileri doğru tahmin edemez.

### R-Squared Score)

MSE size büyük bir hata olduğunu söyler ama sayısal değerler buna bağlıdır.$y$Ölçüsü...$R^2$) ölçüsüne bağlı olmayan ölçüleri sağladı:

```math
\begin{aligned}
R^2 &= 1 - \frac{\text{sum of squared residuals}}{\text{sum of squared deviations from mean}} \\
&= 1 - \frac{SS_{\text{res}}}{SS_{\text{tot}}}
\end{aligned}
```

- $R^2 = 1.0$:预测完全准确
- $R^2 = 0.0$Model: her zamanki tahmin ortalama değerinden iyi değil
- $R^2 < 0.0$Model: Pre-estime ortalama değerinden farklı

### 正则化预览:回归(Regularization Preview: Ridge Regression)

Özellikleri çok zaman, model çok fazla ağırlık verildiği için fazla ağırlık ve fazla hazırlıklı olabilir.

```math
\text{Cost} = \text{MSE} + \lambda \sum w_i^2
```

惩罚项抑制大权重──超参数(Hyperparameter)$\lambda$ kontrol et:$\lambda$越大,权重越小,正则化越强──后课程会深入讲解,现在先了解这个方法及其作用即可──

```figure
linear-regression-fit
```

## 动手实现(Build It)

### 第 1 步:生成样本数据 (önüm verilerini oluşturmak)

```python
import random
import math

random.seed(42)

TRUE_W = 3.0
TRUE_B = 7.0
N_SAMPLES = 100

X = [random.uniform(0, 10) for _ in range(N_SAMPLES)]
y = [TRUE_W * x + TRUE_B + random.gauss(0, 2.0) for x in X]

print(f"Generated {N_SAMPLES} samples")
print(f"True relationship: y = {TRUE_W}x + {TRUE_B} (+ noise)")
print(f"First 5 points: {[(round(X[i], 2), round(y[i], 2)) for i in range(5)]}")
```

### 第 2 步: 梯度下降从零实现线性归归 (sıradan çizgi geri dönüşe ve gradient düşüşe)

```python
class LinearRegression:
    def __init__(self, learning_rate=0.01):
        self.w = 0.0
        self.b = 0.0
        self.lr = learning_rate
        self.cost_history = []

    def predict(self, X):
        return [self.w * x + self.b for x in X]

    def compute_cost(self, X, y):
        predictions = self.predict(X)
        n = len(y)
        cost = sum((pred - actual) ** 2 for pred, actual in zip(predictions, y)) / n
        return cost

    def compute_gradients(self, X, y):
        predictions = self.predict(X)
        n = len(y)
        dw = (2 / n) * sum((pred - actual) * x for pred, actual, x in zip(predictions, y, X))
        db = (2 / n) * sum(pred - actual for pred, actual in zip(predictions, y))
        return dw, db

    def fit(self, X, y, epochs=1000, print_every=200):
        for epoch in range(epochs):
            dw, db = self.compute_gradients(X, y)
            self.w -= self.lr * dw
            self.b -= self.lr * db
            cost = self.compute_cost(X, y)
            self.cost_history.append(cost)
            if epoch % print_every == 0:
                print(f"  Epoch {epoch:4d} | Cost: {cost:.4f} | w: {self.w:.4f} | b: {self.b:.4f}")
        return self

    def r_squared(self, X, y):
        predictions = self.predict(X)
        y_mean = sum(y) / len(y)
        ss_res = sum((actual - pred) ** 2 for actual, pred in zip(y, predictions))
        ss_tot = sum((actual - y_mean) ** 2 for actual in y)
        return 1 - (ss_res / ss_tot)


print("=== Training Linear Regression (Gradient Descent) ===")
model = LinearRegression(learning_rate=0.005)
model.fit(X, y, epochs=1000, print_every=200)
print(f"\nLearned: y = {model.w:.4f}x + {model.b:.4f}")
print(f"True:    y = {TRUE_W}x + {TRUE_B}")
print(f"R-squared: {model.r_squared(X, y):.4f}")
```

### 第 3 步:正规方程与闭式解 (Normal denklem: kapalı biçimli çözüm)

```python
class LinearRegressionNormal:
    def __init__(self):
        self.w = 0.0
        self.b = 0.0

    def fit(self, X, y):
        n = len(X)
        x_mean = sum(X) / n
        y_mean = sum(y) / n
        numerator = sum((X[i] - x_mean) * (y[i] - y_mean) for i in range(n))
        denominator = sum((X[i] - x_mean) ** 2 for i in range(n))
        self.w = numerator / denominator
        self.b = y_mean - self.w * x_mean
        return self

    def predict(self, X):
        return [self.w * x + self.b for x in X]

    def r_squared(self, X, y):
        predictions = self.predict(X)
        y_mean = sum(y) / len(y)
        ss_res = sum((actual - pred) ** 2 for actual, pred in zip(y, predictions))
        ss_tot = sum((actual - y_mean) ** 2 for actual in y)
        return 1 - (ss_res / ss_tot)


print("\n=== Normal Equation (Closed-Form) ===")
model_normal = LinearRegressionNormal()
model_normal.fit(X, y)
print(f"Learned: y = {model_normal.w:.4f}x + {model_normal.b:.4f}")
print(f"R-squared: {model_normal.r_squared(X, y):.4f}")
```

### 第4 步:多元线性回归 (çocukluk)

```python
class MultipleLinearRegression:
    def __init__(self, n_features, learning_rate=0.01):
        self.weights = [0.0] * n_features
        self.bias = 0.0
        self.lr = learning_rate
        self.cost_history = []

    def predict_single(self, x):
        return sum(w * xi for w, xi in zip(self.weights, x)) + self.bias

    def predict(self, X):
        return [self.predict_single(x) for x in X]

    def compute_cost(self, X, y):
        predictions = self.predict(X)
        n = len(y)
        return sum((pred - actual) ** 2 for pred, actual in zip(predictions, y)) / n

    def fit(self, X, y, epochs=1000, print_every=200):
        n = len(y)
        n_features = len(X[0])
        for epoch in range(epochs):
            predictions = self.predict(X)
            errors = [pred - actual for pred, actual in zip(predictions, y)]
            for j in range(n_features):
                grad = (2 / n) * sum(errors[i] * X[i][j] for i in range(n))
                self.weights[j] -= self.lr * grad
            grad_b = (2 / n) * sum(errors)
            self.bias -= self.lr * grad_b
            cost = self.compute_cost(X, y)
            self.cost_history.append(cost)
            if epoch % print_every == 0:
                print(f"  Epoch {epoch:4d} | Cost: {cost:.4f}")
        return self

    def r_squared(self, X, y):
        predictions = self.predict(X)
        y_mean = sum(y) / len(y)
        ss_res = sum((actual - pred) ** 2 for actual, pred in zip(y, predictions))
        ss_tot = sum((actual - y_mean) ** 2 for actual in y)
        return 1 - (ss_res / ss_tot)


random.seed(42)
N = 100
X_multi = []
y_multi = []
for _ in range(N):
    size = random.uniform(500, 3000)
    bedrooms = random.randint(1, 5)
    age = random.uniform(0, 50)
    price = 50 * size + 10000 * bedrooms - 1000 * age + 50000 + random.gauss(0, 20000)
    X_multi.append([size, bedrooms, age])
    y_multi.append(price)


def standardize(X):
    n_features = len(X[0])
    means = [sum(X[i][j] for i in range(len(X))) / len(X) for j in range(n_features)]
    stds = []
    for j in range(n_features):
        variance = sum((X[i][j] - means[j]) ** 2 for i in range(len(X))) / len(X)
        stds.append(variance ** 0.5)
    X_scaled = []
    for i in range(len(X)):
        row = [(X[i][j] - means[j]) / stds[j] if stds[j] > 0 else 0 for j in range(n_features)]
        X_scaled.append(row)
    return X_scaled, means, stds


y_mean_val = sum(y_multi) / len(y_multi)
y_std_val = (sum((yi - y_mean_val) ** 2 for yi in y_multi) / len(y_multi)) ** 0.5
y_scaled = [(yi - y_mean_val) / y_std_val for yi in y_multi]

X_scaled, x_means, x_stds = standardize(X_multi)

print("\n=== Multiple Linear Regression (3 features) ===")
print("Features: house size, bedrooms, age")
multi_model = MultipleLinearRegression(n_features=3, learning_rate=0.01)
multi_model.fit(X_scaled, y_scaled, epochs=1000, print_every=200)

print(f"\nWeights (standardized): {[round(w, 4) for w in multi_model.weights]}")
print(f"Bias (standardized): {multi_model.bias:.4f}")
print(f"R-squared: {multi_model.r_squared(X_scaled, y_scaled):.4f}")
```

### 第 5 步:多项式回归 (polinom geri dönüşü)

```python
class PolynomialRegression:
    def __init__(self, degree, learning_rate=0.01):
        self.degree = degree
        self.weights = [0.0] * degree
        self.bias = 0.0
        self.lr = learning_rate

    def make_features(self, X):
        return [[x ** (d + 1) for d in range(self.degree)] for x in X]

    def predict(self, X):
        features = self.make_features(X)
        return [sum(w * f for w, f in zip(self.weights, row)) + self.bias for row in features]

    def fit(self, X, y, epochs=1000, print_every=200):
        features = self.make_features(X)
        n = len(y)
        for epoch in range(epochs):
            predictions = [sum(w * f for w, f in zip(self.weights, row)) + self.bias for row in features]
            errors = [pred - actual for pred, actual in zip(predictions, y)]
            for j in range(self.degree):
                grad = (2 / n) * sum(errors[i] * features[i][j] for i in range(n))
                self.weights[j] -= self.lr * grad
            grad_b = (2 / n) * sum(errors)
            self.bias -= self.lr * grad_b
            if epoch % print_every == 0:
                cost = sum(e ** 2 for e in errors) / n
                print(f"  Epoch {epoch:4d} | Cost: {cost:.6f}")
        return self

    def r_squared(self, X, y):
        predictions = self.predict(X)
        y_mean = sum(y) / len(y)
        ss_res = sum((actual - pred) ** 2 for actual, pred in zip(y, predictions))
        ss_tot = sum((actual - y_mean) ** 2 for actual in y)
        return 1 - (ss_res / ss_tot)


random.seed(42)
X_poly = [x / 10.0 for x in range(0, 50)]
y_poly = [0.5 * x ** 2 - 2 * x + 3 + random.gauss(0, 1.0) for x in X_poly]

x_max = max(abs(x) for x in X_poly)
X_poly_norm = [x / x_max for x in X_poly]
y_poly_mean = sum(y_poly) / len(y_poly)
y_poly_std = (sum((yi - y_poly_mean) ** 2 for yi in y_poly) / len(y_poly)) ** 0.5
y_poly_norm = [(yi - y_poly_mean) / y_poly_std for yi in y_poly]

print("\n=== Polynomial Regression (degree 2 vs degree 5) ===")
print("True relationship: y = 0.5x^2 - 2x + 3")

print("\nDegree 2:")
poly2 = PolynomialRegression(degree=2, learning_rate=0.1)
poly2.fit(X_poly_norm, y_poly_norm, epochs=2000, print_every=500)
print(f"  R-squared: {poly2.r_squared(X_poly_norm, y_poly_norm):.4f}")

print("\nDegree 5:")
poly5 = PolynomialRegression(degree=5, learning_rate=0.1)
poly5.fit(X_poly_norm, y_poly_norm, epochs=2000, print_every=500)
print(f"  R-squared: {poly5.r_squared(X_poly_norm, y_poly_norm):.4f}")

print("\nDegree 2 fits the true curve well. Degree 5 fits training data slightly better")
print("but risks overfitting on new data.")
```

### 第 6 步:回归与L2 正则化(Ridge regression: L2 düzenlenmesi)

```python
class RidgeRegression:
    def __init__(self, n_features, learning_rate=0.01, alpha=1.0):
        self.weights = [0.0] * n_features
        self.bias = 0.0
        self.lr = learning_rate
        self.alpha = alpha

    def predict_single(self, x):
        return sum(w * xi for w, xi in zip(self.weights, x)) + self.bias

    def predict(self, X):
        return [self.predict_single(x) for x in X]

    def fit(self, X, y, epochs=1000, print_every=200):
        n = len(y)
        n_features = len(X[0])
        for epoch in range(epochs):
            predictions = self.predict(X)
            errors = [pred - actual for pred, actual in zip(predictions, y)]
            mse = sum(e ** 2 for e in errors) / n
            reg_term = self.alpha * sum(w ** 2 for w in self.weights)
            cost = mse + reg_term
            for j in range(n_features):
                grad = (2 / n) * sum(errors[i] * X[i][j] for i in range(n))
                grad += 2 * self.alpha * self.weights[j]
                self.weights[j] -= self.lr * grad
            grad_b = (2 / n) * sum(errors)
            self.bias -= self.lr * grad_b
            if epoch % print_every == 0:
                print(f"  Epoch {epoch:4d} | Cost: {cost:.4f} | L2 penalty: {reg_term:.4f}")
        return self


print("\n=== Ridge Regression (L2 Regularization) ===")
print("Same data as multiple regression, with alpha=0.1")
ridge = RidgeRegression(n_features=3, learning_rate=0.01, alpha=0.1)
ridge.fit(X_scaled, y_scaled, epochs=1000, print_every=200)
print(f"\nRidge weights: {[round(w, 4) for w in ridge.weights]}")
print(f"Plain weights: {[round(w, 4) for w in multi_model.weights]}")
print("Ridge weights are smaller (shrunk toward zero) due to the L2 penalty.")
```

## 实际应用(Use It)

Şimdi küçük bir öğrenme ile aynı işi tamamlayın, bu da üretim ortamında kullanılabileceğiniz araçtır.

```python
from sklearn.linear_model import LinearRegression as SklearnLR
from sklearn.linear_model import Ridge
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import numpy as np

np.random.seed(42)
X_sk = np.random.uniform(0, 10, (100, 1))
y_sk = 3.0 * X_sk.squeeze() + 7.0 + np.random.normal(0, 2.0, 100)

X_train, X_test, y_train, y_test = train_test_split(X_sk, y_sk, test_size=0.2, random_state=42)

lr = SklearnLR()
lr.fit(X_train, y_train)
y_pred = lr.predict(X_test)

print("=== Scikit-learn Linear Regression ===")
print(f"Coefficient (w): {lr.coef_[0]:.4f}")
print(f"Intercept (b): {lr.intercept_:.4f}")
print(f"R-squared (test): {r2_score(y_test, y_pred):.4f}")
print(f"MSE (test): {mean_squared_error(y_test, y_pred):.4f}")

poly = PolynomialFeatures(degree=2, include_bias=False)
X_poly_sk = poly.fit_transform(X_train)
X_poly_test = poly.transform(X_test)

lr_poly = SklearnLR()
lr_poly.fit(X_poly_sk, y_train)
print(f"\nPolynomial degree 2 R-squared: {r2_score(y_test, lr_poly.predict(X_poly_test)):.4f}")

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

ridge = Ridge(alpha=1.0)
ridge.fit(X_train_scaled, y_train)
print(f"Ridge R-squared: {r2_score(y_test, ridge.predict(X_test_scaled)):.4f}")
print(f"Ridge coefficient: {ridge.coef_[0]:.4f}")
```

Çizimsel öğrenme ile aynı sonuçlar elde edilir. Fark çizimsel öğrenme ile sınır koşullarını ele alır.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-regression.md`Sorun Seçim Hakkında Dönüşüm Metodunun Yetenekleri

## 练习(Eğitimler)

1. 实现批量梯度下降 (BATCH GRADIENT DESCENT) 随机梯度下降 (STOCHASTIC GRADIENT DESCENT, SGD) 及小批量梯度下降 (Mini-batch Gradient Descent) ⋅在同一数据集上比较收速度──哪种最快?哪种代价曲线最平滑?
2. Üçüncü işlevi$y = ax^3 + bx^2 + cx + d + \text{noise}$) oluşturmak için,                                                                                                                                                                                                                                                             $R^2$                       $R^2$- Ne kadar zaman uyumlu olmak açıkça görüldü?
3. 实现 Lasso 回归(Lasso Regression), L1 正则化:$\text{penalty} = \alpha \sum \lvert w_i \rvert$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊     ◊      ◊                                                                                                                                                      

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性回归（Linear Regression） | “画一条穿过数据的直线” | 寻找权重 $w$ 和偏置 $b$，使 $wx+b$ 与实际 $y$ 值之差的平方和最小 |
| 代价函数（Cost Function） | “模型有多差” | 将模型参数映射为衡量预测误差的单个数值，优化的目标是将其最小化 |
| 均方误差（Mean Squared Error） | “误差平方的平均值” | $\frac{1}{n} \sum (\text{predicted} - \text{actual})^2$，对大误差施加不成比例的更重惩罚 |
| 梯度下降（Gradient Descent） | “走下坡” | 利用偏导数，沿减小代价函数的方向迭代调整参数 |
| 学习率（Learning Rate） | “步长” | 控制每一步梯度下降中参数变化幅度的标量 |
| 正规方程（Normal Equation） | “直接求解” | 无须迭代即可求得最优权重的闭式解 $w = (X^T X)^{-1} X^T y$ |
| 决定系数（R-squared） | “拟合得有多好” | 模型解释的 $y$ 方差所占比例，取值从负无穷到 1.0 |
| 特征缩放（Feature Scaling） | “让特征可比” | 将特征变换到相近范围（例如零均值、单位方差），使梯度下降更快收敛 |
| 正则化（Regularization） | “惩罚复杂度” | 在代价函数中加入收缩权重的项，以防过拟合 |
| 岭回归（Ridge Regression） | “L2 正则化” | 在 MSE 上增加 $\lambda \sum w_i^2$ 惩罚项的线性回归 |
| 多项式回归（Polynomial Regression） | “用线性数学拟合曲线” | 对多项式特征（$x, x^2, x^3, \ldots$）进行线性回归，模型关于权重仍是线性的 |
| 过拟合（Overfitting） | “记住训练数据” | 模型过于复杂，拟合了训练数据的噪声，因而无法适用于新数据 |

## 延伸阅读(Daha Fazla Okumak)

- [统计学习导论（An Introduction to Statistical Learning，ISLR）](https://www.statlearning.com/)PDF, Bölüm 3  6 结合 R 实践例介绍线性归归与正则化
- [统计学习基础（The Elements of Statistical Learning，ESL）](https://hastie.su.domains/ElemStatLearn/): ücretsiz PDF, ISLR'den daha fazla matematik,  Geri dönüş ve Lasso'nun anlatımından daha fazla bilgi
- [Stanford CS229 线性回归讲义（Lecture Notes on Linear Regression）](https://cs229.stanford.edu/main_notes.pdf)Andrew Ng'in konuşması, temel ilkelerden gelen düzenli düzen ve derecenin düşüşü
- [scikit-learn LinearRegression 文档（documentation）](https://scikit-learn.org/stable/modules/linear_model.html): içerir LinearRegression、Ridge、Lasso、ElasticNet 代码 örneklerinin pratik referansı
