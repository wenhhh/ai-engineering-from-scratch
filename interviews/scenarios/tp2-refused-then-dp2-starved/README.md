---
id: tp2-refused-then-dp2-starved
title: 张量并行启动被拒，数据并行随后饥饿
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [tensor-parallel, data-parallel, shared-gpu, kv-pool, load-balancing, round-robin]
minutes: 25
lessons: []
manuals: [sglang-101#s-tp-size-dp-size-and-attn-dp-size, sglang-101#s-mem-fraction-static-and-startup-sizing]
practice: []
cheatsheet: []
related: [scenarios/startup-oom-shared-gpu, scenarios/load-knee-and-admission-cap]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: a node with two L4 GPUs, the second shared with another team's pods
source:
  - manuals/sglang-101/capture/gpu/incidents/l4-tp-unbalanced-memory.txt
  - manuals/sglang-101/capture/gpu/out-l4/server-dp2.log
  - manuals/sglang-101/capture/gpu/out-l4/server-dp2-tokens.log
  - manuals/sglang-101/sections/6-1-tp-size-dp-size-and-attn-dp-size.md
  - manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md
---

## Situation

一支团队在单张 L4 上部署 `Qwen/Qwen3-8B`，希望获得更高的服务容量。节点上还有第二张 L4，于是他们计划把两张卡都用起来。第一次尝试使用 `--tp-size 2`。服务器在 NCCL 初始化完成后两秒就挂掉了，抛出 `RuntimeError` 称显存容量不均衡、部分 GPU 可能被其他进程占用。顺手查看节点后发现，第二张卡上运行着另一支团队的两个小 Pod。

第二次他们改用 `--dp-size 2`，也就是在同一个控制器后面拉起两个模型副本。这次启动成功了，团队随即运行负载扫描。但在 64 并发下，双卡组合每秒输出的总词元数反而不如单卡，而且每个请求的首词元耗时都要等上好多秒。另一支团队的工程师怀疑节点本身坏了一半，要求提硬件报修单。你的任务是先读懂日志。

## Evidence

- [启动前几分钟第二张 GPU 上的占用情况](evidence/the-other-tenant.txt)
- [张量并行启动时在 NCCL 拉起两秒后的报错](evidence/tp2-refused.txt)
- [数据并行启动时各 Rank 的权重与缓存池大小](evidence/dp2-two-pools.txt)
- [64 并发负载下两个 Rank 的四行解码日志](evidence/dp2-under-load.txt)
- [张量并行检查具体做了什么，以及为什么它是合理的](evidence/the-check-and-the-rule.txt)
- [默认负载均衡策略如何把小容量副本塞满](evidence/what-round-robin-did.txt)
- [按词元数路由后的同一对双卡表现](evidence/routed-by-tokens.txt)

## Questions

1. 张量并行的检查在比较什么，为什么它失败的地方数据并行却能启动？
2. 两个副本加载了完全相同的权重，为什么其中一个的缓存池只有另一个的八分之一？
3. 高负载下，哪个 Rank 积压了请求队列，哪个几乎闲置？是哪个默认设置把请求发过去的？
4. 如果两个副本拥有同样大的缓存池，容量就会翻倍吗？在给出这个结论前需要先核查什么？
5. 说出两个保留两张卡的修复方案和一个不保留的方案，并指出手册实际测量了其中哪一个。

## Walkthrough

1. **解读张量并行报错中的检查逻辑。** 在加载权重前，每个 Rank 都会测量自己的可用显存，并行组取其中的最小值。如果最小值低于本卡可用显存的 90%，服务器就会停机。报错中打印了三个数字：加载前可用显存 18.28 GB、本卡总可用显存，以及 90% 的及格线 19.53 GB。第二张卡上被两个各占 1,746 MiB 的 Pod 合计占走了 3,506 MiB，正好把它压到了红线以下。当前版本没有任何参数可以关闭这项检查。检查停机是完全正确的，因为张量并行组的每个 Rank 持有相同比例的权重和相同大小的缓存池，最小的那张卡会直接卡死两边的池上限。
2. **理解数据并行为何能启动。** 每个数据并行副本各自按本卡剩余显存计算池大小，因此不存在跨卡均衡检查。两个 Rank 都加载了 15.28 GB 权重。之后 Rank 0 还剩 6.59 GB 可用显存，而 Rank 1 只剩 3.17 GB（因为被其他 Pod 占了一部分）。于是两边的 KV 池分别算出了 24,094 个词元和 2,925 个词元。只需要四个 640 词元的请求就能把小池塞满。
3. **阅读四行解码日志。** Rank 1 跑着 4 个请求，词元利用率高达 0.82 到 0.87，每秒只吐出约 25 个词元，队列里却压着 59 个待处理请求。与此同时，Rank 0 只跑着 1 到 3 个请求，利用率仅 0.02 到 0.07，每秒输出不到 10 个词元，队列为零。控制器的默认策略 `auto` 在非分离式部署下会解析为 `round_robin`，而轮询策略既不看池大小也不看队列长度。压测客户端始终维持 64 个并发请求在途，于是其中 63 个都压在了小副本上（4 个在跑、59 个在等），客户端必须等小副本腾出槽位后才能继续给大副本派活。
4. **量化吞吐损失。** 64 并发下，这套双卡组合每秒仅输出 41.7 个词元，而单张 L4 就能跑出 250.9；三个随机种子下的 P99 首词元时间中位数在双卡上是 391 秒，在单卡上仅 33.4 秒。此外，双卡在两个最高负载档下频率分别掉到了 765 和 675 MHz（低于锁频下限），而单卡保持在 1,320 和 1,080 MHz，因此一部分性能损失还来自降频。即使在 4 并发以内，双卡也已经比单卡慢了 16% 到 41%，手册尚未进一步隔离这一低并发差异的原因。
5. **查看唯一实测过的修复方案。** 启用 `--load-balance-method total_tokens` 后，每个新请求都会被路由到当前持有词元数最少的副本。同一对不对称双卡在 64 并发下的输出从轮询时的 41.7 提升到 114.7 词元每秒（对比单卡仍为 250.9），首词元时间中位数从 4,763 ms 降至 3,977 ms。该次运行中的时钟为 1,020 MHz（之前为 675），所以部分提速也可能来自更高的频率。手册并未实测池大小相等的双卡，也未实测网关后挂接带权重双实例的方案。按照手册的预期，只有当每个副本都拥有大致相同的缓存池时，数据并行才能真正增加容量。

## Resolution

节点硬件并没有坏。第二张卡上住着另一个租户，两种并行布局各自用自己的方式反映出了这个事实：第一种布局的均衡检查在加载权重前就拦停了启动，第二种布局则给其中一个副本分了一个只有 2,925 词元的池子，然后把每隔一个请求都往里送。团队决定生产流量暂时退回单张 L4（因为在所有负载下都击败了这套双卡），同时申请把第二张卡上的其他 Pod 迁走。等拿到两张完整的卡之后，再重新启用 `--dp-size 2`，并且只有在确认 `DP0` 和 `DP1` 两个 Rank 打印出的 `#tokens` 行大体相等时才予以验收。

那两组解码日志就是这一判断的直接证据：小池副本背负着 59 个排队请求，而大池副本只用到了自身缓存池的 2% 到 7%。改用按词元数路由后，64 并发输出虽然从 41.7 升至 114.7 词元每秒，却依然远输给单卡，这证明真正要修的是显存池本身，而不是路由器。

## Wrong turns

- "张量并行被拒了，那就用能启动的数据并行。" 能启动不代表能服务。跑压测前必须核对每个 Rank 的 `#tokens` 日志行，因为数据并行下每个副本各自定容，没有任何自动检查会帮你比对它们是否对称。
- "调低显存分配比例，让张量并行检查通过。" 那项检查比较的是加载权重前的绝对空闲显存，而不是分配比例。即便绕过去，较小的那张卡依然会限制两个 Rank 的共同池大小。
- "轮询（Round robin）是公平的，掉速肯定怪硬件。" 轮询根本不看缓存池和排队长度。在 64 个在途请求的压测中，有 63 个都挤在了小池副本那一侧。
- "修好路由策略，两个副本就能把吞吐翻倍。" 按词元数路由后，这套组合也只给出了 114.7 词元每秒，对比单卡是 250.9。小缓存池的瓶颈仍在，而且测得的部分提速还沾了更高 GPU 频率的光。

## Generalize

并行布局本质上是一个关于"每个成员承担对等份额"的契约。张量并行会在加载前核查这一契约并在某张卡不足时停机；数据并行则不做任何核查，只把每张卡剩余的空间各自交给对应的副本，于是被共享占用的卡就变成了一只小副本，被盲目的负载均衡器率先填满。往配置里多加一张 GPU 之前，先查清卡上还住着谁；启动之后，再核对每一个 Rank 打印出的缓存池容量。没有逐 Rank 核实过的容量，是加不起来的。

## Taught in

SGLang 101 的并行章节在[双 L4 上的实测情况](../../../manuals/sglang-101/sections/6-1-tp-size-dp-size-and-attn-dp-size.md#what-happened-on-two-l4s)与[同一对卡上的数据并行失利](../../../manuals/sglang-101/sections/6-1-tp-size-dp-size-and-attn-dp-size.md#data-parallelism-on-the-same-pair-lost)中记录了两次启动与路由修复，显存章节则在 [SGLang 如何划分空间](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md#how-sglang-decides-the-split)解释了每个缓存池为何只按本卡空闲显存定容。
