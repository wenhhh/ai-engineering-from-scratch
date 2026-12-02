# K نزدیک با فاصله ((K نزدیک ترین همسایه ها و فاصله ها)

> 存储全部数据,通过查看邻居来预测――这是最简单而确实有效的算法――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- از صفر به صفر تنظیم قابل K ٬ حمایت از فاصله افزایش حق رای
- مقایسه L1、L2、余弦 با فاصله 可夫斯基، اندازه مناسب برای نوع داده های خاص انتخاب کنید
- توضیح و توضیح فاجعه و نشان دادن اینکه چرا KNN در فضای بالا تخریب می شود
-  برای جستجوی نزدیک و موثر KD  درخت، تجزیه و تحلیل آن چه زمانی بهتر از جستجوی خشونت آمیز

## 问题(مشکل)

شما یک مجموعه داده دارید. وقتی نقطه داده جدید می آید، نیاز به دسته بندی یا پیش بینی آن دارید. شما نیازی به مانند بازگشت خطی یا SVM ندارید که از داده ها پارامتر یاد بگیرید. فقط زمانی که K را از فاصله نقطه جدید نزدیک ترین نقطه تمرین پیدا کنید، اجازه دهید آنها را رای بدهند.

این همان K نزدیک ترین همسایه ها است. هیچ مرحله ای برای آموزش وجود ندارد. هیچ نیاز به یادگیری ندارد.

به نظر می رسد ساده به نظر نمی رسد موثر باشد، اما در بسیاری از مسائل، به ویژه در مجموعه داده های کوچک، رقابت KNN از حد مستقیم فراتر می رود. به طور عمیق درک می کند که همچنین می تواند مفاهیم اساسی را آشکار کند: فاصله انتخاب مقدار (۱) مرحله بعدی (۱) ̊ درجه فاجعه، و همچنین تفاوت یادگیری بی ثباتی و یادگیری سریع.

KNN همچنین با نام های مختلف در هر گوشه ای از هوش مصنوعی مدرن ظاهر شده است.

## مفهوم

### KNN 如何工作(چگونه KNN کار می کند)

 داده های مشخص شده و یک نقطه جدید:

1.  محاسبه فاصله هر نقطه از نقطه جستجو به مرکز داده
2. 按距离排序
3. 取最近的 K 个点
4. 分类时: برای K 个邻居 اکثریت رای دادن
5. بازگشت زمان: به K 个邻居的价值取平均或加权平均

```mermaid
graph TD
    Q["查询点 ?"] --> D["计算到所有<br>训练点的距离"]
    D --> S["按距离排序"]
    S --> K["选择最近的 K 个"]
    K --> C{"分类<br>还是回归？"}
    C -->|分类| V["多数投票"]
    C -->|回归| A["取平均值"]
    V --> P["预测"]
    A --> P
```

این کل الگوریتم است. نیازی به تراژدی یا تمرین نیست.

### 选择 K( انتخاب K)

K تنها ابرعکس است، کنترل وزن تفاوت با تفاوت:

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

برای$N$个点的数据集, معمولا از $K = \sqrt{N}$شروع کنید. استفاده از عدد عجیب K, اجتناب از توازن.

```mermaid
graph LR
    subgraph "K=1 (overfitting)" ["K=1（过拟合）"]
        A["锯齿状边界<br>跟随每个点"]
    end
    subgraph "K=15 (good)" ["K=15（良好）"]
        B["平滑边界<br>捕捉真实模式"]
    end
    subgraph "K=N (underfitting)" ["K=N（欠拟合）"]
        C["平坦边界<br>预测多数类"]
    end
    A -->|"增大 K"| B -->|"增大 K"| C
```

### 距离度量(متریکهای فاصله)

距离函数定义什么是近──不同度量得到不同邻居,进而得到不同预测──

默认使用 **L2 欧氏距离（Euclidean Distance）**, یعنی فاصله مستقیم

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

