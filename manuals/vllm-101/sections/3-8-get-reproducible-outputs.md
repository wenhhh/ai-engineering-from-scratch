# 获取可复现的输出结果

> 在繁忙的批处理中，单靠固定随机种子并不能得到完全一致的输出；而开启批处理不变模式则会牺牲推理速度。

你在跑评测时发现，两轮运行之间的分数会飘。学完本节后，你将能够让同一条请求稳定产出完全相同的文本。

## 了解输出为什么会变化 {#s-get-reproducible-outputs-know-why-outputs-change}

vLLM 官方文档明确指出，为了追求极致速度，vLLM 默认并不保证每次输出完全一致。以下因素会改变单条请求的生成结果：

- **批处理大小（The batch）。** GPU 内核会按批大小切分归约累加（sum）。同一条请求处于 3 条请求的批里还是 30 条请求的批里，数值累加顺序是不同的，而浮点数加法并不满足结合律。只要某个 logit 出现极微小的差异，就可能改变采样出的下一个 token，进而导致后续整段文本彻底分叉。
- **调度时机（The schedule）。** 在默认的多进程服务模式下，请求到达的微妙时间差决定了它会被编入哪一个批处理。
- **前缀缓存（The prefix cache）。** 复用缓存块的请求，其提示词计算路径与未命中缓存的请求不同。在我们在 0.31.0 上的实测中，热缓存改变了 32 条提示词里 11 条的贪心输出。2026 年论文《Same Request, Different Answer》在 vLLM 0.11 上也观测到了同样现象。
- **数据类型（The dtype）。** BF16 与 FP16 对每个数值的舍入方式不同，同一个模型在这两种精度下会写出不同的文本。

在当前引擎中，随机种子默认就是 0 且无法取消设置——因为投机解码要求所有 worker 采样出相同的 token。也就是说，种子一直都在，只是单靠它远远不够。

## 按你的场景选择修复方案 {#s-get-reproducible-outputs-pick-the-fix-for-your-case}

| 场景 | 修复方案 | 代价 |
|---|---|---|
| 使用 `LLM` 类的离线评测 | 设置 `VLLM_ENABLE_V1_MULTIPROCESSING=0`，固定相同种子，并按完全相同的顺序传入提示词 | 引擎在主进程内串行调度，因此执行顺序可复现 |
| 承载在线流量的服务器 | 开启下一小节介绍的批处理不变模式（batch-invariant mode） | 每条请求都会走较慢的计算内核 |
| 必须逐 token 严格一致的贪心评测 | 将贪心采样与上述两种方案之一结合使用 | 同上 |

所有方案都还要求硬件型号、vLLM 版本与启动参数完全一致。更换新版本或新 GPU 都会改变底层内核，输出结果也会随之变化。

## 开启批处理不变模式 {#s-get-reproducible-outputs-turn-on-the-batch-invariant-mode}

启动服务器时只需设置一个环境变量：

```bash
VLLM_BATCH_INVARIANT=1 vllm serve Qwen/Qwen3-8B 2>&1 | tee server.log
```

该模式要求计算能力（compute capability）8.0 及以上的 NVIDIA GPU（L4 和 GB10 均满足）。vLLM 文档将 Qwen3-8B 列为在该模式下测试通过的模型之一。开启后，系统会禁用一些会改变累加顺序的加速特性，例如张量并行下的自定义 all-reduce。

我们在 L4 上用小模型 Qwen3-0.6B 做过一次探针测试：开启该模式后，同一条贪心提示词在单独运行和混入 32 并发批处理时给出了完全相同的文本；而关闭该模式时，两段文本出现了分歧。不过单条提示词加小模型不足以代表你的生产模型，请务必用文末的方法在自己的模型上实测。

## 看看我们的测试中是什么改变了输出 {#s-get-reproducible-outputs-see-what-changed-the-output-in-our-runs}

我们构造了一段约 170 token 的共享系统提示词，后面接 ShareGPT 问题，采用贪心采样、最大输出 128 token 且关闭思考模式，随后逐 token 比对两次运行的输出。测试于 2026-10-22 和 2026-10-23 在 L4 节点的第二张 GPU 上使用 `Qwen/Qwen3-0.6B` 完成。该卡与机主共享且未锁频。

时钟频率只影响运行速度，不会改变贪心采样的 token 结果；每次计数均来自同一张 GPU 上的同一次会话。

```listing
title: 单用户下 32 条提示词中输出出现差异的数量
source: capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt
lang: text
note: 本表为 1 并发下的数据，括号中的数字是首个出现差异 token 的中位位置；SGLang 列来自 SGLang 0.5.22 上的同一探针测试。
---
comparison                     SGLang 0.6B   vLLM 0.6B
flushed repeat against fresh   0 of 32       0 of 32
cache off against cache off    0 of 32       0 of 32
fresh against warm cache       21 of 32 (45) 11 of 32 (57)
cache on against cache off     25 of 32 (26) 21 of 32 (48)
```

- **单用户、缓存状态一致。** 清空缓存后重跑，或者在关闭缓存下重跑，32 条提示词的输出全部一模一样。
- **单用户、热缓存。** 将相同提示词发往已预热的缓存，32 条中有 11 条输出变了；开启缓存对比关闭缓存则有 21 条变了。
- **多用户并发。** 在 64 并发下同时发送，即使关闭缓存，两次运行的 64 条输出里仍有 50 条不一样——仅靠批处理本身就改变了绝大多数输出，在这种负载下已经无法单独剥离缓存的影响。
- **数据类型差异。** 在关闭缓存的单用户下发送 64 个问题，对比 BF16 与 FP16：Qwen3-0.6B 有 48 条输出不同，Qwen3-1.7B 有 56 条不同，首个分叉 token 的中位位置分别为第 51 位和第 56 位；而在同一种精度下重跑则没有任何一条不同。

