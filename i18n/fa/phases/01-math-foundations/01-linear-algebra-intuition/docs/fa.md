# 线性代数直觉(حساس الجبر خطی)

> مدل AI به نظر می رسد پیچیده است، طبقه پایین آن از راه اندازی راه اندازی است.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- با استفاده از پایتون از صفر به دنبال محور و矩阵 عملیات، شامل اضافه کردن
- از نظر چند منظره توضیح نقطه جمع (Dot product) 投影 (投影) 投影 (投影) 及格拉姆施密特过程 (Gram-Schmidt process) 作用
- 通过行化简 (Row Reduction) قضاوت یک گروه از اعداد (线性无关性)
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低排适配 (LoRA) 等 AI 应用联系起来

## 问题(مشکل)

随便打开一篇机器学习 (ML) مقاله، اولین صفحه معمولاً در حال ظهور استانداردهای 矩阵 点积和变化―― کمبود خطوطی در حال حرکت در فضای مجازی، آنها فقط علامت هستند؛ با این استانداردهای، می توان دید که شبکه عصبی واقعاً در حال انجام چیست: اجازه دهید نقاط در فضا حرکت کنند――

شما مجبور نیستید که یک ریاضیدان باشید، اما نیاز به درک معنی های هندسی این حساب ها دارید، دوباره به دست نوشتن و انجام دادن آن ها را انجام دهید.

## 核心概念 (تصوری)

### 向量表示点,也表示方向(وکتورها نقطه (و جهت) هستند

به طور طبیعی این اعداد دارای معنای خاصی هستند: آنها در فضا جایگذاری شده اند.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

این مقدار را اندازه گیری کنید$\sqrt{3^2 + 2^2} = \sqrt{13}$, جهت به سمت راست بالا

تقریباً همه چیز در AI با استفاده از حجم نشان می دهد:
- یک کلمه → توسط 768 个数构成的向量,表示它在嵌入空间 (嵌入空间) 中的含义
- یک张图像 → حجم تشکیل شده توسط میلیون ها تصویر
- یک名用户 → 表示其偏好的向量

### 矩阵表示变换(ماتریک ها تحولات هستند)

矩阵 ((ماتریکس) یک محور را به محور دیگر تبدیل می کند، می تواند به گردش، تراکم، کشش یا طرح انجام شود.

```mermaid
graph LR
    subgraph Before["变换前（Before）"]
        A["点 A"]
        B["点 B"]
    end
    subgraph Matrix["矩阵乘法（Matrix Multiplication）"]
        M["M（变换）"]
    end
    subgraph After["变换后（After）"]
        A2["点 A'"]
        B2["点 B'"]
    end
    A --> M
    B --> M
    M --> A2
    M --> B2
```

در AI،矩阵就是 هسته مدل نشان می دهد:
- قدرت شبکه عصبی → می تواند واردات را به خارج کننده تبدیل کند
- توجه → تصمیم گیری در مورد کدام محتوا
- 嵌入 → 将词映射到向量矩阵

### 点积衡量相似程度 ((مقاييسات محصول نقطه)

 نقطه ی دو محور می تواند میزان شباهت آنها را منعکس کند

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) در حال انجام این نوع عملیات است: پیدا کردن نقطه جمع حجم بزرگتر

### 线性无关(آزادی خطی)

اگر در یک گروه از محور ها، هیچ یک از محور ها را نمی توان به یک گروه دیگر محور ها نشان داد، این گروه محور ها به طور مستقیم غیر مرتبط هستند.$v_1, v_2, v_3$线性无关, آنها张成三维空间; اگر یکی از آنها توسط سایر قطعات محور ترکیب شود, آنها فقط می توانند张成平面.

