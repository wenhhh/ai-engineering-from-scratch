---
id: fraction-too-low-six-times-slower
title: 引擎显存比例设为 0.02 导致采样慢六倍
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [rl, kv-pool, mem-fraction-static, rollout-time, miles]
minutes: 20
lessons: []
manuals: [miles-101#s-troubleshoot-by-symptom, miles-101#s-stop-ray-killing-the-job, miles-101#s-read-your-first-ten-steps, miles-101#s-ref-lab-notes, sglang-101#s-mem-fraction-static-and-startup-sizing]
practice: []
cheatsheet: []
related: [scenarios/ray-oom-unified-memory]
updated: 2026-11-03
system:
  version: Miles main 08752a12 with its own SGLang 0.5.22 build
  model: Qwen/Qwen3-0.6B
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/miles-101/capture/gpu/out-gb10/frac-low-kv.txt
  - manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md
  - manuals/miles-101/sections/2-3-stop-ray-killing-the-job.md
  - manuals/miles-101/sections/r-3-lab-notes.md
  - manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md
---

## Situation

某团队在单台 GB10 上使用 GRPO 进行训练。前一周，一个更大的模型曾因内存被杀而中断，团队由此对节点总内存心怀忌惮。于是有人在接下来的运行中把引擎显存比例 `--sglang-mem-fraction-static` 设成了 0.02，想为训练器尽可能多留出空间。而启动器的默认值是 0.4。

次日清晨，一次单步验证运行已经完成，奖励（reward）也在常见范围内。但这一步花费的时间比前一天长得多。没人看到任何报错。一位工程师怪罪过热降频保护，另一位怪罪磁盘变慢，第三位则猜测引擎一定回退到了慢速内核。你拿到了这次验证运行的日志、同项验证在 0.25 下的日志，以及在 0.4 下的正常运行日志。

## Evidence

- [三次运行的缓冲池大小、采样耗时与奖励](evidence/three-runs.txt)
- [慢速运行启动时的 KV 缓存日志行](evidence/engine-pool-line.txt)
- [几次运行之间唯一不同的标志](evidence/what-each-run-set.txt)
- [手册中的默认运行配置](evidence/default-run-settings.txt)
- [引擎如何将该比例转化为缓冲池](evidence/how-the-split-works.txt)
- [针对引擎显存比例的故障排查条目](evidence/manual-entry.txt)

## Questions

1. 三次采样（rollout）耗时、三个缓冲池大小。哪项数字随耗时同步变化，哪项没有？
2. 慢速运行的奖励是正常的。为什么这并不能证明本次运行没有问题？
3. KV 缓存行在第一步开始之前就已打印。其中哪项信息能让你提前看出这一步会很慢，此时 GPU 有多慢？
4. 计算单步必须生成的序列总数以及最长回答长度。这么大的缓冲池一次能容纳多少？
5. 应当朝哪个方向调整该比例、每次尝试调整多少，以及每次调整后需要查看什么指标？
6. 引擎既没有内存溢出也没有崩溃。为什么这个标志偏低时的故障比偏高时更难察觉？

## Walkthrough

1. **将三次运行排成一列对照。** 查看每行的 `perf/rollout_time`。低比例那次运行完成一次采样耗时 386 s。0.25 的运行耗时 61 s，而 0.4 的正常运行也大约在一分钟左右。三次奖励分别为 0.61328125、0.66015625 和 0.625。奖励并未跟随配置变化，但耗时却变化了大约六倍。
2. **查看同一批日志行中的缓冲池大小。** 慢速运行的 `max_total_num_tokens=3082`。另外两次分别为 211,813 和 347,841。缓冲池代表引擎一次能在其 KV 缓存中容纳的词元数量。采样耗时随缓冲池大小同步变化，而这三行日志之间没有任何其他条件不同。
3. **查看最先出现的引擎日志行。** 启动时慢速引擎打印出 `KV Cache is allocated`，仅有 3082 个词元，K 和 V 的大小各为 0.16 GB。这行日志出现在任何训练步运行之前。熟悉该机器正常数值的读者在这里就能立刻看出问题，比慢速第一步结束提前好几分钟。
4. **统计单步的工作量。** 手册默认值是每步 32 条提示词、每条提示词生成 8 个回答，回答长度上限为 1,024 个词元。单步总共要生成 256 个回答。3082 个词元的缓冲池一次最多只能同时容纳三个达到长度上限的回答，算上提示词后能容纳的更少。引擎被迫把这一步拆成一长串极小的批次顺序执行。没有任何部件损坏，GPU 大部分时间都在空等缓冲池腾出空间。
5. **追踪该标志如何变成缓冲池。** 这个比例指定的是模型权重与 KV 缓冲池两者合计占用的显存。权重加载完毕后，引擎再次测量剩余可用显存，并把该比例中剩下的部分全部分给缓冲池。当总比例只有 0.02 时，哪怕是一个小模型，其权重也会吃掉这一份额中的绝大部分，留给缓冲池的只剩一点残余。
6. **查阅手册中的排查条目。** 故障排查页面列出了该标志的两种失效方向。比例过高会不给激活值和 CUDA 图留空间，导致 CUDA 报错内存不足；比例过低却未必会中止引擎，因此排查方法就是读取 KV 缓存行中的 `#tokens`。针对偏低情况的修复方式是每次以 0.05 或 0.1 的幅度调高该比例。

## Resolution

0.02 的引擎比例只留下了一个 3082 词元的缓冲池，使得单步采样耗时达到 386 s，相比之下 0.25 时为 61 s，默认 0.4 时也约一分钟。奖励之所以仍在正常区间，是因为生成的回答完成了完全相同的工作量，只是拆成了更多轮次执行。修复方案是将该比例调回 0.4，或在训练器需要更多空间时设为 0.25，但绝不能低于缓冲池无法容纳完整一步的临界点。

用于验证的测量指标是启动时与第一步结束后的一对数字：KV 缓存行中的 `#tokens` 以及 `perf/rollout_time`。在 0.25 下缓冲池容纳 211,813 个词元，采样耗时 61 s。每次修改该标志时都记录下这两个数字，并以每次 0.05 或 0.1 的步长调整比例。至于前一周的内存被杀事件，那是训练器的问题，调低引擎比例并不能防止它发生，正如 Ray 相关事故所证明的那样。

## Wrong turns

- "奖励正常，说明这次运行没问题。" 奖励衡量的是模型学到了什么，而不是这一步花了多少代价。采样时间变成六倍，意味着同样的训练会消耗六倍的 GPU 机时。
- "过热降频保护暂停了运行。" 暂停确实会拉长单步的挂钟时间，但 3082 词元的缓冲池日志行本身无需任何暂停就能解释全部耗时，且同一天 0.25 的运行只用了 61 s。
- "调高并发运行请求数的上限。" 引擎只在缓冲池有空间容纳请求的词元时才准入请求。面对 3082 个词元，限制批大小的不是请求数上限，而是缓冲池。
- "把比例再调低一些，训练器才是最重要的。" 前一周的训练器被杀在 0.4 时发生过，在 0.2 时同样发生过，说明问题根源并不在于这个比例。低于 0.25 后训练器几乎拿不到多少额外空间，采样效率却会暴跌。

## Generalize

一项参数配置可能在两个方向上同时出错，而两种失效的表现截然不同。给某个组件分配过多内存会引发崩溃，所有人都能一眼看到；分配过少却只会让它默默变慢，直到账单寄来才会引起注意。务必记住每个组件在启动时打印的容量行正常值，在第一步开始前就读取它；调整资源份额时小步移动，并将容量大小与耗时一并记录。

## Taught in

Miles 手册在[症状对照表](../../../manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md)中指出了引擎份额出错的两种方向，在[Ray 页面](../../../manuals/miles-101/sections/2-3-stop-ray-killing-the-job.md)中说明了更小的份额并没有保住训练器，在[实验记录](../../../manuals/miles-101/sections/r-3-lab-notes.md)中给出了默认运行配置，而 SGLang 手册则在[显存配置页面](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md)中解释了比例如何转化为缓冲池。
