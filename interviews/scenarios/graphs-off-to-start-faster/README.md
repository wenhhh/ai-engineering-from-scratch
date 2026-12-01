---
id: graphs-off-to-start-faster
title: 为加快启动而关闭 CUDA 图
card: scenarios
kind: incident
level: 2
roles: [inference-engineer]
rounds: [debugging, ml-breadth, design-review]
tags: [cuda-graphs, cold-start, startup, decode, tpot, autoscaling]
minutes: 20
lessons: []
manuals: [sglang-101#s-forwardmode-and-cuda-graphs, sglang-101#s-operating-sglang]
practice: []
cheatsheet: [sglang-serving]
related: [scenarios/cold-start-on-gb10, scenarios/thermal-throttle-voided-ab-test]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-30B-A3B-Instruct-2507
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/sglang-101/capture/gpu/out-gb10/server-no-cuda-graph.command.txt
  - manuals/sglang-101/capture/gpu/out-gb10/server-default.command.txt
  - manuals/sglang-101/capture/gpu/out-gb10/server-default.log
  - manuals/sglang-101/capture/gpu/out-gb10/server-no-cuda-graph.log
  - manuals/sglang-101/capture/gpu/out-gb10/bench-random-c1.txt
  - manuals/sglang-101/capture/gpu/out-gb10/no-cuda-graph-bench-random-c1.txt
  - manuals/sglang-101/capture/gpu/out-gb10/bench-random-c8.txt
  - manuals/sglang-101/capture/gpu/out-gb10/no-cuda-graph-bench-random-c8.txt
  - manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md
  - manuals/sglang-101/sections/7-1-operating-sglang.md
---

## Situation

某团队在自动扩缩容组背后的 GB10 节点上运行 `Qwen/Qwen3-30B-A3B-Instruct-2507`。新 Pod 需要超过六分钟才能就绪，导致每次流量爬坡时自动扩缩容都会拉起过多额外 Pod，账单随之上涨。一名工程师阅读启动日志后发现它捕获了两次 CUDA 图（CUDA graphs），于是提议禁用两个阶段的图后端：「图捕获纯属启动开销，光是预填充（prefill）图捕获就占了半分钟」。一名审阅者拦截了这项改动：「图才是解码（decode）跑得快的原因，关掉它会让每词元耗时翻倍」。

两人都读了同一份日志，但谁也没有实际测量。现在这台 Pod 已经分别用两种配置重启过，共享磁盘上也保留了两种服务器的测试套件输出。

## Evidence

- [同时禁用两个图后端的服务端启动命令](evidence/the-change.txt)
- [默认服务器启动末尾及耗时明细行](evidence/startup-with-graphs.txt)
- [关闭 CUDA 图后的服务器启动阶段日志](evidence/startup-without-graphs.txt)
- [开启与关闭图时 1 到 64 用户的 TPOT 中位数与输出吞吐（三个随机种子）](evidence/decode-on-the-gb10.txt)
- [开启图时单用户下的一次测试套件运行](evidence/one-user-with-graphs.txt)
- [关闭图时单用户下的同款测试套件运行](evidence/one-user-without-graphs.txt)
- [手册关于 CUDA 图、显存与启动的立场](evidence/the-position.txt)

## Questions

1. 根据启动耗时明细行，那六分钟究竟花在了哪里，其中图捕获占了多少？
2. CUDA 图从解码步中消除了什么开销，在什么模型和 GPU 上这种消除的价值最大？
3. 查看单用户下的两次测试套件运行。开启与关闭图在典型词元间隔与最坏词元间隔上分别改变了什么？
4. 三随机种子对比表显示 GB10 的结果与手册中 L4 的结果不同。为什么两张卡对同一项特性会有不同表现？
5. 禁用图能解决自动扩缩容问题吗？真正能解决的是什么？
6. 审阅者的担忧在什么情况下才会成立？请指明模型形态与负载条件。

## Walkthrough

1. **查看默认服务器的耗时明细行。** 日志显示 `load_weight=323.61`、`kv_cache_allocation=2.09`、`scheduler_e2e=369.03`、`cuda_graph={prefill=35.06, decode=4.61, ...}` 以及 `tokenizer_e2e=373.52`。整个 373.52 s 的启动过程中，权重加载就占了 323.61 s。预填充图捕获花了 35.06 s，解码图捕获花了 4.61 s。此外图捕获还占用显存：相关章节给出预填充占用 2.14 GB，解码占用 1.73 GB。
2. **查看关闭图后的启动过程。** 服务器记录配置解析出后端为 `disabled` 从而禁用了预填充图，分配了一个 258017 词元的缓冲池（开启图时为 227243），最终在 `scheduler_e2e=341.39` 与 `tokenizer_e2e=346.34` 结束启动，所有图字段均为 0.00。其权重加载耗时为 322.24 s。因此该改动省下了图捕获时间并换来更大的缓冲池，但整个启动依然耗时 346.34 s，因为 322.24 s 的权重加载横亘其中。
3. **理解图究竟节省了什么。** 一个解码步包含数百个小型内核启动，每个请求对应一个词元。CUDA 图一次性录制这些启动过程，之后只用一次 CPU 调用即可重放。省下的是内核启动调度时间，这是每步固定的开销，只有当单步本身很短时才显眼：在快速 GPU 上以批大小 1 运行小型稠密模型，正是该机制发挥最大价值的场景。
4. **查看三随机种子表格。** 在 GB10 上运行这个混合专家（MoE）模型时，开启图与关闭图的 TPOT 中位数在单用户下为 32.52 ms 对比 33.09 ms，在 8 用户下为 102.21 对比 104.77，在 64 用户下为 254.06 对比 253.77。输出吞吐分别为 29.14 对比 28.72、74.11 对比 73.46，以及 235.38 对比 235.79。手册的解读是：该模型在批大小 1 下的单步耗时约为 32 ms，由显存带宽决定，相比之下图所能省掉的启动调度时间微乎其微。
5. **查看测试套件的单次运行。** 单用户开启图时：TPOT 中位数 30.84 ms、词元间延迟（ITL）中位数 30.79、P99 ITL 为 32.21。关闭图时：分别为 31.29、31.40 和 41.72。中位数与三随机种子表一致。P99 ITL 波动更大，从 32.21 升至 41.72 ms，但这两次都是未记录时钟频率的单次运行，因此尾延迟变化只是一个值得进一步测量的线索，还不能算作定论。8 用户下测试套件读数为 97.30 对比 100.03 ms。不要拿这些运行的首词元列来做对比，因为测试套件在两次运行之间从未清空缓存。
6. **阅读手册立场。** 保持开启 CUDA 图，并根据实际流量调整其规模。不要为了省显存而关掉它们；应当改为调低 `--cuda-graph-max-bs-decode` 或 `--mem-fraction-static`。在 GB10 上图对解码速度的改变不超过百分之三，而在 L4 上运行稠密 8B 模型时它们每步大约节省百分之一。旧标志 `--disable-cuda-graph` 在 v0.5.22 仍可使用，但已被废弃，推荐使用命令中分别控制两个阶段的标志。

## Resolution

两位工程师都没有说中量级。禁用图确实省下了捕获耗时（预填充 35.06 s 与解码 4.61 s），但启动依然耗时 346.34 s 而非 373.52 s，因为 322.24 s 的权重加载才是主导启动耗时的主力。在解码侧，审阅者的担忧并未在这个模型和这张卡上应验：从 1 到 64 用户的每输出词元耗时中位数变化不超过百分之三，输出吞吐也在随机种子波动范围内。

因此该改动解决不了扩缩容爬坡问题，真正需要攻克的是权重加载。将权重放在本地盘上、在流量波峰之间保持服务器运行、把内核缓存与模型缓存挂载到 Pod 重建后依然保留的持久卷上，并依据实测的 373.52 s 来配置就绪探针与扩容策略，正如运维页面所述。继续保持 CUDA 图开启，因为关闭解码图会让服务器为每个用户的每个词元都支付内核启动开销，这一代价会在单步很短的小型稠密模型上暴露出来。如果团队想回收显存，调节杆是 `--cuda-graph-max-bs-decode`，而不是禁用捕获本身。在做这类变更前，像表格那样带上时钟记录和三个随机种子做双边实测，并同时查看尾延迟与中位数。

## Wrong turns

- "捕获纯属启动开销，所以把它去掉。" 它只占 35.06 加 4.61 s，而整个启动花在权重加载上就有 323.61 s。去掉它只把启动从 373.52 s 降到 346.34 s，爬坡问题依然存在。
- "没有图每词元耗时会翻倍。" 在 GB10 上运行该混合专家模型时，TPOT 中位数在单用户下只从 32.52 变成 33.09 ms，在 64 用户下从 254.06 变成 253.77。该单步受限于显存带宽，而非内核启动开销。
- "GB10 的结果对所有模型都一锤定音。" 在 L4 上运行稠密 8B 模型时图大约每步节省百分之一，而在快速 GPU 上运行更小的模型时启动开销占比会更大。节省幅度取决于单步本身的长度。
- "关掉图来腾出 KV 缓冲池。" 缓冲池确实从 227243 增长到了 258017 个词元，但手册明确指出应改为调低图批大小或显存比例，从而让解码阶段保留图加速。
- "查看测试套件的首词元列来判定尾延迟。" 测试套件在两次运行之间没有刷新缓存，因此首词元不具可比性。单用户下 32.21 对比 41.72 ms 的 P99 ITL 差距，必须先在记录时钟频率和多随机种子的前提下重测。

## Generalize

在删掉某个阶段之前，先读清时间究竟花在哪里。启动过程和解码单步一样，都是若干大小悬殊的组成部分之和，最容易动手删掉的那部分往往不是占大头的那部分。在自己的模型、GPU 和目标负载下，配合多种子和时钟频率记录去实测一项特性的成本与收益，因为在一种单步长度下真实存在的收益，到另一种单步长度下可能只是噪声。

## Taught in

SGLang 手册在[CUDA 图页面](../../../manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md#what-we-measured-on-a-gb10)中分别于 GB10 和 L4 上实测了这组对比，并在[运维页面](../../../manuals/sglang-101/sections/7-1-operating-sglang.md#cold-start-is-weights-plus-compilers)中将冷启动拆解为各个阶段。
