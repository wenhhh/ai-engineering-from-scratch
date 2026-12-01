## 提示 1

用 `losses[-1]` 读取最终损失，用 `losses[0]` 读取初始损失。`np.isfinite` 对 `inf` 和 `nan` 都返回 `False`。

## 提示 2

不要直接对最终损失数组调用 `np.argmin`。数组里的 `nan` 会让 `np.argmin` 直接返回 `nan` 所在的索引。请先过滤掉发散的运行。

## 提示 3

均方误差为 $\frac{1}{n} \lVert Xw - y \rVert^2$，其海森矩阵为 $\frac{2}{n} X^T X$。`np.linalg.eigvalsh` 可以返回对称矩阵的所有特征值。

## 提示 4

对于二次型损失，每步都会把沿每个特征向量方向的误差乘以 $1 - \eta \lambda$。只有当 $\lvert 1 - \eta \lambda_{max} \rvert < 1$（即 $\eta < 2 / \lambda_{max}$）时运行才稳定。
