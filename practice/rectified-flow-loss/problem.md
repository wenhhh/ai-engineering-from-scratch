Rectified Flow 沿直线将样本从源分布移动到目标分布。神经网络在 $t$ 从 0 到 1 上学习一个速度场 $v(x, t)$，随后常微分方程（ODE）求解器沿着该速度场把源样本 $x_0$ 积分到目标样本。由于路径是直的，求解器只需极少步数即可完成采样，因此采样速度很快。

## Task

编写四个函数。其中 $x_0$ 是 $t = 0$ 处的源样本，$x_1$ 是 $t = 1$ 处的目标样本。

1. `interpolate(x0, x1, t)` 返回直线路径上的插值点：$x_t = (1 - t)\, x_0 + t\, x_1$。
2. `target_velocity(x0, x1)` 返回该路径的速度：$x_1 - x_0$。
3. `flow_matching_loss(velocity_fn, x0, x1, t)` 以浮点数返回流匹配损失：

$$\mathcal{L} = \frac{1}{B} \sum_{b=1}^{B} \left\lVert (x_1^{(b)} - x_0^{(b)}) - v\big(x_t^{(b)}, t^{(b)}\big) \right\rVert^2$$

平方范数在第一个维度之后的所有轴上求和。用整个批次一次性调用 `velocity_fn`：`velocity_fn(x_t, t)`。

4. `euler_sample(velocity_fn, x0, num_steps)` 用 $n$ = `num_steps` 个等长欧拉步将 $dx/dt = v(x, t)$ 从 $t = 0$ 积分到 $t = 1$。令 $\Delta t = 1 / n$，对 $k = 0, 1, \ldots, n - 1$ 依次执行：

$$x \leftarrow x + \Delta t \cdot v(x, k \Delta t)$$

在第 $k$ 步中，将 `t` 作为形状为 `(B,)`、每个元素均等于 $k \Delta t$ 的浮点数组传入。最后一步结束后返回 $x$。

**时间。** 在 `interpolate` 中，`t` 可以是单个浮点数，也可以是形状为 `(B,)` 的浮点数组；数组形式为每一行分配一个时间值，并在其余轴上进行广播。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `x0` | float array | `(B, ...)` | 源样本 |
| `x1` | float array | 与 `x0` 相同 | 目标样本，第 $b$ 行与 `x0` 的第 $b$ 行配对 |
| `t` | float or float array | 标量或 `(B,)` | 每行样本的时间，取值 0 到 1 |
| `velocity_fn` | function | | `velocity_fn(x, t)` 接收形状为 `(B, ...)` 的 `x` 和 `(B,)` 的 `t`，返回与 `x` 同形的数组 |
| `num_steps` | int | | 欧拉积分步数 |

- `interpolate` 和 `target_velocity` 返回与 `x0` 同形的浮点数组。
- `flow_matching_loss` 返回一个 Python 浮点数；在该函数中 `t` 始终是形状为 `(B,)` 的数组。
- `euler_sample` 返回与 `x0` 同形的浮点数组。

## Constraints

- `1 <= B <= 256` 且 `1 <= num_steps <= 1000`。
- `x0` 中可能包含整数，请以浮点精度进行计算。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
x0 = np.array([[0.0, 1.0], [2.0, -1.0]])
x1 = np.array([[1.0, 1.0], [0.0, 3.0]])
t = np.array([0.25, 0.5])
interpolate(x0, x1, t)
target_velocity(x0, x1)
flow_matching_loss(lambda x, t: 0.5 * x, x0, x1, t)
```

```text
[[0.25 1.  ]
 [1.   1.  ]]
[[ 1.  0.]
 [-2.  4.]]
9.7578125
```

```python
euler_sample(lambda x, t: x, np.array([[1.0]]), 4)
euler_sample(lambda x, t: np.ones_like(x) * t[:, None], np.array([[0.0]]), 4)
```

```text
[[2.44140625]]
[[0.375]]
```
