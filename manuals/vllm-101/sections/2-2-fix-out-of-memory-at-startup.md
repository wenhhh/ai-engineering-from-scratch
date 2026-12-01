# 解决启动时的显存不足（OOM）问题

> 绝大多数启动失败都由 GPU 显存占比这一个参数决定；其余大多数情况则可通过缩短最大上下文长度或降低并发上限来修复。

服务器还没来得及打印 KV cache 容量行就异常退出了。学完本节后，你将能够从日志最后几行定位失败原因，并选出最直接的修复标志。

## 了解 vLLM 启动时会申请哪些显存 {#s-fix-out-of-memory-at-startup-know-what-vllm-claims-at-startup}

在真正处理第一条请求之前，vLLM 会按顺序做四件事：

1. 加载模型权重。
2. 以满批处理（full batch）运行一次剖析前向传播（profile pass），测量激活值（activation）显存占用。
3. 捕获 CUDA graphs。
4. 将其可用份额中剩余的所有显存全部分配给 KV cache。

这个份额由 `--gpu-memory-utilization` 控制，默认值为 0.92，意味着 vLLM 会为自己申请 GPU 总显存的 92%。注意，该比例是单个 vLLM 实例的显存上限，按卡的总显存计算，而不是按启动瞬间空闲显存的比例计算。在 DGX Spark 这类统一内存架构设备上，它也不总是硬性上限，详见 [DGX Spark 内存规划页](#s-size-memory-on-a-dgx-spark)。

## 在日志中定位失败类型 {#s-fix-out-of-memory-at-startup-find-your-failure-in-the-log}

查看服务器日志的最后 30 行，绝大多数启动失败都能归入以下三种情况之一。

| 日志报错信息 | 原因 | 修复方式 |
|---|---|---|
| The KV cache needed for one request at the maximum length is larger than the available KV cache memory | 权重和剖析激活占用完后，剩余空间放不下一条最大长度的请求 | 调低 `--max-model-len`。报错信息中会直接给出当前可容纳的最大长度。 |
| The free memory on the device is less than the desired GPU memory utilization | 有其他进程占用了 GPU 显存 | 将 `--gpu-memory-utilization` 降到当前空闲比例以下，或停掉其他进程 |
| CUDA out of memory during the profile run or the graph capture | 剖析前向传播中的批大小或 CUDA graph 捕获所需显存超出了剩余空间 | 调低 `--max-num-seqs` 或 `--max-num-batched-tokens`，或调低 `--max-cudagraph-capture-size` |

```figure
id: fig-2-2
kind: decision
title: 启动失败发生的位置
claim: 启动中断前的最后一行日志，直接告诉你应该调整三个配置中的哪一个。
caption: 按列自上而下阅读：日志停在何处、对应原因，以及需要修改的启动标志。来自 vLLM v0.31.0 源码及我们在 L4 上的实测。
```

## 修复共享 GPU 上的启动失败 {#s-fix-out-of-memory-at-startup-fix-a-shared-gpu}

在多人或多线程共享的 GPU 上，需要手动调低显存占比。我们在另一组团队同时使用的 L4 上运行 vLLM 0.31.0 时，由于对方进程占用了部分显存，我们设置了 `--gpu-memory-utilization 0.83` 和 2,928 个 token 的缓冲池。

第一次启动依然失败了，因为我们同时把最大长度也设成了 2,928 个 token。单条达到该长度的请求所需的 KV cache 略微超出了剩余空间，报错信息明确指出当前只能容纳 2,912 个 token：

```listing
title: 共享 L4 GPU 上的最大长度报错日志
source: capture/gpu/incidents/l4-gpu1-vllm-maxlen-oom.txt
lang: text
note: 第一行给出了当时的启动参数；第二行给出了报错信息与实际可容纳的长度。本次抓取将第二行截断到了 420 个字符；在 vLLM 0.31.0 中，报错的后半段会提示你调高显存比例或调低最大长度。
---
(APIServer pid=3681321) INFO 10-22 00:35:04 [api_utils.py:286] non-default args: {'model_tag': 'Qwen/Qwen3-8B', 'host': '127.0.0.1', 'port': 30100, 'model': 'Qwen/Qwen3-8B', 'max_model_len': 2928, 'gpu_memory_utilization': 0.83, 'num_gpu_blocks_override': 183}
(EngineCore pid=3682071) ERROR 10-22 00:36:18 [core.py:1433] ValueError: To serve at least one request with the model's max seq len (2928), (0.4 GiB KV cache is needed, which is larger than the available KV cache memory (0.4 GiB). Based on the available memory, the estimated maximum model length is 2912. Try increasing `gpu_memory_utilization` (which also controls CPU memory on the CPU backend) or decreasing `max_mod
```

随后我们改用 `--max-model-len 2048`（足以覆盖当时每条 640 token 的请求），服务器顺利启动。后来我们又将它上调到 2,304 个 token，以便跑通带有 2,048-token 前缀的测试。

可见在共享 GPU 上，显存比例与最大上下文长度是协同工作的。应当先将最大长度降到你实际发送的最长请求水平，再去降低显存比例。

## 直接指定 KV 缓存大小 {#s-fix-out-of-memory-at-startup-set-the-kv-cache-size-directly}

如果你已经明确知道要给 KV cache 分配多少空间，可以用 `--kv-cache-memory-bytes` 直接按字节设定。设置该参数后，vLLM 在分配缓存时会忽略 `--gpu-memory-utilization`。当同一张 GPU 上需要运行两个 vLLM 实例，且每个实例都需要确定大小的缓冲池时，这个标志非常实用。

`--num-gpu-blocks-override` 则用于测试时指定 16-token 块的数量，即前文提到的[固定缓冲池](#s-count-the-memory-before-you-pick-a-gpu)做法。切勿在生产环境使用该标志，因为它不会检查显存是否真实够用。

## 验证修复结果 {#s-fix-out-of-memory-at-startup-check-the-fix}

像[第一次启动](#s-install-vllm-and-serve-your-first-model)那样重新用 `tee server.log` 启动服务器，等待缓冲池日志行出现：

```bash
grep "GPU KV cache size" server.log
```

只要这一行打印出来，就说明服务器成功分配了 KV 缓冲池。随后可以将其与[自己算出的容量](#s-count-the-memory-before-you-pick-a-gpu)做对照。

```takeaways
- 先查看日志最后 30 行，将启动失败归入上述三种典型情况之一。
- 在共享 GPU 上，先下调最大模型长度，再考虑调低显存比例。
- 当两个实例共用同一块 GPU 时，直接用字节参数指定精确的 KV cache 大小。
```

Sources: capture/gpu/incidents/l4-gpu1-vllm-maxlen-oom.txt, vLLM v0.31.0 官方文档 (docs/configuration/optimization.md), vLLM v0.31.0 源码 (vllm/config/cache.py, vllm/config/scheduler.py), 2026-10-22 共享 L4 GPU 实测记录.
