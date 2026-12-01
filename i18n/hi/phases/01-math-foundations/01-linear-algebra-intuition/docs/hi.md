# 线性代数直觉(रेखीय बीजगणित अंतर्ज्ञान)

> एआई मॉडल जटिल लगता है, इसके नीचे की परतों को एक अलग रेंज में संचालित किया जाता है।

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- पायथन का उपयोग शून्य से वास्तविकता के लिए करें, जिसमें गुणा और गुणा शामिल हैं
- √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √
- 通过行化简 (रॉव)                                                                                                                                                                                                                                                          
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低排适配 (LoRA) 等 AI 应用联系起来

## 问题(प्रश्न)

 जब भी एक मशीन सीखने के ML) निबंध खोले जाते हैं, तो प्रथम पृष्ठ आमतौर पर वेट्यूम, रैंक, बिंदुओं और परिवर्तनों का सामना करता है।  जब कोई भी रैखिक तत्व प्रत्यक्ष रूप से दिखाई देता है, तो वे केवल प्रतीक हैं; इस प्रकार की सहजता के साथ, हम यह देख सकते हैं कि तंत्रिका नेटवर्क वास्तव में क्या कर रहा हैः बिंदुओं को अंतरिक्ष में स्थानांतरित करें

आपको गणितज्ञ बनने की आवश्यकता नहीं है, लेकिन इन गणितीय कार्यों के भौगोलिक अर्थों को समझने की आवश्यकता है, फिर से स्वयं को लेखन और कार्यान्वयन को प्राप्त करने के लिए।

## 核心概念 (कन्सेप्ट)

### 向量表示点,也表示方向(वेक्टर बिंदु (और दिशाएं) हैं

向量(वेक्टर) मूलतः एक पंक्ति संख्याएँ हैं। इसके अलावा, इन संख्याओं का विशिष्ट अर्थ हैः वे अंतरिक्ष में एक坐标 हैं।

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sqrt{3^2 + 2^2} = \sqrt{13}$, दिशा朝右上方──

एआई में लगभग सब कुछ वेटम्यूज का प्रयोग करता हैः
- एक शब्द → द्वारा 768 个数构成的向量,表示它在嵌入空间 (嵌入空间) में 含义
- एक张图像 → लाखों चित्रों के द्वारा निर्मित विमोट
- एक प्रयोगकर्ता → अपनी पसंद का भाव प्रदर्शित करें

### 矩阵表示变换(मैट्रिक्स परिवर्तन हैं)

矩阵(मात्रा) एक वेक्टर को दूसरे वेक्टर में बदल देगा, घूर्णन, संकुचन, विस्तार या परिकल्पना कर सकता है।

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

एआई में,矩阵就是模型 का मूल अभिव्यक्ति हैः
- तंत्र नेटवर्क वजन → इनपुट को आउटपुट में बदल देगा
- ध्यान शक्ति → निर्णय लें कि किस सामग्री पर ध्यान केंद्रित किया जाए
- 嵌入 → 将词映射到向量矩阵

### 点积衡量相似程度 (उत्पाद बिंदु माप समानता)

 दो वेक्टरों के बिंदुओं का गुण उनके समानता की डिग्री को दर्शा सकता है

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) इस प्रकार के संचालन के माध्यम से हैः

### 线性无关(रैखिक स्वतंत्रता)

यदि किसी समूह के वेक्टर में कोई भी वेक्टर दूसरे वेक्टर के रैखिक संयोजन में दर्शाया नहीं जा सकता है, तो यह समूह वेक्टर रैखिक नहीं है।$v_1, v_2, v_3$线性无关, वे张成三维空间; यदि उनमें से एक अन्य वेक्टरों द्वारा संश्लेषित हो, तो वे केवल एक समतल में张成

