---
id: ray-oom-unified-memory
title: 统一内存上 Ray 终止了训练器进程
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [rl, ray, unified-memory, gb10, oom, miles]
minutes: 20
lessons: []
manuals: [miles-101#s-stop-ray-killing-the-job, miles-101#s-memory-on-unified-memory, miles-101#s-pick-a-model-size, vllm-101#s-size-memory-on-a-dgx-spark]
practice: []
cheatsheet: []
related: [scenarios/dead-engine-and-watchdog]
updated: 2026-11-03
system:
  version: Miles main 08752a12 with its own SGLang 0.5.22 build
  model: Qwen/Qwen3-4B
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/miles-101/capture/gpu/out-gb10/ray-oom-4b-timing.txt
  - manuals/miles-101/capture/gpu/out-gb10/ray-oom-4b.log
  - manuals/miles-101/capture/gpu/out-gb10/ray-oom-4b-lowmem.log
  - manuals/miles-101/capture/gpu/out-gb10/frac-low-kv.txt
  - manuals/miles-101/sections/2-1-pick-a-model-size.md
  - manuals/miles-101/sections/2-3-stop-ray-killing-the-job.md
---

## Situation

一个团队在单台 GB10 上运行 GRPO 训练。用 0.6B 模型时训练顺利，为了追求更高的奖励分数，他们换用了 `Qwen/Qwen3-4B`。任务正常启动，加载了训练器和推理引擎，并完成了第一次推演（rollout）。随后，在同一步的训练阶段、启动约 15 分钟后，任务突然中断。日志里没有任何 CUDA 内存不足（OOM）报错。

值班工程师翻出了一条来自 Ray 的消息：它指向整个节点而不是某张 GPU，并列出了三个进程。工单上的处理方案包含两步：调高 Ray 内存阈值，并给推理引擎分配更小的内存比例，为训练器腾出空间。然而把引擎比例降到 0.2 重跑第二次时，任务还是以完全相同的方式死掉了。

## Evidence

- [失败运行日志中的三个关键时间戳](evidence/run-timeline.txt)
- [终止训练器的 Ray 报错消息](evidence/ray-kill.txt)
- [将引擎内存占比从 0.4 降到 0.2 后的同一运行结果](evidence/smaller-engine-share.txt)
- [按模型规模估算的训练器状态内存以及 GB10 实测结果](evidence/estimate-table.txt)
- [极小的引擎占比对 KV 池容量和推演耗时的影响](evidence/engine-share-cost.txt)

## Questions

1. 日志中没有 CUDA 内存不足报错。仔细看终止日志行：是哪个组件杀掉了训练器，它测量了什么指标，作用对象是谁？
2. 列出的三个进程加起来远小于节点总内存。其余内存去了哪里，为什么进程列表里看不到？
3. 第二次运行把引擎占比从 0.4 降到 0.2，却在更高的节点总内存处被杀。这说明内存到底消耗在哪里？
4. 调高 Ray 阈值在独立显存的机器上是常见做法。为什么在这里是错的？
5. 请估算使用混合精度与 Adam 优化器时 4B 模型的训练器状态内存，并选出这台机器能放下的最大模型。
6. 引擎内存占比过小会付出什么代价，启动前引擎日志中的哪一行能提前发出信号？

## Walkthrough

时间线已经勾勒出轮廓。启动器在 05:58 拉起任务，训练器约六分钟后打印了 `rollout 0`，随后容错记录行在 629.7 s 后报告训练函数进入 `phase=fail`。也就是说，推理引擎顺利生成了一整步的回答，而训练器在用这些回答执行训练时挂掉了。训练阶段恰恰是整个任务内存占用的最高峰。

第二份证据是一次 Ray 内存强杀，而不是 CUDA 报错。Ray 的内存监控器测量的是整个节点的内存，读数为已用 115.86 GB / 总计 121.69 GB，消息自身给出的使用率是 0.952127。下方的进程表显示训练器占 36.77 GB，引擎调度器占 2.73 GB，推演执行器占 1.33 GB。其余已用内存并未出现在这张进程表里。在 GB10 上，CPU 与 GPU 共用同一块内存池，因此模型权重、优化器状态和 KV 缓存等 GPU 分配全部计入 Ray 监控的总数中。进程列表只统计每个进程的宿主机侧开销，根本看不到那部分分配。

第三份证据是第二次运行。把引擎占比降到 0.2 后，节点在被杀前冲到了 119.18 GB（比上一次还高），而训练器进程本身占 36.75 GB，与第一次的 36.77 GB 几乎完全一致。压低引擎占比根本没腾出空间，因为真正装不下的是训练器这一侧。

估算表解释了原因。使用 Adam 与混合精度的全量微调平均每个参数需要约 16 字节。据此估算，0.6B 模型约需 10 GB，1.7B 约需 27 GB，4B 约需 64 GB。光 4B 模型的估算下限就已经吃掉半台机器，外面还要叠加激活值、推理引擎和进程开销。在这台 GB10 上，把回答截断在 256 词元时 1.7B 模型跑通了 4 步，而 4B 模型两次都在第一步被 Ray 强杀。

最后一份证据展示了朝反方向挤压的代价。把引擎占比设成 0.02 时，KV 池只能容纳 3,082 个词元（0.25 时为 211,813 个），导致单步推演耗时暴涨到约六倍。极小的引擎占比既饿死了推演阶段，又挽救不了一个本来就装不下的训练器。

## Resolution

这次强杀反映的是真实的内存耗尽，并非误报。在统一内存架构上，Ray 读取的节点数字已经包含 GPU 显存分配，因此 95.2% 触发强杀意味着整台机器对所有进程都已接近满载。

应当调整的是训练任务本身，而不是监控器。换用更小的模型：这台机器上的当前配方最多只能装下 1.7B，团队应当先用真实的回答长度试跑 4 步，同时用 `free -g` 观察节点内存。如果非要训练 4B 模型，就必须换多卡，或改用保存更少优化器状态的方案（例如 Megatron 训练器上的 LoRA，我们尚未实测该组合）。将 `RAY_memory_usage_threshold` 保持默认值，引擎内存占比也维持启动器默认值或 0.25 左右，因为 0.2 并未避免强杀，过小的占比还会把推演拖慢数倍。

## Wrong turns

- "调高 Ray 的内存阈值。" 阈值只是允许节点被填得更满。一旦真正耗尽，操作系统会随意杀掉机器上的某个进程，而且不会留下任何 Ray 报错信息供排查。
- "降低引擎的内存比例，给训练器让位。" 第二次运行就是这么做的，结果训练器依然占 36.75 GB，并在节点达 119.18 GB 时被杀。放不下的不是引擎。
- "这是 CUDA 内存不足，所以调小引擎批大小。" 日志里没有任何 CUDA 报错，引擎调度器只占了 2.73 GB。强杀源于节点级内存压力。
- "把 Ray 刷新间隔设为零，让监控器不再杀进程。" 日志里确实提到了这个环境变量，但设成零只是关掉告警通知。最终还是会由操作系统在毫无提示的情况下强杀某个进程。

## Generalize

在 CPU 与 GPU 共享同一块物理内存的机器上，所有读取宿主机内存的工具都会把 GPU 分配算进去，而所有读取 GPU 显存的工具读到的都是一个没有硬隔离边界的数字。遇到此类工具的内存强杀时，应将其视为真实的资源短缺，在开跑前先从第一性原理估算最大内存消费者的开销，并去缩小任务规模，而不是让监控器闭嘴。

## Taught in

Miles 手册在[防止 Ray 强杀章节](../../../manuals/miles-101/sections/2-3-stop-ray-killing-the-job.md)解读了这条强杀消息，在[统一内存章节](../../../manuals/miles-101/sections/8-4-memory-on-unified-memory.md)阐明了共享内存池机制，并在[模型选型章节](../../../manuals/miles-101/sections/2-1-pick-a-model-size.md)给出了容量估算表，而 vLLM 手册也在[DGX Spark 章节](../../../manuals/vllm-101/sections/2-3-size-memory-on-a-dgx-spark.md)展示了面向推理服务的同一套内存规则。
