---
id: request-id-at-prompt-start
title: 放在提示词开头的请求 ID
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, applied-ai-engineer, agentic-ai-engineer]
rounds: [debugging, ml-depth]
tags: [prefix-cache, prompt-layout, radix-cache, cached-tokens, ttft]
minutes: 15
lessons: [phases/17-infrastructure-and-production/06-sglang-radixattention]
manuals: [sglang-101#s-prefix-friendly-prompts, sglang-101#s-radixcache, vllm-101#s-make-repeated-prompts-hit-the-prefix-cache]
practice: []
cheatsheet: [sglang-serving]
related: [scenarios/prefix-cache-inflated-benchmark, inference-serving/prefix-cache-order]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory, and a GB10 as the second machine
source:
  - manuals/sglang-101/capture/gpu/out-l4/cache-experiment.txt
  - manuals/sglang-101/capture/gpu/out-l4/server-default.log
  - manuals/sglang-101/capture/gpu/out-gb10/cache-experiment.txt
  - manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md
---

## Situation

一个智能体产品把所有请求都经过中继层转发。为了做链路追踪，中继层在每次调用时都会往系统提示词的第一行插入一行 `Request id <hex>.`，并且每次换一个新值。系统提示词本身长达 2,999 个词元且从不变化。团队在单张 L4 上用 SGLang 服务 `Qwen/Qwen3-8B`，并开启了 `--enable-cache-report`。

用户反馈说每一轮对话的首词元都要等大约两秒，哪怕把刚才的问题原样重问一遍也一样。团队把显存比例翻倍、换了淘汰策略，还打开了分层缓存，但首词元耗时纹丝不动。指标端点显示的缓存命中率接近于零。

## Evidence

- [系统提示词以请求 ID 开头的五个请求](evidence/id-at-start.txt)
- [使用稳定系统提示词的相同五个请求](evidence/stable-prompt.txt)
- [把同一请求 ID 挪到系统提示词末尾的结果](evidence/id-at-end.txt)
- [三种提示词形态经过时的调度器日志](evidence/scheduler-view.txt)
- [在配备更大模型的 GB10 上复现同一实验的摘要](evidence/second-machine.txt)

## Questions

1. 第一份证据列出了五个请求。`cached_tokens` 计数说明匹配是在哪里停下来的？
2. 基数树是如何匹配提示词的？为什么在第一处差异之后什么都无法再匹配？
3. 在第三份证据里，ID 被放到了提示词最后。先不看日志预测一下缓存命中词元数，再解释差异原因。
4. 在一台运行中的服务器上，哪三个位置能用来确认缓存命中还是未命中（按从最贴近请求到最全局的顺序排列）？
5. 团队最先调整了缓存层级和淘汰策略。为什么这些配置全都没用，修改提示词和调整服务端参数又该按什么顺序进行？

## Walkthrough

逐个字段阅读第一份证据。每个请求大约发送 3,030 个提示词词元，而服务端报告的 `cached_tokens` 只有 3 或 6。每一轮的首词元耗时都在 2,159.2 到 2,171.2 ms 之间。也就是说每次请求都在全量重算系统提示词的预填充，缓存唯一能找到的只是随机十六进制字符前面那几个固定词元。

第二份证据是对照组。用完全稳定的系统提示词问同一批问题时，从第二轮开始就报告了 2,999 词元中命中 2,998 个缓存词元，首词元仅需 80.7 到 85.1 ms。第一轮因为刚填充缓存，显示 3 个缓存词元和 2,143.9 ms。这证明只要前缀能匹配上，这台服务器和模型就能快上大约二十五倍。

第三份证据把同一个随机 ID 挪到了系统提示词的末尾。缓存命中词元数立刻回升到 2,983 至 2,987 个，首词元降到 93.1 至 99.7 ms。三种形态包含的词元几乎一模一样，唯一变的只是顺序。基数树从第一个词元开始逐个比对，一遇到差异就停下来。差异之后的任何词元都不可能命中缓存，因为后面每个词元的注意力数值都依赖于前面所有词元。如果强行复用后面的词元，模型就会算出错误结果。

调度器日志从服务端视角印证了同一件事。稳定提示词轮次日志打印 `#cached-token: 2998` 与 1 个新词元；随后 ID 置顶的五个预填充批次每批都要算 3,025 到 3,029 个新词元，仅命中 3 或 6 个缓存词元；再之后 ID 置尾的轮次只算 45 到 50 个新词元，命中 2,983 到 2,987 个缓存词元。最后一份证据在配备混合专家模型的 GB10 上重复了实验：绝对耗时变成了 632.2 ms 对比 44.75 ms，而缓存词元数完全一致，依然是 6 对比 2,998。

## Resolution

中继层把一个每次都在变的追踪值放进了所有请求唯一共享的那部分提示词的开头。一处修改就解决了问题：把追踪 ID 移出系统提示词、改走请求元数据，或者把它放到提示词末尾。在 L4 上的实测中，把 ID 从开头挪到末尾后，首词元时间中位数从 2,161.4 ms 降到 98.2 ms，约 3,030 个输入词元中的缓存命中词元数中位数从 6 跃升至 2,986。

从三个位置验证修复效果：启动服务时开启 `--enable-cache-report`，读取每次响应 `usage` 区块中的 `cached_tokens`；读取调度器日志每条 `Prefill batch` 行上的 `#cached-token`；从 `/metrics` 端点读取 `sglang:cache_hit_rate`（在 vLLM 上则读取 `vllm:prefix_cache_hits_total` 与 `vllm:prefix_cache_queries_total`）。团队最初调整的那批缓存参数本来就找错了方向，因为前缀从头就不一致时，没有任何淘汰策略或内存层级能让它命中。

## Wrong turns

- "调高显存比例让缓存多装一点。" 缓存池根本没满。未命中是因为提示词顺序被破坏，扩大缓存池只会腾出更多依然无人能命中的空块。
- "开启分层缓存。" 宿主机内存层接住的是被淘汰出去的前缀，而这里根本没有任何前缀被淘汰，打从一开始就没匹配上。
- "命中率低是因为用户的问题每次都不一样。" 用户问题只是 2,999 词元系统提示词后面那大约 30 个词元。问题变化只会多花大约 30 词元的预填充，绝不会花掉 2,999 个。
- "对系统提示词做哈希并按哈希路由。" 路由只在多台服务器分流时起作用，但这里只有一台服务器，而且提示词在路由介入前就已经每次都不一样了。

## Generalize

把提示词布局当成服务系统架构的一部分来设计。把永不变化的内容放最前面，按会话变化的内容放中间，每次请求都变的内容放最后面。绝不要把请求 ID、时间戳、哈希值或随机种子塞进系统提示词开头，同时保持工具定义与 JSON 键顺序固定不变。在动手修改任何缓存服务端参数前，先读取真实请求上的缓存命中词元数：调整提示词结构往往能救回服务端参数无论如何都救不回来的命中率。

## Taught in

SGLang 手册在[前缀友好提示词章节](../../../manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md)实测了这三种提示词形态并在[基数缓存章节](../../../manuals/sglang-101/sections/3-3-radixcache.md)解析了树结构，vLLM 手册在[前缀缓存章节](../../../manuals/vllm-101/sections/3-2-make-repeated-prompts-hit-the-prefix-cache.md)给出了相同原则，而[RadixAttention 课程](../../../phases/17-infrastructure-and-production/06-sglang-radixattention/docs/en.md)则从零构建了整套机制。
