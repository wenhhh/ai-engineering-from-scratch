# Evidence: cheatsheets/linear-algebra.md

缩写: P = phases/01-math-foundations. L01 = P/01-linear-algebra-intuition, L02 = P/02-vectors-matrices-operations, L03 = P/03-matrix-transformations, L11 = P/11-singular-value-decomposition, L17 = P/17-linear-systems. d = docs/en.md. L01/v = code/vectors.py, L03/t = code/transformations.py, L11/s = code/svd.py, L17/c = code/linear_systems.py.

## SVD：旋转、缩放、再旋转 (architecture, 7 nodes, 6 edges)
- 输入空间 n 维: L11/d:34, 40
- V^T 旋转: L11/d:34, 40
- Sigma 沿各轴按奇异值 sigma_i 缩放: L11/d:35, 57, 77-80
- U 旋转: L11/d:36, 41
- 输出空间 m 维: L11/d:36, 41
- A^T A 特征向量为 V: L11/d:121
- A A^T 特征向量为 U: L11/d:129
- 边顺序遵循 V^T、Sigma、U: L11/d:27, 44

## 部分主元高斯消元法 (flow, 6 steps)
1. 找第 k 列第 k 行及以下最大元素: L17/d:88
2. 与第 k 行交换，小主元放大舍入误差: L17/d:89, 118
3. 主元低于 1e-12 抛出 ValueError: L17/c:12-13
4. m = A[i][k] / A[k][k]，减去 m 倍第 k 行: L17/d:90-92
5. 从最后方程向上回代: L17/d:93
6. L 存乘子，U 为消元矩阵，PA = LU: L17/d:139, 163

## NumPy 常用矩阵操作 (task-table, 8 rows)
- np.dot(a, b) 与 np.linalg.norm(a): L01/d:374-375
- A @ B: L02/d:284
- A * B 逐元素相乘: L02/d:283
- np.linalg.matrix_rank(A): L01/d:389
- np.linalg.eig(A): L03/d:386
- np.linalg.svd(A, full_matrices=False): L11/d:426
- np.linalg.lstsq(A, b, rcond=None)[0]: L11/d:484
- np.allclose(Q @ Q.T, np.eye(3)): L01/d:396-397

## 用 SVD 截断、压缩与求伪逆 (annotated-code, 8 lines)
- np.linalg.svd(A, full_matrices=False) 降序排列: L11/d:62, 479
- U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :] 最优秩-k (Eckart-Young): L11/d:140, 440
- compressed_size = k * (rows + cols + 1): L11/d:451
- A_pinv = Vt.T @ S_inv @ U.T（S_inv = np.diag(1.0 / S)）: L11/d:480-481
- x_svd = A_pinv @ b 最小二乘: L11/d:299, 483
- x_pinv = np.linalg.pinv(A) @ b: L11/d:485
- svd_from_scratch(A) 用幂迭代与收缩返回 U, S, V: L11/d:368, L11/s:24, 59
- pseudoinverse_via_svd(A, tol=1e-10)，仅 s > tol 取 1/s: L11/s:77-80

## 从零求解线性方程组 Ax = b (annotated-code, 9 lines)
- gaussian_elimination(A, b)，O(n^3): L17/c:4, L17/d:114
- lu_decompose(A) 返回 P, L, U，PA = LU: L17/c:26, L17/d:163, 450
- lu_solve(P, L, U, b)，每次新 b 为 O(n^2): L17/c:47, L17/d:149, 161
- cholesky(A)，A = L L^T，仅 SPD: L17/c:62, L17/d:203
- cholesky_solve(L, b) 前向加回代: L17/c:79-90
- w_ols = least_squares_normal(X, y) 正规方程: L17/d:490-493, 529
- w_ridge = ridge_regression(X, y, lam=1.0)，lam * np.eye(n): L17/d:497, 536
- conjugate_gradient(A, b) 返回 x 与 k + 1，至多 n 步: L17/c:114-137, L17/d:343
- condition_number(A) 返回 S[0] / S[-1]，S[-1] < 1e-15 为 inf: L17/c:107-111

