---
id: small-pool-lru-thrash
title: 小缓存池中的 LRU 颠簸与随后崩溃
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, agentic-ai-engineer]
rounds: [debugging, ml-depth]
tags: [eviction, radix-cache, kv-pool, lru, cuda-graphs, multi-turn]
minutes: 25
lessons: [phases/17-infrastructure-and-production/06-sglang-radixattention]
manuals: [sglang-101#s-eviction-policies-and-hicache, sglang-101#s-operating-sglang, sglang-101#s-mem-fraction-static-and-startup-sizing, sglang-101#s-forwardmode-and-cuda-graphs]
practice: []
cheatsheet: []
related: [scenarios/request-id-at-prompt-start]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-0.6B
  hardware: the shared second L4 of a two-GPU node, with no clock lock
source:
  - manuals/sglang-101/capture/gpu/out-l4/eviction-multiturn.txt
  - manuals/sglang-101/capture/gpu/out-l4/small-pool-crash.txt
  - manuals/sglang-101/sections/3-5-eviction-policies-and-hicache.md
  - manuals/sglang-101/sections/7-1-operating-sglang.md
---

## Situation

一个编程助手为每位用户维护独立会话，并在每一轮对话时重新发送完整历史记录。团队在与其他团队共享的 GPU 上使用 SGLang 部署小模型，为了给邻居留出显存，他们设置了 `--max-total-tokens 8192`。在一轮 8 并发用户、24 个会话、每会话 6 轮对话的压测中，前几轮响应很快；但从第四轮起，首词元耗时飙升至高达 716 ms，指标端点显示缓存命中率一路跌向零。

随后又冒出两类故障。部分运行直接以 `CUDA error: an illegal memory access was encountered` 中断退出；另一些运行则日志突然停滞且无任何报错，GPU 利用率却一直顶在 100%，所有客户端无限挂死。团队怀疑是淘汰策略出了问题，询问是否应该把 `lru` 换成 `lfu`。

## Evidence

- [引擎、模型与多轮对话追踪设置](evidence/trace-and-pool.txt)
- [按池大小与淘汰策略统计的整体及分轮次命中率](evidence/hit-rate-by-turn.txt)
- [第 5 轮和第 6 轮的首词元时间中位数](evidence/ttft-at-late-turns.txt)
- [服务端命令、压测追踪以及各变体下异常中止与挂死的次数统计](evidence/aborts-and-hangs.txt)
- [异常中止、挂死的具体位置以及什么屏蔽了故障](evidence/where-it-stopped.txt)

## Questions

1. 缓存淘汰会移除哪些词元、绝不会移除哪些词元，`lru` 又是如何挑选牺牲品的？
2. 阅读第一行数据的分轮次命中率。用文字描述这条变化曲线的形态，并指出背后的机制。
3. 在同等池大小下，`lfu` 和 `slru` 保住了后期轮次的命中率。这说明工作集有什么特点，还有什么方法能治本？
4. 两类故障都停在调度器的同一处调用上。哪两项改动让故障彻底消失，各自又需要付出什么代价？
5. 为这些方案排定优先级：扩大缓存池、更换淘汰策略、关闭 CUDA 图、开启阻塞式内核启动。哪些直接上线、哪些先测再看、哪些绝不进生产？

## Walkthrough

缓存淘汰只会从基数树的叶子节点移除当前没有任何运行中请求占用的已缓存词元，绝不会移除正在运行请求的 KV 数据。在默认策略下，距离上次访问最久的叶子最先被清理。这条规则隐含着一个假设：下一个到来的请求会和最近刚处理完的请求相似。

第一份证据里的压测追踪打破了这个假设。二十四个会话在 8 并发下轮流推进，而且每推进一轮都重发不断变长的对话历史。第二份证据展示了缓存池在其中的遭遇：在 8,192 词元容量配 `lru` 时，前三轮的命中率依次是 0.11、0.31 和 0.58，随后急转直下为 0.39、0.016 和 0.013。到了第 5 轮，这 24 个不断膨胀的历史工作集已经超出了池子容量。于是每次在某个会话再次轮到之前，`lru` 刚好把它的前缀淘汰掉，导致几乎每一轮后期请求都要重算全量预填充。两次干净运行的整轮平均命中率都只有 0.19。

相同池大小下换成 `lfu`，整体命中率升到 0.375，第 5、6 轮也保住了 0.34 和 0.25；换成 `slru` 则是整体 0.367、后期 0.31 和 0.26。可见频次类策略确实恰恰在“池子放不下反复回访会话”时帮上了忙。不过下面几行给出了真正治本的方案：把池子扩大到 16,384 词元后，`lru` 整体命中率跃升至 0.685，第 6 轮更是高达 0.83；默认大池则是 0.687。在更大池子下，所有测试过的策略都收敛到了 0.69 左右。第三份证据把命中率换算成了时间：第 5、6 轮 TTFT 中位数在两次 `lru` 小池运行里分别是 699 / 449 ms 和 716 / 355 ms，换成 `lfu` 或 `slru` 降到 143 至 214 ms，而扩大缓存池后更是只有 56 至 160 ms。这台卡没有锁频，因此这些数字仅限于同组对照内部比较。

第四份证据统计了故障频次。默认配置同时开启 CUDA 图与重叠调度器时，6 次运行出现了 1 次异常中止、3 次挂死，只有 2 次干净跑完。开启 `CUDA_LAUNCH_BLOCKING=1` 后，3 次运行 3 次全部干净；加上 `--disable-cuda-graph` 后，4 次运行 4 次全部干净；而打开分层缓存时，3 次里依然有 1 次中止。第五份证据揭示，无论是异常中止还是每次挂死，都卡在完全相同的位置：重叠事件循环下等待解码结果拷贝完成的那次同步调用。一旦序列化内核启动或关闭 CUDA 图，故障就不再复现，因此拿不到指向具体内核的堆栈回溯，上游也没有提交对应问题单。

## Resolution

这是两个问题叠在了一起。第一，缓存池小于循环回访会话的工作集规模，导致 `lru` 从第 4 轮开始发生剧烈颠簸；第二，在这种高频淘汰压力下，默认启用 CUDA 图与重叠调度器的执行路径在 6 次运行里有 4 次触发了内存错误或挂死。

首要举措是扩大缓存池。在 16,384 词元容量下，仅靠默认的 `lru` 策略就取得了 0.685 的整体命中率，后期轮次首词元也稳在 56 至 160 ms。如果池大小受 `--max-total-tokens` 限制，就调高它；如果受显存限制，在共享卡上应当调高 `--mem-fraction-static` 或改用 FP8 KV 缓存，而不是急着换淘汰策略。改动后在启动日志里核对 `max_total_num_tokens` 以确认新容量生效，再重测各策略效果，因为在这份压测追踪里，换策略只在池子太小时才体现出差异。

针对崩溃与挂死，在缓存池仍然偏小期间先通过 `--disable-cuda-graph` 规避风险。我们在 L4 上用 8B 模型测过，CUDA 图大约能为每步解码省下 1% 的耗时，上线前请在你的目标模型上实测这一开销。更大的池子虽然消除了颠簸，但我们尚未在大池子下统计过崩溃率，因此不要默认大池子就一定免疫该故障。至于 `CUDA_LAUNCH_BLOCKING=1`，只能留在调试阶段使用。

## Wrong turns

- "直接换成 lfu 策略上线。" 按频次淘汰会把昨天热门的提示词一直留在内存里，让今天的新提示词替它买单。它在这里奏效纯粹是因为池子太小，一旦池子够大，所有策略的表现没有差别。
- "在生产环境配置 CUDA_LAUNCH_BLOCKING=1。" 它在 5 次测试里都把故障掩盖过去了，但它会迫使每个内核启动串行等待前一个完成。这个开关只用于调试，绝不能用来服务线上流量。
- "开启分层缓存来阻止崩溃。" 打开宿主机内存层后，3 次运行里仍有 1 次异常中止。宿主机层只是接住被淘汰出去的前缀，并没有改变触发内存故障的执行路径。
- "调高同时运行请求数上限，不让会话排队。" 同时运行的请求越多，占用的 KV 池份额就越大，反而加剧缓存淘汰，让命中率跌得更惨。

## Generalize

当多轮对话前期命中率正常而后期突然塌陷时，说明工作集已经超出了缓存容量。先做缓存容量规划再去微调淘汰策略，因为策略只能决定在一个装不下全部热数据的池子里牺牲掉哪一部分。而当某个底层崩溃只伴随特定负载形态出现时，每次只切换一个执行路径开关来定位隔离，并永远把会串行化执行的开关留给调试器，而不是留给用户。

## Taught in

SGLang 手册在[淘汰策略与 HiCache 章节](../../../manuals/sglang-101/sections/3-5-eviction-policies-and-hicache.md)实测了该多轮追踪与各策略表现，在[运维章节](../../../manuals/sglang-101/sections/7-1-operating-sglang.md)记录了这次崩溃现象，在[静态内存比例章节](../../../manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md)讲解了池大小核算，在[前向模式与 CUDA 图章节](../../../manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md)权衡了图优化的收益，而[RadixAttention 课程](../../../phases/17-infrastructure-and-production/06-sglang-radixattention/docs/en.md)则构建了淘汰策略所遍历的基数树。
