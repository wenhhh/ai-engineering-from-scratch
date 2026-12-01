## 提示 1

将 `ys` 转为 NumPy 浮点数组。切片 `values[1:]` 存放每个新值，切片 `values[:-1]` 存放它之前的值。

## 提示 2

在 `saturation_point` 中，第 `i` 步是从 `xs[i]` 到 `xs[i + 1]`。当这一步的增益过低时，有效水平是 `xs[i]`，而不是 `xs[i + 1]`。

## 提示 3

使用 `support.py` 中的 `column(rows, key)` 提取每个指标的列表。对于 `MIXED` 行，读取 `row["median_ttft_ms"]["median"]` 获取数值，并将整个内层字典直接传给 `ranges_overlap`。

## 提示 4

SLO 问题看的是 p99 TTFT，而不是中位数 TTFT。有效吞吐量（Goodput）统计的是满足 SLO 的请求速率，因此其最高点所在的并发数可能高于 p99 仍全数满足 SLO 的并发数。
