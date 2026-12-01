# 用部分 Rollout 处理长回答

> 部分 rollout（partial rollout）能避免少数最慢的超长回答拖垮每一步的耗时。

一次 rollout 必须等最后一条回答结束才会结束。只要有几条回答一直生成到长度上限，整步就得干等它们完成，而引擎在此期间大多处于算力闲置状态。

学完本节后，你可以量化长回答带来的时间代价，并避免它们拖慢每一步的进度。

我们未在 GB10 上实跑部分 rollout；本页基于实测的数据只有基线运行中的截断比例。

## 先测量长回答占比 {#s-handle-long-responses-measure-the-long-answers-first}

`rollout/truncated` 统计了触及长度上限 `--rollout-max-response-len` 的回答占比。我们的三个基线随机种子都将上限设为 1,024 token：在前 8 步中，有 0.30 至 0.34 的回答触及上限；到了最后 8 步，模型学会了给出更简洁的推理，截断占比降至 0.08 至 0.12。各种子的详细数据见[第 5.3 节](#s-repeat-a-run)。

高截断占比有两重代价：被截断的回答往往还没写出最终答案就停了，数学奖励因此直接判为 0 分；同时整步都得等待这些最长回答跑完。

## 在提高上限与部分 Rollout 之间做选择 {#s-handle-long-responses-choose-between-a-higher-limit-and-partial-rollout}

如果被截断的回答其实已经接近得出正确答案，就提高 `--rollout-max-response-len`。这样模型能因正确长推理获得奖励，代价是每一步耗时都会变长。

如果只是少数几条超长回答拖住了整步耗时，则改用部分 rollout：

```bash
-e MILES_EXTRA_ARGS="--partial-rollout --over-sampling-batch-size 48 --dynamic-sampling-filter-path miles.rollout.filter_hub.common_filters.apply_reward_nonzero_std_filter"
```

这里的过滤器就是[第 3.2 节](#s-train-with-the-dapo-filter)介绍的 DAPO 过滤器。

开启部分 rollout 后，当前步会优先收集最先完成的分组；尚未完成的分组会被放回数据缓冲区，由后续步骤从已生成的 token 处继续接力生成，引擎无需从头重算这些已有 token。

部分 rollout 常与过采样配合使用：`--over-sampling-batch-size` 设置当已完成分组不足时，rollout 每次新发出多少个提示词。使用该特性时必须保持同步训练模式：`--fully-async` 与会话服务器都会拒绝 `--partial-rollout`，多轮和智能体生成函数同样不支持它。

## 续写回答的代价 {#s-handle-long-responses-the-cost-of-continued-answers}

一条跨步续写的回答在旧权重下开始生成，却在更新后的新权重下完成生成，因此它的一部分 token 来自旧权重。开启部分 rollout 后，请留意[第 5.2 节](#s-check-the-first-step)中训练器与引擎之间的对数概率差。

## 投机解码：一项尚未实测的加速手段 {#s-handle-long-responses-speculative-decoding-a-lever-we-have-not-measured}

投机解码（speculative decoding）是另一种缩短 rollout 耗时的方法：由一个轻量的草稿模型（draft）先猜出接下来的几个 token，引擎再在一次前向传播中并行校验它们。Miles 通过 `--sglang-` 前缀把 SGLang 的投机解码参数透传下去。对于自带 MTP 层的模型（如 GLM-4.7 或 DeepSeek-V3），Miles 文档给出了以下参数：

```bash
--sglang-speculative-algorithm EAGLE --sglang-speculative-num-steps 3 --sglang-speculative-eagle-topk 1 --sglang-speculative-num-draft-tokens 4
```

草稿模型主要有两种起步方式：

- **MTP 草稿。**上述参数直接利用模型自带的 MTP 层作为草稿。没有 MTP 层的模型则需要通过 `--sglang-speculative-draft-model-path` 指定独立的小草稿模型。随着训练不断更新策略模型，固定不变的草稿模型会逐渐跟不上，通过校验的 token 比例会下降。Miles 支持将 MTP 层与策略模型一并训练：`--mtp-num-layers 1 --enable-mtp-training`（仅支持 Megatron 训练器）。
- **n-gram 草稿。**`--sglang-speculative-algorithm NGRAM` 不需要额外草稿模型，直接根据引擎已经生成的 token 进行猜测。SGLang 仅在 CUDA 环境下支持该方式，并且会关闭重叠调度器（overlap scheduler）。

当参数量约 13B 以下的稠密模型以 rollout 为性能瓶颈时，Miles 文档明确不建议使用投机解码——在这类小模型上，校验开销往往大于草稿省下的时间。我们的 Qwen3-0.6B 正处在这个区间内，目前尚未实测。如果你打算尝试，请务必在相同步号与相同随机种子下对比开启前后的 rollout 耗时与对数概率差。

```takeaways
- 调整长度上限前，先查看截断比例 rollout/truncated。
- 当被截断的回答已经接近答对时，提高最大回答长度上限。
- 当少数长回答拖慢整步进度时，使用部分 rollout，并持续监控对数概率差。
- 在小稠密模型上，把投机解码当作需要实测验证的调优项，不要默认开启。
```

Sources: capture/gpu/summary/miles-gb10-lab.json (runs.plain-48, runs.plain-48-s2, runs.plain-48-s3); Miles 部分 rollout、过采样参数与单轮生成函数（main 08752a12）; Miles 投机解码文档与 SGLang 参数透传（main 08752a12）; SGLang 投机解码文档。
