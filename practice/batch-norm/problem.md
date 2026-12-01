批归一化（Batch Normalization）会在小批量的样本维度上对每个特征进行归一化，随后用两个可学习向量对每个特征做缩放和平移。在训练模式下，它使用当前批次的统计量并更新滑动平均值；在推理模式下，它只使用滑动平均值。你需要编写两种模式的前向传播以及训练模式的反向传播。

## Task

编写两个函数。

1. `batchnorm_forward(x, gamma, beta, running_mean, running_var, momentum=0.1, eps=1e-5, training=True)` 返回 `(out, cache, new_running_mean, new_running_var)`。
2. `batchnorm_backward(grad_output, cache)` 返回 `(dx, dgamma, dbeta)`。

在训练模式下，对包含 $N$ 行的批次中的每个特征列 $j$ 计算：

$$\mu_j = \frac{1}{N} \sum_i x_{ij}, \quad \sigma^2_j = \frac{1}{N} \sum_i (x_{ij} - \mu_j)^2$$

$$\hat{x}_{ij} = \frac{x_{ij} - \mu_j}{\sqrt{\sigma^2_j + \epsilon}}, \quad \text{out}_{ij} = \gamma_j \hat{x}_{ij} + \beta_j$$

这里的方差是有偏方差，分母为 $N$ 而非 $N - 1$。滑动统计量同样使用该有偏方差：

$$\text{new mean} = (1 - m) \cdot \text{running mean} + m \cdot \mu, \quad \text{new var} = (1 - m) \cdot \text{running var} + m \cdot \sigma^2$$

其中 $m$ 即为 `momentum`。

在推理模式（`training=False`）下，使用 `running_mean` 和 `running_var` 代替 $\mu$ 和 $\sigma^2$，并原样返回滑动统计量的副本。推理模式下的 `cache` 可以为 `None`。

`batchnorm_backward` 接收损失对 `out` 的梯度以及训练模式前向传播返回的 `cache`，返回损失对 `x`、`gamma` 和 `beta` 的梯度。梯度 `dx` 必须包含 `x` 对 $\mu$ 和 $\sigma^2$ 产生的影响。

`cache` 的结构可自行决定。测试只会将你前向传播返回的 `cache` 传入反向传播，而不会直接读取它的内部结构。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `x` | 浮点数组 | `(N, D)` | 输入批次，每行一个样本，每列一个特征 |
| `gamma` | 浮点数组 | `(D,)` | 每个特征的缩放参数 |
| `beta` | 浮点数组 | `(D,)` | 每个特征的平移参数 |
| `running_mean` | 浮点数组 | `(D,)` | 本次调用前的滑动均值 |
| `running_var` | 浮点数组 | `(D,)` | 本次调用前的滑动方差 |
| `momentum` | 浮点数 | | 批次统计量的权重，取值 0 到 1 |
| `eps` | 浮点数 | | 加在方差上置于根号内的微小常数 |
| `training` | 布尔值 | | `True` 表示训练模式，`False` 表示推理模式 |
| `grad_output` | 浮点数组 | `(N, D)` | 损失对 `out` 的梯度 |

- `batchnorm_forward` 返回元组 `(out, cache, new_running_mean, new_running_var)`。`out` 的形状为 `(N, D)`，两个滑动统计量数组的形状均为 `(D,)`。
- `batchnorm_backward` 返回元组 `(dx, dgamma, dbeta)`，形状分别为 `(N, D)`、`(D,)` 和 `(D,)`。

## Constraints

- `1 <= N <= 64` 且 `1 <= D <= 32`。
- 某一列可以是常数，此时其方差为 0。
- 不要原地修改任何输入数组。滑动统计量须返回新数组。
- 仅使用 NumPy。

## Examples

```python
x = np.array([[1.0, 2.0], [3.0, 6.0], [5.0, 10.0]])
gamma = np.array([1.0, 0.5])
beta = np.array([0.0, 1.0])
out, cache, mean, var = batchnorm_forward(x, gamma, beta, np.zeros(2), np.ones(2))
dx, dgamma, dbeta = batchnorm_backward(np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]]), cache)
```

```text
out
[[-1.22474258  0.38762785]
 [ 0.          1.        ]
 [ 1.22474258  1.61237215]]
mean
[0.3 0.6]
var
[1.16666667 1.96666667]
dx
[[ 0.20412376 -0.02551558]
 [-0.40824753  0.05103101]
 [ 0.20412376 -0.02551543]]
dgamma
[0.        1.2247443]
dbeta
[2. 2.]
```

```python
out, cache, mean, var = batchnorm_forward(np.array([[2.0, 4.0]]), gamma, beta, np.array([0.3, 0.6]), np.array([1.16666667, 1.96666667]), training=False)
```

```text
out
[[1.57388742 2.21222277]]
cache
None
```
