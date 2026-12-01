# 选卡前先算清显存

> 真正决定能容纳多少并发用户的往往不是模型权重，而是 KV cache；只需读取模型配置里的四个数字就能算出来。

你挑好了 GPU，却发现服务器实际承载的用户数远少于预期。学完本节后，你将能够针对指定模型和上下文长度，提前估算 KV 缓冲池（KV pool）大小与可支持的并发用户数。

**我们的实测结果：** 在 L4 上运行 Qwen3-8B 时，24,096 个 token 的 KV 缓冲池实际上能容纳 37 位每人持有 640 个 token 的用户，尽管启动日志只打印了 2.94。

## 计算单个 token 占用的字节数 {#s-count-the-memory-before-you-pick-a-gpu-count-the-bytes-for-one-token}

运行中的请求所包含的每一个 token，在请求结束前都要把自己的键（key）和值（value）保留在 GPU 显存中。模型配置里的四个数字决定了它的占用大小：

```text
KV bytes per token = layers x KV heads x head size x 2 x bytes per value
```

其中的系数 2 对应 key 和 value 两份张量。前三个数字可以直接从 `config.json` 中读取，分别对应 `num_hidden_layers`、`num_key_value_heads` 和 `head_dim`。在 BF16 精度下每个数值占 2 字节；若启用 FP8 KV cache，则每个数值占 1 字节。

| 模型 | 层数 | KV 头数 | 单头维度 | BF16 下每 token KV 占用 |
|---|---|---|---|---|
| `Qwen/Qwen3-8B` | 36 | 8 | 128 | 144 KiB |
| `Qwen/Qwen3-30B-A3B-Instruct-2507` | 48 | 4 | 128 | 96 KiB |

这个混合专家（MoE）模型的权重体积几乎是稠密模型的四倍，但每个 token 占用的 KV 显存反而更少。决定这一数字的是 KV 头数，而不是总参数量。

```figure
id: fig-2-1
kind: structure
title: 单个 token 占用的字节数
claim: Qwen3-8B 每个 token 占用 144 KiB KV cache，而 Qwen3-30B-A3B 只占 96 KiB，因为它的 KV 头数更少。
caption: 将每一行的五个数字相乘即可，最后一个乘数是 BF16 精度下的 2 字节。来自 Hugging Face Hub 上的模型配置文件。
```

## 把字节数换算成并发用户数 {#s-count-the-memory-before-you-pick-a-gpu-turn-bytes-into-users}

vLLM 会把扣除模型权重和启动剖析（startup profile）后剩余的显存全部分给 KV cache。用这部分可用显存除以单个 token 的字节数，就能得到以 token 计量的缓冲池容量；再除以单个用户占用的上下文长度，就是能并发服务的用户数：

```text
users that fit = KV pool in tokens / (prompt tokens + output tokens per user)
```

如果新请求所需的显存块超过了当前空闲块数，它就会进入队列等待；如果运行中的请求需要新块而此时已无空闲块，vLLM 会先抢占暂停它，并在稍后重新计算。

## 对照启动日志核对算出的数字 {#s-count-the-memory-before-you-pick-a-gpu-check-the-count-against-the-startup-log}

每次启动后都重点核对这两行日志。在我们的 DGX Spark 上，使用 `Qwen/Qwen3-30B-A3B-Instruct-2507` 并设置 `--gpu-memory-utilization 0.75` 时，日志输出如下：

```listing
title: GB10 启动日志中的显存分配行
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 模型权重占用了 56.93 GiB，留给 KV cache 的可用显存为 31.32 GiB。
---
(EngineCore pid=143) INFO 10-21 10:58:45 [model_runner.py:407] Model loading took 56.93 GiB memory and 330.542793 seconds
(EngineCore pid=143) INFO 10-21 10:59:46 [gpu_worker.py:692] Available KV cache memory: 31.32 GiB
```

按每 token 96 KiB 计算，31.32 GiB 大约可以容纳 342,000 个 token。

**固定缓冲池（Fixed pool）：** 在对比压测中，我们使用 `--num-gpu-blocks-override` 手动固定了缓冲池大小，该参数直接指定 16-token 内存块的数量。我们让 vLLM 使用与同一台机器上 SGLang 服务器完全相同的缓冲池容量，以确保两款引擎处于同等显存空间下对比：DGX Spark 上固定为 234,960 个 token，L4 上固定为 24,096 个 token。你自己的生产服务器会根据空闲显存自动规划缓冲池，因此会用满全部可用空间。

紧接着的下一行日志会给出以 token 计量的缓冲池容量，以及按最大上下文长度估算的并发数：

```listing
title: L4 对比测试中的 KV 缓冲池日志行
source: capture/gpu/out-l4/server-h2h-vllm.log
lang: text
note: 24,096 个 token 按每个 144 KiB 计算，相当于 3.31 GiB 的 KV cache。
---
INFO 10-17 20:13:17 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
```

这里的 `Maximum concurrency` 假设每位用户都用满了整个 `--max-model-len`。真实用户的上下文通常短得多，因此能容纳的并发数会远高于此。当每条请求为 512 个提示词 token 加 128 个输出 token 时，24,096 token 的缓冲池在完整长度下可以同时容纳 37 位用户。在我们的负载压测期间，日志里甚至出现过 40 个并发运行请求、缓存占用率达 99.5% 的情况，因为刚开始生成的用户尚未占满完整输出长度。

```figure
id: fig-2-1b
kind: comparison
title: 缓冲池容量决定可服务用户数
claim: 同一个 24,096-token 的缓冲池在占满最大上下文长度时只能容纳 2.94 个并发请求，但若每位用户只占 640 token，就能同时服务 37 位用户。
caption: 每个蓝色方块代表一位用户，虚线部分是未按最大长度占满时多出来的空闲缓冲池空间。来自 capture/gpu/out-l4/server-h2h-vllm.log。
```

## 决定要调整哪一项 {#s-count-the-memory-before-you-pick-a-gpu-decide-what-to-change}

如果算出的并发数不足以支撑你的业务流量，你有四种调整手段，按改造成本从低到高排列如下：

1. 将 `--max-model-len` 下调到用户实际发送的最长上下文。这不会改变缓冲池总大小，只是防止单条超长请求独占安全边界判断并把整个启动检查卡死。
2. 启用 FP8 KV cache，使每个 token 的占用减半。[FP8 KV cache 调优页](#s-fit-more-users-with-an-fp8-kv-cache)说明了它的性能与精度代价。
3. 使用 FP8 权重，为 KV cache 腾出更多显存。[FP8 权重选型页](#s-fit-a-bigger-model-with-fp8-weights)说明了何时值得这样做。
4. 换用更大显存的 GPU，或把模型切分到多张卡上。[并行策略页](#s-choose-tensor-pipeline-or-data-parallelism)专门介绍这类方案。

```takeaways
- 在购买或租用 GPU 之前，先用模型配置中的四个数字算出每 token 的 KV 字节数。
- 用 KV 缓冲池除以单个用户的实际上下文长度，而不是除以模型最大上下文长度。
- 每次启动后，都将计算结果与日志里的可用显存行和缓冲池容量行做对照。
```

Sources: vLLM v0.31.0 官方文档 (docs/configuration/optimization.md, docs/design/prefix_caching.md), Qwen/Qwen3-8B 与 Qwen/Qwen3-30B-A3B-Instruct-2507 模型配置, capture/gpu/out-gb10/server-load-vllm.log, capture/gpu/out-l4/server-h2h-vllm.log, capture/gpu/summary/l4.json, capture/gpu/summary/gb10.json.
