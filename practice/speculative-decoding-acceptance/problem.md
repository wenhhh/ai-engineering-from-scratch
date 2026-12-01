推测解码能在不改变大语言模型输出分布的前提下加快文本生成速度。一个较小的草稿模型先提出几个词元，较大的目标模型在一次前向传播中同时验证它们，随后通过一套拒绝采样规则保证最终输出分布与目标模型完全一致。

## Task

编写四个函数。在本题中，$p$ 表示**目标**模型的概率分布，$q$ 表示**草稿**模型的概率分布，词表大小为 $V$。

1. `acceptance_rate(target, draft)` 返回 $\alpha = \sum_x \min(p(x), q(x))$，即规则接受单个草稿词元的概率。
2. `residual_distribution(target, draft)` 返回 $\mathrm{norm}(\max(0, p - q))$：即 0 与 $p - q$ 逐元素取最大值后除以其总和。当总和为 0 时，将 `target` 作为浮点数组复制一份返回。
3. `speculative_step(target_probs, draft_probs, draft_tokens, rng)` 对 $\gamma$ 个草稿词元执行验证步，并返回输出的词元列表。
4. `expected_tokens(alpha, gamma)` 返回单步预期生成的词元数 $(1 - \alpha^{\gamma + 1}) / (1 - \alpha)$。当 $\alpha = 1$ 时返回 $\gamma + 1$。

`speculative_step` 按以下步骤执行，随机抽取的顺序是任务契约的一部分：

1. 对每个草稿词元 $x_i$，其中 $i$ 从 0 到 $\gamma - 1$，记 $p_i$ 为 `target_probs` 的第 $i$ 行，$q_i$ 为 `draft_probs` 的第 $i$ 行。
2. 抽取 $u$ = `rng.random()`。当 $u < \min(1, p_i(x_i) / q_i(x_i))$ 时，接受 $x_i$ 并加入输出，然后检查下一个草稿词元。
3. 否则，使用 `rng.choice(V, p=r)` 从 $p_i$ 与 $q_i$ 的残差分布 $r$ 中抽取一个词元，将其加入输出后直接返回输出。
4. 当所有 $\gamma$ 个草稿词元都被接受时，使用 `rng.choice(V, p=p_gamma)` 从 `target_probs` 的最后一行抽取一个奖励词元，加入输出后返回。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `target` | float array | `(V,)` | 目标分布 $p$ |
| `draft` | float array | `(V,)` | 草稿分布 $q$ |
| `target_probs` | float array | `(gamma + 1, V)` | 每个草稿位置及额外一个位置的目标分布 |
| `draft_probs` | float array | `(gamma, V)` | 每个草稿位置的草稿分布 |
| `draft_tokens` | list of int | 长度为 `gamma` | 草稿模型采样得到的词元 |
| `rng` | `np.random.Generator` | | 所有随机抽取的数据源 |
| `alpha` | float | | 0 到 1 之间的接受率 |
| `gamma` | int | | 草稿词元的数量 |

- `acceptance_rate` 返回一个 Python 浮点数。
- `residual_distribution` 返回形状为 `(V,)`、和为 1 的浮点数组。
- `speculative_step` 返回长度为 1 到 `gamma + 1` 的 Python 整数列表。
- `expected_tokens` 返回一个 Python 浮点数。

## Constraints

- `2 <= V <= 64` 且 `0 <= gamma <= 8`，每行概率之和均为 1。
- 由于草稿词元由草稿模型采样产生，每个草稿词元均满足 $q_i(x_i) > 0$；目标概率 $p_i(x_i)$ 可以为 0。
- 仅按上述顺序调用 `rng.random()` 和 `rng.choice(V, p=...)`，不要执行任何其他随机抽取。
- 不要修改输入数组或草稿词元列表。
- 仅使用 numpy。

## Examples

```python
target = np.array([0.5, 0.3, 0.2, 0.0])
draft = np.array([0.25, 0.25, 0.25, 0.25])
acceptance_rate(target, draft)
residual_distribution(target, draft)
```

```text
0.7
[0.83333333 0.16666667 0.         0.        ]
```

```python
target_probs = np.array([[0.5, 0.3, 0.2, 0.0], [0.1, 0.6, 0.2, 0.1], [0.25, 0.25, 0.25, 0.25]])
draft_probs = np.array([[0.25, 0.25, 0.25, 0.25], [0.4, 0.2, 0.2, 0.2]])
speculative_step(target_probs, draft_probs, [0, 1], np.random.default_rng(0))
speculative_step(target_probs, draft_probs, [3, 0], np.random.default_rng(0))
speculative_step(target_probs, draft_probs, [0, 0], np.random.default_rng(3))
```

```text
[0, 1, 0]
[0]
[0, 0, 3]
```

```python
expected_tokens(0.8, 4), expected_tokens(1.0, 4), expected_tokens(0.0, 4)
```

```text
(3.3616, 5.0, 1.0)
```
