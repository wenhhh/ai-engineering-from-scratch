---
id: fp8-kv-scale-silently-one
title: 静默设为 1.0 的 FP8 KV 缩放因子
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [fp8, kv-cache, quantization, attention-backend, accuracy, scales]
minutes: 20
lessons: []
manuals: [vllm-101#s-fit-more-users-with-an-fp8-kv-cache, vllm-101#s-change-the-attention-backend-only-for-a-reason, vllm-101#s-ref-incident-index, sglang-101#s-quantization]
practice: []
cheatsheet: [quantization]
related: []
updated: 2026-11-03
system:
  version: vLLM 0.31.0
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory
source:
  - manuals/vllm-101/capture/gpu/incidents/l4-vllm-kv-fp8-flashinfer-attention-jit.txt
  - manuals/vllm-101/capture/gpu/out-l4/gsm8k-fp8-accuracy.txt
  - manuals/vllm-101/sections/2-4-fit-more-users-with-an-fp8-kv-cache.md
  - manuals/vllm-101/sections/r-3-incident-index.md
---

## Situation

某团队在单张 L4 上部署 `Qwen/Qwen3-8B`。由于 KV 缓冲池已满导致请求排队，他们加上了 `--kv-cache-dtype fp8`，让每个缓存值只占一字节而不是两字节。首次启动时，一个内核库报出编译器错误并导致失败。一位同事补充了注意力后端标志，服务器顺利启动，快速基准测试也显示每词元耗时比之前略微降低。

上线之前，团队在 GSM8K 的前 500 道题上对比运行了 BF16 和 FP8，发现两者准确率在误差棒范围内一致，于是直接发布上线。在评审会上，一位资深工程师只问了一个问题：「缓存使用的缩放因子（scale）是多少？」现场无人知晓。生产环境实际使用的并不是这个模型，而是一个检查点里自带了已校准缩放因子的新家族模型。

## Evidence

- [在 L4 上首次启用 FP8 KV 缓存启动失败的日志](evidence/first-start-fails.txt)
- [固定缓冲池下 Triton 后端 FP8 KV 缓存与 BF16 默认配置的对比](evidence/speed-at-a-fixed-pool.txt)
- [两款引擎上四种配置的 GSM8K 准确率](evidence/accuracy-check.txt)
- [0.31.0 版本已知问题索引中的三行记录](evidence/known-loader-bugs.txt)
- [手册中用于检查检查点与启动日志里缩放因子的步骤](evidence/the-check.txt)

## Questions

1. KV 数据类型改变后，服务器选择了不同的注意力后端。为什么数据类型会决定后端，又为什么那个后端在这台主机上会失败？
2. 速度对比表中 BF16 与 FP8 之间同时变化了两个条件。你能从表中得出什么结论、在哪个用户数下成立，又有哪些结论不能声称？
3. 什么是 KV 缩放因子，值为 1.0 的缩放因子会对 FP8 数值产生什么作用，对于哪些检查点而言 1.0 是唯一选项？
4. 准确率表格中的所有置信区间都互相重叠。这证明了什么，500 道题又不能排除什么？
5. 生产环境的检查点自带了已校准的缩放因子。请按顺序给出三个检查步骤，以证明正在运行的服务器确实用上了它们。

## Walkthrough

1. **从失败的启动开始看。** 第二行显示了后端选择：在两个候选 `FLASHINFER` 和 `TRITON_ATTN` 中选择了 `FLASHINFER`。列表里没有 FlashAttention。在 L4 上，vLLM 会优先尝试 FlashAttention，但在 0.31.0 版本中，FlashAttention 仅在 Hopper 和 Blackwell 数据中心 GPU 上支持读取 FP8 KV 缓存，而 L4 是 SM 8.9 架构的 Ada GPU。于是 vLLM 转向列表中的下一个后端。FlashInfer 在首次启动时现编译内核，第四行显示该编译失败，原因是 CUDA 编译器与 CUDA 头文件来自不同版本。修复方式是使用 `--attention-backend TRITON_ATTN`，无需编译即可读取 FP8 KV 缓存，同时设置 `VLLM_USE_FLASHINFER_SAMPLER=0`，因为采样器也会以同样方式编译失败。
2. **分析固定缓冲池下的速度表。** 速度表将两次运行的缓冲池都固定在 24,096 个词元，因此完全没有体现出扩大后的缓冲池效应，展示的纯粹是速度变化。在单用户下，FP8 每词元快 2.3%（101.8 ms 对比 104.1 ms），两者处于同一时钟频率 210 MHz，且多种子测试区间互不重叠。但在 32 用户下，种子区间相互重叠，且 FP8 运行的时钟频率更高（480 对比 450 MHz），因此该并发下不能得出任何结论。由于 KV 数据类型和注意力后端同时发生了改变，即便单用户下的增速也不能单独归因于数据类型。
3. **查明缩放因子与准确率区间。** 准确率表的第一句话就回答了资深工程师的问题。两个检查点都不带 KV 缩放因子，因此 FP8 KV 运行使用的缩放因子都是 1.0。FP8 数值的比特位很少，缩放因子用于把真实的键和值范围映射到 FP8 的表示范围上。如果没有经过校准的缩放因子，服务器就会按原值直接存储。针对该模型，FP8 答对 500 题中的 454 题，BF16 为 459 题，即 90.8% 对比 91.8%，置信区间分别为 87.9 到 93.0 和 89.1 到 93.9。所有区间彼此重叠。这意味着本次测试未能检验出差异，但并不代表差异不存在。500 道题的测试无法排除几个百分点的损失，而且它只覆盖了一个模型和一个基准集。
4. **查看问题索引中的隐患。** 问题索引补充了令这个问题变得危险的关键事实。Issue 54623 报告称 Qwen3.5 模型家族从未加载过其检查点中的 KV 缩放因子，导致即便检查点带有已校准缩放因子，FP8 KV 缓存依然按 1.0 运行。Issue 60333 对一个 MTP 草稿模型加载器报告了相同的问题。这两个问题在 0.31.0 版本均处于未解决状态。因此，检查点里存在缩放因子，并不证明服务器就真的使用了它们。
5. **按顺序执行三步检查。** 最后一份证据给出了检查方法。首先在权重索引中搜索以 `k_scale` 或 `v_scale` 结尾的张量名称；若无输出，说明检查点本身没有缩放因子。其次阅读启动日志，排查是否出现 `Using KV cache scaling factor 1.0` 警告；如果检查点带有缩放因子而日志依然打印该警告，说明加载器把它们丢弃了。最后，分别在开启和不开启 FP8 的情况下运行你自己的真实提示词，对比输出答案。

## Resolution

这起事件的本质是一个被遗漏的关键问题，而非程序崩溃。对于 `Qwen/Qwen3-8B` 来说，1.0 是唯一可用的缩放因子，500 题的准确率测试也无法区分这两种配置。但在面对生产环境模型时，团队必须在上线前证明三件事：检查点中确实包含 `k_scale` 和 `v_scale` 张量、启动日志没有打印缩放因子 1.0 的警告，以及在业务自身的抽样提示词上开启和关闭 FP8 给出一致的回答。

每次修改 KV 数据类型后，还必须查看日志中的后端选择行。在这张 L4 上，这一改动把服务器从 FlashAttention 切换到了 Triton，速度表测量的既包含数据类型变化，也同样包含后端切换。请把后端名称、缩放因子和准确率区间一并记录在结果旁，并坚持在自己的业务任务上做准确率验证，因为注意力结构不同的模型可能会损失更多精度。

## Wrong turns

- "准确率一致，所以 FP8 对所有模型都安全。" 本次检查仅覆盖一个无缩放因子的模型、一个基准测试集和 500 道题。它无法排除几个百分点的损失，而不同模型可能损失更多。
- "检查点里带有缩放因子，所以服务器就会用上它们。" 在 0.31.0 版本中有两个未关闭的缺陷报告指出加载器会丢弃缩放因子并退回 1.0。只有启动日志才能证明服务器实际使用了什么。
- "FP8 让每个词元快了 2.3%，所以切换数据类型物有所值。" 同一次运行中也更换了后端，且该增速仅在单用户下成立。表格无法说明究竟是哪项改动带来了增速。
- "修复编译器错误，让 FlashInfer 能编译通过。" 那是在修宿主环境，而不是在做推理服务决策。Triton 后端无需编译即可读取 FP8 缓存，日志里的后端行会告诉你实际运行的是哪一个。

## Generalize

量化存储需要匹配的缩放因子，而默认的 1.0 是服务器替你做出的静默选择。每当你更改数据类型时，都要读取随之改变的三行关键信息：当前运行的是哪个内核、它使用了哪个缩放因子，以及在当前样本量下质量检查能测出什么、测不出什么。一次没有检出差异的测试只是给损失划定了上界，并没有把损失消除。

## Taught in

vLLM 手册在[FP8 KV 缓存页面](../../../manuals/vllm-101/sections/2-4-fit-more-users-with-an-fp8-kv-cache.md)中开启了 FP8 KV 缓存并核查了缩放因子，在[注意力后端页面](../../../manuals/vllm-101/sections/4-5-change-the-attention-backend-only-for-a-reason.md)中解释了后端选择逻辑，并在[问题索引](../../../manuals/vllm-101/sections/r-3-incident-index.md)中列出了未修复的加载器缺陷，同时 SGLang 手册在[其量化页面](../../../manuals/sglang-101/sections/4-3-quantization.md)中运行了相同的准确率检验。
