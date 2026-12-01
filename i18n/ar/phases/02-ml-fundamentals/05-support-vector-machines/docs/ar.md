# 支持向量机(آلات الدعم المتجهة)

> بين فئتين أجدوا الطريق الأوسع.. هذا كل الفكر..

**Type:** Build
**Language:**بايثون
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- استخدام ضياع الصفحة، على النموذج الأصلي تنخفض التدرج، من الصفر تحقيق الدعم الحريري للقطار
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- مقارنة النووي الالكتروني والنووي المتعدد النواحي مع النووي الروسي، شرح كيفية تجنب التكنولوجيا النووية للتخطيط الكبير
- قيام تقييم بين فاصل الوساطة والخطأ في الفئة

## مشكلة (المشكلة)

لديك نوعان من النقاط البيانية، تحتاج إلى رسم خط مستقيم (أو فوق مستوى، طائرة) سوف تفرق بينهما.

选择间隔(Margin) أكبر من ذلك条──间隔 هو المسافة بين الحدود القصوى للقرار والنقاط البيانية القريبة على الجانبين──间隔越宽,分类器越有把握,对未见的数据的泛化也越好──

هذا الإحساس أدى إلى دعم محركات النمط (Support Vector Machine،SVM) ، واحدة من أروع خوارزميات التعلم في مجال الرياضيات. قبل ظهور التعلم العميق، كانت SVM طريقة فئة رئيسية. بالنسبة لمجموعة صغيرة من البيانات، والبيانات العالية، وكذلك مشكلة النموذج التي تحتاج إلى مبدأ واضح، لا يزال أفضل خيار.

SVM مع المرحلة 1 直接相连:其优化是凸的 (第 18 课),间隔通过范数 (范数) (Norm) 量 (范数) (第 14 课),核技巧 (Kernel Trick)

## مفهوم (المفهوم)

### 最大间隔分类器 (صنف الحد الأقصى للمجاري)

给定线性可分数据,标签 $y_i \in \lbrace -1, +1 \rbrace$, خصائص$x_i$نريد أن نجد فئة منفصلة من المواصفات الفائقة$w^T x + b = 0$.

$x_i$المسافة إلى الفضاء:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

على النقاط الصحيحة،$y_i (w^T x_i + b) > 0$ المسافة المتساوية إلى المواجهة فوق المدى إلى أي جانب من المسافة القريبة نقطة بضع مرات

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

等价地، تحدّد $\lVert w \rVert^2$أسهل تحسين:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

هذا هو المخططات المتكافئة المربعية) ، مع حل كامل واحد.$y_i (w^T x_i + b) = 1$نقاط، هي دعم النقاط، والنقاط التي لا تؤيدها، لا تتغير إلا إذا قررت الحدود.

### 支持向量:关键的少数(متنقلات الدعم: القليل الحرج)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

لا توجد معظم نقاط التدريب ذات صلة بالضرورة، ولكن فقط حجم الدعم مهم.

支持向量数也给出了泛化差异的界限──相对于数据集大小,支持向量越少,泛化越好──

### 软间隔:用 C 参数处理噪声(حافة لينة: التعامل مع الضوضاء مع معايير C)

∆ατττα πολύ λίγα πλήρως可分──有些点可能位于边界错误的一侧,或落在间隔内部──软间隔(Soft Margin)

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量 $\xi_i$衡量点 $i$违反间隔约束的程度──$C$ التحكم في هذا الوزن:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$مع القوة القانونية إلى المعاكسة$C$= 弱正则化──小 $C$= 强正则化。

### 合页损失:SVM 的损失函数(خسارة الحنجر: وظيفة خسارة SVM)

软间隔 SVM يمكن تغييرها لتحسين بلا قيود:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

من بينهم$\max(0, 1 - y_i f(x_i))$= = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =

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

مع منطقية خسارة

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解(Sparse Solution) ، فقط دعم حجم المساهمة غير صفر.

### 用梯度下降训练线性 SVM(تدريب SVM خطي مع انخفاض تراجع)

يمكن أن يتم إجراء التدابير التدريبية للخسارة المشتركة مع L2 ، (معدل التراجع) ، تدريب الخطوط السريعة (SVM) ، لا حاجة إلى حل الحزمة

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

هذا يسمى النسخة الأساسية (الأساسية)$O(n \cdot d)$، من بينهم$n$هو نموذج$d$يخصّص العدد. بالنسبة للبيانات الكبيرة، والتي هي نادرة، والتي هي كبيرة، فإن هذه الطريقة سريعة جدا.

