# --mem-fraction-static 与启动定容

> SGLang 只在启动那一刻根据空闲内存快照为 KV 池定容，因此启动后机器内存一旦被其他进程挤占，整台服务器都可能崩溃。

我们在采集用 Mac 上跑的最初几台 SGLang 服务器之一，稳稳运行了四分钟后，在一次 32 并发基准测试中突然因 Metal 显存不足而崩溃，所有进程全部退出。而就在崩溃那一刻，KV 池其实有 95% 都是空的——内存全被池子提前圈占了，导致下一个 prefill 的激活张量无处落脚。

学完本节后，你能读懂 SGLang 启动时如何切分内存、预判这种切分何时会失效，并有意识地正确设定 `--mem-fraction-static`。

## 我们记录下的一次崩溃现场 {#s-mem-fraction-static-and-startup-sizing-the-crash-we-recorded}

在搭建采集套件之前，我们用完全相同的命令（未传 `--mem-fraction-static`）启动过两次服务器。两次启动划出的 KV 池大小大相径庭：

```listing
title: 两次启动，两个截然不同的 KV 池大小
source: capture/out/oom-exploratory.log
lang: text
note: 节选自正式采集套件搭建前同一台 Mac 上的两次探索性运行，注释行为我们所加。
---
# run 1 startup
[2026-10-16 13:30:31] Auto-sized attention KV pool: sys_available=27.81 GB, mlx_limit=51.8 GB, mlx_used=0.31 GB, kv_budget=24.25 GB, bytes_per_slot=114688, pool_size=227022
# run 2 startup
'mem_fraction_static': 0.872
[2026-10-16 13:38:58] Auto-sized attention KV pool: sys_available=38.29 GB, mlx_limit=51.8 GB, mlx_used=0.31 GB, kv_budget=33.39 GB, bytes_per_slot=114688, pool_size=312581
```

两次运行之间 SGLang 没有任何改动。只是在第二次启动时 Mac 上的其他程序占用变少了，于是 `sys_available` 从 27.81 GB 涨到了 38.29 GB，KV 池也跟着从 24.25 GB 膨胀到 33.39 GB。两者的预算正好都是当时可用内存的 87.2%，因为自动计算出的 `mem_fraction_static` 落在了 0.872。

```listing
title: 32 并发时的崩溃现场
source: capture/out/oom-exploratory.log
lang: text
note: 节选自第二次运行的日志，省略了 RuntimeError 上方的 traceback。
---
[2026-10-16 13:42:53] Decode batch, #running-req: 32, #token: 16095, token usage: 0.05, cuda graph: False, gen throughput (token/s): 564.55, #queue-req: 0
[2026-10-16 13:42:55] Prefill batch, #new-seq: 1, #new-token: 511, #cached-token: 0, token usage: 0.00, #running-req: 0, #queue-req: 9, #pending-token: 0, cuda graph: False, input throughput (token/s): 66.85
RuntimeError: [METAL] Command buffer execution failed: Insufficient Memory (00000008:kIOGPUCommandBufferCallbackErrorOutOfMemory).

[2026-10-16 13:42:57] SIGQUIT received. signum=None, frame=None. It usually means one child failed.
…
[2026-10-16 13:43:02] kill_process_tree called: parent_pid=81559, include_parent=True, pid=81559
```

先看 `token usage: 0.05`：32 条请求只占用了 16,095 个 token，仅相当于 312,581 容量池子的 5%。池子圈走了 33 GB 却只用掉不到 2 GB，而紧接着下一条 prefill 的前向激活值需要在池外分配内存，此时操作系统已经一滴不剩。一个命令缓冲区分配失败拖垮了调度器，主进程随即杀掉了整棵进程树。

