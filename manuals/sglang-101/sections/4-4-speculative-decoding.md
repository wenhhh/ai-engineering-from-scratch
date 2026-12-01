# --speculative-algorithm 与投机采样

> 投机采样消耗 GPU 空闲算力在单步内一次提交多个 token，因此能压低低负载下的延迟，但当 GPU 本身已经打满时反而可能拉低吞吐。

一位用户在 A6000 上为 Llama-3.1-8B 开启了 EAGLE-3 并跑了两组测试：批大小为 1 时，输出速度从 42.0 飙升至 92.5 tok/s，快了一倍以上；可到了 20 并发时，输出从 217.8 跌到了 164.4 tok/s，慢了四分之一。这两组数字都出自 issue #5274，而且都真实可信。维护者直接回复：投机采样面向的是小批量场景，而不是高并发压测 {{issue #5274}}。

学完本节后，你能讲清草稿（draft）、验证（verify）与接受长度（acceptance length），读懂 SGLang 自动选出的默认参数，找到投机采样暗中设下的并发上限，并判断它适合用在哪些场景。

## 代价：decode 每次只能吐出一个 token {#s-speculative-decoding-the-cost-decode-is-one-token-at-a-time}

常规 decode 每步只为每条请求提交 1 个 token，而且下一步必须等这个 token 算出来才能当作输入。在批大小为 1 时，每一步都要把模型权重全部读一遍，却只为了算出 1 个 token——此时 GPU 有大量算力闲着，真正的瓶颈是显存读取流量。提高批大小可以让别的请求把这些闲置算力填满。

投机采样的思路则是用“猜测”来填满这些闲置算力。**草稿模型（Draft model）：** 一个很小的辅助模型，或是直接挂在目标模型上的轻量预测头，用来以极低代价连续猜出接下来几个 token。**验证前向（Verify pass）：** 让目标模型一口气对所有猜出的草稿 token 并行执行一次前向传播，接受与目标模型自身输出完全吻合的最长前缀，并额外附赠一个目标模型自己采样出的新 token。

**接受长度（Acceptance length）：** 每次验证前向平均最终提交的 token 数量，即被接受的草稿 token 数加上那个附赠 token。接受长度为 3，意味着目标模型只需跑一次前向传播就能提交 3 个 token。

## SGLang 中的单步执行流程 {#s-speculative-decoding-one-step-in-sglang}

```figure
id: fig-4-6
kind: sequence
title: steps=3、topk=1、草稿 token 数为 4 时的单次 EAGLE 步骤
claim: 单次 EAGLE 步骤先连续起草一条 token 链，再用目标模型一次前向统一验证，最后提交被接受的前缀外加一个附赠 token。
caption: 从上往下阅读。图中数字遵循 v0.5.22 大多数模型的默认配置 (3, 1, 4)。绿色 token 表示被接受，玫红色 token 表示被拒绝。逻辑取自 v0.5.22 的 EAGLEWorkerV2.forward_batch_generation。
```

1. **草稿（Draft）。** 草稿模型连续执行 `--speculative-num-steps` 步。当 `--speculative-eagle-topk` 大于 1 时，每步会在每个节点保留多个候选 token，长成一棵草稿树；树构造器会挑出最优的 `--speculative-num-draft-tokens` 个节点并生成树状注意力掩码。
2. **验证（Verify）。** 目标模型带着这组树状掩码，以 `TARGET_VERIFY` 模式一次性前向跑完所有草稿 token。对贪心请求，它保留最长的完全匹配路径；对带温度的采样请求，它结合 temperature、top-k 与 top-p 逐个比对概率分布。
3. **草稿扩展（Draft extend）。** 草稿模型以 `DRAFT_EXTEND_V2` 模式读入本次被接受的 token，使其自身的 KV 缓存与目标模型对齐，准备好迎接下一步。

接受阈值 `--speculative-accept-threshold-single` 和 `--speculative-accept-threshold-acc` 的默认值均为 1.0。在默认阈值下，贪心请求生成的序列与关闭投机采样时完全一致。

## 支持的算法与默认形态 {#s-speculative-decoding-the-algorithms-and-the-defaults}

