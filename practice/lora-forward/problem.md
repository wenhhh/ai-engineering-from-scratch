LoRA 在不改动原模型权重的情况下对大模型进行微调。它将线性层的权重 $W$ 冻结，并通过两个低秩矩阵 $A$ 和 $B$ 添加一条小规模的可训练旁路。训练完成后，你可以将该旁路合并进 $W$，使推理成本与基础模型完全相同。

## Task

编写三个函数。

1. `lora_forward(x, W, b, A, B, alpha)` 返回带有适配器的线性层输出。
2. `merge_lora(W, A, B, alpha)` 返回合并后的权重。
3. `count_trainable(in_features, out_features, rank)` 返回 $A$ 和 $B$ 中可训练参数的总数。

秩 $r$ 是 $A$ 的行数。该层的输出为

$$y = x W^T + b + \frac{\alpha}{r} \, x A^T B^T.$$

合并后的权重为 $W' = W + \frac{\alpha}{r} B A$。使用合并后的权重计算 $x W'^T + b$，结果与 `lora_forward` 的输出相等。

只有 $A$ 和 $B$ 参与训练。$W$ 和 $b$ 处于冻结状态，不计入可训练参数。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `x` | float array | `(N, in_features)` | `N` 个样本的输入，每行一个样本 |
| `W` | float array | `(out_features, in_features)` | 冻结的基础权重 |
| `b` | float array | `(out_features,)` | 冻结的偏置 |
| `A` | float array | `(r, in_features)` | 适配器的降维投影矩阵 |
| `B` | float array | `(out_features, r)` | 适配器的升维投影矩阵 |
| `alpha` | float | 标量 | LoRA 缩放系数的分子 |
| `in_features`, `out_features`, `rank` | int | 标量 | 层的输入输出维度与秩 |

- `lora_forward` 返回形状为 `(N, out_features)` 的浮点数组。
- `merge_lora` 返回形状为 `(out_features, in_features)` 的新浮点数组。
- `count_trainable` 返回一个 Python `int`。

## Constraints

- `1 <= N <= 64`，`1 <= in_features, out_features <= 4096` 且 `1 <= r <= 64`。
- 秩可以大于 `in_features` 或 `out_features`。
- `alpha > 0`。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
x = np.array([[1.0, 2.0, 0.0], [0.0, -1.0, 1.0]])
W = np.array([[0.5, -0.5, 1.0], [1.0, 0.0, 0.0]])
b = np.array([0.1, -0.2])
A = np.array([[1.0, 0.0, 1.0], [0.0, 1.0, 0.0]])
B = np.array([[1.0, 0.5], [-1.0, 0.0]])
lora_forward(x, W, b, A, B, 4.0)
```

```text
[[ 3.6 -1.2]
 [ 2.6 -2.2]]
```

当 `B = np.zeros((2, 2))` 时，同一调用返回基础层输出 `[[-0.4, 0.8], [1.6, -0.2]]`。

```python
merge_lora(W, A, B, 4.0)
```

```text
[[ 2.5  0.5  3. ]
 [-1.   0.  -2. ]]
```

```python
count_trainable(4096, 4096, 8)
```

```text
65536
```
