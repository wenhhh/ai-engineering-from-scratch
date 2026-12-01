二元（bigram）语言模型仅根据当前字符预测下一个字符。它是利用上下文的最小语言模型，其损失函数与训练 GPT 所用的下一词元交叉熵损失完全相同。在本任务中，你需要用梯度下降训练一张下一字符 logits 表，随后测试检查会在你的代码从未见过的留出文本上评估它。

## Task

编写两个函数。

1. `train(ids, vocab_size, rng)` 在一段较长的字符 ID 序列上训练模型并返回该模型。
2. `next_log_probs(model, prev_ids)` 对 `prev_ids` 中的每个上下文返回 $\log P(\text{next} \mid \text{prev})$。

模型是一个形状为 $(V, V)$ 的矩阵 $W$。第 $a$ 行存放字符 $a$ 之后紧跟字符的 logits，因此 $P(\cdot \mid a) = \mathrm{softmax}(W_a)$。训练样本对为 $(x_t, x_{t+1})$，其中 $t = 0, \dots, T - 2$。使用梯度下降在平均负对数似然上训练 $W$：

$$L = -\frac{1}{T - 1} \sum_{t=0}^{T-2} \log P(x_{t+1} \mid x_t).$$

训练文本是 `support.py` 中的 `TEXT`，内容为课程术语表 `glossary/terms.md` 中前 26 个条目（从“Activation Checkpointing”到“Benchmark Contamination”）的“准确含义（What it actually means）”段落。文本全部转为小写，不在 `VOCAB` 中的字符统一替换为空格。`VOCAB` 共包含 29 个字符：空格、字母 a 到 z、句号和逗号。`encode(text)` 将文本转为 ID，`decode(ids)` 将 ID 转回文本。

训练期间，每执行一步更新调用一次 `practice_check` 中的 `report(step, loss)`，步数从 0 开始。网页端会将这些数值绘制成实时损失曲线，测试检查也会统计调用次数。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `ids` | int array | `(T,)` | 训练文本的字符 ID，取值 0 到 `vocab_size - 1` |
| `vocab_size` | int | | 字符数量，即 29 |
| `rng` | `np.random.Generator` | | 唯一允许使用的随机数源 |
| `model` | any | | `train` 的返回值 |
| `prev_ids` | int array | `(M,)` | 上下文字符 ID |

- `train` 返回训练好的模型，可以是任意 Python 对象（例如矩阵 $W$）。
- `next_log_probs` 返回形状为 `(M, 29)` 的浮点数组，第 $i$ 行存放 `prev_ids[i]` 之后 29 个字符的对数概率。

## Constraints

- 步数预算：最多 300 次更新，因此最多调用 300 次 `report`。
- 目标指标：在来自其他术语表条目的留出文本上，平均负对数似然不超过 2.55 nats/字符（本页面不展示该留出文本）。均匀分布模型的损失为 $\log 29 = 3.367$，忽略上下文的一元模型约为 2.9。
- 使用梯度下降训练，从未在训练文本中出现过的字符对也必须保持有限的对数概率。
- 所有随机数都必须取自 `rng`，相同种子必须产出相同模型。
- 不要修改 `ids`。
- 仅使用 numpy。单次完整提交限时 15 秒。

## Examples

```python
ids = encode(TEXT)
model = train(ids, len(VOCAB), np.random.default_rng(1))
np.exp(next_log_probs(model, encode("q"))[:, encode("u")])
```

```text
[[0.9663]]
```

输出四舍五入保留 4 位小数。在字符 `q` 之后，模型给字母 `u` 分配了 0.9663 的概率。参考实现以接近 0 的 logits 起步，因此首次上报的损失为 3.3666（接近 $\log 29$）；经过 300 步训练后，训练集损失降至 2.3148。一元模型在同一文本上的损失为 2.9110。
