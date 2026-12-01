---
id: chunked-prefill-8192-graph-oom
title: 增大预填充块大小后服务无法启动
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [chunked-prefill, cuda-graphs, startup, oom, kv-pool]
minutes: 20
lessons: []
manuals: [sglang-101#s-the-scheduler-loop-and-schedule-policy, sglang-101#s-forwardmode-and-cuda-graphs, sglang-101#s-mem-fraction-static-and-startup-sizing]
practice: []
cheatsheet: []
related: [scenarios/startup-oom-shared-gpu]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4, the first GPU of a two-GPU node
source:
  - manuals/sglang-101/capture/gpu/incidents/l4-chunk-8192-prefill-graph-oom.txt
  - manuals/sglang-101/capture/gpu/out-l4/server-default.log
  - manuals/sglang-101/sections/2-2-the-scheduler-loop-and-schedule-policy.md
  - manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md
  - manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md
---

## Situation

一位工程师希望让运行 `Qwen/Qwen3-8B` 的 L4 服务在处理长提示词时更快吐出第一个词元。思路很简单：把预填充块（prefill chunk）放大一倍，长提示词所需的调度轮次就能减半。于是他们在启动服务时加上 `--chunked-prefill-size 8192`，其余参数全部保持默认值。

然而服务始终未能就绪。日志以 PyTorch 抛出的 `RuntimeError` 结尾，提示 `INTERNAL ASSERT FAILED` 并请用户向 PyTorch 提交错误报告。工程师向 PyTorch 项目提了缺陷工单，并提议为整个集群锁定旧版本 PyTorch。同一台机器、同一张卡上的服务在不加该块大小参数时，此前顺利跑完了所有基准测试。

## Evidence

- [引擎、模型、显卡与唯一改动的那一项参数](evidence/the-settings.txt)
- [启动失败时的最后六行日志](evidence/the-failed-start.txt)
- [使用默认块大小的同一服务对照组](evidence/the-control.txt)
- [同卡默认启动的内存池、剩余显存与预填充图捕获](evidence/default-start-pool-and-capture.txt)
- [默认启动的设置日志行](evidence/default-start-settings-line.txt)
- [按显存大小划分的默认块大小与最大解码批大小](evidence/default-chunk-by-gpu-memory.txt)
- [手册对这次启动失败的解读](evidence/the-manual-reading.txt)

## Questions

1. 最后一行日志提示向 PyTorch 报告错误。究竟哪一行才是真正的错误根因，在这份日志里如何区分原因与后果？
2. 失败启动与参数扫描对照中的内存池大小相同。缺少的显存究竟去了哪里？
3. 内存池分配之后还有哪个启动步骤需要占用池外显存？块大小如何改变该步骤的显存需求？
4. 同卡上的默认启动也捕获了同一步骤。它捕获的第一个形状占用了多少显存，开始捕获时又还剩多少可用显存？
5. 如果团队仍坚持在这张卡上使用 8192 的块大小，应当调整哪个参数来腾出空间，又绝对不应动哪个参数？

## Walkthrough

1. **从断言向上回溯并在第一处报错处停下。** 在 PyTorch 断言上方两行可以看到 `torch.AcceleratorError: CUDA error: out of memory`。至于那条断言 `markCaptureEnd called with no captures in progress`，则是 CUDA 图捕获被显存不足强行打断后分配器报出的状态错误；随后调度器收到了子进程发来的 SIGQUIT。手册给出的读法一致：真正的根因是显存不足那一行，断言只是连带后果。
2. **核对内存池占用的空间。** 失败的启动分配了一个可容纳 24,094 个词元的内存池，K 和 V 各占 1.65 GB，与同卡参数扫描中的服务完全一致。分配完内存池后，显存还剩 2.90 GB。这说明内存池并没有随块大小扩大，真正耗尽的是内存池之外的显存。
3. **定位失败的具体步骤。** 日志行 `Capturing prefill shape (num_tokens=8192 avail_mem=2.33 GB)` 点出了原因。自 CUDA 构建引入可分段预填充图以来，启动阶段会为直到块大小上限为止的每个形状捕获预填充 CUDA 图，而最大形状就是块大小本身。捕获 8192 个词元的图需要容纳 8192 词元预填充的激活值，这超出了当时仅剩的 2.33 GB 显存。
4. **对比一次成功的启动。** 同一张卡上的默认启动记录了相同流程在更小形状下的表现。那天内存池容纳 22,939 个词元，建池后剩 2.86 GB，第一个捕获的形状是 `num_tokens=4096`，当时可用显存 2.28 GB。该次捕获耗时 48.33 s 完成，用掉 0.83 GB，捕获后仍剩 1.45 GB。捕获词元数翻倍后，所需显存超出了全部剩余空间。
5. **追溯默认值的依据。** CUDA 图章节的对照表规定，20 至 35 GB 显存的显卡默认块大小为 4096，60 GB 及以上才使用 8192。默认值正是根据该卡上图捕获可预期的剩余显存来定容的。调度器章节在 GB10 上实测过修改块大小的影响：在每秒 1 个和 2 个请求下没有带来收益，而在每秒 0.5 个请求下缩小块大小反而导致性能下降。在 L4 上更大的块甚至没能启动，因此不存在任何收益实测数据。

## Resolution

关闭 PyTorch 缺陷工单。那条断言只是图捕获被显存不足打断后的次生症状，真正的原因是在建池后仅剩 2.33 GB 显存的显卡上尝试捕获 8192 词元的预填充图。团队保持默认块大小 4096，该卡上的服务随即正常启动并跑完了全部运行，这正是事故记录中列出的对照基准。

如果团队仍然希望在这张卡上使用更大的块，应当为图捕获腾出空间，而不是禁用图。将 `--mem-fraction-static` 下调一档，让内存池收缩并使捕获前剩余可用显存高于 2.33 GB，再读取 `Capture target prefill CUDA graph end` 日志行确认实际捕获消耗。CUDA 图章节给出了正确顺序：通过减小图批大小或降低静态比例来解决捕获显存不足，并保持 CUDA 图开启。随后还应在团队真实的提示词长度分布下分别实测两种块大小的首字延迟后再上线，因为手册在两种设置都能运行的机器上并未测出修改块大小带来的加速收益。

## Wrong turns

- "锁定旧版 PyTorch，断言里明确写了去提缺陷报告。" 断言只是图捕获被打断后的症状。其上方两行的显存不足才是真正原因，回退 PyTorch 版本并不会凭空多出可用显存。
- "调高内存比例，好让图捕获拿到更多显存。" 该比例决定了权重和内存池占用的份额。调高它会进一步挤压留给图捕获的剩余显存，正确做法是调低它。
- "关闭 CUDA 图来保留大块大小。" 禁用解码图后，服务对每个用户的每一个输出词元都得重新支付内核启动开销。应当修好捕获显存而不是关掉图。
- "更大的预填充块一定能加快预填充，因此值得花显存。" 手册在 GB10 上实测显示，在每秒 1 和 2 个请求下三种块大小设置的性能差异都在随机种子波动范围内。付出显存代价前必须先实测。

## Generalize

当启动日志以某个底层库的内部断言收尾时，请向上回溯查找第一条报错，因为底层库往往只是第二个受害者。接着追问故障落在哪个阶段，以及该阶段的显存取决于什么配置。改变张量形状的参数（例如块大小或图批大小）会直接改变对应形状图捕获的显存需求，而由静态比例定好容量的内存池并不会主动退让空间。在小显存显卡上，默认块大小首先是内存预算决策，而不是速度决策。

## Taught in

SGLang 101 的调度器章节在[分块预填充部分](../../../manuals/sglang-101/sections/2-2-the-scheduler-loop-and-schedule-policy.md)记录了这次启动失败，图捕获章节给出了[按 GPU 显存划分的默认块大小与捕获显存规则](../../../manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md#what-sglang-captures-and-when-it-gives-up)，而内存章节则解释了[静态比例如何在内存池与其余开销之间划分显存](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md#how-sglang-decides-the-split)。
