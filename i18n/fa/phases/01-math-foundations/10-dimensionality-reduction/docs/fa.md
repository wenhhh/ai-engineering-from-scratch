# 降维(کم کردن ابعاد)

> ساختار داده های بالا، از دیدگاه مناسب مشاهده می شود.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- از صفر تحقق تجزیه و تحلیل اصلی اجزای اصلی (PCA): متمرکز کردن داده ها٬ محاسبه کردن مچ های متفاوت٬ ویژگی ها و تجزیه و تحلیل
- استفاده توضیح方差比(تفسر شده نسبت تغییر) با肘部法(Elbow Method) انتخاب مقدار اصلی
- مقایسه PCA ̊t-SNE و UMAP با اعداد MNIST برای انجام اثرات دو بعدی قابل مشاهده، و نشان دادن وزن آنها
- 应用带径向基函数核(RBF) از هسته PCA، جدا از استاندارد PCA 无法处理的非线性数据结构

## 问题(مشکل)

در مرکز داده های شما، هر نمونه 784 ویژگی دارد. آنها ممکن است به عنوان یک ارقام ارقامی، سطح بیان ژن یا سیگنال رفتار کاربر باشد. شما نمی توانید 784 ابعاد را به چشم بیندازید، نمی توانید آنها را به تصویر بکشید، حتی نمی توانید در ذهن خود تصور کنید.

اما این 784 ویژگی بسیار زیاد است. اطلاعات واقعی در یک منحنی بسیار کوچک قرار دارد. توصیف یک "7" دست نوشته شده، نیازی به 784 عدد مستقل ندارد. فقط چند مورد نیاز است.

降维就是寻找这个更小的曲面――它把784维数据压缩到2、10或50维,同时保留重要结构――

## مفهوم

### 维度灾难 ((لعنت ابعاد)

高维空间违背直觉―― با افزایش ابعاد، سه جنبه مشکلاتی ایجاد می شود――

**距离失去意义。**در فضای بالا، فاصله بین هر دو نقطه تصادفی به طور یکسان تبدیل می شود. اگر فاصله هر نقطه از نقطه دیگر متفاوت باشد، جستجوی نزدیک به همسایه به طور غیر موثر خواهد بود.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角── در 100 维, تقریبا تمام حجم ها در کونچه های دور از مرکز واقع شده اند.

**数据需求呈指数增长。**برای حفظ تراکم نمونه مشابه، از 2 维 گسترش به 20 维 به معنی نیاز است$10^{18}$倍的数据――数据永远不够―― 减量量能使数据密度回到可用水平――

### PCA:寻找重要方向 (PCA: یافتن مسیرهای مهم)

تجزیه و تحلیل اصلی:PCA) به دنبال بزرگترین تغییر داده است.

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

چرا از ویژگی های تجزیه شده استفاده می شود؟ ترکیب مربع تفاوت ها؟ ماترکس همبستگی) با همبستگی و نیمه صحیح است.

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**اعداد نقطه ی در طول جهت های تقسیم، از x 、y 两轴 عبور
- **PCA 之后：**坐标系旋转,使 PC1对齐最大方差方向 () 伸展方向 (), PC2对齐最小方差方向 () 狭方向 (狭方向)
- **降维：**丢弃 PC2  به اندازه ی پرتاب داده به PC1  تنها از دست دادن مقدار کمی اطلاعات است

### شرح تفاوت تفاوت (شرح شده نسبت تفاوت)

هر عنصر اصلی (مكون اصلی) را در نظر بگیرید، تفاوت های توضیح دهنده به شما می گویند که این بخش بسیار بزرگ است.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

وقتی که تبعیض جمع شده به 0.95 برسد، این عناصر اصلی 95 درصد اطلاعات را ضبط می کنند.

### 选择主成分数量 (تختیب تعداد اجزای)

سه طرح:

