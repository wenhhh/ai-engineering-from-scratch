---
id: thermal-throttle-voided-ab-test
title: 过热降频导致 A/B 测试失效
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [thermal-throttle, sm-clock, cuda-graphs, benchmark, methodology]
minutes: 20
lessons: [phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [sglang-101#s-forwardmode-and-cuda-graphs, sglang-101#s-sglang-benchmark-serving, vllm-101#s-speed-up-decode-with-eagle3, vllm-101#s-ref-lab-notes]
practice: []
cheatsheet: [inference-load-testing]
related: [scenarios/prefix-cache-inflated-benchmark]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory, in a node whose second L4 ran other tenants
source:
  - manuals/sglang-101/capture/gpu/incidents/l4-thermal-throttle.txt
  - manuals/sglang-101/capture/gpu/out-l4/graphs-sameday-starts.log
  - manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md
  - manuals/vllm-101/sections/4-1-speed-up-decode-with-eagle3.md
---

## Situation

一支团队想知道开启 CUDA 图（CUDA graphs）对 L4 上的 `Qwen/Qwen3-8B` 服务是否有帮助。他们在同一个下午先开启图跑完并发扫描，接着关闭图再跑一遍，每组各跑三个随机种子。两张结果表在几个百分点内吻合，甚至好几个点上关闭图还显得略快一点。于是他们得出结论：CUDA 图在这张卡上毫无作用，并计划在生产环境关闭它以加快启动速度并节省显存。

一位队友提到，整个下午节点风扇都在高速咆哮，而且同节点的另一张 L4 当时正在运行另一支团队的测试 Pod 以及一场 FP8 扫描。

## Evidence

- [团队最初看到的 CUDA 图开关 A/B 对比表](evidence/first-ab-table.txt)
- [扫描期间节点内两张 GPU 的状态](evidence/gpu-state-during-sweep.txt)
- [复测扫描中每次运行的启动温度与前置冷却等待](evidence/cooled-restarts.txt)
- [冷却显卡后同一天内的两套配置对比](evidence/same-day-pair.txt)
- [另一款引擎的推测解码测试中出现的相同失误](evidence/the-other-engine.txt)

## Questions

1. 两组扫描结果在几个百分点内一致。为什么这种吻合不能证明 CUDA 图毫无作用？
2. 阅读 GPU 状态行。哪个降频标志位被置起，显卡运行在什么频率下，这大约占其最高频率的几分之几？
3. 偏低的时钟频率会如何影响启动受限（Launch-bound）步骤与访存受限（Memory-bound）步骤，为什么尤其会掩盖 CUDA 图的效果？
4. 设计一套能在这张卡上保证 A/B 对比可比的测试规程，说明启动条件、重跑规则和需要记录的数据。
5. 按照这套规程实测后，CUDA 图在这张卡上究竟改变了什么，又有哪些结果出乎意料？
6. 同样的失误也出现在另一款引擎的推测解码测试中。那里的时钟差距有多大，团队是如何处理那些运行数据的？

## Walkthrough

先看第一张表。默认配置与关闭 CUDA 图的配置在每个并发度下都只差几个百分点，且不同种子的区间相互重叠。在 1 并发下，两组输出区间分别是每秒 10.0 至 14.9 和 10.2 至 12.3 个词元，对于一个本该稳定的数据点来说波动太大了。这次扫描完全没有采集 GPU 遥测数据，因此表格里没有任何信息能说明显卡当时处于什么状态。

GPU 状态行给出了答案。承担扫描的第一张 GPU 温度高达 87 C，SM 时钟频率只有 360 MHz（最高频率为 2,040），软件过热降频标志位已激活，而显卡报告的利用率却是 100%。第二张 GPU 在 81 C 下运行其他租户的任务，频率仍维持在 2,025 MHz。被测显卡当时只以大约六分之一的频率在跑，而这与服务器启动参数毫无关系。

CUDA 图消除的是单次解码步骤中的内核启动（Launch）耗时。在这张卡和这个模型上，这笔开销在 60 到 70 ms 的单步耗时里只占大约半毫秒；而被过热降频拖慢的 GPU 每一步都很慢，这点节省直接淹没在噪声里。与此同时，降频幅度还会随温度和邻卡负载不断波动，前后紧接着跑的两轮扫描根本不在同一速度下运行。在一张时钟漂移的卡上得到的"几个百分点内吻合"完全不能作为证据。团队剔除了那组数字。

第三份证据展示了修复后的测试方法。复测扫描中的每一次运行都必须在 72 C 或更低温度下启动，测试套件在每次启动前都会等待降温到位，等待时间从 116 到 287 s 不等。任何中位 SM 时钟低于 1,000 MHz 的运行都会作废并重跑，最多重跑三次。两套服务端在同一天内先后运行，共用相同的 24,094 词元缓存池，采样器每秒记录一次时钟频率和温度。

同日对比组给出了真实结果。在 16 并发以内，CUDA 图每步省下 0.5 到 0.7 ms，大约 1%（1 并发下为 60.15 ms 对比 60.64 ms）。从 2 并发往上，总吞吐差距都在 1.2% 以内。在 16 和 32 并发下，关闭 CUDA 图的服务反而拥有更低的 P99 ITL（73 对 80 ms，以及 87 对 103 ms），且不同种子区间互不重叠；手册如实报告了这一差距，但尚未明确其机理。到了 64 并发，批大小超过 48 后两套服务都回退到即时执行（Eager），因此这一行其实根本没有测到 CUDA 图。

最后一份证据来自另一款引擎。它最初的推测解码测试没有锁频。在 1 并发下，关闭推测解码的运行频率掉到 210 MHz，而开启推测解码的运行却在约 1,400 MHz。如此巨大的频率差足以掩盖任何特性的真实效果，因此团队剔除了那批数据，将频率锁定在 900 MHz 后重新对比。

## Resolution

第一轮 A/B 测试无效。显卡当时因过热降频只跑在 360 MHz，期间没有记录时钟，两轮扫描也不在同一频率下进行。从那两张表里得出的任何关于 CUDA 图的结论，本质上都是在测散热。

按新规程复测后，团队保留了 CUDA 图的开启状态。它在这类稠密模型上每步解码能省下约 1%，吞吐保持在 1.2% 以内；至于 16 和 32 并发下关闭图时尾延迟略低的未解现象，应当成为在自家模型上实测尾延迟的理由，而不是为了省显存就关掉 CUDA 图的理由，更合理的是根据业务流量调整图捕获规模。真正的修复在于测试方法：每次基准测试期间每秒记录 `clocks.sm` 和温度，每次运行都在显卡能够稳住的起始温度下开始，重跑所有中位频率低于下限的运行，且只在相近时钟频率下对比两组结果。vLLM 手册的实验记录出于同样原因区分了四个 L4 测试时段，并且只在同一时段内横向比较数字。

## Wrong turns

- "两套配置都在同一张发烫的卡上跑，热量影响相互抵消。" 降频幅度会随着温度和邻卡负载动态变化。相隔一小时跑的两组测试时钟并不一致，况且在六分之一频率下运行本身就会吞没半毫秒级的优化效果。
- "把时钟锁在最高频率，问题就消失了。" 锁频只是设定上限，高温下的 GPU 依然会向下掉频。我们锁在显卡稳得住的 900 MHz，仍然要剔除掉频到该值以下的运行。
- "把两套配置的运行顺序反过来再跑一次。" 第二轮依然会继承第一轮留下来的余热。应当交替运行配置，每次运行前都冷却到相同温度，并全程记录时钟频率。
- "每轮之间固定等一分钟。" 复测扫描实际需要等待 116 到 287 s 才能在启动前降到 72 C。应当按温度条件等待，而不是按固定时间等待。

## Generalize

硬件上的每一次 A/B 测试都必须控制硬件状态变量。随温度或邻卡负载变化的时钟频率是一个隐藏变量，它会按比例放大或缩小所有耗时指标，从而吞掉细微的真实改进，或凭空制造出巨大的虚假差异。每次测量都必须记录时钟频率、固定起始条件，并把不同时钟下测得的两组数据视为来自两台不同机器的结果。

## Taught in

SGLang 手册在 [CUDA 图章节](../../../manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md)记录了首轮扫描与复测对比，并在[基准测试章节](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md)定下了时钟规程；vLLM 手册则在 [EAGLE3 章节](../../../manuals/vllm-101/sections/4-1-speed-up-decode-with-eagle3.md)讲述了推测解码中的同类失误，并在[实验记录](../../../manuals/vllm-101/sections/r-7-lab-notes.md)标明了各个测试时段；[LLM API 负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md)则覆盖了客户端视角看不到的系统层面约束。
