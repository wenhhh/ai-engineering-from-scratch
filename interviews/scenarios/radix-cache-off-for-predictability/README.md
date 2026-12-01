---
id: radix-cache-off-for-predictability
title: 为了可预测性而关闭基数缓存
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [debugging, screen, ml-breadth]
tags: [prefix-cache, radix-cache, ttft, shared-prefix, system-prompt]
minutes: 20
lessons: [phases/17-infrastructure-and-production/06-sglang-radixattention]
manuals: [sglang-101#s-radixcache, vllm-101#s-make-repeated-prompts-hit-the-prefix-cache, vllm-101#s-ref-lab-notes]
practice: []
cheatsheet: [sglang-serving]
related: [scenarios/prefix-cache-inflated-benchmark, scenarios/request-id-at-prompt-start, inference-serving/prefix-cache-order]
updated: 2026-11-03
system:
  version: SGLang 0.5.22, with vLLM 0.31.0 as the second engine
  model: Qwen/Qwen3-30B-A3B-Instruct-2507 on the GB10, and Qwen/Qwen3-8B on the L4
  hardware: one GB10 with 128 GB of unified memory, and one L4 with 24 GB of memory
source:
  - manuals/sglang-101/sections/3-3-radixcache.md
  - manuals/sglang-101/capture/gpu/out-gb10/bench-shared-prefix.txt
  - manuals/sglang-101/capture/gpu/out-gb10/no-radix-cache-bench-shared-prefix.txt
  - manuals/sglang-101/capture/gpu/out-l4/server-prefix-default.log
  - manuals/sglang-101/capture/gpu/out-l4/server-prefix-no-radix-cache.log
  - manuals/vllm-101/sections/3-2-make-repeated-prompts-hit-the-prefix-cache.md
  - manuals/vllm-101/sections/r-7-lab-notes.md
---

## Situation

经历过一次预热前缀缓存让高负载服务显得更快的基准测试事故后，平台团队定下了一条新规：生产环境与基准测试必须保持一致，因此所有 SGLang 服务启动时都加上 `--disable-radix-cache`，vLLM 副本启动时也加上 `--no-enable-prefix-caching`。该变更于周五正式上线。

周一，一家每次提问都会附上约两千词元系统提示词的助手应用客户反馈称，现在首词元响应需要好几秒（原本不到一秒），而且在相同用户数下，服务每分钟能回答的问题数量明显变少。平台团队回应说模型和硬件都没变，现在的数字才是“真实”水平。现在需要你来拍板定论。

## Evidence

- [共享前缀基准测试：四组各 16 条提示词，每组共用一个系统提示词](evidence/the-shared-prefix-workload.txt)
- [GB10 上开启基数缓存的共享前缀运行结果](evidence/gb10-with-the-cache.txt)
- [GB10 上加上 --disable-radix-cache 后的同一测试结果](evidence/gb10-without-the-cache.txt)
- [L4 上开启缓存时共享 2,048 词元的两条预填充日志](evidence/l4-prefill-with-the-cache.txt)
- [L4 上关闭缓存时共享 4,096 词元的两条预填充日志](evidence/l4-prefill-without-the-cache.txt)
- [另一款引擎上按共享长度开关缓存的对比测试](evidence/the-other-engine.txt)
- [L4 上 SGLang 按共享长度统计的对比表及频率说明](evidence/the-factor-and-its-caveat.txt)

## Questions

1. 前缀缓存改变了服务端执行的哪些工作，又有哪些工作保持不变？
2. 根据 GB10 上的两次运行结果，首词元时间与吞吐量分别变化了多少？哪一行数据证明两次请求的总工作量完全相同？
3. 查看 L4 的四条预填充日志行。`#new-token`、`#cached-token` 和 `#pending-token` 分别说明了两种配置下的什么情况？
4. 两款引擎都进行了测量。这种效应是某款引擎特有的吗？它的影响幅度如何随共享长度变化？
5. 这项策略原本想获得可预测的性能数字。哪种改进方案既能达成可预测性，又不必付出这份性能代价？

## Walkthrough

1. **弄清缓存到底省下了什么。** 基数树索引了服务见过的每段提示词的键值（KV）条目。新请求会复用最长匹配前缀，仅对之后的新增词元做预填充。解码阶段的工作量保持不变，因此缓存命中省下的只是预填充时间，别无其他。每次请求都重复同一份系统提示词正是它的最佳用武之地：整个共享部分都可以直接从树中复用。
2. **查看工作负载设置。** 测试套件运行了引擎自带的共享前缀基准测试：四组各 16 条提示词，每组一个 2,048 词元的系统提示词，每条提示词附带 128 词元的问题，并发上限为八个请求。第二台服务实例启动时关闭了缓存。
3. **对比 GB10 上的两次运行。** 两次运行均报告 64 个请求共输入 146646 个词元，说明客户端请求的工作量完全一致。开启缓存时耗时 28.97 s，输出吞吐为每秒 141.38 个词元，首词元时间（TTFT）中位数为 690.96 ms。关闭后耗时涨到 50.26 s，输出吞吐跌至 81.49，TTFT 中位数飙升至 2542.06 ms，P99 从 2051.54 ms 升至 3304.86 ms。输入吞吐量也印证了这一点：开启树缓存时每秒 5061.63 词元，关闭后只有 2917.46。客户投诉的两点（首词元变慢、每分钟回答数变少）全都在这组对比中得到了印证。
4. **查看 L4 的预填充日志。** 开启缓存且共享 2,048 词元时，一个批次只预填充了 405 个新词元、从缓存取用了 12952 个，下一批预填充 546 个新词元、缓存命中 17269 个。而关闭缓存且共享 4,096 词元时，每个批次都必须全量预填充 4096 个新词元且缓存命中为 0，同时还有 5527 个词元挂在队列里等待下一个分块。每个请求都要按预填充块大小把整段提示词重算一遍，其他请求只能干等。
5. **核对另一款引擎。** 在 L4 上测试 vLLM 时，开启缓存能在所有共享长度下把首词元中位数稳定在 400 ms 左右（408、488、396、410 和 375 ms）。关闭后首词元耗时随共享长度急剧膨胀：392、753、1,213、2,550 直至 13,353 ms，输出吞吐也从每秒 113.6 词元跌至 19.6。手册提醒需谨慎看待最后两行，因为 GPU 在那里出现了热降频，并指出 1,024 词元那一行是干净对照：开启缓存后首词元快了约三倍，输出吞吐高出 50%。两款引擎呈现完全相同的规律，且收益随共享长度增大而放大。
6. **界定放大倍数边界。** SGLang 在 L4 上的表格在 4,096 共享词元处显示 479 ms 对比 14,706 ms，即 30.7 倍的首词元差距与 4.3 倍吞吐差距。不过关闭缓存那次运行频率掉到了 930 MHz（开启时为 1,440 MHz），且 62% 的采样出现了降频标记，因此手册将这两个倍数视为上限，并指出 35% 的频率差距并不足以解释 30 倍的落差。想要可信的定量幅度，直接看不存在频率差异的 GB10 对照组即可。

## Resolution

是这条策略直接引发了故障。当初让基准测试失真的从来不是缓存本身，而是测试方法：套件在同一个服务实例上复用同一种子，且轮次间从未刷新缓存。把缓存从生产环境拿掉，等于拿掉了客户流量赖以成立的省算力机制。在 GB10 上，同样处理 146646 个输入词元的共享前缀负载，TTFT 中位数从 690.96 ms 退化到 2542.06 ms，输出速率从每秒 141.38 词元跌到 81.49。

修复方案是在两款引擎上重新开启缓存，并依靠测试规程来获得可预测的基准数字：每次对比运行前刷新缓存、每轮更换新随机种子，并在结果旁标明缓存命中词元数。上线后的验证依据是预填充日志中的 `#cached-token` 应覆盖绝大部分共享提示词，且客户流量的 TTFT 中位数回落到接近开启缓存时的水平。只保留手册提到的唯一例外：仅在排查错误输出是否由复用 KV 引起时临时关闭缓存做验证，且在此之前应先尝试 `--kv-canary log`。

## Wrong turns

- "缓存让基准测试失真，所以生产环境也不该留着它。" 基准测试失真是因为在未刷新缓存的情况下重复发送相同提示词。而生产环境中的缓存服务的正是现实中确实会不断重复的请求，客户的系统提示词恰恰如此。
- "受影响的只有首词元时间，吞吐量不会变。" 在 GB10 上，输出速率从每秒 141.38 词元跌到 81.49，总耗时从 28.97 s 延长到 50.26 s。被迫重复计算的预填充工作会抢占原本可用于解码的步骤。
- "这是 SGLang 特有的细节问题。" 在同一张卡上测试另一款引擎时，1,024 共享词元下首词元从 396 涨到 1,213 ms，4,096 词元下从 375 涨到 13,353 ms。
- "让客户改短他们的系统提示词。" 系统提示词是客户产品的组成部分。用服务端本身消除重复计算的功能成本低得多，况且手册实测表明，在没有任何共享内容时开启缓存也没有额外开销。
- "还是保持关闭，万一复用 KV 算错结果呢。" 手册只接受在排查该问题时临时关闭做测试，而且即便如此也建议先开 `--kv-canary log` 排查，仅在测试窗口关闭缓存。

## Generalize

测量伪影应当在测量方法上解决，而不该通过阉割系统功能来回避。当缓存或其他状态会在多次基准测试之间延续时，在测试轮次间重置并记录该状态，绝不要把生产环境中本就依赖的优化机制一并砍掉。在动手修改任何旨在节省算力的默认开关之前，先测量真实流量中的重复模式，算出这个默认开关到底为你省下了多少工作量。

## Taught in

SGLang 手册在[基数缓存章节](../../../manuals/sglang-101/sections/3-3-radixcache.md#the-same-test-on-a-24-gb-l4)测量了这组对比数据，vLLM 手册在[前缀缓存章节](../../../manuals/vllm-101/sections/3-2-make-repeated-prompts-hit-the-prefix-cache.md)测出了另一款引擎的同样规律（完整表格见[实验记录](../../../manuals/vllm-101/sections/r-7-lab-notes.md)），而[RadixAttention 课程](../../../phases/17-infrastructure-and-production/06-sglang-radixattention/docs/en.md)则从零构建了这棵基数树并分析了它的适用与失效边界。
