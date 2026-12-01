标准注意力会构建完整的 $T_q \times T_k$ 分数矩阵，而 FlashAttention 从不构建该矩阵。它按块读取键和值，并为每个查询行维护一个在线（running）softmax。所得结果是精确的，而非近似。本题中你将用 NumPy 实现这一在线 softmax。

## Task

编写两个函数。

1. `online_softmax_step(m, l, acc, scores, v_block)` 将一个键分块并入每个查询行的当前状态。
2. `flash_attention(Q, K, V, block_size, causal=False)` 遍历所有键分块执行上述更新，返回注意力输出以及每行的对数求和指数（log-sum-exp）。

查询行 $i$ 的状态包含三部分：当前最大值 $m_i$、当前求和 $l_i$ 以及长度为 $d_v$ 的向量累加器 $a_i$。初始时 $m_i = -\infty$、$l_i = 0$ 且 $a_i = 0$。给定包含分数 $s_{ij}$ 与值行向量 $v_j$ 的一个分块，该步计算如下：

$$m_i' = \max(m_i, \max_j s_{ij}), \qquad c_i = e^{m_i - m_i'}$$

$$l_i' = c_i \, l_i + \sum_j e^{s_{ij} - m_i'}, \qquad a_i' = c_i \, a_i + \sum_j e^{s_{ij} - m_i'} \, v_j$$

分数 $-\infty$ 表示被屏蔽的键。当 $m_i'$ 为 $-\infty$ 时，说明该行目前还没有任何允许访问的键；此时在两个指数运算中改用 0 代替 $m_i'$，使 $c_i = 0$ 且每一项均为 0，然后返回 $m_i' = -\infty$、$l_i' = 0$ 与 $a_i' = 0$。

在 `flash_attention` 中，一个分块的分数为 $Q K_b^T / \sqrt{d}$，其中 $K_b$ 包含从 `start` 到 `start + block_size` 的键行，$d$ 是 `Q` 最后一轴的大小。分块从 0、`block_size`、`2 * block_size` 等位置开始，最后一个分块可以更短。当 `causal=True` 时，若 $j > i$ 则屏蔽查询 $i$ 对应的键 $j$（这里的索引 $i$ 和 $j$ 是全局行索引，而不是分块内的局部索引）。处理完最后一个分块后，输出行为 $a_i / l_i$，对数求和指数为 $m_i + \log l_i$。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `m` | 浮点数组 | `(Tq,)` | 每个查询行的当前最大值 |
| `l` | 浮点数组 | `(Tq,)` | 每个查询行的当前求和 |
| `acc` | 浮点数组 | `(Tq, d_v)` | 每个查询行的当前累加器 |
| `scores` | 浮点数组 | `(Tq, b)` | 一个包含 `b` 个键的分块分数，被屏蔽的键为 `-inf` |
| `v_block` | 浮点数组 | `(b, d_v)` | 同一分块的值矩阵行 |
| `Q` | 浮点数组 | `(Tq, d)` | 查询矩阵 |
| `K` | 浮点数组 | `(Tk, d)` | 键矩阵 |
| `V` | 浮点数组 | `(Tk, d_v)` | 值矩阵 |
| `block_size` | 整数 | | 每个分块包含的键数量 |
| `causal` | 布尔值 | | 为 `True` 时在 `j > i` 处屏蔽查询 `i` 对键 `j` 的注意力 |

- `online_softmax_step` 返回元组 `(m_new, l_new, acc_new)`，形状分别与 `m`、`l` 和 `acc` 相同。
- `flash_attention` 返回元组 `(output, lse)`，其中 `output` 形状为 `(Tq, d_v)`，`lse` 形状为 `(Tq,)`。

## Constraints

- `1 <= Tq, Tk, d, d_v <= 64` 且 `1 <= block_size <= 128`。分块大小可以大于 `Tk`。
- 必须按分块逐块处理键，不要构建完整的 `(Tq, Tk)` 分数矩阵。
- 分数在一个分块中可能大于 1000，在下一个分块中可能小于负 1000。输出必须保持有限且精确。
- 对任意分块大小，结果与标准注意力的偏差必须在约 1e-9 以内。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
Q = np.array([[1.0, 0.0], [0.0, 1.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
V = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
output, lse = flash_attention(Q, K, V, 2)
```

```text
output
[[3.         4.        ]
 [3.40667256 4.40667256]]
lse
[1.62062114 1.62062114]
```

分块大小为 1 和 3 时会给出相同的值。

```python
output, lse = flash_attention(K, K, V, 2, causal=True)
```

```text
output
[[1.         2.        ]
 [2.3395231  3.3395231 ]
 [3.51046953 4.51046953]]
lse
[0.70710678 1.10794031 2.1004053 ]
```

```python
m = np.array([1.0, -np.inf])
l = np.array([2.0, 0.0])
acc = np.array([[1.0, 1.0], [0.0, 0.0]])
scores = np.array([[3.0, 0.0], [-np.inf, 0.5]])
v_block = np.array([[1.0, 0.0], [0.0, 1.0]])
m_new, l_new, acc_new = online_softmax_step(m, l, acc, scores, v_block)
```

```text
m_new
[3.  0.5]
l_new
[1.32045763 1.        ]
acc_new
[[1.13533528 0.18512235]
 [0.         1.        ]]
```
