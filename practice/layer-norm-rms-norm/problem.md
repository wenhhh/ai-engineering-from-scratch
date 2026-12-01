Transformer 会在注意力块和前馈网络块之前对每个词元的向量进行归一化。LayerNorm 先将向量中心化再除以标准差；RMSNorm 则跳过中心化步骤，直接除以均方根。现代大语言模型普遍采用 RMSNorm，因为它的计算开销更低且效果相当。

## Task

编写两个函数。

1. `layer_norm(x, gamma, beta, eps=1e-5)` 返回 `x` 沿最后一个轴的 LayerNorm 结果。
2. `rms_norm(x, weight, eps=1e-6)` 返回 `x` 沿最后一个轴的 RMSNorm 结果。

对于沿最后一个轴长度为 $D$ 的每个向量 $x$：

$$\mu = \frac{1}{D} \sum_j x_j, \quad \sigma^2 = \frac{1}{D} \sum_j (x_j - \mu)^2, \quad \text{LayerNorm}(x)_j = \gamma_j \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} + \beta_j$$

$$\text{RMSNorm}(x)_j = w_j \frac{x_j}{\sqrt{\frac{1}{D} \sum_k x_k^2 + \epsilon}}$$

方差采用有偏方差，分母为 $D$ 而非 $D - 1$。两个函数中的 `eps` 都放在平方根内部。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `x` | float array | `(..., D)` | 待归一化的向量，前面可带零个或多个前置轴 |
| `gamma` | float array | `(D,)` | LayerNorm 每个特征的缩放系数 |
| `beta` | float array | `(D,)` | LayerNorm 每个特征的平移偏置 |
| `weight` | float array | `(D,)` | RMSNorm 每个特征的缩放权重 |
| `eps` | float | | 加在平方根内部的小常数 |

- 两个函数均返回与 `x` 形状相同的浮点数组。

## Constraints

- `x` 有 1 到 4 个轴，`1 <= D <= 1024`。
- 向量可以是常数向量或全零向量，输出不得包含 NaN。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
x = np.array([[1.0, 2.0, 3.0, 4.0], [2.0, -2.0, 0.0, 4.0]])
gamma = np.array([1.0, 1.0, 2.0, 0.5])
beta = np.array([0.0, 0.5, 0.0, -1.0])
layer_norm(x, gamma, beta)
```

```text
[[-1.34163542  0.05278819  0.89442361 -0.32918229]
 [ 0.44721315 -0.84163944 -0.8944263  -0.32918028]]
```

```python
rms_norm(x, gamma)
```

```text
[[ 0.36514835  0.73029669  2.19089008  0.73029669]
 [ 0.81649651 -0.81649651  0.          0.81649651]]
```
