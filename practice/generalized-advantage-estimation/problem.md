演员—评论家（Actor-Critic）方法需要为每一步计算一个优势值（Advantage）：即该动作比评论家（Critic）预期好多少。广义优势估计（GAE）将单步 TD 误差与更长期的回报混合起来，参数 $\lambda$ 控制两者的混合比例。A2C 和 PPO 在每次采样（rollout）中都会使用 GAE。

## Task

编写两个函数。

1. `td_errors(rewards, values, dones, gamma)` 返回每一步的 TD 误差：$\delta_t = r_t + \gamma (1 - d_t) V_{t+1} - V_t$。
2. `gae(rewards, values, dones, gamma, lam)` 返回元组 `(advantages, returns)`。

优势值从最后一步向第一步递推计算：

$A_{T-1} = \delta_{T-1}$，且对于 $t < T - 1$ 有 $A_t = \delta_t + \gamma \lambda (1 - d_t) A_{t+1}$。

回报即评论家的训练目标：$R_t = A_t + V_t$。

其中，当 `dones[t]` 为 `True` 时 $d_t$ 取 1，否则取 0。第 $t$ 步出现 done 标志意味着第 $t$ 步是该回合的最后一步，此时下一步状态价值和下一步优势值均为 0。

数组 `values` 包含 $T + 1$ 个元素。`values[t]` 是第 $t$ 步状态的评论家估值，`values[T]` 是引导价值（bootstrap value），即最后一步之后状态的评论家估值，仅当最后一步的 done 标志不为真时才会使用它。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `rewards` | 浮点数组 | `(T,)` | 每一步的奖励 |
| `values` | 浮点数组 | `(T + 1,)` | 每个状态的评论家估值，随后是引导价值 |
| `dones` | 布尔数组 | `(T,)` | 每个回合最后一步为 `True` |
| `gamma` | 浮点数 | 标量 | 折扣因子，取值 0 到 1 |
| `lam` | 浮点数 | 标量 | GAE 参数 $\lambda$，取值 0 到 1 |

- `td_errors` 返回形状为 `(T,)` 的浮点数组。
- `gae` 返回由两个形状为 `(T,)` 的浮点数组组成的元组：先是优势值，后是回报。

## Constraints

- `1 <= T <= 1000`。
- 不要对优势值做归一化，归一化属于单独的步骤。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
rewards = np.array([1.0, 0.0, 1.0])
values = np.array([0.5, 0.4, 0.3, 0.2])
dones = np.array([False, False, True])
td_errors(rewards, values, dones, 0.9)
```

```text
[ 0.86 -0.13  0.7 ]
```

```python
gae(rewards, values, dones, 0.9, 0.8)
```

```text
(array([1.12928, 0.374  , 0.7    ]), array([1.62928, 0.774  , 1.     ]))
```

```python
rewards = np.array([1.0, 1.0, 1.0, 1.0])
values = np.array([1.0, 2.0, 1.0, 2.0, 3.0])
dones = np.array([False, True, False, False])
gae(rewards, values, dones, 0.5, 0.5)
```

```text
(array([ 0.75 , -1.   ,  1.125,  0.5  ]), array([1.75 , 1.   , 2.125, 2.5  ]))
```