```figure
id: fig-3-2
kind: comparison
title: 同一台 Mac，两种内存切分比例
claim: 按可用内存的 87% 划定 KV 池导致激活值空间捉襟见肘，而将比例设为 0.4 让服务器稳稳跑完测试。
caption: 每个柱条从左向右阅读。绿色部分为 KV 池，灰色部分为其余所有开销。数据取自 capture/out/oom-exploratory.log 与 capture/out/server-default.log。
```

## SGLang 如何计算切分比例 {#s-mem-fraction-static-and-startup-sizing-how-sglang-decides-the-split}

**--mem-fraction-static：** SGLang 分配给“模型权重 + KV 池”的内存占比。这一比例之外的所有空间都留给前向激活值、CUDA Graph 以及系统中的其他程序。该参数默认为 `None`，由 SGLang 在启动时自动计算 {{code}}。

在独立 GPU 上，自动比例由“预留空间”反推得出。SGLang 先预留 512 MB 基础开销，再为 prefill 分块的每个 token 额外加 1.5 MB {{code}}，接着加上张量并行、流水线并行和 CUDA Graph 的预留；在 60 GB 以上的大显存 GPU 上，总预留量至少为 10 GiB。随后用 GPU 总显存减去预留空间，再除以 GPU 总显存算出比例；如果无法读取设备总容量，则直接取 0.95。

权重加载完成后，SGLang 会再次测量剩余显存，并用当前空闲显存减去加载前空闲显存的 `1 - fraction` 部分，作为最终 KV 预算 {{code}}。池子能容纳的 token 数就是这份预算除以[第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)的每 token 字节数。如果预算非正，启动会直接报错并打印出能跑起来的最小比例。

Apple Silicon 上的 MLX 后端使用更简单的规则 {{code}}，取以下两个数中的较小值：一是 Metal 工作集上限乘以该比例再减去已用内存，二是此刻系统可用内存乘以该比例。第二项正是前面两次运行之间悄悄变化的那个瞬时快照。

请务必记住：这个比例管的是“权重加 KV 池”之和，代码里正是这样写的。

## 默认策略假定整台机器归 SGLang 独占 {#s-mem-fraction-static-and-startup-sizing-the-default-assumes-the-machine-belongs-to-sglang}

在独占式 GPU 上自动规则相当合理——没有其他程序抢占显存，预留量也足够覆盖单个 prefill 分块的激活和 CUDA Graph。但在以下三种常见场景下它会直接失灵：

- **共享机器。** 笔记本、工作站或跑着其他任务的节点，启动那一刻的可用内存快照不可能在整个服务生命周期内保持不变。
- **无法读取设备容量。** 当 SGLang 读不到设备显存上限时，比例会直接取 0.95，只给激活值留 5%。Issue #39675 汇报的正是 Apple MPS 上的这一故障：刚到第一条 prefill 就显存溢出 {{issue #39675}}。
- **估算未覆盖的额外内存。** Issue #42510 展示了目标模型分配 KV 池时草稿模型副本仍占着显存，导致草稿池分配失败 {{issue #42510}}；Issue #6027 则记录了一条 64K token 的 DeepSeek-V3 prompt 在注意力计算阶段 OOM，尽管启动日志明明显示池子能装下 274,934 个 KV token {{issue #6027}}。

## GB10 上的统一内存 {#s-mem-fraction-static-and-startup-sizing-unified-memory-on-a-gb10}

**我们实测**了同一套规则在 NVIDIA GB10（DGX Spark 搭载的芯片）上的表现。它的 CPU 和 GPU 共享 121.7 GiB 统一内存，没有独立显存，这彻底改变了启动日志中每个数字的含义。

