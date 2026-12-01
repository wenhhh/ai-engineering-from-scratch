---
id: prefix-cache-order
title: 提示词开头的 ID 如何摧毁缓存命中
card: inference-serving
kind: debug
level: 2
roles: [inference-engineer, applied-ai-engineer, agentic-ai-engineer]
rounds: [debugging, ml-depth]
tags: [prefix-cache, kv-cache, ttft, prompt-layout]
minutes: 8
lessons: [phases/17-infrastructure-and-production/06-sglang-radixattention]
manuals: [sglang-101#s-prefix-friendly-prompts, vllm-101#s-make-repeated-prompts-hit-the-prefix-cache]
practice: []
cheatsheet: [sglang-serving, serving-engines-compared]
related: [scenarios/prefix-cache-inflated-benchmark]
updated: 2026-11-03
---

发往你服务的每个请求都以同一段长系统提示词开头，而且前缀缓存默认也是开启的。但服务器报告的已缓存词元几乎为零，首词元延迟也很高。上周有位队友为了做链路追踪，在系统提示词最前面加上了请求 ID。究竟发生了什么，你应该修改什么？

## Short answer

前缀缓存从提示词的第一个词元开始往后逐个匹配，并在遇到第一个不同词元时立刻停止。在最前面放一个每次都变的 ID 会让后面所有词元全部失效，迫使服务器每次都重新计算整段提示词。请把永远不变的内容挪到最前面，把 ID 放到不变内容之后，然后用服务器输出的已缓存词元计数器来验证修复效果。

## Full answer

### 为什么位置至关重要

每个词元的注意力数值都依赖于排在它前面的所有词元。因此只有当前面的完整前缀完全一致时，缓存才能复用后续词元。SGLang 的基数树（Radix Tree）从第一个词元起逐个比对，遇到第一处差异就停止。vLLM 则以 16 词元块为单位执行同样的前缀匹配，只缓存写满的块，并在第一个不同的块处停止。

### 这造成了多大的开销

SGLang 手册用同一段 2,999 个词元的系统提示词实测了三种排版布局：

| 布局方式 | 中位 TTFT | 中位已缓存词元数 |
|---|---|---|
| 每次完全相同的提示词 | 45.1 ms | 2998.0 |
| 在最前面放随机 ID | 1255.3 ms | 5 |
| 把同一 ID 放到末尾 | 88.2 ms | 2985 |

把 ID 放在开头时，只有随机数字之前的 5 个词元命中了缓存，首词元耗时直接慢了 28 倍。把 ID 挪到末尾后，额外开销只有 43 毫秒。

### 修复方法

1. 把永远不变的内容放在最前面：系统提示词、固定顺序的工具定义以及固定指令。
2. 把很少变化的内容放在中间：例如单个会话的参考文档。
3. 把每次请求都在变的内容放在最后面：用户提问、当前时间以及请求 ID。
4. 尽量把链路追踪 ID 放在 HTTP 请求头或元字段里，不要放进提示词文本。

同时检查对话模板。有些模板会默认把当天日期写进系统提示词。

### 如何验证命中

在 vLLM 上，从 `/metrics` 读取 `vllm:prefix_cache_hits` 和 `vllm:prefix_cache_queries`，两者相除就是命中率。在 SGLang 上，使用 `--enable-cache-report` 启动服务器并查看每次响应中的 `usage.prompt_tokens_details.cached_tokens`。排版正确的请求在第一次预热之后，几乎所有提示词词元都会显示为已缓存。

## Follow-ups

- **Level 2:** 调整布局后命中率依然很低，下一个该排查什么原因？ Expected: 缓存池已满，因为缓存只会在没有运行请求急需显存时才保留旧块。
- **Level 2:** 在一次对话请求中，把变化的内容放在哪里开销最低？ Expected: 放在最新的一条消息里，因为对话模板把它排在最后，只需要重新计算这一条消息即可。
- **Level 3:** 两个租户发送了完全相同的系统提示词。这会带来什么风险，vLLM 里有什么控制手段？ Expected: 一个租户可以通过响应时间差探测出另一个租户发送的内容。为每个租户传入不同的 `cache_salt`，使不同租户的请求绝不共享缓存块。
- **Level 3:** 某团队调遍了缓存层级和驱逐策略，命中率还是纹丝不动。你最先检查哪里？ Expected: 检查实际传入引擎的提示词文本，看开头附近是否夹带了随机哈希或时间戳这类每次请求都在变的字段。

## Wrong answers

- "给缓存分配更多显存。" 更大的缓存池确实能留住更多块，但从最前面几个词元就不一样的提示词根本找不到任何块可以复用。
- "缓存会自动匹配提示词中任意位置的最长公共片段。" 缓存只能从第一个词元起连续匹配，差异点之后的公共部分永远无法命中。
- "打开分层缓存。" 第二层内存缓存只是存放更多历史前缀，同样无法匹配每次请求开头都在变化的前缀。

## Taught in

[对前缀友好的提示词章节](../../../manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md)实测了三种布局差异，[vLLM 前缀缓存章节](../../../manuals/vllm-101/sections/3-2-make-repeated-prompts-hit-the-prefix-cache.md)列出了监控计数器，[RadixAttention 课程](../../../phases/17-infrastructure-and-production/06-sglang-radixattention/)从零构建了基数树。
