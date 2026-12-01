推理服务基准测试会为每组配置输出一张数据表，而你必须学会解读表格并做出决策。在这个实验中，你将分析在单张 NVIDIA L4 上使用 SGLang 0.5.22 运行 Qwen3-8B 的真实基准数据，找出吞吐量停止增长的位置、延迟 SLO 被打破的临界点、FP8 带来的增益，以及更小的预填充块（prefill chunk）是否有效。

数据来自本仓库中的 `manuals/sglang-101/capture/gpu/summary/l4.json`。`support.py` 保存了本实验所需数据行的副本。每个数值都是三次随机种子的中位数；`MIXED` 数据行还额外保留了三次种子的 `min` 和 `max`。

## Task

编写五个辅助函数和 `answers()`。

1. `gains(ys)` 返回长度为 $n - 1$ 的浮点数组，第 $i$ 个元素为 $y_{i+1} / y_i - 1$。
2. `saturation_point(xs, ys, min_gain=0.05)` 找出首个增益严格低于 `min_gain` 的步进 $i$，并返回该步进之前的最后一级水平 `xs[i]`。如果没有任何一步的增益低于 `min_gain`，则返回 `xs[-1]`。
3. `largest_within(xs, ys, limit)` 返回满足 `y` 小于或等于 `limit` 的最大 `x`；若没有任何 `y` 满足限制，则返回 `None`。
4. `pct_change(new, old)` 返回 $100 \cdot (new - old) / old$。
5. `ranges_overlap(a, b)` 接收两个包含 `"min"` 和 `"max"` 键的字典，当 $a_{min} \le b_{max}$ 且 $b_{min} \le a_{max}$ 时返回 `True`。

随后调用上述辅助函数在 `answers()` 中完成实验：

1. 将 `LOAD["default"]` 中的并发数从 1 扫到 64，测量 `output_throughput`，使用 `min_gain = 0.05` 报告饱和点为 `saturation_default`。
2. 对 `LOAD["fp8"]` 重复第 1 步，报告为 `saturation_fp8`。
3. 在 `LOAD["default"]` 中测量每个并发数下的 `p99_ttft_ms`，将 `p99_ttft_ms` 仍满足 `SLO["ttft_ms"]` 的最大并发数报告为 `slo_concurrency_default`。
4. 在 `LOAD["default"]` 中测量 `goodput_rps`，将有效吞吐量（goodput）最高的并发数报告为 `best_goodput_concurrency_default`。若两个并发度有效吞吐量相同，取较低的并发度。
5. 在并发数 32 时，用 FP8 的 `output_throughput` 除以默认配置的 `output_throughput`，将比值报告为 `fp8_speedup_c32`。
6. 将预填充块大小从默认值（4096 词元）改为 1024 词元。在相同请求速率下对比 `MIXED["chunk-1024"]` 与 `MIXED["default"]`，读取其中的 `"median"` 字段。将三个速率下 `median_ttft_ms` 的 `pct_change` 平均值报告为 `chunk_ttft_change_pct`，将 `output_throughput` 的同一平均值报告为 `chunk_throughput_change_pct`。其中新值为 chunk 1024 的值，旧值为默认值。
7. 对每个请求速率，检验两种配置下 `median_ttft_ms` 的种子范围是否重叠，将发生重叠的速率数量报告为 `chunk_overlap_rates`。

## Input and output

| 名称 | 类型 | 形状 | 含义 |
|---|---|---|---|
| `xs` | 数字列表 | `(n,)` | 被改变的变量取值列表，按升序排列 |
| `ys` | 浮点数列表 | `(n,)` | 每个水平对应的测量值，在 `gains` 中均大于 0 |
| `min_gain` | 浮点数 | 标量 | 计为有效上升的最小相对增益 |
| `limit` | 浮点数 | 标量 | SLO 上限，单位与 `ys` 相同 |
| `new`, `old` | 浮点数 | 标量 | 变更后的值与基准值，`old` 不为 0 |
| `a`, `b` | 字典 | 含 `min`、`max` 键 | 各自表示一个种子范围 |

- `gains` 返回形状为 `(n - 1,)` 的浮点数组。
- `saturation_point` 和 `largest_within` 返回 `xs` 中的一个元素；`largest_within` 可返回 `None`。
- `pct_change` 返回浮点数，`ranges_overlap` 返回布尔值。
- `answers()` 返回包含上述八个键的字典，每个值都是 Python `float`。

## Constraints

- 在 `gains` 和 `saturation_point` 中，`2 <= n <= 20`。
- 不要原地修改输入列表。
- 不要对答案做四舍五入。校验接受与参考运行结果之间 `1e-6` 的相对误差。
- 仅使用 `support.py` 中的数据。仅使用 NumPy 和标准库。

## Examples

```python
gains([13.42, 31.2, 61.54])
```

```text
[1.32488823 0.9724359 ]
```

```python
saturation_point([1, 2, 4, 8], [10.0, 20.0, 20.5, 30.0])
```

```text
2
```

从 2 到 4 的增益为 0.025，低于 0.05。虽然到 8 时序列再次上升，但规则会在首个低增益处停下。

```python
largest_within([1, 2, 4, 8], [100.0, 900.0, 1000.0, 1200.0], 1000.0)
```

```text
4
```

```python
pct_change(37411.99, 35999.18)
```

```text
3.9245616150145577
```

`answers()["saturation_default"]` 等于 `32.0`。