این نسبت به اندازه ویژگی حساس است.

**L1 曼哈顿距离（Manhattan Distance）**برای مطلق تفاوت در عرض و عرض.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**角, 忽略模长, برای متن و ورودی داده بسیار مهم است.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**استفاده از参数$p$به عنوان L1 و L2 推广

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度量取决于数据:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(وزن KNN)

استاندارد KNN به تمام همسایه های K به همان وزن می دهد، اما فاصله 0.1 از همسایه ها باید نسبت به فاصله 5.0 از همسایه ها مهم تر باشد.

**距离加权 KNN（Distance-weighted KNN）**به لحاظ فاصله تعداد تعویضات برای هر همسایه:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$برای جلوگیری از تعویض کامل نقطه های جستجو و تمرین

اضافه حق KNN نسبت به انتخاب K حساس تر نیست، زیرا به هر حال، سهم همسایه های دور از هم بسیار کوچک است.

### 维度灾难 ((لعنت ابعاد)

این نگرانی مبهم نیست، بلکه واقعیت ریاضی است.

**问题 1：距离趋同。**در زمان افزایش ابعاد، بیشترین فاصله نسبت به کمترین فاصله نزدیک به 1 می شود.

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**برای پیدا کردن K در محدوده ی نسبت داده های ثابت، باید نصف جستجوی را گسترش دهیم تا نسبت بیشتری از فضای خاص را پوشش دهیم.

**问题 3：角落占主导。**در d 维单位超立方体، بیشتر حجم آن در نزدیکی کونچه متمرکز می شود، نه در مرکز.

️ نتیجه واقعی این است: تعداد ویژگی ها در حدود 2050 个内时,KNN 效果良好―― فراتر از این محدوده,应先降维) ، مانند PCA、UMAP、t-SNE,再使用 KNN; یا استفاده می شود که می تواند از داده ها در ساختار پایین استفاده کند.

### KD 树:快速近邻搜索(KD- درخت: سریع ترین همسایه جستجو)

暴力 KNN  محاسبه فاصله هر نقطه ی تحقیق تا هر نقطه ی تمرین، برای هر سوال$O(n \cdot d)$، برای مجموعه داده های بزرگ خیلی آهسته

KD 树 (KD-tree) در طول ویژگی های轴 به تقسیم فضای، هر طبقه در طول یک ابعاد در میان مکان در تقسیم بندی.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

 جستجوی نزدیک ترین همسایه، در امتداد درخت تا شامل نقاط جستجو، سپس بازگشت، فقط در مناطق نزدیک ممکن است شامل نزدیک ترین نقاط است تا آنها را بررسی کنید

低维时平均查询时间为 $O(\log n)$اما در اون بالا$d > 20$) ,KD 树退化为 $O(n)$، چون بازپسین می توان از بین بردن شاخه های کمتر و کمتر می آید.

### 球树:更适合中等维度 (درخت های توپ: برای ابعاد متوسط بهتر است)

球树 (Ball Tree) داده ها را به قالب های فوق توپ تقسیم می کند، نه جعبه های محور. هر نقطه یک توپ را تعریف می کند که شامل تمام نقاط درخت خود است.

