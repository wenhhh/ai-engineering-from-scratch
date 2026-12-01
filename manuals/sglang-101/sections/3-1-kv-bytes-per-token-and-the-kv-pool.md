# KV 池与每 token 字节数

> SGLang 将每条运行中请求的每个 token 都存放在同一个固定槽位大小的池子里，因此模型每 token 占用的字节数决定了单张 GPU 能服务多少用户。

你租了一张 80 GB 显存的 GPU 来跑一个 80 亿参数模型。权重只占约 16 GB，大多数人都会觉得空间绰绰有余，能服务大量用户；可结果并发刚到几十个对话，服务器就开始排队，而 GPU 算力明明还有富余。挤满显存的并不是权重，而是每一个 token 对应的 key 和 value。

学完本节后，你能直接根据模型配置算出它的 KV 显存开销，在启动日志里核对同一个数字，并说明 SGLang 为什么按 token 数而不是 GB 来统计容量。

## 为什么需要 KV 缓存 {#s-kv-bytes-per-token-and-the-kv-pool-why-the-cache-exists}

**KV 缓存（KV cache）：** 将之前所有 token 在每一层算出的 key 和 value 保存下来，使 decode 阶段无需重复计算它们。每个 decode 步只生成 1 个新 token，但这个新 token 必须对之前的所有 token 做注意力计算。如果没有 KV 缓存，每生成一个新 token 就得把整段历史对话的 prefill 从头重算一遍。

