# 奇异值分解(تشکيل ارزش تک تک)

> تجزیه عجیب و غریب یک ابزار نظامی سوئیس برای اعداد خطی است. هر یک از این ستون ها می توانند SVD را انجام دهند. هر دانشمند داده نیاز به آن دارد.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## 学习目标 (هدف های یادگیری)

- 通过代(طاقت تعویض)实现奇异值分解(Singular Value Decomposition,SVD) ، توضیح $U$$\Sigma$و$V^T$                                                                                                                                                                                                                                                              
- 应用截断 SVD 图像压缩,并衡压缩比与重建差之间的关系
- 通过 SVD 计算 مور-پینروز 伪逆(Pseudoinverse) ،求解超定最小二乘系统
- برای تجزیه و تحلیل SVD با تجزیه و تحلیل اصلی اجزای اصلی، PCA) 、推系统 (→ عوامل بالقوه) و پردازش زبان طبیعی (→ پردازش زبان طبیعی، NLP)

## 问题(مشکل)

شما یک 1000×2000 矩阵 دارید. ممکن است یک جدول فوکسنت و فوکسنت باشد. شما نیاز به فشرده سازی، حذف صدا، کشف ساختار پنهان دارید یا با آن برای حل حداقل دوگانه سیستم استفاده کنید.

SVD برای یک矩阵 هر گونه، هر گونه شکل، هر گونه، بدون شرایط اضافی مناسب است.

## مفهوم

### SVD 的几何作用(چه SVD هندسی انجام می دهد)

هر کدام از این ستون ها به صورت سه نوع عمل را انجام می دهند: چرخش، تراکم، چرخش.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

给定任意矩阵 $A$,SVD آن را به:
- $V^T$در فضای داخلی$n$维) گردش در حال حرکت
- $\Sigma$沿各轴缩放 (拉伸或压缩)
- $U$نتیجه رو به فضا خارج می کنم$m$维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

می تونیم اینو درک کنیم: وقتی که یک矩阵 را به SVD می دهیم، می گوییم:$V^T$旋转,再用 $\Sigma$拉伸成球,最后用 $U$旋球──奇异值就是长度各轴球──

### 完整分解(تمام تجزیه)

برای شکل$m \times n$       $A$:

```math
\begin{aligned}
& A = U \cdot \Sigma \cdot V^T \\[6pt]
& \text{where:} \\
& \quad U \text{ is } m \times m, \text{ orthogonal } (U^T U = I) \\
& \quad \Sigma \text{ is } m \times n, \text{ diagonal (singular values on the diagonal)} \\
& \quad V \text{ is } n \times n, \text{ orthogonal } (V^T V = I) \\[6pt]
& \text{The singular values } \sigma_1 \ge \sigma_2 \ge \cdots \ge \sigma_r > 0 \\
& \text{where } r = \mathop{\mathrm{rank}}(A)
\end{aligned}
```

