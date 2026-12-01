普通梯度下降仅沿当前梯度迈步。在狭长的山谷地形上，它会在两侧来回振荡，前进十分缓慢。动量法维护一个累加历史梯度的速度向量，使方向一致的分量不断累积放大，而来回振荡的分量相互抵消。你需要实现优化器课程中的动量更新规则，并用它最小化一个二次函数。

## Task

编写两个函数。

1. `momentum_step(params, grads, velocity, lr, beta)` 执行一次更新并返回 `(new_params, new_velocity)`。
2. `minimize_quadratic(A, b, x0, lr, beta, steps, nesterov)` 在二次函数 $f(x) = \frac{1}{2} x^T A x - b^T x$ 上运行 `steps` 次动量更新，并返回路径上的所有点。

请使用课程中的速度更新约定，不要用 $1 - \beta$ 对梯度做缩放：

$$v \leftarrow \beta v + g, \qquad \theta \leftarrow \theta - \eta v$$

参数更新使用的是更新后的新速度，而不是旧速度。

该二次函数的梯度为 $\nabla f(x) = A x - b$。初始速度为 0。当 `nesterov=False` 时，在当前点 $x$ 处计算梯度；当 `nesterov=True` 时，在前瞻点 $x - \eta \beta v$ 处计算梯度（其中 $v$ 是更新前的速度），随后对 $v$ 和 $x$ 执行同样的动量步更新。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `params` | float array | 任意形状 | 当前参数 |
| `grads` | float array | 与 `params` 相同 | 当前参数处的梯度 |
| `velocity` | float array | 与 `params` 相同 | 本步更新前的速度 |
| `lr` | float | 标量 | 学习率 $\eta$ |
| `beta` | float | 标量 | 动量系数 $\beta$，取值从 0 到小于 1 |
| `A` | float array | `(D, D)` | 对称正定矩阵 |
| `b` | float array | `(D,)` | 线性项向量 |
| `x0` | float array | `(D,)` | 起始点 |
| `steps` | int | 标量 | 更新步数，大于或等于 0 |
| `nesterov` | bool | 标量 | 是否使用前瞻梯度 |

- `momentum_step` 返回包含两个与 `params` 同形浮点数组的元组：新参数和新速度。
- `minimize_quadratic` 返回形状为 `(steps + 1, D)` 的浮点数组。第 0 行是 `x0`，第 `k` 行是第 `k` 次更新后的点。

## Constraints

- `1 <= D <= 10` 且 `0 <= steps <= 1000`。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
momentum_step(np.array([1.0, -2.0]), np.array([0.5, 0.5]), np.array([1.0, 0.0]), lr=0.1, beta=0.9)
```

```text
(array([ 0.86, -2.05]), array([1.4, 0.5]))
```

```python
A = np.array([[3.0, 0.0], [0.0, 1.0]])
b = np.array([3.0, -1.0])
minimize_quadratic(A, b, np.array([0.0, 0.0]), lr=0.1, beta=0.9, steps=3)
```

```text
[[ 0.     0.   ]
 [ 0.3   -0.1  ]
 [ 0.78  -0.28 ]
 [ 1.278 -0.514]]
```

```python
minimize_quadratic(A, b, np.array([0.0, 0.0]), lr=0.1, beta=0.9, steps=3, nesterov=True)
```

```text
[[ 0.       0.     ]
 [ 0.3     -0.1    ]
 [ 0.699   -0.271  ]
 [ 1.04067 -0.48241]]
```

该二次函数的最小值位于 $x = (1, -1)$。
