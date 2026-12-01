焦点损失（Focal Loss）是在交叉熵基础上乘以一个权重，用以降低简单样本的贡献比例。目标检测器面对大量简单的背景区域与极少数前景物体；在普通交叉熵下，简单样本主导了总损失。焦点损失将每一项乘以 $(1 - p_t)^\gamma$，从而使模型把学习重心放在困难样本上。

## Task

编写三个函数。

1. `binary_focal_loss(logits, targets, gamma, alpha)` 返回平均二分类焦点损失。
2. `binary_focal_grad(logits, targets, gamma, alpha)` 返回该平均损失对 `logits` 的梯度。
3. `focal_loss(logits, targets, gamma, alpha)` 返回平均多分类焦点损失。

对于单个样本，$p_t$ 是真实类别的预测概率，且有：

$$\mathrm{FL}(p_t) = -\alpha_t \, (1 - p_t)^\gamma \log p_t.$$

在二分类情况下，对数几率为 $x$，目标为 $y \in \{0, 1\}$。当 $y = 1$ 时 $p_t = \sigma(x)$，当 $y = 0$ 时 $p_t = 1 - \sigma(x)$，其中 $\sigma(x) = 1 / (1 + e^{-x})$。当给出浮点参数 `alpha` 时，$y = 1$ 取 $\alpha_t = \alpha$，$y = 0$ 取 $\alpha_t = 1 - \alpha$。

在多分类情况下，$p_t$ 是对该行 logits 做 softmax 后真实目标类别对应的概率。当给出大小为 $C$ 的数组 `alpha` 时，$\alpha_t$ 为 `alpha[target]`。

当 `alpha` 为 `None` 时，$\alpha_t = 1$。每个损失函数都返回 $\mathrm{FL}$ 在整个批次上的平均值。当 $\gamma = 0$ 且不使用 `alpha` 时，两种损失均退化为普通交叉熵。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `logits`（二分类） | 浮点数组 | `(N,)` | 每个样本一个 logit |
| `targets`（二分类） | 浮点数组 | `(N,)` | 每个样本为 0 或 1 |
| `logits`（多分类） | 浮点数组 | `(N, C)` | 每个样本一行 logits |
| `targets`（多分类） | 整数数组 | `(N,)` | 每个样本的类别索引，范围 0 到 `C - 1` |
| `gamma` | 浮点数 | | 聚焦指数（focusing exponent），0 或更大 |
| `alpha` | 浮点数、浮点数组或 `None` | `()` 或 `(C,)` | 类别权重：二分类时为浮点数，多分类时为大小为 `C` 的数组 |

- `binary_focal_loss` 和 `focal_loss` 返回一个 Python 浮点数。
- `binary_focal_grad` 返回形状为 `(N,)` 的浮点数组。

## Constraints

- `1 <= N <= 1000`，`2 <= C <= 100`，`0 <= gamma <= 5`，且二分类中 `0 < alpha < 1`。
- `logits` 的绝对值可能高达 1000。损失与梯度必须保持有限。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
logits = np.array([2.0, -1.0, 0.5, -3.0])
targets = np.array([1.0, 1.0, 0.0, 0.0])
binary_focal_loss(logits, targets, 0.0)
binary_focal_loss(logits, targets, 2.0)
binary_focal_loss(logits, targets, 2.0, 0.25)
binary_focal_grad(logits, targets, 2.0, 0.25)
```

```text
0.6157135085787611
0.270298187607633
0.1147646574248966
[-3.04433762e-04 -4.80146702e-02  9.86534666e-02  5.90384712e-05]
```

```python
logits = np.array([[2.0, 1.0, 0.1], [0.5, 2.5, 0.3]])
targets = np.array([0, 1])
focal_loss(logits, targets, 0.0)
focal_loss(logits, targets, 2.0)
focal_loss(logits, targets, 2.0, np.array([0.5, 1.0, 2.0]))
```

```text
0.31853976964918573
0.02853873533647399
0.016415649484550623
```
