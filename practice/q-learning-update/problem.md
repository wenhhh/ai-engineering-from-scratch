表格型 Q-learning 和 SARSA 每次根据单步状态转移来学习一张动作价值表。两者都将 $Q[s, a]$ 向目标值推进：Q-learning 在目标中使用最优的下一动作，而 SARSA 使用智能体实际采取的下一动作。在学习表格的同时，epsilon-贪心策略负责选择动作。

## Task

编写三个函数。

1. `q_learning_update(Q, s, a, r, s_next, done, alpha=0.1, gamma=0.99)` 返回执行一次 Q-learning 更新后的表。
2. `sarsa_update(Q, s, a, r, s_next, a_next, done, alpha=0.1, gamma=0.99)` 返回执行一次 SARSA 更新后的表。
3. `epsilon_greedy(Q, s, epsilon, rng)` 返回状态 `s` 下选择的动作。

两种更新都只修改 $Q[s, a]$ 这一项：

$$Q[s, a] \leftarrow Q[s, a] + \alpha \left(y - Q[s, a]\right)$$

Q-learning 的目标值 $y$ 为 $r + \gamma \max_{a'} Q[s', a']$；SARSA 的目标值为 $r + \gamma \, Q[s', a_{next}]$。当 `done` 为 `True` 时，目标值仅为 $r$，不包含下一状态的项。计算目标值时必须使用更新前的 `Q` 表数值。

`epsilon_greedy` 必须严格按以下顺序调用随机数生成器 `rng`：

1. 抽取 `u = rng.random()`。
2. 若 `u < epsilon`，抽取并返回 `rng.integers(n_actions)`。
3. 否则返回 `Q[s]` 中最大值对应的动作；出现并列时返回最小索引。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `Q` | float array | `(n_states, n_actions)` | 动作价值表 |
| `s`, `s_next` | int | | 当前状态与下一状态 |
| `a`, `a_next` | int | | 当前动作与下一动作 |
| `r` | float | | 状态转移的奖励 |
| `done` | bool | | 当 `s_next` 为终止状态时为 `True` |
| `alpha` | float | | 学习率步长，取值 0 到 1 |
| `gamma` | float | | 折扣因子，取值 0 到 1 |
| `epsilon` | float | | 随机选择动作的概率，取值 0 到 1 |
| `rng` | `np.random.Generator` | | 随机数生成器 |

- `q_learning_update` 和 `sarsa_update` 返回形状为 `(n_states, n_actions)` 的新浮点数组。
- `epsilon_greedy` 返回一个 Python `int`。

## Constraints

- `1 <= n_states <= 1000` 且 `1 <= n_actions <= 20`。
- `s_next` 可以等于 `s`。
- 不要修改输入表格，请返回一个新表格。
- 仅使用 numpy。

## Examples

```python
Q = np.array([[0.0, 1.0], [2.0, -1.0], [0.5, 0.5]])
q_learning_update(Q, 0, 1, -1.0, 1, False, alpha=0.5, gamma=0.9)
sarsa_update(Q, 0, 1, -1.0, 1, 1, False, alpha=0.5, gamma=0.9)
q_learning_update(Q, 0, 1, -1.0, 1, True, alpha=0.5, gamma=0.9)
```

```text
[[ 0.   0.9]
 [ 2.  -1. ]
 [ 0.5  0.5]]
[[ 0.   -0.45]
 [ 2.   -1.  ]
 [ 0.5   0.5 ]]
[[ 0.   0. ]
 [ 2.  -1. ]
 [ 0.5  0.5]]
```

```python
rng = np.random.default_rng(7)
Q = np.array([[1.0, 3.0, 3.0, 0.0]])
[epsilon_greedy(Q, 0, 0.5, rng) for _ in range(12)]
```

```text
[1, 1, 1, 0, 1, 1, 1, 1, 3, 1, 3, 1]
```
