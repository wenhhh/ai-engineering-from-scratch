# 在统一内存上防止 Ray 终止任务

> 在 GB10 上，GPU 内存分配与主机共享同一内存池，因此 Ray 的内存终止报错意味着机器确实已接近耗尽。

我们的 Qwen3-4B 运行完成了第一次 rollout，但在启动 15 分钟后的该步训练阶段被停止。日志里没有 CUDA 内存不足（out-of-memory）错误，而是 Ray 因为节点内存快满了直接杀掉了训练器。

学完本节后，你能识别 Ray 的内存终止信号，并降低任务所需的内存占用。

**实测结果：**Ray 两次终止了我们的 4B 训练器，触发时节点已用内存分别为 115.86 GB 和 119.18 GB（总可用 121.69 GB）。两次停止均源于真实的内存压力。

## 解读终止日志 {#s-stop-ray-killing-the-job-read-the-kill-message}

在修改任何参数之前，先在日志中搜索 `OutOfMemoryError`。Ray 的内存终止报错指向的是整个节点，而不是某张 GPU：

```listing
title: Ray 终止 Qwen3-4B 任务的训练器
source: capture/gpu/out-gb10/ray-oom-4b.log
lang: text
note: 第一行给出节点当前内存使用率，表格列出占用最多的进程，最后一行说明控制终止行为的两个环境变量。
---
(TrainerController pid=2656) ray.exceptions.OutOfMemoryError: 1 worker(s) were killed due to the node running low on memory. Memory on the node (IP: 172.17.0.3, ID: 08904870a17c5413c623abfc21db2e7fcfdc39d5be90e997b2391f37) was 115.86GB / 121.69GB (0.952127)
(TrainerController pid=2656) Top 10 memory users: PID	MEM(GB)	COMMAND
(TrainerController pid=2656) 2657	36.77	ray::FSDPTrainRayActor.train
(TrainerController pid=2656) 3402	2.73	sglang::scheduler
(TrainerController pid=2656) 2650	1.33	ray::RolloutExecutor
To adjust the kill threshold, set the environment variable `RAY_memory_usage_threshold` when starting Ray. To disable worker killing, set the environment variable `RAY_memory_monitor_refresh_ms` to zero.
```

此时节点已占用 121.69 GB 中的 115.86 GB，即 95.2%。其中训练器进程本身占了 36.77 GB，其余已用内存并未出现在进程列表里。

## 为什么在 GB10 上会这样 {#s-stop-ray-killing-the-job-why-this-happens-on-a-gb10}

在 GB10 上，CPU 与 GPU 共用同一块内存池，而 Ray 监控的是整台节点的内存总量。因此 GPU 侧分配的模型权重、优化器状态和 KV 缓存都会计入 Ray 看到的数字。这就是进程列表未统计出来的那部分内存的去向——我们没有单独测量各部分的拆分占比。

这个数字是真实的。一旦涨到 100%，机器上所有进程都会无内存可用。因此 Ray 在 95% 时杀掉任务是在提醒任务装不下，并非误报。

```figure
id: fig-2-3
kind: layers
title: Ray 监控整台 GB10 的同一块内存
claim: 在 GB10 上，Ray 监控整个节点的单一内存池，因此触发终止说明机器已接近满载。
caption: 以单一柱形展示 Ray 在首次终止 4B 运行时读取到的节点内存占用。
```

## 降低任务所需的内存 {#s-stop-ray-killing-the-job-lower-the-memory-the-run-needs}

要调整的是任务本身，而不是监控器：

1. 改用更小的模型。在我们的 GB10 上，只有换用更小的模型才跨过了这一关。
2. 减少每步的工作量：减少提示词数、减少每个提示词的回答数，或缩短回答长度。我们未在 4B 模型上验证此项。
3. 降低引擎内存占比。`--sglang-mem-fraction-static` 用于设置 rollout 引擎占用的 GPU 内存比例。不过在我们的 4B 测试中，将该值从 0.4 降到 0.2 并没能阻止任务被终止。

报错日志还提到了 `RAY_memory_usage_threshold`。在统一内存机器上不要调高它：提高阈值只会让节点更接近彻底耗尽；一旦真正耗尽，操作系统可能会随机杀掉机器上的任何进程，而且不会留下可供排查的 Ray 报错。

我们用 `--sglang-mem-fraction-static 0.2` 和默认 Ray 阈值再次运行了同一 Qwen3-4B 任务，Ray 依然在节点内存达到 119.18 GB 时终止了它。训练器进程占用了 36.75 GB，与第一次几乎相同，说明缩小引擎比例并未腾出足够空间。[第 2.1 节](#s-pick-a-model-size)说明了如何选择能装下的模型尺寸。

```takeaways
- 在改动任何配置前，先完整查看 Ray 的 OutOfMemoryError 报错行。
- 在统一内存机器上，应把 Ray 内存终止视为真实的资源不足信号。
- 改用更小的模型或减少单步工作量，保持 Ray 阈值使用默认值。
```

Sources: capture/gpu/out-gb10/ray-oom-4b.log; capture/gpu/out-gb10/ray-oom-4b-timing.txt; capture/gpu/out-gb10/ray-oom-4b-lowmem.log; capture/gpu/summary/miles-gb10-lab.json (excluded.e4-4b); e4-4b 运行日志中的 Ray 内存监控提示。
