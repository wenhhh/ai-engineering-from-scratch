分组查询注意力（Grouped-query attention，简称 GQA）让多个查询头共享同一组键头和值头，从而大幅减少缓存中需要保存的键与值。只有 1 组时，GQA 退化为多查询注意力（MQA）；每条查询头各自独占一组时，GQA 就是标准多头注意力（MHA）。Llama 3 等大型开源模型均采用 GQA。

## Task

编写三个函数。

1. `repeat_kv(kv, n_heads)` 重复每个键头或值头，使每个查询头都有与之匹配的头。
2. `grouped_query_attention(x, w_q, w_k, w_v, w_o, n_heads, n_kv_heads)` 返回 GQA 自注意力的输出与注意力权重。
3. `mean_pool_kv_heads(w, n_heads, n_kv_heads)` 将多头检查点中的键投影矩阵或值投影矩阵转换为 GQA 投影矩阵。

设 $H$ 为 `n_heads`、$G$ 为 `n_kv_heads`、$r = H / G$ 且 $d_{head} = D / H$。投影后数组的第 $h$ 个头按顺序占据列 $h \cdot d_{head}$ 到 $(h + 1) \cdot d_{head} - 1$。**查询头 $h$ 使用第 $\lfloor h / r \rfloor$ 组键和值。** 因此前 $r$ 个查询头使用第 0 组，接下来 $r$ 个使用第 1 组，依此类推。

`grouped_query_attention` 的计算步骤为：

1. $Q = x W_q$，$K = x W_k$，$V = x W_v$，均不含偏置项。
2. 将 $Q$ 拆分为 $H$ 个头，将 $K$ 和 $V$ 各自拆分为 $G$ 个头，再将 $K$ 和 $V$ 复制扩展到 $H$ 个头。
3. 在每个头内计算 $\mathrm{softmax}(Q_h K_h^T / \sqrt{d_{head}})\, V_h$。softmax 沿键轴进行，不使用掩码。
4. 按头顺序拼接 $H$ 个头的输出得到形状为 `(B, T, D)` 的数组，再乘以 $W_o$。

`mean_pool_kv_heads` 接收包含 $H$ 个头的投影矩阵。输出的第 $g$ 组是第 $g r$ 到 $g r + r - 1$ 个头的均值。

当 $H$ 不是 $G$ 的整数倍时，三个函数都应抛出 `ValueError`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `kv` | 浮点数组 | `(B, G, T, d_head)` | 已拆分为 `G` 个头的键或值 |
| `x` | 浮点数组 | `(B, T, D)` | `B` 条序列组成的批次，每条 `T` 个词元、特征维 `D` |
| `w_q` | 浮点数组 | `(D, D)` | 查询投影矩阵 |
| `w_k`, `w_v` | 浮点数组 | `(D, G * d_head)` | 键投影与值投影矩阵 |
| `w_o` | 浮点数组 | `(D, D)` | 输出投影矩阵 |
| `n_heads` | 整数 | | 查询头数量 `H` |
| `n_kv_heads` | 整数 | | 键值分组数量 `G` |
| `w` | 浮点数组 | `(D, H * d_head)` | 带有 `H` 个头的键或值投影矩阵 |

- `repeat_kv` 返回形状为 `(B, H, T, d_head)` 的浮点数组。
- `grouped_query_attention` 返回元组 `(output, weights)`。`output` 的形状为 `(B, T, D)`；`weights` 的形状为 `(B, H, T, T)`，其中 `weights[b, h, i, j]` 是头 `h` 中查询 `i` 分配给键 `j` 的权重。
- `mean_pool_kv_heads` 返回形状为 `(D, G * d_head)` 的浮点数组。

## Constraints

- `1 <= B <= 4`，`1 <= T <= 32`，`1 <= G <= H <= 16`，且 `D` 是 `H` 的整数倍。
- 分数须除以 $\sqrt{d_{head}}$，而不是 $\sqrt{D}$。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
kv = np.arange(8.0).reshape(1, 2, 2, 2)
repeat_kv(kv, 4)[0]
```

```text
[[[0. 1.]
  [2. 3.]]

 [[0. 1.]
  [2. 3.]]

 [[4. 5.]
  [6. 7.]]

 [[4. 5.]
  [6. 7.]]]
```

```python
x = np.array([[[1.0, 0.0, 0.0, 1.0], [0.0, 1.0, 1.0, 0.0], [1.0, 1.0, 0.0, 0.0]]])
w_k = np.array([[1.0, 0.0], [0.0, 1.0], [0.0, 0.0], [0.0, 0.0]])
w_v = np.array([[1.0, 0.0], [0.0, 2.0], [0.0, 0.0], [1.0, 0.0]])
output, weights = grouped_query_attention(x, np.eye(4), w_k, w_v, np.eye(4), 2, 1)
```

```text
output
[[[1.20333628 1.19777581 0.79666372 1.60444837]
  [0.79666372 1.60444837 1.20333628 1.19777581]
  [1.         1.50348984 1.         1.33333333]]]
weights
[[[[0.40111209 0.19777581 0.40111209]
   [0.19777581 0.40111209 0.40111209]
   [0.24825508 0.24825508 0.50348984]]

  [[0.19777581 0.40111209 0.40111209]
   [0.40111209 0.19777581 0.40111209]
   [0.33333333 0.33333333 0.33333333]]]]
```

```python
mean_pool_kv_heads(np.arange(16.0).reshape(2, 8), 4, 2)
```

```text
[[ 1.  2.  5.  6.]
 [ 9. 10. 13. 14.]]
```
