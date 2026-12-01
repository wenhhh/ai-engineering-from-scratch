## 提示 1

所有统计量都是沿批次轴计算的。使用 `axis=0`，这样均值和方差的形状为 `(D,)`，可以直接与 `(N, D)` 广播运算。

## 提示 2

在 `cache` 中保存 $\hat{x}$、$1 / \sqrt{\sigma^2 + \epsilon}$ 和 `gamma`。反向传播需要用到这三者。

## 提示 3

`dbeta` 是 `grad_output` 沿批次轴的求和。`dgamma` 是 `grad_output * x_hat` 沿批次轴的求和。损失对 $\hat{x}$ 的梯度为 `grad_output * gamma`。

## 提示 4

每个 $x_{ij}$ 既直接影响 $\hat{x}_{ij}$，也会影响 $\mu_j$ 和 $\sigma^2_j$。记 $g = \partial L / \partial \hat{x}$、$s = 1 / \sqrt{\sigma^2 + \epsilon}$，完整结果为 $dx = \frac{s}{N} \left( N g - \sum_i g - \hat{x} \sum_i g \hat{x} \right)$，其中每个求和都沿批次轴进行。
