GRPO 在不使用价值网络（value network）的情况下用强化学习训练语言模型。对于每个提示词，它采样一组共 $G$ 个回答并分别打分。每个回答的基线就是所属分组的平均奖励。更新过程采用 PPO 的裁剪代理目标，并附加一个指向冻结参考模型的 KL 惩罚项。

## Task

编写三个函数。

1. `group_advantages(rewards, eps=1e-8)` 返回组内相对优势。
2. `kl_k3(logp, ref_logp)` 返回每个词元的 KL 散度 k3 估计值。
3. `grpo_objective(logp, old_logp, ref_logp, advantages, mask, clip_eps=0.2, beta=0.04)` 以浮点数返回 GRPO 目标函数值，训练过程会最大化该值。

**优势值。** `rewards` 的每一行代表一个分组。对于所在分组均值为 $\mu$、总体标准差为 $\sigma$（除以 $G$，而不是 $G - 1$）的奖励 $r_i$：

$$A_i = \frac{r_i - \mu}{\sigma + \varepsilon}$$

采用结果奖励时，回答 $i$ 的每个词元获得相同的优势值 $A_i$。

**k3 估计量。** 对于具有对数概率 $\log \pi_\theta$ 和 $\log \pi_{ref}$ 的单个词元：

$$\hat{D}_{KL} = \frac{\pi_{ref}}{\pi_\theta} - \log \frac{\pi_{ref}}{\pi_\theta} - 1$$

**目标函数。** 对于回答 $i$ 的第 $t$ 个词元，令 $\rho_{i,t} = \exp(\log \pi_\theta - \log \pi_{old})$。则有：

$$J = \frac{1}{N} \sum_{i=1}^{N} \frac{1}{|o_i|} \sum_{t \in o_i} \Big[ \min\big(\rho_{i,t} A_i,\ \mathrm{clip}(\rho_{i,t}, 1 - \epsilon, 1 + \epsilon)\, A_i\big) - \beta\, \hat{D}_{KL,i,t} \Big]$$

其中 $N$ 为回答数量，$o_i$ 为回答 $i$ 的有效词元集合（即 `mask` 为 `True` 的位置），$|o_i|$ 为有效词元个数。先对每个回答内的有效词元求平均，再对所有回答求平均。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `rewards` | 浮点数组 | `(num_groups, G)` | 每个回答的奖励，每行一个分组 |
| `eps` | 浮点数 | | 加在标准差上的微小常数 |
| `logp` | 浮点数组 | `(N, L)` | 当前策略下各采样词元的对数概率 |
| `old_logp` | 浮点数组 | `(N, L)` | 采样出这些回答的旧策略下的对数概率 |
| `ref_logp` | 浮点数组 | `(N, L)` | 参考策略下的对数概率 |
| `advantages` | 浮点数组 | `(N,)` | 每个回答一个优势值 |
| `mask` | 布尔数组 | `(N, L)` | 有效词元为 `True`，填充位置为 `False` |
| `clip_eps` | 浮点数 | | 裁剪范围 $\epsilon$ |
| `beta` | 浮点数 | | KL 惩罚项权重 |

- `group_advantages` 返回形状为 `(num_groups, G)` 的浮点数组。
- `kl_k3` 返回与输入形状相同的浮点数组。
- `grpo_objective` 返回 Python `float`。

## Constraints

- `1 <= G, N <= 64` 且 `1 <= L <= 512`。
- 每个回答至少包含一个有效词元。
- 填充词元可能包含任意有限数值，且绝不能影响结果。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
group_advantages(np.array([[1.0, 0.0, 0.0, 1.0], [0.0, 0.0, 1.0, 0.0]]))
kl_k3(np.array([-1.0, -2.0, -0.5]), np.array([-1.0, -1.5, -1.0]))
```

```text
[[ 0.99999998 -0.99999998 -0.99999998  0.99999998]
 [-0.57735026 -0.57735026  1.73205077 -0.57735026]]
[0.         0.14872127 0.10653066]
```

```python
logp = np.array([[-1.0, -0.5, -2.0], [-0.3, -1.2, 0.0]])
old_logp = np.array([[-1.1, -0.5, -1.0], [-0.6, -1.0, 0.0]])
ref_logp = np.array([[-1.2, -0.4, -1.5], [-0.4, -1.1, 0.0]])
advantages = np.array([1.0, -1.0])
mask = np.array([[True, True, True], [True, True, False]])
grpo_objective(logp, old_logp, ref_logp, advantages, mask)
grpo_objective(logp, old_logp, ref_logp, advantages, mask, clip_eps=0.2, beta=0.0)
```

```text
-0.13122323326245566
-0.1299723302889813
```