`--speculative-algorithm` 接受 `EAGLE`、`EAGLE3`、`NEXTN`、`STANDALONE`、`NGRAM`、`DFLASH`、`DSPARK` 和 `UNO`。其中 `NEXTN` 是 `EAGLE` 的别名。对于 DeepSeek V3 等权重检查点中自带多 token 预测（MTP）层的模型，SGLang 会自动把草稿模型路径设为目标模型路径。`NGRAM` 则完全不需要任何草稿模型，而是直接在已经见过的历史文本里检索重复的 token 片段作为草稿。

启用 `NGRAM` 时，SGLang 会自动关闭混合分块预填充 {{code}}。v0.5.22 的文档页同时声称 `NGRAM` 会关闭重叠调度且仅支持 CUDA；但 v0.5.22 实际代码同时支持 CUDA、CPU 和 XPU，并且只在 CPU 上才关闭重叠调度 {{code}}。通过 `GET /server_info` 查看 `disable_overlap_schedule` 字段，即可知道你的服务器到底有没有关重叠。对比 `NGRAM` 与无投机采样时，务必确保两者运行在相同的重叠调度配置下。

如果你没有手动指定草稿形状，SGLang 会根据模型架构自动选定 `(num_steps, topk, num_draft_tokens)`：

| 模型架构 | 默认形态 |
|---|---|
| `LlamaForCausalLM`、Grok | (5, 4, 8)：最多包含 8 个草稿节点的树 |
| DeepSeek、GLM、GPT-OSS、MiMo、`STANDALONE` 及其他所有模型 | (3, 1, 4)：包含 3 个草稿节点的单链 |

只要 topk 为 1，代码就会强制把草稿 token 数设为步数加 1。

## 没人主动要的隐藏并发上限 {#s-speculative-decoding-the-limit-nobody-asked-for}

在 v0.5.22 中，只要你没有显式设置 `--max-running-requests`，EAGLE、NGRAM、DFLASH 和 DSPARK 的初始化处理器都会做同一件事：默默把这个上限改写成 48，并打印一行警告 `Max running requests is reset to 48 for speculative decoding` {{code}}。投机采样既需要额外的显存存放草稿 token，又只适合小批量场景，因此这个上限本意是保护服务器——但它同时也会暗中卡死你的压测。

在开启投机采样却没传并发上限时做吞吐压测，你测到的其实是一台最多只放 48 条请求进 GPU 的服务器。如果你的真实流量有 200 并发，剩下的 152 条请求全都在外面排队，TTFT 随之飙升。而那条警告只在启动时打印一次，早在第一条请求到来前就被日志刷走了。

## 实测时看什么指标 {#s-speculative-decoding-what-to-measure}

调度器在每行 decode 日志中都会打印 `accept len` 和 `accept rate`，`/metrics` 也会导出 `sglang:spec_accept_length` 和 `sglang:spec_accept_rate`。一定要用自己的业务提示词实测这两个数，因为接受率高度依赖文本题材和草稿质量。David Noel Ng {{field David Noel Ng 2026-08}} 在两台 GH200 上实测 DeepSeek-V4-Flash，修复权重加载器缺陷后，接受长度达到了 3.5 至 5.05 个 token。

抽样一批真实业务流量，分别跑开与关投机采样的对照测试：保持真实的输出长度分布，给压测客户端加上 `--disable-ignore-eos`。如果手头没有现成流量样本，v0.5.22 支持直接用 `--dataset-name speed-bench` 读取本地内置的 SPEED-Bench 提示词集 {{code}}。重点对比下面四个指标：

1. 来自 `sglang:spec_accept_length` 的平均接受长度。
2. 中位 TPOT 与总输出吞吐量。
3. P99 ITL 与 P99 TTFT——因为中位数的提升常常掩盖着尾延迟的恶化。
4. 单独统计你最长那批回答的接受长度，每次 `/generate` 响应的 `meta_info` 中都带有 `spec_accept_length`。

接着在开启与关闭投机采样下分别扫描并发度，找出两条性能曲线交叉的拐点。蚂蚁集团 {{field Ant Group 2025-09}} 在 H20 上用 DeepSeek-R1 测出：更长的草稿在 batch 1 时带来 21% 收益，但到了 batch 32 时吞吐反而损失约 18%。

