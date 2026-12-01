# 矩阵变换(تحولات المصفوفة)

> الموجة مثل آلة في مجال التجميع الفضائي. فهم كيف تعمل على كل نقطة. فهم التغير الكامل.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01–02 课（线性代数直觉、向量与矩阵运算）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 构造旋转(دورة) 缩放(اسكان) 剪切(剪切) و反射(الرد)矩阵,并将其应用于二维、三维点
- 通过矩阵乘法复合多变,并验证顺序会影响结果
- من خصائص المعدل ((معادلة الخصائص) الحصول على 2x2 矩阵的特征值 ((Eigenvalue) و特征向量 ((Eigenvector))
- 解释特征值为何能决定主成分分析(PCA) اتجاه、循环神经网络(RNN) استقرار وقطاع تجميع (((تجميع الطيف)

## مشكلة (المشكلة)

عندما تقرأ PCA ، سترى  طلب محيطات الخصائص في الموجة المتكافئة  ؛ عندما تقرأ استقرار النموذج ، سترى  تحقق من أن جميع قيمة الخصائص تكون أقل من 1 ؛ عندما تقرأ بيانات متزايدة ، سترى  تطبيقات تتدفق مع التدوير ;; إذا لم تفهم كيف تعمل الموجة على الفضاء في الجيميات ، فإن هذه القواعد صعبة الفهم.

المقياس ليس مجرد جدول رقمي ، بل هو أداة لتحريك الفضاء. المقياس المتحرك يجعل النقاط تتحول ، وتقليص موقع المقياس المتميز ، وتقطيع المقياس يجعلها متناحمة.

## 核心概念 (المفهوم)

### 用矩阵表示变换(تحولات كالمصفوفات)

كل تغيير خطي في الفضاء الثاني يمكن أن يكتب في 2x2 矩阵──矩阵 واضحة تخبرك، كيسقطر [1, 0] و [0, 1] 最终移到哪里, 其他 نقاط التغيير من هذا تحدد──

```mermaid
graph LR
    subgraph Before["标准基（Standard Basis）"]
        e1["e1 = [1, 0]（沿 x 轴）"]
        e2["e2 = [0, 1]（沿 y 轴）"]
    end
    subgraph Transform["矩阵 M"]
        M["M 的各列是变换后的基向量"]
    end
    subgraph After["经过变换 M"]
        e1p["e1' = 新的 x 方向基向量"]
        e2p["e2' = 新的 y 方向基向量"]
    end
    e1 --> M --> e1p
    e2 --> M --> e2p
```

### 旋转(التداول)

في 2维空间 中旋转$\theta$الزاوية، سوف تبقى المسافة مع الزاوية لا تتغير، مما يجعل كل نقطة تتحرك على طول المدير.

```mermaid
graph LR
    subgraph Before["旋转前"]
        A["A(2, 1)"]
        B["B(0, 2)"]
    end
    subgraph Rot["旋转 45 度（Rotation）"]
        R["R(θ) = [[cos θ, -sin θ], [sin θ, cos θ]]"]
    end
    subgraph After["旋转后"]
        Ap["A'(0.71, 2.12)"]
        Bp["B'(-1.41, 1.41)"]
    end
    A --> R --> Ap
    B --> R --> Bp
```

ثلاث أبعاد من الدوران حول محور ما، كل محور لديه معدات الدوران المقابلة:

```math
\begin{aligned}
R_z(\theta) &= \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} \quad \text{Rotate around z-axis (x-y plane spins, z stays)} \\[6pt]
R_x(\theta) &= \begin{bmatrix} 1 & 0 & 0 \\ 0 & \cos\theta & -\sin\theta \\ 0 & \sin\theta & \cos\theta \end{bmatrix} \quad \text{Rotate around x-axis (y-z plane spins, x stays)} \\[6pt]
R_y(\theta) &= \begin{bmatrix} \cos\theta & 0 & \sin\theta \\ 0 & 1 & 0 \\ -\sin\theta & 0 & \cos\theta \end{bmatrix} \quad \text{Rotate around y-axis (x-z plane spins, y stays)}
\end{aligned}
```

### 缩放(توسيع النطاق)

缩放沿每条坐标轴分别拉伸或压缩──

```mermaid
graph LR
    subgraph Before["缩放前"]
        A["A(2, 1)"]
        B["B(0, 2)"]
    end
    subgraph Scale["缩放（Scaling），sx=2, sy=0.5"]
        S["S = [[2, 0], [0, 0.5]]"]
    end
    subgraph After["缩放后"]
        Ap["A'(4, 0.5)"]
        Bp["B'(0, 1)"]
    end
    A --> S --> Ap
    B --> S --> Bp
```

### 剪切(قشرة)

剪切使一条坐标轴倾斜,另一条保持不变,将矩形变为平行四边形──

```mermaid
graph LR
    subgraph Before["剪切前"]
        A["A(1, 0)"]
        B["B(0, 1)"]
    end
    subgraph Shear["沿 x 剪切（Shear），k=1"]
        Sh["Shx = [[1, k], [0, 1]]"]
    end
    subgraph After["剪切后"]
        Ap["A(1, 0) 不变"]
        Bp["B'(1, 1) 发生偏移"]
    end
    A --> Sh --> Ap
    B --> Sh --> Bp
```

剪切矩阵:
- `Shx = [[1, k], [0, 1]]`يستخدم$x$偏移 $k \cdot y$
- `Shy = [[1, 0], [k, 1]]`يستخدم$y$偏移 $k \cdot x$

### 反射(التفكير)

ردّة نظرية حول محور أو محور مرئي

```mermaid
graph LR
    subgraph Before["反射前"]
        A["A(2, 1)"]
    end
    subgraph Reflect["关于 y 轴反射（Reflection）"]
        R["[[-1, 0], [0, 1]]"]
    end
    subgraph After["反射后"]
        Ap["A'(-2, 1)"]
    end
    A --> R --> Ap
```

ردّة فعل:
- حول و 轴反射:`[[-1, 0], [0, 1]]`
- حول x 轴反射:`[[1, 0], [0, -1]]`

### 复合:串联多个变换(تركيب: تحولات السلاسل)

أولا تطبيق تغيير A، مرة أخرى تطبيق B، يساوي ضربها في المصفوفة:`result = B @ A @ point`◊ التسلسل مهم جداً، التسلسل الاولى يختلف عن نتائج التسلسل الاولى

```mermaid
graph LR
    subgraph Path1["先旋转 90 度，再按 (2, 0.5) 缩放"]
        P1["(1, 0)"] -->|"旋转 90 度"| P2["(0, 1)"] -->|"缩放"| P3["(0, 0.5)"]
    end
```

复合矩阵:`S @ R = [[0, -2], [0.5, 0]]`

```mermaid
graph LR
    subgraph Path2["先按 (2, 0.5) 缩放，再旋转 90 度"]
        Q1["(1, 0)"] -->|"缩放"| Q2["(2, 0)"] -->|"旋转 90 度"| Q3["(0, 2)"]
    end
```

复合矩阵:`R @ S = [[0, -0.5], [2, 0]]`

结果不同,因为矩阵乘法不满足交换律 (التنقل)

### خصائص قيمة و خصائص حجم

معظم الطاقة التي تمر عبر الموجة تغير بعد تغيير الاتجاه.

```text
A @ v = lambda * v

v 是特征向量（变换后保留的方向）
lambda 是特征值（缩放倍数）

示例：A = | 2  1 |
             | 1  2 |

特征向量 [1, 1]，对应特征值 3：
  A @ [1,1] = [3, 3] = 3 * [1, 1]     （方向相同，放大 3 倍）

特征向量 [1, -1]，对应特征值 1：
  A @ [1,-1] = [1, -1] = 1 * [1, -1]  （方向相同，保持不变）
```

矩阵沿 [1, 1] 方向将空间拉伸为 3 倍,沿 [1, -1] 方向则保持不变──其他方向都是组合这两个方向──

### 特征分解(تكوين العضوية)

إذا كانت الموجة لديها$n$个线性无关特征向量، يمكن إجراء التقسيم على النحو التالي:

```text
A = V @ D @ V^(-1)

V = 各列为特征向量的矩阵
D = 由特征值组成的对角矩阵
V^(-1) = V 的逆矩阵

含义：旋转到特征向量坐标系，沿各轴缩放，再旋转回来。
```

### لماذا خصائص القيمة مهمة ((لماذا القيم الخاصة مهمة)

**主成分分析（PCA）。**协方差矩阵(مصفوفة المصفوفة المصفوفة) 的特征向量就是主成分(主成分), 特征值则表示各主成分包含多少方差──按特征值排序,保留前 $k$个,就完成降维(تخفيض الابعاد)

**稳定性（Stability）。**في النظام الدنامي والمنظومة الديناميكية) ، فإن قيمة الخصائص التي تصل إلى 1 ستجعل الناتج يتفجر، والتي تصل إلى 1 ستجعل الناتج يتجه نحو الاختفاء.

**谱方法（Spectral methods）。**图神经网络(شبكة العصبية الرسمية) باستخدام المصفوفات المجاورة(المصفوفات المجاورة) من قيمة الصفات، 谱聚类 باستخدام المصفوفات اللابراسية(اللابلاسيون) من قيمة الصفات.

### 行列式作为体积缩放因子 ((محدد كعامل تحديد حجم)

变换矩阵的行列式 (Determinant) يعبر عن مدى تراجعها على الجهاز الثاني أو الجهاز الثالث.

```text
det = 1:   面积保持不变（旋转）
det = 2:   面积变为两倍
det = 0:   空间压缩到更低维度（奇异）
det = -1:  面积不变，但定向翻转（反射）

| det(Rotation) | = 1        （始终如此）
| det(Scale sx, sy) | = sx * sy
| det(Shear) | = 1           （面积不变）
| det(Reflection) | = -1     （定向翻转）
```

```figure
matrix-transform
```

## 动手实现(بنيها)

### الخطوة 1: من الصفر لتحقيق التغييرات الموجة

```python
import math

def rotation_2d(theta):
    c, s = math.cos(theta), math.sin(theta)
    return [[c, -s], [s, c]]

def scaling_2d(sx, sy):
    return [[sx, 0], [0, sy]]

def shearing_2d(kx, ky):
    return [[1, kx], [ky, 1]]

def reflection_x():
    return [[1, 0], [0, -1]]

def reflection_y():
    return [[-1, 0], [0, 1]]

def mat_vec_mul(matrix, vector):
    return [
        sum(matrix[i][j] * vector[j] for j in range(len(vector)))
        for i in range(len(matrix))
    ]

def mat_mul(a, b):
    rows_a, cols_b = len(a), len(b[0])
    cols_a = len(a[0])
    return [
        [sum(a[i][k] * b[k][j] for k in range(cols_a)) for j in range(cols_b)]
        for i in range(rows_a)
    ]

point = [1.0, 0.0]
angle = math.pi / 4

rotated = mat_vec_mul(rotation_2d(angle), point)
print(f"Rotate (1,0) by 45 deg: ({rotated[0]:.4f}, {rotated[1]:.4f})")

scaled = mat_vec_mul(scaling_2d(2, 3), [1.0, 1.0])
print(f"Scale (1,1) by (2,3): ({scaled[0]:.1f}, {scaled[1]:.1f})")

sheared = mat_vec_mul(shearing_2d(1, 0), [1.0, 1.0])
print(f"Shear (1,1) kx=1: ({sheared[0]:.1f}, {sheared[1]:.1f})")

reflected = mat_vec_mul(reflection_y(), [2.0, 1.0])
print(f"Reflect (2,1) across y: ({reflected[0]:.1f}, {reflected[1]:.1f})")
```

### 步骤 2:变换的复合(تركيب التحويلات)

```python
R = rotation_2d(math.pi / 2)
S = scaling_2d(2, 0.5)

rotate_then_scale = mat_mul(S, R)
scale_then_rotate = mat_mul(R, S)

point = [1.0, 0.0]
result1 = mat_vec_mul(rotate_then_scale, point)
result2 = mat_vec_mul(scale_then_rotate, point)

print(f"Rotate 90 then scale: ({result1[0]:.2f}, {result1[1]:.2f})")
print(f"Scale then rotate 90: ({result2[0]:.2f}, {result2[1]:.2f})")
print(f"Same? {result1 == result2}")
```

### 步骤 3: من صفر حساب خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص خص

لـ 2 × 2 ركن`[[a, b], [c, d]]`, قيمة الخصائص هي معادلة الخصائص$\lambda^2 - (a+d)\lambda + (ad - bc) = 0$-حلاً

```python
def eigenvalues_2x2(matrix):
    a, b = matrix[0]
    c, d = matrix[1]
    trace = a + d
    det = a * d - b * c
    discriminant = trace ** 2 - 4 * det
    if discriminant < 0:
        real = trace / 2
        imag = (-discriminant) ** 0.5 / 2
        return (complex(real, imag), complex(real, -imag))
    sqrt_disc = discriminant ** 0.5
    return ((trace + sqrt_disc) / 2, (trace - sqrt_disc) / 2)

def eigenvector_2x2(matrix, eigenvalue):
    a, b = matrix[0]
    c, d = matrix[1]
    if abs(b) > 1e-10:
        v = [b, eigenvalue - a]
    elif abs(c) > 1e-10:
        v = [eigenvalue - d, c]
    else:
        if abs(a - eigenvalue) < 1e-10:
            v = [1, 0]
        else:
            v = [0, 1]
    mag = (v[0] ** 2 + v[1] ** 2) ** 0.5
    return [v[0] / mag, v[1] / mag]

A = [[2, 1], [1, 2]]
vals = eigenvalues_2x2(A)
print(f"Matrix: {A}")
print(f"Eigenvalues: {vals[0]:.4f}, {vals[1]:.4f}")

for val in vals:
    vec = eigenvector_2x2(A, val)
    result = mat_vec_mul(A, vec)
    scaled = [val * vec[0], val * vec[1]]
    print(f"  lambda={val:.1f}, v={[round(x,4) for x in vec]}")
    print(f"    A@v = {[round(x,4) for x in result]}")
    print(f"    l*v = {[round(x,4) for x in scaled]}")
```

### 步骤 4:行列式作为体积缩放因子 ((محدد كعامل تحديد حجم المقياس)

```python
def det_2x2(matrix):
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]

print(f"det(rotation 45) = {det_2x2(rotation_2d(math.pi/4)):.4f}")
print(f"det(scale 2,3)   = {det_2x2(scaling_2d(2, 3)):.1f}")
print(f"det(shear kx=1)  = {det_2x2(shearing_2d(1, 0)):.1f}")
print(f"det(reflect y)   = {det_2x2(reflection_y()):.1f}")

singular = [[1, 2], [2, 4]]
print(f"det(singular)     = {det_2x2(singular):.1f}")
print("Singular: columns are proportional, space collapses to a line.")
```

## 实际应用(استعمل ذلك)

عدد العمليات التي تمت إنجازها من خلال تحسين العمليات المذكورة أعلاه.

```python
import numpy as np

theta = np.pi / 4
R = np.array([[np.cos(theta), -np.sin(theta)],
              [np.sin(theta),  np.cos(theta)]])

point = np.array([1.0, 0.0])
print(f"Rotate (1,0) by 45 deg: {R @ point}")

S = np.diag([2.0, 3.0])
composed = S @ R
print(f"Scale(2,3) after Rotate(45): {composed @ point}")

A = np.array([[2, 1], [1, 2]], dtype=float)
eigenvalues, eigenvectors = np.linalg.eig(A)
print(f"\nEigenvalues: {eigenvalues}")
print(f"Eigenvectors (columns):\n{eigenvectors}")

for i in range(len(eigenvalues)):
    v = eigenvectors[:, i]
    lam = eigenvalues[i]
    print(f"  A @ v{i} = {A @ v}, lambda * v{i} = {lam * v}")

print(f"\ndet(R) = {np.linalg.det(R):.4f}")
print(f"det(S) = {np.linalg.det(S):.1f}")

B = np.array([[3, 1], [0, 2]], dtype=float)
vals, vecs = np.linalg.eig(B)
D = np.diag(vals)
V = vecs
reconstructed = V @ D @ np.linalg.inv(V)
print(f"\nEigendecomposition A = V @ D @ V^-1:")
print(f"Original:\n{B}")
print(f"Reconstructed:\n{reconstructed}")
```

### استخدام NumPy  إجراء ثلاثية الأبعاد الدوران مع NumPy)

```python
def rotation_3d_z(theta):
    c, s = np.cos(theta), np.sin(theta)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def rotation_3d_x(theta):
    c, s = np.cos(theta), np.sin(theta)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])

point_3d = np.array([1.0, 0.0, 0.0])
rotated_z = rotation_3d_z(np.pi / 2) @ point_3d
rotated_x = rotation_3d_x(np.pi / 2) @ point_3d

print(f"\n3D point: {point_3d}")
print(f"Rotate 90 around z: {np.round(rotated_z, 4)}")
print(f"Rotate 90 around x: {np.round(rotated_x, 4)}")
```

## 交付成果(شحن ذلك)

يُعد هذا الدراسة في المرحلة الثانية من تحليل الوزن في PCA و شبكة العصبية أساسًا جغرافيًا.

## 练习(تمارين)

1. للوحدة الصبغة التطبيقات التدوير والتوسع والقطع، أربعة نقاط على مقياس مختلفة ل [0,0]、[1,0]、[1,1]、[0,1]。 طبع كل نقطة على مقياس التدوير بعد التغيير،并验证旋转保持顶点间距离不变──

2. استخدام خصائص المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل

3. 复合三个变换:旋转 30 度、按 [1.5, 0.8] 缩放、以 kx=0.3 剪切──将复合变换应用于沿周排列的8个点,打印变换前后的坐标──计算复合矩阵的行列式,验证其等于各矩阵行列式的乘积──

### 提示(معلومات)

**练习 1。**استخدام `mat_vec_mul`ستعمل`rotation_2d`.`scaling_2d`和 `shearing_2d`تُستخدم بشكل مُختلف لكل نقطة. لتحويل التغييرات، تُعدّل بشكل مُختلف 4 أطرٍ من طول الخط الأوّل، و 2 أطرٍ من طول الخط الأوّل، يجب أن يبقى كلّ شيء ثابتًا.

**练习 2。**写出特征方程 $\lambda^2 - (\text{trace})\lambda + \det = 0$وطلب الحل. تحقق ان اثنين من الجذور و هل تساوي الامتثال 7)`eigenvalues_2x2`和 `np.linalg.eigvals`النتائج مقارنة

**练习 3。**构建 these三个矩阵 剪切使用 `shearing_2d(0.3, 0)`), حسب التطبيقات`mat_mul`相乘,并将结果应用于 8 个点 $(\cos\theta, \sin\theta)$ حركة المدوار والقطع هي 1، لذلك المجموعة المختلفة من المصفوفة`det_2x2`يجب أن يكون مثل$1.5 \times 0.8 = 1.2$.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 旋转矩阵（Rotation matrix） | “把东西转动” | 使点沿圆弧移动、保持距离与角度不变的正交矩阵，行列式始终为 1。 |
| 缩放矩阵（Scaling matrix） | “把东西放大” | 沿各轴独立拉伸或压缩的对角矩阵，行列式等于缩放因子的乘积。 |
| 剪切矩阵（Shearing matrix） | “让东西倾斜” | 让一个坐标按另一个坐标成比例偏移，使矩形变为平行四边形的矩阵，行列式为 1。 |
| 反射（Reflection） | “镜像翻转” | 将空间关于某条轴或某个平面翻转的矩阵，行列式为 -1。 |
| 复合（Composition） | “做两件事” | 通过变换矩阵相乘串联操作，顺序重要：B @ A 表示先应用 A，再应用 B。 |
| 特征向量（Eigenvector） | “特殊方向” | 矩阵只会缩放、不使其旋转的方向，体现变换的特征。 |
| 特征值（Eigenvalue） | “拉伸多少” | 矩阵缩放其特征向量的标量因子，可以为负数（翻转）或复数（旋转）。 |
| 特征分解（Eigendecomposition） | “拆开矩阵” | 将矩阵写成 $V D V^{-1}$，分离其基本缩放方向与缩放量。 |
| 行列式（Determinant） | “矩阵算出的一个数” | 变换对二维面积或三维体积的缩放因子，为零表示变换不可逆。 |
| 特征方程（Characteristic equation） | “特征值从哪里来” | $\det(A - \lambda I) = 0$，其多项式的根就是特征值。 |

## 延伸阅读(تعالي القراءة)

- [3Blue1Brown：线性变换（Linear Transformations）](https://www.3blue1brown.com/lessons/linear-transformations): مباشرة عرض矩阵 كيف يعيد تشكيل الفضاء
- [3Blue1Brown：特征向量与特征值（Eigenvectors and Eigenvalues）](https://www.3blue1brown.com/lessons/eigenvalues): من خلال الصورة شرح الخصائص الجيغرافية للمعدل
- [MIT 18.06 第 21 讲：特征值与特征向量（Eigenvalues and Eigenvectors）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/): رواية كلاسيكية غيلبرت غرانغ
