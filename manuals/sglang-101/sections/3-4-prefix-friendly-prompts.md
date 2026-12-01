# 缓存友好的提示词设计

> 前缀缓存从第一个 token 开始逐个比对，因此越靠前出现一个变动 token，造成的重算代价就越可能超出服务器端调优所能挽回的极限。

一支团队在八张 GPU 上部署 DeepSeek-V4 处理长对话智能体会话，并开启了分层缓存。可监控面板显示，那些重复了 100,000 token 历史记录的请求依然打出 `#cached-token: 0`。他们反复调整缓存层级和写入策略，命中率却纹丝不动。直到后来他们才查明：是中转代理往每条请求的系统提示词里塞进了一个随机哈希。

学完本节后，你在发送请求前就能预判哪些提示词能命中前缀缓存，并能结合 `cached_tokens`、调度器日志和 `/metrics` 验证实际命中率。

## 对比实验：同一个标识符放在三个位置 {#s-prefix-friendly-prompts-the-experiment-one-identifier-three-places}

采集套件发送了一段 2,999-token 的系统提示词和一条简短提问，并以三种格式各发送五次。服务器开启了 `--enable-cache-report`，因此每次响应都会向客户端报告缓存命中 token 数；测试前套件先发了两条预热请求。

- **稳定版（Stable）：** 每次发送完全相同的系统提示词。
- **开头加 ID（ID at start）：** 系统提示词开头插入 `Request id <random hex>.`，每次请求换一个随机值。
- **结尾加 ID（ID at end）：** 同样的随机 ID 放到系统提示词末尾。

```listing
title: 缓存对比实验汇总结果
source: capture/out/cache-experiment.txt
lang: json
note: 节选三条汇总行，省略上方十五条逐请求明细。稳定版剔除了用于填充缓存的首轮请求。
---
…
{"summary": "stable-system-prompt", "median_ttft_ms": 45.1, "min_ttft_ms": 34.0, "max_ttft_ms": 62.5, "median_cached_tokens": 2998.0, "prompt_tokens": 2999}
{"summary": "id-at-start", "median_ttft_ms": 1255.3, "min_ttft_ms": 1102.6, "max_ttft_ms": 2197.3, "median_cached_tokens": 5, "prompt_tokens": 3034}
{"summary": "id-at-end", "median_ttft_ms": 88.2, "min_ttft_ms": 83.7, "max_ttft_ms": 118.1, "median_cached_tokens": 2985, "prompt_tokens": 3028}
```

我们实测把 ID 放在开头时，首 token 等待时间拉长到了 28 倍：1,255 ms 对比 45 ms。该组运行在我们的 Mac 上（4-bit MLX 的 Qwen3-0.6B）。延迟倍数取决于具体硬件的 prefill 速度，但未命中缓存的 token 数量与硬件无关。

把同一个 ID 放到结尾，只比稳定版多花 43 ms。三种写法的 token 内容几乎一模一样，唯一不同的只有排列顺序。

