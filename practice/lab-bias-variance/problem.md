模型可能以两种方式偏离真实规律：要么过于简单，在所有训练集上都拟合不好，这叫偏差（bias）；要么过于灵活，在不同训练集之间剧烈波动，这叫方差（variance）。在这个实验中，你将在多组重采样训练集上拟合 1 到 12 次多项式，并测量误差中的这两个组成部分。

`support.py` 提供了真实函数 $f(x) = \sin(1.5x) + 0.5x$、数据生成器、最小二乘多项式拟合函数以及测试点 `X_TEST`（从 $-2.5$ 到 $2.5$ 的 100 个点）。`generate_data(n_samples, noise_std, seed)` 在 $[-3, 3]$ 上均匀采样 $x$，并生成 $y = f(x) + \epsilon$，其中 $\epsilon \sim N(0, \sigma^2)$。

## Task

编写五个辅助函数和 `answers()`。设 `predictions` 每一行对应一轮训练 $b = 1 \dots B$，每一列对应一个测试点 $t = 1 \dots T$，令 $\bar p_t$ 为第 $t$ 列的均值。

1. `decompose(predictions, y_true)` 返回元组 `(bias_sq, variance)`。
   - $\text{bias}^2 = \frac{1}{T} \sum_t (\bar p_t - f_t)^2$。
   - $\text{variance} = \frac{1}{T} \sum_t \frac{1}{B} \sum_b (p_{bt} - \bar p_t)^2$。分母为 $B$，而非 $B - 1$。
2. `expected_test_error(predictions, y_true, noise_std)` 返回 $\frac{1}{BT} \sum_{b,t} (p_{bt} - f_t)^2 + \sigma^2$。
3. `sweep_degrees(degrees, n_rounds, n_train, noise_std, seed=0)` 返回一个字典。每个键是一个多项式次数，每个值是一个包含 `"bias_sq"`、`"variance"` 和 `"test_error"` 键的字典。对于每个次数和从 `0` 到 `n_rounds - 1` 的每一轮 `b`：
   1. 使用 `generate_data(n_train, noise_std, seed=seed + b)` 生成训练集。所有次数都使用同一组训练集。
   2. 用 `fit_polynomial` 拟合模型，并用 `predict_polynomial` 预测 `X_TEST`。
   3. 将预测结果与 `true_function(X_TEST)` 比较。
4. `best_degree(results)` 返回 `test_error` 最低的次数。如果两个次数并列，返回较小的次数。
5. `crossover_degree(results)` 返回满足 `variance` 大于或等于 `bias_sq` 的最小次数。如果没有任何次数满足这一条件，返回 `None`。

随后在 `answers()` 中完成实验：

1. 将多项式次数在 `DEGREES`（1 到 12）范围内扫描，使用 `N_ROUNDS`、`N_TRAIN`、`NOISE_STD` 和 `seed=0`。
2. 测量每个次数下的偏差平方、方差与测试误差。
3. 报告 `best_degree` 及其测试误差 `best_test_error`。
4. 报告 `crossover_degree`。
5. 报告 1 次多项式的偏差平方为 `bias_sq_degree_1`，12 次多项式的方差为 `variance_degree_12`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `predictions` | 浮点数组 | `(B, T)` | 每轮训练在测试点上的一行预测结果 |
| `y_true` | 浮点数组 | `(T,)` | 测试点上不含噪声的真实函数值 |
| `noise_std` | 浮点数 | 标量 | 噪声标准差 $\sigma$ |
| `degrees` | 整数列表 | `(k,)` | 待拟合的多项式次数列表 |
| `n_rounds` | 整数 | 标量 | 训练集轮数 $B$ |
| `n_train` | 整数 | 标量 | 每个训练集包含的样本数 |
| `results` | 字典 | `k` 个键 | `sweep_degrees` 的输出 |

- `decompose` 返回由两个浮点数组成的元组。
- `expected_test_error` 返回一个浮点数。
- `best_degree` 和 `crossover_degree` 返回 `results` 键中的一个整数。`crossover_degree` 可返回 `None`。
- `answers()` 返回包含上述五个键的字典，每个值都是 Python `float`。

## Constraints

- `1 <= B <= 200` 且 `1 <= T <= 200`。
- 不要原地修改输入数组。
- 不要对答案做四舍五入。校验接受与参考运行结果之间 `1e-6` 的相对误差。
- 仅使用 NumPy 和标准库。

## Examples

```python
P = np.array([[1.0, 2.0, 3.0], [3.0, 2.0, 1.0]])
Y = np.array([1.5, 2.0, 2.0])
decompose(P, Y)
```

```text
(0.08333333333333333, 0.6666666666666666)
```

```python
expected_test_error(P, Y, 0.5)
```

```text
1.0
```

总误差为三者之和 $0.0833 + 0.6667 + 0.25$。

```python
result = sweep_degrees([1, 3], n_rounds=5, n_train=20)
result[3]
```

```text
{'bias_sq': 0.06179704932177359, 'variance': 0.052499400227697696, 'test_error': 0.3642964495494713}
```
