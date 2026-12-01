---
id: speculation-chosen-on-random-prompts
title: 基于随机提示词选定推测解码策略
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth, design-review]
tags: [speculative-decoding, eagle3, ngram, acceptance-length, dataset, ttft]
minutes: 25
lessons: []
manuals: [sglang-101#s-speculative-decoding, vllm-101#s-speed-up-decode-with-eagle3, vllm-101#s-use-n-gram-speculation-for-copy-heavy-work]
practice: []
cheatsheet: [speculative-decoding]
related: [scenarios/speculation-depth-vs-batch]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B with an EAGLE3 draft of 3 tokens, and NGRAM with its defaults
  hardware: one L4 with 24 GB of memory, SM clock locked at 900 MHz
source:
  - manuals/sglang-101/capture/gpu/out-l4/spec-real-prompts.txt
  - manuals/sglang-101/sections/4-4-speculative-decoding.md
  - manuals/vllm-101/sections/4-1-speed-up-decode-with-eagle3.md
  - manuals/vllm-101/sections/4-2-use-n-gram-speculation-for-copy-heavy-work.md
---

## Situation

一支推理团队在 L4 显卡上部署 `Qwen/Qwen3-8B`，为三款内部产品提供服务：客服聊天、数学辅导和代码助手。为了给这三款产品选出统一的解码配置，他们在压测客户端的 random 数据集上以 8 并发测试推理引擎。结果显示，EAGLE3 将每词元耗时大约减半，而 n-gram 方法几乎没有变化。于是他们为所有产品开启了 EAGLE3，并将 n-gram 的工单标记为"无收益"后关闭。

两周后，客服聊天反馈高峰时段首词元出现时间比改动前慢了好几秒，而且每分钟完成的回答数也没有增加。数学辅导的反馈则恰恰相反：负载高时服务明显更快了。代码助手团队从未用过 n-gram，他们读到一篇论文称 n-gram 在代码任务上收益明显，于是追问当初为什么否决了该方案。现在由你来判断：一套配置能否同时服务这三款产品。

## Evidence

- [测试机器、模型、两种草稿方案以及四个数据集](evidence/the-test.txt)
- [8 并发下按数据集与方法统计的每输出词元耗时中位数](evidence/time-per-token-at-8-users.txt)
- [8 并发下按数据集统计的平均接受长度](evidence/acceptance-by-dataset.txt)
- [32 并发下按数据集与方法统计的每秒输出词元数](evidence/output-at-32-users.txt)
- [32 并发下 EAGLE3 的首词元时间与 NGRAM 的最差尾延迟](evidence/first-token-and-tail-at-32.txt)
- [random 数据集的构成，以及其他研究在真实提示词上的发现](evidence/what-random-means.txt)
- [在自有流量上需要对比的四项指标](evidence/the-check-on-your-traffic.txt)

## Questions

1. 在看数据表之前，先说明为什么单个基准数据集无法为三款不同的产品决定推测解码配置。
2. 从平均接受长度表来看，哪个数据集让草稿模型被接受的词元数最少？该流量中的什么特征解释了这一现象？
3. 在 32 并发下，EAGLE3 在哪些场景失去了输出吞吐量，除了吞吐量之外还付出了什么代价？
4. n-gram 方法在 random 数据集上没有收益。它在哪类流量上带来了收益，又对尾延迟产生了什么影响？
5. random 数据集是如何构造的，为什么它既掩盖了损失，也掩盖了收益？
6. 为三款产品分别给出一种配置，并说明生产流量上的哪项测量指标可以验证各自的方案。

## Walkthrough

1. **先看测试方法，再看结果。** 测试在单张 L4 上进行，时钟锁定在 900 MHz，每次运行前清空缓存，使用两个随机种子，设置 128 个输出词元并启用 ignore-eos。只有时钟中位数保持在 900 MHz 的运行才计入结果。测试使用四个数据集：random 集、ShareGPT、GSM8K 和代码集。因此，不同行之间的差异只来自数据集本身。
2. **查看 8 并发下的每词元耗时。** EAGLE3 在每个数据集上都降低了 TPOT 中位数：random 从 67.6 至 68.2 ms 降至 33.8 至 39.4 ms，ShareGPT 从 66.4 至 68.6 降至 39.5 至 43.1，GSM8K 从 65.5 降至 33.3 至 34.3，代码集从 65.9 至 66.4 降至 36.8。在这一负载下，所有场景都有收益。n-gram 则完全不同：在 random 和 ShareGPT 上，它比默认模式略慢，分别为 68.2 至 71.4 ms 和 69.5 至 72.4 ms；但在 GSM8K 上达到 54.6 至 55.0 ms，在代码集上达到 58.2 至 58.8 ms。n-gram 在 random 集上的结果是唯一无法迁移到真实场景的结论。
3. **查看接受长度。** EAGLE3 在 GSM8K 上每步平均提交 2.69 至 2.78 个词元，在 ShareGPT 上为 2.35 至 2.43 个。n-gram 在 GSM8K 上每步提交 1.44 至 1.46 个，而在 ShareGPT 上只有 1.22 至 1.25 个。聊天类回答很少重复提示词中的内容，因此从提示词复制的方案几乎找不到可复用片段，学习型草稿的猜测准确度也更低。数学推理和代码在结构上重复性更强，所以两种方法都能猜得更准。接受长度这一列几乎预示了后面每一列的结果。
4. **查看 32 并发下的输出吞吐量。** 在 random 上，EAGLE3 每秒输出 239 至 242 个词元，而默认模式为 250 至 254 个。在 ShareGPT 上为 277 至 283 对 281 至 288。在两个偏聊天的集合上，高负载下吞吐反而下降了。但在 GSM8K 上它达到 648 至 660 对 397，在代码集上达到 566 至 581 对 365 至 366。手册将其总结为：GSM8K 和代码集获得 1.6 倍吞吐，另外两个集合则没有额外吞吐收益。在满批（Full batch）运行时，每一个被拒绝的草稿词元都是在挤占其他用户的算力，因此只有接受率足够高时收益才能保留。
5. **查看首词元时间与尾延迟。** 在 32 并发下，EAGLE3 使 random 的首词元时间中位数从 3.2 至 3.5 s 升至 8.6 至 8.7 s，ShareGPT 则从 2.7 至 3.0 s 升至 5.7 至 7.0 s。手册的解释是：草稿模型占用了原本留给请求队列的缓冲池空间，导致新请求需要等待更久才能拿到槽位。这正是客服聊天的投诉所在。另一方面，32 并发下 n-gram 使 P99 ITL 升至 244 至 779 ms，而默认模式为 83 至 106 ms：平稳的中位数掩盖了更抖动的输出流。1 并发的默认运行因降频到 300 MHz 以下而被剔除，这一取舍是合理的。
6. **弄清 random 到底是什么。** random 数据集取自 ShareGPT 对话的第一轮，并将其截断或重复拼接成 512 个词元。它虽然是真实文本，却不代表任何产品的真实流量，而且截断再重复的提示词内部重复，也不同于数学推导回答中的结构化重复。手册引用的研究一致表明：合成提示词平均高估了 23% 的推测解码吞吐量，随着批大小增大，最优草稿长度会降到 1，而在长回答中平均接受长度会从大约 3.7 降至大约 1.5。
7. **执行手册中的核查步骤。** 用真实输出长度和 `--disable-ignore-eos` 对自有流量抽样，对比开启和关闭推测解码的表现。比较 `sglang:spec_accept_length` 记录的接受长度、总输出吞吐与每词元耗时中位数、P99 ITL 与 P99 TTFT，以及单独统计最长回答的接受长度（每次 `/generate` 响应的 `meta_info` 都会返回该信息）。

## Resolution

一套配置无法服务这三款产品，因为推测解码的收益本质上取决于流量特征，而不是引擎本身。对于数学辅导，继续开启 EAGLE3：32 并发下每秒输出 648 至 660 个词元，远高于默认的 397，8 并发下每词元耗时为 33.3 至 34.3 ms，优于默认的 65.5。对于代码助手，EAGLE3 是首选（32 并发下 566 至 581 对 365 至 366），若其 P99 ITL 仍符合产品目标，n-gram 也是一个成本更低的备选方案（8 并发下代码任务从 65.9 至 66.4 ms 降至 58.2 至 58.8 ms）。对于客服聊天，高峰时段应关闭 EAGLE3：32 并发在 ShareGPT 上不仅没有提升吞吐，还把首词元时间中位数从 2.7 至 3.0 s 拖慢到 5.7 至 7.0 s。如果聊天产品想保留 8 并发时的加速收益，就必须把单副本并发用户上限压低到缓冲池永远不会成为瓶颈的水平。

每款产品都需要用自身流量来确认配置：统计计数器给出的接受长度、中位数与 P99 ITL、P99 TTFT，以及最长回答的接受长度，并记录每组运行的 GPU 时钟频率。random 数据集应从决策工具降级为仅作冒烟测试使用。

## Wrong turns

- "EAGLE3 让每词元耗时减半，所以它对所有业务都有帮助。" 在 8 并发下它在所有数据集上确实如此；但在 32 并发的 ShareGPT 上，它只给出 277 至 283 个词元每秒（默认 281 至 288），首词元时间也从 2.7 至 3.0 s 升至 5.7 至 7.0 s。收益取决于负载和接受率。
- "n-gram 没带来收益，直接关掉工单。" 它只是在一个毫无可复制内容的合成数据集上没有收益。在 8 并发下，它把代码任务的每词元耗时从 65.9 至 66.4 ms 降到 58.2 至 58.8 ms，把 GSM8K 降到 54.6 至 55.0 ms。
- "random 集是真实文本，所以具有代表性。" 它只是把 ShareGPT 对话的第一轮截断或重复凑满 512 个词元。对学习型草稿来说它表现得像 ShareGPT，对 n-gram 来说则不代表任何真实模式。
- "把草稿深度调深来解决聊天的首词元延迟。" 首词元变慢是因为草稿模型占用了排队所需的缓冲池空间。更深的草稿只会占用更多池空间，而不是更少。
- "只看中位数就好，尾延迟自然会跟着变好。" 32 并发下 n-gram 把 P99 ITL 推高到 244 至 779 ms（默认仅 83 至 106 ms），而它的中位数在两个数据集上看起来依然正常。

## Generalize

任何依赖"猜对"才能提速的解码优化，其价值都取决于所猜测流量的特征。因此，基准测试必须使用上线后真正服务的流量、在真实服务的负载下运行，并把尾延迟与首词元时间同中位数一并上报。单个合成数据集只能给出参数空间中的一个孤立点，面向多款产品的决策必须逐一实测。

## Taught in

SGLang 手册在[推测解码章节](../../../manuals/sglang-101/sections/4-4-speculative-decoding.md#real-prompts-on-the-l4)中运行了这四个数据集，vLLM 手册则在 [EAGLE3 章节](../../../manuals/vllm-101/sections/4-1-speed-up-decode-with-eagle3.md)和 [n-gram 章节](../../../manuals/vllm-101/sections/4-2-use-n-gram-speculation-for-copy-heavy-work.md)分别说明了随机提示词收益的边界以及高复制比例场景的应用。