```listing
title: 单次 GB10 启动日志：从总容量到 KV 池
source: capture/gpu/out-gb10/server-default.log
lang: text
note: 节选自默认 GPU 配置（BF16 精度 Qwen3-30B-A3B，比例 0.7）的启动日志。
---
[2026-10-17 14:12:57] Failed to get GPU memory capacity from nvidia-smi. Falling back to torch.cuda.mem_get_info(). Reported total GPU memory per device (MiB): [124610], using min: 124610 MiB.
…
[2026-10-17 14:13:05] Load weight begin. avail mem=112.59 GB
…
[2026-10-17 14:18:29] Load weight end. elapsed=323.61 s, type=Qwen3MoeForCausalLM, avail mem=54.84 GB, mem usage=57.75 GB.
[2026-10-17 14:18:32] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 227243, K size: 10.40 GB, V size: 10.40 GB
[2026-10-17 14:18:32] Memory pool end. avail mem=31.22 GB
```

第一行读取总容量。因为 `nvidia-smi` 不会报告 GB10 的显存大小，SGLang 退而向 PyTorch 查询总量。

第二行报告可用内存，这里代码处理得很细致：在共享系统内存的设备上，`torch.cuda.mem_get_info()` 会把操作系统的文件页缓存算作“已用内存”，如果当天系统缓存很大，这个读数会远低于机器实际能腾出的空间。SGLang 会先检测设备是否为集成式统一内存，如果是，就转而读取操作系统的可用内存 {{code}}，把内核可随时回收的缓存算进来。在重启机器后的那次录制中，两边读数基本吻合：PyTorch 报 112.1 GiB，SGLang 报 112.59 GB。

这种做法的代价是：KV 池大小会随着整机内存波动。在六次使用相同命令和相同权重的 BF16 启动中，结果各不相同：

| 配置 | 加载权重前可用内存 | SGLang 测得的权重占用 | KV 池容量（token） |
|---|---|---|---|
| default | 112.59 GB | 57.75 GB | 227,243 |
| no CUDA graph | 113.21 GB | 54.78 GB | 258,017 |
| deterministic | 113.44 GB | 57.90 GB | 234,517 |
| no radix cache | 113.17 GB | 57.34 GB | 236,315 |
| no overlap | 113.37 GB | 57.92 GB | 233,822 |
| EAGLE-3（含草稿模型） | 113.45 GB | 57.49 GB | 216,775 |

模型权重一字节没变，测出来的“权重占用”却在 54.78 GB 到 57.92 GB 之间晃动。原因是 SGLang 通过加载前后的可用内存差值来推算权重大小，而加载期间系统内核缓存恰好发生了变动。五次没有草稿模型的启动之间，KV 池容量相差高达 14%。参数差异并不足以解释这种跨度——明明同一份权重自己就测出了 3 GB 的落差。在统一内存设备上，某一次启动得到的池容量只是下一次的估算值，而非固定常量。

## 其他程序能直接感受到的 KV 池抢占 {#s-mem-fraction-static-and-startup-sizing-a-pool-that-other-programs-see}

在 GB10 上，KV 池动辄几十 GB，而且 SGLang 在几秒钟内就会一口气分配完毕，机器上的其他所有进程都会立刻感受到可用内存骤降。我们的 GB10 上恰好还运行了一个面向多租户的内存守护进程（memory guard），专门在剩余内存偏低时暂停增长最快的进程——结果它在启动阶段把我们的调度器暂停了三次：

```listing
title: 内存守护进程暂停调度器
source: capture/gpu/incidents/gb10-memory-guard-pauses.txt
lang: text
note: 节选自 GB10 上运行期间内存守护日志的前两行。
---
2026-10-16T12:53:16+00:00 2026/10/16 12:53:16 guardian level: Critical: 34.2 GiB left before the freeze zone.
2026-10-16T12:53:16+00:00 2026/10/16 12:53:16 guardian pause: Paused sglang::schedul (pid 2983880, rohit): it grew 36.7 GiB in 5s with 34.2 GiB left. Resume or stop it from the app.
```

这三次启动的服务器日志我们没有保留。但守护日志清楚记录了调度器在 5 秒内暴涨了 36.7 GiB——正好是分配 KV 池的体量。守护进程按自己的规则判断完全没错：调度器确实是当时增长最快的进程。几秒之后因为 KV 池已分配结束，守护进程又打印了“Back to normal”。我们在与机器主人沟通后，测试期间临时停用了该守护进程。

