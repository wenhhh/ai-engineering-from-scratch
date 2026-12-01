最近邻搜索、k-means 聚类和核方法都需要计算一个集合中每个点到另一个集合中每个点的距离。在 Python 中用双重循环遍历点对非常慢，而一次矩阵乘法就能同时算出所有交叉项。余弦相似度也会产生同样结构的向量夹角矩阵。

## Task

编写三个函数。

1. `pairwise_sq_distances(A, B)` 返回欧氏距离平方矩阵，元素 $(i, j)$ 为 $\|a_i - b_j\|^2$。
2. `pairwise_distances(A, B)` 返回欧氏距离矩阵 $\|a_i - b_j\|$。
3. `cosine_similarity_matrix(A, B)` 返回余弦相似度矩阵，元素 $(i, j)$ 为 $a_i \cdot b_j / (\|a_i\| \|b_j\|)$。

利用展开式 $\|a - b\|^2 = \|a\|^2 + \|b\|^2 - 2 a \cdot b$，用一次矩阵乘法算出所有点积，不要对点对做循环。

当两个点相等或非常接近时，浮点舍入误差可能使展开式算出一个略小于 0 的数。请先将平方距离在 0 处截断，再开平方根。

零向量规则：当 $a_i$ 或 $b_j$ 为零向量时，余弦矩阵的元素 $(i, j)$ 设为 `0.0`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `A` | float array | `(N, D)` | `N` 个点，每行一个点 |
| `B` | float array | `(M, D)` | `M` 个维度同为 `D` 的点 |

- `pairwise_sq_distances` 返回形状为 `(N, M)` 的浮点数组，每个值均大于或等于 0。
- `pairwise_distances` 返回形状为 `(N, M)` 的浮点数组。
- `cosine_similarity_matrix` 返回形状为 `(N, M)` 的浮点数组，每个值都在 -1 到 1 之间。

## Constraints

- `1 <= N, M <= 500` 且 `1 <= D <= 512`。
- 行可以是零向量，元素数值可达 `1e5`。
- 不要修改输入数组。
- 仅使用 numpy。

## Examples

```python
A = np.array([[0.0, 0.0], [3.0, 4.0]])
B = np.array([[3.0, 0.0], [0.0, 4.0], [3.0, 4.0]])
pairwise_sq_distances(A, B)
```

```text
[[ 9. 16. 25.]
 [16.  9.  0.]]
```

```python
pairwise_distances(A, B)
```

```text
[[3. 4. 5.]
 [4. 3. 0.]]
```

```python
cosine_similarity_matrix(A, B)
```

```text
[[0.  0.  0. ]
 [0.6 0.8 1. ]]
```

`A` 的第一行是零向量，因此其对应行的相似度全为 0。
