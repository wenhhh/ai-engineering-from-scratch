决策树通过将节点划分为两个子节点来生长。在每个节点上，它都会尝试每个特征与每个候选阈值，并保留能产生最纯净子节点的划分。基尼不纯度（Gini impurity）用于衡量节点内标签的混杂程度。这一搜索是每棵决策树、随机森林与梯度提升树的核心。

## Task

编写四个函数。

1. `gini_impurity(labels)` 返回 $G = 1 - \sum_c p_c^2$，其中 $p_c$ 是类别 $c$ 在标签中所占的比例。空集合的 $G = 0.0$。
2. `split_impurity(x, y, threshold)` 返回按单个特征划分后的加权不纯度。左子节点包含满足 $x \le$ `threshold` 的样本，右子节点包含满足 $x >$ `threshold` 的样本。其值为 $\frac{n_L}{n} G(y_L) + \frac{n_R}{n} G(y_R)$。
3. `best_threshold(x, y)` 返回单个特征的最优划分 `(threshold, impurity)`。
4. `best_split(X, y)` 返回所有特征上的最优划分 `(feature, threshold, impurity)`。

遵循以下规则。

- 候选阈值：将该特征的所有唯一值排序，每两个相邻唯一值的中点 $(v_i + v_{i+1}) / 2$ 构成一个候选阈值。
- 最优划分具有最低的加权不纯度。
- 平局规则：按阈值从低到高、特征索引从 0 开始依次测试。只有当候选划分的不纯度比当前最优值低超过 `1e-12` 时，才替换当前最优划分。因此平局时，较低的阈值和较低的特征索引胜出。
- 只有一个唯一值的特征没有候选阈值。此时 `best_threshold` 返回 `None`，`best_split` 跳过该特征。
- 当没有任何特征存在候选阈值时，`best_split` 返回 `None`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `labels`, `y` | 整数数组 | `(n,)` | 每个样本的类别，任意整数 |
| `x` | 浮点数组 | `(n,)` | 单个特征的所有取值 |
| `threshold` | 浮点数 | 标量 | 划分阈值 |
| `X` | 浮点数组 | `(n, d)` | 每行一个样本，每列一个特征 |

- `gini_impurity` 和 `split_impurity` 返回 Python `float`。
- `best_threshold` 返回由两个浮点数组成的元组，或 `None`。
- `best_split` 返回由一个 `int` 和两个浮点数组成的元组，或 `None`。

## Constraints

- `1 <= n <= 200` 且 `1 <= d <= 20`。
- 特征允许包含重复值。
- 不要原地修改输入数组。
- 仅使用 NumPy。

## Examples

```python
gini_impurity(np.array([0, 0, 1, 1, 1, 2]))
```

```text
0.6111111111111112
```

```python
x = np.array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0])
y = np.array([0, 0, 1, 0, 1, 1])
split_impurity(x, y, 2.5)
best_threshold(x, y)
```

```text
0.25
(2.5, 0.25)
```

阈值 2.5 和 4.5 都会给出 0.25。平局规则保留 2.5。

```python
X = np.array([[1.0, 1.0], [2.0, 2.0], [3.0, 9.0], [4.0, 3.0], [5.0, 8.0], [6.0, 7.0]])
best_split(X, y)
```

```text
(1, 5.0, 0.0)
```
