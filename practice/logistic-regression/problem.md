逻辑回归是在线性模型输出端加上 Sigmoid 函数的分类模型，输出表示属于类别 1 的概率，并通过二元交叉熵损失上的梯度下降进行训练。同样的损失函数与梯度形式也会出现在所有二分类神经网络分类器中。

## Task

编写四个函数。

1. `sigmoid(z)` 对 `z` 的每个元素返回 $\sigma(z) = 1 / (1 + e^{-z})$。
2. `compute_loss(X, y, w, b)` 返回模型 $p = \sigma(X w + b)$ 的平均二元交叉熵损失。
3. `compute_gradients(X, y, w, b)` 返回 `(dw, db)`，即该平均损失对 `w` 和 `b` 的梯度。
4. `fit(X, y, learning_rate, epochs)` 使用全批量梯度下降训练模型，并返回 `(w, b, loss_history)`。

单个样本的损失为 $-[y \log p + (1 - y) \log(1 - p)]$。令 $z = x \cdot w + b$，该值等价于 $\log(1 + e^z) - y z$。整体损失为 `n` 个样本的平均值。

梯度公式为 $dw = X^T (p - y) / n$ 以及 $db = \frac{1}{n} \sum_i (p_i - y_i)$。

`fit` 从全零向量 `w` 和 `b = 0.0` 开始。每个训练轮次依次执行以下步骤：

1. 在当前的 `w` 和 `b` 处计算 `(dw, db)`。
2. 沿梯度的反方向更新一步 `w` 和 `b`，步长为 `learning_rate` 乘以梯度。
3. 将新 `w` 和 `b` 对应的损失追加到 `loss_history`。

当 $|z|$ 较大时，`np.exp` 会发生溢出。Sigmoid 与损失计算必须对任意有限的 `z` 都准确无误，不要对概率值做截断（clip）。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `z` | float array | 任意形状 | `sigmoid` 的输入 |
| `X` | float array | `(n, d)` | 每行一个样本 |
| `y` | float array | `(n,)` | 每个样本的标签，取值为 0.0 或 1.0 |
| `w` | float array | `(d,)` | 权重 |
| `b` | float | 标量 | 偏置 |
| `learning_rate` | float | 标量 | 学习率步长 |
| `epochs` | int | 标量 | 梯度更新步数，大于或等于 0 |

- `sigmoid` 返回与 `z` 形状相同的浮点数组。
- `compute_loss` 返回一个 Python `float`。
- `compute_gradients` 返回形状为 `(d,)` 的浮点数组和一个 Python `float`。
- `fit` 返回形状为 `(d,)` 的浮点数组、一个 Python `float`，以及包含 `epochs` 个浮点数的列表。

## Constraints

- `1 <= n <= 1000` 且 `1 <= d <= 50`。
- `z` 可以是任意有限浮点数，包括 `1000.0` 和 `-1000.0` 等数值。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
sigmoid(np.array([-2.0, 0.0, 2.0, 1000.0, -1000.0]))
```

```text
[0.11920292 0.5        0.88079708 1.         0.        ]
```

```python
X = np.array([[1.0, 2.0], [2.0, 1.0], [3.0, 4.0], [4.0, 3.0]])
y = np.array([0.0, 0.0, 1.0, 1.0])
w = np.array([0.5, -0.25])
compute_loss(X, y, w, 0.1)
compute_gradients(X, y, w, 0.1)
```

```text
0.6545645625913818
(array([ 0.00990023, -0.07111509]), 0.1663330660944403)
```

```python
fit(X, y, 0.1, 3)
```

```text
(array([0.10335357, 0.10335357]), -0.016102386795294854, [0.6521696016041545, 0.6346023820290841, 0.6258174296603579])
```
