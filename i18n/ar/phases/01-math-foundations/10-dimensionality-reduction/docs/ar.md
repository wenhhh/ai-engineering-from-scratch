# 降维(خفض الأبعاد)

> البيانات العالية تتضمن بنية، من منظور مناسب للمشاهدة، يمكن أن تجدها.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- من التنفيذ من التحليل المكون الرئيسي (PCA): مركزية البيانات √ حسابات المكونات المختلفة √ خصائص التفريق والإلقاء
- استخدام تفسير方差比(تفسير نسبة التباين) مع إقدام العقد (طريقة الإقدام) اختيار عدد المكونات الرئيسية
- مقارنة PCA t-SNE و UMAP على عدد MNIST إجراء تأثيرات التبصر الثاني ، وتوضيح وزنهم
- التطبيقات 带径向基函数核(RBF) من النووي PCA، منفصلة عن المعيار PCA 无法处理的非线性数据结构

## مشكلة (المشكلة)

في مركز بياناتك، كل نموذج له 784 خصائص. يمكن أن تكون قيمة الصورة الرقمية المكتوبة يدوياً، أو مستوى التعبير الجيني، أو إشارة سلوك المستخدم. لا يمكنك رؤية 784 طولاً، لا يمكنك رسمها، ولا يمكنك حتى التخيل في الدماغ.

ولكن هذه الـ 784 تميزات كبيرة جداً مفرغة. المعلومات الحقيقية تقع على مساحة من المزج أكثر قليلاً.

降维就是寻找这个更小的曲面──它把784维数据压缩到2、10或50维,同时保留重要结构──

## مفهوم (المفهوم)

### 维度灾难 ((لعنة الابعاد)

高维空间违背直觉── مع زيادة الدرجة، تظهر ثلاثة جوانب مشكلة──

**距离失去意义。**في الفضاء العالي، فإن المسافة بين أي نقطتين متماثلة تتجه إلى نفسها. إذا كانت المسافة بين كل نقطة إلى نقطة أخرى مختلفة، فإن البحث القريب لن يعمل.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角── في 100 维, تقريبا كل الكمية تقع في زاوية بعيدة عن المركز── البيانات نقطة تنتشر إلى الحافة, النموذج في المنطقة الداخلية لا يحصل على ما يكفي من البيانات──

**数据需求呈指数增长。**للحفاظ على نفس كثافة النموذج، من 2 维 توسيع إلى 20 维 يعني الحاجة $10^{18}$倍的数据──数据永远不够── 降低维度可以使数据密度回到可用水平──

### (PCA:寻找重要方向(PCA: العثور على الاتجاهات التي تهم)

التحليل المكون (PCA) البحث عن أكبر محور للتغيرات في البيانات.

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

لماذا استخدام الميزات المفصلة؟ الميزات المضادة المضادة المضادة المضادة المضادة المضادة للميزات المضادة والتي تمثل نصف الصواب.

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**اعداد نقطة云 على طول على الزاوية اتجاه التوزيع، عبر x 、y 两轴
- **PCA 之后：**坐标系旋转, جعل PC1 على طول أكبر مربع فرق الاتجاهات) ، PC2 على طول أدنى مربع فرق الاتجاهات)
- **降维：** ضياع PC2  يعادل إلقاء البيانات على PC1 ، فقط فقدان كمية صغيرة من المعلومات

### 解释方差比 ((تفسير نسبة التباين)

كل مكون رئيسي (الكون الرئيسي) يمثل جزءاً من الاختلافات الجماعية، ويمكنك أن تعرف أن هناك الكثير من الاختلافات في هذا الجزء.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

عندما يصل التركيب التفسيري إلى 0.95, يظهر أن هذه المكونات الرئيسية تلتقط 95% من المعلومات.

### 选择主成分数量 (اختيار عدد المكونات)

ثلاث استراتيجيات:

1. **阈值。**حافظ على كمية كافية من المكونات الرئيسية، تفسير 9095% من الاختلافات
2. **肘部法。**رسم اختلافات التفسيرات في كل مكونات رئيسية، بحث عن مواقع هبوط حاد.
3. **下游性能。**باستخدام PCA القيام بعمل التحضير والتنقيب$k$ومقياس معدل الدقة في النموذج.$k$.

### الحفاظ على الأحياء)

تُوزع مع الحدود الجوارية المُخَّطة (ت-تُوزع الحدود الجوارية المُخَّطة، ت-SNE) تُخصص لتصميم المُبصرة.

直觉是: في الفضاء الأصلي، حسب التوزيع على احتمالية المسافة الحسابية على النقاط.

النوعية الرئيسية:
- غيرlinear. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
- 随机性──不同运行会产生不同布局──
- 困惑度(الغموض)参数控制考虑多少邻居(典型范围:550)
-  المفاصل بين  و لا يعني شيئاً، فقط  ذاتها لها معنى
- على مجموعة بيانات كبيرة بطيئة، تعقيداً متخلفاً$O(n^2)$.

### المخطط: أسرع وأفضل الحفاظ على البنية الكلية

统一流形近似与投影 (المناسبة الموحدة للتقريب والتحديد، UMAP) طريقة العمل مشابهة لـ t-SNE، ولكن لها مزيفتين:
- أكثر سريعاً. يستخدم الرسم القريب القريب، دون الحساب على المسافة.
- البنية الإجمالية أفضل. أماكن الناتج المتقاربة في كل من المنتجات عادة ما تكون أكثر أهمية من T-SNE.

تمثيل توبولوجي غازي) ، وإعادة البحث بقدر الإمكان للحفاظ على هذه الرسمة منخفضة الوضع.

