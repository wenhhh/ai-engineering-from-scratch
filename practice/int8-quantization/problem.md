量化将权重存储为小整数以及每组数值对应一个浮点缩放因子（scale）。对称 int8 量化会把绝对值最大的元素映射到 127，并把 0 映射到 0。张量级（per-tensor）缩放对整个矩阵只用一个缩放因子；逐行（per-row）缩放则为每一行使用各自独立的缩放因子，从而防止带离群值的某一行拉低其他行的精度。

## Task

编写四个函数。

1. `quantize_symmetric(tensor)` 返回 `(quantized, scale)`，整个张量共用一个缩放因子。
2. `dequantize_symmetric(quantized, scale)` 返回反量化后的浮点张量。
3. `quantize_per_channel(tensor)` 返回 `(quantized, scales)`，二维张量的每一行各自拥有一个缩放因子。
4. `dequantize_per_channel(quantized, scales)` 返回反量化后的浮点张量。

对于一组数值 $x$（整个张量或其中一行）：

$$\text{scale} = \max |x| / 127, \quad q = \text{clip}(\text{round}(x / \text{scale}), -127, 127)$$

请使用 `np.round`。它会将恰好处于中间的值舍入到最近的偶数整数，因此 2.5 会舍入为 2。反量化后的数值为 $q \cdot \text{scale}$。

当 $\max |x| = 0$ 时，该组的缩放因子设为 `1.0`，其所有量化值均为 0。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `tensor` | 浮点数组 | `quantize_symmetric` 为任意形状；`quantize_per_channel` 为 `(R, C)` | 待量化的数值 |
| `quantized` | int8 数组 | 与 `tensor` 相同 | 量化后的整数值 |
| `scale` | 浮点数 | | 张量级缩放因子 |
| `scales` | 浮点数组 | `(R,)` | 每一行的缩放因子 |

- `quantize_symmetric` 返回元组 `(quantized, scale)`。`quantized` 是与 `tensor` 同形的 `np.int8` 数组，`scale` 是 Python `float`。
- `quantize_per_channel` 返回元组 `(quantized, scales)`。`quantized` 是形状为 `(R, C)` 的 `np.int8` 数组，`scales` 是形状为 `(R,)` 的浮点数组（即使 `R` 为 1 也是如此）。
- 两个反量化函数都返回与 `quantized` 同形的 `float64` 数组。

## Constraints

- `1 <= R, C <= 256`。所有数值均为有限值。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
tensor = np.array([[0.5, -1.0, 0.25], [2.0, 0.1, -0.04]])
q, scale = quantize_symmetric(tensor)
```

```text
q
[[ 32 -64  16]
 [127   6  -3]]
scale
0.015748031496062992
dequantize_symmetric(q, scale)
[[ 0.50393701 -1.00787402  0.2519685 ]
 [ 2.          0.09448819 -0.04724409]]
```

```python
q, scales = quantize_per_channel(tensor)
```

```text
q
[[  64 -127   32]
 [ 127    6   -3]]
scales
[0.00787402 0.01574803]
dequantize_per_channel(q, scales)
[[ 0.50393701 -1.          0.2519685 ]
 [ 2.          0.09448819 -0.04724409]]
```

```python
quantize_per_channel(np.array([[0.0, 0.0], [1.0, -3.0]]))
```

```text
q
[[   0    0]
 [  42 -127]]
scales
[1.         0.02362205]
```
