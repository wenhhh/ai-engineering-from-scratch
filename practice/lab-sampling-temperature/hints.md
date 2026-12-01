## 提示 1

先将 logits 除以温度，接着在调用 `np.exp` 之前减去缩放后 logits 的最大值。较小的温度会让缩放后的 logits 变得很大。

## 提示 2

在 `entropy_bits` 中，使用 `probs[probs > 0]` 仅保留大于 0 的项，这样 `np.log2` 就永远不会遇到 0。

## 提示 3

熵随温度单调递增。因此当 `mid` 处的熵过低时，目标温度在 `mid` 上方，应将 `lo` 上移。

## 提示 4

实现 `kept_count` 时，使用 `np.sort(probs)[::-1]` 和 `np.cumsum`。累计和首次达到 `p` 时的索引加 1 即为保留的词元数量。