این در مورد AI معنی دارد: صف های ویژگی های یک矩阵 باید به طور کامل مرتبط باشند. اگر دو ویژگی کاملاً مرتبط باشند، یعنی به طور خطی وابسته باشند، مدل نمی تواند تأثیرات خود را از یکدیگر تشخیص دهد. این در بازگشت به وجود می آید چندگانه: وزن矩阵 غیر مستحکم می شود، تغییرات کوچک وارداتی نیز ممکن است منجر به تولید تغییرات قابل توجهی شود.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$و$v_2$线性无关, هیچ یک از آنها نماد ضرب یا ترکیب های线性 دیگری نیست.$v_3 = 2 v_1 + v_2$، بنابراین$\lbrace v_1, v_2, v_3 \rbrace$این سه قطر در سطح xy قرار دارند، هر چه که ترکیب شوند، نمی توانند [0, 0, 1] بدست آورند.

در تمرکز داده، اگر feature_3 = 2*feature_1 + feature_2, شامل feature_3 هیچ اطلاعات جدیدی به مدل نمی دهد. بدتر از آن، این می تواند یک معادله عادی را به طور منظم ایجاد کند.

### 基与秩(بنیاد و رتبه)

基(Base)                                                                                                                                                                                                                                                            

三维空间的标准基为 {[1,0,0], [0,1,0], [0,0,1]}──不过,三维空间中任意三个线性无关向量都能构成一组有效的基──选择基,就是选择坐标系──

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若$\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (در رتبه کم) 
- 方程组有无穷多个解,或无解
- 变换会丢失信息
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(توسعه)

       **a**投影到向量 **b**بالا، دستت رو بگیر**a**در**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