$U$ی列 به نام left strange向量 ((باید متری تک تک)$V$ی列 نامیده می شود right奇异向量 ((درست متری تکگانه)$\Sigma$از عناصر مقابل به عنوان ارزشی عجیب و غریب نامیده می شود.

### 左奇异向量、奇异值与右奇异向量 ((باید متری تک فرد، ارزش های تک فرد، متری تک فرد راست)

هر بخش از SVD دارای معنای مشخصی دارد.

**右奇异向量（$V$ 的列）：**构成输入空间$\mathbb{R}^n$. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

**奇异值（$\Sigma$ 的对角线）：**它们是缩小因子――第一个奇异值告诉你,矩阵沿着第一个右奇异向量方向将向量拉伸多少――奇异值为零,意味着矩阵将该方向完全压──

**左奇异向量（$U$ 的列）：**构成输出空间$\mathbb{R}^m$) از استاندارد درست交基.

روابط بین آنها:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

این اجازه می دهد تا شما به طور جداگانه جهت های را درک می کنند نقش هر矩阵.

### 外积形式 (شکل محصول خارجی)

SVD می تواند به شکل 1 را به صورت یک矩阵 و بنویسد:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

این شکل پایه ی نزديك ترین شکل ها است. هر یک از آنها یک لایه ساختاری را افزایش می دهد: اولین مورد، مهم ترین شکل را می گیرد، دوم مورد، مهم ترین شکل را می گیرد.

```math
\begin{aligned}
\text{Rank-1 approx:} \quad & A_1 = \sigma_1 u_1 v_1^T \\
& \text{(captures the dominant pattern)} \\[6pt]
\text{Rank-2 approx:} \quad & A_2 = \sigma_1 u_1 v_1^T + \sigma_2 u_2 v_2^T \\
& \text{(captures the two most important patterns)} \\[6pt]
\text{Rank-}k\text{ approx:} \quad & A_k = \text{sum of top } k \text{ terms} \\
& \text{(optimal by the Eckart-Young theorem)}
\end{aligned}
```

### با ویژگی تجزیه رابطه (روابط با ترکیب خود)

SVD با ویژگی های تجزیه ارتباط عمیقی دارد.$A$از ارزش های عجیب و غریب و حجم عجیب و غریب، مستقیماً از$A^T A$و$A A^T$∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙  ∙    ∙ ∙     ∙      ∙     ∙                                ∙                                                                                                                                                                                                          

```
A^T A = V * Sigma^T * U^T * U * Sigma * V^T
      = V * Sigma^T * Sigma * V^T
      = V * D * V^T

其中 D = Sigma^T * Sigma 是对角矩阵，对角元素为 sigma_i^2。

因此：
- 右奇异向量（V）是 A^T A 的特征向量
- 奇异值的平方（sigma_i^2）是 A^T A 的特征值

类似地：
A A^T = U * Sigma * V^T * V * Sigma^T * U^T
      = U * Sigma * Sigma^T * U^T

因此：
- 左奇异向量（U）是 A A^T 的特征向量
- A A^T 的特征值也是 sigma_i^2
```

این یک ارتباط توضیح داده شده است:
1. 奇异值始终为非负实数 (它们是正矩阵特征值的平方根) 
2. می تونم ازش عبور کنم$A^T A$ویژگی های تجزیه محاسبه SVD، اما این باعث می شود که شرایط عدد مربع، از دست دادن دقیقیت عدد باشد. الگورتھمی ویژه SVD از این نکته جلوگیری می کند.
3. وقتی$A$برای مقایسه با نیمه ثابت، SVD با ویژگی تجزیه همان چیزی است.

### 截断 SVD:低秩近似(SVD کوتاه شده: مقربات درجه پایین)

اِکارت-جوان-میرسکي                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    $k$                                                                                                                                                                                                                                                              $A$بهترین ها$\text{rank-}k$نزدیک به (((برای فرابینیوس فانوم و فانوم谱 همگی تاسیس شده است):

```math
\begin{aligned}
& A_k = U_k \cdot \Sigma_k \cdot V_k^T \\[6pt]
& \text{where:} \\
& \quad U_k \text{ is } m \times k \quad \text{(first } k \text{ columns of } U\text{)} \\
& \quad \Sigma_k \text{ is } k \times k \quad \text{(top-left } k \times k \text{ block of } \Sigma\text{)} \\
& \quad V_k \text{ is } n \times k \quad \text{(first } k \text{ columns of } V\text{)} \\[6pt]
& \text{Approximation error} = \sigma_{k+1} \quad \text{(in spectral norm)} \\
& \text{Approximation error} = \sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2} \quad \text{(in Frobenius norm)}
\end{aligned}
```

این فقط یک "تقريبا" اشتباه نیست بلکه بهترین "درسته" است$k$نزديک هستي$\text{rank-}k$矩阵 از اون نزدیک تر است $A$

| 分量 | 相对大小 | 秩 3 近似中保留？ |
|-----------|-------------------|------------------------|
| $\sigma_1$ | 最大 | 是 |
| $\sigma_2$ | 大 | 是 |
| $\sigma_3$ | 中等偏大 | 是 |
| $\sigma_4$ | 中等 | 否（误差） |
| $\sigma_5$ | 中等偏小 | 否（误差） |
| $\sigma_6$ | 小 | 否（误差） |
| $\sigma_7$ | 很小 | 否（误差） |
| $\sigma_8$ | 极小 | 否（误差） |

نگه داشتن قبل از 3 تا$A_3$捕捉三个最大的奇异值──误差 = 剩余值($\sigma_4$تا$\sigma_8$)

اگه ارزش خارق العاده ها کم بشه، کمتر ميشه$k$در واقع، اگر سرعت کاهش یابد، ساختار پایین ندارد.

### استفاده از SVD 压缩图像(کامپریشن تصویر با SVD)

灰度图像是像素强度矩阵──一张 800x600 图像包含480,000 数值──SVD 让你使用更少的数值接近它──

```
原始图像：800 x 600 = 480,000 个数值

秩为 k 的 SVD：
  U_k:      800 x k 个数值
  Sigma_k:  k 个数值
  V_k:      600 x k 个数值
  总计：    k * (800 + 600 + 1) = k * 1401 个数值

  k=10:   14,010 个数值（原始的 2.9%）
  k=50:   70,050 个数值（原始的 14.6%）
  k=100: 140,100 个数值（原始的 29.2%）

  k 越小，压缩效果越好，
  但视觉质量会下降。
```

关键在于: عجیب و غریب ارزش تصویر طبیعی معمولا به سرعت کاهش می یابد. چند عجیب و غریب ارزش گرفتن کل ساختار (شکل و قدمی) ، بعد از گرفتن جزئیات و صدا.

### SVD 用于推系统(SVD برای سیستم های توصیه)

جایزه نتفلیکس 让这种方法广为人知──你有一个用户电影评分矩阵,其中大部分条目缺失──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

فکر کردن: امتیازات دارای ساختار پایین است. طعم کاربران کاملا مستقل نیست. عوامل بالقوه کمی (به عنوان مثال، عوامل کم اهمیت مانند فیلم های کاری و فیلم های کاری، فیلم های جدید و قدیمی، تفکر مجدد و احساسات سنگین) می توانند اکثریت ترجیحات را توضیح دهند.

برای تعدیل بعد از پر کردن، SVD را به این شکل تقسیم می کند:
- $U$: محتمل 因子空间中的用户画像
- $\Sigma$اهمیت هر عامل بالقوه
- $V^T$: تصویر فیلم در فضای زیر

کاربران برای فیلم ها امتیازات پیش بینی شده، امتیازات تصویر و تصویر کاربران برای فیلم ها با امتیازات عجیب و غریب اضافه شده است.

实践中会使用SVD یا交替最小二乘 (Alternating Minimum Squares,ALS)等能直接处理缺失数据的变体――但核心思想相同:通过SVD 分解潜在因子――

### NLP 中的 SVD:潜在语义分析(SVD در NLP: تحلیل معنوی غش)

潜在语义分析(Latent Semantic Analysis,LSA), همچنین به عنوان潜在语义索引 ((LSI) ، خواهد شد SVD 应用于词项文档矩阵。

```
             文档1  文档2  文档3  文档4
  "cat"      [  3      0      1      0  ]
  "dog"      [  2      0      0      1  ]
  "fish"     [  0      4      1      0  ]
  "pet"      [  1      1      1      1  ]
  "ocean"    [  0      3      0      0  ]

进行秩 k=2 的 SVD 后：

  每篇文档成为二维“概念空间”中的一个点。
  每个词项成为同一二维空间中的一个点。
  主题相似的文档聚在一起。
  含义相似的词项聚在一起。

  "cat" 与 "dog" 最终相邻（陆生宠物）。
  "fish" 与 "ocean" 最终相邻（水相关概念）。
  文档1 和文档3 若主题相似，就会聚在一起。
```

LSA یکی از اولین روش های موفق از متن اولیه برای گرفتن واژه های مشابه است. به همین دلیل موثر است که واژه های نزدیک به هم در اسناد مشابه ظاهر می شوند. به همین دلیل آنها را به همان ابعاد بالقوه اختصاص می دهند.

### SVD برای کاهش صدا استفاده می شود

含噪数据的信号集中在最大的几个奇异值中,噪音则分布在所有奇异值中.

**纯净信号的奇异值：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 接近零 | 可忽略 |
| $\sigma_5$ | 接近零 | 可忽略 |

**含噪信号的奇异值（噪声影响所有分量）：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 小 | 噪声 |
| $\sigma_5$ | 小 | 噪声 |
| $\sigma_6$ | 小 | 噪声 |
| $\sigma_7$ | 小 | 噪声 |

```mermaid
graph TD
    A["所有奇异值"] --> B{"是否存在明显间隙？"}
    B -->|"间隙上方"| C["信号：保留这些（前 k 个）"]
    B -->|"间隙下方"| D["噪声：丢弃这些"]
    C --> E["用 A_k 重建，得到去噪版本"]
```

این روش برای پردازش سیگنال، اندازه گیری علمی و تمیز کردن داده ها استفاده می شود. تا زمانی که یک矩阵 تحت اختلال در صدای اضافی قرار گیرد، قطع SVD یک روش بی نظری برای جداسازی سیگنال از صدای است.

### 通过 SVD 计算伪逆 (برابر SVD)

مور-پنروز 伪逆 $A^+$برای مقایسه معادلات در حال تلاش برای تعویض به غیر معادلات و معادلات عجیب و غریب.

```
如果 A = U * Sigma * V^T，则：

A+ = V * Sigma+ * U^T

其中 Sigma+ 通过以下步骤构造：
  1. 转置 Sigma（交换行列）
  2. 将每个非零对角元素 sigma_i 替换为 1/sigma_i
  3. 零保持为零

对于 A (m x n)：     A+ 为 (n x m)
对于 Sigma (m x n)： Sigma+ 为 (n x m)
```

伪逆可求解最小二乘 (کمترین مربع) سوال$Ax = b$没有精确解(超定系统),那么 $x = A^+ b$این حداقل دو ضربه$\lVert Ax - b \rVert$)

```
超定系统（方程数多于未知数）：

  [1  1]         [3]
  [2  1] x   =   [5]       不存在精确解。
  [3  1]         [6]

  x_ls = A+ b = V * Sigma+ * U^T * b

  得到使残差平方和最小的 x。
  结果与正规方程 (A^T A)^(-1) A^T b 相同，
  但数值上更稳定。
```

### 数值稳定性优势 ((فائدهای ثبات عددی)

计算 $A^T A$                                                                                                                                                                                                                                                              $A^T A$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_i^2$)¬ این باعث می شود که تعداد شرایط (Condition Number) مربع، افزایش مقدار اشتباهات باشد¬

```
示例：
  A 的奇异值为 [1000, 1, 0.001]
  A 的条件数：1000 / 0.001 = 10^6

  A^T A 的特征值为 [10^6, 1, 10^{-6}]
  A^T A 的条件数：10^6 / 10^{-6} = 10^{12}

  直接计算 SVD：面对的条件数为 10^6
  通过 A^T A 计算：面对的条件数为 10^{12}
                    （额外损失 6 位精度）
```

现代 SVD 算法(گلوب-کاهان 双对角化) مستقیم处理 $A$, از ساخت$A^T A$ بنابراین باید همیشه اولویت انتخاب باشد`np.linalg.svd(A)`، بجاي اين`np.linalg.eig(A.T @ A)`

### با PCA ارتباط برقرار کنید

PCA یعنی SVD برای داده های متمرکز شده است. این یک تقابل نیست، بلکه یک محاسبه کاملا یکسان است.

```
给定已中心化（减去均值）的数据矩阵 X (n_samples x n_features)：

协方差矩阵：C = (1/(n-1)) * X^T X

PCA 寻找 C 的特征向量。但：

  X = U * Sigma * V^T    （X 的 SVD）

  X^T X = V * Sigma^2 * V^T

  C = (1/(n-1)) * V * Sigma^2 * V^T

因此主成分恰好就是右奇异向量 V。
每个主成分的解释方差为 sigma_i^2 / (n-1)。

sklearn 使用 SVD 实现 PCA，而不是特征分解。
这样更快，数值上也更稳定。
```

این به معنای 10  کلاس آموخته شده در کاهش دانش، زیرین طبقه همه SVD است.

```figure
svd-rank-reconstruction
```

## 动手实现(بنیادش کنید)

### 第 1 步:用代从零实现 SVD( مرحله 1: SVD از ابتدا با استفاده از تکرار قدرت)

فکر کنم$A^T A$(یا $A A^T$) با استفاده از 代求最大奇异值及其向量―― سپس از矩阵中消灭该分量,再重复求下一个奇异值――

```python
import numpy as np

def power_iteration(M, num_iters=100):
    n = M.shape[1]
    v = np.random.randn(n)
    v = v / np.linalg.norm(v)

    for _ in range(num_iters):
        Mv = M @ v
        v = Mv / np.linalg.norm(Mv)

    eigenvalue = v @ M @ v
    return eigenvalue, v

def svd_from_scratch(A, k=None):
    m, n = A.shape
    if k is None:
        k = min(m, n)

    sigmas = []
    us = []
    vs = []

    A_residual = A.copy().astype(float)

    for _ in range(k):
        AtA = A_residual.T @ A_residual
        eigenvalue, v = power_iteration(AtA, num_iters=200)

        if eigenvalue < 1e-10:
            break

        sigma = np.sqrt(eigenvalue)
        u = A_residual @ v / sigma

        sigmas.append(sigma)
        us.append(u)
        vs.append(v)

        A_residual = A_residual - sigma * np.outer(u, v)

    U = np.column_stack(us) if us else np.empty((m, 0))
    S = np.array(sigmas)
    V = np.column_stack(vs) if vs else np.empty((n, 0))

    return U, S, V
```

### 第2 步:测试并与 NumPy比较( مرحله 2: آزمون و مقایسه با NumPy)

```python
np.random.seed(42)
A = np.random.randn(5, 4)

U_ours, S_ours, V_ours = svd_from_scratch(A)
U_np, S_np, Vt_np = np.linalg.svd(A, full_matrices=False)

print("Our singular values:", np.round(S_ours, 4))
print("NumPy singular values:", np.round(S_np, 4))

A_reconstructed = U_ours @ np.diag(S_ours) @ V_ours.T
print(f"Reconstruction error: {np.linalg.norm(A - A_reconstructed):.8f}")
```

### 第3 步:图像压缩演示( مرحله 3: نمایش فشرده سازی تصویر)

```python
def compress_image_svd(image_matrix, k):
    U, S, Vt = np.linalg.svd(image_matrix, full_matrices=False)
    compressed = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]
    return compressed

image = np.random.seed(42)
rows, cols = 200, 300
image = np.random.randn(rows, cols)

for k in [1, 5, 10, 20, 50]:
    compressed = compress_image_svd(image, k)
    error = np.linalg.norm(image - compressed) / np.linalg.norm(image)
    original_size = rows * cols
    compressed_size = k * (rows + cols + 1)
    ratio = compressed_size / original_size
    print(f"k={k:>3d}  error={error:.4f}  storage={ratio:.1%}")
```

### 第4 步:去噪音( مرحله 4: کاهش صدا)

```python
np.random.seed(42)
clean = np.outer(np.sin(np.linspace(0, 4*np.pi, 100)),
                 np.cos(np.linspace(0, 2*np.pi, 80)))
noise = 0.3 * np.random.randn(100, 80)
noisy = clean + noise

U, S, Vt = np.linalg.svd(noisy, full_matrices=False)
denoised = U[:, :5] @ np.diag(S[:5]) @ Vt[:5, :]

print(f"Noisy error:    {np.linalg.norm(noisy - clean):.4f}")
print(f"Denoised error: {np.linalg.norm(denoised - clean):.4f}")
print(f"Improvement:    {(1 - np.linalg.norm(denoised - clean) / np.linalg.norm(noisy - clean)):.1%}")
```

### 第5 步:伪逆( مرحله 5: پزودوانورس)

```python
A = np.array([[1, 1], [2, 1], [3, 1]], dtype=float)
b = np.array([3, 5, 6], dtype=float)

U, S, Vt = np.linalg.svd(A, full_matrices=False)
S_inv = np.diag(1.0 / S)
A_pinv = Vt.T @ S_inv @ U.T

x_svd = A_pinv @ b
x_lstsq = np.linalg.lstsq(A, b, rcond=None)[0]
x_pinv = np.linalg.pinv(A) @ b

print(f"SVD pseudoinverse solution:  {x_svd}")
print(f"np.linalg.lstsq solution:   {x_lstsq}")
print(f"np.linalg.pinv solution:    {x_pinv}")
```

## 实际应用(استفاده کنید)

完整可运行演示 در واقع واقع`code/svd.py`◊ اجرا آن را، ببینید SVD چگونه برای استفاده از تصویر فشرده سازی ◊ سیستم های پیشنهاد ◊ بالقوه تفسیر تجزیه و تحلیل و حذف صدا

```bash
python svd.py
```

`code/svd.jl`中的 جولیا 版本使用 جولیا 原生 `svd()`函数和 `LinearAlgebra`包演示相同概念――

```bash
julia svd.jl
```

## 交付成果(باده اش)

本课交付:
- `outputs/skill-svd.md`- کمک به قضاوت در مورد مهارت های پروژه واقعی و چگونگی استفاده از SVD

## تمرینات

1. استفاده نمی کند، از صفر به طور کامل SVD را تحقق بخشید.$A^T A$تا مشخصه ها رو تجزیه کنم، بدست میارم$V$با ارزش های عجیب، دوباره محاسبه$U = A V \Sigma^{-1}$与代版本及 NumPy 比较数值精度

2. √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

3. 构建一个微型推系统――创建一个部分条目已知的 10x8 用户电影评分矩阵,用行平均值填补缺失条目――计算 SVD,重建排 3 近似――用重建矩阵预测缺失评分,并验证预测是否合理――

4. 创建 دارای 3 موضوع ترکیب 文档词项矩阵, هر موضوع دارای 5 کلمه مرتبط است. 加入噪声后应用 SVD,验证前3个奇异值远大于其余值.

5. 生成一个纯净低级矩阵 ([[رتب 3]] ،大小 50x40]]) ،加入不同强度的高斯噪声 ([[رتب 3]] ،大小 50x40]] ،加入不同强度的高斯噪声 ([[رتب 3]] ،加入不同强度的高斯噪声 ([[رتب 3]] ،加入不同强度的高斯噪声]]$\sigma$= 0.1، 0.5، 1.0، 2.0)$k$از 1 تا 40، اندازه گیری اشتباهات بازسازی نسبت به خالص矩阵، پیدا کردن بهترین قطع بندی.$k$                                                                                                                                                                                                                                                              