```figure
id: fig-4-7
kind: comparison
title: 同一项特性在两个批大小下的截然相反表现
claim: 在同一张 GPU 和同一个模型上，投机采样让单请求速度翻倍，却在 20 并发下拉低了总吞吐。
caption: 单张 A6000 上 Llama-3.1-8B 开启与关闭 EAGLE-3 时的输出 tok/s，数据取自 2025-04-11 的 issue 5274。柱条采用统一刻度。
```

## 我们在 GB10 上的实测 {#s-speculative-decoding-what-we-measured-on-a-gb10}

我们在单张 NVIDIA GB10 上用 `Qwen/Qwen3-30B-A3B-Instruct-2507` 跑了 EAGLE-3，草稿模型为 `lmsys/SGLang-EAGLE3-Qwen3-30B-A3B-Instruct-2507-SpecForge-Nex`，采用 SGLang cookbook 为该组合推荐的 (3, 1, 4) 形态。

第一次启动直接失败了：草稿模型的配置声明上下文长度为 2,048，而目标模型为 262,144。上下文长度校验抛出 `ValueError`，提示 `To allow overriding this maximum, set the env var SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1` {{code}}。Cookbook 里的命令确实设了这个环境变量，于是我们也加上了它。

```listing
title: 设置环境变量覆盖后的草稿上下文长度校验日志
source: capture/gpu/out-gb10/server-eagle3.log
lang: text
note: 节选自启动日志的三行，省略了时间戳。
---
… Warning: Target model's context_length (262144) is greater than the derived context_length (2048). This may lead to incorrect model outputs or CUDA errors. Note that the derived context_length may differ from max_position_embeddings in the model's config.
… Overriding the draft model's max_position_embeddings to 262144.
… Max running requests is reset to 48 for speculative decoding. You can override this by explicitly setting --max-running-requests.
```

这个环境变量只是把启动检查关掉，并不会神奇地教会草稿模型看懂长文本——下文 issue #6783 就是栽在这里。由于我们的测试提示词只有 512 token，这组实验无法反映长上下文表现。

我们原本以为 24 GB 的 L4 也会同样拒绝启动，但在 L4 上用 `Qwen/Qwen3-8B` 搭配 `Tengyunw/qwen3_8b_eagle3` 却没设任何环境变量就直接启动成功了。原因在于那个草稿配置声明了 40,960 的位置上限，与目标模型一致，检查自然无话可说。可见那个环境变量针对的是特定草稿模型的配置，而不是 EAGLE-3 通用要求；动手设置前先比对两边配置的 `max_position_embeddings`。

```listing
title: 24 GB L4 上的 EAGLE-3 启动日志
source: capture/gpu/out-l4/server-eagle3-no-env.log
lang: text
note: 节选自启动日志的四行，省略了时间戳。
---
… Load weight end. elapsed=3.89 s, type=Qwen3ForCausalLM, avail mem=6.41 GB, mem usage=15.28 GB.
… Load weight end. elapsed=0.67 s, type=LlamaForCausalLMEagle3, avail mem=4.50 GB, mem usage=1.90 GB.
… KV Cache is allocated. dtype: torch.bfloat16, #tokens: 8827, K size: 0.61 GB, V size: 0.61 GB
… max_total_num_tokens=8827, chunked_prefill_size=4096, max_prefill_tokens=16384, max_running_requests=48, context_len=40960, available_gpu_mem=1.19 GB
```

这次启动也暴露了小显存卡挂载草稿模型的代价：单跑目标模型时 L4 的 KV 池有 24,094 个 token；加上草稿模型后，池子缩水到了 8,827 个 token，只装得下约 14 条我们用的 640-token 请求（同一张卡上在更干净内存状态下启动的扫描服务器则分到了 9,951 个 token）。

**我们实测**以 BF16 默认服务器为基线，在 1 到 64 并发下各跑三个随机种子：

| 并发数 | 基线中位 TPOT | EAGLE-3 中位 TPOT | 基线输出 tok/s | EAGLE-3 输出 tok/s |
|---|---|---|---|---|
| 1 | 32.52 ms | 20.30 ms | 29.14 | 40.93 |
| 8 | 102.21 ms | 59.44 ms | 74.11 | 97.06 |
| 32 | 201.91 ms | 106.97 ms | 150.66 | 228.78 |
| 64 | 254.06 ms | 138.41 ms | 235.38 | 276.32 |

