## 提示 1

当 $y = 1$ 时令 $s = x$，当 $y = 0$ 时令 $s = -x$。这样两种情况下都有 $p_t = \sigma(s)$，一个公式即可覆盖全部样本。

## 提示 2

$\log \sigma(s) = -\log(1 + e^{-s})$，即 `-np.logaddexp(0.0, -s)`。同理，$1 - \sigma(s) = \sigma(-s)$。即使 logits 高达 1000，这些表达式也保持有限。

## 提示 3

求梯度时利用 $dp_t / ds = p_t (1 - p_t)$。由于因子 $(1 - p_t)^\gamma$ 也依赖于 $s$，按乘积法则求导会得到两项：$\frac{d \mathrm{FL}}{ds} = \alpha_t (1 - p_t)^\gamma \left(\gamma \, p_t \log p_t - (1 - p_t)\right)$。

## 提示 4

再乘以 $ds/dx$（$y = 1$ 时为 $+1$，$y = 0$ 时为 $-1$），最后除以 $N$，因为损失是批次平均值。
