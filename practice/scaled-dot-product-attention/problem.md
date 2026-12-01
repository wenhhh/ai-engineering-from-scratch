注意力机制让每个查询词元从一组键和值词元中汇集信息，课程中的每一个 Transformer 层都会用到这一运算。解码器还会加上因果掩码（causal mask），使当前词元无法看到它后面的词元。

## Task

编写两个函数。

1. `causal_mask(T)` 返回长度为 `T` 的序列所需的因果掩码。
2. `scaled_dot_product_attention(Q, K, V, mask=None)` 返回注意力输出与注意力权重。

注意力分数为 $S = Q K^T / \sqrt{d_k}$，其中 $d_k$ 是 `Q` 最后一个轴的维度大小。权重是对 $S$ 的每一行沿键（key）轴计算 Softmax 的结果，输出则是权重与 `V` 的乘积。

掩码是一个布尔数组，**`True` 表示被屏蔽**。被屏蔽的查询-键位置权重必须严格为 0；该行其余允许位置的权重则是仅在允许键上计算的 Softmax，因此每行权重之和仍为 1。

因果掩码在行 `i`、列 `j` 满足 `j > i` 时为 `True`，即词元 `i` 可以看到词元 `i` 本身及它之前的所有词元。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `T` | int | | 词元数量 |
| `Q` | float array | `(..., Tq, d_k)` | 查询矩阵，前面可带零个或多个批次轴 |
| `K` | float array | `(..., Tk, d_k)` | 键矩阵，前置批次轴与 `Q` 相同 |
| `V` | float array | `(..., Tk, d_v)` | 值矩阵，前置批次轴与 `Q` 相同 |
| `mask` | bool array or `None` | 可广播至 `(..., Tq, Tk)` | `True` 表示屏蔽对应的查询-键位置 |

- `causal_mask` 返回形状为 `(T, T)` 的布尔数组。
- `scaled_dot_product_attention` 返回二元组 `(output, weights)`。
- `output` 是形状为 `(..., Tq, d_v)` 的浮点数组。
- `weights` 是形状为 `(..., Tq, Tk)` 的浮点数组。

## Constraints

- `1 <= T, Tq, Tk <= 64` 且 `1 <= d_k, d_v <= 64`。
- 掩码的每一行至少有一个允许访问的键。
- 分数可能大于 1000，输出必须保持有限。
- 只能转置 `K` 的最后两个轴，前面的轴是批次轴。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
Q = np.array([[1.0, 0.0], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
V = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
output, weights = scaled_dot_product_attention(Q, K, V)
```

```text
output
[[3.         4.        ]
 [3.40667256 4.40667256]]
weights
[[0.40111209 0.19777581 0.40111209]
 [0.19777581 0.40111209 0.40111209]]
```

```python
causal_mask(3)
```

```text
[[False  True  True]
 [False False  True]
 [False False False]]
```

```python
X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
output, weights = scaled_dot_product_attention(X, X, V, mask=causal_mask(3))
```

```text
output
[[1.         2.        ]
 [2.3395231  3.3395231 ]
 [3.51046953 4.51046953]]
weights
[[1.         0.         0.        ]
 [0.33023845 0.66976155 0.        ]
 [0.24825508 0.24825508 0.50348984]]
```