与此同时，NVIDIA 驱动在启动阶段也会报出内存错误。GB10 的内核日志中记录了一簇一簇的下面这行报错：

```listing
title: 服务器启动时的驱动报错行
source: capture/gpu/incidents/gb10-driver-no-memory.txt
lang: text
note: 该文件的最后一行，其上方统计了每分钟的爆发次数。
---
NVRM: nvCheckOkFailedNoLog: Check failed: Out of memory [NV_ERR_NO_MEMORY] (0x00000051) returned from _memdescAllocInternal(pMemDesc) @ mem_desc.c:1359
```

这些报错集中出现在 2026-10-16，也就是我们在 GB10 上第一次跑测试和扫描的那天。当天没有保留服务器日志，无法逐一对应到具体哪次启动；而此后所有保留了完整采集日志的服务器全部健康就绪并跑完了基准测试。

**我们的建议：** 在统一内存设备上，KV 池划走的内存是整台机器共同让渡出来的。务必有意识地传入 `--mem-fraction-static`，并在启动前通知机器上的其他用户。不要只因为看到驱动报出那一行就触发告警，真正该告警的是服务器未能进入健康状态。

### 比例之外的内存开销 {#s-mem-fraction-static-and-startup-sizing-memory-outside-the-fraction}

这个比例并不能兜住 SGLang 启动期间的全部内存占用。有用户在 DGX Spark 上用 SGLang 部署 27B 模型时，报告在 SGLang 内存统计之外出现了 25 至 40 GB 的短时分配峰值，来源是 FlashInfer 自动调优器（autotuner）与 CUDA Graph 捕获。直接在宿主机上跑直接把机器冻死，必须断电重启；该用户后来改在带内存上限的容器中配合 `--mem-fraction-static 0.50` 运行才稳定下来。

这是一条早于 v0.5.22 的一线经验，报告里未写明具体 SGLang 版本。请把它当作风险预警，不要直接当成 v0.5.22 的定论——我们自己也没有专项测量过这笔开销。前面的守护日志虽然确实看到了启动时的快速增长，但无法区分哪些属于 KV 池、哪些属于池外分配。

在与其他程序共享的 GB10 上，应当在带内存限制的容器中启动 SGLang，并把比例设得比我们套件用的 0.7 更低。启动期间每秒记录一次机器空闲内存，观察到真实峰值之后再逐步调高比例。

## 我们的建议：在任何共享机器上手动设定比例 {#s-mem-fraction-static-and-startup-sizing-our-position-set-the-fraction-yourself-on-any-shared-machine}

只要机器上还跑着 SGLang 以外的任何程序，就务必自己指定 `--mem-fraction-static`。采集套件在 Mac 上固定设为 0.4；用上这个值后，之前把第二次运行跑崩的同一个 32 并发基准测试稳稳跑完了全部 128 条请求。

```listing
title: 显式指定比例后的套件服务器日志
source: capture/out/server-default.log
lang: text
note: 节选自默认采集配置的一行启动日志。
---
[2026-10-16 13:58:03] Auto-sized attention KV pool: sys_available=48.49 GB, mlx_limit=51.8 GB, mlx_used=0.31 GB, kv_budget=19.39 GB, bytes_per_slot=114688, pool_size=181574
```

现在的 KV 预算是 19.39 GB，恰好是 48.49 GB 快照的 0.4 倍。池子依然能装下 181,574 个 token，远远超过 32 条 640-token 请求的需求。在这套负载下把池子改小没有任何性能损失，因为负载本身根本填不满池子。