### 提示(مسلحات)

**练习 1。**计算 $A^T A$, استفاده`np.linalg.eigh`                                                                                                                                                                                                                                                              $U \Sigma V^T$اگر نمیتونه دوباره بسازد$A$,并与 `svd_from_scratch`و`np.linalg.svd`با تفاوت

**练习 2。**برای هر کدام از آنها`truncated_svd`, استفاده`reconstruct`重建图像,并用 `compression_ratio(m, n, k)`计算储存大小──随着排列增长,差差相对必须下降,第一个不再有明显块状失真排列即为答案──

**练习 3。**标记缺失单元格, با استفاده از 行平均值 پر کنید, سپس استفاده کنید `truncated_svd`و`reconstruct`重建秩 3 近似── بعدی ارزیابی نتایج: آمار از محدوده ارزیابی فراتر رفته تعداد پیش بینی، و چاپ بزرگترین تغییرات در واحد شناخته شده است٬ رتبه 3 近似 نمی تضمین این دو نوع، بنابراین اگر نیاز به ارزیابی موثر، باید ارزش پیش بینی به محدوده قانونی کاسته شود٬

**练习 4。**برای هر موضوع یک گروه از 5 کلمه را تقسیم کنید و به اسناد مربوط به موضوع، تعداد بالایی را بدهید، سپس به صدای کوچک اضافه کنید.

