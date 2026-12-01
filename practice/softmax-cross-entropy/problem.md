分类器为每个样本输出一行未归一化分数（logits）。Softmax 将每一行转换为概率分布，交叉熵则衡量模型分配给正确类别的概率高低。交叉熵对 logits 的梯度正是训练本课程所有分类器的核心信号。

## Task

编写三个函数。

1. `softmax(logits)` 返回每一行的 Softmax 结果。
2. `cross_entropy(logits, targets)` 返回整个批次的平均交叉熵损失。
3. `cross_entropy_grad(logits, targets)` 返回该平均损失对 `logits` 的梯度。

单行 $z$ 的 Softmax 为 $p_i = e^{z_i} / \sum_j e^{z_j}$。正确类别为 $y$ 的单个样本损失为 $-\log p_y$，整个批次的损失为各样本损失的平均值。

较大的 logits 会使 `np.exp` 溢出。你的 Softmax 必须对例如 `1000.0` 这样的大 logits 也能返回正确的概率。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `logits` | float array | `(N, C)` | `N` 个样本在 `C` 个类别上的分数，每行一个样本 |
| `targets` | int array | `(N,)` | 每个样本的正确类别索引，取值 `0` 到 `C - 1` |

- `softmax` 返回形状为 `(N, C)` 的浮点数组。
- `cross_entropy` 返回一个 Python `float`。
- `cross_entropy_grad` 返回形状为 `(N, C)` 的浮点数组。

## Constraints

- `1 <= N <= 512` 且 `2 <= C <= 1000`。
- Logits 可以是任意有限浮点数，包括大于 700 的值。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
logits = np.array([[1.0, 2.0, 3.0]])
softmax(logits)
```

```text
[[0.09003057 0.24472847 0.66524096]]
```

```python
logits = np.array([[2.0, 1.0, 0.1], [0.5, 2.5, 0.3]])
targets = np.array([0, 1])
cross_entropy(logits, targets)
```

```text
0.31853977
```

同一批次的梯度对每个样本各占一行，且每一行的元素之和为 0。
