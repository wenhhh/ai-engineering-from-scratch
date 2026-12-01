# 奇异值分解(القدر الفريد التفكك)

> الاختراق الغريب هو سلاح سويسري للعدد السري. كل محور يمكنه القيام به. كل عالم بيانات يحتاج إلى إدراكها.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## 學习目標 (تعليم أهداف)

- 通過代(تكرار القوة)实现奇异值分解(Singular Value Decomposition,SVD) ، شرح $U$.$\Sigma$和 $V^T$                                                                                                                                                                                                                                                              
- التطبيق قطع SVD  صورة ضغط, ومقياس العلاقة بين ضغط النسبة والخطأ في إعادة البناء
- 通過 SVD 计算 مور-بينروز 伪逆(الجهاز الخارجي) ،求解超定最小二乘系统
- أن تكون SVD مع التحليل الرئيسية المكونات، PCA) 、推系统(潜在因子) و معالجة اللغة الطبيعية (NLP)

## مشكلة (المشكلة)

لديك 1000x2000 矩阵. يمكن أن يكون المستخدم  电影评分,文档 词项频率表,也可能是图像的像素值. تحتاج إلى ضغط  噪声, 发现隐藏结构, 或用它求解最小二乘系统.

SVD  تطبق على المصفوفات المختلفة، والشكل المختلف، والشكل المختلف، والشروط المختلفة، لا توجد شروط إضافية.

## مفهوم (المفهوم)

### سVD 的几何作用(ما يفعله سVD هندسيًا)

بغض النظر عن شكلها، فإن كل محور يقوم بثلاث عمليات: تحويل، تكميل، تدوير.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