यह एआई के लिए मायने रखता हैः विशेषता रक्कम के वर्ग में होना चाहिए लाइनरहित। यदि दो विशेषताएं पूरी तरह से संबंधित हैं, अर्थात् लाइनरहित हैं, तो मॉडल अपने आप के प्रभावों को अलग नहीं कर सकता है। यह वापसी में बहु-सीखात्मकता पैदा करेगा।

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$和 $v_2$线性无关, कोई भी एक दूसरे के गुणन या 线性组合 नहीं है।$v_3 = 2 v_1 + v_2$, इसलिए $\lbrace v_1, v_2, v_3 \rbrace$ये तीनों वेक्टर xy समतल में स्थित हैं, चाहे वे किस प्रकार से संकलित हों, वे [0, 0, 1] प्राप्त नहीं कर सकते हैं।

डेटासेंटर में, यदि feature_3 = 2*feature_1 + feature_2, add feature_3 किसी भी नई जानकारी को मॉडल को नहीं देगा। इससे भी बदतर, यह सामान्य समीकरणों के लिए एक विशिष्ट रेंज को जोड़ देगा।

### 基与秩(आधार और रैंक)

基(Base)                                                                                                                                                                                                                                                            

三维空间的标准基为 {[1,0,0], [0,1,0], [0,0,1]}──不过,三维空间中任意三个线性无关向量都能构成一组有效的基──选择基,就是选择坐标系──

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若 $\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排名亏损 (रैंक-अवशिष्ट) 
- 方程组有无穷多个解,或无解
- 变换会丢失信息
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(प्रक्षेपण)

                 **a**投影到向量 **b**ऊपर, प्राप्त **a****b**方向上分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

शेष (अवशिष्ट)$(a - \mathop{\mathrm{proj}}_b(a))$$b$垂直──这种正交分解 (प्रत्यक्ष संक्षारण)  न्यूनतम द्विगुणात्मक  न्यूनतम वर्गों के फिट होने का आधार है

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (列空间) के दूरी, खोज का समाधान स्वयं एक बार प्रक्षेपण है
- मुख्य घटक विश्लेषण (PCA) डेटा को अधिकतम दिशा में अनुमानित करेगा
- ट्रांसफार्मर 中的注意力计算查询(उत्तरी) on键 (key) पर प्रक्षेपण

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

**示例：** $a = [3, 4]$,$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(आयामीयता में कमी): 投影舍弃了 y 方向的分量──

### 格拉姆施密特过程 (ग्राम-स्मिड्ट प्रक्रिया)

इस प्रक्रिया का अर्थ है कि प्रत्येक वेक्टर की लंबाई 1 है और किसी भी दो वेक्टर एक दूसरे के लिए लंबवत हैं।

算法步骤:
1. 取第一个向量,进行归一化(正常化)
2.  दूसरा वेक्टर ले लो, इसे पहले वेक्टर पर परोष के लिए घटाओ, पुनः पुनः एकीकरण
3.  तीसरा वेक्टर ले लो, इसे पहले के सभी वेक्टर पर प्रक्षेपण से घटाकर पुनः पुनः एकीकरण करें
4. शेष के लिए पुनरावृत्ति उपरोक्त चरण

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

यह भी QR 分解(QR विघटन) का आंतरिक सिद्धांत है।
- 求解线性方程组,比高斯消元(गॉसियन उन्मूलन) अधिक स्थिर
- 计算特征值(स्वमान) यानी QR 算法
- अंतिम दो गुणा लौटा, यह उसके मानक संख्यात्मक विधि है

```figure
eigen-directions
```

## 动手实现(यह निर्माण)

### 步骤 1: शून्य से实现向量 से ((नकली से वेक्टर, पायथन)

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

### 步骤 2: शून्य से实现矩阵 (पयथन)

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

### 步骤 3: ये运算为何与AI 有关(यह क्यों AI के लिए मायने रखता है)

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

### 步骤 4:जुलिया 版本(जुलिया संस्करण)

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

### 步骤 5: शून्य से实现线性无关判断与投影(रैखिक स्वतंत्रता और खरोंच से प्रोजेक्शन,पायथन)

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

## 实际应用(इसे उपयोग करें)

निम्नलिखित संख्याओं के साथ  उसी ऑपरेशन को पूरा करें, यह अभ्यास में आमतौर पर अपनाया जाने वाला तरीका हैः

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

### प्रयोग NumPy 计算秩、投影和 QR 分解(रैंक, प्रोजेक्शन, और QR के साथ NumPy)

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

