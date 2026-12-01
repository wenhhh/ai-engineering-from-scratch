语言模型为词表中的每个词元输出一个未归一化分数（logit），解码器必须根据这些 logits 选出下一个词元。温度、Top-k 和 Top-p 会在抽取之前改变分布形状，课程中的所有对话模型都依赖这一采样步骤。

## Task

编写四个函数。每个 `logits` 参数都是长度为 $V$ 的一维浮点数组。

1. `top_k_filter(logits, k)` 保留最大的 `k` 个 logit，其余全部设为 `-np.inf`。按 logit 从大到小排序，相同时索引较小者优先。如果 `k >= V`，保留全部元素。
2. `top_p_filter(logits, p)` 计算 $\mathrm{softmax}(z)$ 并按概率从大到小排序（使用相同的并列规则），保留累积概率 $\ge p$ 的最短前缀。使累积和达到 $p$ 的那个词元也必须保留。如果因浮点舍入导致没有任何前缀达到 $p$，则保留全部词元。其余位置均设为 `-np.inf`。
3. `sampling_probs(logits, temperature=1.0, top_k=None, top_p=None)` 返回最终的概率分布，按以下顺序执行：
   1. 将 logits 除以 `temperature`。
   2. 若 `top_k` 不为 `None`，应用 `top_k_filter`。
   3. 若 `top_p` 不为 `None`，对第 2 步的结果应用 `top_p_filter`。
   4. 计算 Softmax，被过滤掉的词元概率严格为 0。
4. `sample(logits, rng, temperature=1.0, top_k=None, top_p=None)` 抽取一个词元索引。先用 `sampling_probs` 计算概率，只调用一次 `u = rng.random()`。设 $c$ 为按词表顺序计算的累积概率和，返回满足 $u < c_i$ 的最小索引 $i$。若因舍入没有任何索引满足条件，返回概率大于 0 的最大索引。

$z$ 的 Softmax 为 $e^{z_i} / \sum_j e^{z_j}$，等于 `-np.inf` 的位置对应概率 0。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `logits` | float array | `(V,)` | 每个词元的分数 |
| `k` | int | 标量 | 要保留的词元数量，`k >= 1` |
| `p` | float | 标量 | 要保留的概率质量，`0 < p <= 1` |
| `temperature` | float | 标量 | logits 的除数，`temperature > 0` |
| `rng` | `np.random.Generator` | 对象 | 随机数生成器 |

- `top_k_filter` 和 `top_p_filter` 返回形状为 `(V,)` 的浮点数组，保留项保持原输入值，移除项为 `-np.inf`。
- `sampling_probs` 返回形状为 `(V,)` 且总和为 1 的浮点数组。
- `sample` 返回一个 `int`。

## Constraints

- `1 <= V <= 50000`。
- Logits 为有限浮点数，可能大于 700。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
logits = np.array([2.0, 1.0, 0.5, 0.5, -1.0])
top_k_filter(logits, 3)
```

```text
[ 2.   1.   0.5 -inf -inf]
```

索引 2 和 3 的 logit 相等，因此保留索引较小的 2。

```python
top_p_filter(logits, 0.8)
```

```text
[ 2.   1.   0.5 -inf -inf]
```

排序后概率的累积和依次为 0.5365、0.7339 和 0.8536。第三个词元使累积和达到 0.8，因此被保留。

```python
sampling_probs(logits, temperature=0.5, top_k=3)
```

```text
[0.84379473 0.1141952  0.04201007 0.         0.        ]
```

```python
sample(logits, np.random.default_rng(0), top_k=3)
```

```text
1
```
