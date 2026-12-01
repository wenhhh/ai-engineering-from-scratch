# 奇异值分解(单一值分解)

> 奇异值分解是线性代数的瑞士军刀. 每一个矩阵都能做SVD,每一个数据科学家都需要掌握它.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 通过代(功率反复) 实现奇异值分解(单元值分解,SVD),解释 $U$,我知道.$\Sigma$和 $V^T$的几何含义
- 应用截断SVD 压缩图像,并衡量压缩比与重建差异之间的关系
- 通过SVD 计算摩尔-罗斯 伪逆,求解超定最小二乘系统
- 将SVD与主成分分析 (主成分分析,PCA) 、推系统 (潜在因子) 和自然语言处理 (自然语言处理,NLP) 中的潜在语义分析联系起来

## 问题问题问题

你有一个1000x2000矩阵――它可能是用户电影评分,文档词项频率表,也可能是图像的像素值――你需要压缩,去噪音,发现隐藏结构,或用它来解答最小二乘系统――特征分解 (Eigendecomposition) 仅适用于方阵,即使是方阵,也必须拥有一组完整的线性无关特征向量――

适用于任意矩阵,任意形状、任意秩,没有额外条件――它将矩阵分解为三个因子,揭示矩阵如何在几何上作用于空间――它是线性代数中最普遍的、最有用的分解――

## 概念:概念

### 如何对SVD进行测量?

无论形状如何,每个矩阵都依次执行三种操作:旋转,缩放,旋转.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

给定任意矩阵$A$现在,SVD将把它分解成:
- $V^T$在输入空间中$n$维) 转向量
- $\Sigma$沿各轴缩放 (拉伸或压缩)
- $U$将结果转到输出空间$m$维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

现在,我们可以理解:把矩阵交给SVD,它告诉你:$V^T$旋转,再使用$\Sigma$拉伸成球,最后用$U$旋球──异值就是球各轴的长度──

### 完整分解 (完整分解)

对于形状为$m \times n$的矩阵$A$其他:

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

