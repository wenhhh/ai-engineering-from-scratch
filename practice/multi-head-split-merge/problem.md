多头注意力并行运行多个较小的注意力计算，每个头只处理特征的一个切片，随后所有头重新拼接并通过输出投影层进行混合。难点在于形状重排（reshape）：轴顺序只要写错，虽然形状依然正确，但里面的数值却是错的。

## Task

编写三个函数。

1. `split_heads(x, n_heads)` 将形状为 `(B, T, D)` 的 `x` 变换为形状为 `(B, H, T, d_head)` 的数组，其中 `H = n_heads` 且 `d_head = D / H`。第 `h` 个头按原顺序包含 `x` 的第 `h * d_head` 到 `(h + 1) * d_head - 1` 列。也就是说，`split_heads(x, H)[b, h, t, j]` 等于 `x[b, t, h * d_head + j]`。
2. `merge_heads(x)` 是其逆操作，将 `(B, H, T, d_head)` 变换为 `(B, T, H * d_head)`，使得 `merge_heads(split_heads(x, H))` 等于 `x`。
3. `multi_head_attention(x, w_q, w_k, w_v, w_o, n_heads)` 返回多头自注意力的输出与注意力权重。

`multi_head_attention` 的计算步骤为：

1. $Q = x W_q$，$K = x W_k$，$V = x W_v$，均不含偏置项。
2. 将 $Q$、$K$ 和 $V$ 拆分为多个头。
3. 在每个头内部计算 $\mathrm{softmax}(Q_h K_h^T / \sqrt{d_{head}})\, V_h$。Softmax 沿键（key）轴计算，不使用掩码。
4. 合并各头的输出并乘以 $W_o$。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `x` | float array | `(B, T, D)` | 包含 `B` 条序列的批次，每条有 `T` 个词元、特征维度为 `D` |
| `n_heads` | int | | 注意力头数 `H` |
| `w_q`, `w_k`, `w_v` | float array | `(D, D)` | 查询、键和值的投影矩阵 |
| `w_o` | float array | `(D, D)` | 输出投影矩阵 |

- `split_heads` 返回形状为 `(B, H, T, D / H)` 的浮点数组。
- `merge_heads` 接受形状为 `(B, H, T, d_head)` 的数组，返回形状为 `(B, T, H * d_head)` 的浮点数组。
- `multi_head_attention` 返回二元组 `(output, weights)`。`output` 形状为 `(B, T, D)`；`weights` 形状为 `(B, H, T, T)`，其中 `weights[b, h, i, j]` 表示第 `h` 个头中查询 `i` 分配给键 `j` 的注意力权重。

## Constraints

- `1 <= B, T <= 16` 且 `1 <= H <= D <= 64`。
- 当 `D` 不能被 `n_heads` 整除时，`split_heads` 抛出 `ValueError`。
- 激活值可能较大，输出必须保持有限。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
x = np.arange(8.0).reshape(1, 2, 4)
split_heads(x, 2)
```

```text
[[[[0. 1.]
   [4. 5.]]

  [[2. 3.]
   [6. 7.]]]]
```

对该结果调用 `merge_heads` 会还原得到原来的 `x`。

```python
x = np.array([[[1.0, 0.0, 0.0, 1.0], [0.0, 2.0, 1.0, 0.0], [1.0, 1.0, 1.0, 1.0]]])
eye = np.eye(4)
output, weights = multi_head_attention(x, eye, eye, eye, eye, 2)
```

```text
output
[[[0.80222419 0.79666372 0.59888791 0.80222419]
  [0.23208206 1.72252957 0.80222419 0.59888791]
  [0.59888791 1.20333628 0.75174492 0.75174492]]]
weights
[[[[0.40111209 0.19777581 0.40111209]
   [0.04538836 0.76791794 0.1866937 ]
   [0.19777581 0.40111209 0.40111209]]

  [[0.40111209 0.19777581 0.40111209]
   [0.19777581 0.40111209 0.40111209]
   [0.24825508 0.24825508 0.50348984]]]]
```