缓存 token 计数直接解释了耗时差异：稳定版复用了 2,999 个 token 中的 2,998 个——这正是[第 3.3 节](#s-radixcache)提到的复用上限；开头加 ID 的版本只匹配了随机十六进制字符串前面的头 5 个 token，变动点之后的每一个 token 都会在基数树里走向另一条分支，哪怕其余数千个 token 完全相同也无法复用。

```figure
id: fig-3-4
kind: comparison
title: 同一批 token 的三种排列顺序
claim: 在提示词开头放置随机 ID 导致约 3,027 个 token 未命中缓存，而把同一个 ID 放到结尾只损失约 45 个 token。
caption: 每条色带从左向右对应提示词中的 token。绿色为从缓存复用，梅红色为 prefill 新计算。数据取自 capture/out/cache-experiment.txt。
```

## 为什么顺序决定一切 {#s-prefix-friendly-prompts-why-the-order-matters}

基数树从第一个 token 起逐一比对，一旦遇到第一个差异点就立刻停止。差异点之后的任何内容都不可能命中，因为后续每个 token 的注意力数值都依赖于前面的所有 token——若强行复用后续缓存，返回的结果一定是错的。因此，前缀缓存按设计必须是精确匹配，而这份严谨也让它对前部改动毫不留情。

同样的规律适用于聊天请求的每一个组成部分。聊天模板会按固定顺序把消息拼接成一条 token 序列：系统提示词、工具列表、历史对话轮次、最新消息。系统提示词一改，后面全部失效；只有最新消息改动，则只会重算最新消息。

## 真实事故 {#s-prefix-friendly-prompts-the-incident}

开篇故事出自 Issue #35129 {{issue #35129}}。报告者最终查出三个叠加在一起的问题：

1. 中转代理向每条请求插入了按会话随机生成的 `cch=` 哈希以及轮转变化的系统消息；移除它们后，引擎缓存命中率立刻从 66.8% 跃升至 94.4%。
2. 客户端把任务列表快照写在了系统提示词末尾，导致每次任务状态更新都在篡改系统提示词，使其后方超过 100,000 token 的历史上下文全部失效。
3. 分层缓存从主机往 GPU 回载数据时找不到空闲槽位，被迫驱逐其他会话的前缀；报告者统计到 250,000 次驱逐调用，而成功回载仅 376 次。

第一步修复改的是提示词本身。如果不拿掉那个哈希，[第 3.5 节](#s-eviction-policies-and-hicache)里的任何服务器参数都救不回损失掉的那 27.6 个百分点。

## 我们的建议：调服务器前先理顺提示词结构 {#s-prefix-friendly-prompts-our-position-fix-prompts-before-you-tune-the-server}

把提示词布局看作服务系统架构的一部分。改动任何缓存标志之前，先拿下面几条规则核对你的真实请求：

- 把永远不变的内容放最前面：先是系统提示词，紧接着按固定顺序排列的工具列表。
- 把按会话变化的内容放在中间，把每次请求都会变化的内容放到最后。
- 绝对不要把时间戳、请求 ID、会话哈希或随机采样种子塞进系统提示词里；将它们放在请求元数据中，或者放到最末尾。
- 保持工具和函数定义的顺序稳定不变。只要 JSON 对象的键顺序发生改变，就会变成一段截然不同的 token 序列。
- 对话只做追加。不要回头改写或总结早先的对话轮次，除非你明确接受整段历史重新执行 prefill。

还有两个服务端设置会造成看似“提示词没写好”的缓存失效：如果某条请求要求从位置 `k` 开始返回 prompt logprobs，它最多只能复用前 `k` 个 token {{code}}；此外，不同的 LoRA 适配器之间永远不会共享树节点，哪怕输入 token 完全相同，因为适配器标识也是基数树键的一部分 {{code}}。

路由同样可能破坏复用。在多机集群中，不管提示词写得多工整，只要请求被转发到一台没有它前缀缓存的服务器上就会直接未命中。Jarvislabs 报告称，仅仅把同一段对话粘性路由到同一台服务器，就让命中率从 64.7% 升到了 92.1% {{field Jarvislabs 2026-08}}。[第 6.4 节](#s-sgl-model-gateway)会展示网关如何按前缀做路由。

## 如何证明缓存命中 {#s-prefix-friendly-prompts-how-to-prove-a-hit}

按“离请求最近到最宏观”的顺序使用三种观测手段：

1. **看响应体。** 启动服务器时加上 `--enable-cache-report`（默认关闭 {{code}}），OpenAI 响应的 usage 块就会包含 `cached_tokens`；原生 `/generate` 接口即便不开此参数也会在 `meta_info` 中返回 `cached_tokens`。
2. **看调度器日志。** 每一行 `Prefill batch` 日志都会报告 `#new-token` 和 `#cached-token`。
3. **看监控指标。** `/metrics` 导出了反映近期 prefill 批次命中情况的指标 `sglang:cache_hit_rate`。跑完[第 3.3 节](#s-radixcache)的共享前缀测试后，我们的服务器报出 0.94，而开启 `--disable-radix-cache` 的服务器报出 0.0。

```listing
title: 调度器视角下的三种提示词格式
source: capture/out/server-default.log
lang: text
note: 按采集套件发送顺序展示三种格式各一行日志，省略其余十二行。
---
[2026-10-16 13:58:12] Prefill batch, #new-seq: 1, #new-token: 1, #cached-token: 2998, token usage: 0.02, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 7.09
…
[2026-10-16 13:58:14] Prefill batch, #new-seq: 1, #new-token: 3031, #cached-token: 3, token usage: 0.02, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 1937.91
…
[2026-10-16 13:58:20] Prefill batch, #new-seq: 1, #new-token: 45, #cached-token: 2983, token usage: 0.02, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 225.19
```

[提示词缓存课程](phases/11-llm-engineering/15-prompt-caching)和[缓存与成本课程](phases/11-llm-engineering/11-caching-cost)也展示了托管模型 API 上的同一规律——那些 API 对命中缓存的输入 token 同样给出更低的计费单价。

```takeaways
- 在每条提示词中，固定内容放最前，单次请求变动内容放最后。
- 不要把请求 ID、时间戳和随机哈希放进系统提示词。
- 保持工具定义和 JSON 键顺序严格稳定。
- 开启 --enable-cache-report，在响应里直接读取 cached_tokens。
- 如果提示词很稳定但命中率依然偏低，重点排查多机路由。
```

Sources: python/sglang/srt/mem_cache/radix_cache.py (RadixKey, match_prefix), python/sglang/srt/managers/schedule_batch.py (_compute_max_prefix_len), python/sglang/srt/arg_groups/fields/serving.py (enable_cache_report), python/sglang/srt/entrypoints/openai/serving_chat.py（v0.5.22）, capture/out/cache-experiment.txt, capture/out/server-default.log, capture/out/generate.txt, capture/out/metrics.txt, capture/out/no-radix-cache-metrics.txt, issue #35129, Jarvislabs 2026-08-26 报告。
