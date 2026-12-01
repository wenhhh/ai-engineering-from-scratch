扩散模型学习如何去除噪声。在训练时，需要向干净数据中添加已知数量的高斯噪声。DDPM 通过一组微小噪声步长的调度表固定这一前向过程。你可以以闭式公式直接跳到任意步，也可以在已知干净数据时计算单步反向过程的精确后验分布。

## Task

编写三个函数。时间步从 0 开始：$t = 0, 1, \ldots, T - 1$。

1. `make_schedule(T, beta_start=1e-4, beta_end=0.02)` 返回 `(betas, alphas, alpha_bars)`。
2. `q_sample(x0, t, alpha_bars, noise)` 返回给定 $x_0$ 时 $x_t$ 的一个采样。
3. `posterior_mean_variance(x0, x_t, t, betas, alpha_bars)` 返回 $q(x_{t-1} \mid x_t, x_0)$ 的均值和方差。

**调度表。** beta 按线性变化：$\beta_t = \beta_{start} + (\beta_{end} - \beta_{start}) \cdot t / (T - 1)$。因此 $\beta_0 = \beta_{start}$ 且 $\beta_{T-1} = \beta_{end}$。接着 $\alpha_t = 1 - \beta_t$ 且 $\bar{\alpha}_t = \prod_{s=0}^{t} \alpha_s$。

**闭式采样。** 使用给定的噪声 $\epsilon$：

$$x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\, \epsilon$$

**后验分布。** 当 $t = 0$ 时定义 $\bar{\alpha}_{t-1} = 1$。则有：

$$\tilde{\mu}_t = \frac{\sqrt{\bar{\alpha}_{t-1}}\, \beta_t}{1 - \bar{\alpha}_t}\, x_0 + \frac{\sqrt{\alpha_t}\, (1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t}\, x_t, \qquad \tilde{\beta}_t = \frac{1 - \bar{\alpha}_{t-1}}{1 - \bar{\alpha}_t}\, \beta_t$$

**时间步。** `t` 可以是整数，也可以是形状为 `(B,)` 的整数数组。当 `t` 为数组时，批次中的第 `b` 个样本为 `x0[b]`，并使用时间步 `t[b]`；此时各系数需在第一维之后的所有轴上广播。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `T` | 整数 | | 总步数 |
| `beta_start`, `beta_end` | 浮点数 | | 首个与最后一个 beta |
| `x0` | 浮点数组 | `(B, ...)`，或当 `t` 为整数时为任意形状 | 干净数据 |
| `x_t` | 浮点数组 | 与 `x0` 相同 | 第 `t` 步的加噪数据 |
| `noise` | 浮点数组 | 与 `x0` 相同 | 高斯噪声 $\epsilon$ |
| `t` | 整数或整数数组 | 标量或 `(B,)` | 每个样本的时间步 |
| `betas`, `alpha_bars` | 浮点数组 | `(T,)` | 来自 `make_schedule` 的调度表 |

- `make_schedule` 返回三个形状为 `(T,)` 的浮点数组。
- `q_sample` 返回与 `x0` 形状相同的浮点数组。
- `posterior_mean_variance` 返回元组 `(mean, variance)`。`mean` 与 `x0` 形状相同；当 `t` 为整数时 `variance` 是浮点数，当 `t` 为数组时 `variance` 形状为 `(B, 1, ...)` 并可与 `x0` 广播。

## Constraints

- `2 <= T <= 1000` 且 `0 < beta_start < beta_end < 1`。
- `0 <= t <= T - 1`。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
betas, alphas, alpha_bars = make_schedule(5, 0.1, 0.5)
```

```text
betas      [0.1 0.2 0.3 0.4 0.5]
alphas     [0.9 0.8 0.7 0.6 0.5]
alpha_bars [0.9    0.72   0.504  0.3024 0.1512]
```

```python
x0 = np.array([1.0, -2.0])
noise = np.array([0.5, 0.5])
x_t = q_sample(x0, 2, alpha_bars, noise)
mean, variance = posterior_mean_variance(x0, x_t, 2, betas, alpha_bars)
```

```text
x_t      [ 1.06206591 -1.06772281]
mean     [ 1.01484497 -1.53073944]
variance 0.1693548387096774
```