因此 KV 缓存的体积随两个维度增长：单轮对话的长度，以及同时并发运行的对话数。除了模型权重之外，它是推理服务引擎中最大的显存开销来源。[第 2 部分](#p-2)讨论的每一项调度决策，本质上都是在管理这块显存。

## 计算公式与我们的第一组实测数字 {#s-kv-bytes-per-token-and-the-kv-pool-the-formula-and-our-first-measured-number}

对于采用标准多头注意力或分组查询注意力（GQA）的模型，单个 token 占用的字节数如下：

`2 × layers × KV heads × head dim × bytes per value`（即 2 × 层数 × KV 头数 × 每头维度 × 每值字节数）

其中的 2 代表 key 和 value 两份张量。**分组查询注意力（Grouped-query attention，GQA）：** 多个 query 头共享同一组 key 和 value 头，这也是现代模型里 KV 头数远少于注意力头数的原因。SGLang 在启动时会自动计算这一数值 {{code}}；在我们的 Mac 上，MLX 后端在日志最前面就打印出了它。

```listing
title: 启动时自动定容的 KV 池
source: capture/out/server-default.log
lang: text
note: 节选自默认采集配置的启动日志两行。
---
[2026-10-16 13:58:03] Auto-sized attention KV pool: sys_available=48.49 GB, mlx_limit=51.8 GB, mlx_used=0.31 GB, kv_budget=19.39 GB, bytes_per_slot=114688, pool_size=181574
…
[2026-10-16 13:58:08] MlxAttentionKVPool: 181575 slots x 28 layers x 8 heads x 128 dim, dtype=mlx.core.bfloat16, ~19859.8 MB
```

我们在 Qwen3-0.6B 上实测得到 `bytes_per_slot=114688`。第二行给出了全部乘数：28 层、8 个 KV 头、每头 128 维，以及 bfloat16（每个数值占 2 字节）。计算 2 × 28 × 8 × 128 × 2 正好等于 114,688 字节，即每 token 112 KiB。公式与日志精确到字节完全一致。

把同一套算术套用到公开模型配置上，可以得到以下开销：

| 模型 | 注意力机制 | 每 token 字节数（bf16） | 单卡分摊 |
|---|---|---|---|
| Qwen3-0.6B（实测采集） | GQA，28 层，8 个 KV 头 | 112 KiB | 单卡 112 KiB |
| Llama-3.1-8B | GQA，32 层，8 个 KV 头 | 128 KiB | 单卡 128 KiB |
| Llama-3.1-70B | GQA，80 层，8 个 KV 头 | 320 KiB | 8 路张量并行下单卡 40 KiB |
| DeepSeek-V3 | MLA，61 层，潜向量 512 加 64 | 68.6 KiB | 每张卡均为 68.6 KiB |

其中有两个结果往往出乎意料。第一，0.6B 模型每 token 的 KV 开销几乎和 8B 模型一样大——决定 KV 体积的是层数和 KV 头数，而不是参数总量；在 Llama-3.1-8B 上，一段 100,000 token 的对话就会占用 12.2 GiB 的 KV 显存，已经逼近模型权重本身。

**多头潜在注意力（MLA）：** DeepSeek 采用的注意力机制，它为每个 token 只存储一个压缩后的潜向量（latent），而不是为每个头分别存储 key 和 value。MLA 每 token 的总开销很小，但每个张量并行 rank 都必须存储完整的潜向量 {{code}}。因此靠增加张量并行 GPU 数量并不能扩大总 token 容量，[第 6.1 节](#s-tp-size-dp-size-and-attn-dp-size)会展示数据并行注意力如何解决这个问题。

```figure
id: fig-3-1
kind: structure
title: Qwen3-0.6B 中单个 token 的显存开销拆解
claim: Qwen3-0.6B 的单个 token 占用 114,688 字节，来自模型配置中五个数字的乘积。
caption: 从左向右阅读。每个方框对应启动日志中 bytes_per_slot 的一个乘数因子。数据取自 capture/out/server-default.log。
```

## 两张表，一个池 {#s-kv-bytes-per-token-and-the-kv-pool-two-tables-one-pool}

SGLang 将 KV 缓存保存在一个由固定大小槽位组成的物理池中，每个槽位存放一个 token。在物理池前方有两张表，各自负责不同的映射 {{code}}。

**ReqToTokenPool：** 一张“每条运行请求占一行、每个 token 位置占一列”的映射表，每个单元格里存放的是 KV 池中的槽位索引。第 0 行用作填充（padding），好让被填充的批次条目写入无害位置。

**TokenToKVPoolAllocator：** KV 槽位的空闲链表。请求需要空间时由它分配槽位索引，请求结束时再由它收回。出于同样的填充原因，0 号槽位也会被保留——这正是前面日志里 181,574 容量的池子实际分配了 181,575 个槽位的原因。

物理池存放真实的张量数据，注意力算子则通过请求在 `ReqToTokenPool` 中的那一行去索引读取 key 和 value。这一设计带来一个关键效应：两条共享前缀的请求可以把它们行内的前半部分指向同一批物理槽位，于是共享 token 在显存里只存一份。[第 3.3 节](#s-radixcache)会介绍负责查找这些共享槽位的基数树。

```figure
id: fig-3-1b
kind: structure
title: 请求行共同指向同一个槽位池
claim: 两条共享系统提示词的请求把前段行索引指向相同的 KV 槽位，因此前缀在显存中只保存一份。
caption: 从上到下阅读。上方每行是一个 ReqToTokenPool 表项，下方长条为 KV 池。机制取自 v0.5.22 源码，尺寸为示意。
```

## 缓存就是池子本身 {#s-kv-bytes-per-token-and-the-kv-pool-the-cache-is-the-pool}

SGLang 并没有单独设置前缀缓存的大小。SGLang 原论文将这一点定为核心设计选择：已缓存的 token 与正在运行的请求共用同一块显存池 {{paper}}。所谓已缓存的前缀，只是当前没有任何运行中请求对其加锁的 KV 数据。一旦新请求需要空间，SGLang 就会直接从同一个池子里驱逐那些无人加锁的前缀。

这也解释了为什么启动日志只报告一个数字 `max_total_num_tokens`，而不是两个。在我们的 Mac 上开启 `--mem-fraction-static 0.4` 时，这个数字是 181,574 个 token。该模型支持的最大上下文是 40,960 token，因此这个池子大约能同时装下 4 轮满长度对话，或约 180 轮 1,000 token 的对话。运行中的请求和缓存的前缀就在竞争这同一批槽位。

## 我们的建议：按 token 算容量，别按 GB 算 {#s-kv-bytes-per-token-and-the-kv-pool-our-position-count-tokens-not-gigabytes}

规划部署容量时应以 `max_total_num_tokens` 为准，而不要盯着空闲显存 GB 数。把典型上下文长度乘以你需要的并发数，再拿乘积和这个数字比较。只要乘积更大，调度器就会开始回退或排队请求，具体代价见[第 2.3 节](#s-admission-and-retraction)。

能改变这个数字的两个杠杆分别是[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)的显存比例参数，以及 KV 数据类型。`--kv-cache-dtype` 默认为 `auto`，除非权重检查点本身要求 FP8，否则沿用模型数据类型 {{code}}。开启 FP8 可直接将每 token 字节数减半。

一份一线生产报告展现了这个杠杆的威力：Cloudflare 报告称，启用 FP8 KV 后，Kimi K2.6 在显存中可容纳的总上下文从约 686,000 token 翻倍至约 137 万 token {{field Cloudflare 2026-08}}。同一份报告也测出低并发下每条请求的吞吐略有下降，但在 64 并发时 BF16 配置直接显存溢出，而 FP8 配置跑出了每秒 2,192 个 token。在该报告的场景里，FP8 KV 用极小的单请求速度换取了翻倍的用户容量。

我们自己的 FP8 实测同时把权重和 KV 缓存换成了 FP8，结果单用户速度反而更快。在 L4 上，1 用户并发时速率从 13.4 tok/s 升至 24.5 tok/s，详见[第 4.3 节](#s-quantization)。套用这项改动前，建议先阅读 [Cloudflare 博文](https://blog.cloudflare.com/smaller-faster-safer-models/)了解他们的精度校验方法。

互动页面 [Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=64) 把 L4 六颗 GDDR6 显存颗粒上的 KV 池画成了网格单元。打开这个链接即可看到 64 并发下的 BF16 运行：24,094 token 的池子只装得下 37 条 640-token 请求，其余 27 条都在排队；把权重和 KV 缓存切换成 FP8 后，池容量立刻扩充到 142,369 token。

## 实测时看什么指标 {#s-kv-bytes-per-token-and-the-kv-pool-what-to-measure}

- 读取日志中的 `bytes_per_slot` 并手动用公式验算，确认两者严丝合缝。
- 读取启动日志中的 `max_total_num_tokens`，除以你的典型上下文长度来估算真实并发上限。
- 盯紧调度器日志中的 `token usage`，它反映运行请求与缓存前缀合计占用了池子的多少比例。

如果你想深入理解比 SGLang 更底层的机制，[推理优化课程](phases/10-llms-from-scratch/12-inference-optimization)会带你从零手写一个 KV 缓存。

```takeaways
- 根据层数、KV 头数、头维度和数据类型算出每 token 的精确字节数。
- 将计算结果与启动日志里的 bytes_per_slot 逐字节核对。
- 用 max_total_num_tokens 按 token 数量规划并发容量，而不是按 GB 估算。
- 使用 MLA 的模型会在每个张量并行 rank 上复制完整 KV，加卡不会增加容量。
- 在增购 GPU 前先尝试 FP8 KV 缓存，并在自己的业务数据上做好精度验收。
```

Sources: python/sglang/srt/model_executor/pool_configurator.py (_compute_cell_size, calculate_pool_sizes), python/sglang/srt/mem_cache/memory_pool.py (ReqToTokenPool), python/sglang/srt/mem_cache/allocator/token.py (TokenToKVPoolAllocator), python/sglang/srt/hardware_backend/mlx/model_runner.py (_compute_pool_size), python/sglang/srt/arg_groups/fields/model.py (kv_cache_dtype)（v0.5.22）, capture/out/server-default.log, SGLang 论文 (arXiv 2312.07104), Cloudflare 2026-08-03 报告, capture/gpu/out-l4/server-load-default.log 与 capture/gpu/out-l4/server-load-fp8.log（L4 KV 池日志）。
