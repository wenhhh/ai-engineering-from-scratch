解码器将下一个词元的 logits 转换为概率分布并从中采样。温度参数决定了分布的平坦程度，而核采样（top-p）随后截断长尾部分。在这个实验中，你将在固定的 logits 上扫描温度，并测量熵、top-1 概率以及 top-p 保留的词元数量。

`support.py` 提供了 10 个词元的词表以及 GPT 课程演示中的 logits：`LOGITS = [3.2, 1.1, 2.8, 0.4, 0.9, 1.5, -0.2, 2.1, 0.7, 0.1]`。它还提供了从 0.1 到 3.0、步长为 0.1 的温度网格 `TEMPERATURES`，以及 `TARGET_ENTROPY = 2.0` 比特和 `TOP_P = 0.9`。

## Task

编写五个辅助函数和 `answers()`。

1. `softmax_t(logits, temperature)` 返回 $p_i = e^{z_i / T} / \sum_j e^{z_j / T}$。在较大的 logits 或较小的 $T$ 下都不能溢出。
2. `entropy_bits(probs)` 返回以比特为单位的熵 $H = -\sum_i p_i \log_2 p_i$。零概率项的贡献为 0。
3. `sweep_temperature(logits, temperatures)` 返回两个长度与 `temperatures` 相同的浮点数组：每个温度下的熵以及 top-1 概率 $\max_i p_i$。
4. `temperature_for_entropy(logits, target, lo=0.05, hi=10.0, iters=60)` 通过二分法寻找熵等于 `target` 时的温度。执行 `iters` 轮二分：每轮取 `lo` 和 `hi` 的中点 $m$；若 $m$ 处的熵低于 `target`，则将 `lo` 移至 $m$，否则将 `hi` 移至 $m$。最后一轮结束后返回 `lo` 和 `hi` 的中点。
5. `kept_count(probs, p)` 将概率从高到低排序，返回累计和大于或等于 `p` 的最短前缀长度。如果因为浮点舍入导致没有任何前缀达到 `p`，则返回词元总数。

随后在 `answers()` 中完成实验：

1. 将温度设为 1.0，报告熵为 `entropy_t1`。
2. 将温度设为 0.7，报告 top-1 概率为 `top1_t07`。
3. 在 `TEMPERATURES` 上扫描温度，测量每个网格点的熵。将首个熵大于或等于 `TARGET_ENTROPY` 的网格温度报告为 `first_grid_temperature`。
4. 使用 `temperature_for_entropy(LOGITS, TARGET_ENTROPY)` 求解精确交点，报告为 `crossing_temperature`。
5. 在温度 0.7、1.0 和 1.5 下应用阈值为 `TOP_P` 的 top-p 筛选，将保留的词元数分别报告为 `kept_p09_t07`、`kept_p09_t10` 和 `kept_p09_t15`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `logits` | 浮点数组 | `(V,)` | 每个词元的一个分数 |
| `temperature` | 浮点数 | 标量 | logits 的除数 $T$，$T > 0$ |
| `probs` | 浮点数组 | `(V,)` | 和为 1 的概率分布 |
| `temperatures` | 浮点数列表 | `(k,)` | 扫描的温度列表 |
| `target` | 浮点数 | 标量 | 目标熵，单位为比特 |
| `p` | 浮点数 | 标量 | top-p 累积概率阈值，`0 < p <= 1` |

- `softmax_t` 返回形状为 `(V,)` 的浮点数组。
- `entropy_bits` 返回浮点数。
- `sweep_temperature` 返回由两个形状为 `(k,)` 的浮点数组组成的元组。
- `temperature_for_entropy` 返回浮点数，`kept_count` 返回整数。
- `answers()` 返回包含上述七个键的字典，每个值都是 Python `float`。

## Constraints

- `2 <= V <= 1000`。logits 均为有限数，且可能大于 700。
- 不要原地修改输入数组。
- 不要对答案做四舍五入。校验接受与参考运行结果之间 `1e-6` 的相对误差。
- 仅使用 NumPy 和标准库。

## Examples

```python
softmax_t(np.array([1.0, 2.0, 3.0]), 0.5)
```

```text
[0.01587624 0.11731043 0.86681333]
```

```python
entropy_bits(np.array([0.5, 0.25, 0.25]))
```

```text
1.5
```

```python
sweep_temperature(LOGITS, [0.5, 1.0, 2.0])
```

```text
(array([1.50271532, 2.52573217, 3.09650953]), array([0.61269561, 0.38024152, 0.22636197]))
```

```python
kept_count(np.array([0.1, 0.6, 0.3]), 0.8)
```

```text
2
```
