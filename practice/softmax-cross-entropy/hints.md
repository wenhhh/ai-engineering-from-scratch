## 提示 1

使用 numpy 整行并行计算。`np.max(logits, axis=1, keepdims=True)` 会返回形状为 `(N, 1)` 的每行最大值，可以直接与 `(N, C)` 广播相减。

## 提示 2

从同一行的所有 logit 中减去同一个常数不会改变 Softmax 的值。调用 `np.exp` 之前先减去行最大值，最大指数就变成了 0，`np.exp` 绝对不会溢出。

## 提示 3

计算损失时，直接计算 log-softmax：平移后的 logit 减去指数和的对数。然后用 `log_probs[np.arange(N), targets]` 取出每一行中正确类别对应的值。

## 提示 4

单个样本的梯度为 `softmax(z) - one_hot(y)`。由于批次损失是平均值，因此最后要把梯度除以 `N`。
