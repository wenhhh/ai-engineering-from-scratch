REINFORCE 算法用每个动作之后获得的回报来缩放其梯度。这一回报称为未来累计回报（reward to go）：即从当前步到回合结束的所有奖励的折扣求和。经验回放或采样缓冲区（rollout buffer）常常把多个回合拼接在同一个数组中，并在每个回合的最后一步标记 done 标志。

## Task

编写三个函数。

1. `returns_to_go(rewards, gamma)` 返回单个回合的未来累计回报。对于长度为 $T$ 的回合，$G_{T-1} = r_{T-1}$，且对于 $t < T - 1$ 有 $G_t = r_t + \gamma G_{t+1}$。
2. `batch_returns(rewards, dones, gamma)` 返回拼接在同一个数组中的多个回合的未来累计回报。当 `dones[t]` 为 `True` 时，第 $t$ 步是其所属回合的最后一步，因此 $G_t = r_t$；否则 $G_t = r_t + \gamma G_{t+1}$。批次的最后一步没有下一步，即使其 done 标志为 `False`，也令其后面的 $G_{t+1} = 0$。
3. `normalize(returns)` 返回 $(G - \mu) / (\sigma + 10^{-8})$。其中 $\mu$ 是均值，$\sigma$ 是总体标准差（`ddof = 0`）。当数组少于 2 个元素时，原样返回值的副本。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `rewards` | 浮点数组 | `(T,)` | 每一步的奖励 |
| `dones` | 布尔数组 | `(T,)` | 每个回合最后一步为 `True` |
| `gamma` | 浮点数 | 标量 | 折扣因子，取值 0 到 1 |
| `returns` | 浮点数组 | `(T,)` | 待归一化的回报 |

每个函数都返回形状为 `(T,)` 的浮点数组。

## Constraints

- `1 <= T <= 1000` 且 `0 <= gamma <= 1`。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
returns_to_go(np.array([1.0, 0.0, 2.0]), 0.9)
```

```text
[2.62 1.8  2.  ]
```

```python
rewards = np.array([1.0, 1.0, 1.0, 1.0, 1.0])
dones = np.array([False, True, False, False, True])
batch_returns(rewards, dones, 0.5)
```

```text
[1.5  1.   1.75 1.5  1.  ]
```

```python
normalize(np.array([1.0, 2.0, 3.0, 4.0]))
```

```text
[-1.34164077 -0.44721359  0.44721359  1.34164077]
```