全并发区间的平均接受长度稳在每步 2.71 到 2.74 个 token 之间，单 token 加速比始终保持在 1.56 倍及以上——在 32 并发达到峰值 1.89 倍，到 64 并发仍有 1.84 倍。

```figure
id: fig-4-4b
kind: chart
title: 在混合专家模型上，EAGLE-3 的收益随批次增大依然保持
claim: 在 GB10 上，EAGLE-3 在 1 并发将中位单 token 耗时缩短为原来的 1/1.60，在 32 并发缩短为 1/1.89。
caption: 折线为各并发度下“基线中位 TPOT / EAGLE-3 中位 TPOT”的比值，玫红色虚线表示无收益（1.0）。脚注给出接受长度范围。数据取自 capture/gpu/summary/gb10.json。
```

这组结果看似与开篇 A6000 的事故相反，秘密就在模型结构里。稠密模型每一步原本就要读出所有权重，大批量已经把空闲算力吃饱了；而混合专家模型每一步只读选中的专家权重，验证前向一次性对每条请求的四个位置评分，刚好复用了本步已经读入内存的那批专家权重。这是我们在特定单模型和单卡上测得的解读。

真正拦住它的其实是 48 并发上限：在 64 并发时虽然吞吐仍高于基线（276.32 对比 235.38 tok/s），但中位 TTFT 从 557 ms 暴涨到了 7,772 ms——因为服务器最多只放 48 条进池子，剩下 16 条全被挡在队列里。

## 我们在 24 GB L4 上的实测 {#s-speculative-decoding-what-we-measured-on-a-24-gb-l4}

我们在单张 L4 上用稠密模型 `Qwen/Qwen3-8B` 配 `Tengyunw/qwen3_8b_eagle3` 跑了同一组扫描。默认服务器跑在 2026-10-16，EAGLE-3 服务器跑在 2026-10-17，两者的中位核心频率都在 1,080 MHz 以上；这次我们在扫描脚本中统一设置了覆盖环境变量。

```listing
title: L4 上 EAGLE-3 服务器的 KV 池大小
source: capture/gpu/out-l4/server-load-eagle3.log
lang: text
note: 节选自扫描服务器的启动日志，省略了时间戳。
---
… KV Cache is allocated. dtype: torch.bfloat16, #tokens: 9951, K size: 0.68 GB, V size: 0.68 GB
… max_total_num_tokens=9951, chunked_prefill_size=4096, max_prefill_tokens=16384, max_running_requests=48, context_len=40960, available_gpu_mem=1.23 GB
```

**我们实测**挂载草稿模型后 KV 池只剩 9,951 个 token，对比无草稿时的 24,094 个。这个容量只能装下约 15 条 640-token 请求，甚至远远够不到 48 的并发上限。

| 并发数 | 默认中位 TPOT | EAGLE-3 中位 TPOT | 默认输出 tok/s | EAGLE-3 输出 tok/s |
|---|---|---|---|---|
| 1 | 60.16 ms | 25.61 ms | 13.42 | 31.81 |
| 8 | 66.01 ms | 35.58 ms | 112.62 | 181.55 |
| 32 | 96.18 ms | 43.82 ms | 270.11 | 269.42 |
| 64 | 107.42 ms | 51.50 ms | 250.85 | 245.34 |

全并发区间接受长度保持在每步 2.73 至 2.74 个 token，单 token 出字速度在所有负载下都快了 1.6 至 2.3 倍。然而从 32 并发开始，整台服务器的输出总吞吐量就不再比默认配置高出哪怕一点。

```figure
id: fig-4-4c
kind: chart
title: 在 24 GB 显卡上单个 token 更快了，但服务器总吞吐没有变高
claim: 在 L4 上，EAGLE-3 在 1 并发下带来了 2.37 倍的输出吞吐，而在 32 并发下只有 1.00 倍。
caption: 紫色为“默认 TPOT / EAGLE-3 TPOT”，青绿色为“EAGLE-3 输出吞吐 / 默认输出吞吐”。玫红色虚线表示无收益（1.0）。数据取自 capture/gpu/summary/l4.json。
```

