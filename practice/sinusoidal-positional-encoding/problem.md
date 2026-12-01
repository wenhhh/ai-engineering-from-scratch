注意力机制本身无法感知词元的顺序。原始 Transformer 将一张固定的正弦与余弦编码表加到词元嵌入上。表的每一行代表一个位置的编码，每一对列则按各自对应的频率旋转。

## Task

编写两个函数。

1. `sinusoidal_pe(max_len, d_model, base=10000.0)` 返回形状为 `(max_len, d_model)` 的编码表。
2. `add_positional_encoding(x, base=10000.0)` 返回 `x` 加上对应其序列长度的位置编码表后的结果。

对于位置 $p = 0, 1, \dots, \text{max\_len} - 1$ 与坐标对 $i = 0, 1, \dots, \lfloor d/2 \rfloor - 1$（其中 $d$ = `d_model`）：

$$PE[p, 2i] = \sin\left(p / \text{base}^{2i/d}\right), \qquad PE[p, 2i+1] = \cos\left(p / \text{base}^{2i/d}\right)$$

每一对的正弦值与余弦值位于相邻的两列。当 `d_model` 为奇数时，最后一列没有配对伙伴，保持为 0；但其余列指数上的分母仍然除以 `d_model`。

`add_positional_encoding` 将编码表的第 `t` 行加到第 `t` 个词元的向量上。词元轴位于 `x` 的倒数第二个轴，所有前置批次轴共享同一张编码表。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `max_len` | int | | 位置数量 |
| `d_model` | int | | 列数（嵌入维度） |
| `base` | float | | 频率基数 |
| `x` | float array | `(..., T, d_model)` | `T` 个词元的嵌入，前面可带零个或多个批次轴 |

- `sinusoidal_pe` 返回形状为 `(max_len, d_model)` 的浮点数组。
- `add_positional_encoding` 返回与 `x` 同形的新浮点数组。

## Constraints

- `1 <= max_len <= 8192` 且 `1 <= d_model <= 1024`。
- 位置索引从 0 开始。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
sinusoidal_pe(3, 4)
```

```text
[[ 0.          1.          0.          1.        ]
 [ 0.84147098  0.54030231  0.00999983  0.99995   ]
 [ 0.90929743 -0.41614684  0.01999867  0.99980001]]
```

```python
sinusoidal_pe(2, 5)
```

```text
[[0.         1.         0.         1.         0.        ]
 [0.84147098 0.54030231 0.02511622 0.99968454 0.        ]]
```

```python
add_positional_encoding(np.ones((2, 2)))
```

```text
[[1.         2.        ]
 [1.84147098 1.54030231]]
```
