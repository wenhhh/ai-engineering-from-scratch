# 缩小训练与推理差距的校正方法

> Miles 提供了多种处理训练器与推理引擎之间差距的方法，每一种都针对不同的成因。

[第 8.1 节](#s-why-rl-owns-an-engine)列出了五种偏差来源：词元、路由、采样、数值与陈旧性。Miles 为每一种都准备了应对手段。其中一部分方法能够彻底消除成因，另一部分则只是减轻它对梯度更新的影响。

读完本节后，你将能够说明每种校正方法分别对应哪种偏差成因，以及我们在实测中验证过其中哪几种。

## 两类不同的方法 {#s-the-correction-methods-two-kinds-of-method}

**消除成因的方法**让训练器与推理引擎真正执行相同的计算。启用之后，对应那部分的差距就会直接消失。

**重新加权的方法**则保留原有差距不变，通过调整每个词元在损失函数中的权重来控制更新幅度，防止双方分歧很大的词元把参数更新拉偏太远。

应当优先消除成因，因为每一次重新加权都会给梯度估计引入额外的方差。

## 各类校正方法一览 {#s-the-correction-methods-the-methods}

| 方法 | 类别 | 针对的成因 | 开启方式 |
|---|---|---|---|
| 采样重放（Sampling replay） | 消除成因 | top-p 与 top-k 采样 | 将 `--rollout-top-k` 设为正数，可单独使用或搭配小于 1 的 `--rollout-top-p` |
| 路由重放（Routing replay） | 消除成因 | MoE 专家选择差异 | `--use-rollout-routing-replay` |
| 词元输入/输出会话（Token-in, token-out） | 消除成因 | 多轮交互间的文本往返编解码 | `--use-session-server` |
| 严格同策略模式（True on-policy mode） | 消除成因 | 全部计算内核差异 | 遵循[第 8.3 节](#s-why-true-on-policy-is-a-contract)中的契约 |
| 截断重要性采样（Truncated importance sampling） | 重新加权 | 任何剩余差距 | `--use-tis --tis-clip 2.0` |
| 自定义重要性或拒绝采样函数 | 重新加权 | 任何剩余差距 | `--custom-tis-function-path`，Miles 示例中附带掩码版本 |
| 在比率中改用引擎对数概率 | 更改参考基准 | 概率比率的分母 | `--use-rollout-logprobs` |
| 分数中心化（Score centering） | 更改损失函数 | 异策略（off-policy）样本的分数漂移 | `--loss-type score_centering` |
| 样本年龄上限 | 丢弃样本 | 权重陈旧性 | `--max-weight-staleness` |

**截断重要性采样：**每个词元以“训练器概率除以引擎概率”的比值作为权重，并对该权重设定上限截断，以防个别词元主导整步梯度更新。

**分数中心化：**一种独立的损失函数，利用引擎采样器输出的 top-k 概率来校正异策略样本的分数。它会开启引擎的 FP32 输出层，从而增加推理侧的计算与显存开销。

## 我们的实测结果 {#s-the-correction-methods-what-we-measured}

在 GB10 上运行 Qwen3-0.6B 时，有两项机制实际触及了我们的实验：

- 采样重放使对数概率差距降低了 11.5%，从 0.0153 降至 0.0135。具体实验见[第 4.4 节](#s-lower-the-logprob-gap)。
- 确定性推理不在上述列表中，因为它并不能消除任何差距成因。它只让推理引擎自身每次给出重复一致的结果，两侧差距纹丝不动。具体实验见[第 4.5 节](#s-use-deterministic-inference)。

其余校正方法我们尚未实测。它们大多只在 MoE 模型、多轮 rollout、低精度训练、异步训练或 Hopper GPU 场景下才会发挥作用。

## 我们的建议 {#s-the-correction-methods-our-view}

先观察差距数值，再决定选用哪种方法。在采用常规采样的稠密模型上，稳定在 0.015 左右的差距只是该配置下计算内核差异的底噪；使用重新加权方法只是掩盖而非消除它。一旦某次改动后差距显著放大，就说明你引入了新的偏差源：例如新的采样参数、MoE 架构、FP8 rollout 或更陈旧的样本。此时应针对该成因精准匹配对应的校正方法。

```takeaways
- 先尽可能消除偏差成因，再考虑对残余影响进行重新加权。
- 按实际偏差源匹配校正手段：采样器、路由、词元、计算内核或样本陈旧性。
- 启用任何校正方法前后，都在同一随机种子上对比测量差距变化。
```

Sources: 本节参考 Miles main 08752a12 重要性采样、路由重放、采样重放、分数中心化与异步参数；Miles train-infer mismatch 示例；capture/gpu/summary/miles-gb10-lab.json (runs.e6a-base, runs.e11-topp-topk, runs.e6b-det-triton, runs.e6c-det-flashinfer)。