**练习 5。**ساخت یک矩阵 خالص به 50×3 ضرب矩阵 و 3×40 ضرب矩阵 و سپس به هر یک$\sigma$加入噪声──对每个 $k$،将秩 $k$مقایسه با رکتون خالص، کم شور و بهترین$k$应接近3 , 高噪时则应更小──

## 关键术语(شهرهای کلیدی)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 奇异值分解（SVD） | “分解任意矩阵” | 将 $A$ 分解为 $U \Sigma V^T$，其中 $U$、$V$ 正交，$\Sigma$ 为非负对角矩阵。适用于任意形状的矩阵。 |
| 奇异值（Singular Value） | “这个分量有多重要” | $\Sigma$ 的第 $i$ 个对角元素，衡量矩阵沿第 i 个主方向拉伸多少。始终非负，按降序排列。 |
| 左奇异向量（Left Singular Vector） | “输出方向” | $U$ 的一列，即第 $i$ 个右奇异向量按 $\sigma_i$ 缩放后映射到的输出方向。 |
| 右奇异向量（Right Singular Vector） | “输入方向” | $V$ 的一列，即矩阵按 $\sigma_i$ 缩放后映射到第 $i$ 个左奇异向量的输入方向。 |
| 截断 SVD（Truncated SVD） | “低秩近似” | 只保留前 $k$ 个奇异值及向量，产生可以证明的原矩阵最佳 $\text{rank-}k$ 近似（Eckart-Young 定理）。 |
| 秩（Rank） | “真实维度” | 非零奇异值的数量，表示矩阵实际使用多少个独立方向。 |
| 伪逆（Pseudoinverse） | “广义逆” | $V \Sigma^+ U^T$。将非零奇异值取倒数，零保持不变。求解非方阵或奇异矩阵的最小二乘问题。 |
| 条件数（Condition Number） | “对误差有多敏感” | $\sigma_{\max} / \sigma_{\min}$。条件数大意味着微小输入变化会导致大幅输出变化，SVD 直接揭示这一点。 |
| 潜在因子（Latent Factor） | “隐藏变量” | SVD 发现的低秩空间中的一个维度。在推荐中可能对应类型偏好，在 NLP 中可能对应主题。 |
| 弗罗贝尼乌斯范数（Frobenius Norm） | “矩阵整体大小” | 所有元素平方和的平方根，也等于奇异值平方和的平方根，用于衡量近似误差。 |
| Eckart-Young 定理（Eckart-Young Theorem） | “SVD 给出最佳压缩” | 对任意目标秩 $k$，截断 SVD 在所有可能的 $\text{rank-}k$ 矩阵中使近似误差最小。 |
| 幂迭代（Power Iteration） | “寻找最大特征向量” | 反复将随机向量乘以矩阵并归一化，收敛到最大特征值对应的特征向量，是许多 SVD 算法的基础。 |

## 延伸阅读( ادامه مطلب)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解 SVD  و کاربرد آن
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- منظورتون رو از کجا گرفتي؟
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- 美国数学学会提供的简单概述
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)- سايمون فانک درباره سي وي دي
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- SVD در ابتدا در NLP استفاده شده
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- درک الگوریتم SVD و قدرت ارقام و ارقام
