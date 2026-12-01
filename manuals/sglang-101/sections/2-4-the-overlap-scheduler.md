# 重叠调度器

> 重叠调度器会在 GPU 执行第 N 批的同时，在 CPU 上提前准备第 N+1 批；在 v0.5.22 中它是默认执行路径。

对一个简单的推理循环做性能剖析，你会发现 GPU 时间线上相邻两个 decode 步之间总存在空隙。在每一段空隙里，GPU 都在干等 Python 读取采样出的 token、检查停止词、释放内存并构建下一批。在小模型上一次 decode 步本身也就几毫秒，因此仅仅一毫秒的空隙就占掉了相当可观的比例。

学完本节后，你能说明 SGLang 如何隐藏步间的 CPU 开销，判断重叠调度在何种情况下关闭，并决定是否需要在命令里加上 `--disable-overlap-schedule`。

## 代价：卡在 GPU 步之间的 CPU 耗时 {#s-the-overlap-scheduler-the-cost-cpu-time-between-gpu-steps}

**重叠调度（Overlap scheduling）：** 让一个批次的 CPU 调度处理工作与另一个批次的 GPU 计算同时执行。

SGLang 团队在 v0.4 发布文章中阐述过这一问题：批次调度、显存分配与前缀匹配会让 GPU 在步间空转 {{team 2024-12}}。他们的解法是让调度器提前一步运行，预先准备好下一批次所需的全部元数据。他们报告该机制带来了 1.1 倍吞吐提升 {{team 2024-12}}——这是官方团队在自家 GPU 上测得的声明数据。

最直观的实现是再开一个线程，一边在后台构建下一批，另一边在前台驱动 GPU。但 Python 线程共享同一个解释器（GIL），调度线程和前向线程仍会互相抢占。SGLang 最早确实尝试过线程方案，但自 2025 年 10 月合入 PR #11210 后，已改为在单线程内使用两条 CUDA 流来实现 {{code}}。

## 在 CUDA 上的工作原理 {#s-the-overlap-scheduler-how-it-works-on-cuda}

循环会先在 GPU 上启动第 N+1 批，然后再在 CPU 上处理第 N 批的返回结果 {{code}}，因此 GPU 永远不需要等待上一步的收尾记账。

但这带来一个难题：构建第 N+1 批时需要用到第 N 批刚刚采样出的 token，而此时第 N 批的采样结果还在 GPU 上。SGLang 的办法是用占位符 token id 先把第 N+1 批搭出来，再由一个 `FutureMap` 直接在 GPU 上把第 N 批的输出填入这些占位符。CPU 在发射计算前根本不需要把 token 读回来 {{code}}。

```figure
id: fig-2-4
kind: timeline
title: 开启与关闭重叠调度时相同的三个 decode 步对比
claim: 关闭重叠时，GPU 在每步结束后都要干等 CPU 收尾；开启重叠时，CPU 处理第 N 步的同时 GPU 已经在跑第 N+1 步。
caption: 按时间从左向右阅读。梅红色条为 GPU 前向传播，蓝色条为 CPU 处理，灰色斜线阴影条为 GPU 空闲。形状为示意图，循环执行顺序取自 v0.5.22 的 event_loop_overlap。
```

## 在 Mac 上的工作原理 {#s-the-overlap-scheduler-how-it-works-on-a-mac}

MLX 后端拥有自己专属的重叠循环 `event_loop_overlap_mlx` {{code}}。由于 MLX 采用惰性求值，该循环利用 `mx.async_eval` 在队列中始终提前挂起两步 decode 计算图。源码注释说明，这样能让 GPU 在跑完当前步后立刻接上下一步，设备上没有任何调度空隙。只有当新的 prefill 到达、某条请求结束或等待队列有新工作时，这条链才会断开并重新构建新步骤。

