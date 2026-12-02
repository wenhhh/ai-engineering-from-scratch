# 支持向量机(ماکان های بردار پشتیبانی)

> در میان دو دسته بزرگ ترین خیابان را پیدا کنید.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- با استفاده از کاهش صفحه، در شکل اولیه در حال انجام تراژدی پایین، از صفر به دست آوردن خطی پشتیبانی از محرک
- 解释最大间隔原则,并 از الگوی آموزش خوب شناسایی حمایت از حجم
- مقایسه هسته ای خطی٬ هسته ی چند قطبی با هسته RBF، توضیح دادن چگونه تکنیک های هسته ای از نمایش های بلند و آشکار جلوگیری می کنند
-  ارزیابی وزن بین فاصله و فاصله در میان خطا های طبقه بندی شده توسط C 参数

## 问题(مشکل)

شما دو دسته از نقاط داده دارید، نیاز به یک خط مستقیم دارید (یا یک سطح فوق العاده، یک سطح فوق العاده) آنها را جدا کنید.

选择间隔 (选择间隔)                                                                                                                                                                                                                                                           

این intuition به عنوان یک ابزار برای پشتیبانی از حجم ماشین (Support Vector Machine،SVM) ، یکی از بهترین الگوریتم های ریاضی در قالب یادگیری ماشین است.

SVM با مرحله 1  مستقیم相连:其优化是凸的 (第18 课),间隔通过范数 (间隔通过范数) (Norm) 量 (第14 课),核技巧 (Kernel Trick)

## مفهوم

### 最大间隔分类器 (بهترین طبقه بندی کننده حاشیه)

给定线性可分数据,标签 $y_i \in \lbrace -1, +1 \rbrace$, خصلت ها$x_i$ما ميخوايم تا يه طبقه ي فوق مسطح رو پيدا کنيم$w^T x + b = 0$

$x_i$فاصله تا فوق سطح:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

به عنوان یک نقطه درست،$y_i (w^T x_i + b) > 0$间隔宽度 برابر با دو برابر فاصله نقطه نزدیک به هر طرف است.

```mermaid
graph LR
    subgraph Margin["间隔（Margin）"]
        direction TB
        A["w^T x + b = +1"] ~~~ B["w^T x + b = 0"] ~~~ C["w^T x + b = -1"]
    end
    D["+ 类数据点"] --> A
    E["- 类数据点"] --> C
    B --- F["决策边界"]
```

优化问题为:

```math
\begin{aligned}
\text{maximize} \quad & \frac{2}{\lVert w \rVert} \quad \text{(the margin width)} \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

等价地، حداقل $\lVert w \rVert^2$بهتر بهتر:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

این یک برنامه مربع است که دارای یک نقطه داده در مرز های متمایز است.$y_i (w^T x_i + b) = 1$از نقطه، است حمایت از نقطه، وکتور پشتیبانی (Support Vector) ✿ تنها آنها تصمیم گیری در حدن.

### 支持向量:关键的少数(وکتورهای پشتیبانی: تعداد کمی)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

بیشتر نقاط آموزشی غیر ضروری هستند، فقط حجم پشتیبانی مهم است. بنابراین SVM  پیش بینی زمان کارایی حافظه بالا: فقط نیاز به ذخیره سازی حجم پشتیبانی، نیازی به ذخیره سازی کل مجموعه آموزش است.

支持向量数 همچنین یک مرز اشتباهات عمومی را نشان می دهد. △ نسبت به مجموعه داده های بزرگ، پشتیبانی向量 کمتر، عمومی شدن بهتر است.

### 软间隔:用 C 参数处理噪声(رنج نرم: کنترل صدا با پارامتر C)

در واقع، برخی نقاط ممکن است در یک طرف از خطای مرز قرار داشته باشند، یا در یک فاصله داخلی قرار داشته باشند.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量 $\xi_i$衡量点 $i$违反间隔约束的程度──$C$ کنترل این وزن:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$با قدرت طبیعی به عنوان برعکس$C$= 弱正则化──小 $C$= 强正则化――

### 合页损失:SVM 的损失函数(نقش گره: عملکرد از دست دادن SVM)

软间隔 SVM می تواند برای بهینه سازی بدون محدودیت نوشته شود:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

در میان آنها$\max(0, 1 - y_i f(x_i))$این هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم با هم است.

```
单个点的合页损失：

loss
  |
  | \
  |  \
  |   \
  |    \
  |     \_______________
  |
  +-----|-----|-------->  y * f(x)
       0     1