### PyTorch:张量支持自动微分(टेंसर ऑटोडिफ के साथ वेक्टर हैं)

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

बिंदु से x की तरंग है y, PyTorch ने स्वचालित रूप से इस परिणाम की गणना की है। तंत्रिका नेटवर्क में सभी संचालन इस प्रकार के संचालन पर आधारित हैं, जिसमें矩阵乘法、点积和投影 शामिल हैं। स्वचालित微分(Autodiff) इन संचालनों के साथ-साथ तरंगों का पता लगाएगी।

आप अभी शून्य से ही NumPy को एक लाइन कोड द्वारा पूरा किया जा सकता है काम किया है, अब भी इस लाइन कोड के पीछे तंत्र को समझ में आया है।

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-linear-algebra-tutor.md`: के लिए AI 助手 उपयोग के लिए टिप्पणियाँ, के माध्यम से几何直觉讲授线性代数

## 概念关联(कनेक्शन)

इस वर्ग की प्रत्येक अवधारणा आधुनिक एआई के विशिष्ट पहलुओं से निपटने में सक्षम हैः

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

लोरा विशेष रूप से एक बात का ध्यान रखना चाहिए। यह एक कम रेंज रेंज में विभाजित होगा, जिससे यह भाषा मॉडल को छोटा कर सकता है। लोरा एक 4096x4096 के वजन रेंज को सीधे अपडेट नहीं करता है, यानी 16M के दो रेंजों को अपडेट करता है, जो 4096x16 और 16x4096 के हैं।

## 练习(अनुশীলन)

1. 实现 `Vector.angle_between(other)`, दो खण्डों के बीच के कोण, इकाई के लिए वापस
2. 创建二维缩矩阵,使 x 坐标变为两倍、y 坐标变为三倍,再将其作用于向量 [1, 1]
3.  5  समान शब्द के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के समान  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर  के बराबर 
4. 验证格拉姆施密特过程的输出确实标准正交:任意两个向量的点积为0,每个向量的模长为1
5. 创建一个排为 2 的 3x3 矩阵,并用 `rank()`方法验证, फिर व्याख्या उसके क्रम में आयाम张成何几何对象
6. [1, 2, 3] पर अनुमान लगाकर [1, 1, 1] ऊपर, परिणाम में क्या प्रतिनिधित्व करता है?

### 提示(सूझाव)

**练习 1。**से `cosine_similarity`入手, 数值 को -1 से 1 के बीच सीमित करें, फिर 反余弦并将弧度转换为角──检查 `Vector([1, 0])``Vector([0, 1])`इसका परिणाम 90 होना चाहिए, तरलता और इसके स्वयं के परिणाम 0 होना चाहिए।

**练习 2。**दो संकुचित कारक को 2x2 矩阵 के विरुद्धकोण रेखा पर रखा जाए, अन्य दो स्थान 0 ⋅ 1 ⋅ 1 ⋅ 2 ⋅ 3 ⋅ के लिए गणना परिणाम होना चाहिए।

**练习 3。**計算 5 个向量两两之间 (共 10 对) के余弦相似度并保留最大值── पहले向量与其自身测试循环, परिणाम 1── होना चाहिए।

**练习 4。**तीनों लाइनों के लिए कोई संबंध नहीं`gram_schmidt`, और फिर अलग से गणना प्रति प्रति भार मात्रा `dot`和 प्रत्येक के लिए मात्रा `magnitude` उपयोग जैसे `1e-9`तुलना करने के लिए क्षमता अंतर, क्योंकि浮点数运算 सटीक शून्य नहीं देता है।

**练习 5。**让第三行或第三列等于前两行或前两列之和,使其中一条方向重复──`rank()` 2 पर वापस आना होगा, इस समय प्रत्येक रेखा एक मूल बिंदु के साथ एक समतल में बदल जाएगी

**练习 6。**计算缩放因子 $\frac{a \cdot b}{b \cdot b}$और इसे गुणा करना$b$, या सीधे调用 `project_onto` जांच शेष $a$减去投影后与 [1, 1, 1] के अंक积为0么

## 关键术语(की शर्तें)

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

## 总结(संक्षेप)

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