无论是 CUDA 还是 MLX，上层跑的都是同一套 Python 调度器。[第 2.2 节](#s-the-scheduler-loop-and-schedule-policy)介绍的组批策略、基数树维护和日志格式完全一致，只有前向传播与重叠实现方式不同。

## 当我们关闭重叠调度时发生了什么 {#s-the-overlap-scheduler-what-happened-when-we-turned-it-off}

SGLang 文档的 Apple Silicon 页面将 `--disable-overlap-schedule` 列为 MLX 后端的关键参数之一。我们把它加进启动命令并跑了 8 并发基准测试。服务器顺利响应了自身的预热和基准测试的预热，但刚进入正式测试的第一个批次，调度器就崩溃了。

```listing
title: 在 MLX 上加 --disable-overlap-schedule 引发的调度器崩溃
source: capture/out/server-no-overlap.log
lang: text
note: 省略了事件循环与 run_batch 之间的部分调用栈。文件路径来自我们本地检出的 v0.5.22 源码。
---
[2026-10-16 14:07:15] Prefill batch, #new-seq: 1, #new-token: 1, #cached-token: 511, token usage: 0.00, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 0.39
[2026-10-16 14:07:16] Scheduler hit an exception: Traceback (most recent call last):
…
    scheduler.event_loop_normal()
…
  File "/private/tmp/sglang-research/sglang-v0.5.22/python/sglang/srt/managers/scheduler.py", line 4746, in run_batch
    self._relay_forward_payload(
  File "/private/tmp/sglang-research/sglang-v0.5.22/python/sglang/srt/managers/scheduler.py", line 4852, in _relay_forward_payload
    self.future_map.stash(future_indices, payload)
  File "/private/tmp/sglang-research/sglang-v0.5.22/python/sglang/srt/managers/overlap_utils.py", line 639, in stash
    self.output_tokens_buf[indices] = payload.bonus_tokens.to(
…
RuntimeError: Expected all tensors to be on the same device, but found at least two devices, mps:0 and cpu!
```

从下往上读调用栈：关闭重叠后，分发器选择了通用循环 `event_loop_normal`，而该循环调用 `run_batch`，后者依然试图通过重叠机制的 `FutureMap` 中转采样出的 token。在 MLX 上，缓冲区位于 Metal 设备上，而采样出的 token 在 CPU 上，于是 PyTorch 拒绝混合两个不同设备的张量。MLX 专用的重叠循环并不会走这条路径，因此默认启动的服务器永远不会撞上这个错误。

随后主进程关闭了整个服务。基准测试的 32 条请求全部失败：8 条在响应途中被掐断，其余 24 条在服务器退出后根本连不上。

```listing
title: 客户端视角看到的崩溃现场
source: capture/out/no-overlap-bench-random-c8.txt
lang: text
note: 展示 32 行报错中两行的开头以及最后一行，每一行报错都包含完整调用栈。
---
Warmup completed with 1 sequences. Starting main benchmark run...
…
requests.exceptions.ConnectionError: HTTPConnectionPool(host='0.0.0.0', port=30000): Max retries exceeded with url: /server_info (Caused by NewConnectionError("HTTPConnection(host='0.0.0.0', port=30000): Failed to establish a new connection: [Errno 61] Connection refused"))
```

在我们的这次 MLX 实录中它就是这样直接挂掉的。我们如实记录所见现象：平台文档明确推荐的一个参数，在锁定版本上反而直接把该平台跑崩了。

同一套测试配置在 CUDA 上运行完全正常，L4 和 GB10 两张卡都稳稳跑完了全部 64 条请求。每张卡都在 8 并发下分别测了一次开启重叠和一次关闭重叠，但两张卡的结果却截然相反：

| 显卡与模型 | 输出吞吐（开启 / 关闭重叠） | 中位 TPOT（开启 / 关闭重叠） |
|---|---|---|
| L4, Qwen3-8B | 73.71 / 84.17 | 91.24 / 69.38 ms |
| GB10, Qwen3-30B-A3B | 78.92 / 73.59 | 97.30 / 103.21 ms |

在 L4 上关闭重叠反而快了 14%，而在 GB10 上则慢了 7%。由于这两组只是未记录核心频率的单次运行，显卡过热降频就足以解释任意一方的波动。它们既没有复现出 SGLang 团队宣称的 1.1 倍加速，也无法证伪它。

## 根源相同的 GPU 线上事故 {#s-the-overlap-scheduler-a-gpu-incident-with-the-same-root}

在 CUDA 环境下，曾有用户开启重叠调度后在显存占用达到 94% 时紧接着 `KV cache pool is full` 触发了内存分配失败 {{issue #14972}}。在重叠模式下，下一批是在前一批的 token 还在计算时就提前规划的，导致回退逻辑必须去推算那些将在下一步才结束的请求。PR #15626 曾提出修复但未合入即关闭。到了 v0.5.22，调度器会在规划下一 decode 批次前先剔除那些按长度即将结束的请求，并在“即将结束的请求会释放足够 KV”的那一步跳过回退 {{code}}。

这两个故事指向同一个教训：重叠调度相当于在调度器脑中维护了第二份时间线副本，任何新特性都必须与它保持严格一致。

## 我们的建议 {#s-the-overlap-scheduler-our-position}

除非你在自己的显卡上实测证明关闭更好，否则保持重叠调度开启。它是默认设置，旨在省去你原本每一步都要支付的 CPU 开销。我们两张 CUDA 卡上的单次运行结果互相矛盾，因此修改前务必带上核心频率监控做对照实测。

关闭它的唯一合理理由是为了排查错误输出或进程卡死时做故障隔离。要预期“关闭重叠”这条分支路径的测试覆盖远不如默认路径充分，在生产依赖它之前先在目标硬件上完整验证。SGLang 自己也会在无法工作的场景自动关闭重叠，例如未使用 MLX 的 Apple MPS 以及 CPU 上的投机采样 {{code}}。

```takeaways
- 默认保持重叠调度器开启，除非你自己的实测数据另有结论。
- 仅在排查问题需要做变量隔离时才加上 --disable-overlap-schedule，且使用前先测试。
- 在 v0.5.22 的 MLX 环境下不要使用 --disable-overlap-schedule。
- 看调度器报错调用栈时要从底部往上读，才能定位真正出问题的组件。
```

Sources: python/sglang/srt/managers/scheduler.py (event_loop_overlap, event_loop_normal, _dispatch_event_loop_once, run_batch, _relay_forward_payload, update_running_batch), python/sglang/srt/managers/overlap_utils.py (FutureMap.stash), python/sglang/srt/hardware_backend/mlx/scheduler_mixin.py (event_loop_overlap_mlx)（v0.5.22）; docs/docs/hardware-platforms/apple_metal.mdx（v0.5.22）; LMSYS, "SGLang v0.4: Zero-Overhead Batch Scheduler", 2024-12-04, https://lmsys.org/blog/2024-12-04-sglang-v0-4/; pull request https://github.com/sgl-project/sglang/pull/11210; issue https://github.com/sgl-project/sglang/issues/14972 与 pull request https://github.com/sgl-project/sglang/pull/15626; capture/out/server-no-overlap.command.txt, server-no-overlap.log, no-overlap-bench-random-c8.txt, capture/gpu/out-l4/bench-random-c8.txt, capture/gpu/out-l4/no-overlap-bench-random-c8.txt, capture/gpu/out-gb10/bench-random-c8.txt, capture/gpu/out-gb10/no-overlap-bench-random-c8.txt
