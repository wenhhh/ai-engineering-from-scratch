混合专家（MoE）层将每个词元发送到众多专家中的少数几个。路由器为每个专家输出一个未归一化分数（logit）。该层保留分数最高的前 k 个专家，并用门控权重混合它们的输出。Switch Transformer 论文添加了一个辅助损失，促使路由器将词元均匀分散到各个专家。

## Task

编写两个函数。

1. `route(logits, top_k)` 返回每个词元选中的专家及其门控权重。
2. `load_balancing_loss(logits, top_k)` 以浮点数形式返回辅助负载均衡损失。

**路由（Routing）。** 对每个词元，按 logit 从大到小对专家排序，保留前 $k$ 个专家。当两个 logit 相等时，索引较小的专家排在前面。门控权重仅在选中的 $k$ 个 logits 上计算 Softmax：

$$g_{t,j} = \frac{\exp(z_{t,j})}{\sum_{i \in \text{top-}k(t)} \exp(z_{t,i})}$$

这等价于对所有 $E$ 个专家计算完整 Softmax 后，在选中的 $k$ 个专家上重新归一化。单个词元的门控权重之和为 1。门控矩阵的第 $j$ 列对应 `top_idx` 第 $j$ 列的专家。

**负载均衡损失（Load-balancing loss）。** 设 $T$ 为词元数，$E$ 为专家数。

- $f_i$ 是全部 $T k$ 次分配中分派给专家 $i$ 的比例：前 $k$ 名中包含专家 $i$ 的词元数量除以 $T k$。
- $P_i = \frac{1}{T} \sum_t p_{t,i}$，其中 $p_t$ 是词元 $t$ 在全部 $E$ 个专家 logits 上的完整 Softmax 概率。
- 损失为 $\mathcal{L} = E \sum_{i=1}^{E} f_i P_i$。

当 $k = 1$ 时，这就是原论文中的损失。路由器完全均匀时损失为 1；所有词元都集中到同一个专家时，损失趋近于 $E$。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `logits` | float array | `(T, E)` | 每个词元对应各专家的路由器 logit |
| `top_k` | int | | 每个词元选择的专家数量 |

- `route` 返回二元组 `(top_idx, gates)`。
- `top_idx` 是形状为 `(T, top_k)` 的整数数组。第 `t` 行存放选中的专家索引，按 logit 从大到小排列。
- `gates` 是形状为 `(T, top_k)` 的浮点数组。
- `load_balancing_loss` 返回一个 Python 浮点数。

## Constraints

- `1 <= T <= 256`，`1 <= E <= 64` 且 `1 <= top_k <= E`。
- Logits 的绝对值可达到 1000，门控权重必须保持有限。
- $f_i$ 来自真实分配计数，不要使用概率来计算 $f_i$。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
logits = np.array([[2.0, 1.0, 0.5, -1.0], [0.0, 3.0, 3.0, 1.0], [1.0, 1.0, 1.0, 1.0]])
top_idx, gates = route(logits, 2)
```

```text
top_idx
[[0 1]
 [1 2]
 [0 1]]
gates
[[0.73105858 0.26894142]
 [0.5        0.5       ]
 [0.5        0.5       ]]
```

```python
load_balancing_loss(logits, 2)
load_balancing_loss(logits, 1)
load_balancing_loss(np.zeros((5, 4)), 2)
```

```text
1.2008139315343698
1.1983721362825372
1.0
```
