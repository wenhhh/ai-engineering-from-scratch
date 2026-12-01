# 参数与默认值

> 本页汇总了本手册修改或解释的参数，列出源码设定的默认值、在我们的 Mac 上解析出的实际值以及何时需要调整。

`sglang serve --help` 在 0.5.22 版本共列出了 535 个选项（见[捕获的帮助输出](manuals/sglang-101/capture/out/serve-help.txt)）。其中大多数你永远用不上。下表收录了本手册使用的主要参数，各节还会在具体适用处补充少量其他参数。

许多参数在源码中默认为 `None`。启动钩子（startup hook）会根据 GPU、模型和可用显存将其替换为具体数值。“在我们的 Mac 上”一列展示的就是这一解析值，取自[默认服务端日志](manuals/sglang-101/capture/out/server-default.log)的 `server_args` 行。

## 内存与准入 {#s-ref-flags-and-defaults-memory-and-admission}

| 参数 | 源码默认值 | 在我们的 Mac 上 | 何时调整 | 所在章节 |
|---|---|---|---|---|
| `--mem-fraction-static` | `None`，启动时根据 GPU 显存推导 | `0.4`，由采集套件设置 | 机器上还运行其他程序，或大批量请求导致服务端崩溃时 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| `--max-total-tokens` | `None`，根据内存预算推导 | 池中 181,574 个 token | 需要为测试固定 KV 池大小时 | [2.3](#s-admission-and-retraction) |
| `--max-running-requests` | `None`，根据 KV 池与上下文长度推导 | 4,096 | 明确自身并发上限，或开启投机解码时 | [2.3](#s-admission-and-retraction) |
| `--chunked-prefill-size` | `None`，根据 GPU 显存推导 | 4,096 | 长提示词阻塞 decode，或 prefill 过慢时 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| `--max-prefill-tokens` | 16,384 | 16,384 | 极少需要调整 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| `--schedule-conservativeness` | 1.0 | 1.0 | 日志中出现回退（retraction）时调高 | [2.3](#s-admission-and-retraction) |
| `--page-size` | `None`，按注意力后端推导 | 1 | 所用注意力后端需要分页对齐时 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |

## 调度 {#s-ref-flags-and-defaults-scheduling}

| 参数 | 源码默认值 | 在我们的 Mac 上 | 何时调整 | 所在章节 |
|---|---|---|---|---|
| `--schedule-policy` | `fcfs` | `fcfs` | 排队请求普遍共享长前缀时，可尝试 `lpm` | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| `--disable-overlap-schedule` | `False` | `False` | 仅用于调试；切勿在 0.5.22 的 MLX 后端使用（会崩溃） | [2.4](#s-the-overlap-scheduler) |
| `--stream-interval` | 1 | 1 | 向大量客户端流式输出且希望减少消息次数时 | [2.5](#s-streaming-stop-strings-and-the-openai-api) |

## 缓存 {#s-ref-flags-and-defaults-cache}

| 参数 | 源码默认值 | 在我们的 Mac 上 | 何时调整 | 所在章节 |
|---|---|---|---|---|
| `--disable-radix-cache` | `False` | `False` | 仅用于测量缓存本身的效果（如我们的采集套件所做） | [3.3](#s-radixcache) |
| `--radix-eviction-policy` | `lru` | `lru` | 存在少量热点前缀与大量冷前缀时 | [3.5](#s-eviction-policies-and-hicache) |
| `--enable-hierarchical-cache` | 关闭 | 关闭 | 前缀工作集大于 GPU 显存时 | [3.5](#s-eviction-policies-and-hicache) |
| `--kv-cache-dtype` | `auto` | `auto` | 需要单卡容纳更长上下文且能验证生成质量时 | [4.3](#s-quantization) |
| `--enable-cache-report` | `False` | `True`，由采集套件设置 | 建议始终开启，使客户端能看到 `cached_tokens` | [3.4](#s-prefix-friendly-prompts) |

## 执行 {#s-ref-flags-and-defaults-execution}

| 参数 | 源码默认值 | 在我们的 Mac 上 | 何时调整 | 所在章节 |
|---|---|---|---|---|
| `--attention-backend` | `None`，按 GPU 与模型自动选择 | `torch_native`（MLX 不使用该后端） | 实测某后端在你的模型上表现更佳时 | [4.2](#s-attention-backend) |
| `--grammar-backend` | `None`，解析为 `xgrammar` | `xgrammar` | 某语法编译失败时 | [4.5](#s-structured-outputs-with-xgrammar) |
| `--disable-cuda-graph`（已弃用） | `False` | `True`，遵循 Apple 说明 | 在不存在 CUDA graph 的 Apple 芯片上；建议改用 `--cuda-graph-backend-decode disabled` 与 `--cuda-graph-backend-prefill disabled` | [4.1](#s-forwardmode-and-cuda-graphs) |
| `--speculative-algorithm` | `None` | `None` | 低并发下的 decode 延迟最为关键时 | [4.4](#s-speculative-decoding) |
| `--enable-deterministic-inference` | `False` | `False` | 需要在任意批大小下对相同输入得到完全相同输出时 | [4.6](#s-deterministic-inference-and-logprobs) |

`--disable-cuda-graph` 在 0.5.22 中仍可使用，其替代参数为分阶段标志 `--cuda-graph-backend-decode` 和 `--cuda-graph-backend-prefill`。

## 并行与运维 {#s-ref-flags-and-defaults-parallelism-and-operations}

| 参数 | 源码默认值 | 在我们的 Mac 上 | 何时调整 | 所在章节 |
|---|---|---|---|---|
| `--tp-size` | 1 | 1 | 单张 GPU 装不下模型权重时 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| `--dp-size` | 1 | 1 | 单份模型副本已饱和且有多余 GPU 可再部署副本时 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| `--attn-dp-size` | 1 | 1 | 在多卡上服务 DeepSeek 等 MLA 模型时 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| `--ep-size` | 1 | 1 | 服务大型 MoE 模型时 | [6.2](#s-moe-serving-deepep-and-eplb) |
| `--enable-metrics` | `False` | `True`，由采集套件设置 | 生产环境始终开启 | [5.2](#s-the-metrics-endpoint) |
| `--watchdog-timeout` | 300 s | 300 s | 单次前向传播耗时可能超过五分钟时 | [7.1](#s-operating-sglang) |

Sources: python/sglang/srt/arg_groups/fields/schedule.py, memory.py, exec_.py, model.py, parallel.py, spec.py, serving.py, observability.py, device.py（基于 v0.5.22）；capture/out/serve-help.txt, server-default.log, server-small-pool.log。