y*f(x) >= 1 时损失为零（分类正确，位于间隔之外）。
y*f(x) < 1 时施加线性惩罚。
```

با منطق خسارت ((لوجستیک لوس، منطق بازگشت به استفاده) مقایسه:

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解(Sparse Solution), تنها کمک به مقدار انرژی غیر صفر;; منطقی از دست دادن استفاده از تمام نقاط داده, بنابراین SVM در پیش بینی زمان بیشتر ذخیره内存;;

### استفاده از梯度下降训练线性 SVM (تدريب یک SVM خطی با نزول گرادینت)

می توان برای کاهش وزن L2 正则化 انجام در درجه پایین (در درجه پایین) ، آموزش 线性 SVM, بدون نیاز به حل

```math
\begin{aligned}
& L(w, b) = \frac{\lambda}{2} \lVert w \rVert^2 + \frac{1}{n} \sum_i \max(0, 1 - y_i (w^T x_i + b)) \\[6pt]
& \text{Gradient with respect to } w\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w - y_i x_i \\[6pt]
& \text{Gradient with respect to } b\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial b} = 0 \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial b} = -y_i
\end{aligned}
```

این را شکل اولیه (Primal Formation) می نامند.$O(n \cdot d)$، از جمله$n$نماد تعداد$d$برای داده های بزرگ، نادر، بالا، این روش بسیار سریع است.

### 对偶形式与核技巧 ((فرومولا دوگانه و ترفند هسته)

拉格朗日对偶 (Lagrangian Dual,见阶段 1 第 18 课 KKT 条件) به عنوان:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

در مورد چند سوال فقط مربوط به نقطه بین نقاط داده است.$x_i \cdot x_j$这是关键:把每个点积替换为核函数 (کارکرد هسته ای)$K(x_i, x_j)$,SVM می تواند مرز غیر خطی را یاد بگیرد، بدون نیاز به تغییر حسابداری آشکار

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) داده ها را به بی نهایت维空间映射 میکند.

```mermaid
graph LR
    subgraph "Input Space (not separable)" ["输入空间（不可分）"]
        A["二维数据点<br>圆形边界"]
    end
    subgraph "Feature Space (separable)" ["特征空间（可分）"]
        B["更高维的数据点<br>线性边界"]
    end
    A -->|"核技巧<br>K(x,z) = phi(x).phi(z)"| B
```

技术 هسته ای نیازی به ورود به فضای بالا ندارد، تا بتواند نقاط این فضا را محاسبه کند.$D$维输入上 $d$بعد از این، هسته ای، فضای مشخصی دارد.$O(D^d)$维,而计算 $K(x, z)$فقط نیاز دارم$O(D)$زمان

### استفاده شده برای بازگشت SVM ((SVM برای بازگشت،SVR)

支持向量回归(Support Vector Regression,SVR) در اطراف داده ها متناسب با یک عرض$\epsilon$نقطه ای در داخل لوله از دست داده و نقطه ای در خارج از لوله از دست داده.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数 کنترل لوله عرض٬ لوله بزرگتر، حجم پشتیبانی بیشتر، تناسب بیشتر، تناسب بیشتر، تناسب بیشتر

### چرا SVM به شدت یادگیری فراتر رفته و چه زمانی هنوز در حال کسب امتیاز است

از اواخر دهه 1990 تا اوایل دهه 2010،SVM 主导机器学习──深度学习 به دلایل زیر از آن فراتر رفت:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

SVM در شرایط زیر هنوز هم بهره مند است:
- مجموعه داده های کوچک، چند صد تا چند هزار نمونه
- 高维稀疏数据، مانند استفاده از TF-IDF ویژگی های متن
- 需要数学保证,如间隔界(حدود مرزهای)
- باید هرچقدر ممکنه زمان آموزش رو کوتاه کنه
- 间隔结构清楚的二分类
- 异常检测(آناولی تشخیص)

```figure
svm-margin
```

## 动手实现(بنیادش کنید)

### 第 1 步:合页损失与梯度 (در حال کاهش تراش و تراش)

اولین تحقق پایه: محاسبه یک دسته از صفحات مشترک و درجه آن

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第2 步: از طریق梯度下降实现线性 SVM (SVM خطی از طریق نشت gradient)

حداقل کم کردن مقدار مواد تشکیل شده برای تمرین، بدون نیاز به QP 求解器

```python
class LinearSVM:
    def __init__(self, lr=0.001, lambda_param=0.01, n_epochs=1000):
        self.lr = lr
        self.lambda_param = lambda_param
        self.n_epochs = n_epochs
        self.w = None
        self.b = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.w = [0.0] * n_features
        self.b = 0.0

        for epoch in range(self.n_epochs):
            for i in range(len(X)):
                margin = y[i] * (dot(self.w, X[i]) + self.b)
                if margin >= 1:
                    self.w = [wj - self.lr * self.lambda_param * wj
                              for wj in self.w]
                else:
                    self.w = [wj - self.lr * (self.lambda_param * wj - y[i] * X[i][j])
                              for j, wj in enumerate(self.w)]
                    self.b -= self.lr * (-y[i])

    def predict(self, X):
        return [1 if dot(self.w, x) + self.b >= 0 else -1 for x in X]