$U$的列称为左奇异向量 ((左单向量),$V$的列称为右奇异向量 (右单向量),$\Sigma$的对角元素被称为奇异值 (奇异值) .

### 左奇异向量、奇异值与右奇异向量 ((左单向量,单向值,右单向量)

每个SVD组成部分都有明确的几何含义.

**右奇异向量（$V$ 的列）：**构成输入空间$\mathbb{R}^n$标准正交基. 这些输入方向经过矩阵映射后,应对输出空间正交方向.

**奇异值（$\Sigma$ 的对角线）：**它们是缩小因子. 第一个奇异值告诉你,矩阵沿着第一个右奇异向量方向将向量拉伸多少.

**左奇异向量（$U$ 的列）：**构成输出空间$\mathbb{R}^m$标准正交基.第1个左异向量是第2个右异向量缩放后落入的输出方向.

它们之间的关系:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

这让你能够理解任意矩阵的作用.

### 外积形式 (外型产品形式)

现在,SVD可以写成为 1 的矩阵之和:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

这种形式是低排近似的基础. 每个增加一层结构:第一,捕捉最重要的模式,第二,捕捉第二,以此类推.截断这个和式,就能得到任意给定排下最佳近似.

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

### 与特征分解的关系 (与自身的组成关系)

染病与疾病的特征有着深厚的联系.$A$奇异的价值和奇异的量,直接来自$A^T A$和 $A A^T$特性值与特征向量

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

这一联系说明三点:
1. 奇异值始终为非负实数 (它们是正矩阵特征值的平方根)
2. 可以通过$A^T A$特殊的SVD算法会避免这一点.
3. 当 当$A$对于正确的半方阵时,SVD与特征分解是相同的.

### 截断SVD:低秩近似(缩SVD:低级近似)

埃卡特-年轻的米尔斯基 定理表明,只保留前$k$异价及应对向量,即可得到$A$最好的$\text{rank-}k$近似:对罗贝尼乌斯范数和谱范数均成立:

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

这不仅仅是不错的近似,而是可以证明的最佳排名.$k$几乎没有其他东西.$\text{rank-}k$矩阵比它更接近$A$,我知道.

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

留留前3个:$A_3$捕捉三个最大的奇异值――误差 = 剩余值($\sigma_4$到了$\sigma_8$

如果奇异值减速,更小.$k$如果衰退,矩阵就没有低排列结构.

### 使用SVD 压缩图像(图像压缩使用SVD)

灰度图像是像素强度矩阵――一张800x600 图像包含480,000个数值――SVD 让你使用更少的数值接近它――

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

关键在于:自然图像的奇异值通常会迅速衰退.前几种奇异值捕捉到整体结构,后面的捕捉细节和噪音.截至50时,图像往往看起来与原图几乎相同,但使用不到85%的存储空间.

### 推系统 (SVD)

让这种方法广为人知──你有一个用户电影评分阵容,其中大部分条目都缺失──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

想路是:评分矩阵具有低排列结构――用户的品味并非完全独立――少数潜在因素 (如动作片和剧情片,新片和老片,重思和重感官) 可以解释大多数偏好――

填补后评分矩阵做 SVD,将其分解为:
- $U$潜在因子空间中的用户图像
- $\Sigma$潜在因素的重要性
- $V^T$潜因子空间中的电影图片

用户对电影预测评分,是用户图片和电影图片的点积(以奇异值加权) 低排名近似填补缺失条目.

实践中会使用Simon Funk的增量SVD或交换最小二乘法 (ALS) 等能直接处理缺失数据的变体――但核心思想相同:通过SVD 分解潜在因子――

### 简单的语义分析 (中文)

潜在语义分析,也称潜在语义索引,将将SVD应用于词项文档矩阵。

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

LSA是从原始文本中捕捉语义相似性的最早成功的方法之一.它之所以有效,是因为近义词往往出现在相似文档中,SVD因此将它们归纳于相同的潜在维度.

### 为了减噪而使用SVD

含噪音数据的信号集中在最大的几个异值中,噪音分布在所有异值中.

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

这种方法用于信号处理,科学测量和数据清理. 只要矩阵受到加噪干扰,SVD的切断是一种理论上依据的信号与噪音分离方法.

### 通过SVD 计算伪逆 (通过SVD)

摩尔-罗斯 伪逆$A^+$将矩阵求逆推广到非方阵和奇异矩阵――SVD 让计算变得简单――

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

伪逆可求解最小二乘 (最小二乘) 问题──如果$Ax = b$没有精确解答,那么$x = A^+ b$就是最小二乘解$\lVert Ax - b \rVert$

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

### 数值稳定性优势 (数值稳定性优势)

计算$A^T A$的特征分解会使奇异值平方($A^T A$的特征值为$\sigma_i^2$,这会使条件数 (条件数) 平方,增加数值误差.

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

现代SVD 算法(Golub-Kahan 双对角化) 直处理 $A$从不构成$A^T A$应始终优先选择`np.linalg.svd(A)`没有什么.`np.linalg.eig(A.T @ A)`,我知道.

### 与PCA的联系(连接到PCA)

对于中心化数据做SVD. 这不是类比,而是完全相同的计算.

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

这意味着第十课程的降维知识,底层都是SVD──PCA是SVD在机器学习中最常见的应用──

```figure
svd-rank-reconstruction
```

## 动手实现(建立它)

### 第1步:用代从零实现SVD(第一步:使用功率代从零开始SVD)

想到的是:在$A^T A$(或 $A A^T$) 求最大奇异值及其向量.然后从矩阵中消灭这个分量,再重复求下一个奇异值.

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

### 第2步:测试并与NumPy比较(步骤2:测试和与NumPy比较)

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

### 第3步:图像压缩演示(步骤3:图像压缩演示)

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

### 第4步:去噪音 (步骤4:减少噪音)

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

### 第5步:伪逆 (第5步:伪逆)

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

## 实际应用 (使用它)

完整可运行演示位于`code/svd.py`◎运行它,查看SVD如何应用于图像压缩、推系统、潜在语义分析和去噪音──

```bash
python svd.py
```

`code/svd.jl`中的朱莉亚 版本使用朱莉亚 原生 `svd()`函数和 `LinearAlgebra`包演示相同的概念.

```bash
julia svd.jl
```

## 交付成果(发送它)

本课交付:
- `outputs/skill-svd.md`- 帮助判断真实项目中何时以及如何应用SVD的技能

## 练习(练习)

1. 不使用代,从零实现完整的SVD──改为对$A^T A$为了解体,得到了$V$与奇异值,再计算$U = A V \Sigma^{-1}$△与代版本及数Py 比较数值精度──

2. 加载真灰度图像 ((或将一张图转为灰度) △分别以排列1、5、10、25、50、100 压缩.

3. 构建一个微型推系统――创建一个部分条目已知10x8 用户电影评分矩阵,使用行平均值填补缺失条目――计算SVD,重建排列 3 近似――使用重建矩阵预测缺失评分,并验证预测是否合理――

4. 创建有3个合成主题的100x50 文档词项矩阵,每个主题有5个相关词项――加入噪音后应用 SVD,验证前3个奇异值远大于其余值――将文档投影到三维潜在空间,检查同一主题的文档是否聚在一起――

5. 生成一个纯净低排矩阵 (排 3,大小 50x40),加入不同强度的高音)$\sigma$对于每个噪音级别,将$k$从1扫描到40间,衡量纯矩阵重建差异,找到最佳截分排列.$k$随着噪音级别变化的曲线.

### 提示(提示)

**练习 1。**计算$A^T A$使用`np.linalg.eigh`求其特征值和特征向量,并按降序排序.$U \Sigma V^T$是否能重建$A$并与`svd_from_scratch`和 `np.linalg.svd`差距比较较.

**练习 2。**为每一个调用`truncated_svd`使用`reconstruct`重建图像,并使用 `compression_ratio(m, n, k)`计算存储量大小.随着排列增长,相对差异必须下降,第一个不再有明显的块状失真排列即为答案.

**练习 3。**标记缺失单元格,使用行平均值填充,然后使用`truncated_svd`和 `reconstruct`重建排列3 近似──接着评估结果:统计超出评分范围的预测数量,并打印已知单元格中最大变量──排列3 近似不保证这两种性质,因此如果需要有效评分,应将预测值切割到合法范围内──

**练习 4。**为每一个主题分配一组5个词项,并赋予高计数在属于该主题的文档中,然后加入小噪音――打印奇异值:前3个必须远大于第四个――然后根据主题的三维标记色,检查每个主题是否各自聚在一起.

**练习 5。**将纯矩阵构成为50x3随机矩阵和3x40随机矩阵的乘积,然后针对每个矩阵.$\sigma$加入噪音. 对每个.$k$将秩 $k$重建结果与纯净矩阵比较;低噪音时最佳$k$应接近3,高噪声时则应更小.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解SVD及其应用
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- 苏联的几何直觉
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- 美国数学学会提供的简单概述
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)关于SVD推算法的原始文章
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- 在NLP中最初的SVD应用
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- 了解SVD算法及其数值性质权力参考