نسبت به KD 树:
- در متوسط درجه ((زیاد 50 درجه) در متوسط عملکرد بهتر
- 能处理 غیر محور对齐结构
- اطرافش تنگ تر شده، وقتي جستجو مي کنه مي تونه شاخه هاي بيشتري رو قطع کنه

KD 树和球树都是精确算法──真正的大规模搜索(数百万点、数百维)则使用近似近邻 (近邻) 方法,如HNSW、IVF、乘积量化 (乘积量化) 方法.

### 惰性学习与急切学习 (درگیری آهسته و درگیری شاق)

KNN یک یادگیری ساز غیرفعال است: آموزش زمانی نمی کارد، تمام کار ها در زمان پیش بینی انجام می شود. اکثر الگوریتم های دیگر:

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

惰性学习适应 شرایط زیر:
- اعداد و ارقام اغلب تغییر می کنند، نیازی به آموزش مجدد نیست
- فقط نیاز به پیش بینی
- امید آموزش زمان برای صفر
- اعداد و ارقام کافی کوچک، خشونت جستجو نیز سریع

### استفاده شده برای بازگشت (KNN برای بازگشت)

KNN بازگشت به اکثریت رای نمی دهد بلکه به K 个邻居的目标值取平均――

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

KNN بازگشت به تولید تقسیم بندی منظم پیش بینی، اضافه کردن پس از قدرت می تواند به دست آید تقسیم بندی منظم پیش بینی.

```figure
knn-smoothness
```

## 动手实现(بنیادش کنید)

### 第 1 步: فاصله تابع

实现 L1、L2、余弦和可夫斯基 فاصله، با مرحله 1 第14 课直接接──

```python
import math

def l2_distance(a, b):
    return math.sqrt(sum((ai - bi) ** 2 for ai, bi in zip(a, b)))

def l1_distance(a, b):
    return sum(abs(ai - bi) for ai, bi in zip(a, b))

def cosine_distance(a, b):
    dot_val = sum(ai * bi for ai, bi in zip(a, b))
    norm_a = math.sqrt(sum(ai ** 2 for ai in a))
    norm_b = math.sqrt(sum(bi ** 2 for bi in b))
    if norm_a == 0 or norm_b == 0:
        return 1.0
    return 1.0 - dot_val / (norm_a * norm_b)

def minkowski_distance(a, b, p=2):
    if p == float('inf'):
        return max(abs(ai - bi) for ai, bi in zip(a, b))
    return sum(abs(ai - bi) ** p for ai, bi in zip(a, b)) ** (1 / p)
```

### 第2 步:KNN 分类器与归归器(KNN طبقه بندی کننده و بازپسین کننده)

 ساخت کامل KNN، پشتیبانی از تنظیم K  اندازه فاصله و همچنین افزایش فاصله انتخاب شده

```python
class KNN:
    def __init__(self, k=5, distance_fn=l2_distance, weighted=False,
                 task="classification"):
        self.k = k
        self.distance_fn = distance_fn
        self.weighted = weighted
        self.task = task
        self.X_train = None
        self.y_train = None

    def fit(self, X, y):
        self.X_train = X
        self.y_train = y

    def predict(self, X):
        return [self._predict_one(x) for x in X]
```

### 第3 步: برای استفاده از KD 树 树 树 برای جستجوی کارآمد)

از صفر ساخت KD درخت، در هر ابعاد در میان تعداد در حال تقسیم است.

```python
class KDTree:
    def __init__(self, X, indices=None, depth=0):
        # Recursively partition the data
        self.axis = depth % len(X[0])
        # Split on median of the current axis
        ...

    def query(self, point, k=1):
        # Traverse to leaf, then backtrack
        ...
```

شامل تمام روش های کمک و انجام کامل نمایش`code/knn.py``code/knn.ts`移植版 از نوع اسکریپت که دارای همان تابع و نمایش است، قابل استفاده است`npx tsx code/knn.ts`运行――

### 第4 步: ویژگی های کوچک شدن

KNN نیاز به ویژگی های کوچک شده است، زیرا فاصله نسبت به ویژگی های درجه سنجی حساس است.

```python
def standardize(X):
    n = len(X)
    d = len(X[0])
    means = [sum(X[i][j] for i in range(n)) / n for j in range(d)]
    stds = [
        max(1e-10, (sum((X[i][j] - means[j]) ** 2 for i in range(n)) / n) ** 0.5)
        for j in range(d)
    ]
    return [[((X[i][j] - means[j]) / stds[j]) for j in range(d)] for i in range(n)], means, stds
```

## 实际应用(استفاده کنید)

استفاده از سکیت-علم:

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("knn", KNeighborsClassifier(n_neighbors=5, metric="euclidean")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
```

اعداد و شمار به اندازه کافی بزرگ و اندازه کافی پایین است، وقتی که، سکیت-تعلم خودکار با استفاده از KD 树 یا بال درخت.`algorithm`参数 کنترل این رفتار

برای جستجوی نزدیک به اندازه ی بزرگ (数百万向量) ، از FAISS、Annoy یا در پایگاه داده های向量 استفاده کنید:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## تمرینات

1. در سه درجه دو بعدی در مجموعه داده ها به کارگیری KNN در کلاس های$K=1$$K=5$$K=15$و$K=N$در این زمینه، در حال بررسی تغییرات از مناسب به نامناسب است.

2. تقسیم در 2、5、10、50、100、500 维空间生成 1000 个随机点―― برای هر ابعاد محاسبه حداکثر دو فاصله با حداقل دو فاصله، نقشه برداری از منحنیات تغییر در ابعاد، نشان دادن فاجعه ابعاد――

3. در مقایسه با فاصله L1 、L2 و الیون سند KNN با استفاده از TF-IDF در مورد حجم متن در مورد سوالات، کدام یک از این دو نرخ دقیق ترین است؟ چرا فاصله الیون سندی در متن معمولا بهتر است؟

4. 实现 KD 树, شامل 1k 、 10k 、 100k 个点的数据集, در فضای 2D 、 10D 、 50D ٬ اندازه گیری و مقایسه آن با زمان جستجو در جستجوی خشونت آمیز. از چه اندازه از بالا، KD 树不再 در جستجوی خشونت آمیز است؟

5. برای$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在 $K=3, 10, 30$时与未加权 KNN مقایسه، نشان دادن چگونگی تولید پیش بینی های ساده تر، به ویژه در K 较大时

## 关键术语(شهرهای کلیدی)

| 术语 | 实际含义 |
|------|----------------------|
| K 近邻（K-nearest Neighbors） | 找到距离查询最近的 K 个训练点来预测的非参数算法 |
| 惰性学习（Lazy Learning） | 训练时不计算，所有工作在预测时完成。KNN 是典型例子 |
| 急切学习（Eager Learning） | 训练时大量计算，构建紧凑模型。大多数机器学习算法属于此类 |
| 维度灾难（Curse of Dimensionality） | 高维中距离趋同，邻域扩大到覆盖大部分空间，使 KNN 失效 |
| KD 树（KD-tree） | 沿特征轴递归划分空间的二叉树，低维查询为 $O(\log n)$ |
| 球树（Ball Tree） | 嵌套超球体构成的树，在中等维度（最高约 50 维）中优于 KD 树 |
| 加权 KNN（Weighted KNN） | 按距离倒数赋予邻居权重，越近的邻居对预测影响越大 |
| 特征缩放（Feature Scaling） | 将特征归一到可比较的范围，KNN 等基于距离的方法需要这一步 |
| 多数投票（Majority Vote） | 统计 K 个邻居中哪个类别最常见，以此分类 |
| 暴力搜索（Brute Force Search） | 计算到每个训练点的距离，每次查询 $O(n \cdot d)$。精确，但 $n$ 大时很慢 |
| 近似最近邻（Approximate Nearest Neighbor） | 比精确搜索快得多地寻找近似最近点的算法，如 HNSW、LSH、IVF |
| 沃罗诺伊图（Voronoi Diagram） | 一种空间划分，每个区域包含距离某个训练点比其他训练点更近的所有点。$K=1$ 的 KNN 产生这种边界 |

## 延伸阅读( ادامه مطلب)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964):KNN 基础论文, اثبات اشتباهات آن تا دو برابر بهترین اشتباهات بیلیس
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745):KD 树原始论文
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15): تحلیل رسمی فاجعه های نزدیک
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html):包含算法选择的实用指南
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)ميتا با استفاده از درجه بيليون درجه در مورد جستجوی نزدیک و نزدیک
