## 提示 1

先编写并手动测试单步函数。每行初始化为 $m = -\infty$、$l = 0$，累加器初始化为全零。

## 提示 2

旧的求和与旧的累加器都是相对于旧最大值计算的。当最大值增大时，必须将这两者都乘以 $e^{m - m'}$ 以重缩放到新最大值基准。只要漏掉其中一个因子，输出就会出错。

## 提示 3

`np.exp(-np.inf)` 精确等于 0，但 `-np.inf - (-np.inf)` 会得到 NaN。在指数函数内部使用 `np.where(np.isneginf(m_new), 0.0, m_new)` 作为最大值。

## 提示 4

使用 `range(0, Tk, block_size)` 循环，并通过 `stop = min(start + block_size, Tk)` 对 `K[start:stop]` 切片。构建因果掩码时，将 `np.arange(start, stop)` 与查询索引 `np.arange(Tq)` 进行比较。
