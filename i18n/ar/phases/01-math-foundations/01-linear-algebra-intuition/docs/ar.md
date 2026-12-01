# 线性代数直觉(الجهبر الخطى انطباع)

> النموذج يبدو معقدة، ودرجة السفلية غير مفتوحة.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- استخدام بايثون من صفر تحقيق النطاق والمدرجة، بما في ذلك اضافة نقطة جمع ومعدل مدرجة
- من منظور نظري تفسير النقطة                                                                                                                                                                                                                                                           
- 通過行化简(خفض القليل) الحكم一组向量的线性无关性(استقلال خطي)、秩(رمز) و基(أساس)
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低排适配 (LoRA) 等 AI 应用联系起来

## مشكلة (المشكلة)

عندما يفتح مقال دراسة الآلة، الصفحة الأولى عادة ما تظهر محيطات، وموجات، نقاط، وتغييرات. عندما يفتقر إلى الحدود العشرية، فهي مجرد علامات.

لست بحاجة لأن تصبح رياضياً، ولكن عليك أن تفهم المعنى الجغرافي لهذه الحسابات، و تكتبها بنفسك

## 核心概念 (المفهوم)

### 向量表示点,也表示方向 ((المتجهات هي النقاط (والاتجاهات))

إلى القدر ((مجهر) في الجودة هي سلسلة من الأرقام.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

               $\sqrt{3^2 + 2^2} = \sqrt{13}$, اتجاه إلى اليمين

تقريبا كل شيء في الذكاء الاصطناعي يستخدم النمو
- واحد كلمة → بواسطة 768 个数构成的向量,表示它在嵌入空间 (المساحة المضافة) 中的含义
- 张图像 → حجم الصور التي تشكل قيمة ملايين الصور
- واحد مستخدم → يظهر محركات أفضل

### المصفوفات هي التحولات)

المصفوفة) ستحول محور واحد إلى محور آخر، يمكن أن تقوم بتدوير أو تقليص أو تمديد أو إلقاء.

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

في الذكاء الاصطناعي، يمثل الميكروين جوهر النموذج:
- معدات النتائج
- توجهات النقاط → تحديد المصفوفات التي تتركز على المحتوى
- 嵌入 → 将词映射到向量的矩阵

### 点积衡量相似程度 ((مقاييس النقطة المنتجية)

يمكن أن يعكس نقطة النقطة من اثنين من المتجرين درجة التشابه بينهما.

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

محركات البحث ✓ نظام التوصيل والبحث زيادة إنتاج ✓

### 线性无关(استقلال خطي)

إذا كان في مجموعة من الجيوهات، لا يوجد أي قطر يمكن أن يتمثل في مجموعة حيوية من الجيوهات الأخرى، فإن هذه مجموعة من الجيوهات على الجيوهات لا علاقة لها.$v_1, v_2, v_3$线性无关,它们张成三维空间; إذا تم الحصول على واحدة منها من قبل مجموعة قطاعات أخرى, فهي فقط يمكن أن تكون张成平面.

هذا يعني أن: صفوف المصفوفات في المصفوفة يجب أن تكون ذاتية غير ذاتية. إذا كانت المصفوفات تتصل تماما، أي ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذاتية ذات

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$和 $v_2$لا علاقة لها، أي واحد ليس من المجموعات أو المجموعات الأخرى.$v_3 = 2 v_1 + v_2$، لذلك$\lbrace v_1, v_2, v_3 \rbrace$يُمكن الحصول على مجموعة من الوسائط ذات الصلة بالخط.

في مركز البيانات، إذا كان feature_3 = 2*feature_1 + feature_2, إضافة feature_3 لن يعطي النموذج أي معلومات جديدة.

### 基与秩(الأساس والرتب)

基(Base) هو الحد الأدنى من الحد الأدنى اللازم في الفضاء كله.

三维空间的标准基为 {[1,0,0], [0,1,0], [0,0,1]}──不过, 三维空间中任意三个线性无关向量都能构成一组有效的基──选择基,就是选择坐标系──

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若 $\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (معدل ناقص)
- المواصفات لديها العديد من الحلول، أو لا حلها
- 变换会丢失信息
- المواجهة لا يمكن العكس

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(موقع)

ستحرك**a**投影到向量 **b**上، الحصول على **a**في**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

残差 (بقية)$(a - \mathop{\mathrm{proj}}_b(a))$مع$b$垂直──这种正交分解(正方形分解) 是最小二乘拟合 (是最小二乘拟合) 是最小二平方配合的基础──

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (المساحة العمدة) من المسافة، والبحث عن الحل نفسه هو مجرد إلقاء واحد
- التحليل المكون الرئيسي (PCA) سوف تنظر إلى البيانات في أقصى اتجاه
- محول وسط الاهتمام حساب استفسارات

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

投影舍弃了 y 方向的分量──这是最简单的降维(حد من الابعاد): 投影舍弃不关心的方向──

### عملية (عملية (جرام-شميدت)

سيتم تحويل هذه العملية إلى مجموعة من القطاعات إلى المعايير الصارمة.