我们也在 GB10 上向相反方向测试了扩大比例的效果。[第 5.1 节](#s-sglang-benchmark-serving)的负载扫描先后跑了两遍：2026-10-16 使用套件的 0.7，2026-10-17 提高到 0.82，每个数据点跑三个随机种子。

```listing
title: GB10 上更大的 KV 池及其最高占用时刻
source: capture/gpu/out-gb10/server-load-default-kv-max.log
lang: text
note: 比例设为 0.82 时的 KV 池大小，以及整轮扫描中 token usage 最高的一行 decode 日志。
---
[2026-10-17 16:35:26] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 383065, K size: 17.54 GB, V size: 17.54 GB
[2026-10-17 16:47:45] Decode batch, #running-req: 64, #token: 40751, token usage: 0.11, cuda graph: True, gen throughput (token/s): 263.88, #queue-req: 0
```

**我们实测** BF16 KV 池从 234,600 个 token 增加到 383,065 个，多出 63%；FP8 池从 1,084,458 个增长到 1,378,545 个。但闭环吞吐量纹丝不动：在 64 并发下，BF16 为 238.72 对比 235.38 tok/s，FP8 为 442.71 对比 440.86 tok/s；在每一个并发度下，两组中位数的差距都在 2% 以内。

```figure
id: fig-3-2c
kind: chart
title: 当 KV 池从未打满时，扩容池子换不来任何收益
claim: 在 GB10 上将比例从 0.7 提高到 0.82 让 BF16 KV 池扩大了 63%，但闭环吞吐量的变化不足 2%。
caption: 输出吞吐量随最大并发数的变化，每点三个随机种子。实线为 0.7，虚线为 0.82；梅红色为 BF16，绿色为 FP8 权重配 FP8 KV 缓存。数据取自 capture/gpu/summary/gb10.json。
```

日志行直接给出了答案：64 条并发请求总共只占用了 40,751 个 token，也就是池子的 11%；即便在 0.7 比例下，峰值 token usage 也只有 18%。既然池子压根不是瓶颈，扩得再大也派不上用场。对比[第 4.3 节](#s-quantization)中 L4 的情况：那里 64 并发下 BF16 池被彻底填满，换用 FP8 后吞吐几乎翻了三倍。

[第 5.1 节](#s-sglang-benchmark-serving)的开环扫描给出了答案的另一半。在每秒 16 条请求的突发速率下（已经超出 GB10 的消化能力），老请求还没跑完新请求就源源不断涌入，此时更大的 KV 池就真正派上用场了。

```listing
title: 0.7 比例在开环过载下的 KV 池状态
source: capture/gpu/out-gb10/server-rate-default-full.log
lang: text
note: 比例为 0.7、到达速率每秒 16 条请求时的一行 decode 日志。
---
[2026-10-16 19:08:23] Decode batch, #running-req: 374, #token: 227530, token usage: 0.96, cuda graph: False, gen throughput (token/s): 866.37, #queue-req: 101
```

```listing
title: 0.82 比例在相同过载下的 KV 池状态
source: capture/gpu/out-gb10/server-rate-default-kv-max.log
lang: text
note: 比例为 0.82、到达速率每秒 16 条请求时 token usage 最高的一行 decode 日志。
---
[2026-10-17 18:00:45] Decode batch, #running-req: 480, #token: 289721, token usage: 0.75, cuda graph: False, gen throughput (token/s): 994.20, #queue-req: 0
```

在 0.7 比例下，KV 池被塞到 96% 满，101 条请求被挡在队列外；而在 0.82 比例下，整轮全部 480 条请求得以同时驻留池内。**我们实测**每秒完成请求数从 3.88 提升到 5.19（多出 34%），输出吞吐从 497 升至 664 tok/s（各跑三个种子）。因为两组测试相隔一天，部分差异可能来自机器状态波动；日志清楚展示了起效机制，而具体提升幅度仅归属于本次实录运行。FP8 在两个比例下池容量都超过了百万 token，因此完成速率几乎不变（8.29 对比 8.26）。

可见多出来的 13.6 GB 显存在 64 并发稳态下毫无贡献，却在过载积压时换来了三分之一的额外吞吐。应当根据峰值负载（包含超过处理能力的突发队列）时的 token 占用量来为池子定容；在与其他程序共享的 GB10 上，你不需要的那份内存，正是留给其他程序正常运行的空间。

在独占 GPU 上，可以先信任自动计算的值。只有当调度器日志显示池满并触发回退时，再以 0.02 为步长逐步调高比例。先在预发环境用最长 prompt 摸出崩溃上限，生产环境退回一到两档运行。如果像 issue #6027 那样长 prompt 在注意力阶段 OOM，就往下调低比例。

此外，这个比例还会左右横评结论。曾有一项独立基准测试用默认配置对比两个引擎：SGLang 用了它的自动比例，而 vLLM 用了默认的 0.9 显存占比 {{field Rawlinson 2025-12}}，结果两者的 KV 池大小根本不在一个量级。在采信未同时写明双方池大小的对比报告前，请先读[第 5.3 节](#s-reading-other-peoples-benchmarks)。

## 实测时看什么指标 {#s-mem-fraction-static-and-startup-sizing-what-to-measure}

- 启动日志里的 `max_total_num_tokens` 行，它是整套定容计算的最终输出。
- Decode 日志行里的 `token usage`，数值逼近 1.0 说明 KV 池已满。
- 在最重 prefill 发生期间，从操作系统层面观测整机的剩余空闲内存。

针对 Apple Silicon 再补一条提醒：在我们的采集中 `kv_cache_memory_usage_gb` 指标读数恒为 0.0，因为 MLX 后端自行管理 KV 池，绕开了该指标统计的账本。请以启动日志里的 `MlxAttentionKVPool` 行为准（实录约 19,860 MB）。

```takeaways
- 按峰值负载（含突发积压）的 token 占用量定容 KV 池，不要只盯着空闲内存。
- 在任何运行有其他程序的机器上，务必手动传入 --mem-fraction-static。
- 每次调整比例后，去启动日志里核对 kv_budget 和 max_total_num_tokens。
- 只有当池满且出现请求回退时，才小步上调显存比例。
- 当长 prompt 在注意力计算阶段 OOM 时，向下调低显存比例。
- 只有双方都披露了实际 KV 池大小时，引擎间的横向对比才有意义。
- 在 GB10 上每次启动都要重看日志里的池容量，因为它在两次启动间会变化。
- 在多租户共享的 GB10 上，应把 SGLang 放进限额容器并调低比例，同时记录空闲内存变化。
```

Sources: python/sglang/srt/arg_groups/memory_hook.py (handle_gpu_memory_settings), python/sglang/srt/mem_cache/kv_cache_configurator.py (_profile_available_bytes), python/sglang/srt/hardware_backend/mlx/model_runner.py (_compute_pool_size), python/sglang/srt/arg_groups/fields/schedule.py (mem_fraction_static)（v0.5.22）, capture/out/oom-exploratory.log, capture/out/server-default.log, capture/out/metrics.txt, python/sglang/srt/utils/common.py (get_available_gpu_memory)（v0.5.22）, capture/gpu/out-gb10/server-*.log, capture/gpu/out-gb10/environment.json, capture/gpu/incidents/gb10-memory-guard-pauses.txt, capture/gpu/incidents/gb10-driver-no-memory.txt, issues #39675, #42510, 与 #6027, Rawlinson 2025-12-05 基准测试; capture/gpu/out-gb10/server-load-default-kv-max.log, capture/gpu/summary/gb10.json; capture/gpu/out-gb10/server-rate-default-full.log, capture/gpu/out-gb10/server-rate-default-kv-max.log, capture/gpu/out-gb10/server-default.log, capture/gpu/out-gb10/server-pools.log, basbunarhasan, Qwen3.8-27B at 34-38 tok/s on DGX Spark, open-source one-command setup (SGLang + NVFP4 + DSpark), NVIDIA 开发者论坛 (2026-08-15)。
