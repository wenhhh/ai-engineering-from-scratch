# 为复制密集型任务启用 n-gram 投机解码

> n-gram 投机解码不需要额外草稿模型，在回答大量复述提示词的场景下收益明显，但它会悄然关闭异步调度。

你的用户经常让模型修改他们发来的文档。学完本节后，你将能够判断何时 n-gram 投机解码会胜过独立草稿模型。

**我们的实测结果：** 在 L4 上，针对 512 输入、128 输出的随机提示词，单用户时 n-gram 将每 token 平均耗时从 242 ms 降到了 77 ms。

## 开启 n-gram 投机解码 {#s-use-n-gram-speculation-for-copy-heavy-work-turn-it-on}

n-gram 投机解码直接从当前请求已有的文本里猜接下来的 token。它拿输出末尾的几个 token 去请求前面的文本里匹配相同片段，然后把当年紧跟在后面的 token 提议为候选猜测；目标模型随后在一次前向传播中集中校验这些猜测，具体原理见[投机解码验证原理页](#s-how-speculative-decoding-checks-drafts)。

因为它不需要加载草稿模型，所以不会占用任何额外显存来存草稿权重。启动时只需传入投机配置：

```bash
vllm serve Qwen/Qwen3-8B \
  --speculative-config '{"method": "ngram", "num_speculative_tokens": 3, "prompt_lookup_max": 4}'
```

`num_speculative_tokens` 是每步猜测的 token 数；`prompt_lookup_max` 则是提议器尝试匹配的最长连续 token 窗口。我们的测试统一采用了这两个参数值。

## 了解什么场景下划算 {#s-use-n-gram-speculation-for-copy-heavy-work-know-when-it-pays}

提议器只能猜出请求文本中已经出现过的内容，因此大量照抄或改写输入的任务命中率最高：

- 修改用户发来的现成文档
- 大段引用原文的摘要提取
- 保留大部分原行不动的代码重构
- 从长输入中抽取原始字段

开放式闲聊几乎不怎么照搬上文；在这类任务上绝大多数猜测都会落空，每步照样只吐出一个 token，甚至还白费了校验开销。

## 查看我们的实测结果 {#s-use-n-gram-speculation-for-copy-heavy-work-see-what-our-run-shows}

**我们实测了**开启与关闭 n-gram 投机解码时每 token 耗时的对比，测试于 2026-10-22 在 L4 节点的[共享 GPU 会话](#l4-sessions)中使用 `Qwen/Qwen3-8B` 完成。该卡分配了 2,928 个 token 的缓冲池，因此我们测试了 1 并发与 4 并发，每组两个随机种子，提示词来自压测工具的随机数据集（512 输入 token、128 输出 token）。

```figure
id: fig-4-2
kind: chart
title: n-gram 投机解码下的单 token 耗时
claim: 在我们的 L4 上，n-gram 投机解码把单用户的中位单 token 耗时砍到了约三分之一，4 并发下则降到了原来的 37%。
caption: 每根柱子为两次运行的中位值，数值越低代表越快。来自 capture/gpu/summary/l4-gpu1.json。
```

| 并发用户数（L4 共享 GPU 会话） | 中位 TPOT（无投机 / n-gram） | 输出 tok/s（无投机 / n-gram） | P99 ITL（无投机 / n-gram） | 中位 SM 时钟频率（无投机 / n-gram） |
|---|---|---|---|---|
| 1 | 241.7 / 76.6 ms | 3.98 / 7.39 | 274 / 284 ms | 375 / 413 MHz |
| 4 | 272.6 / 101.3 ms | 13.02 / 19.22 | 290 / 1,691 ms | 428 / 443 MHz |

因为该卡被共享且处于温控/功耗降频状态，测试时仅运行在 375 到 443 MHz（远低于满频），所以绝对耗时很慢。请看两列之间的相对比值，不要看绝对时间。n-gram 组的时钟频率高了约 10%，但相比三倍的速度提升来说微不足道。

单用户下输出吞吐提升了 86%；4 并发下吞吐提升了 48%，但最差 token 间隔（P99 ITL）却从 290 ms 暴增到 1,691 ms。我们没有继续追踪这个长尾卡顿的根因。

这轮测试未记录接受率计数器，因此无法给出究竟命中了多少猜测。请把这里的增益仅视为 128-token 随机提示词测试下的结果；在你自己的提示词上能快多少，完全取决于输出多大程度上复用了输入文本。

其他团队也报告了同样的局限（我们未亲自复测）：2025 年底发布的论文《Speculative Decoding: Performance or Illusion?》研究了 vLLM 中的投机解码，发现不同请求、不同数据集之间的接受长度波动极剧烈。我们自己的测试也印证了中位数降低有时会掩盖长尾恶化——4 并发时中位单 token 耗时确实下降了，但 P99 ITL 却大幅上升。

## 了解它的代价 {#s-use-n-gram-speculation-for-copy-heavy-work-know-what-it-costs}

- n-gram 投机解码会自动关闭异步调度，且只在日志里打一条警告。哪些方法会触发同样行为见[保持异步调度开启](#s-leave-async-scheduling-on)。
- 它运行在旧版模型运行器上，而不会运行在 Model Runner V2 上。

## 用你自己的提示词验证收益 {#s-use-n-gram-speculation-for-copy-heavy-work-check-the-gain-on-your-prompts}

拿一份自己的真实流量样本，在开启与关闭该配置下各跑一遍。保持真实输出长度，不要开启 `--ignore-eos`。同时比对中位 TPOT、P99 ITL 与 P99 TTFT，不能只看中位数。然后从 `/metrics` 读取两个计数器：

```bash
curl -s http://localhost:8000/metrics | grep -E "spec_decode_num_(draft|accepted)_tokens"
```

用被接受的 token 数除以草稿猜测的总 token 数。如果比例很高，说明输出大量复用了提示词，n-gram 很划算；如果比例很低，改试 EAGLE3 这类独立草稿模型会更合适。

```takeaways
- 在文档编辑、原文引用、代码修改和信息抽取等场景下尝试 n-gram 投机解码。
- 用你自己的真实提示词实测接受率与 P99 ITL。
- 留意启动日志中异步调度已被关闭的警告。
```

Sources: capture/gpu/summary/l4-gpu1.json (load.vllm-fast-b, load.vllm-ngram), vLLM v0.31.0 源码 (vllm/config/vllm.py, vllm/v1/spec_decode/), vLLM v0.31.0 官方文档 (docs/features/speculative_decoding), 论文 Speculative Decoding: Performance or Illusion? (arXiv 2601.11580).
