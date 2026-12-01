# 在 DGX Spark 上规划内存

> 在统一内存架构上，GPU 与操作系统共用同一个内存池，因此空闲内存要看系统整体，而不能只看 GPU 视角。

你正在 DGX Spark 或其他 CPU 与 GPU 共享内存的设备上运行 vLLM。学完本节后，你将能够挑出一个为操作系统留足余量的内存占比，并理解为什么首次启动会耗时数分钟。

**我们的实测结果：** 当占比设为 0.75 时，在总共 121.69 GiB 的内存中，权重占用了 56.93 GiB，KV cache 获得了 31.32 GiB。

## 先弄清这里的“GPU 显存”指什么 {#s-size-memory-on-a-dgx-spark-know-what-gpu-memory-means-here}

DGX Spark 中的 GB10 并没有独立显存。CPU 与 GPU 共用同一套 LPDDR5x 内存（NVIDIA 官方标称为 128 GB）。在我们的机器上，启动日志报告的系统总内存为 121.69 GiB；操作系统、页缓存（page cache）以及其他所有程序都共享这同一块内存。

vLLM 0.31.0 对此做了专门适配：在集成 GPU 上，它会从操作系统层面读取空闲内存。因为在这类设备上 GPU 驱动报告的空闲显存往往偏低，而且当整个系统内存占用超过 80% 时，驱动还会释放其缓存的 GPU 内存。因此，`--gpu-memory-utilization` 在这里代表的是整机总内存的比例，而非独立显卡显存的比例。

## 不要把这个比例当成绝对硬上限 {#s-size-memory-on-a-dgx-spark-do-not-trust-the-fraction-as-a-hard-limit}

这个比例决定的是 vLLM 规划分配的份额；在统一内存上，它并不总能硬性限制 vLLM 的实际峰值消耗。社区用户的两份反馈说明了这一点（我们在单次测试中未复现）：

- Issue 46307 报告在 GB10 上将比例设为 0.70 时，计划份额约为 83 GiB，但在启动剖析阶段实际耗用了约 112 GiB，导致整机失去响应。该 Issue 因长期无后续响应被自动关闭，未合并修复。
- Issue 44740 报告在 GB10 上开启 MTP 投机解码时，CUDA graph 内存估算出现了负值，致使 KV cache 分配过大，启动直接发生内存溢出（OOM）。该 Issue 目前仍处于开启状态。

在我们的测试中，0.75 比例下的实际占用与计划值吻合，但这只是一次未开启投机解码的实测。

如果想为缓存设定固定上限，请按[启动显存不足排查页](#s-fix-out-of-memory-at-startup)介绍的那样，用 `--kv-cache-memory-bytes` 按字节指定。同时务必确认：模型权重、KV cache 加上剖析所需的几 GiB 之后，依然为操作系统留出了充足空间。

## 选择合适比例 {#s-size-memory-on-a-dgx-spark-pick-the-fraction}

把模型权重、目标 KV cache 大小，以及留给启动剖析和 CUDA graphs 的几 GiB 加起来，再除以机器总内存即可；别忘了给操作系统和页缓存留出余量，因为它们也在同一块内存里运行。

我们用 BF16 精度的 `Qwen/Qwen3-30B-A3B-Instruct-2507` 运行时，将比例设为了 0.75：

| 组成部分 | 大小 |
|---|---|
| vLLM 规划份额（121.69 GiB 的 0.75） | 91.3 GiB |
| 模型权重 | 56.93 GiB |
| 留给 KV cache 的可用空间 | 31.32 GiB |
| 其余开销（剖析与 CUDA graphs） | 约 3 GiB |

按每 token 96 KiB 计算，31.32 GiB 可容纳约 342,000 个 token，足够同时服务 500 多位每人 640 token 的用户。我们的对比压测采用了更小的[固定缓冲池](#s-count-the-memory-before-you-pick-a-gpu)。该比例还为操作系统和其他进程留出了约 30 GiB。

我们只测试了这一个比例值；关于不同内存比例对 KV 缓冲池与换页（swap）行为影响的扫描测试仍在计划中，尚未执行。

```figure
id: fig-2-3
kind: layers
title: DGX Spark 上的统一内存池
claim: 在比例设为 0.75 时，vLLM 从 DGX Spark 的 121.7 GiB CPU/GPU 共享内存中划出了 91.3 GiB。
caption: 长条按比例表示整机全部内存，蓝色标尺标记了 vLLM 占用的份额。来自 capture/gpu/out-gb10/server-load-vllm.log。
```

## 对首次启动耗时较长做好心理预期 {#s-size-memory-on-a-dgx-spark-expect-a-slow-first-start}

首次启动花费了五分多钟。日志记录了时间花在哪里：

```listing
title: GB10 上的权重加载耗时日志
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 加载 56.93 GiB 权重耗时 330 秒。
---
(EngineCore pid=143) INFO 10-21 10:58:45 [model_runner.py:407] Model loading took 56.93 GiB memory and 330.542793 seconds
```

加载过程会把内存映射（mmap）的 safetensors 文件中的每个张量逐一拷贝到 GPU 分配的内存区域。在 GB10 上，直接从文件映射页进行拷贝速度很慢。一条尚在开启中的 vLLM Issue 测得，从文件视图每次拷贝张量约耗时 1.7 ms，而先拷贝到主机内存再转交只需约 0.2 ms。

0.31.0 版本优化了加载中的另一部分：引入专家名称的索引查找（indexed lookup），在 DGX Spark 上节省了约 25 秒；但单个张量拷贝慢的问题依然存在。

以下两条做法能减少麻烦：

- 把权重放在本地 NVMe 磁盘上，不要放在网络挂载目录里。
- 服务器启动一次后尽量保持常驻运行；每次重启都要重新付出完整的加载耗时。

## 检查比例是否合理 {#s-size-memory-on-a-dgx-spark-check-the-fraction}

启动完成后，同时查看日志中的两条内存输出以及系统当前内存状态：

```bash
grep -E "Model loading took|Available KV cache memory|GPU KV cache size" server.log
free -g
```

如果在服务器空闲时 `free -g` 显示可用内存已所剩无几，就把内存比例下调 0.05 后重启。如果日志里的 KV cache 容量大于你预期划拨的份额，则改用字节参数直接限定缓存大小。

```takeaways
- 在统一内存设备上，内存占比参数针对的是整机总内存。
- 务必为操作系统与页缓存留出余量，并用 `free -g` 确认。
- 对首次权重加载耗时数分钟做好预期，并让服务器保持长驻。
```

Sources: vLLM v0.31.0 源码 (vllm/utils/mem_utils.py, vllm/platforms/cuda.py), v0.31.0 发布说明 (DGX Spark 权重加载部分), vLLM issue 58726 (GB10 上权重加载缓慢), vLLM pull request 58720 (权重加载中的专家索引查找), capture/gpu/out-gb10/server-load-vllm.log, capture/gpu/summary/gb10.json, vLLM issue 44740 (GB10 开启 MTP 投机解码时 CUDA graph 内存估算为负), vLLM issue 46307 (GB10 启动剖析阶段内存超出占比), vLLM v0.31.0 官方文档 (--kv-cache-memory-bytes).
