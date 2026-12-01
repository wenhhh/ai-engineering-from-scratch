Adam 为每个参数维护两个滑动平均值：梯度的均值，以及梯度平方的均值。它用前者除以后者的平方根，从而让每个参数拥有各自适应的步长。AdamW 在此基础上加入了不经过这两个滑动平均值的权重衰减。你需要将单步 Adam 更新实现为一个纯函数：接收旧状态并返回新状态。

## Task

编写两个函数。

1. `init_adam_state(params)` 返回初始状态：一个字典，其中 `"m"` 和 `"v"` 是与 `params` 形状相同的浮点零数组，`"t"` 等于整数 `0`。
2. `adam_step(params, grads, state, lr, beta1, beta2, epsilon, weight_decay)` 执行一次更新并返回 `(new_params, new_state)`。

单步更新按以下顺序计算：

$$t \leftarrow t + 1$$
$$m \leftarrow \beta_1 m + (1 - \beta_1) g, \qquad v \leftarrow \beta_2 v + (1 - \beta_2) g^2$$
$$\hat m = \frac{m}{1 - \beta_1^t}, \qquad \hat v = \frac{v}{1 - \beta_2^t}$$
$$\theta \leftarrow \theta (1 - \eta \lambda) - \eta \frac{\hat m}{\sqrt{\hat v} + \epsilon}$$

计数器在偏差校正之前递增，因此第一步使用 $t = 1$。所有运算均逐元素进行。权重衰减因子直接乘以旧参数，与课程代码中的 `AdamW` 类一致。当 `weight_decay = 0` 时，该步骤即为标准 Adam。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `params` | 浮点数组 | 任意形状 | 更新前的参数 $\theta$ |
| `grads` | 浮点数组 | 与 `params` 相同 | 梯度 $g$ |
| `state` | 字典 | | `"m"` 和 `"v"`：与 `params` 同形的浮点数组；`"t"`：整数，已执行的步数 |
| `lr` | 浮点数 | 标量 | 学习率 $\eta$，默认 `0.001` |
| `beta1` | 浮点数 | 标量 | 默认 `0.9` |
| `beta2` | 浮点数 | 标量 | 默认 `0.999` |
| `epsilon` | 浮点数 | 标量 | 默认 `1e-8`，加在平方根之后 |
| `weight_decay` | 浮点数 | 标量 | 解耦衰减系数 $\lambda$，默认 `0.0` |

- `adam_step` 返回一个元组。第一项是与 `params` 形状相同的浮点数组。第二项是一个包含 `"m"`、`"v"` 和 `"t"` 键的新字典。

## Constraints

- 数组最多包含 100 个元素。
- 不要原地修改 `params`、`grads` 或 `state` 中的数组。请返回新数组。
- 仅使用 NumPy。

## Examples

```python
params = np.array([1.0, -2.0, 0.5])
grads = np.array([0.1, -0.3, 2.0])
state = init_adam_state(params)
params, state = adam_step(params, grads, state, lr=0.1)
params
state
```

```text
array([ 0.90000001, -1.9       ,  0.4       ])
{'m': array([ 0.01, -0.03,  0.2 ]), 'v': array([1.e-05, 9.e-05, 4.e-03]), 't': 1}
```

```python
params, state = adam_step(params, np.array([0.2, 0.1, -1.0]), state, lr=0.1)
params
state
```

```text
array([ 0.80348181, -1.85997815,  0.3733663 ])
{'m': array([ 0.029, -0.017,  0.08 ]), 'v': array([4.999e-05, 9.991e-05, 4.996e-03]), 't': 2}
```

```python
params = np.array([1.0, -2.0, 0.5])
adam_step(params, np.array([0.1, -0.3, 2.0]), init_adam_state(params), lr=0.1, weight_decay=0.5)[0]
```

```text
array([ 0.85000001, -1.8       ,  0.375     ])
```