可见在单用户下，只要清空缓存就足以让贪心输出完全复现；但一旦上了并发负载，光靠清缓存是不够的。对于在线服务器，本节重点介绍的是批处理不变模式，不过我们尚未在 64 并发下测试该模式。这里的统计全部来自小模型与单卡，请务必测试你自己的模型。

## 了解批处理不变模式尚未覆盖的场景 {#s-get-reproducible-outputs-know-what-the-batch-invariant-mode-does-not-cover}

在 0.31.0 中该模式仍处于测试阶段（beta）。其他团队的研究揭示了三项局限（我们未亲自复测）：

- **速度代价。** Thinking Machines Lab 在 2025 年 9 月的文章《Defeating Nondeterminism in LLM Inference》中用 vLLM 跑了 1,000 条 Qwen3-8B 请求：默认耗时 26 秒，开启批处理不变内核耗时 55 秒，换用改进版注意力内核后耗时 42 秒。2026 年 CoRun 论文也报告称，批处理不变内核会使延迟翻倍以上，并导致吞吐最高下降 74%。
- **其他执行路径变化。** 2026 年论文《Vosti: Specifying, Implementing, and Verifying Deterministic LLM Inference》测试了提示词分块（prompt chunking）与 KV cache 复用等机制，发现在某些组合下 vLLM 的批处理不变模式依然会算出不同的 logits。
- **部分模型路径绕过检查。** 在 0.31.0 中，自行选择注意力后端的模型会跳过该模式检查，输出仍可能随批大小变化。0.32.0 修复了对每个注意力层后端的检查；但 MoE 模型在 torch.compile 下同时使用数据并行、张量并行和专家并行时的修复尚未合入 0.32.0。

因此，请务必按生产环境一模一样的配置去验证：相同的模型、并行切分方式、前缀缓存设置与 token 预算。

## 校验输出结果 {#s-get-reproducible-outputs-check-the-result}

连续跑两次相同的评测，逐 token 比对生成文本，而不仅仅看最终得分。两次之间按[15 分钟基准测试页](#s-benchmark-your-server-in-15-minutes)的方法清空前缀缓存或重启服务器。如果结果仍有出入，把那条不一致的提示词单独连发两次：如果单发时两次完全一致，就说明是批处理带来了差异。

## 了解它在 L4 上的速度代价 {#s-get-reproducible-outputs-know-the-speed-cost-on-our-l4}

2026-10-23，我们在锁定 900 MHz 频率的 L4 上实测了它的性能代价。测试按“默认 -> 批处理不变 -> 再次默认”的顺序交替运行，每组两个随机种子，每次运行前都清空缓存。

```listing
title: Qwen3-0.6B 在 vLLM 0.31.0 下的批处理不变模式与默认模式性能对比
source: capture/gpu/out-l4/batch-invariant-cost.txt
lang: text
note: 节选了中位频率稳定在 900 MHz 的 Qwen3-0.6B 行；前置环境信息与后面的 Qwen3-8B 行已省略。
---
…
users   median TPOT default / batch-invariant   output tok/s default / batch-invariant
1       6.9 / 16.9 ms (2.4x)                    140.6 / 58.7 (58% lower)
8       9.9 / 18.2 ms (1.8x)                    755 / 420 (44% lower)
32      18.8 / 25.9 ms (1.4x)                   1,565 / 1,154 (26% lower)
…
```

在 `Qwen/Qwen3-8B` 上，8 并发时单 token 生成耗时延长了 1.4 倍、输出吞吐下降 27%；32 并发时单 token 耗时延长 1.3 倍、输出吞吐下降 23%（8B 模型的 1 并发测试因频率低于锁频线而被排除）。随着更多用户共享同一调度步，相对性能损耗逐渐缩小，且小模型上的相对损耗比大模型更明显。在在线服务器开启该模式前，请先在自己的模型上实测这笔开销。

```takeaways
- 单靠随机种子不够，因为批处理会改变浮点累加顺序。
- 离线场景下，使用单进程引擎配合相同的种子和提示词顺序。
- 在线场景下，批处理不变模式是主力方案，但存在速度代价且尚未覆盖所有路径。
- 对比两次运行前，务必先清空前缀缓存。
- 对比两次运行之间，必须保持模型数据类型完全一致。
```

Sources: vLLM v0.31.0 官方文档 (docs/usage/reproducibility.md, docs/features/batch_invariance.md), vLLM v0.31.0 源码 (vllm/envs.py), 论文 Same Request, Different Answer: Quantization Amplifies Cache-Induced Divergence in LLM Serving (arXiv 2609.04748, 2026), Horace He 与 Thinking Machines Lab 文章 Defeating Nondeterminism in LLM Inference (2025-09-10), 论文 CoRun: Padding is Simple and Efficient for Deterministic LLM Inference (arXiv 2608.14376, 2026), 论文 Vosti: Specifying, Implementing, and Verifying Deterministic LLM Inference (arXiv 2609.38981, 2026), v0.32.0 发布说明 (批处理不变模式的注意力后端检查), vLLM pull request 61118 (inductor 批处理不变模式，于 2026-10-17 合并但未包含在 v0.32.0 中), capture/gpu/out-l4/livecheck-2026-10-22.txt, capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt, capture/gpu/out-l4/batch-invariant-cost.txt.