## 常见几何变换矩阵 (command-table, 8 rows)
- rotation_2d(theta) [[c, -s], [s, c]] 保距且 det 1: L03/d:240-242, 452
- scaling_2d(sx, sy)，det sx * sy: L03/d:244-245, 224
- shearing_2d(kx, ky) [[1, kx], [ky, 1]] 平行四边形: L03/d:100, 247-248
- reflection_y() [[-1, 0], [0, 1]]，det -1: L03/d:221, 253-254
- reflection_x() [[1, 0], [0, -1]]: L03/d:250-251, 455
- mat_mul(S, R) 先旋转再缩放: L03/d:292
- eigenvalues_2x2(matrix) 判别式小于 0 得复根: L03/d:306-318
- eigenvector_2x2(matrix, eigenvalue) 归一化: L03/d:322-335

## 核心公式 (concepts, 8 bullets)
- (m x n) @ (n x p) = (m x p): L02/d:56
- 余弦公式，1 同向，0 正交: L01/d:485
- 投影，残差垂直: L01/d:129, 488
- Av = lambda v，det(A - lambda I) = 0: L03/d:174, 461
- 2x2 特征方程: L03/d:306
- A = U Sigma V^T，A v_i = sigma_i u_i，秩等于非零奇异值个数: L11/d:52, 77, 544
- 正规方程，岭回归加 lambda I: L17/d:238, 276
- kappa = sigma_max / sigma_min: L17/d:318

## 线性求解器选型 (command-table, 7 rows)
- 高斯消元法: L17/d:372
- LU 分解: L17/d:373
- QR 分解: L17/d:374
- Cholesky 比 LU 快两倍: L17/d:215, 375
- 正规方程: L17/d:376
- SVD / 伪逆: L17/d:377
- 共轭梯度法: L17/d:378

## 关键数值与默认值 (defaults, 8 rows)
- rank() 判零 1e-10: L01/v:109-116
- 主元测试 1e-12 抛 ValueError: L17/c:12-13
- power_iteration num_iters=200, tol=1e-10: L11/s:4, 15-17
- conjugate_gradient tol=1e-10, max_iter = n: L17/c:114-117
- kappa < 100 安全: L17/d:333
- float64 下 kappa 近 10^{16} 无意义: L17/d:335
- k=50 占 800 x 600 的 14.6%: L11/d:176, 185
- LoRA 秩 16，131K 对比 16M 参数: L01/d:441

## 故障排查 (troubleshooting, 8 rows)
- 内侧维度不一致导致形状不匹配: L02/d:56-65, L02/d:331
- 行列式为 0 时 inverse_2x2 抛 ValueError: L02/d:215-216, 327
- "Matrix is not positive definite"，加 lambda I: L17/d:281, 479
- 共线特征导致权重不稳定: L01/d:89, L17/d:394
- kappa 近 10^k 损失 k 位数字，改用 QR 或 SVD: L17/d:334, 384
- eig(A.T @ A) 平方放大条件数，用 np.linalg.svd(A): L11/d:317, 332
- B @ A 先应用 A: L03/d:147, 456
- Gram-Schmidt 检查用 1e-9 等容差: L01/d:460

## 问答 (qa, 5 bullets)
- LU 一次 O(n^3)，每次求解 O(n^2): L17/d:161
- SPD 用 Cholesky，lambda > 0 时 X^T X + lambda I 为 SPD: L17/d:203, 281
- 行列式即面积缩放，0 压扁，-1 翻转: L03/d:215-221
- Eckart-Young 谱误差 sigma_{k+1}: L11/d:140, 149
- 特征值模长大于 1 爆炸，小于 1 归零: L03/d:209

## 实用技巧 (tips, 6 bullets)
- PCA 即中心化数据 SVD，主成分为 V: L11/d:336, 351
- 解释方差 sigma_i^2 / (n-1): L11/d:352
- 奇异值断崖之上保留用于去噪: L11/d:273-276
- 岭回归条件数公式: L17/d:337
- 伪逆给出最小范数解: L17/d:306-309
- 用 QR 做正交初始化: L17/d:390