1. **阈值。**نگه داشتن مواد اصلی کافی، توضیح 9095% از تفاوت
2. **肘部法。**绘制 تشریح تفاوت های مختلف اجزای اصلی، جستجوی موقعیت های کاهش شدید
3. **下游性能。**با استفاده از PCA انجام پیش پردازش،扫描 $k$و اندازه گیری دقیق بودن مدل.$k$

### t-SNE: حفظ همسایه ها

t 分布随机邻域嵌入 (t-Distributed Stochastic Neighbor Embedding,t-SNE)专为可视化设计――它将高维数据映射到二维(或三维),同时保留点之间的邻关系――

直觉是: در فضای اولیه، بر اساس فاصله محاسبه بر نقطه، احتمال توزیع شده است. احتمال نزدیک بالا، احتمال دور پایین. سپس به دنبال حفظ همان احتمال توزیع دو بعدی است.

ویژگی های کلیدی t-SNE:
- غیر线性――它能展开PCA 无法处理的复杂流形 (多重流形)
- 随机性――运行会产生布局不同――
- 困惑度(حیران کننده)参数控制考虑多少邻居(典型范围:550)
- فاصله بین  و  در خارج از کشور هیچ معنی ندارد، فقط  در خود معنی دارد.
- در مجموع، حجم داده های بزرگ، به طور پیش فرض پیچیده تر است.$O(n^2)$

### UMAP:更快且更好地 حفظ کل局结构 ((UMAP: سریعتر، ساختار جهانی بهتر)

统一流形近似与投影 (Uniform Manifold Approximation and Projection,UMAP) شیوه کار مشابه t-SNE است، اما دو مزیت دارد:
- بیشتر سریع: از نقشه های نزدیک نزدیک استفاده می کند، و از فاصله ها محاسبه نمی کند.
- ساختار کلی بهتر است. موقعیت های نسبی در هر نوع از تولیدات معمولاً نسبت به t-SNE بیشتر معنی دار است.

UMAP در بلند فضا ساخت و ساز را افزایش می دهد، دوباره به دنبال حفظ ممکن است این نقشه

关键参数:
- `n_neighbors`: با استفاده از چند همسایه تعریف ساختار محلی (شبیه به مشکوک بودن)
- `min_dist`: output middle point جمع شده بیشتر تنگ شده است.

### 如何选择方法(کدام زمان استفاده را باید استفاده کنیم)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

 تجربیات: پیش پردازش و فشرده سازی داده با استفاده از PCA، نیاز به ساخت و ساز دو بعدی قابل مشاهده در زمان استفاده از t-SNE یا UMAP

### 核主成分分析 (PCA هسته ای)

标准 PCA 寻找线性子空间,旋转坐标系并丢弃坐标轴―― اما اگر داده ها در شکل غیر线性流 واقع شوند، دو بعدی در دایره نمی تواند از جداسازی مستقیم استفاده شود، استاندارد PCA 无法提供帮助――

核PCA در فضای بالا با توجه به عملکرد هسته ای، استفاده می شود.

算法如下:
1. 计算核矩阵 $K$، از جمله$K_{ij} = k(x_i, x_j)$
2. در خصوصیت فضا در مرکز هسته ای
3. برای تجزیه ی یک محور هسته ای پس از متمرکز شدن
4.                                                                                                                                                                                                                                                               $1/\sqrt{\text{eigenvalue}}$缩放)就是投影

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

نمونه کلاسیک این است که دو بعدی یک دایره در دو دایره است. یک دایره در داخل دایره دیگر واقع می شود.

### 重建误差(خطای بازسازی)

چطوري ميشه 784 را به 50 درجه فشرده کرد؟

衡量重建差:
1.  将数据投影到$k$维:$X_{\text{reduced}} = X W_k$
2. 重建:$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (Medium Squared Error,MSE):$\text{mean}((X - \hat{X})^2)$

