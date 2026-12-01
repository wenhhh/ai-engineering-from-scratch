## 提示 1

对整个数组做向量化计算。先算出新速度，再用新速度更新参数。

## 提示 2

不要对 `params` 或 `velocity` 使用 `+=` 或 `*=`，因为这会原地修改调用方传入的数组。请用 `beta * velocity + grads` 构造新数组。

## 提示 3

在 `minimize_quadratic` 中维护一个点的列表。进入循环前先放入 `x0` 的副本，每次更新后再追加当前点的副本，最后用 `np.array` 转换成数组。

## 提示 4

对于 Nesterov 动量，使用本步更新前的速度，在 `x - lr * beta * velocity` 处计算梯度，然后用该梯度、当前 `x` 和当前速度调用你的 `momentum_step`。
