# 使用路由重放训练混合专家模型

> 路由重放（routing replay）让训练器采用引擎当初选中的同一批专家，从而保证双方在每个 token 上使用相同的权重。

在混合专家（MoE）模型中，路由器（router）会为每个 token 挑选若干个专家。引擎和训练器各自都会运行这个路由器。极微小的数值差异就可能让双方为同一个 token 选出不同的专家，进而用完全不同的权重计算该 token。

学完本节后，你可以判断何时开启路由重放，并了解开启后需要关注哪些事项。

我们未在 GB10 上用 Miles 运行混合专家模型，本页内容整理自 Miles 源码与版本发布说明。

## 为什么 MoE 模型的概率差会更严重 {#s-train-a-moe-model-why-the-gap-is-worse-on-a-moe-model}

在稠密模型（dense model）上，训练器与引擎之间的概率差主要来自微小的舍入差异。而在 MoE 模型上，同样微小的舍入误差足以翻转路由器的专家选择；一旦选出的专家不同，差异就会陡然放大——token 经过了另一组权重，其输出概率可能发生剧烈变化。

因此，即使模型的稠密部分在两侧非常一致，MoE 运行的整体对数概率差也可能远高于稠密模型。

## 开启路由重放 {#s-train-a-moe-model-turn-on-routing-replay}

该标志仅适用于 MoE 模型。像[第 1.1 节](#s-run-grpo-on-one-gpu-add-flags-to-a-run)那样通过 `MILES_EXTRA_ARGS` 添加即可。由于 Qwen MoE 模型体积过大，无法在单台 128 GB 机器上全量训练（见[第 2.1 节](#s-pick-a-model-size)），而我们的启动脚本只拉起单卡，因此请使用匹配你 GPU 规模的启动脚本并传入同一标志：

```bash
-e MILES_EXTRA_ARGS="--use-rollout-routing-replay"
```

**路由重放（Routing replay）：**引擎在 rollout 阶段记录为每个 token 选中的专家，训练器在前向传播时直接复用同一批专家。该标志仅对 MoE 模型有效。

部分模型还需要配合特定的引擎参数。Miles 关于 GLM-5.3-Flash 的文档就要求在开启重放时同时设置 `--sglang-moe-runner-backend triton`。

## Miles 团队实测报告 {#s-train-a-moe-model-what-the-miles-team-reports}

Miles 团队在 8 个节点、每节点 4 张 GB300 GPU 上运行了开启路由重放的同卡 MoE 训练任务，并在 v0.1.1 发布说明中公布了各模型的逐 token 概率差。[参考来源](#s-ref-sources)列出了该发布说明与路由重放论文。

| 模型 | 步数 | 开启重放后的差值 | 奖励 |
|---|---|---|---|
| Qwen3.8-Flash-Next | 5 | 0.0083 至 0.0131 | 0.47 至 0.75 |
| GLM-5.3-Flash | 3 | 0.0085 至 0.0098 | 0.50 至 0.72 |

Miles 文档中的 GLM-5.3-Flash 页面还报告了在 16 个节点、每节点 4 张 GB300 GPU 上运行的更长实验：前 11 步的对数概率差在 0.0068 至 0.0106 之间。

这些结果均是在我们手头没有的硬件上跑出的短步数实验，请将它们理解为配置正常时能达到的参考区间，而非对你的模型的性能承诺。

## 已知限制 {#s-train-a-moe-model-a-known-limit}

如果引擎暂停了一个请求，并在权重更新之后用新权重重新执行 prefill，那么第二次 prefill 产生的路由结果可能会覆盖之前记录的路由信息。Miles 问题追踪器中已有一个未关闭的 issue 跟踪该缺陷。如果你使用了会撤回（retract）请求的暂停模式，请在每次权重更新后重点检查对数概率差。

```takeaways
- 对每一个混合专家模型训练都开启路由重放。
- 逐 step 观察对数概率差，并与未开启重放的运行对比。
- 核对你的模型在开启重放时是否需要配套设置引擎参数。
```

Sources: Miles 路由重放参数与 v0.1.1 发布说明（main 08752a12）; Miles GLM-5.3-Flash 模型文档; Rollout Routing Replay 论文（arXiv 2510.11370）; Miles issue 3277。
