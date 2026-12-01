幂迭代法只通过矩阵乘法就能找出矩阵的主特征向量。把一个向量反复乘以该矩阵，向量就会逐渐转向绝对值最大的特征值所对应的特征向量。SVD 课程在 $A^T A$ 上使用幂迭代来逐个求取奇异值，PCA 则用它来寻找第一主成分。

## Task

编写两个函数。

1. `fix_sign(v)` 返回带有固定符号的 `v` 的副本。找出绝对值最大元素的索引；若存在并列，取最靠前的索引。若该元素为负，返回 `-v`；否则返回 `v` 的副本。
2. `power_iteration(M, v0, num_iters=200, tol=1e-10)` 返回 `M` 绝对值最大特征值对应的 `(eigenvalue, vector, iters)`。

在 `power_iteration` 中按以下步骤执行：

1. 令 $v = v_0 / \|v_0\|$。
2. 对 $k = 1, 2, \ldots,$ `num_iters` 循环：
   - 计算 $w = M v$。
   - 若 $\|w\| <$ `tol`，停止并返回 `(0.0, fix_sign(v), k)`。
   - 令 $v_{new} = w / \|w\|$。
   - 若 $|v_{new} \cdot v| > 1 -$ `tol`，令 $v = v_{new}$ 并停止。
   - 否则令 $v = v_{new}$。
3. `iters` 为停止时的 $k$ 值。若循环跑满未提前停止，`iters` 为 `num_iters`。
4. 特征值为最终 $v$ 对应的瑞利商 $v^T M v$。
5. 返回 `(eigenvalue, fix_sign(v), iters)`。

收敛判定使用点积的绝对值。负的主特征值会在每一步翻转 $v$ 的符号，但绝对值判定仍能正常触发停止。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `v` | float array | `(n,)` | 传入 `fix_sign` 的向量 |
| `M` | float array | `(n, n)` | 对称矩阵 |
| `v0` | float array | `(n,)` | 初始向量，非全零 |
| `num_iters` | int | 标量 | 最大迭代次数 |
| `tol` | float | 标量 | 两个停止条件的容差 |

- `fix_sign` 返回形状为 `(n,)` 的浮点数组。
- `power_iteration` 返回三元组：一个 Python `float`、一个长度为 1 的形状 `(n,)` 浮点数组，以及一个 `int`。

## Constraints

- `1 <= n <= 50` 且 `1 <= num_iters <= 5000`。
- `M` 是对称矩阵，其绝对值最大的特征值与次大特征值之间存在间隔。
- 不要修改输入数组。
- 仅使用 numpy。不要调用 `np.linalg.eig` 或 `np.linalg.eigh`。

## Examples

```python
fix_sign(np.array([0.1, -0.9, 0.3]))
```

```text
[-0.1  0.9 -0.3]
```

```python
M = np.array([[4.0, 1.0, 0.0], [1.0, 3.0, 1.0], [0.0, 1.0, 2.0]])
power_iteration(M, np.array([0.0, 0.0, -1.0]))
```

```text
(4.732050806909286, array([0.78866387, 0.57736154, 0.21133613]), 26)
```

```python
power_iteration(M, np.array([1.0, 1.0, 1.0]), num_iters=3)
```

```text
(4.71702331523475, array([0.73272722, 0.62549884, 0.26807093]), 3)
```

第二个示例中的初始向量为负方向，符号规则确保结果向量绝对值最大的分量为正。
