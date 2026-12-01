---
id: auto-fraction-oom-at-concurrency-32
title: 内存池仅占 5% 却依然进程崩溃
card: scenarios
kind: incident
level: 1
roles: [applied-ai-engineer, inference-engineer, ai-developer-relations-engineer]
rounds: [screen, debugging]
tags: [mem-fraction-static, oom, kv-pool, unified-memory, mlx, startup]
minutes: 15
lessons: []
manuals: [sglang-101#s-mem-fraction-static-and-startup-sizing]
practice: []
cheatsheet: []
related: [scenarios/startup-oom-shared-gpu]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 with the MLX backend
  model: mlx-community/Qwen3-0.6B-4bit
  hardware: a laptop with unified memory, shared with the other programs of a desktop session
source:
  - manuals/sglang-101/capture/out/oom-exploratory.log
  - manuals/sglang-101/capture/out/server-default.log
  - manuals/sglang-101/capture/out/bench-random-c32.txt
  - manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md
---

## Situation

一位开发者布道师正在笔记本电脑上准备一场动手实验演示。服务采用 MLX 后端运行一个小型量化模型，启动时仅传入了模型路径，没有设置任何内存参数。单个请求运行正常，几个人同时访问也能顺利响应。为了展示笔记本的性能，布道师运行压测客户端，将并发请求数拉到 32。

整个服务进程随即崩溃。日志末尾显示 Metal 报错 `Insufficient Memory`，整个进程树随之退出。崩溃前几条解码日志显示当时有 32 个正在运行的请求，词元使用率为 0.05。布道师据此认为这台笔记本无法服务 32 个并发用户，打算把演示限制在四并发。

## Evidence

- [第一次启动时的内存池日志行](evidence/run-1-startup.txt)
- [几分钟后第二次启动时的内存池日志行](evidence/run-2-startup.txt)
- [32 并发下的基准测试与崩溃现场](evidence/the-crash.txt)
- [两次启动为何划分出不同大小的内存池](evidence/why-the-two-starts-differ.txt)
- [手册如何解读这次崩溃](evidence/how-to-read-the-crash.txt)
- [显式传入比例参数时套件服务的启动内存池行](evidence/the-kit-start.txt)
- [对套件服务运行同一基准测试的结果](evidence/the-benchmark-that-finished.txt)

## Questions

1. 崩溃时内存池几乎还是空的。既然不在内存池里，显存究竟消耗在了哪里？
2. 同一条命令两次启动给出了两个不同的内存池大小。两次启动之间到底发生了什么变化？
3. 是哪条规则算出了这个分配比例，这条规则对运行机器做出了什么假设？
4. 哪个启动参数能修复这个问题，采集套件使用了什么数值，调整后的内存池变成了什么样？
5. 什么证据能真正证明修复有效：一条启动日志行，还是基准测试结果？

## Walkthrough

1. **解读报错前的解码日志。** 32 个请求共占用了 16,095 个词元，仅占 312,581 个词元总内存池的百分之 5。内存池预先保留了 33 GB，但实际只使用了不到 2 GB。紧接着到来的下一个预填充阶段需要在内存池之外申请激活值内存，而操作系统此时已经没有多余内存可分。一个命令缓冲区分配失败拖垮了调度器，父进程收到 SIGQUIT 信号并终止了整棵进程树。服务并不是用光了 KV 缓存，而是用光了缓存池之外的一切内存。
2. **对比两次启动日志行。** 第一次启动观测到 27.81 GB 可用系统内存，于是给内存池分配了 24.25 GB 预算，对应 227,022 个词元。几分钟后第二次启动观测到 38.29 GB 可用内存，便分配了 33.39 GB，对应 312,581 个词元。SGLang 本身没有任何变化，只是笔记本上其他程序在第二次启动时占用更少内存，可用内存快照变大，内存池也就跟着膨胀。
3. **理解自动比例规则。** 两次预算都占当时可用内存的百分之 87.2，因为自动比例解析为了 0.872。在该后端上，这条规则会取两个值中较小的那个：一个是 Metal 工作集的比例，另一个是当前系统可用内存的比例，而会随时间波动的正是后者这一快照。该规则隐含假设整台机器在服务生命周期内都归 SGLang 独占。一台同时开着浏览器和编辑器的笔记本显然不符合这一假设。
4. **查看采集套件启动中的修复方案。** 采集套件显式传入了 `--mem-fraction-static 0.4`。它的启动日志显示可用内存快照为 48.49 GB，预算为 19.39 GB（恰好是快照的 0.4 倍），对应 181,574 个词元的内存池。这个容量仍然远高于 32 个 640 词元请求的需求，因此在当前负载下缩小内存池没有任何代价。
5. **用相同负载验证修复。** 面对按套件参数启动的服务，32 并发基准测试在 64.83 秒内跑完了全部 128 个请求。启动日志只证明了切分比例生效，而基准测试结果才证明服务扛住了此前导致崩溃的真实负载。

## Resolution

问题从来不是笔记本硬件性能不够。自动比例占用了当时可用内存的百分之 87 来建立一个该负载只用到百分之 5 的内存池，导致下一轮预填充的激活值无内存可用。配置 `--mem-fraction-static 0.4` 后，内存池缩小为 181,574 个词元，同一套基准测试在 32 并发下顺利完成了全部 128 个请求。

现在演示服务启动时都会显式指定该比例，且布道师在每次调整参数后都会核对两行日志：内存池日志行中的 `kv_budget` 以及设置日志行中的 `max_total_num_tokens`。在该后端上，缓存内存监控指标会显示为 0.0，因为 MLX 内存池是在该指标统计范围之外分配的，所以应当以启动日志里的内存池行作为可信数值。

## Wrong turns

- "这台笔记本无法服务 32 个并发用户。" 内存池共有 312,581 个词元，而 32 个请求只用了百分之 5。真正耗尽的是内存池之外的空间，因为自动比例给激活值留下的余量太少。
- "调高内存比例，把内存池配得更大。" 恰恰是过大的内存池导致了事故，它抢走了百分之 87 的可用内存并饿死了激活值。正确的方向是调低该比例。
- "重启一次服务，第二次启动时可用内存更多。" 可用内存快照会随机器上其他程序动态波动，下一次启动完全可能分到更少余量。必须显式设定比例，使内存池大小不再受制于瞬时快照。
- "把比例设为 0.95 以求稳妥。" 0.95 的比例只为激活值留下百分之 5 的空间，手册中提到的 issue #39675 正是这样在首次预填充时直接崩溃的。

## Generalize

当内存池几乎为空而进程却因内存不足死亡时，说明内存被消耗在内存池统计之外的地方。在运行有其他程序的机器上，依据瞬时可用内存快照计算分配比例，相当于押注同机其他进程在服务整个生命周期内的行为保持不变。请亲自设定静态比例，核对反映分配结果的两行启动日志，并用当初压垮服务的真实负载去验证修复，而不是仅仅用一次成功启动来充当证明。

## Taught in

SGLang 101 的内存章节在[我们记录的崩溃事件](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md#the-crash-we-recorded)与[我们的立场：在任何共享机器上自行设定比例](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md#our-position-set-the-fraction-yourself-on-any-shared-machine)记录了这次崩溃与修复方案。
