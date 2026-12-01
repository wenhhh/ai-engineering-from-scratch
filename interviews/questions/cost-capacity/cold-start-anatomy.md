---
id: cold-start-anatomy
title: 拆解一次八分钟冷启动的各个阶段
card: cost-capacity
kind: estimate
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [system-design, ml-depth]
tags: [cold-start, weight-loading, compile-cache, startup-probe]
minutes: 12
lessons: [phases/17-infrastructure-and-production/10-cold-start-mitigation]
manuals: [vllm-101#s-size-memory-on-a-dgx-spark, vllm-101#s-keep-cuda-graphs-and-compile-on, vllm-101#s-run-vllm-in-production, sglang-101#s-operating-sglang]
practice: []
cheatsheet: [serving-engines-compared, gpu-kubernetes]
related: [cost-capacity/warm-pool-or-cold-start, cost-capacity/autoscale-on-the-right-signal]
updated: 2026-11-03
---

一个在统一内存机器上服务 MoE 模型的 Pod 从启动到就绪花了大约八分钟。请将这段时间拆解为各个阶段，说明重启能够跳过哪些阶段，并估算同一台机器上热重启的耗时表现。

## Short answer

绝大多数时间都耗在了权重加载上。手册日志显示，这台机器把 57 GiB 的权重从文件映射页逐个张量拷贝进内存就花了约 330 秒。引擎初始化耗时 127.54 秒，其中包含了 39 秒和 38 秒的两次 CUDA 图捕获以及 18.67 秒的编译时间。重启只能复用编译缓存，其他步骤都要重来，因此在同一台机器上热重启只比冷启动快一点点，除非把权重提前暂存在主机内存里，或者使用进程快照，一项现场报告正是藉此把 695 秒的冷启动缩短到了 9.6 秒。

## Full answer

### 启动日志中的各阶段拆解

| 阶段 | 实测耗时 | 日志位置 |
|---|---|---|
| 权重加载 | 56.93 GiB，约 330 秒 | 模型加载日志行 |
| 引擎初始化、性能剖析、键值缓存、预热及两次图捕获 | 127.54 秒，其中编译占 18.67 秒 | 引擎初始化日志行 |
| 第一次图捕获（包含在引擎初始化内） | 39 秒，1.17 GiB | 第一次图捕获日志行 |
| 第二次图捕获（包含在引擎初始化内） | 38 秒，0.31 GiB | 第二次图捕获日志行 |

两次图捕获都在初始化日志输出前完成，因此它们已经包含在 127.54 秒之内，不要重复相加。

服务器在读取启动参数约八分钟后报告就绪，其中仅权重加载就占了超过三分之二。

### 为什么这台机器加载如此之慢

每个张量都要从内存映射的权重文件拷贝进 GPU 分配区。在该平台上，一个公开问题单实测从文件视图拷贝每个张量大约需要 1.7 ms，而从主机内存拷贝则只需约 0.2 ms。手册固定追踪的版本通过按专家名称建立索引查找省下了约 25 秒，但逐张量拷贝本身的开销依然存在。手册给出的建议是：把权重放在本地 NVMe 上而非网络挂载盘，并且尽量只启动一次服务器后长期保持运行。

### 重启能跳过什么

编译缓存保存在引擎的缓存目录中。只要把它挂载在持久卷上，后续启动就能直接读取，从而大幅压缩编译耗时。SGLang 出于同样原因将所有核函数缓存集中指向同一个目录，手册也将其挂载在生命周期独立于 Pod 的存储卷上。但图捕获和权重加载每次启动都会重跑。因此，同一台机器上热重启的诚实估算就是冷启动减去编译时间，依然需要好几分钟。

### 如何压到一分钟以内

冷启动课程把每个阶段映射到对应优化层：预置镜像省去镜像拉取，模型流式加载可将权重加载大致减半，而 GPU 内存快照恢复已加载状态的速度比重新加载快约十倍。SGLang 手册引用了一则八卡设备上不同引擎的同类现场报告：冷启动 695 秒，其中权重加载占 531 秒；保留核函数缓存后降至 88 秒；配合进程检查点与主机内存暂存权重后降至 9.6 秒。想要降到一分钟以内，靠的不是更快的磁盘，而是快照或权重内存暂存。

### 这个数字决定了什么配置

vLLM 手册中的 Kubernetes 示例为启动探针配置了 10 秒间隔、总计 15 分钟的窗口，并明确要求根据自己实测的冷启动时间设定窗口。自动扩缩容器同样需要至少同样长的稳定窗口，而交互式路径则必须保有预热副本，因为在八分钟窗口内任何临时扩容都来不及救场。

## Follow-ups

- **Level 3:** 这台机器上哪个阶段耗时最多，为什么？ Expected: 权重加载，耗时约 330 秒，因为每个张量都要从文件映射页拷贝，这在该平台上非常慢。
- **Level 3:** 持久化编译缓存能在重启时省下多少时间？ Expected: 省下引擎初始化中的编译部分，在这个例子里是 18.67 秒。权重加载和图捕获依然无法跳过。
- **Level 4:** 怎样才能把重启时间压到一分钟以内？ Expected: 使用进程检查点或 GPU 内存快照，并把权重暂存在主机内存中，现场报告通过这种方式将其降到了 9.6 秒。单靠更快的磁盘做不到这一点。
- **Level 4:** 八分钟启动对探针和自动扩缩容器意味着什么？ Expected: 启动探针窗口必须长于八分钟，扩缩容稳定窗口至少同样长，并且交互式路径必须保留预热副本。

## Wrong answers

- "编译最慢，干脆开启 eager 模式跳过它。" 在八分钟启动里编译只占 18.67 秒，而 eager 模式会让之后的每一次请求解码都变慢。
- "换块更快的 GPU 就能加载得更快。" 加载受限于从文件视图拷贝的路径，而不是 GPU 算力本身。
- "为了应用配置变更可以经常重启。" 每次重启都要重新付出完整的加载代价。手册建议服务器启动一次后持续运行。

## Taught in

本问题综合了[《vLLM 101》的统一内存章节](../../../manuals/vllm-101/sections/2-3-size-memory-on-a-dgx-spark.md)（慢速权重加载）、[编译与图捕获章节](../../../manuals/vllm-101/sections/4-3-keep-cuda-graphs-and-compile-on.md)（捕获与编译耗时）、[生产运行章节](../../../manuals/vllm-101/sections/7-2-run-vllm-in-production.md)（保留编译缓存）、[《SGLang 101》的运维章节](../../../manuals/sglang-101/sections/7-1-operating-sglang.md)（热启动与检查点启动数据）以及[冷启动缓解课程](../../../phases/17-infrastructure-and-production/10-cold-start-mitigation/)（各阶段对应缓解层）。