KV 池解释了一切：池里同时只能跑 15 条请求，其余请求全在排队等槽位。32 并发时 EAGLE-3 的中位 TTFT 达到 8,040 ms，而默认配置只有 2,970 ms。在一张本身就卡在 KV 池容量的显卡上，草稿模型抢走的正是并发批次最需要的显存。

## 认清我们测试结果的局限性 {#s-speculative-decoding-know-the-limits-of-our-results}

上面两组扫描用的都是压测客户端自带的 `random` 数据集：512 token 输入、128 token 输出并开启 `ignore_eos`。在 v0.5.22 中，该数据集只是截取 ShareGPT 首轮对话并裁剪或重复拼接到 512 token {{code}}——虽然是真实文本片段，但绝不等于你的线上流量。

其他研究团队发现，类似我们这种测试往往会高估投机采样的收益（以下效应我们未亲自测量）：

- NVIDIA 研究人员 2026 年发布的基准研究 SPEED-Bench 发现，合成提示词平均高估了投机采样吞吐 23%，且随着批大小增长，最优草稿长度会跌回 1。
- 同一项研究发现，随机 token id 会导致 MoE 目标模型部分层里有 20% 到 30% 的专家处于闲置状态。
- 2026 年针对 EAGLE-3 等草稿模型的研究 Test-Time Speculation 指出，接受长度会随着回答变长而下跌——在长达近 20,000 token 的 MATH 解答中，接受长度从约 3.7 跌至约 1.5。
- 2025 年一篇推理系统评测研究对比了投机采样与基线：中位 TPOT 降到原来的 1/1.3，但 P99 TPOT 反而升至 1.16 倍；同时由于草稿模型自己也要跑一遍 prefill，TTFT 同样上升。

因此我们的收益数据只对“128 个生成 token、忽略结束符、测试提示词集”成立，不能直接外推到长对话回复或长推理链。我们对 GB10 结果的解释也取决于真实 token 如何路由专家，而我们未测量实际路由分布。

## L4 上的真实提示词测试 {#s-speculative-decoding-real-prompts-on-the-l4}

2026-10-23 我们在 L4 上用四种数据集重跑了扫描：random、ShareGPT、GSM8K 数学题以及代码提示词。核心频率锁定在 900 MHz，每轮前清空缓存，每个数据点跑两个随机种子：

```listing
title: 四种数据集上的投机采样对比（Qwen3-8B，SGLang 0.5.22，L4 锁频 900 MHz）
source: capture/gpu/out-l4/spec-real-prompts.txt
lang: text
note: 展示 8 并发下的单 token 耗时与 32 并发下的输出吞吐，省略接受长度行与附注。
---
median TPOT at 8 users: default / EAGLE3 / NGRAM
random     67.6 to 68.2 / 33.8 to 39.4 / 68.2 to 71.4 ms
ShareGPT   66.4 to 68.6 / 39.5 to 43.1 / 69.5 to 72.4 ms
GSM8K      65.5 / 33.3 to 34.3 / 54.6 to 55.0 ms
code       65.9 to 66.4 / 36.8 / 58.2 to 58.8 ms
…
output tok/s at 32 users: default / EAGLE3 / NGRAM
random     250 to 254 / 239 to 242 / 236 to 250
ShareGPT   281 to 288 / 277 to 283 / 245 to 256
GSM8K      397 / 648 to 660 / 433 to 435
code       365 to 366 / 566 to 581 / 377 to 386
…
```

在 8 并发下，EAGLE-3 在全部四种数据集上都把单 token 耗时砍掉了约一半，接受长度在 2.35 至 2.78 之间。到了 32 并发，它在 GSM8K 和代码题上交出了 1.6 倍的输出吞吐，但在 random 和 ShareGPT 上总吞吐丝毫没有超越默认配置——因为草稿占用池空间导致队列等待拉长，首 token 慢了 2 到 3 倍。

NGRAM 只在 GSM8K 和代码题上起效（8 并发提速约 1.1 至 1.2 倍）；在另外两个数据集上反而更慢，且 P99 ITL 恶化到了 244 至 779 ms。可见数据集本身对结果的影响远比 random 测试集所暗示的更大，务必拿自己的真实流量跑一遍。

## 长回答过程中的接受长度变化 {#s-speculative-decoding-acceptance-over-a-long-answer}

