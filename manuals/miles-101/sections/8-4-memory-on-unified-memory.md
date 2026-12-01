# 统一内存架构下的显存与权重更新

> 在 GB10 上，CPU 与 GPU 共享同一块物理内存，因此卸载只是在同一内存池内调整字节归属，而权重更新也从未离开这颗芯片。

在单张 GPU 上，训练器与 rollout 推理引擎无法同时占满各自所需的全部显存，因此 Miles 让它们轮流上场。本页解释双方每次交接时各自释放了什么、权重更新究竟在做什么，以及为什么 GB10 会改写这两件事的底层逻辑。

读完本节后，你将能够解释卸载（offload）与权重更新在共享内存机器上的实际行为。

## 双方轮流占用设备 {#s-memory-on-unified-memory-two-sides-take-turns}

启用 `--colocate` 后，训练器与推理引擎共用同一张 GPU，每一步都严格遵循相同的顺序：

1. 推理引擎为当前步生成回答。
2. 推理引擎释放显存。
3. 训练器加载状态、计算对数概率并执行训练更新。
4. 训练器释放状态。
5. 推理引擎重新加载并接收最新权重。

`--colocate` 标志同时会为两侧开启卸载。`--offload-rollout-level` 决定推理引擎在交接时释放哪些内容，默认同时释放两个内存标签：`kv_cache`（注意力键值缓存）与 `weight`（模型权重）。

```figure
id: fig-8-4
kind: timeline
title: 引擎与训练器在同一块内存上轮流运行
claim: 任一时刻只有一侧持有 GPU 显存，有计时记录的交接过程每步约耗时 2 s。
caption: 在加入温控保护之前一次 48 步运行各阶段耗时的中位数，按真实时间比例绘制。
```

## 普通机器与 GB10 上的卸载差异 {#s-memory-on-unified-memory-offload-on-a-normal-machine-and-on-a-gb10}

在配备独立显卡的普通机器上，卸载需要通过总线把字节从 GPU 显存拷贝到 CPU 主机内存，拷贝本身就是时间开销。

而在 GB10 上，并不存在第二块独立内存：GPU 显存与 CPU 内存同为那 128 GB 统一内存。因此，卸载释放的只是 GPU 分配句柄，字节本身依然留在同一个物理内存池中。以 Qwen3-0.6B 的 48 步运行为例，训练器将状态迁至主机内存的中位数耗时为 0.76 s，迁回耗时为 0.87 s——相对于超过两分钟的单步总耗时而言微不足道。

训练开始前推理引擎释放内存的过程没有独立计时器；权重更新后引擎恢复阶段的耗时则记录在 `perf/finalize_and_resume_engines_time` 中。

我们的观点：在 GB10 上，训练器卸载与重新加载的时间里，很大一部分可能是框架自身的准备工作，而非真实的数据拷贝。我们尚未对这两部分拆开实测。

## 权重更新全程留在 GPU 内部 {#s-memory-on-unified-memory-the-weight-update-stays-inside-the-gpu}

训练步结束后，引擎需要拿到最新的模型权重。在 `--colocate` 模式下，训练器直接把自身 GPU 张量的句柄共享给引擎，引擎从句柄中完成拷贝，数据完全不走网络。

训练器分桶发送这些权重。桶大小由 `--update-weight-buffer-size` 控制，我们的运行中设为 512 MiB。这一步更新在 Qwen3-0.6B 上耗时 0.64 s，在 Qwen3-1.7B 上耗时 0.91 s，均不到单步总耗时的百分之一。完整数据表见[第 2.4 节](#s-size-the-weight-update)。

## 单一内存池改变了 Ray 所看到的占用 {#s-memory-on-unified-memory-one-pool-changes-what-ray-sees}

共享内存还会改变外围工具对内存的观测结果。Ray 统计的是整台节点的内存占用；在 GB10 上，这个数字把模型权重、优化器状态和 KV 缓存全部算在了一起。因此，在单次 GPU 分配真正报显存不足之前，Ray 就可能提前杀掉训练器。在 GB10 上，这种被 Ray 杀掉的警告是真实存在的内存危机，因为整台节点对所有进程来说都已接近上限。[第 2.3 节](#s-stop-ray-killing-the-job)展示了对应的报错日志，以及如何压低运行的内存需求。

## 我们尚不明确的问题 {#s-memory-on-unified-memory-what-we-do-not-know-yet}

在阶段之间让推理引擎保持加载，在我们的 GB10 上几乎没有省下多少 rollout 时间。我们在同一天用同一个随机种子跑了一组对照：在两边都未触发温控暂停的干净步骤上，保持加载仅在约 1 分钟的 rollout 里省下了 0.6 到 1.8 s。实验详情见[第 2.2 节](#s-choose-what-to-offload)。

```takeaways
- 使用 --colocate 时，引擎与训练器轮流运行，由卸载设置决定每一侧在交接时释放什么。
- 在 GB10 上，卸载是在同一个内存池内释放 GPU 分配，而权重更新则在 GPU 内部完成拷贝。
- 必须将 GPU 分配计入整机节点内存，并把 Ray 的内存查杀当作真实的容量不足对待。
```

Sources: 本节参考 Miles main 08752a12 部署、卸载与权重更新代码；capture/gpu/miles_grpo.py；capture/gpu/summary/miles-gb10-lab.json (runs.e4-0.6b, runs.e4-1.7b, runs.plain-48)；capture/gpu/out-gb10/ray-oom-4b.log。
