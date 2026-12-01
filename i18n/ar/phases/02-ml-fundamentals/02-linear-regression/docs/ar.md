# 线性回归(الانسحاب الخطى)

> 线性归归为数据拟合最合适的直线,是机器学习 (机器学习) 世界──

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数、微积分、优化），阶段 2 第 1 课
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 推导平均方差的梯度下降更新规则,并从零实现线性回归
- تعقيد الحسابات ومناظر تطبيقها مقارنة مع تراجع التدرج مع المعادلة العادية
- بناء نموذج تعود متعدد الخطوط المعتمدة، ومعرفة كيفية تعديل الوزن
- 解释回归(Ridge Regression) من L2 正则化 كيفية العقاب

## مشكلة (المشكلة)

لديك مجموعة من بيانات المساحة والسعر للبيع، تريد أن تحسب أسعار المساحة التوقعات للمنازل الجديدة. يمكنك أن تحسبها في النقطة المفتوحة، ولكن في الواقع تحتاج إلى عبارة: العثور على المخطط المباشر لأفضل بيانات، ويمكنك الحصول على توقعات السعر.

يمكن للعودة إلى الخط أن تعطى هذا الخط المباشر. والأهم من ذلك، أنه أطلق دورة تدريبية كاملة للتعلم الآلي: تحديد النموذج. تحديد وظيفة التكلفة. تحسين العناصر.

ليس فقط مناسبة للمسائل البسيطة. تستخدم النظام الإنتاجي للعودة إلى الأسواق للتنبؤ بالطلب.

## مفهوم (المفهوم)

### 模型(الموديل)

线性回归假设输入($x$) مع الخروج$y$) بين وجود علاقة جنسية:

```math
y = wx + b
```

- `w`(权重/斜率,وزن/سلوب):$x$增加 1 时 $y$حجم التغيرات
- `b`(偏置/截距،Bias/Intercept):$x = 0$时 $y$∆

对于多个输入(特征,Feature), يمكن أن يمتد إلى:

```math
y = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b
```

أو أن يكتب في شكل:$y = w^T x + b$

الهدف هو العثور$w$和 $b$, جعل كل التدريبات نموذج التنبؤ$y$尽可能接近实际 $y$.

### 代价函数:均方误差(العمل التكلفة: متوسط خطأ مربع)

