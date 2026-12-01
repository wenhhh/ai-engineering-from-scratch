# 别让长提示词卡住短请求

> 批处理 token 预算是在“首 token 响应速度”和“输出 token 间隔”之间做权衡，因此请按你的延迟承诺来设置它。

长提示词一进来，短请求就卡在后面动弹不得。学完本节后，你将能够根据自己的延迟目标选择合适的批处理 token 预算。

**我们的实测结果：** 在 DGX Spark 低负载场景下，将预算设为 16,384 个 token 会让 P99 ITL 从 574 ms 上升到 798 ms。

## 了解 token 预算机制 {#s-keep-long-prompts-from-stalling-short-ones-know-the-budget}

vLLM 总是会把长提示词拆成块来处理。在每一个调度步里，正在生成中的请求优先拿到它们的下一个 token，等待中的提示词则用掉本步剩下的预算。这个总预算由 `--max-num-batched-tokens` 设定。[Token 预算原理页](#s-why-one-token-budget-replaces-a-prefill-phase)解释了具体调度顺序。

预算越大，长提示词就能用越少的调度步完成 prefill，从而更快吐出它的第一个 token；但每一步本身的计算耗时也会变长，所有正在流式生成的请求都必须等这一步算完。因此在低负载下，增大预算可能换来更快的长请求首 token，同时拉长活跃用户的 token 间隔。

## 查清你的默认预算 {#s-keep-long-prompts-from-stalling-short-ones-know-your-default}

vLLM 会根据它读取到的 GPU 显存大小自动决定默认预算和并发请求上限，而且在线服务 `vllm serve` 与离线 `LLM` 类的默认值并不相同。手册其他页面也会引用下面这张表：

| vLLM 读取到的 GPU 显存 | `vllm serve` 默认预算 | `LLM` 类默认预算 | 两者通用的 `--max-num-seqs` |
|---|---|---|---|
| 160 GiB 及以上 | 16,384 | 16,384 | 1,024 |
| 70 GiB 及以上，且非 A100 | 8,192 | 16,384 | 1,024 |
| 更小或未知 | 2,048 | 8,192 | 256 |

我们的 DGX Spark 拥有 121.69 GiB 由 CPU 与 GPU 共享的统一内存，但它的启动日志依然显示预算为 2,048（对应小卡或未知 GPU 的默认值）。修改前，先查看你的服务器实际采用了多少预算。在 0.31.0 中，日志不会直接以参数名打印出这个数字；请在引擎配置日志行里寻找 `compile_ranges_endpoints`，该列表中的最大值就是实际生效的预算。

## 查看我们的实测结果 {#s-keep-long-prompts-from-stalling-short-ones-see-what-our-runs-show}

**我们实测了** `Qwen3-30B-A3B` 在 DGX Spark 上采用 2,048 与 16,384 两种 token 预算的表现，测试日期为 2026-10-21。提示词长度为 1,024 到 4,096 个 token，每条请求生成 64 到 256 个 token，按固定请求速率发送，每个速率档位测三个随机种子。

```figure
id: fig-3-3
kind: chart
title: 低负载下增大 token 预算的影响
claim: 在每秒 0.5 条请求的速率下，16,384 的预算使 P99 ITL 从 574 ms 上升到了 798 ms。
caption: 每根柱子为三个种子的中位值；两种预算的首 token 延迟在不同种子间存在重叠。来自 capture/gpu/summary/gb10.json。
```

| 每秒请求数 | 预算 | 中位 TTFT | 中位 TPOT | P99 ITL |
|---|---|---|---|---|
| 0.5 | 2,048 | 1,145 ms | 149.3 ms | 574 ms |
| 0.5 | 16,384 | 906 ms | 139.4 ms | 798 ms |
| 1 | 2,048 | 454 ms | 156.5 ms | 405 ms |
| 1 | 16,384 | 477 ms | 156.9 ms | 395 ms |
| 2 | 2,048 | 560 ms | 205.5 ms | 587 ms |
| 2 | 16,384 | 595 ms | 205.1 ms | 586 ms |

在每秒 0.5 条请求时，更大的预算让 P99 ITL 增加了 39%，且三个种子的区间没有重叠；虽然首 token 平均更快了，但两组的首 token 种子区间相互重叠。也就是说，延迟恶化的代价是确定的，而首 token 提速尚未得到统计学确认。

两组预算在每秒 0.5 条请求时的中位首 token 延迟都比每秒 1 条请求时更慢：在 2,048 预算下，0.5 req/s 档位的三个种子全部高于 900 ms，而 1 req/s 档位的三个种子全部低于 600 ms。因此这不是个别慢种子造成的异常，但我们目前尚未查明原因。

到了每秒 1 条和 2 条请求时，两种预算测得的各项指标在种子波动范围内基本一致。因为在更高并发下，更多请求同时分担每一步的预算，单条长提示词占满整步预算的机会变小了。

解读这组数据时请注意其边界：只测了两种预算、三个偏低速率、一个模型和一台机器。2026 年论文《P-PAS: Prefill-Pressure Adaptive Scheduling for Long-Context LLM Serving》指出，vLLM 中没有任何一个固定预算能在所有负载下都表现最优——低并发压力时大预算延迟更低，而当多个 prefill 请求与活跃输出流激烈竞争时，小预算反而胜出。该论文提到的拐点我们没有亲自复测。

不带预算参数运行的对照组在每个速率下都与 2,048 组吻合，这也印证了启动日志里确实生效为 2,048。全部测试运行的中位时钟频率稳定在 2,398 到 2,411 MHz 之间。

## 如何调优 {#s-keep-long-prompts-from-stalling-short-ones-tune-it}

1. 先核对你的服务器当前实际采用的预算值。
2. 如果在长提示词涌入时 P99 ITL 过高，请调低预算；若默认值偏大，可先试着降到 2,048。
3. 如果长提示词的首 token 太慢，且 P99 ITL 仍有余量，可适当调高预算。
4. 务必在你真实的请求速率下做压测，因为在我们的测试中，预算的影响随速率变化非常明显。
5. 一旦业务负载结构发生变化，请重新测量，因为最佳预算值会跟着负载一起移动。

vLLM 还提供了 `--long-prefill-token-threshold` 参数，用于在有其他请求等待时限制单条长提示词在每步中最多分到的 token 数。该标志默认关闭，我们尚未测试。

```takeaways
- 在低负载下，增大预算可能缩短长提示词的首 token 耗时，但会拉长输出 token 间隔。
- 在我们的 DGX Spark 上，低负载下把预算设到 16,384 让 P99 ITL 上升了 39%。
- 先看清服务器默认生效的预算值，因为它会随 vLLM 识别到的显存大小而变化。
- 务必在实际请求速率下测试，并在负载变化时重新压测。
```

Sources: capture/gpu/summary/gb10.json (mixed.vllm, mixed.vllm-mnbt-2048, mixed.vllm-mnbt-16384), capture/gpu/out-gb10/server-load-vllm.log, vLLM v0.31.0 源码 (vllm/engine/arg_utils.py, vllm/config/vllm.py, vllm/config/scheduler.py, vllm/platforms/cuda.py), 论文 P-PAS: Prefill-Pressure Adaptive Scheduling for Long-Context LLM Serving (arXiv 2608.15171, 2026).
