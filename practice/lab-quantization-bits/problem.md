量化把每个权重保存为一个小整数以及一个浮点缩放因子。更少的比特数能节省内存，但每减少 1 比特就会使舍入步长翻倍；而哪怕一个较大的离群值都会让情况恶化，因为整个缩放因子由离群值决定。在这个实验中，你将在一个带有离群值的权重矩阵上扫描 2 到 8 位的量化位宽，分别测量整个矩阵共用一个缩放因子与每一行各自使用一个缩放因子时的误差。

`support.py` 提供了 `make_weights(seed)`。它返回一个形状为 `(64, 128)` 的正态分布权重矩阵（标准差 0.02），并在六个不同行中各包含一个接近 $\pm 0.25$ 的离群值。它还提供了网格 `BITS` 与误差上限 `THRESHOLD = 0.05`。起始代码提供了 `qrange(num_bits)`，返回有符号整数范围 $(q_{min}, q_{max}) = (-2^{b-1}, 2^{b-1} - 1)$。

## Task

编写六个辅助函数和 `answers()`。

1. `quantize_symmetric(tensor, num_bits)` 返回 `(quantized, scale)`。缩放因子为 $s = \max \lvert W \rvert / q_{max}$；若 $\max \lvert W \rvert = 0$，则使用 $s = 1.0$。量化编码是将 `round(W / s)` 裁剪到 $[q_{min}, q_{max}]$ 后的整数。请使用 `np.round`，它会将恰好处于中间的值舍入到最近的偶数整数。
2. `quantize_per_row(tensor, num_bits)` 执行相同逻辑，但每一行使用各自的缩放因子，返回编码数组和形状为 `(rows,)` 的浮点缩放因子数组。全零行获得缩放因子 1.0。
3. `dequantize(quantized, scale)` 返回浮点数组 `quantized * scale`。如果 `scale` 是一维数组，则第 $i$ 行使用 `scale[i]`。
4. `relative_error(original, reconstructed)` 返回 $\lVert W - \hat W \rVert_F / \lVert W \rVert_F$。
5. `bit_sweep(tensor, bits, per_row)` 返回一个浮点数组，包含 `bits` 中每个位宽对应的相对误差。当 `per_row` 为 `True` 时使用 `quantize_per_row`，否则使用 `quantize_symmetric`。
6. `smallest_bits(bits, errors, threshold)` 返回误差小于或等于 `threshold` 的最小位宽；如果没有任何位宽达标，返回 `None`。

随后在 `answers()` 中完成实验：

1. 使用 `make_weights(seed=0)` 生成权重矩阵。
2. 在 `BITS` 上扫描位宽，测量张量级单一缩放因子的相对误差。
3. 使用逐行缩放因子重复第 2 步。
4. 分别报告两种方法达到 `THRESHOLD` 以下所需的最小位宽，记为 `smallest_bits_per_tensor` 和 `smallest_bits_per_row`。
5. 将 4 位量化误差分别报告为 `error_4bit_per_tensor` 和 `error_4bit_per_row`，并将两者之比（张量级误差除以逐行误差）报告为 `per_row_gain_4bit`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `tensor` | 浮点数组 | `(rows, cols)` | 权重矩阵 |
| `num_bits` | 整数 | 标量 | 量化位宽 $b$，取值 2 到 8 |
| `quantized` | 整数数组 | `(rows, cols)` | 整数编码 |
| `scale` | 浮点数或浮点数组 | 标量或 `(rows,)` | 单个缩放因子，或每一行一个缩放因子 |
| `bits` | 整数列表 | `(k,)` | 扫描的位宽列表，按升序排列 |
| `errors` | 列表或浮点数组 | `(k,)` | 每个位宽对应的误差 |

- `quantize_symmetric` 返回整数数组与 Python `float`。
- `quantize_per_row` 返回整数数组与形状为 `(rows,)` 的浮点数组。
- `dequantize` 返回形状为 `(rows, cols)` 的浮点数组。
- `relative_error` 返回浮点数，`bit_sweep` 返回形状为 `(k,)` 的浮点数组。
- `answers()` 返回包含上述五个键的字典，每个值都是 Python `float`。

## Constraints

- `1 <= rows, cols <= 256`。`relative_error` 中的原始矩阵不会全为零。
- 不要原地修改输入数组。
- 不要对答案做四舍五入。校验接受与参考运行结果之间 `1e-6` 的相对误差。
- 仅使用 NumPy 和标准库。

## Examples

```python
W = np.array([[0.5, -1.0, 0.25], [0.0, 0.0, 0.0]])
quantize_symmetric(W, 4)
```

```text
(array([[ 4, -7,  2],
       [ 0,  0,  0]], dtype=int32), 0.14285714285714285)
```

数值 $0.5 / s = 3.5$ 恰好处于中间，因此向偶数舍入为 4。

```python
quantize_per_row(W, 4)[1]
```

```text
[0.14285714 1.        ]
```

```python
relative_error(np.array([3.0, 4.0]), np.array([3.0, 3.0]))
```

```text
0.2
```

```python
bit_sweep(make_weights(0), [4, 8], per_row=True)
```

```text
[0.18284473 0.0099937 ]
```
