直接偏好优化（DPO）在成对响应上训练语言模型：对于每一对响应，人工偏好其中一个并拒绝另一个。DPO 不需要单独训练奖励模型，而是直接将策略模型与冻结的参考模型之间的对数概率差作为奖励。

## Task

编写三个函数。每个输入都包含批次中 $N$ 对响应各自的一条序列对数概率。

1. `implicit_reward(policy_logprob, ref_logprob, beta)` 返回每对响应的隐式奖励 $r = \beta \, (\log \pi(y \mid x) - \log \pi_{ref}(y \mid x))$。
2. `dpo_loss(...)` 返回整个批次的平均 DPO 损失。
3. `dpo_grad(...)` 返回该平均损失对两个策略对数概率的梯度。

设 $r_w$ 为被偏好响应的隐式奖励，$r_l$ 为被拒绝响应的隐式奖励。第 $i$ 对的差值（margin）为 $z_i = r_{w,i} - r_{l,i}$。损失定义为：

$$L = \frac{1}{N} \sum_{i=1}^{N} -\log \sigma(z_i), \qquad \sigma(z) = \frac{1}{1 + e^{-z}}.$$

损失 $L$ 对第 $i$ 对中被偏好策略对数概率的梯度为 $-\beta \, \sigma(-z_i) / N$，对被拒绝策略对数概率的梯度为 $+\beta \, \sigma(-z_i) / N$。参考对数概率为常数。

## Input and output

在 `dpo_loss` 和 `dpo_grad` 中，四个对数概率参数的顺序完全相同：`policy_logprob_preferred`、`policy_logprob_rejected`、`ref_logprob_preferred`、`ref_logprob_rejected`。

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `policy_logprob` | 浮点数组 | `(N,)` | 策略模型下某个响应的对数概率 |
| `ref_logprob` | 浮点数组 | `(N,)` | 参考模型下同一响应的对数概率 |
| `policy_logprob_preferred` | 浮点数组 | `(N,)` | 每个被偏好响应的策略对数概率 |
| `policy_logprob_rejected` | 浮点数组 | `(N,)` | 每个被拒绝响应的策略对数概率 |
| `ref_logprob_preferred` | 浮点数组 | `(N,)` | 每个被偏好响应的参考对数概率 |
| `ref_logprob_rejected` | 浮点数组 | `(N,)` | 每个被拒绝响应的参考对数概率 |
| `beta` | 浮点数 | | 参考约束强度，大于 0 |

- `implicit_reward` 返回形状为 `(N,)` 的浮点数组。
- `dpo_loss` 返回一个 Python 浮点数。
- `dpo_grad` 返回由两个形状为 `(N,)` 的浮点数组组成的元组 `(grad_preferred, grad_rejected)`。

## Constraints

- `1 <= N <= 1000` 且 `0 < beta <= 10`。
- 对数概率可能低至 `-5000`，差值在正负方向上都可能达到数千。损失与梯度必须保持有限且精确。
- 不要在对数内部加上微小常数，请使用 $-\log \sigma(z)$ 的数值稳定形式。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
policy_preferred = np.array([-12.0, -20.0, -8.0])
policy_rejected = np.array([-15.0, -18.0, -9.0])
ref_preferred = np.array([-13.0, -19.0, -8.5])
ref_rejected = np.array([-14.0, -19.0, -8.5])
implicit_reward(policy_preferred, ref_preferred, 0.1)
implicit_reward(policy_rejected, ref_rejected, 0.1)
```

```text
[ 0.1  -0.1   0.05]
[-0.1   0.1  -0.05]
```

```python
dpo_loss(policy_preferred, policy_rejected, ref_preferred, ref_rejected, 0.1)
```

```text
0.6802247996122515
```

```python
grad_preferred, grad_rejected = dpo_grad(policy_preferred, policy_rejected, ref_preferred, ref_rejected, 0.1)
```

```text
grad_preferred
[-0.01500553 -0.0183278  -0.01583403]
grad_rejected
[0.01500553 0.0183278  0.01583403]
```
