## 提示 1

对 logits 取负后用 `np.argsort` 排序。传入 `kind="stable"`，使相同 logit 保持原有索引顺序（较小索引排在前面）。

## 提示 2

`np.take_along_axis(logits, top_idx, axis=-1)` 可以取出形状为 `(T, k)` 的选中专家 logits，再沿最后一个轴对该数组计算 Softmax。

## 提示 3

在调用 `np.exp` 之前先减去每行的最大值。门控结果不变，而且 `np.exp` 不会溢出。

## 提示 4

计算 $f$ 时，使用 `np.bincount` 配合 `minlength=E` 统计展平后 `top_idx` 中每个专家的出现次数，再除以 $T k$。计算 $P$ 时，对完整 Softmax 在词元维度求均值。最终损失为 $E$ 乘以 $f$ 与 $P$ 的点积。
