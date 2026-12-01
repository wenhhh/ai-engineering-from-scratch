## 提示 1

维护一个从文档 ID 到分数的字典。使用 `collections.defaultdict(float)` 可以让每个新出现的 ID 从 0 开始累加。

## 提示 2

排名从 1 开始。`enumerate(ranking, start=1)` 可以直接给出每个 ID 的排名。

## 提示 3

用 `zip` 将每个列表与它的权重配对。务必先检查 `weights` 的长度，因为 `zip` 会在较短序列处静默停止而不会报错。

## 提示 4

以 `(-score, doc_id)` 作为排序键对 `(doc_id, score)` 二元组排序。负号让高分排在前面，而文档 ID 会在同分时打破并列。