算法步骤:
1. 取第一个向量,进行归一化(طبيعية)
2. خذ محور ثانيه، خفضه على الانبعاثات على محور الأول، إعادة التجميع
3. خذ الثالثة، وقل من كل الصورة السابقة على الصورة، وإعادة التأثير
4. للقيام بقيادة الحجم

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

هذا هو أيضا المبدأ الداخلي لـ QR 分解(QR التفكك)
- 求解线性方程组,比高斯消元(القضاء على غوسيان) أكثر استقرارًا
- 计算特征值(Eigenvalue) ، أي قرو 算法
- الوصول إلى القيمة الثانية، هذا هو طريقة القيمة العددية المعيارية

```figure
eigen-directions
```

## 动手实现(بنيها)

### الخطوة 1: من الصفر لتحقيق النمو ((مقاطع من الصفر، Python)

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

### الخطوة الثانية: من الصفر لتحقيق الموجة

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

### الخطوة الثالثة: هذه الحسابات له علاقة بالذكاء الاصطناعي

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

### 步骤 4: جوليا 版本(جوليا نسخة)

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

### الخطوة 5: من الصفر لتحقيق الخطية لا علاقة لها بالتحكم والإلقاء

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

## 实际应用(استعمل ذلك)

وذلك هو الطريقة التي يتم استخدامها عادة في الممارسة:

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

### استخدام NumPy 计算秩、投影和 QR 分解(رمز، التنبؤ، و QR مع NumPy)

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

### (تنسورات هي متجهات ذات صلة)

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

نقطة تجمع على x من التسلسل هو y، PyTorch يحسب هذا النتيجة بشكل自动── جميع العمليات في شبكة العصبية مبنية على هذا النوع من العمليات، بما في ذلك矩阵乘法、 نقطة تجمع والإضافة؛ 

أنت فقط من الصفر تحقق NumPy خط من الكود على قادرة على الانتهاء من العمل، الآن فهم أيضا الآلية وراء هذا الخط من الكود.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-linear-algebra-tutor.md`: لـ AI مساعد استخدام نصيحة الكلمات ، من خلال几何直觉讲授线性代数

## 概念关联(الارتباطات)

كل مفهوم في هذا الدراسة يمكن أن يتعامل مع الجوانب المحددة من الذكاء الاصطناعي الحديث:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

لا يجدد لورا بشكل خاص على القدر الزمني، وذلك لتحديد النموذج اللغوي. لا يجدد لورا بشكل مباشر على حد سواء على حد سواء على حدة 4096x4096، أي 16M، بل يجدد على حد سواء على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة على حدة.

## 练习(تمارين)

1.  تحقيق `Vector.angle_between(other)`، عودة إلى الزاوية بين اثنين من القطاعات ، وحدة
2. 创建二维缩矩阵,使 x 坐标变为两倍、y 坐标变为三倍,再将其作用于向量 [1, 1]
3. عطينا 5                                                                                                                                                                                                                                                             
4. 验证格拉姆施密特过程的输出确实标准正交: نقطة أي اثنين من المترددات = 0، كل مترددات = 1
5. 创建一个排为 2 的 3x3 矩阵,并用 `rank()`方法验证, ثم تفسيرها
6. ستقوم النقطة [1, 2, 3]  الصور إلى [1, 1, 1] فوق، النتيجة في几何上 تمثل ماذا؟

### 提示(معلومات)

**练习 1。**من`cosine_similarity`入手, سوف تحدّد القيمة العددية بين -1 إلى 1 , ثم تأخذ ضيّقة السينور و سوف تحويل الموجة إلى زاوية.`Vector([1, 0])`مع`Vector([0, 1])`النتيجة يجب أن تكون 90، والقطر والنتيجة نفسها يجب أن تكون 0.

**练习 2。**وضع العوامل المكثفة الثنائية على خط الموجة المكثفة، والمقاعد الأخرى الثنائية ملأ 0♦ مقابل [1, 1] يجب أن تكون نتيجة الحساب [2, 3]♦

**练习 3。**計算 5 个向量两两之间 (共 10 对) 余弦相似度并保留最大值── استخدام ال向量 首次与其自身测试循环, 结果必须为 1──

**练习 4。**لثلاثة خطوط لا علاقة لها`gram_schmidt`ثم تحسب لكل حجم`dot`وكل واحد`magnitude`استخدام مثل`1e-9`مقارنة الفجوة، لأن عمليات تحليل النقاط العديدة لن توفر صفرًا دقيقًا.

**练习 5。**让第三行或第三列等于前两行或前两列之和,使其中一条方向重复──`rank()`يجب أن نعود إلى 2، في هذه الأوقات كل صفوف تُعد مسطحًا من النقطة الأصلية

**练习 6。** حسابات المعدلات $\frac{a \cdot b}{b \cdot b}$و سوف تكرر$b$أو مباشرةً`project_onto` إحصاء$a$هل نقطة تخفيض الصورة بعد [1, 1, 1] = 0

## 关键术语(شروط مفتاح)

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

## 总结(التالي)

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
