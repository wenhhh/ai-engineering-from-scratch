# 投机解码如何校验草稿

> 本节解释草稿生成、目标模型校验与接受规则。

投机解码（Speculative decoding）承诺在不改变输出分布的前提下，每一步产出更多词元。读完本节后，你可以解释 vLLM 如何兑现这一承诺，以及为什么它的加速收益会随着批大小增大而缩水。

## 先猜再验 {#s-how-speculative-decoding-checks-drafts-guess-then-check}

在小批次的解码步中，GPU 需要把全部模型权重读一遍，却只为每条请求生成 1 个词元。等待显存读取期间，GPU 的算力大多处于闲置状态。投机解码正是利用了这段空闲算力。

一个轻量级提议器（Proposer）先猜测接下来的几个词元，随后目标模型对这些猜测一次性做一轮前向计算，得到每个位置上的概率分布。接着，拒绝采样器（Rejection sampler）按顺序逐个检查猜测：只要目标模型的分布支持该猜测就保留，一旦遇到第一个被拒绝的位置，就从目标分布中采样一个正确词元并立即停止。因此，单步至少产出 1 个词元，最多产出“猜测数 + 1”个词元。

正是这一步校验保证了输出等价性：在贪心采样下，只有当猜测词元恰好等于目标模型的最高概率词元时才会被保留；在随机采样下，拒绝规则能够保证最终输出分布与纯目标模型采样完全一致。

```figure
id: fig-8-7
kind: sequence
title: 单次校验过程
claim: 目标模型一次前向遍历会保留直到首次拒绝为止的所有草稿词元并额外补出一个词元，使一次真实请求平均每步产出约 1.8 个词元。
caption: 上半部分按位置展示校验规则；下半部分是在我们 L4 上由 SGLang 搭配 EAGLE3 运行一次真实 Qwen3-8B 请求的记录（与 vLLM 使用同一套校验规则），绿色词元来自校验通过的结果。数据来自 manuals/sglang-101/capture/gpu/out-l4/eagle3-generate.txt。
```

## 提议器类型 {#s-how-speculative-decoding-checks-drafts-the-proposers}

vLLM 0.31.0 支持多种提议器，可通过 `--speculative-config` 配置：

| 方法 | 猜测来源 |
|---|---|
| `ngram` | 同一提示词前文中与最近几个词元相匹配的片段 |
| `suffix` | 基于历史提示词与回复构建的后缀树 |
| `eagle`, `eagle3` | 读取目标模型隐藏状态的小型草稿预测头 |
| `*_mtp` | 部分模型自带的额外多词元预测头（如 DeepSeek） |
| `draft_model` | 独立的小型草稿模型 |

N-gram 和 suffix 方法几乎没有额外开销，适合回复大量复刻提示词的场景（例如代码编辑）。而像 EAGLE3 这样的草稿头需要针对你的目标模型专门训练，在开放文本生成上效果更好。对于 `Qwen/Qwen3-8B`，社区已有现成的单层 EAGLE3 预测头，其草稿词表大小为 32,000 个词元。

## 为什么收益随负载升高而下降 {#s-how-speculative-decoding-checks-drafts-why-the-gain-falls-with-load}

投机解码借用的空闲时间，只存在于“每读一字节权重所做计算量很少”的内存受限阶段。随着批大小增大，单位字节对应的计算密度上升，空闲算力逐渐消失。此时再去校验被拒绝的猜测词元反而会消耗真实的计算资源。vLLM 文档也指出，EAGLE 在低请求速率下收益高，在高请求速率下收益明显下降。

动态投机模式正是基于这一规律：它会根据当前批大小动态调整猜测数量，并在大批次时停止猜测。在 0.31.0 中，它的在线服务示例仍运行在旧版模型运行器上。

## 需要关注的指标 {#s-how-speculative-decoding-checks-drafts-what-to-watch}

引擎会导出提议词元数和被接受词元数。接受率与每步平均产出词元数能反映提议器在你的文本分布上猜得准不准。如果接受率很高但单词元耗时却没有改善，说明批次已经进入计算受限阶段。

```takeaways
- 提议器先猜测多个词元，目标模型只需一轮前向计算即可决定保留或拒绝它们。
- 拒绝采样规则保证最终输出分布与原始目标模型严格一致。
- 加速收益来自 GPU 等待显存时的空闲算力，因此会随批大小增大而下降。
```

Sources: vLLM v0.31.0 源码（vllm/config/speculative.py、vllm/v1/spec_decode/、vllm/v1/sample/rejection_sampler.py）、vLLM v0.31.0 文档（docs/features/speculative_decoding/）、Tengyunw/qwen3_8b_eagle3 的模型配置。
