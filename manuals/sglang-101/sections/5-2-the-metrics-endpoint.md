# /metrics 端点

> gauge 只报告某一瞬间，缓存命中率 gauge 只报告最近一个日志周期，因此生产告警必须基于时间窗口内的 counter 与 histogram。

你的监控面板显示前缀缓存命中率为 94%。而在同一次运行期间，服务端共计算了 104,057 个提示词 token，从缓存中复用了 182,079 个，实际命中率为 64%。这两个数字都来自我们采集中对同一台服务端的单次抓取：前者是一个只记住最后一次记录的 prefill 批的 gauge，后者是一对记录全生命周期总量的 counter。

学完本节后，你可以开启该端点、区分 gauge、counter 与 histogram，算出有实际意义的命中率，并为越过拐点的服务端写出六条告警规则。

## 先把端点开启 {#s-the-metrics-endpoint-turn-it-on-first}

该端点默认关闭。在 v0.5.22 中字段 `enable_metrics` 默认为 `False` {{code}}，不传 `--enable-metrics` 时服务端根本不会挂载 `/metrics` 路径。我们的采集服务端开启了该参数，如[第 5.1 节](#s-sglang-benchmark-serving)所示。跑完默认实验后，它共导出了 81 个指标族、603 行以 `sglang:` 开头的样本。

**我们的立场：**启动每台服务端都应带上 `--enable-metrics`，包括你在笔记本电脑上跑的那台。我们未测量它的开销，但预期它相对于单步 decode 微乎其微；而一次没有历史指标可查的线上故障，代价则是整个排查过程。

## 三类时间序列 {#s-the-metrics-endpoint-three-kinds-of-series}

**Gauge（仪表盘指标）：**调度器在每个日志周期覆写的瞬时值，例如当前运行中的请求数；每次抓取只能看到最新值。**Counter（计数器）：**只增不减的累计值，例如累计处理的提示词 token 数；读取时需结合时间窗口计算速率。**Histogram（直方图）：**按桶划分的一组计数器，统计落入各区间的请求数量；读取时需在时间窗口内计算分位数速率。

下面这份快照抓取自全部默认实验结束、服务端处于空闲状态之时。

```listing
title: 空闲状态下的 gauge 指标
source: capture/out/metrics.txt
lang: text
note: 已截去部分标签。完整行包含 engine_type、model_name 与 rank 标签。
---
sglang:num_running_reqs{…} 0.0
sglang:num_queue_reqs{…} 0.0
sglang:gen_throughput{…} 0.0
sglang:token_usage{…} 0.0
sglang:cache_hit_rate{…} 0.9418739997090062
sglang:num_retracted_reqs{…} 0.0
```

五个 gauge 都显示服务端处于空闲状态，但有一个例外。缓存命中率依然保留着最后一次运行 prefill 批时的数据，也就是结尾那轮共享前缀基准测试的结果。gauge 回答的是“上一个周期发生了什么”；当什么都没有发生时，有的 gauge 会归零，有的则会保留上次的数值。

## 计算缓存命中率的两种方式 {#s-the-metrics-endpoint-the-cache-hit-rate-two-ways}

调度器根据单个日志周期内的 prefill token 计算该 gauge，数值等于命中 token 数除以“命中 token 数加新计算 token 数”。下面这组 counter 则从服务端启动起累计同样的两个量。

```listing
title: 命中率背后的计数器
source: capture/out/metrics.txt
lang: text
note: 除 mode 外其余标签已截去。HELP 行完整保留。
---
# HELP sglang:prefill_effective_tokens_total Effective prefill tokens with retracted-request re-counts excluded, updated on each log interval. mode: device_hit, host_hit, storage_hit, input. Windowed prefix cache hit rate = rate(sum of *_hit) / rate(sum of all modes); per-tier rate uses a single *_hit mode in the numerator.
sglang:prefill_effective_tokens_total{…mode="input"…} 104057.0
sglang:prefill_effective_tokens_total{…mode="device_hit"…} 182079.0
sglang:prefill_effective_tokens_total{…mode="host_hit"…} 0.0
sglang:prefill_effective_tokens_total{…mode="storage_hit"…} 0.0
```

HELP 注释写着排除了重复统计的 token，但在源码中这只对 `input` 模式成立：三种命中模式累加的都是原始命中计数，因此发生回退（retraction）后同一批 token 可能被重复计入 {{code}}。我们这次运行没有发生回退，所以下方的数字是精确的。

由 counter 算出的全程命中率是 182,079 除以 286,136，等于 0.636；而 gauge 给出 0.942。两者都正确，只是回答的问题不同：gauge 描述的是运行末尾那轮共享前缀基准测试，counter 描述的则是全过程，其中包括根本无法命中的随机提示词基准测试。

```figure
id: fig-5-2
kind: comparison
title: 同一台服务端，两个缓存命中率
claim: gauge 报告最后一个 prefill 周期为 0.942，而覆盖全程的 counter 算出 0.636。
caption: 左侧为 gauge 及其记住的最近周期；右侧为两个 counter 及其比值。绿色为已缓存 token，梅红色为新计算的 prefill token。来自默认实验结束后的 capture/out/metrics.txt。
```

该 counter 的 HELP 文本直接给出了窗口命中率公式，写成 PromQL 如下：

```promql
sum(rate(sglang:prefill_effective_tokens_total{mode=~".*_hit"}[5m]))
  / sum(rate(sglang:prefill_effective_tokens_total[5m]))
```

开启 `--disable-radix-cache` 的服务端在自己的快照里上报的 gauge 为 0.0，说明当完全无法命中时该 gauge 确实会降至零。当 counter 算出的命中率偏低时，就该采用[第 3.4 节](#s-prefix-friendly-prompts)教你的方法排查提示词前缀。

## 应该告警的六个指标 {#s-the-metrics-endpoint-what-to-alert-on}

以下六个时间序列覆盖了本手册讨论的全部主要故障，且每个指标名都已在我们的采集中实际出现。

| 时间序列 | 类型 | 触发告警条件 | 原因 |
|---|---|---|---|
| `time_to_first_token_seconds` | histogram | 5 分钟 p99 高于目标值 | 用户最先感知的就是首字等待时间 |
| `inter_token_latency_seconds` | histogram | 5 分钟 p99 高于目标值 | prefill 批阻塞了运行中的 decode，正如第 5.1 节中 1,948 ms 的停顿 |
| `num_queue_reqs` | gauge | 持续数分钟大于 0 | 服务端已越过拐点，新请求只能排队等待 |
| `token_usage` | gauge | 持续数分钟接近 1.0 | KV 池即将写满，紧接着就会发生回退 |
| `num_retracted_requests_total` | counter | 速率大于约每分钟 1 次 | 调度器把请求退回队列并重新计算，见[第 2.3 节](#s-admission-and-retraction) |
| `prefill_effective_tokens_total` | counter | 发布后窗口命中率骤降 | 提示词改动破坏了前缀复用，见第 3.4 节 |

histogram 的 p99 分位数由其分桶计算得出：

```promql
histogram_quantile(0.99,
  sum by (le) (rate(sglang:time_to_first_token_seconds_bucket[5m])))
```

**我们实测**了同一份快照中的这两个直方图。排队时间直方图在 266 个请求上总计 251.7 秒，均值 0.95 秒；流式 TTFT 直方图在 261 个请求上总计 612.7 秒，均值 2.35 秒。由于两个序列统计的请求集合并不完全一致，它们的比值只是估算而非精确占比，但已足够说明排队时间在这台 Mac 的首字延迟中占了相当大的比重。若要精确占比，需对比同一批请求的排队时间与 TTFT。

```listing
title: 排队时间与首字时间对比
source: capture/out/metrics.txt
lang: text
note: 除 is_streaming 外其余标签已截去。
---
sglang:queue_time_seconds_sum{…} 251.74525608913973
sglang:queue_time_seconds_count{…} 266.0
sglang:time_to_first_token_seconds_sum{…is_streaming="true"…} 612.7282021734864
sglang:time_to_first_token_seconds_count{…is_streaming="true"…} 261.0
```

## 我们的立场 {#s-the-metrics-endpoint-our-position}

对延迟与吞吐类活动，应使用时间窗口内的 histogram 分位数与 counter 速率触发告警；对状态类 gauge，则只在条件持续存在时告警（例如 `num_queue_reqs` 持续数分钟大于 0，或 `token_usage` 持续数分钟接近 1.0）。单次 gauge 抓取反映的只是最近几秒。当 gauge 与 counter 出现分歧时（就像本节缓存命中率那样），请采信 counter。

在基于任何新指标搭监控之前，务必先读一遍它的 HELP 文本和对应源码——并非所有 gauge 都能正常更新。

## 真实故障案例 {#s-the-metrics-endpoint-the-incidents}

**一个纹丝不动的 gauge。**v0.5.22 的调度器源码中有一条注释写明：自 #22713 引发回归以来，`sglang:utilization` 一直保持为 0 {{code}}。我们的采集结果完全一致：服务端连续高负载跑了几分钟后，该 gauge 仍显示 0.0。如果监控面板依赖它，整套集群在雪崩期间看起来也会像“完全空闲”。

**越探越堵的健康检查探针。**[Issue #35884](https://github.com/sgl-project/sglang/issues/35884) 报告称，超时的 `/health` 请求并不会取消调度器内部对应的推理请求 {{issue #35884}}。每次失败的探针都会留下一条孤儿请求，高负载下探针反而成了它试图检测的那股额外负载的来源。另一条相关反馈 [issue #22511](https://github.com/sgl-project/sglang/issues/22511) 显示，大模型高负载下会打印 "health check failed" {{issue #22511}}。请重点盯住队列与延迟时间序列，把探针失败仅当作症状之一而非全部真相。

```takeaways
- 启动每台服务端都加上 `--enable-metrics`，因为该端点默认关闭。
- 基于时间窗口内的 histogram 分位数与 counter 速率告警，切勿只看单次 gauge 抓取。
- 使用 `prefill_effective_tokens_total` 计算缓存命中率，不要直接读 `cache_hit_rate` gauge。
- 对持续大于 0 的 `num_queue_reqs` 以及持续接近 1.0 的 `token_usage` 配置告警。
- 在 v0.5.22 中忽略 `sglang:utilization`，因为它始终为 0。
- 对比同一批请求的排队时间与 TTFT，看清延迟中有多少花在排队等待上。
```

Sources: python/sglang/srt/arg_groups/fields/observability.py (enable_metrics), python/sglang/srt/managers/scheduler_components/metrics_reporter.py (cache hit rate 与 utilization), python/sglang/srt/observability/metrics_collector.py（均基于 v0.5.22, baa9befa）；capture/out/metrics.txt, capture/out/no-radix-cache-metrics.txt, capture/out/server-default.command.txt；issues #35884 与 #22511。