برای PCA، بین اشتباهات بازسازی و تفاوت تفسیر وجود دارد:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

توضیح هر عنصر اصلی:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

با توجه به مقدار اصلی اجزای موجود در یک محور، مقدار اصلی اجزای موجود در یک محور قرار دارد:
- 曲线趋平处(收益递减)
- 累积方差越过值处(معمولاً 0.90 یا 0.95)
- 下游 عملکرد ماموریت وارد سیستم عامل

重建差不仅可用于选择$k$همچنین می تواند برای آزمایش غیر معمول استفاده شود: نمونه های ساخت مجدد با تفاوت های بالا با ارزش جداسازی فضای زیرکامل مطابقت ندارد. این پایه آزمایش غیر معمول مبتنی بر PCA در سیستم تولید است.

```figure
pca-axes
```

## 动手实现(بنیادش کنید)

TypeScript 移植版 در اینجا قرار دارد`code/dim_reduction.ts`✿MNIST 演示 نیاز به یادگیری کمی دارد، بنابراین فقط در پایتون اجرا می شود✿

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: از صفر تحقق PCA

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

### 第2 步:在合成数据上测试 ( مرحله 2: آزمایش روی داده های مصنوعی)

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

### 第 3 步:二维 MNIST 数字( مرحله 3: ارقام MNIST در 2D)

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

### 第4 步:与 sklearn 比较( مرحله 4: با sklearn مقایسه کنید)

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

### 第5 步:UMAP比较( مرحله 5: مقایسه UMAP)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(استفاده کنید)

با استفاده از PCA 作为分类器前的预处理:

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

远未达到 784维时,性能就进入平台期――该平台期就是适合使用配置点――

## 交付成果(باده اش)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- برای تعیین وظایف انتخاب مهارت های مناسب و فنی

## تمرینات

1. 修改 PCA 类,使其支持 `inverse_transform`△分别 با استفاده از 10、50 و 200 عنصر اصلی بازسازی MNIST اعداد، چاپ خود را در بازسازی اشتباهات (((با متوسط با ارزش تفاوت داده های اولیه) 

2. در همان مجموعه MNIST، به طور جداگانه با کنجکاوی 5、30 و 100 运行 t-SNE。 توصیف چگونگی تغییر در تولید。 چرا کنجکاوی تاثیر می گذارد شدت؟

3.  یک مجموعه داده ای که شامل 50 ویژگی است، از جمله فقط 5 مجموعه داده های اطلاعاتی است`sklearn.datasets.make_classification`生成) ・ کاربرد PCA، چک توضیح انحراف انحراف آیا صحیح شناسایی داده در ماهیت 5 维的

### 提示(مسلحات)

**练习 1。**阅读 `PCA`类中 `inverse_transform`,并 برای هر مقدار اصلی از اجزای مختلف مناسب به یک مدل.`reconstruction_error`در حالی که تعداد مواد اصلی افزایش می یابد، اشتباهات باید کاهش یابد.

**练习 2。**در همان قسمت فقط تغییر می کند`perplexity`برای`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state` کم تر از مشکلات فقط به تعداد کمی از همسایه ها توجه می کند، بنابراین انتظار شکل گیری کوچک و نزدیکتر است.

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`و به چاپ داده شده است. ویژگی های اضافی ترکیبی از ویژگی های اطلاعات هستند. بنابراین منحنی در 5 عنصر اصلی تقریبا به 1.0 رسیده است.`n_redundant=0`: بقيه 45 ویژگی به عنوان صدای مستقل تغییر می کند، منحنیات دیگر به سمت آرام حرکت نمی کند.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(شلنز) از پایه شروع شد واضح推导 PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(واتنبرگ و غیره) - در مورد ت-SNE 陷 با انتخاب پارامتر
- [UMAP 文档](https://umap-learn.readthedocs.io/)- راهنمای تئوری و عملی که توسط نویسندگان UMAP ارائه شده است
