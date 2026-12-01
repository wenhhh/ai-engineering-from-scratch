---
id: linear-algebra
title: 机器学习线性代数
code: LA
subtitle: 向量、矩阵变换、特征值、SVD 分解与 Ax = b 求解器。基于课程从零 Python 与 NumPy 实现。
hue: 230
sources: phases/01-math-foundations/01-linear-algebra-intuition, phases/01-math-foundations/02-vectors-matrices-operations, phases/01-math-foundations/03-matrix-transformations, phases/01-math-foundations/11-singular-value-decomposition, phases/01-math-foundations/17-linear-systems
source_hash: d0fc32de779910f0
---

## SVD：旋转、缩放、再旋转
type: architecture
from: phases/01-math-foundations/11-singular-value-decomposition/docs/en.md

```arch
node | x | 1,1 | 输入空间 | n 维
node | vt | 2,1 | V^T | 旋转
node | sig | 3,1 | Sigma | 按 sigma_i 缩放
node | u | 4,1 | U | 旋转
node | ata | 2,2 | A^T A | 特征向量为 V
node | aat | 3,2 | A A^T | 特征向量为 U
node | y | 4,2 | 输出空间 | m 维
edge | x | vt |
edge | vt | sig |
edge | sig | u |
edge | u | y |
edge | ata | vt | V
edge | aat | u | U
```

## 部分主元高斯消元法
type: flow
from: phases/01-math-foundations/17-linear-systems/docs/en.md, phases/01-math-foundations/17-linear-systems/code/linear_systems.py

1. **选主元**: 在第 k 列中找出第 k 行及以下绝对值最大的元素。
2. **换行**: 将该行与第 k 行交换；过小的主元会放大舍入误差。
3. **奇异检查**: 主元低于 `1e-12` 时抛出 `ValueError`。
4. **消元**: 对 k 下方每行 i 计算 m = A[i][k] / A[k][k]，减去 m 倍的第 k 行。
5. **回代**: 从最后一个方程开始向上逐个求解未知数。
6. **分解复用**: L 存消元乘子，U 为上三角阵，满足 PA = LU。

## NumPy 常用矩阵操作
type: task-table
from: phases/01-math-foundations/01-linear-algebra-intuition/docs/en.md, phases/01-math-foundations/02-vectors-matrices-operations/docs/en.md, phases/01-math-foundations/03-matrix-transformations/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md

| 任务 | 代码 |
|---|---|
| 向量点积与模长 | `np.dot(a, b)`, `np.linalg.norm(a)` |
| 矩阵乘法 | `A @ B` |
| 逐元素相乘 | `A * B` |
| 计算矩阵秩 | `np.linalg.matrix_rank(A)` |
| 特征值与特征向量 | `np.linalg.eig(A)` |
| 经济型 SVD 分解 | `np.linalg.svd(A, full_matrices=False)` |
| 最小二乘求解 | `np.linalg.lstsq(A, b, rcond=None)[0]` |
| QR 分解后验证正交性 | `np.allclose(Q @ Q.T, np.eye(3))` |

## 用 SVD 截断、压缩与求伪逆
type: annotated-code
lang: python
from: phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/code/svd.py

```python
U, S, Vt = np.linalg.svd(A, full_matrices=False)  # 奇异值 S 按降序排列
A_k = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]  # 最优秩-k 近似
compressed_size = k * (rows + cols + 1)  # 秩-k 近似的存储量
A_pinv = Vt.T @ np.diag(1.0 / S) @ U.T  # 伪逆，仅对非零奇异值取倒数
x_svd = A_pinv @ b  # 最小二乘解
x_pinv = np.linalg.pinv(A) @ b  # NumPy 内置等价求解
U, S, V = svd_from_scratch(A)  # 幂迭代加降维收缩实现
A_pinv = pseudoinverse_via_svd(A, tol=1e-10)  # 仅对大于 tol 的 s 取 1/s
```

## 从零求解线性方程组 Ax = b
type: annotated-code
lang: python
from: phases/01-math-foundations/17-linear-systems/docs/en.md, phases/01-math-foundations/17-linear-systems/code/linear_systems.py