### على بعض الأحيان النموذج مع النووية تيك巧 ((الصيغة المزدوجة و خدعة النواة)

سيفم 拉格朗日对偶 ((Lagrangian Dual,见阶段 1 第 18 课 KKT 条件) لل:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

لا يُمكن أن يُعَدّ على المشكلة إلا أنّها تتعلق بـ"نقاط بين النقاط".$x_i \cdot x_j$这是关键:把每个点积替换为核函数(Kernel Function)$K(x_i, x_j)$،SVM يمكنها تعلم الحدود غير الخطية، دون الحاجة إلى تغييرات حسابية واضحة.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) يُخطي البيانات إلى بيضاء مجهول.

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

لا توجد حاجة للتكنولوجيا النووية لدخول الفضاء العالي، فيمكنك حساب النقاط في الفضاء.$D$维输入上 $d$ثمة العديد من النواحي،$O(D^d)$维,而计算 $K(x, z)$فقط تحتاج$O(D)$الوقت

### تستخدم لـ SVM العودة

支持向量回归(دعم الجهاز الرجوع،SVR) حول البيانات المتناسبة مع عرض عرض$\epsilon$النقاط داخل الأنابيب تعاني من خسارة صفر، النقاط الخارجية من العقاب الهادي.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,拟合越平滑;管道越窄,支持向量越多,拟合越紧密──

### لماذا يتم تعليميّة العميقة أكثر من اللازم، فضلاً عن لماذا لا تزال تستغلّ فائدة

من نهاية 1990s إلى أوائل 2010s، تمتد SVM 主导机器学习──深度学习因以下原因超越它:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

ويشكل الوضع في الوضع التالي:
- مجموعة صغيرة من البيانات، مئات إلى آلاف العينات
- 高维稀疏数据، مثل استخدام TF-IDF خصائص النص
- 需要数学保证,如间隔界(حدود الهامش)
- يجب أن أقصر وقت التدريب بسرعة
- 间隔结构清楚的二分类
- 异常检测(اكتشاف التشوهات) ، استخدام单类SVM

```figure
svm-margin
```

## 动手实现(بنيها)

### 第 1 步:合页损失与梯度 (انخفاض الدرج والانحدار)

أول تحقيق: حساب مجموعة من الخسائر المشتركة ودرجةها.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第 2 步: من خلال التدفق إلى التراجع لتحقيق السلطة السريعة (SVM)

أقل تعديل للشكل الصحيح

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

### 第 3 步: تابعات النووية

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

### 第4 步:间隔与支持向量识别 (تحديد الحافة ومركز الدعم)

بعد التدريب تحديد أي نقاط هي دعم الطاقة،并 حساب الفاصل واسع.

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

يحتوي على جميع العروض`code/svm.py`.

## 实际应用(استعمل ذلك)

استخدام المعلم:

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

مهم: تدريب SVM 前始终先缩放特征──SVM حساسة لمتطلبات الصفات، لأن الفاصل يعتمد على$\lVert w \rVert$، لا يتم توضيح الخصائص سوف تلتوي الهيكل الهرمي

对于大数据集,使用 `LinearSVC`(أصلى، في كل دور)$O(n \cdot d)$عن$n$(من أجل) ، بدلاً من`SVC`(بالإضافة إلى:$O(n^2)$إلى$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(تمارين)

1. تكوين مجموعة بيانات قابلة للتقاسم في التشكيلات الثنائية. تدريبك على خطية القيادة المتحركة.

2. في المجموعة البيانية$C$من 0.001 调 إلى 1000 ∙$C$值绘制决策边界,观察宽间隔(欠拟合) إلى狭间隔(过拟合) 的转变──

3. 创建类别边界为圆形而非线性数据集,展示线性SVM的失败;;计算RBF 核矩阵,展示类别在核诱导特征空间变得可分;;

4. في نفس المجموعة من البيانات مقارنة مع الخسارة المرتبطة بالخسارة المنطقية.

5. 实现 SVR,采用 ايبسيلون 不敏感损失( ايبسيلون-غير حساس الخسارة)$y = \sin(x) + \text{noise}$، حول تخطيط المخططات الوقائية للأنابيب ،并突出标志支持向量,即管道外的点──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1):SVM و إحصائيات الدراسة
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): جعل تدريبات SVM قابلة للاستخدام في عملية SMO
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html): يتضمن تحديدات عملية
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/): معظم SVM 实现背后的C++ 库
