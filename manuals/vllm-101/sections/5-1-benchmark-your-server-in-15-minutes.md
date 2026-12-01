# 15 分钟内完成服务器基准测试

> 一次并发度扫描就能找出延迟开始飙升的拐点，而四个常见默认行为会让对比结果失真。

你改了一个启动标志，想知道到底有没有帮上忙。学完本节后，你将能够跑通一套并发扫描、定位延迟拐点，并避开导致两次测试无法对齐的四个常见错误。

**我们的实测结果：** 在 L4 上，总输出吞吐在 32 并发处达到每秒约 275 个 token 的峰值，到 64 并发时开始回落。

## 运行一轮并发扫描 {#s-benchmark-your-server-in-15-minutes-run-one-sweep}

本手册中的对比表格均采用 SGLang 0.5.22 的压测客户端在 temperature=0 下测得，而不是 vLLM 自带客户端——我们用同一个客户端压测两款引擎，以确保[在 vLLM 与 SGLang 之间做选择](#s-decide-between-vllm-and-sglang)时评测方法完全一致。若想把你的 GPU 与我们的表格直接对比，请使用同一个客户端；把它装在独立虚拟环境里，以免影响现有的 vLLM 环境：

```bash
uv venv bench --python 3.12 --seed
source bench/bin/activate
uv pip install sglang==0.5.22
```

在一个终端里启动 vLLM 服务器，在第二个终端里针对每个并发档位各跑一遍客户端。下面就是生成本手册表格的命令：

```bash
for c in 1 2 4 8 16 32 64; do
  python -m sglang.benchmark.serving --backend vllm --port 8000 \
    --dataset-name random --random-input-len 512 --random-output-len 128 --random-range-ratio 1.0 \
    --max-concurrency $c --num-prompts $((c * 4 > 16 ? c * 4 : 16)) --seed 1 \
    --output-file sweep-c$c.jsonl --output-details
done
```

我们把这段循环一共跑了三遍，分别传入 `--seed 1`、`2` 和 `3`，然后取中位值。指定 `--backend vllm` 时，客户端会把请求发往 `/v1/completions`，先发一条预热请求，并通知服务器忽略结束符（EOS），从而保证每条回答都稳定输出完整的 128 个 token。

每次运行结束后都会打印包含四个指标的汇总：输出吞吐量、首 token 延迟（TTFT）、单输出 token 平均耗时（TPOT）以及 token 间延迟（ITL）。请把这四个数字放在一起看——只看吞吐量会掩盖用户真实感受到的延迟卡顿。

## 读懂性能拐点 {#s-benchmark-your-server-in-15-minutes-read-the-knee}

**拐点（Knee）：** 指延迟开始急速攀升、同时总吞吐量停止增长的那个并发度。越过拐点后，继续堆用户只会让每个人的回答变慢，服务器却几乎挤不出更多总 token。

下表是 2026-10-21 在 L4 的[全速时钟会话](#l4-sessions)中用 BF16 精度 `Qwen/Qwen3-8B` 跑出的扫描结果，每个数字为三个种子的中位值，KV 缓冲池固定为 24,096 个 token。

| 并发用户数（L4 全速会话） | 输出 tok/s | 中位 TTFT | 中位 TPOT | P99 ITL | 中位 SM 时钟频率 |
|---|---|---|---|---|---|
| 1 | 13.5 | 191 ms | 60.4 ms | 105 ms | 1,275 MHz |
| 8 | 112.8 | 253 ms | 65.8 ms | 67 ms | 1,485 MHz |
| 16 | 201.3 | 288 ms | 69.5 ms | 85 ms | 1,455 MHz |
| 32 | 275.1 | 1,800 ms | 101.8 ms | 613 ms | 1,275 MHz |
| 64 | 242.3 | 11,181 ms | 129.2 ms | 1,233 ms | 1,005 MHz |

在 16 并发以内，每新增并发都能带来产出增长，单 token 耗时仅从 60 ms 微升到 70 ms。表里显示在 16 到 32 并发之间，中位首 token 从 0.3 秒跳到 1.8 秒，P99 ITL 从 85 ms 跳到 613 ms。

但千万不要把这个跳变当成真正的拐点。上面那轮扫描在各并发档位之间没有清空前缀缓存，且每个种子在每一档都发送了相同的首批提示词，导致 32 并发以下的大量请求命中了缓存。2026-10-23，我们在锁频 900 MHz 的状态下并在每轮前清空缓存重跑了扫描：

```listing
title: L4 900 MHz 下 Qwen3-8B 清空与未清空前缀缓存的中位 TTFT 对比
source: capture/gpu/out-l4/load-flushed-vs-unflushed.txt
lang: text
note: 节选了中位 TTFT 行；达标占比与 P99 ITL 行已省略。
---
median TTFT, flushed against unflushed
users   vLLM                                   SGLang
4       650 / 145 ms (4.5x)                    532 to 645 / 141 ms (3.8 to 4.6x)
8       951 to 978 / 264 to 274 ms (3.6x)      1,174 to 1,273 / 173 to 178 ms (6.6 to 7.3x)
16      1,550 to 1,587 / 294 to 295 ms (5.3x)  1,804 to 1,944 / 218 ms (8.3 to 8.9x)
32      1,982 to 2,084 / 2,012 to 3,091 ms     3,216 to 3,228 / 2,710 to 2,917 ms
…
```

清空缓存后，首 token 在每一档都明显抬高：4 用户时约 0.65 秒，8 用户时约 1.0 秒，16 用户时约 1.6 秒；P99 ITL 也从 8 用户的约 70 ms 猛增到 16 用户的 522 ms。所以在这张卡上，真正的拐点在 8 到 16 用户之间——之前是缓存掩盖了它。生产环境选定并发上限时，务必落在清缓存实测出的拐点之下。

到了 64 用户时总输出反而下降，这里叠加了两个因素：每人 640 token 下，64 个用户超出了 24,096 token 的缓冲池容量，导致请求排队；同时 GPU 也发生了降频，中位频率从 16 用户的 1,455 MHz 跌到了 1,005 MHz。我们的这组扫描无法把这两个因素拆开。

```figure
id: fig-5-1
kind: chart
title: 旧版扫描测试中的吞吐峰值
claim: 未清空缓存时，总输出在 32 并发达到每秒 275 个 token 的峰值；这只是吞吐峰值，并非真正的延迟拐点。
caption: 横轴用户数每步翻倍，阴影带覆盖三次运行的最低到最高值。本图与上表对应 2026-10-21 未清缓存的同一组扫描；如正文所述，清缓存后真正的延迟拐点位于 8 到 16 用户之间。来自 capture/gpu/summary/l4.json。
```

## 避开四个常见错误 {#s-benchmark-your-server-in-15-minutes-avoid-the-four-mistakes}

1. **复用了热缓存。** 在随机数据集搭配固定种子的情况下，第二轮会发出完全相同的提示词。前缀缓存会直接扛下其中一部分，让第二轮看起来虚高变快。下一节给出了标准清理协议。
2. **让模型提前停下。** 如果不传 `--ignore-eos`，部分回答会在达到目标长度前就提前结束，导致实际测到的 token 数少于设定值。
3. **跳过预热阶段。** 启动后的最初几条请求要承担内核编译与冷缓存开销。使用 `--num-warmups` 或先手动发几条请求预热，再开始计时。
4. **忽略 GPU 时钟频率。** 触发温控降频或被其他任务抢占的 GPU 跑得会慢得多。测试期间用 `nvidia-smi --query-gpu=clocks.sm,temperature.gpu --format=csv -l 1` 持续采样，只对比相近频率下的结果。

## 在各轮测试之间重置前缀缓存 {#s-benchmark-your-server-in-15-minutes-reset-the-prefix-cache-between-runs}

前缀缓存会保留先前提示词的 KV 块，这会在两轮运行间改变两件事：推理速度，以及有时贪心请求的输出文本（输出变化见[获取可复现的输出结果](#s-get-reproducible-outputs)）。

为了看清对速度的影响，我们在 2026-10-22 和 2026-10-23 用同一个种子在不清缓存的情况下连跑了两次相同负载。测试运行在 L4 节点的第二张 GPU 上，模型为 `Qwen/Qwen3-0.6B`，16 并发发送 64 条提示词（512 输入、128 输出）。该卡与机主共享且未锁频，因此只看相对比值，不看绝对耗时。

```listing
title: 连续四次运行相同负载的中位 TTFT（单位 ms）
source: capture/gpu/out-l4/prefix-cache-flush.txt
lang: text
note: 节选汇总表中的 vLLM 行，SGLang 行已省略。
---
engine        fresh   repeat, not flushed   repeat after a flush   repeat, not flushed
…
vLLM 0.6B     925     148                   1,163                  184
```

未清缓存的复跑中位 TTFT 比首次冷跑低了大约 6 倍；清空缓存后再跑，TTFT 立刻回到了冷跑水平。而单 token 生成耗时变化不到 15%，因为缓存命中省去的是 prefill 计算，decode 阶段的工作量并没有变。

凡是需要横向对比的压测，都请遵守以下协议：

1. 每轮运行前确保缓存为空：重启服务器，或者调用 `POST /reset_prefix_cache`（该路由仅在 `VLLM_SERVER_DEV_MODE=1` 时启用，切勿把该模式暴露在公网）。
2. 每轮使用不同的 `--seed`，确保随机数据集生成全新的提示词。
3. 记录命中的缓存 token 数：在每轮前后分别读取 `vllm:prefix_cache_hits_total` 与 `vllm:prefix_cache_queries_total`。
4. 若需按单条响应统计缓存命中，启动时加上 `--enable-prompt-tokens-details`，然后读取每条响应中的 `usage.prompt_tokens_details.cached_tokens`。
5. 把缓存开关状态与命中 token 数直接写在压测结果旁边。

顺带一提，`vllm bench sweep serve` 会自动在各轮测试之间帮你重置服务器缓存。

## 在闭环并发与固定速率之间做出选择 {#s-benchmark-your-server-in-15-minutes-choose-a-closed-loop-or-a-fixed-rate}

`--max-concurrency` 会维持固定数量的并发用户：一旦服务器变慢，用户发下一条请求的时间也会随之推迟，系统负载自动回落。这种闭环压测永远不会积压崩溃。

`--request-rate` 则是按固定速率发请求，不管服务器扛不扛得住。一旦超过服务能力，排队就会无限拉长，每条请求的首 token 等待时间都会滚雪球般增加。真实线上流量更接近固定速率模式。在拍板线上容量上限前，两种模式都要测一遍。

## 使用 vLLM 自带压测客户端 {#s-benchmark-your-server-in-15-minutes-use-the-vllm-client}

vLLM 也内置了自己的客户端 `vllm bench serve`，同样报告这四个指标，且无需额外安装虚拟环境。在 0.31.0 版本下，设置 `VLLM_USE_RUST_BENCH=1` 还能启用它的 Rust 版本。下面的循环命令可以跑出同一套扫描：

```bash
for c in 1 2 4 8 16 32 64; do
  vllm bench serve --model Qwen/Qwen3-8B \
    --dataset-name random --random-input-len 512 --random-output-len 128 \
    --max-concurrency $c --num-prompts $((c * 4 > 16 ? c * 4 : 16)) \
    --seed $c --ignore-eos --num-warmups 2 \
    --save-result --result-filename sweep-c$c.json
done
```

2026-10-23，我们在 L4 节点的第二张共享 GPU 上用 `Qwen/Qwen3-8B-FP8` 原样跑通了这套脚本，每一轮都顺利完成并写出了结果文件；因为该卡当时处于降频状态，这里不引用其具体数值。

同日我们还在该共享卡上用 `Qwen/Qwen3-0.6B` 对同一个 vLLM 服务器交叉测试了三个客户端：SGLang 客户端、`vllm bench serve` 以及它的 Rust 版。虽然该卡被降频，但所有运行都稳定维持在 420 到 495 MHz；每轮测前都清空了缓存，三个客户端交替跑了两轮：

```listing
title: 三个客户端各自运行两轮的输出 tok/s 对比
source: capture/gpu/out-l4/bench-client-bias.txt
lang: text
note: 节选自吞吐量表中的 64 并发两行，其余并发档位与 TTFT 表格已省略。
---
users   temperature   SGLang client    vllm bench       vllm bench, Rust
…
64      0             359, 348         379, 377         371, 365
64      0.7           331, 343         360, 363         356, 353
```

- **两个 vLLM 客户端结果一致。** 在 1、16 和 64 并发下，Python 版与 Rust 版 `vllm bench serve` 给出的数值在测量误差范围内基本一致。
- **SGLang 客户端测出的服务器显得更慢。** 它的中位 TTFT 比 `vllm bench serve` 高出 3% 到 10%；在 16 和 64 并发下，它测得的输出吞吐比后者低 2% 到 8%（单用户下有一轮它测出了比其他所有轮都高的吞吐，因此单用户档不给出差异值）。
- **提示词本身存在差异。** 两款客户端各自的随机数据集生成的提示词 token 并不相同，一部分微小的差距可能源于提示词本身。
- **温度参数会改变测试结果。** temperature=0.7 相比 0 抬高了中位 TPOT：单用户下高出 10% 到 13%，16 和 64 并发下高出 3% 到 6%。

因此，本手册中采用 SGLang 客户端在 temperature=0 下测得的表格数据，可能会比你用 `vllm bench serve` 跑出的数字略慢百分之几。选定一款客户端与一个温度值，并在所有需要对比的运行中始终保持不变。

```takeaways
- 用同一个客户端做并发扫描，同时读取吞吐量、TTFT、TPOT 与 ITL。
- 每轮使用新的随机种子、忽略结束符，并先做好预热。
- 对比每轮测试前重置前缀缓存，并记录实际命中的缓存 token 数。
- 全程记录 GPU 时钟频率，只对比相近频率下的跑分。
- 拍板容量上限前，除闭环并发外还要补测固定请求速率模式。
- 在每份测试结果旁标明所用的压测客户端与温度参数。
```

Sources: vLLM v0.31.0 官方文档 (docs/benchmarking/cli.md, docs/benchmarking/sweeps.md), vLLM v0.31.0 源码 (vllm/benchmarks/serve.py), capture/gpu/summary/l4.json (load.vllm-b), SGLang 101 手册扫描工具 (capture/gpu/sweep.py), SGLang 0.5.22 压测客户端源码 (python/sglang/benchmark/serving.py, python/sglang/benchmark/datasets/random.py), capture/gpu/out-l4/prefix-cache-flush.txt, capture/gpu/out-l4/bench-client-bias.txt, capture/gpu/out-l4/livecheck-2026-10-23.txt, capture/gpu/out-l4/load-flushed-vs-unflushed.txt.