我们在较短的长输出上验证了 Test-Time Speculation 的说法。2026-10-23 我们在 L4 节点的第二张卡（共享、未锁频，频率影响速度但不影响贪心接受长度）上用 `Qwen/Qwen3-8B-FP8` 配 EAGLE-3（3 步、top-k 1、4 个草稿 token）单并发开启思考模式、贪心解码跑了 8 条最长 4,096 token 的提示词，并在输出达到 256、512、1,024、2,048 与 4,096 token 后读取 `spec_verify_ct`：

```listing
title: 按输出位置分段统计的平均接受长度
source: capture/gpu/out-l4/eagle3-acceptance-by-position.txt
lang: text
note: 展示各提示词区间范围，括号内为到达该长度分段的提示词条数；vLLM 列来自 vLLM 0.31.0 上相同提示词的运行结果。
---
segment of the output   SGLang                 vLLM
0 to 256                2.05 to 2.64 (8)       2.14 to 2.51 (8)
256 to 512              1.95 to 2.64 (8)       2.09 to 2.55 (8)
512 to 1,024            2.11 to 2.77 (8)       2.12 to 2.79 (8)
1,024 to 2,048          2.09 to 2.47 (5)       1.72 to 2.66 (5)
2,048 to 4,096          2.33 and 2.48 (2)      2.35 and 2.60 (2)
```

在 4,096 token 以内，两个引擎的接受长度都没有持续下滑，始终维持在每次验证约 2.1 到 2.8 个 token（不过 8 条中只有 2 条在遇到 EOS 前跑过 2,048 token）。受限于该卡可用显存，我们测不到论文那样的 20,000 token 长度，因此并未触及论文所讨论的衰减区间。

第二组测试采用 BF16 精度 `Qwen/Qwen3-8B`、8 并发、最大输出 2,048 token 且不设 ignore-eos，实际中位输出长度在 1,800 至 2,000 token 之间：

```listing
title: 约 2,000 token 长回答在 8 并发下的 EAGLE3 接受情况
source: capture/gpu/out-l4/eagle3-long-outputs.txt
lang: text
note: 节选自该文件的统计表，省略了与短输出的对比部分。
---
engine          dataset    mean acceptance length   accepted per draft position 1 / 2 / 3
SGLang EAGLE3   GSM8K      2.68
SGLang EAGLE3   ShareGPT   2.32
vLLM EAGLE3     GSM8K      2.69                     0.77 / 0.54 / 0.38
vLLM EAGLE3     ShareGPT   2.35                     0.67 / 0.42 / 0.26
```

同一会话中的短回答在 SGLang 上为 GSM8K 2.69 至 2.78、ShareGPT 2.33 至 2.43，长回答与该区间相差不超过 0.01。该会话未记录 vLLM 的短回答数据，因此其数据仅反映长回答水平。

## 我们的建议 {#s-speculative-decoding-our-position}

把投机采样当作中低并发下的延迟优化工具。面向单副本只有少数几名用户的交互式场景开启它；而在离线批处理作业以及 KV 池本就吃紧的显卡高并发场景（如我们的 L4）下保持关闭。在池空间充裕的 GB10 上，投机采样到 64 并发依然带来了 1.17 倍的吞吐。

别死记经验值，先在你的模型上测出收益交叉点：在前面的 GB10 MoE 模型上，投机采样到 32 并发依然领先；而在 L4 稠密模型上到 32 并发就没了优势，因为草稿模型吃掉了将近 60% 的池容量。务必用你自己的提示词、真实输出长度以及前文“实测指标清单”亲自测试。

只要开启投机采样，就一定要自己显式设定 `--max-running-requests`，取值就定在你实测扫描中投机采样依然保持优势的那个并发拐点。

如果模型自带多 token 预测（MTP）层，优先直接用原生自带的草稿层，省去额外下载与显存开销。若用 EAGLE-3，先核对草稿模型是否支持你的提示词长度；如果实测接受率偏低，可以考虑用自有业务流量微调训练草稿模型——Google Cloud {{team Google Cloud 2025-11}} 与 Modal 联合 Decagon {{team Modal 2025-11}} 都自训了草稿模型，Modal 报告称其接受长度比开源草稿高出 38%（两者均为厂商自述报告）。

## 真实事故 {#s-speculative-decoding-incidents}

