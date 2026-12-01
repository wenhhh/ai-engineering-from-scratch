线性回归将数值预测为特征的加权和加上偏置项。梯度下降用于寻找这组权重：它计算均方误差（MSE）的梯度并沿反方向迈出一小步，周而复始。课程后续的几乎所有模型都采用同样的训练循环。

## Task

编写四个函数。

1. `predict(X, w, b)` 为 `X` 的每一行返回预测值 $\hat{y} = Xw + b$。
2. `compute_cost(X, y, w, b)` 返回均方误差 $J = \frac{1}{n} \sum_i (\hat{y}_i - y_i)^2$。
3. `compute_gradients(X, y, w, b)` 返回元组 `(dw, db)`，其中 $dw = \frac{2}{n} X^\top (\hat{y} - y)$，$db = \frac{2}{n} \sum_i (\hat{y}_i - y_i)$。
4. `fit(X, y, learning_rate, epochs)` 执行批量梯度下降并返回 `(w, b, cost_history)`。

`fit` 的规则如下：

- 初始化 `w` 为全零向量，`b = 0.0`。
- 在每一轮（epoch）中，基于当前的 `w` 和 `b` 计算 `dw` 和 `db`，随后同时更新两者：$w \leftarrow w - \eta \, dw$ 且 $b \leftarrow b - \eta \, db$，其中 $\eta$ 为 `learning_rate`。
- 更新完成后，将新 `w` 和 `b` 对应的代价追加到 `cost_history`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `X` | 浮点数组 | `(n, d)` | 共 `n` 个样本，每行包含 `d` 个特征 |
| `y` | 浮点数组 | `(n,)` | 每个样本的目标值 |
| `w` | 浮点数组 | `(d,)` | 权重向量 |
| `b` | 浮点数 | 标量 | 偏置项 |
| `learning_rate` | 浮点数 | 标量 | 步长 $\eta$，0 或更大 |
| `epochs` | 整数 | 标量 | 更新轮数，0 或更大 |

- `predict` 返回形状为 `(n,)` 的浮点数组。
- `compute_cost` 返回 Python `float`。
- `compute_gradients` 返回元组：形状为 `(d,)` 的浮点数组 `dw` 和浮点数 `db`。
- `fit` 返回元组：形状为 `(d,)` 的浮点数组 `w`、浮点数 `b` 以及包含 `epochs` 个浮点数的列表。

## Constraints

- `1 <= n <= 1000` 且 `1 <= d <= 50`。
- `0 <= epochs <= 5000`。
- 不要原地修改输入数组。
- 仅使用 NumPy。不要在 `fit` 中使用 `np.linalg.lstsq` 等闭式解。

## Examples

```python
X = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([3.0, 5.0, 7.0, 9.0])
compute_cost(X, y, np.zeros(1), 0.0)
compute_gradients(X, y, np.zeros(1), 0.0)
```

```text
41.0
(array([-35.]), -12.0)
```

```python
w, b, cost_history = fit(X, y, 0.05, 500)
w, b, len(cost_history), cost_history[0]
```

```text
(array([2.00005173]), 0.9998479052895004, 500, 1.1287500000000006)
```

数据点落在直线 $y = 2x + 1$ 上，因此 `w` 逼近 2，`b` 逼近 1。