```python
x = gaussian_elimination(A, b)  # 部分主元消元，O(n^3)
P, L, U = lu_decompose(A)  # PA = LU，只需付一次 O(n^3)
x = lu_solve(P, L, U, b)  # 每个新右端项 b 仅需 O(n^2)
L = cholesky(A)  # A = L L^T，仅适用于对称正定矩阵
x = cholesky_solve(L, b)  # 先前向代换再回代求解
w_ols = least_squares_normal(X, y)  # 求解正规方程 A^T A x = A^T b
w_ridge = ridge_regression(X, y, lam=1.0)  # 对角线加上 lam * np.eye(n)
x, iters = conjugate_gradient(A, b)  # SPD 迭代法，至多 n 次迭代
kappa = condition_number(A)  # S[0] / S[-1]，奇异矩阵为 inf
```

## 常见几何变换矩阵
type: command-table
from: phases/01-math-foundations/03-matrix-transformations/docs/en.md, phases/01-math-foundations/03-matrix-transformations/code/transformations.py

| 函数 | 变换矩阵与性质 |
|---|---|
| `rotation_2d(theta)` | [[c, -s], [s, c]]。保持距离不变，行列式 det = 1 |
| `scaling_2d(sx, sy)` | [[sx, 0], [0, sy]]。行列式 det = sx * sy |
| `shearing_2d(kx, ky)` | [[1, kx], [ky, 1]]。将矩形错切为平行四边形 |
| `reflection_y()` | [[-1, 0], [0, 1]]。翻转手性定向，det = -1 |
| `reflection_x()` | [[1, 0], [0, -1]]。行列式 det = -1 |
| `mat_mul(S, R)` | 先旋转再缩放；矩阵乘法顺序不可颠倒 |
| `eigenvalues_2x2(matrix)` | 特征方程的根；判别式小于 0 时为复数根 |
| `eigenvector_2x2(matrix, eigenvalue)` | 对应单个特征值的单位特征向量 |

## 核心公式
type: concepts
from: phases/01-math-foundations/01-linear-algebra-intuition/docs/en.md, phases/01-math-foundations/02-vectors-matrices-operations/docs/en.md, phases/01-math-foundations/03-matrix-transformations/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md

- **矩阵形状**: (m x n) @ (n x p) = (m x p)，内侧维度必须一致。
- **余弦夹角**: $\cos\theta = \frac{a \cdot b}{\lvert a\rvert \lvert b\rvert}$，1 表示同向，0 表示正交。
- **正交投影**: $\text{proj}_b a = \frac{a \cdot b}{b \cdot b} b$，投影残差垂直于 $b$。
- **特征方程**: $Av = \lambda v$，特征值为 $\det(A - \lambda I) = 0$ 的根。
- **2x2 特征值**: $\lambda^2 - (a+d)\lambda + (ad - bc) = 0$。
- **SVD 分解**: $A = U \Sigma V^T$ 且 $A v_i = \sigma_i u_i$，秩等于非零 $\sigma_i$ 的个数。
- **正规方程**: $A^T A x = A^T b$；岭回归在 $A^T A$ 上加 $\lambda I$。
- **条件数**: $\kappa = \sigma_{\max} / \sigma_{\min}$。

## 线性求解器选型
type: command-table
from: phases/01-math-foundations/17-linear-systems/docs/en.md

| 方法 | 适用条件与特性 |
|---|---|
| 高斯消元法 | 方阵且非奇异 A，复杂度 O(n^3)，适合单次求解 |
| LU 分解 | 同一系数矩阵 A 对应多个 b，每次新解 O(n^2) |
| QR 分解 | m >= n 的最小二乘问题，数值稳定性极佳 |
| Cholesky 分解 | 对称正定矩阵 A，速度比 LU 快一倍 |
| 正规方程 | 超定问题且列数 n 较小，线性回归常用 |
| SVD / 伪逆 | 秩亏矩阵 A，给出最小范数解 |
| 共轭梯度法 | 大型稀疏对称正定矩阵 A，迭代求解 |

