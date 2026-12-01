# 在 vLLM 与 SGLang 之间做选择

> 在固定用户数下，两套引擎在我们的测试机器上吞吐量打平，而流量的形态决定了各自的延迟表现。

当你在挑选推理服务引擎时，需要的是实测数据，而非业界口碑。读完本节后，你可以将自己的业务流量特征对应到我们的并排对比测试中，并清楚这些结论的适用边界。

**我们的结论：**在 L4 上，最多 32 个并发用户时，两者的吞吐量差距在 3% 以内。在 DGX Spark 上，从 32 个并发用户起，vLLM 最差的词元间隔大约是 SGLang 的两倍。

## 了解我们的对比条件 {#s-decide-between-vllm-and-sglang-know-what-we-compared}

我们在两台机器上使用默认配置运行了 vLLM 0.31.0 和 SGLang 0.5.22：

- 一台搭载 NVIDIA L4 的机器，运行 BF16 精度的 `Qwen/Qwen3-8B`，处于[全频会话](#l4-sessions)下。两套引擎的 KV 缓存池都容纳约 24,100 个词元。并发负载（load）测试于 2026-10-17 完成，固定速率（rate）与波次（waves）测试于 2026-10-18 完成。
- 一台 DGX Spark，运行 BF16 精度的 `Qwen/Qwen3-30B-A3B-Instruct-2507`。vLLM 的缓存池容纳 234,960 个词元，SGLang 容纳 233,303 到 251,910 个词元。每组 SGLang 测试均与其对应的 vLLM 测试在同一天（2026-10-21）运行。

每个数据点都是三次不同随机种子的中位数，两套引擎均使用[同一个压测客户端](#s-benchmark-your-server-in-15-minutes)发起请求。这只是两款模型在两张卡上的测试结果。请把它们当作“自己该如何设计压测”的参考，而不是放之四海而皆准的定律。

## 按你的流量特征对照结果 {#s-decide-between-vllm-and-sglang-read-the-result-for-your-traffic}

| 你的流量特征 | 我们的实测结果 | 选择建议 |
|---|---|---|
| 多用户高并发，接近缓存池上限 | 在 L4 上最高 32 用户时吞吐量差距在 3% 以内。vLLM 首词元更快，SGLang 输出流更平稳。 | 看重首词元选 vLLM，看重输出平稳选 SGLang |
| 固定请求速率，且超出 GPU 承载上限 | 在 L4 上每秒 4 次请求时，vLLM 的输出吞吐量高出 11% | vLLM |
| 长度不一的混合提示词，16 并发用户 | 在两台机器上，vLLM 的 P99 ITL 都更低 | 默认选 vLLM |
| 长度相同的提示词，16 并发用户 | 在两台机器上，SGLang 的 P99 ITL 都更低 | SGLang |
| 固定速率下的混合长提示词，DGX Spark | 每秒 0.5 次请求时 vLLM 的 P99 ITL 更低，每秒 2 次请求时 SGLang 更低 | 按你的实际速率实测 |
| 可装入缓存池的重复前缀 | 两者的前缀缓存给出首词元的时间相差在约 100 ms 以内 | 两者皆可 |
| DGX Spark 上的混合专家模型，多用户并发 | 吞吐量持平。从 32 用户起，vLLM 的 P99 ITL 约为 SGLang 的两倍。 | 看重输出平稳选 SGLang |

## 查看每行结论背后的具体数值 {#s-decide-between-vllm-and-sglang-see-the-numbers-behind-each-row}

**多用户高并发，L4。** 在 32 个用户时，vLLM 达到 273.9 tok/s，SGLang 为 271.3 tok/s。首词元中位延迟在 vLLM 上为 1,813 ms，在 SGLang 上为 2,871 ms。P99 ITL 在 vLLM 上为 619 ms，在 SGLang 上为 102 ms。在 64 个用户时，两者的输出吞吐相差 6%，但该轮 vLLM 的时钟频率中位数较低（1,013 MHz 对比 1,215 MHz），因此我们不采信这组差距。

上述测试没有清空前缀缓存。我们在 2026-10-23 以 900 MHz 锁频并重置缓存后重跑了一遍，趋势依然一致。在 32 个用户时，首词元中位延迟在 vLLM 上为 2.0 至 2.1 s，在 SGLang 上为 3.2 s；P99 ITL 在 vLLM 上为 668 至 964 ms，在 SGLang 上为 105 至 106 ms。在 16 个用户时，P99 ITL 分别为 522 ms 对比 82 ms。

**固定请求速率，L4。** 在每秒 4 次请求时，vLLM 达到 286.6 tok/s，SGLang 为 257.5 tok/s，各随机种子的区间互不重叠。在每秒 8 次请求时，两者的种子区间出现重叠。每秒 16 次请求的测试低于我们设定的时钟频率下限（即我们采信一次测试的最低频率门槛），因此未予计入。

**混合长度与等长输入，两台机器。** 我们的波次（waves）负载以 16 个并发用户发送 64 条提示词，并通过长度比（length ratio）控制提示词和输出长度的变化幅度，具体定义见[实验记录](#s-ref-lab-notes)。在 L4 上面对混合长度时，vLLM 的 P99 ITL 为 191 ms，SGLang 为 363 ms；面对等长输入时，vLLM 为 502 ms，SGLang 为 81 ms。DGX Spark 呈现了完全相同的方向：混合长度下为 188 ms 对比 198 ms，等长输入下为 394 ms 对比 159 ms。

**混合专家模型，DGX Spark。** 在 64 个用户时，vLLM 达到 239.3 tok/s，SGLang 为 245.1 tok/s，处于种子波动范围内。P99 ITL 在 vLLM 上为 528 ms，在 SGLang 上为 271 ms；在 32 个用户时分别为 478 ms 对比 220 ms，且种子区间互不重叠。此外，从 2 个用户起的所有负载下，vLLM 的首词元中位延迟也都更长。

**低速率长提示词，DGX Spark。** 当提示词约为 1,000 到 4,000 个词元、请求速率为每秒 0.5 次时，vLLM 的 P99 ITL 更低，为 571 ms 对比 922 ms；在每秒 1 次和 2 次请求时，SGLang 更低。需要注意，在这组扫描测试中，SGLang 的缓存池比 vLLM 大 7%，因此解读这一行时应谨慎。

```figure
id: fig-5-3
kind: chart
title: L4 上的吞吐量
claim: 在搭载 Qwen3-8B 的 L4 上，最多 32 个并发用户时，vLLM 与 SGLang 的输出吞吐量差距在 3% 以内。
caption: 两台服务器拥有相同的 KV 缓存池。阴影带覆盖三次运行范围。数据来自 capture/gpu/summary/l4.json。
```

```figure
id: fig-5-3b
kind: chart
title: GB10 上的最差词元间隔
claim: 在我们的 DGX Spark 上，32 个并发用户时 vLLM 的第 99 百分位词元间隔是 SGLang 的两倍以上。
caption: 曲线越高代表输出流越卡顿。阴影带覆盖三次运行范围。数据来自 capture/gpu/summary/gb10.json。
```

## 做出决策 {#s-decide-between-vllm-and-sglang-decide}

请先根据那些无法靠调参改变的硬条件做筛选：

1. **模型支持。** 确认你要部署的模型及其量化格式能够在你锁定的引擎及版本上正常运行。
2. **启动耗时。** 在我们的 DGX Spark 上，vLLM 加载 57 GiB 权重耗时 330 秒。
3. **你的硬件环境。** 在 L4 或 GB10 上测出的结果，未经验证不能直接套用到数据中心 GPU 上。

筛选之后，再使用同一个压测客户端、在相等的缓存池大小下，针对你的真实业务流量在两套引擎上运行[性能压测扫描](#s-benchmark-your-server-in-15-minutes)。

```takeaways
- 在固定用户数下，两套引擎在两台机器上的吞吐量差距都在几个百分点以内；而在超出容量的固定请求速率下，vLLM 在 L4 上高出 11%。
- 面对混合长度的提示词时 vLLM 的输出流更平稳，面对等长输入时则是 SGLang 更平稳。
- 在 DGX Spark 上运行混合专家模型时，高负载下 SGLang 的输出流更平稳。
- 先按模型支持、启动耗时和硬件条件筛选，再基于自身真实流量实测定夺。
```

Sources: capture/gpu/summary/l4.json（vLLM 与 SGLang 的 load、rate、waves 与 prefix 数据）、capture/gpu/summary/gb10.json（vLLM 与 SGLang 的 load、mixed 与 waves 数据）、capture/gpu/out-l4/server-h2h-vllm.log、capture/gpu/out-gb10/server-load-vllm.log、capture/gpu/out-l4/load-flushed-vs-unflushed.txt。
