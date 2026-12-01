# 用 EAGLE3 加速 Decode 阶段

> EAGLE3 在低并发下收益显著，但随着共享每一步的用户数增多，合算的草稿深度（draft depth）会随之下降。

你的用户在低负载下苦等长回答。学完本节后，你将能够根据自己的并发规模挑选合适的草稿深度。

**我们的实测结果：** 在锁频的 L4 上，对于 512 输入、128 输出的随机提示词，32 并发时深度为 3 的 EAGLE3 产出了基线 1.6 倍的输出吞吐。

## 开启 EAGLE3 {#s-speed-up-decode-with-eagle3-turn-it-on}

EAGLE3 会挂载一个小型草稿模型（draft model），根据目标模型的隐藏状态（hidden states）猜测接下来的几个 token；随后目标模型在一次前向传播中并行校验这些猜测，只保留它自己本来也会写出的 token，具体机制见[投机解码验证原理页](#s-how-speculative-decoding-checks-drafts)。

你需要为目标模型配套训练好的草稿模型。对于 `Qwen/Qwen3-8B`，我们使用了 `Tengyunw/qwen3_8b_eagle3`：

```bash
vllm serve Qwen/Qwen3-8B \
  --speculative-config '{"method": "eagle3", "model": "Tengyunw/qwen3_8b_eagle3", "num_speculative_tokens": 3}'
```

`num_speculative_tokens` 就是草稿深度，即每一步草稿模型猜测的 token 数量。如果省略该参数，vLLM 会尝试从草稿模型配置中读取默认值（若存在）。建议显式设定该值，确保清楚实际跑的是多少深度。

EAGLE3 会继续保持异步调度开启；会关闭异步调度的方法清单见[保持异步调度开启](#s-leave-async-scheduling-on)。

## 了解草稿深度为什么重要 {#s-speed-up-decode-with-eagle3-know-why-the-depth-matters}

更深的草稿有机会让目标模型每跑一次就吐出更多 token，但每一个猜测在校验阶段都要消耗计算开销。单用户时，GPU 在每一步都有大量富余算力，多猜几个几乎是免费的；但到了高并发下，每一步本身就已经算力打满，猜错的 token 会直接抢占真实 token 的计算资源。

## 查看我们的实测结果 {#s-speed-up-decode-with-eagle3-see-what-our-runs-show}

**我们实测了** `Qwen/Qwen3-8B` 在 L4 上开启深度 1、3、5 的 EAGLE3 与无投机解码的对比，测试日期为 2026-10-22。测试运行在[锁定为 900 MHz 的会话](#l4-sessions)中，覆盖 1 并发和 32 并发，每组两个随机种子，使用压测工具的随机数据集（512 输入 token、128 输出 token）。

```figure
id: fig-4-1
kind: chart
title: 不同草稿深度下 EAGLE3 的输出吞吐
claim: 在锁频状态下，32 并发时草稿深度 3 取得了最高吞吐，而单用户时深度 3 与深度 5 基本打平。
caption: 每根柱子为两个种子的中位值；由于无投机解码的单用户组时钟跌至 210 MHz，未列入对比。来自 capture/gpu/summary/l4.json。
```

| 并发用户数（L4 锁频会话） | 配置 | 中位 TPOT | 输出 tok/s | 中位 SM 时钟频率 |
|---|---|---|---|---|
| 32 | 无投机解码 | 119.9 ms | 208.8 | 881 MHz |
| 32 | 深度 1 | 100.4 ms | 271.1 | 900 MHz |
| 32 | 深度 3 | 77.8 ms | 333.6 | 900 MHz |
| 32 | 深度 5 | 83.7 ms | 289.5 | 885 MHz |
| 1 | 深度 1 | 39.4 ms | 22.4 | 900 MHz |
| 1 | 深度 3 | 27.8 ms | 31.3 | 900 MHz |
| 1 | 深度 5 | 26.2 ms | 31.7 | 900 MHz |

在 32 并发下，深度 3 达到了无投机解码吞吐的 1.6 倍，且随机种子区间与其余任何配置都没有重叠。深度 5 的产出反而不如深度 3，说明多猜的 token 得不偿失。

在单用户下，深度 3 相比深度 1 把单 token 耗时从 39.4 ms 降到了 27.8 ms；深度 5 与深度 3 表现相近，两者的种子区间存在重叠。

无投机解码的单用户组频率跌到了 210 MHz（低于锁频值）。锁定频率只能限制上限，无法阻止 GPU 因空闲或功耗策略降频。因此我们在单用户下不将 EAGLE3 与无投机基线做对比。

这组测试没有采集接受率计数器，因此这里不给出平均接受长度。

虽然中位 TPOT 下降了，但 token 组与组之间的间隔却变大了：32 并发下，中位 ITL 从无投机时的 84 ms 上升到了深度 3 时的 133 ms。因为现在每一步会一次性吐出多个 token，输出流变成了一批批更大但间隔更长的突发光束。

## 了解我们测试结果的边界 {#s-speed-up-decode-with-eagle3-know-the-limits-of-our-result}

上述收益仅针对随机提示词与 128-token 输出。其他团队的评测显示真实业务流量上的收益可能会低不少（以下研究我们未亲自复测）：

- NVIDIA 研究团队 2026 年的论文《SPEED-Bench: A Unified and Diverse Benchmark for Speculative Decoding》发现，合成随机提示词往往会高估真实提示词下的投机加速比，且最佳草稿深度会随批大小变化。
- 2026 年论文《Test-Time Speculation》在长达近 20,000 token 的 MATH 解答上研究了 EAGLE-3 等草稿模型，发现在超长回答过程中平均接受长度从约 3.7 跌到了约 1.5。

因此，短随机回答上的提速，不能直接推导出长对话或长推理链路上的提速。

## 观察长回答中的草稿接受率 {#s-speed-up-decode-with-eagle3-read-the-acceptance-over-a-long-answer}

2026-10-23，我们在 L4 节点的第二张 GPU 上测量了接受长度随回答位置的变化：使用 `Qwen/Qwen3-8B-FP8` 搭配 EAGLE3（3 个投机 token），8 条提示词在开启思考模式、贪心采样、单用户下最多生成 4,096 个 token。

```listing
title: 按回答分段统计的平均接受长度
source: capture/gpu/out-l4/eagle3-acceptance-by-position.txt
lang: text
note: 给出各提示词的区间范围，括号内为到达该长度分段的提示词数量；SGLang 列来自 SGLang 0.5.22 对同一批提示词的测试。
---
segment of the output   SGLang                 vLLM
0 to 256                2.05 to 2.64 (8)       2.14 to 2.51 (8)
256 to 512              1.95 to 2.64 (8)       2.09 to 2.55 (8)
512 to 1,024            2.11 to 2.77 (8)       2.12 to 2.79 (8)
1,024 to 2,048          2.09 to 2.47 (5)       1.72 to 2.66 (5)
2,048 to 4,096          2.33 and 2.48 (2)      2.35 and 2.60 (2)
```

在 4,096 token 以内，接受长度并没有单调下滑，两款引擎始终维持在每步约 2.1 到 2.8 个 token。8 条里只有 2 条超过了 2,048 token，因此最后一段样本量仅有两条。这块卡是共享卡且未锁频，但时钟频率只会改变速度而不会改变接受率。4,096 的上限受限于该卡当时可用的显存，因此我们没有测到前文论文中 20,000 token 的区间。

2026-10-23，我们在该节点的第一张 GPU 上用 BF16 的 `Qwen/Qwen3-8B` 跑了第二项测试：8 并发用户，不加 ignore-eos，最大输出 2,048 token，中位回答长度为 1,800 到 2,000 token。vLLM 在每轮前后记录了接受率计数器：

```listing
title: 约 2,000 token 长回答下的 EAGLE3 接受情况（8 用户）
source: capture/gpu/out-l4/eagle3-long-outputs.txt
lang: text
note: 节选了原文件表格；与短输出的对比部分已省略。
---
engine          dataset    mean acceptance length   accepted per draft position 1 / 2 / 3
SGLang EAGLE3   GSM8K      2.68
SGLang EAGLE3   ShareGPT   2.32
vLLM EAGLE3     GSM8K      2.69                     0.77 / 0.54 / 0.38
vLLM EAGLE3     ShareGPT   2.35                     0.67 / 0.42 / 0.26
```

第一个草稿位置在 GSM8K 上有 77% 的概率被接受、在 ShareGPT 上有 67%，越往后接受率越低。同一会话中跑 128-token 短回答时，SGLang 在 GSM8K 上为 2.69 到 2.78，在 ShareGPT 上为 2.33 到 2.43，长回答与短回答差距在 0.01 以内。该会话没有采集 vLLM 的短回答接受率，因此表中 vLLM 行仅反映长回答水平。

在正式采信任何收益前，务必先用文末的指标查看你自己的长回答接受率。

## 对比前先锁定 GPU 时钟频率 {#s-speed-up-decode-with-eagle3-lock-the-clock-before-you-compare}

我们最初跑 EAGLE3 时没有锁频：单用户下无投机基线跑在 210 MHz，而 EAGLE3 跑在约 1,400 MHz。这么大的频率差会彻底掩盖投机解码本身的真实效果，因此我们作废了那批数据。

对比开启与关闭投机解码时，务必先锁定 GPU 频率，或在每次运行期间全程记录频率，只在相同时钟频率下比较两组结果。锁频需要 root 权限：

```bash
sudo nvidia-smi -lgc 900,900
sudo nvidia-smi -rgc
```

第一条命令将 SM 时钟锁定在 900 MHz，第二条命令在测试完成后解除锁定。

## 选择草稿深度 {#s-speed-up-decode-with-eagle3-choose-the-depth}

- 对于 Qwen3-8B 配这款草稿模型，建议从深度 3 起步；在我们的 L4 上它在 32 并发下输出最高，在单用户下也与深度 5 打平。
- 面向高并发繁忙服务器时，请在自己的模型上扫描不同深度；在我们的 L4 上，32 并发时深度 5 反而掉了吞吐。
- 如果一天之内并发波动剧烈，vLLM 支持用 `num_speculative_tokens_per_batch_size` 按批大小动态调整深度。我们尚未测试该特性。

## 用你自己的提示词验证收益 {#s-speed-up-decode-with-eagle3-check-the-gain-on-your-prompts}

抽取一份真实业务流量，分别在开启与关闭该配置下各跑一遍。保留真实输出长度，切勿使用 `--ignore-eos`，然后对比以下四项：

1. 通过下方两个计数器算出的接受率。
2. 中位 TPOT 与总输出吞吐量。
3. P99 ITL 与 P99 TTFT，因为中位数变快有时会掩盖长尾变差。
4. 如果你的回答常达数千 token，单独统计最长回答的接受率。

从 `/metrics` 读取这两个计数器：

```bash
curl -s http://localhost:8000/metrics | grep -E "spec_decode_num_(draft|accepted)_tokens"
```

用被接受的 token 数除以草稿预测的总 token 数即可。vLLM 也会在日志里定期打印一行 `SpecDecoding metrics`，其中直接包含平均接受长度。

```takeaways
- 选用针对目标模型专门训练的草稿模型，建议从深度 3 开始尝试。
- 务必在自己的真实流量上实测接受率与 P99 延迟。
- 对比投机解码性能前，先锁定或同步记录 GPU 时钟频率。
```

Sources: capture/gpu/summary/l4.json (load.vllm-lock-b, load.vllm-lock-eagle3-k1, load.vllm-lock-eagle3-k3, load.vllm-lock-eagle3-k5, 以及未锁频的 load.vllm-eagle3 与 load.vllm-eagle3-k5), vLLM v0.31.0 源码 (vllm/config/speculative.py, vllm/v1/spec_decode/metrics.py), vLLM v0.31.0 官方文档 (docs/features/speculative_decoding/eagle.md, docs/features/speculative_decoding/dynamic_speculative_decoding.md), 论文 SPEED-Bench: A Unified and Diverse Benchmark for Speculative Decoding (arXiv 2604.09557, 2026), 论文 Test-Time Speculation (arXiv 2605.09329, 2026), capture/gpu/out-l4/eagle3-acceptance-by-position.txt, capture/gpu/out-l4/eagle3-long-outputs.txt.