```

### 第3 步: تابع هسته ای

实现线性核、多项式核和RBF核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### 第4 步:间隔与支持向量识别 (تعرف بر مارجن و متور پشتیبانی)

訓練 بعد تشخیص چه نقاطی است که از طول و عرض پشتیبانی می کند،并 محاسبه فاصله عرض.

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

شامل تمام نمایش ها`code/svm.py`

## 实际应用(استفاده کنید)

استفاده از سکیت-علم:

```python
from sklearn.svm import SVC, LinearSVC, SVR
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
print(f"Support vectors: {clf['svm'].n_support_}")
```

مهم: آموزش SVM پیش از همیشه قبل از کوچک کردن ویژگی ها.$\lVert w \rVert$، ویژگی های غیرمعمول به شکل پیچیده ای ساختار هندسی را تغییر می دهد.

对于大数据集,使用 `LinearSVC`(原始形式, هر دور $O(n \cdot d)$درباره$n$به جای این`SVC`(به صورت متداول،$O(n^2)$تا$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## تمرینات

1. تولید دو بعدی قابل تقسیم مجموعه داده ها. آموزش خطی شما SVM و شناسایی حمایت از محور، تایید حمایت از محور است از مرز تصمیم گیری نزدیک ترین نقطه.

2. در مجموعه داده های حاوی صدا$C$از 0.001 تا 1000...$C$值绘制决策边界,观察宽间隔 (缺拟合) 转变) 转变

3. 创建类别边界为圆形而非线性数据集,展示线性 SVM的失败;;计算RBF 核矩阵,展示类别在核诱导的特征空间中变得可分;;

4. در مقایسه با خستگی های منطقی در یک مجموعه داده ها، آموزش های خطی SVM و بازگشت منطقی، تعداد زیادی از نقاط آموزشی در هر مدل آماری به مرز تصمیم گیری کمک می کنند، یعنی نسبت های حمایت از محرک و مالکیت.

5. 实现 SVR، استفاده از اپسایلن 不敏感损失$y = \sin(x) + \text{noise}$, در اطراف نقشه کشی پیش بینی ایپسیلون ،并突出标记支持向量,即管道外的点──

## 关键术语(شهرهای کلیدی)

| 术语 | 实际含义 |
|------|----------------------|
| 支持向量（Support Vectors） | 距决策边界最近的训练点，只有它们决定超平面 |
| 间隔（Margin） | 决策边界与最近支持向量之间的距离，SVM 将其最大化 |
| 合页损失（Hinge Loss） | $\max(0, 1 - y f(x))$。分类正确且在间隔外时为零，否则线性惩罚 |
| C 参数（C Parameter） | 权衡间隔宽度与分类错误。大 $C$ = 窄间隔，小 $C$ = 宽间隔 |
| 软间隔（Soft Margin） | 通过松弛变量允许违反间隔约束的 SVM 形式，用于不可分数据 |
| 核技巧（Kernel Trick） | 无须显式映射到高维特征空间，即可计算该空间中的点积 |
| 线性核（Linear Kernel） | $K(x, z) = x \cdot z$。等价于标准点积，用于线性可分数据 |
| RBF 核（RBF Kernel） | $K(x, z) = \exp(-\gamma \Vert x-z \Vert^2)$。映射到无限维，学习任意平滑边界 |
| 多项式核（Polynomial Kernel） | $K(x, z) = (x \cdot z + c)^d$。映射到由多项式组合构成的特征空间 |
| 对偶形式（Dual Formulation） | 将 SVM 问题改写为仅依赖数据点间点积的形式，使核方法成为可能 |
| 支持向量回归（Support Vector Regression，SVR） | 围绕数据拟合 epsilon 管道，内部点的损失为零 |
| 松弛变量（Slack Variables） | $\xi_i$：衡量某点违反间隔约束的程度。分类正确且位于间隔外时为零 |
| 最大间隔（Maximum Margin） | 选择使到每个类别最近点的距离最大的超平面的原则 |

## 延伸阅读( ادامه مطلب)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1):SVM و مطالعات عمومی
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): برای آموزش SVM استفاده قابل استفاده در عمل الگوریتم SMO
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html): شامل جزئیات عملی
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/): اکثر SVM 实现 پشت پشت C ++ 库
