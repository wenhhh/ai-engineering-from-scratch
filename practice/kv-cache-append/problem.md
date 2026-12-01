解码器每次生成一个词元。如果不使用缓存，每生成一个新词元都要重新计算整个前缀的键和值。键值缓存（KV Cache）把每一步的键和值各保存一次，这样每个新词元只需让自己的单个查询与已保存的键和值做注意力计算即可。

## Task

编写一个类 `KVCache` 和一个函数 `decode_step`。

`KVCache(max_len, d_k, d_v)` 创建一个最多可容纳 `max_len` 步的空缓存，包含以下方法：

1. `append(k, v)` 在缓存已有步骤之后追加一步或多步。一维形状为 `(d_k,)` 的 `k` 表示 1 步；二维形状为 `(n, d_k)` 的 `k` 表示 `n` 步。同样的规则适用于 `v`。
2. `keys()` 按追加顺序返回已存储的键，形状为 `(len, d_k)`。
3. `values()` 返回已存储的值，形状为 `(len, d_v)`。
4. `len(cache)` 返回已存储的步数。

在以下两种情况下，`append` 应抛出 `ValueError`：

- 剩余容量不足，即 `len(cache) + n > max_len`；
- `k` 和 `v` 包含的步数不同。

当 `append` 抛出异常时，缓存内容不得发生任何变化。

`decode_step(q, cache)` 在缓存上计算单个查询的注意力。设 $K$ 为 `cache.keys()`、$V$ 为 `cache.values()`。分数为 $s = K q / \sqrt{d_k}$，权重为 $s$ 的 softmax，输出为权重与 $V$ 的加权和。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `max_len` | 整数 | | 缓存可容纳的最大步数 |
| `d_k`, `d_v` | 整数 | | 单个键和单个值的维度大小 |
| `k` | 浮点数组 | `(d_k,)` 或 `(n, d_k)` | 1 步或 `n` 个新步的键 |
| `v` | 浮点数组 | `(d_v,)` 或 `(n, d_v)` | 对应步骤的值 |
| `q` | 浮点数组 | `(d_k,)` | 当前步的查询向量 |
| `cache` | `KVCache` | | 至少已存有一步的缓存实例 |

- `append` 返回 `None`。
- `decode_step` 返回元组 `(output, weights)`。
- `output` 是形状为 `(d_v,)` 的浮点数组。
- `weights` 是形状为 `(len(cache),)` 的浮点数组。

## Constraints

- `1 <= max_len <= 256` 且 `1 <= d_k, d_v <= 64`。
- 分数可能大于 1000，输出必须保持有限。
- 缓存必须保存数据的副本。调用方随后修改传入的 `k` 或 `v` 时，不得影响缓存内部数据。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
cache = KVCache(4, 2, 2)
cache.append(np.array([[1.0, 0.0], [0.0, 1.0]]), np.array([[1.0, 2.0], [3.0, 4.0]]))
len(cache)
cache.append(np.array([1.0, 1.0]), np.array([5.0, 6.0]))
len(cache)
cache.values()
```

```text
2
3
[[1. 2.]
 [3. 4.]
 [5. 6.]]
```

```python
output, weights = decode_step(np.array([1.0, 0.0]), cache)
```

```text
output
[3. 4.]
weights
[0.40111209 0.19777581 0.40111209]
```

```python
cache.append(np.zeros((2, 2)), np.zeros((2, 2)))
```

```text
ValueError: the cache is full
```

抛出错误后，`len(cache)` 仍为 `3`。
