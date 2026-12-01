学习率决定了梯度下降是收敛、龟速爬行还是直接发散爆炸。学习率扫描是对任何新模型做的第一个实验：用每个学习率各自训练，记录最终损失，再挑选合适的学习率。在这个实验中，你将在一个小型线性回归上运行学习率扫描，并将实验结果与理论给出的稳定上界做对比。

`support.py` 提供了数据、学习率网格和训练器。`make_regression(seed)` 返回形状为 `(64, 4)` 的 `X` 与形状为 `(64,)` 的 `y`。`train(X, y, lr, steps)` 从 $w = 0$ 开始在均方误差上执行全批量梯度下降，返回包含每一步之前及最后一步之后损失的数组，共 `steps + 1` 个值。当损失超过 `1e10` 时，训练器会停止并用 `inf` 填充曲线的剩余部分。

## Task

编写五个辅助函数和 `answers()`。

1. `run_sweep(X, y, lrs, steps=STEPS)` 返回形状为 `(len(lrs), steps + 1)` 的浮点数组，第 $i$ 行是 `train(X, y, lrs[i], steps)`。
2. `is_diverged(losses)` 在最终损失不是有限数或大于初始损失时返回 `True`，否则返回 `False`。
3. `best_lr(lrs, curves)` 在所有未发散的运行中返回最终损失最低的学习率。如果两个学习率的最终损失相同，返回较小的学习率；如果全部发散，返回 `None`。
4. `smallest_diverging_lr(lrs, curves)` 按数值大小返回发生发散的最小学习率；如果没有运行发散，返回 `None`。
5. `stability_bound(X)` 返回 $2 / \lambda_{max}$，其中 $\lambda_{max}$ 是均方误差的海森矩阵 $H = \frac{2}{n} X^T X$ 的最大特征值。

随后在 `answers()` 中完成实验：

1. 使用 `make_regression(seed=0)` 生成数据。
2. 在 `LEARNING_RATES` 上扫描学习率，每个学习率训练 `STEPS` 步。
3. 测量每次运行的最终损失，将最优学习率报告为 `best_lr`，将其最终损失报告为 `best_final_loss`。
4. 将发生发散的最小学习率报告为 `smallest_diverging_lr`。
5. 在同一 `X` 上计算理论稳定上界，并报告为 `stability_bound`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `X` | 浮点数组 | `(n, d)` | 输入特征，每行一个样本 |
| `y` | 浮点数组 | `(n,)` | 目标值 |
| `lrs` | 浮点数列表 | `(k,)` | 按任意顺序排列的学习率 |
| `steps` | 整数 | 标量 | 梯度步数 |
| `losses` | 浮点数组 | `(steps + 1,)` | 单条损失曲线 |
| `curves` | 浮点数组 | `(k, steps + 1)` | 按 `lrs` 顺序排列的各学习率损失曲线 |

- `run_sweep` 返回形状为 `(k, steps + 1)` 的浮点数组。
- `is_diverged` 返回布尔值。
- `best_lr` 和 `smallest_diverging_lr` 返回 `lrs` 中的一个元素或 `None`。
- `stability_bound` 返回浮点数。
- `answers()` 返回包含上述四个键的字典，每个值都是 Python `float`。

## Constraints

- 损失曲线中可能包含 `inf` 或 `nan`。
- 不要原地修改输入数组。
- 不要对答案做四舍五入。校验接受与参考运行结果之间 `1e-6` 的相对误差。
- 仅使用 NumPy 和标准库。

## Examples

```python
is_diverged(np.array([1.0, 2.0, 3.0]))
```

```text
True
```

```python
best_lr([0.1, 0.2, 0.3], np.array([[1.0, 0.5], [1.0, 0.2], [1.0, np.inf]]))
```

```text
0.2
```

```python
stability_bound(np.array([[1.0, 0.0], [0.0, 2.0]]))
```

```text
0.5
```

```python
X, y = make_regression(0)
train(X, y, 0.1, 3)
```

```text
[3.95117454 0.8025197  0.6543398  0.57749216]
```