关键参数:
- `n_neighbors`: مع كمية الجيران تحدد البنية المحلية
- `min_dist`: النقطة الوسطى المنتجة تتجمع بشكل ضيق.

### 如何选择方法 ((متى تستخدم أي)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

 تجربة القانون: التدريب المسبق مع ضغط البيانات باستخدام PCA، تحتاج إلى ثنائية الأبعاد الهيكل قابل للتصور عند استخدام t-SNE أو UMAP.

### النووي المكون التحليل

标准PCA 寻找线性子空间,旋转坐标系并丢弃坐标轴―― ولكن إذا كان البيانات تقع على شكل غير حيوي في هذا التوجه؟

核 PCA في عالية الخصائص المستخدمة في الفضاء المحفزة من وظيفة النووية، لا يظهر حسابها في هذا الفضاء.

算法如下:
1. 计算核矩阵 $K$، من بينهم$K_{ij} = k(x_i, x_j)$
2. في المسمار الفضائي المركزي
3. التفريق النووي بعد المركزية
4. قبل عدة خصائص$1/\sqrt{\text{eigenvalue}}$缩放)就是投影

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA 与标准 PCA 的选择:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

المثال الكلاسيكي هو: نقطة حلقة واحدة داخل حلقة أخرى.

### 重建误差 (خطأ إعادة الإعمار)

كيف تبدأ الحالة؟ قم بتقليص 784 إلى 50 ويم، ماذا فقدت؟

衡量重建差:
1. ستقوم بإلقاء البيانات$k$维:$X_{\text{reduced}} = X W_k$
2. (شويش)$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (خطأ مربع متوسط)$\text{mean}((X - \hat{X})^2)$

بالنسبة لـ PCA، هناك علاقة بسيطة بين خطأ إعادة البناء والفسرة:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

تفسير كل مكون رئيسي:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

في عدد المكونات الرئيسية للفصيلة 累积解释方差为纵轴图,得到肘部曲线.
- 曲线趋平处(收益递减)
- 累积方差越过值处(عادة تكون 0.90 أو 0.95)
- 下游 أداء المهام دخول المنصة

ثقافة خطأ لا يمكن استخدامها فقط للاختيار$k$يمكن استخدامها أيضاً في الاختبار الغير طبيعي: نموذج ارتفاع خطأ إعادة البناء غير متوافق مع القيمة المنفصلة للمساحة الدراسية.

```figure
pca-axes
```

## 动手实现(بنيها)

نوع النص المخططات`code/dim_reduction.ts`◊MNIST 演示ات تحتاج إلى تعلم بسيط، لذلك فقط في Python

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: من صفر تحقيق PCA(خطوة 1: PCA من الصفر)

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### 第2 步: في合成数据上测试(الخطوة 2: اختبار على البيانات الاصطناعية)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第 3 步:二维 MNIST 数字(خطوة 3: أرقام MNIST في 2D)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### 第4 步:与 sklearn 比较(خطوة 4: مقارنة مع sklearn)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第5 步:UMAP比较(خطوة 5: مقارنة UMAP)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(استعمل ذلك)

باستخدام PCA 作为分类器前的预处理:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

لم يصل إلى 784 维时، وقد دخلت الأداء إلى المنصة.

## 交付成果(شحن ذلك)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- لتحديد مهارات المهام الملائمة

## 练习(تمارين)

1. 修改 PCA 类,使其支持 `inverse_transform` تفرق مع 10、50 و 200 مكون رئيسي لإعادة بناء MNIST، طبع خطأ إعادة بناء الخاص بك

2. في نفس مجموعة من المجموعات، تميز مع مشوشة 5、30 و 100 运行 t-SNE。 وصف كيفية تغير المخرج。 لماذا يؤثر مشوشة على كثافة؟

3. خذ واحدة تحتوي على 50 خصائص، من بينها 5 فقط تعطي معلومات مجموعة بيانات`sklearn.datasets.make_classification`生成) ・ تطبيق PCA، تحقق تفسير المشكلة حول ما إذا كان صحيحاً التعرف على البيانات في الواقع هو 5 维的.

### 提示(معلومات)

**练习 1。**阅读 `PCA`类中 `inverse_transform`، ومعدل لكل مكون رئيسي يناسب بشكل منفصل نموذج ‬`reconstruction_error`؛ مع زيادة عدد المكونات الرئيسية، يجب أن ينخفض الفجوة

**练习 2。**في نفس المجموعة فقط تغير`perplexity`على`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state`■ الارتباكات الأقل تتركز على عدد قليل من الجيران، وبالتالي تتوقع تشكيل مجموعة صغيرة وثيقة؛ والارتباكات العالية تتركز على المزيد من الجيران، وبالتالي تتوقع تشكيل مجموعة أكبر و أكثر سلاسة.

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`وطباعة التفسيرات المتراكمة. الخصائص المتبقية هي مجموعة من الخصائص المعلوماتية، لذلك الخصائص المتراكمة في 5 مكونات رئيسية تصل تقريبا إلى 1.0.`n_redundant=0`: بقية 45 خصائص تتغير لصوت مستقل، لا تتجه منحنى مرة أخرى إلى الهدوء.

## 关键术语(شروط مفتاح)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(تعالي القراءة)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(شلينز) - من البداية بدأت واضحة
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(واتينبرغ وغيرها) - حول ت-SNE 陷 مع اختيار العنصر
- [UMAP 文档](https://umap-learn.readthedocs.io/)- توجيهات نظرية وممارسة من مؤلفي UMAP