كيف تقيس 尽可能接近؟ تحتاج إلى عدد عام للتنبؤ خطأ قد كان كثيرا.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{predicted}} - y_{\text{actual}})^2
```

لماذا تأخذ مربع؟ هناك أسباب. أولاً، فإنه يعاقب على الخطأ الكبير أكثر ثقافة: خطأ 10 العقاب هو 100 مرة من الخطأ 1، وليس 10 مرات.

代价函数形成一个曲面──对于单个权重 $w$ووضع$b$,MSE 曲面像一碗(凸抛物面,凸抛物面,凸抛物面) 

### 梯度下降 ((انخفاض درجي)

梯度下降 梯度下降 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯度下坡 梯梯梯梯梯下坡 梯梯梯梯梯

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

تدرج يخبرك بشيءين: كل عنصر يجب أن يتحرك في أي اتجاه، وكيف يتحرك.

عندما$\hat{y} = wx + b$时,MSE 的梯度为:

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

معدل التعلم (تعلم) التحكم في التعلم.

### 正规方程:闭式解 ((المعادلة الطبيعية: حل الشكل المغلق)

بالنسبة للعودة إلى الاتجاه، يمكن استخدام صيغة مباشرة، لا حاجة إلى الوصول إلى الوزن المثلى:

```math
w = (X^T X)^{-1} X^T y
```

هذه الطريقة من خلال المواصفات المقابلة$w$، تناسب مجموعة صغيرة من البيانات. مجموعة كبيرة من البيانات.$O(n^3)$.

### 多元线性回归 ((عدد من الانحدارات الخطية)

存在多特征时,模型变为:

```math
y = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b
```

工作原理不变: باستخدام MSE لـ وظيفة الأسعار، من خلال التدفقات الهبوطية في نفس الوقت تحديث جميع الوزن.

هذا الوقت خصائص التوسع (توسيع الميزات) مهم جدا. إذا كان نطاق أحد الميزات هو 0 إلى 1 ، والآخر هو 0 إلى 1,000,000 ، فإن المزيفات التكلفة سوف يتم توسيعها ، مما يجعل من الصعب الحصول على التدفقات.

### 多项式回归 (رجع الكتلة)

إذا كانت العلاقة ليست خطية، من خلال بناء العديد من الصفات، يمكن استخدام العودة الخطية:

```math
y = w_1 x + w_2 x^2 + w_3 x^3 + b
```

هذا ما زال طبيعياً لأن النموذج يتعلق بالوزن$w_1, w_2, w_3$(إنها جنسية، فقط تستخدم)$x$من غير السمية

يمكن أن يصل إلى كروة أكثر تعقيداً، ولكن هناك احتمالات مُتطابقة. يمكن أن يمر 10 مرات عبر كل نقطة من مجموعات البيانات التي تحتوي على 10 نقاط، ولكن قد لا يكون من الممكن تحديد البيانات الجديدة.

### قرر العدد ((R-Squared Score)

الـ (مـسـي) يخبرك أنّ هناك الكثير من الأخطاء، لكنّ القيمة العدّيّة تعتمد على$y$                                                                                                                                                                                                                                                              $R^2$) قدمت مقياس لا علاقة لها بالقياس:

```math
\begin{aligned}
R^2 &= 1 - \frac{\text{sum of squared residuals}}{\text{sum of squared deviations from mean}} \\
&= 1 - \frac{SS_{\text{res}}}{SS_{\text{tot}}}
\end{aligned}
```

- $R^2 = 1.0$:预测 تماما准确
- $R^2 = 0.0$النموذج ليس أفضل من متوسط التوقعات في كل مرة
- $R^2 < 0.0$:模型比预测 متوسط القيمة أيضا

### 正则化预览:回归(تعديل التنظيم (تعديل التسلسل)

خصائص كثيرًا ، قد يكون النموذج من خلال إعطاء الوزن المفرط والتي تمثل:

```math
\text{Cost} = \text{MSE} + \lambda \sum w_i^2
```

惩罚项抑制大权重──超参数(Hyperparameter)$\lambda$ التحكم في هذا الوزن:$\lambda$越大,权重越小,正则化越强── بعد ذلك سوف ندرس بشكل عميق، الآن أولاً نفهم هذا الإجراء وفعله.

```figure
linear-regression-fit
```

## 动手实现(بنيها)

### 第 1 步:生成样本数据 (توليد بيانات العينات)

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

### 第 2 步:用梯度下降从零实现线性回归 (انعكاس خطي من الصفر مع انخفاض التراجع)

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

### 第3 步:正规方程与闭式解(معادلة طبيعية: حل في شكل مغلق)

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

### 第4 步:多元线性回归 (عدد من التراجع الخطى)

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

### 第 5 步:多项式回归 (رجع الكتلة)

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

### 第 6 步:归归与L2 正则化(رج رجسي: L2 تنظيم)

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

## 实际应用(استعمل ذلك)

الآن، يمكنك استخدامها في بيئة الإنتاج.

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

النسخة من التطبيق الصفري والتعلم الصفري تظهر نفس النتائج. الفرق يتوقف على التعلم الصفري.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/skill-regression.md`: حسب المشكلة اختيار مواتيكات عادية

## 练习(تمارين)

1. 实现批量梯度下降(Batch Gradient Descent) 随机梯度下降(Stochastic Gradient Descent,SGD)及小批量梯度下降(Mini-batch Gradient Descent) ⋅ في نفس المجموعة البيانات مقارنة  سرعتها── أي نوع أسرع؟
2. 用三次函数$y = ax^3 + bx^2 + cx + d + \text{noise}$) توليد البيانات.$R^2$مع اختبار$R^2$كم مرة أصبحت المكاسب واضحة؟
3. 实现 لاسو 回归(السعودة لاسو) ، باستخدام L1 正则化:$\text{penalty} = \alpha \sum \lvert w_i \rvert$ في العديد من الميزات المنزلية على البيانات التدريب، مقابل ذلك والعودة أي الوزن يتغير إلى صفر.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [统计学习导论（An Introduction to Statistical Learning，ISLR）](https://www.statlearning.com/): مفتوحة PDF، 第3、6 章结合 R 实践示例介绍线性归归与正则化
- [统计学习基础（The Elements of Statistical Learning，ESL）](https://hastie.su.domains/ElemStatLearn/): PDF مجاني، أكثر تعريف رياضي من ISLR، أكثر عمقاً عن عودة و لاسو
- [Stanford CS229 线性回归讲义（Lecture Notes on Linear Regression）](https://cs229.stanford.edu/main_notes.pdf):أندرو نغ's تقرير، من المبادئ الأساسية إلى التوجيهية والدرجة التدريجية
- [scikit-learn LinearRegression 文档（documentation）](https://scikit-learn.org/stable/modules/linear_model.html): يتضمن خطيRegression、Ridge、Lasso、ElasticNet 代码示例的实用参考