أعطني أيّة محور$A$سوف تقوم "إس.و.د" بتقسيمها إلى:
- $V^T$في输入空间$n$维) حركة التحول
- $\Sigma$على طول كل محور يختصر
- $U$سوف تدور النتيجة إلى المجال الخارجي$m$(维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

يمكن فهم ذلك: إعطاء الموجة إلى SVD، فإنه يخبرك:$V^T$旋转,再用 $\Sigma$拉伸成球,最后用 $U$旋球──奇异值就是 طول كل محور الكرة──

### التفكيك الكامل

对于形状为 $m \times n$من المواصفات$A$:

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

$U$يطلق على هذا النوع باسم left strange向量 ((مجهر واحد يساري)$V$يطلق على صفوف الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز الجهاز$\Sigma$يُطلق على عنصر المعرض قيمة غريبة (Singular Value)。 قيمة غريبة دائماً غير ضارة، عادةً على ترتيبات الارتباط.

### 左奇异向量、奇异值与右奇异向量 ((مجهرات متفرقة اليسار، قيم متفرقة، متجهات متفرقة اليمنى)

كل جزء من SVD له معنى هندسي واضح.

**右奇异向量（$V$ 的列）：**构成输入空间($\mathbb{R}^n$(الجهات المحددة هي: المواصفات الطبيعية للمناطق المحددة.

**奇异值（$\Sigma$ 的对角线）：**它们是缩小因子──第一个奇异值告诉你,矩阵沿着第一个 个右奇异向量方向将向量拉伸多少──奇异值为零, يعني矩阵将该方向完全压──

**左奇异向量（$U$ 的列）：**构成输出空间($\mathbb{R}^m$) من المعايير الصالحة.

العلاقات بينها:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

هذا يسمح لك بتفصيل الموجات الفردية لفهم تأثير أي الموجات.

### شكله خارجيه

يمكن أن يكتب SVD على ترتيب 1 من المواصفات:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

هذا النوع من النماذج هو أساس تقارب منخفضة الرتبة. كل من هذه النماذج يزيد من طبقة واحدة من النماذج: الأول هو التقاط النمط الأكثر أهمية، والثاني هو التقاط النمط الأكثر أهمية، وذلك في هذا النوع.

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

### مع خصائص التفكيك

التشريحات المختلفة لها علاقة عميقة مع الميزات المختلفة.$A$من قيمة غريبة و حجم غريب ، مباشرة من$A^T A$和 $A A^T$قيمة و خصائص النمو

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

هذا هو المعلومات:
1. 奇异值始终为非负实数 (它们是正矩阵特征值的平方根)
2. يمكن أن تمر$A^T A$وتحسب الخصائص التفصيلية SVD، ولكن هذا يجعل الظروف مربعة، فقدان دقة القيمة العددية.
3. عندما$A$وبالنسبة للصف المحدد، فإن SVD و التفريق المميز هو نفس الشيء.

### 截断 SVD:低秩近似(SVD المختصر: تقارب منخفض الرتب)

إيكارت-يونغ ميرسكي 定理表明, فقط الاحتفاظ $k$                                                                                                                                                                                                                                                              $A$أفضل$\text{rank-}k$قريبة (((تُصدر على فروبينيوس فانومات وفرنومات النسب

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

هذا ليس مجرد تقارب خاطئ، بل أفضل ما يمكن أن يثبت$k$تقريباً لا يوجد شيء آخر$\text{rank-}k$-أقرب منه$A$.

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

حافظي قبل 3 个:$A_3$捕捉三个最大的奇异值──误差 = 剩余值($\sigma_4$إلى$\sigma_8$(‬)

إذا كان الاختلافات تتناقص بسرعة،$k$يمكننا أن نستيعب معظم المجموعات إذا كان التراجع بطيء، فإن المجموعة لا توجد بنية منخفضة.

### استخدام SVD 压缩图像(ضغط الصورة مع SVD)

الصورة الضحلة هي الموجة الضحلة القوية. الصورة تحتوي على 480.000 قيمة.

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

关键在于: عادة ما يتراجع القيمة الغريبة للصور الطبيعية بسرعة.

### SVD 用于推系统(SVD للأنظمة التوصية)

جائزة نتفليكس 让这种方法广为人知──你有一个用户电影评分矩阵,其中大部分条目缺失──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

فكرت: تعريف المجموعة ذات بنية منخفضة. طعم المستخدم ليس مستقلًا تمامًا. عدد قليل من العوامل المحتملة.

على المصفوفة بعد التعبئة، يتم تقسيمها إلى:
- $U$: محتملات الصور المستخدمة في الفضاء
- $\Sigma$: كل عوامل محتملة أهمية
- $V^T$: فان في الفضاء

المستخدم على الفيلم, هو المستخدم صورة و صورة الفيلم نقطة تجمع (((إِنْ يَزْدَادُ القيمة) ↓

實践中会使用SVD أو交替最小二乘 (SVD)                                                                                                                                                                                                                                                      

### النمط النووي 中的SVD:潜在语义分析(SVD في النمط النووي: تحليل معنوي متخفف)

潜在语义分析(Latent Semantic Analysis,LSA),也称潜在语义索引(Latent Semantic Indexing,LSI),将 SVD 应用于词项文档矩阵。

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

LSA هي واحدة من أوائل النجاحات من النص الأصلي للاحتفاظ بالصيغة المماثلة.

### SVD تستخدم للضجيج

含噪数据的信号集中在最大几个奇异值中, 噪音则分布在所有奇异值中.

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

هذه الطريقة تُستخدم في معالجة الإشارات، والقياس العلمي، وتنظيف البيانات.

### 通過 SVD 计算伪逆(الجهاز الخبيث عبر SVD)

مور-بينروز 伪逆 $A^+$لتعديل الموجات إلى غير الموجات والمناسبات المختلفة.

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

伪逆可求解最小二乘 (أقل مربعات)$Ax = b$لا يوجد حل واضح$x = A^+ b$هذا هو الحد الأدنى$\lVert Ax - b \rVert$(‬)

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

### عدد قيمة استقرارية优势(مزايا الاستقرار الرقمي)

计算 $A^T A$من خصائص تفكيكها$A^T A$                           $\sigma_i^2$() هذا سيجعل الظروف عدد () عدد الظروف) مربع، زيادة عدد القيمة خطأ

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

现代 SVD 算法(جولب-كان 双对角化) مباشرة处理 $A$, من غير المكونات$A^T A$ لذلك يجب أن يكون الاختيار الأولوي`np.linalg.svd(A)`بدلاً من ذلك`np.linalg.eig(A.T @ A)`.

### مع PCA   اتصال مع PCA

PCA هي SVD للبيانات المركزية.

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

هذا يعني في المرحلة العاشرة، أن الدرجة السفلية هي SVD.

```figure
svd-rank-reconstruction
```

## 动手实现(بنيها)

### 第 1 步:用代从零实现 SVD(خطوة 1: SVD من الصفر باستخدام التكرار الطاقة)

فكرت: في$A^T A$(أو $A A^T$(بإستخدام代求最大奇异值及其向量── ثم إزالة هذه النسبة من الموجة، وإعادة الرد على القيمة الغريبة التالية──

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

### 第 2 步:测试并与 NumPy比较(خطوة 2: اختبار ومقارنة مع NumPy)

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

### 第 3 步:图像压缩演示(خطوة 3: عرض ضغط الصورة)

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

### 第 4 步:去噪音(خطوة 4: تقليل الضوضاء)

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

### 第5 步:伪逆(خطوة 5:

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

## 实际应用(استعمل ذلك)

完整可运行演示 تقع `code/svd.py` تنفيذها، انظر كيفية استخدام SVD لتضخيم الصورة  نظام التوصية  تحليل الإجمالي للصوت 

```bash
python svd.py
```

`code/svd.jl`中的 جوليا 版本使用 جوليا 原生 `svd()`函数和 `LinearAlgebra`包演示相同概念──

```bash
julia svd.jl
```

## 交付成果(شحن ذلك)

本课交付:
- `outputs/skill-svd.md`-  تساعد في تحديد مهارات المشاريع الحقيقية

## 练习(تمارين)

1. غير استخدام 代، من صفر تحقيق كامل SVD──改为对 $A^T A$أن تتمكن من التفريق، الحصول على$V$مع قيمة غريبة،$U = A V \Sigma^{-1}$与代版本及 NumPy 比较数值精度

2. · تحميل صورة حقيقية من الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل صورة إلى الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل صورة حقيقية من الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل صورة إلى الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل صورة إلى الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل صورة إلى الدرجة الحمراء (بالإنجليزية: Grau­grade image)  تحميل على حد فاصلة 1、5、10、25、50、100  تحميل على حد فاصلة الحمراءات في الحسابات، تحميل صورة في المشهورة لتحميل الدرجة الحمراءة عند الوصول إلى الدرجة المقبولية للدرجة الحمية).

3. 构建一个微型推系统──创建一个部分条目已知的 10x8 用户电影评分矩阵,用行平均值填补缺失条目──计算SVD,重建排 3 近似──用重建矩阵预测缺失评分,并验证预测是否合理──

4. 创建有3个合成主题的100x50 文档词项矩阵,每个主题有5个相关词项──加入噪声后应用 SVD,验证前3个奇异值远大于其余值──将文档投影到三维潜在空间,检查同一主题的文档是否聚在一起──

5. 生成純净低排矩阵 ((排 3,大小 50x40) ،加入不同强度的高斯噪声($\sigma$= 0.1، 0.5، 1.0، 2.0)$k$من 1 إلى 40، قياس خطأ إعادة بناء المصفوفة النقيّة، والتحديد من أفضل قطع.$k$مع تغير درجة الضوضاء

### 提示(معلومات)

**练习 1。**计算 $A^T A$, استخدام `np.linalg.eigh`                                                                                                                                                                                                                                                              $U \Sigma V^T$نعم يمكن إعادة بناءها$A$,并与 `svd_from_scratch`和 `np.linalg.svd`مقارنة بالخطأ

**练习 2。**لجميع المواطنين`truncated_svd`, استخدام `reconstruct`重建图像,并用 `compression_ratio(m, n, k)`计算储存大小──随着排序增长, 误差相对必须下降, 第一个不再有明显块状失真排序即为答案──

**练习 3。**标记缺失单元格, باستخدام 行平均值, ثم استخدام `truncated_svd`和 `reconstruct`重建秩 3 近似── تابعة نتائج التقييم:统计超出评分范围的预测数量,并印印已知单元格中最大变化量──秩 3 近似不保证这两种性质,因此如果需要有效评分,应将预测值剪到合法范围内──

**练习 4。**وبالإضافة إلى ذلك، يجب أن تكون المادة الثلاثة أكبر من المادة الرابعة. ثم، حسب المادة الثلاثة، فحص ما إذا كان كل موضوع يجمع في حد ذاته.

**练习 5。**أن تكون المصفاة المعدنية المعدنية 50 × 3 × 40 × 3 × 40 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 4 × 5 × 5 × 5 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × × × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × 6 × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × × ×$\sigma$加入噪声──对每个 $k$, سيصبح$k$نتائج البناء المقارنة مع المصفاة المعدنية؛$k$应接近3 ,高噪音时则应更小──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解 SVD  وتطبيقها
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- SVD
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- 美国数学学会提供的易懂概述
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)- سيمون فانك  حول SVD  تقديم الخوارزمية
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- التطبيقات الأولى في النمط النووي
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- فهم الخوارزمية SVD وطبيعة الأرقام