## 关键数值与默认值
type: defaults
from: phases/01-math-foundations/01-linear-algebra-intuition/docs/en.md, phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/code/svd.py, phases/01-math-foundations/17-linear-systems/docs/en.md, phases/01-math-foundations/17-linear-systems/code/linear_systems.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `rank()` 判零阈值 | 1e-10 | 绝对值小于此数的奇异值视为零 |
| 消元主元阈值 | 1e-12 | 主元小于此数抛出 ValueError |
| `power_iteration` `num_iters` | 200 | 达到 `tol=1e-10` 时提前终止 |
| `conjugate_gradient` `tol` | 1e-10 | `max_iter` 默认等于矩阵维度 n |
| 安全条件数区间 | < 100 | 数值解保持高精度 |
| float64 无意义阈值 | 10^{16} | 矩阵在数值上已等效为奇异矩阵 |
| k=50 压缩后图像比例 | 14.6% | 相对原始 800 x 600 像素值存储量 |
| LoRA 秩 | 16 | 13.1 万参数，远小于全量 1600 万 |

## 故障排查
type: troubleshooting
from: phases/01-math-foundations/01-linear-algebra-intuition/docs/en.md, phases/01-math-foundations/02-vectors-matrices-operations/docs/en.md, phases/01-math-foundations/03-matrix-transformations/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 报形状不匹配错误 | 相乘矩阵内侧维度不一致 | 相乘前先写出每个矩阵的行列形状 |
| `inverse_2x2` 抛 ValueError | 行列式等于 0（不可逆） | 改用广义伪逆矩阵求解 |
| 报「Matrix is not positive definite」 | 矩阵 A 不满足对称正定 | 加上 lambda I 正则项，或改用 LU |
| 输入微扰导致权重剧烈摆动 | 特征共线性或矩阵秩亏 | 剔除共线特征或添加正则化 |
| 计算结果损失大量有效数字 | 条件数接近 10^k 会损失 k 位精度 | 添加正则化，或改用 QR / SVD |
| `np.linalg.eig(A.T @ A)` 精度差 | 构造 A^T A 会使条件数平方 | 直接在原矩阵上调用 `np.linalg.svd(A)` |
| 复合变换后点跑到了错误位置 | B @ A 表示先作用 A 再作用 B | 按作用顺序的逆序从右向左相乘 |
| Gram-Schmidt 点积不严格等于 0 | 浮点舍入误差所致 | 改用容差（如 1e-9）判等 |

## 问答
type: qa
from: phases/01-math-foundations/03-matrix-transformations/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md

- **为什么要用 LU 分解？** O(n^3) 的分解代价只需付一次，后续每换一个新右端项 b 只需 O(n^2)。
- **什么时候能用 Cholesky 分解？** 当矩阵对称正定时；只要 $\lambda > 0$，$X^T X + \lambda I$ 必然对称正定。
- **行列式告诉你什么信息？** 面积/体积缩放倍数：为 0 说明压扁了至少一个维度，为负说明翻转了空间定向。
- **为什么截断 SVD 是最优秩-k 近似？** 由 Eckart-Young 定理保证，其谱范数误差恰好等于 $\sigma_{k+1}$。
- **特征值大小如何决定系统稳定性？** 模长大于 1 随迭代爆炸，模长小于 1 则逐渐衰减归零。

## 实用技巧
type: tips
from: phases/01-math-foundations/01-linear-algebra-intuition/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md

- PCA 本质就是对中心化数据矩阵做 SVD，主成分就是右奇异向量 V。
- 每个主成分对应的解释方差等于 sigma_i^2 / (n-1)。
- 观察奇异值谱中明显的断崖缺口，只保留缺口之上即可有效去噪。
- 岭回归可将病态条件数改善为 $(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$。
- 当方程存在无穷多解时，伪逆给出欧几里得范数最小的唯一解。
- 正交初始化利用 QR 分解生成彼此正交归一的权重列向量。
