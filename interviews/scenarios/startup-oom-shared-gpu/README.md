---
id: startup-oom-shared-gpu
title: 共享 GPU 上的启动显存溢出
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, screen]
tags: [oom, startup, gpu-memory-utilization, max-model-len, shared-gpu, kv-pool]
minutes: 15
lessons: []
manuals: [vllm-101#s-fix-out-of-memory-at-startup, vllm-101#s-count-the-memory-before-you-pick-a-gpu, vllm-101#s-check-that-the-server-is-healthy, sglang-101#s-mem-fraction-static-and-startup-sizing]
practice: []
cheatsheet: [serving-engines-compared]
related: [inference-serving/kv-pool-users-fit]
updated: 2026-11-03
system:
  version: vLLM 0.31.0
  model: Qwen/Qwen3-8B
  hardware: the shared second L4 of a two-GPU node, with another team's processes on it
source:
  - manuals/vllm-101/capture/gpu/out-l4/livecheck-2026-10-22.txt
  - manuals/vllm-101/capture/gpu/incidents/l4-gpu1-vllm-maxlen-oom.txt
  - manuals/vllm-101/sections/2-2-fix-out-of-memory-at-startup.md
---

## Situation

一名值班工程师在双 GPU 节点的第二张 L4 上用 vLLM 部署 `Qwen/Qwen3-8B`。另一支团队的 Pod 也运行在这张卡上，占用了部分显存。服务器还没打印出 KV 缓存容量行就停止了，日志末尾抛出一个 `ValueError`，其中提到了 40,960 个词元的上限。

一位以前见过类似报错的同事设置了两个参数：`--gpu-memory-utilization 0.83`，以避开另一支团队占用的显存；以及 `--max-model-len 2928`，对应他们测试想要的 2,928 个词元的缓存池大小。但服务器再次启动失败，报错信息几乎一模一样。工程师现在想把显存占用比例调高到 0.95 再试一次。

## Evidence

- [首次启动：使用默认最大模型长度](evidence/default-length-fails.txt)
- [第二次启动：将最大长度设为目标缓存池大小](evidence/tight-length-fails.txt)
- [同一张共享 GPU 上成功打印出缓存池日志行的一次启动](evidence/a-start-that-works.txt)
- [三种启动失败场景及其对应的调节参数](evidence/three-cases.txt)

## Questions

1. 报错中提到了 40,960 个词元。这个数字来自哪里，为什么单个该长度的请求就能决定服务器能否启动？
2. 第二次尝试把最大长度设为缓存池大小，结果却差了 16 个词元。请解释报错行展示的计算过程。
3. 在共享 GPU 上，显存利用率参数描述的是什么比例，为什么把它调高是错误的第一步？
4. 哪条启动日志能证明修复生效，需要拿它和什么做对比？
5. 按修改优先级依次排列这三个参数，并指出各自的日志特征文本。

## Walkthrough

从末尾开始读第一条报错。vLLM 必须保证至少能服务一个达到模型最大序列长度的请求。对于这个模型，无人指定 `--max-model-len` 时，会从模型配置中读取 40,960 个词元作为默认上限。一个这么长的请求需要 5.62 GiB 的 KV 缓存，而在加载权重并完成启动显存剖析（Profile）之后，这张共享显卡上只剩 1.01 GiB 空闲显存。报错信息甚至直接算出了答案：估算出的最大模型长度为 7,360 个词元。服务器失败并不是因为 GPU 装不下这个模型，而是因为默认最大长度远超实际业务会发送的任何请求。

第二条报错是同一项检查在不同余量下的表现。配置行显示 `max_model_len` 为 2,928，占用比例为 0.83，且块数覆写为 183 个 16 词元块（即 2,928 个词元）。校验会把单个最大长度请求所需显存与剖析后剩余的 KV 缓存显存作比较，而剩余显存只能容纳 2,912 个词元。两侧在日志里都四舍五入打印成了 0.4 GiB，于是检查就差了那么一点点。当剖析后剩下的显存装不下预期池大小时，把最大长度设成等于目标池大小也无济于事。

第三份证据展示了同一张卡上成功启动的样子。一个较小的模型以 0.5 的占用比例启动，加载了 1.12 GiB 权重，并打印出关键的两行：`Available KV cache memory: 9.02 GiB` 和 `GPU KV cache size: 84,480 tokens`，默认长度下的最大并发倍数为 2.06。这两行日志才是启动成功并建立缓存池的凭证。最后一份证据把三种报错映射到三个参数：提示最大序列长度不足的报错指向 `--max-model-len`；提示可用显存低于目标利用率的报错指向 `--gpu-memory-utilization` 或同卡其他进程；显存剖析或图捕获（Graph capture）阶段的 CUDA 显存溢出则指向批大小上限或图捕获尺寸。

## Resolution

本次修复只用了一个直接从报错日志里读出来的启动参数：显式设置 `--max-model-len 2048`，覆盖我们 640 词元的请求，服务器顺利启动。随后我们把它提高到 2,304 个词元，以便容纳带 2,048 词元前缀的测试。在共享 GPU 上，显存比例和最大长度共同起作用，而最大长度应当最先下调，降到业务实际会发送的最长请求即可。

把显存比例提高到 0.95 会犯下双重错误。该比例是单个 vLLM 实例相对于整张 GPU 总显存的配额，而不是启动时剩余空闲显存的比例，因此在共享卡上调高比例会去抢占其他租户已经持有的显存；况且第一次报错是在为毫无必要的长度索要 5.62 GiB 空间。当两个实例必须共享同一张 GPU 且各自需要明确的缓存池时，应改用 `--kv-cache-memory-bytes` 直接按字节限定缓存大小。每次修改后，用 `tee` 保存日志启动服务器，检索 `GPU KV cache size`，并将实际池大小与显存核算页的估算值对比。

## Wrong turns

- "把显存比例一直调高直到能启动。" 该比例指的是整张 GPU 的份额，而不是空闲显存的份额。在共享卡上调高比例会去侵占其他进程持有的显存，导致后续剖析阶段失败，甚至把同卡另一支团队的任务挤崩。
- "这张 GPU 对 8B 模型来说太小了。" 权重已经成功加载了。真正失败的校验是针对单个 40,960 词元请求的，报错自己也说明 7,360 个词元是可以放下的。
- "把最大长度设得和目标池一样大就行。" 第二次启动正是这么做的，结果差了 16 个词元。缓存池按每块 16 个词元计数，长度校验需要留出一点余量。
- "生产环境直接用块数覆写参数来强行分配池大小。" 覆写参数并不会检查显存是否真实存在。它只是一个测试参数，在共享卡上会在第一个真正需要用到那部分显存的请求时崩溃。

## Generalize

启动检查若因上限报错，问的是你的业务流量特征，而不是硬件够不够大。读出报错中的数字，追问是哪个配置放进去了这个数字、真实请求到底需要多大，然后优先调整那个配置。在任何共享机器上，按总显存比例做预算都是替其他租户做了他们没答应过的承诺，因此应优先使用按精确字节数指定的上限。

## Taught in

vLLM 手册在[启动显存溢出排障页](../../../manuals/vllm-101/sections/2-2-fix-out-of-memory-at-startup.md)中把每种启动报错对应到一个参数，在[显存核算页](../../../manuals/vllm-101/sections/2-1-count-the-memory-before-you-pick-a-gpu.md)计算缓存池容量，并在[健康检查页](../../../manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md)解读启动日志行；SGLang 手册也在其[显存静态比例与启动定容页](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md)中展示了相同的启动定容逻辑。
