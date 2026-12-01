BM25 是关键词搜索中的标准排序函数。它会给多次包含罕见查询词的文档赋予高分，并对文档长度进行校正。混合检索流水线通常将 BM25 与稠密向量检索并行运行。

## Task

编写三个函数。文档与查询均为已完成分词的词元列表。

1. `idf(corpus, term)` 返回单个词项的逆文档频率（IDF）。
2. `bm25_scores(corpus, query, k1=1.5, b=0.75)` 返回每篇文档针对该查询的 BM25 分数。
3. `rank(corpus, query, top_k, k1=1.5, b=0.75)` 返回得分最高的 `top_k` 篇文档的索引。

设 $N$ 为文档总数，$n(t)$ 为至少包含一次词项 $t$ 的文档数量。使用以下 idf 公式：

$$\mathrm{idf}(t) = \ln\left(1 + \frac{N - n(t) + 0.5}{n(t) + 0.5}\right)$$

设 $f(t, d)$ 为词项 $t$ 在文档 $d$ 中出现的次数，$|d|$ 为文档 $d$ 的词元数，$\mathrm{avgdl}$ 为所有文档 $|d|$ 的平均值。文档 $d$ 的分数为：

$$\mathrm{score}(d) = \sum_{t \in \text{query}} \mathrm{idf}(t) \cdot \frac{f(t, d)\,(k_1 + 1)}{f(t, d) + k_1 \left(1 - b + b \frac{|d|}{\mathrm{avgdl}}\right)}$$

求和遍历查询列表。若某个词项在查询中出现两次，则其权重累加两次。对于 $f(t, d) = 0$ 的词项，贡献为 0。

平局规则：`rank` 按分数从高到低排序。当两篇文档分数相同时，索引较小的文档排在前面。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `corpus` | 字符串列表的列表 | `N` 篇文档 | 每篇文档的词元列表 |
| `query` | 字符串列表 | 任意长度 | 查询词元列表，允许重复 |
| `term` | 字符串 | 标量 | 单个词元 |
| `k1` | 浮点数 | 标量 | 词频饱和参数，默认 `1.5` |
| `b` | 浮点数 | 标量 | 取值 0 到 1 的长度归一化权重，默认 `0.75` |
| `top_k` | 整数 | 标量 | 返回的文档索引数量 |

- `idf` 返回一个 Python `float`。
- `bm25_scores` 返回形状为 `(N,)` 的浮点数组，第 `i` 项为文档 `i` 的分数。
- `rank` 返回包含 `top_k` 个整数文档索引的列表，最优者排在最前。

## Constraints

- `1 <= N <= 200`，每篇文档最多包含 200 个词元。
- 允许存在空文档，但至少有一篇文档包含词元。
- `0 <= b <= 1`，`k1 > 0` 且 `1 <= top_k <= N`。
- 不要修改传入的语料库或查询。
- 仅使用 Python 和 NumPy。

## Examples

```python
corpus = [
    ["the", "cat", "sat"],
    ["the", "dog", "sat", "on", "the", "mat"],
    ["cat", "cat", "food"],
    ["dogs", "and", "cats"],
]
idf(corpus, "cat"), idf(corpus, "zebra")
```

```text
(0.6931471805599453, 2.302585092994046)
```

```python
bm25_scores(corpus, ["cat", "sat"])
```

```text
[1.5234004  0.54578518 1.05823997 0.        ]
```

```python
rank(corpus, ["cat", "sat"], 3)
```

```text
[0, 2, 1]
```

文档 3 包含 `cats` 而不是 `cat`。词元必须精确匹配，因此其得分为 0。