残差 (بقایای)$(a - \mathop{\mathrm{proj}}_b(a))$با$b$垂直──这种正交分解 (→                                                                                                                                                                                                                                                          

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (در فضای ستون) فاصله، جستجو در خود یک طرح است
- تجزیه و تحلیل اصلی (PCA) داده ها را به سمت بیشترین تفاوت در نظر می گیرد
- ترانسفورمتر 中的注意力计算查询(پرسش) در کلید

```mermaid
graph LR
    subgraph Projection["a 在 b 上的投影（Projection）"]
        direction TB
        O["原点（Origin）"] --> |"b（方向）"| B["b"]
        O --> |"a（原向量）"| A["a"]
        O --> |"proj_b(a)"| P["投影"]
        A -.-> |"残差（垂直）"| P
    end
```

**示例：** $a = [3, 4]$،$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(Dimensionality reduction): 投影舍弃了 y 方向的分量──这是最简单的降维(Dimensionality reduction): 投影舍弃不关心的方向──

### 格拉姆施密特过程 (عملیات گرام-شمیدت)

این فرآیند به طور هر یک از گروه های خطی بدون ارتباط به عنوان استاندارد صحیح تبدیل می شود.

算法步骤:
1. 取第一个向量,进行归一化(طبيعت)
2. گرفتن دومین تار، ازش گرفتن در مورد رونمایی در اولین تار، دوباره جمع آوری
3.  در طول سوم، از آن در حال حاضر تمام طول و عرض در طول است، دوباره به عنوان یک
4. برای بقای محرکات

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

این نیز اصول داخلی تجزیه QR است. Q شامل استاندارد正交基, R 记录投影系数.
- 求解线性方程组,比高斯消元(گوسsian حذف) بیشتر مستحکم
- 计算特征值(Eigenvalue) ، یعنی QR 算法
- آخرین دو ضرب برگشت، این روش استاندارد عدد است

```figure
eigen-directions
```

## 动手实现(بنیادش کنید)

### 步骤 1: از صفر实现向量 ((وکتورها از نو، پایتون)

```python
class Vector:
    def __init__(self, components):
        self.components = list(components)
        self.dim = len(self.components)

    def __add__(self, other):
        return Vector([a + b for a, b in zip(self.components, other.components)])

    def __sub__(self, other):
        return Vector([a - b for a, b in zip(self.components, other.components)])

    def dot(self, other):
        return sum(a * b for a, b in zip(self.components, other.components))

    def magnitude(self):
        return sum(x**2 for x in self.components) ** 0.5

    def normalize(self):
        mag = self.magnitude()
        return Vector([x / mag for x in self.components])

    def cosine_similarity(self, other):
        return self.dot(other) / (self.magnitude() * other.magnitude())

    def __repr__(self):
        return f"Vector({self.components})"


a = Vector([1, 2, 3])
b = Vector([4, 5, 6])

print(f"a + b = {a + b}")
print(f"a · b = {a.dot(b)}")
print(f"|a| = {a.magnitude():.4f}")
print(f"cosine similarity = {a.cosine_similarity(b):.4f}")
```

### 步骤 2: از صفر实现矩阵 ((ماتریک از نو، پایتون)

```python
class Matrix:
    def __init__(self, rows):
        self.rows = [list(row) for row in rows]
        self.shape = (len(self.rows), len(self.rows[0]))

    def __matmul__(self, other):
        if isinstance(other, Vector):
            return Vector([
                sum(self.rows[i][j] * other.components[j] for j in range(self.shape[1]))
                for i in range(self.shape[0])
            ])
        rows = []
        for i in range(self.shape[0]):
            row = []
            for j in range(other.shape[1]):
                row.append(sum(
                    self.rows[i][k] * other.rows[k][j]
                    for k in range(self.shape[1])
                ))
            rows.append(row)
        return Matrix(rows)

    def transpose(self):
        return Matrix([
            [self.rows[j][i] for j in range(self.shape[0])]
            for i in range(self.shape[1])
        ])

    def __repr__(self):
        return f"Matrix({self.rows})"


rotation_90 = Matrix([[0, -1], [1, 0]])
point = Vector([3, 1])

rotated = rotation_90 @ point
print(f"Original: {point}")
print(f"Rotated 90°: {rotated}")
```

### مرحله 3: این عملیات برای چه مربوط به هوش مصنوعی است؟

```python
import random

random.seed(42)
weights = Matrix([[random.gauss(0, 0.1) for _ in range(3)] for _ in range(2)])
input_vector = Vector([1.0, 0.5, -0.3])

output = weights @ input_vector
print(f"Input (3D): {input_vector}")
print(f"Output (2D): {output}")
print("This is what a neural network layer does -- matrix multiplication.")
```

### 步骤 4: جولیا 版本(جولیا نسخه)

```julia
a = [1.0, 2.0, 3.0]
b = [4.0, 5.0, 6.0]

println("a + b = ", a + b)
println("a · b = ", a ⋅ b)       # Julia supports unicode operators
println("|a| = ", √(a ⋅ a))
println("cosine = ", (a ⋅ b) / (√(a ⋅ a) * √(b ⋅ b)))

# Matrix-vector multiplication
W = [0.1 -0.2 0.3; 0.4 0.5 -0.1]
x = [1.0, 0.5, -0.3]
println("Wx = ", W * x)
println("This is a neural network layer.")
```

### 步骤 5: از صفر实现线性无关判断与投影(استقلال خطی و پیش بینی از ابتدا، پایتون)

```python
def is_linearly_independent(vectors):
    n = len(vectors)
    dim = len(vectors[0].components)
    mat = Matrix([v.components[:] for v in vectors])
    rows = [row[:] for row in mat.rows]
    rank = 0
    for col in range(dim):
        pivot = None
        for row in range(rank, len(rows)):
            if abs(rows[row][col]) > 1e-10:
                pivot = row
                break
        if pivot is None:
            continue
        rows[rank], rows[pivot] = rows[pivot], rows[rank]
        scale = rows[rank][col]
        rows[rank] = [x / scale for x in rows[rank]]
        for row in range(len(rows)):
            if row != rank and abs(rows[row][col]) > 1e-10:
                factor = rows[row][col]
                rows[row] = [rows[row][j] - factor * rows[rank][j] for j in range(dim)]
        rank += 1
    return rank == n


def project(a, b):
    scalar = a.dot(b) / b.dot(b)
    return Vector([scalar * x for x in b.components])


def gram_schmidt(vectors):
    orthonormal = []
    for v in vectors:
        w = v
        for u in orthonormal:
            proj = project(w, u)
            w = w - proj
        if w.magnitude() < 1e-10:
            continue
        orthonormal.append(w.normalize())
    return orthonormal


v1 = Vector([1, 0, 0])
v2 = Vector([1, 1, 0])
v3 = Vector([1, 1, 1])
basis = gram_schmidt([v1, v2, v3])
for i, u in enumerate(basis):
    print(f"u{i+1} = {u}")
    print(f"  |u{i+1}| = {u.magnitude():.6f}")

print(f"u1 · u2 = {basis[0].dot(basis[1]):.6f}")
print(f"u1 · u3 = {basis[0].dot(basis[2]):.6f}")
print(f"u2 · u3 = {basis[1].dot(basis[2]):.6f}")
```

## 实际应用(استفاده کنید)

در زیر با استفاده از NumPy  انجام همان عملیات، این تنها روش معمول در عمل استفاده می شود:

```python
import numpy as np

a = np.array([1, 2, 3], dtype=float)
b = np.array([4, 5, 6], dtype=float)

print(f"a + b = {a + b}")
print(f"a · b = {np.dot(a, b)}")
print(f"|a| = {np.linalg.norm(a):.4f}")
print(f"cosine = {np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)):.4f}")

W = np.random.randn(2, 3) * 0.1
x = np.array([1.0, 0.5, -0.3])
print(f"Wx = {W @ x}")
```

### استفاده از NumPy 计算秩、投影和 QR 分解(درجات، پروژکتور و QR با NumPy)

```python
import numpy as np

A = np.array([[1, 2], [2, 4]])
print(f"Rank: {np.linalg.matrix_rank(A)}")

a = np.array([3, 4])
b = np.array([1, 0])
proj = (np.dot(a, b) / np.dot(b, b)) * b
print(f"Projection of {a} onto {b}: {proj}")

Q, R = np.linalg.qr(np.random.randn(3, 3))
print(f"Q is orthogonal: {np.allclose(Q @ Q.T, np.eye(3))}")
print(f"R is upper triangular: {np.allclose(R, np.triu(R))}")
```

### پیتورچ:张量支持自动微分(تسensor ها متری هستند با Autodiff)

```python
import torch

x = torch.randn(3, requires_grad=True)
y = torch.tensor([1.0, 0.0, 0.0])

similarity = torch.dot(x, y)
similarity.backward()

print(f"x = {x.data}")
print(f"y = {y.data}")
print(f"dot product = {similarity.item():.4f}")
print(f"d(dot)/dx = {x.grad}")
```

نقطه جمع x در درجه y است، PyTorch به طور خودکار این نتیجه را محاسبه کرد. تمام عملیات در شبکه عصبی بر این نوع عملیات بر اساس آن ساخته شده است، از جمله矩阵乘法、 نقطه جمع و طرح؛ اتوماتیک微分(Autodiff) در طول این عملیات دنبال درجه است.

شما تازه از صفر به دست آوردید NumPy یک خط کد را به طور کامل انجام می دهد، حالا شما نیز می دانید که مکانیسم پشت این خط کد است.

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-linear-algebra-tutor.md`: برای AI 助手 استفاده از کلمات راهنمایی، از طریق几何直觉讲授线性代数

## 概念关联(رابطات)

هر مفهوم در این کلاس می تواند با بخش های خاص هوش مصنوعی مدرن مطابقت داشته باشد:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

LoRA 尤其值一提──它将权重更新分解为低排矩阵,从而微调大语言模型──LoRA نه مستقیماً یک矩阵权重 4096x4096 را به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به طور مستقیم به عنوان یک مجموعه ای از 4096x4096 به عنوان یک مجموعه ای از 16M 个参数، به عنوان یک مجموعه ای از 16M 个参数.

## تمرینات

1. 实现 `Vector.angle_between(other)`, برگردد به نقطه بین دو قطر , به عنوان یک واحد
2. 创建二维缩矩阵,使 x 坐标变为两倍、y 坐标变为三倍,再将其作用于向量 [1, 1]
3. به 5                                                                                                                                                                                                                                                              
4. 验证格拉姆施密特过程的输出确实标准正交: هر دو تار نقطه جمع 0 ، هر تار شکل 1
5. 创建一个排为 2 的 3x3 矩阵,并用 `rank()`روش آزمایش و سپس توضیح دادن در مورد قطعات
6. به طور خلاصه [1, 2, 3] 投影 تا [1, 1, 1] بالا، نتیجه در几何上代表什么؟

### 提示(مسلحات)

**练习 1。**از`cosine_similarity`شروع کنید، مقدار عدد را بین -1 تا 1 محدود کنید، سپس با این خط و حرکت حرکت کنید و آرکیوتی را به زاویه تبدیل کنید.`Vector([1, 0])`با`Vector([0, 1])`نتیجه باید 90 باشد، وکتور و نتیجه خودش باید 0 باشد.

**练习 2。**دو عامل کوچک کردن را در کرج 2x2矩阵 قرار دهید، دو موقعیت دیگر را پر کنید 0٬٬ برای [1, 1] نتیجه محاسبه باید [2, 3]٬ باشد.

**练习 3。**計算 5 个向量两两之间 (共 10 对) 余弦相似度并保留最大值── ابتدا با درخشش خود با چرخه آزمایش خود، نتیجه باید 1 باشد──

**练习 4。**برای سه خطی بدون ارتباط`gram_schmidt`، بعدش به اندازه ي هر مقدار`dot`و هر مقدار`magnitude`استفاده از این نوع`1e-9`تفاوت ظرفیت برای مقایسه، زیرا فلوپینت های عملیاتی صفر دقیق را نمی دهند.

**练习 5。**让第三行或第三列等于前两行或前两列之和,使其中一个方向重复──`rank()`باید برگردیم به 2، در این زمان هر سطر به یک سطح از نقطه اول تبدیل می شود.

**练习 6。** محاسبه缩放因子 $\frac{a \cdot b}{b \cdot b}$و به طور معمول$b$، یا به طور مستقیم调用`project_onto` چک چک余项$a$减去投影后与 [1, 1, 1] 的点积是否为0──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 向量（Vector） | “一支箭头” | 表示 n 维空间中的点或方向的一列数字 |
| 矩阵（Matrix） | “一张数字表” | 将向量从一个空间映射到另一个空间的变换 |
| 点积（Dot product） | “相乘再相加” | 衡量两个向量方向一致程度的量，是相似性搜索的核心 |
| 嵌入（Embedding） | “某种 AI 魔法” | 表示词、图像或用户等对象含义的向量 |
| 线性无关（Linear independence） | “它们不重叠” | 向量组中没有任何一个向量可由其他向量线性组合得到 |
| 秩（Rank） | “有多少个维度” | 矩阵中线性无关列或行的数量 |
| 投影（Projection） | “影子” | 一个向量在另一个向量方向上的分量 |
| 基（Basis） | “坐标轴” | 张成空间所需的最小线性无关向量组 |
| 标准正交（Orthonormal） | “相互垂直的单位向量” | 向量两两垂直，且每个向量的长度均为 1 |

## 总结(تاریخ)

| 公式 | 含义 |
|------|------|
| $a \cdot b = \sum_i a_i b_i$ | 点积。衡量向量对齐程度，是注意力分数和余弦相似度的核心 |
| $\cos\theta = \frac{a \cdot b}{\lvert a\rvert \lvert b\rvert}$ | 向量间夹角。1 表示同向，0 表示正交 |
| $\lvert a\rvert = \sqrt{a \cdot a}$ | 向量的模长（长度） |
| $y = Ax, y_i = \sum_j A_{ij} x_j$ | 矩阵与向量乘积。神经网络每一层都会对每个输入执行此运算 |
| $\text{proj}_b a = \frac{a \cdot b}{b \cdot b} b$ | $a$ 在 $b$ 上的投影，即 $a$ 沿 $b$ 方向的分量 |
| $b^\perp = a - \text{proj}_b a$ | $a$ 垂直于 $b$ 的分量，用于格拉姆–施密特过程 |
| $\text{rank}(A) \leq \min(m,n)$ | 秩，线性无关列的数量，决定 $Ax = b$ 是否有解 |
| $\Delta W = BA$, $B$ 是 4096×16，$A$ 是 16×4096 | 低秩更新。LoRA 用两个秩为 16 的因子（131K 参数）替代 4096×4096 的更新（16M 参数） |
| 标准正交基：$\lvert v_i\rvert = 1, v_i \cdot v_j = 0$ | 稳定、可逆的变换，例如白化和 QR 分解 |
