---
id: fp8-cleared-the-queue-at-64-users
title: FP8 在 64 并发下清空了请求队列
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, system-design]
tags: [fp8, kv-pool, queue, capacity, quantization, goodput]
minutes: 20
lessons: [phases/17-infrastructure-and-production/08-inference-metrics-goodput]
manuals: [sglang-101#s-quantization, sglang-101#s-kv-bytes-per-token-and-the-kv-pool, vllm-101#s-fit-a-bigger-model-with-fp8-weights]
practice: []
cheatsheet: [quantization]
related: [scenarios/fp8-kv-scale-silently-one, scenarios/load-knee-and-admission-cap]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B in BF16, against Qwen/Qwen3-8B-FP8 with an FP8 KV cache
  hardware: one L4 with 24 GB of memory
source:
  - manuals/sglang-101/capture/gpu/out-l4/server-load-c64-scheduler.log
  - manuals/sglang-101/capture/gpu/out-l4/server-load-default.log
  - manuals/sglang-101/capture/gpu/out-l4/server-load-fp8.log
  - manuals/sglang-101/capture/gpu/out-l4/server-fp8.log
  - manuals/sglang-101/capture/gpu/out-l4/gsm8k-fp8-accuracy.txt
  - manuals/sglang-101/sections/4-3-quantization.md
  - manuals/sglang-101/sections/3-1-kv-bytes-per-token-and-the-kv-pool.md
  - manuals/vllm-101/sections/2-5-fit-a-bigger-model-with-fp8-weights.md
---

## Situation

某团队在单张 L4 显卡上以 BF16 精度部署 `Qwen/Qwen3-8B` 为内部助手提供服务。在 64 并发用户下，首词元时间（TTFT）中位数达到约十八秒，且 GPU 报告利用率已满。值班工程师查看了调度器日志中的一行解码记录：38 个运行中请求、词元使用率为 0.99、26 个请求正在等待。团队的初步方案是采购第二张 L4 并在两张卡前加装负载均衡器。

一位同事建议在同一张卡上改用该模型的 FP8 检查点，并搭配 FP8 键值缓存（KV 缓存）。团队担心准确率下降，也担心同时改变两个变量带来风险。你手头有同一批压力扫描测试下两台服务器的启动日志、64 用户下各自的一行解码日志、准确率测试结果以及手册里的对比表。

## Evidence

- [64 用户下两台服务器各自的一行解码日志](evidence/two-decode-lines-at-64-users.txt)
- [BF16 服务器启动时的权重与缓冲池大小](evidence/bf16-pool.txt)
- [FP8 服务器启动时的权重与缓冲池大小](evidence/fp8-pool.txt)
- [FP8 启动过程：检查点检测与关于缩放因子的警告](evidence/the-scale-warning.txt)
- [两台服务器从 1 到 64 用户的吞吐量与首词元耗时](evidence/the-sweep-table.txt)
- [调度器日志对 64 用户的记录以及有效吞吐量结果](evidence/goodput-and-the-cause.txt)
- [四种 SGLang 配置在 500 道 GSM8K 题目上的准确率](evidence/accuracy-check.txt)

## Questions

1. 阅读两行解码日志。为什么 BF16 服务器只运行了 38 个请求而不是 64 个，使用率那一列说明了什么？
2. 从两份启动日志列表中找出变化了哪两个数字，又是其中哪一个扩大了缓冲池？
3. FP8 日志打印了一条关于缩放因子（scaling factors）的警告。它是什么意思，在信任它之前你必须检查什么？
4. 表格显示 FP8 在单用户下也更快。为什么缓冲池不能解释这一行的数据？
5. 本次同时改变了两个变量。你能从这次扫描中得出什么结论，上线前又还需要补充测量什么？
6. 手册使用了哪项有效吞吐量（Goodput）目标，两台服务器在 64 用户下各自交付了多少？

## Walkthrough

1. **读取解码日志中的缓冲池状态。** BF16 日志行在使用率 0.99 下持有了 23810 个词元，说明缓冲池已满。扫描中的每个请求包含 512 个输入词元和 128 个输出词元，手册计算得出 BF16 缓冲池大约能容纳 37 个这样的请求。服务器运行了 38 个请求，把其余 26 个停留在队列中，而每个排队请求的等待时间都计入了它自己的首词元时间。FP8 日志行在 40635 个词元、使用率 0.29 的状态下同时运行着全部 64 个请求，队列为空。两台服务器上的 GPU 都处于忙碌状态，因此单纯看利用率看不出区别，看缓冲池才能看出来。
2. **读取启动时发生变化的配置。** 有两个数字发生了变化。权重占用从 BF16 的 15.28 GB 降至 FP8 的 8.81 GB，释放出来的显存全部归入了缓冲池。缓存数据类型从 bfloat16 改为 float8_e4m3fn，使每个词元占用的字节数减半。两项叠加后，缓冲池从 24094 个词元增至 142369 个词元，手册指出这是原来的 5.91 倍。仅改变数据类型就能使缓冲池翻倍，其余增量来自更小的权重。两台服务器使用了相同的显存比例 0.85，因此在显存总量上是公平对比。
3. **解读警告信息。** FP8 启动时检测到了该检查点，随后打印出未提供缩放因子、所有缩放因子均默认设为 1.0。该检查点仅带有权重缩放因子而没有 KV 缩放因子，因此每个键和值都以 1.0 的缩放因子存储。准确率结果文件的第一行也说明了同样的情况。在信任这一配置之前，应检查权重索引中是否存在以 `k_scale` 或 `v_scale` 结尾的张量名称，并查看加载日志中是否有被加载器跳过的缩放因子。另一款推理引擎的对应场景展示了当加载器丢弃已有缩放因子时会发生什么。
4. **读取单用户时的表格行。** FP8 的输出每秒词元数为 24.53，高于 BF16 的 13.42；首词元时间为 140.72 ms，低于 BF16 的 189.16 ms。在单用户下缓冲池容量不起作用，因此这一行的差异来自权重。L4 上的解码阶段需要为每个词元读取全部权重，而 FP8 权重只有一半字节数；手册测得每词元耗时分别为 39.66 ms 和 60.16 ms。在 32 用户时，BF16 的首词元时间已达到 2,969.61 ms，对比 FP8 的 199.09 ms；在 64 用户时达到 18,348.57 ms，对比 FP8 的 296.42 ms。BF16 吞吐量在 32 到 64 用户之间从 270.11 跌至 250.85 词元每秒，因为有更多请求被迫排队等待。
5. **查看有效吞吐量。** 手册设定的目标是首词元时间低于 1 s 且每词元耗时低于 100 ms。BF16 在 32 和 64 用户下达标的请求率均为 0 请求每秒。FP8 在 64 用户下交付了每秒 2.87 个达标请求。这才是用户真实感知到的数字，也是应当写入技术提案中的数字。
6. **查看准确率测试。** 在前 500 道 GSM8K 题目上采用 8-shot 贪心解码，四种 SGLang 配置分别答对 458、456、458 和 460 题，且所有置信区间彼此重叠。该测试并未显示出差异。但在这一样本量下，它也不能排除几个百分点的损失，且仅覆盖了一个模型和一个基准测试集。

## Resolution

造成排队的根源是缓冲池。24094 个词元的 BF16 缓冲池只能容纳大约 37 个这种形状的请求，因此 64 名用户中有 26 名不得不排队等待，等待时间直接累加到了他们的首词元时间中。在同一张卡上同时启用 FP8 权重与 FP8 KV 缓存后，缓冲池扩大到原来的 5.91 倍。在 64 用户下队列彻底清空，首词元时间中位数为 296.42 ms，服务器在有效吞吐量目标内交付了每秒 2.87 个请求，而 BF16 的有效吞吐量为零。

团队决定上线这一对 FP8 配置，并在结果旁写明三个前提条件。由于本次扫描同时变更了权重和缓存类型，收益只能归属于两者组合，而不能单独归因于其中某一项。该检查点上的 KV 缩放因子为 1.0，手册要求的检查权重索引和加载日志中缩放因子的步骤已记录在部署清单中。500 题上的准确率测试将单个基准集上的损失界定在几个百分点以内，因此团队在切换流量前会在自己的真实提示词上复测。至于第二张 L4，等 FP8 缓冲池也装满时再考虑采购。

## Wrong turns

- "买第二张 L4 并在两张卡之间做负载均衡。" 排队源于只能容纳约 37 个请求的 24094 词元缓冲池。加第二张卡以双倍成本只能让缓冲池翻倍，而 FP8 在单张卡上就把缓冲池扩大到了 5.91 倍。
- "遵循单一变量原则：保留 BF16 权重，只把 KV 缓存换成 FP8。" 这个对照实验本身很合理，但本次扫描并未运行它。手册中关于单独启用 FP8 缓存的证据来自一份外部实地报告，且那种缓存需要额外的缩放因子文件。
- "准确率一致，所以 FP8 对所有模型都安全。" 本次检查仅涵盖一个模型、一个基准测试集和 500 道题。它只能将损失界定在几个百分点以内，换一个模型仍可能损失更多。
- "FP8 每个词元都更快，所以为了速度而切换。" 手册的立场是根据显存容量而非速度来选择 KV 缓存数据类型。在这里，排队是症状，缓冲池才是病因；单用户下的速度提升只是伴随效应。

## Generalize

当 GPU 处于满负荷忙碌状态却仍有请求排队时，先看缓冲池，再看计算内核。满池属于容量问题，而单卡上成本最低的容量增量就是降低每个词元的字节数：更小的权重能为缓存腾出显存，而更小的数据类型能让缓存容纳量翻倍。为此付出的代价需要用业务自身任务上的准确率校验来买单，并务必记下缓存实际使用的缩放因子。

## Taught in

SGLang 手册在[量化页面](../../../manuals/sglang-101/sections/4-3-quantization.md#the-same-test-on-a-24-gb-l4)中于 L4 上实测了这组配置并在[KV 字节页面](../../../manuals/sglang-101/sections/3-1-kv-bytes-per-token-and-the-kv-pool.md)中计算了缓冲池大小，vLLM 手册在[FP8 权重页面](../../../manuals/vllm-101/sections/2-5-fit-a-bigger-model-with-fp8-weights.md)中测量了固定缓冲池下的 FP8 权重效果，而[推理指标课程](../../../phases/17-infrastructure-and-production/08-inference-metrics-goodput/)则定义了最终拍板所依赖的有效吞吐量。
