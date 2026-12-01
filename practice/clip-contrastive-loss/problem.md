CLIP 联合训练一个图像编码器和一个文本编码器。在包含 $N$ 个图文对的批次中，图像 $i$ 只与文本 $i$ 配对，而不与任何其他文本配对。该损失函数拉近匹配对之间的距离，并推远其余 $N^2 - N$ 个不匹配对。零样本分类与图像检索都使用由该损失训练得到的嵌入表示。

## Task

编写三个函数。

1. `similarity_logits(image_emb, text_emb, temperature)` 返回 $N \times N$ 的对数几率（logit）矩阵。
2. `symmetric_infonce(logits)` 以浮点数返回对称对比损失。
3. `symmetric_infonce_grad(logits)` 返回该损失对 `logits` 的梯度。

**对数几率（Logits）。** 将每个图像行向量和每个文本行向量分别除以其 L2 范数，所得结果记为 $\hat{I}$ 和 $\hat{T}$。对数几率矩阵为：

$$S = \frac{\hat{I} \hat{T}^\top}{\tau}$$

其中 $\tau$ 是温度参数。第 $i$ 行表示图像 $i$ 与所有文本的匹配分数，第 $j$ 列表示文本 $j$ 与所有图像的匹配分数。

**损失函数。** 第 $i$ 行和第 $i$ 列的目标都是索引 $i$，即对角线元素。

$$\mathcal{L}_{img} = -\frac{1}{N} \sum_i \log \frac{e^{S_{ii}}}{\sum_j e^{S_{ij}}}, \qquad \mathcal{L}_{txt} = -\frac{1}{N} \sum_j \log \frac{e^{S_{jj}}}{\sum_i e^{S_{ij}}}$$

$$\mathcal{L} = \frac{\mathcal{L}_{img} + \mathcal{L}_{txt}}{2}$$

**梯度。** 返回与 `logits` 形状相同的 $\partial \mathcal{L} / \partial S$。令 $R$ 为 $S$ 每行的 softmax，令 $C$ 为 $S$ 每列的 softmax。单个交叉熵的梯度等于其 softmax 减去独热（one-hot）目标向量。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `image_emb` | 浮点数组 | `(N, d)` | 每行一个图像嵌入 |
| `text_emb` | 浮点数组 | `(N, d)` | 每行一个文本嵌入，第 $i$ 行与图像 $i$ 配对 |
| `temperature` | 浮点数 | | $\tau > 0$，对数几率须除以该值 |
| `logits` | 浮点数组 | `(N, N)` | 对数几率矩阵，行为图像，列为文本 |

- `similarity_logits` 返回形状为 `(N, N)` 的浮点数组。
- `symmetric_infonce` 返回一个 Python 浮点数。
- `symmetric_infonce_grad` 返回形状为 `(N, N)` 的浮点数组。

## Constraints

- `1 <= N <= 256` 且 `1 <= d <= 512`。
- 任意嵌入行都不会全为零。
- `0.01 <= temperature <= 1`。
- `symmetric_infonce` 及其梯度可能接收绝对值高达 1000 的任意有限 logits，结果必须保持有限。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
image_emb = np.array([[1.0, 0.0], [0.0, 2.0], [1.0, 1.0]])
text_emb = np.array([[2.0, 0.0], [1.0, 1.0], [0.0, 3.0]])
logits = similarity_logits(image_emb, text_emb, 0.5)
```

```text
[[2.         1.41421356 0.        ]
 [0.         1.41421356 2.        ]
 [1.41421356 2.         1.41421356]]
```

```python
symmetric_infonce(logits)
symmetric_infonce_grad(logits)
```

```text
0.9905556060000382
[[-0.13632819  0.09873442  0.02666175]
 [ 0.02666175 -0.23459891  0.19700514]
 [ 0.09873442  0.15772852 -0.23459891]]
```

```python
symmetric_infonce(np.zeros((4, 4)))
```

```text
1.3862943611198906
```