**投机采样让压测反而更慢。** Issue #5274（2025-04-11）：在 A6000 上开启 EAGLE-3 后，20 并发吞吐从 217.8 跌至 164.4 tok/s，尽管 batch-1 速度从 42.0 升到了 92.5 tok/s。结论是仅在小批量场景开启投机采样。

**草稿模型看不懂长提示词。** Issue #6783（2025-05-30）：Llama-3.3-70B FP8 开启 EAGLE-3 后，在 1k 输入时接受 3.2 个 token，3k 时跌到 1.6，10k 时跌到 1.2，吞吐从不开时的 102.7 tok/s 掉到 63.9 tok/s。排查发现草稿配置只写了 2,048 个位置且缺少 RoPE 缩放；把草稿配置补全 Llama 3 RoPE 缩放与 131,072 位置上限后恢复正常。

**加载器缺陷吞掉了共享专家权重。** David Noel Ng {{field David Noel Ng 2026-08}} 发现 DeepSeek-V4-Flash 在 SGLang 上比 vLLM 慢，接受长度只有 1.3 到 1.8 个 token，仅靠日志里的一行警告才顺藤摸瓜找到根因：草稿模型加载器没有把共享专家权重映射到融合槽位中。本地修复后 decode 从 115.7 跃升至 176.0 tok/s，上游随后在 PR #33276 修复了该问题。

```takeaways
- 为低并发交互式流量开启投机采样，并通过实测找出它停止盈利的并发拐点。
- 只要指定了 --speculative-algorithm，务必显式设置 --max-running-requests。
- 在采信加速效果前，先在真实提示词的 decode 日志中核实 accept len。
- 测试时务必带 --disable-ignore-eos 使用真实输出长度，并同时对比 P99 ITL 与 P99 TTFT，别只看中位数。
- 核对草稿模型的上下文长度是否覆盖你最长的提示词。
- 把 SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1 当作“跳过安全检查”，用长提示词亲自验证输出。
```

Sources: capture/gpu/out-gb10/server-eagle3.log, capture/gpu/out-l4/server-eagle3-no-env.log, capture/gpu/out-l4/server-load-eagle3.log, capture/gpu/summary/l4.json, server-eagle3.command.txt, eagle3-bench-random-c1.txt, eagle3-bench-random-c8.txt, eagle3-bench-random-c32.txt, capture/gpu/summary/gb10.json, python/sglang/srt/configs/model_config.py (_derive_context_length), docs/cookbook/specbundle/specbundle_usage.mdx, python/sglang/srt/speculative/eagle_worker_v2.py (forward_batch_generation), speculative/eagle_utils.py (build_tree_kernel_efficient, eagle_sample), arg_groups/speculative_hook.py (_auto_choose_speculative_params, _handle_eagle_family, _handle_ngram, _disable_overlap_schedule_for_cpu, _resolve_speculative_algorithm_alias), arg_groups/fields/spec.py, managers/tokenizer_manager.py (speculative meta_info), python/sglang/benchmark/datasets/random.py (sample_random_requests), python/sglang/benchmark/datasets/speed_bench.py, python/sglang/benchmark/serving.py (--disable-ignore-eos), docs/docs/advanced_features/speculative_decoding.mdx (NGRAM 行), managers/scheduler_components/metrics_reporter.py, 与 observability/metrics_collector.py（v0.5.22）; issues #5274 与 #6783; PR #33276; 蚂蚁集团 LMSYS 博客 (2025-09-26) 与 David Noel Ng (2026-08-04) 一线报告; Google Cloud (2025-11-25) 与 Modal 联合 Decagon (2025-11-13) 厂商报告; Abramovich et al., SPEED-Bench: A Unified and Diverse Benchmark for Speculative Decoding, arXiv 2604.09557 (2026-02, 2026-05 修订), Kumar, Sanghavi, 与 Das, Test-Time Speculation, arXiv 2605.09329 (2026-05), capture/gpu/out-l4/eagle3-acceptance-by-position.txt, Agrawal et al., On Evaluating Performance of LLM Inference Serving Systems, arXiv 2507.09019 (2025-07), capture/gpu/out-l4/spec-real-prompts.txt, capture/gpu/out-l4/eagle3-long-outputs.txt。
