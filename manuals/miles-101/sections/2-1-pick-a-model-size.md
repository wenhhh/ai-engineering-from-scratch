# 为单块 GPU 选择模型尺寸

> 单块 GPU 上能训练的最大模型，取决于训练器副本与引擎副本能否同时装入内存。

学完本节后，你可以在启动任务前先估算运行所需的内存，并挑出能够顺利跑起来的最大模型尺寸。

**实测结果：**在一块 128 GB 共享内存的 GB10 上，Qwen3-1.7B 在回答截断为 256 token 时能跑通 4 个短步。即使使用同样短的回答，Qwen3-4B 也无法装入。我们未用 1,024 token 的标准配方测试 1.7B 模型。

## 先估算训练器内存 {#s-pick-a-model-size-count-the-trainer-memory-first}

在同卡部署（colocated）任务中，训练器占据了绝大部分内存。使用 Adam 进行全量微调时，需要为每个参数保存模型权重、梯度以及两份优化器状态。在混合精度下，仅这几项在计算激活值之前就约占每参数 16 字节；除此之外，引擎还要持有自己的一份权重副本和 KV 缓存。

| 模型 | 训练器状态估算值 | GB10 实测结果 |
|---|---|---|
| Qwen3-0.6B | 约 10 GB | 可正常训练 |
| Qwen3-1.7B | 约 27 GB | 256 token 长度下可跑通 4 步 |
| Qwen3-4B | 约 64 GB | 256 token 长度下两次均在第一步被 Ray 终止 |
| Qwen3-8B | 约 128 GB | 未尝试，已超过机器总内存 |

上述估算只是下限。激活值、rollout 引擎和进程开销都会额外叠加在上面；下文测得的节点内存占用说明了这些额外开销有多大。

```figure
id: fig-2-1
kind: chart
title: 1.7B 能跑短步，4B 装不下
claim: 4B 模型的训练器状态估算值约占整机一半内存，而两次 4B 运行都触及了 Ray 的内存上限。
caption: 蓝色柱为按每参数 16 字节计算的估算值；玫瑰红柱为 Ray 终止两次 4B 运行时读取到的节点总内存。
```

## 4B 模型发生了什么 {#s-pick-a-model-size-what-happened-with-4b}

Ray 在第一步的训练阶段两次终止了我们的 4B 运行，触发终止时的节点内存分别为 115.86 GB 和 119.18 GB（总可用 121.69 GB）。第二次运行时我们把引擎内存比例从 0.4 降到了 0.2，但仍然被终止。[第 2.3 节](#s-stop-ray-killing-the-job)会展示终止日志、GB10 上出现该现象的原因以及调整方案。

## 选择模型尺寸 {#s-pick-a-model-size-choose-the-size}

1. 先从能够完成任务的最小模型开始。
2. 将参数量乘以 16 字节。在我们这台 128 GB 的 GB10 上，实际边界落在这个估算值的 27 GB 与 64 GB 之间；初步选型时可将显存/内存的一半作为经验上限。
3. 使用真实的回答长度先跑 4 步。在宿主机上用 `free -g` 查看节点内存，或在 Ray 终止行中读取。在 GB10 上，`nvidia-smi` 不会显示显存总量。
4. 只有确认短跑仍有富余内存时，再升一档模型尺寸。

若要训练 4B 及以上的模型，你需要更多 GPU（见[第 6 部分](#s-split-rollout-and-training)），或改用占用更少优化器状态的训练配方。

## 用 LoRA 训练更大的模型 {#s-pick-a-model-size-train-a-larger-model-with-lora}

**LoRA：**低秩适配（Low-Rank Adaptation）。训练器冻结原模型权重，仅在部分网络层旁训练两个小矩阵，只有这些小矩阵需要梯度和优化器状态。

当全量训练状态装不下时，LoRA 是常规解法。在我们运行的 Miles 版本中，只有 Megatron 训练器支持 LoRA；本手册使用的 FSDP 训练器会在启动时直接拒绝 LoRA。如需尝试：

1. 按[第 6.1 节](#s-split-rollout-and-training-choose-the-trainer)的说明切换为 Megatron 训练器。
2. 添加 `--lora-rank 16` 或其他大于 0 的秩；默认秩为 0，表示关闭 LoRA。
3. 只保留一个适配器。在 `--colocate` 模式下，Miles 仅支持训练单个适配器；多适配器需要拆分部署布局。

引擎会直接服务训练器更新的同一个适配器。我们未在 GB10 上测试 LoRA 或 Megatron 训练器，因此无法确定 4B 模型通过这种方式能否在 128 GB 内存上跑通。

```takeaways
- 启动前按每参数 16 字节估算训练器状态内存。
- 在单块 128 GB GB10 上，最多按 1.7B 规划，并用实际回答长度做短跑验证。
- 遇到 Ray 内存终止后，按第 2.3 节的方法缩减任务规模。
- 在租用更多 GPU 之前，可先尝试在 Megatron 训练器上使用 LoRA。
```

Sources: capture/gpu/out-gb10/ray-oom-4b.log; capture/gpu/out-gb10/ray-oom-4b-lowmem.log; capture/gpu/out-gb10/gpu-check.txt; Miles LoRA 参数与 LoRA 文档（main 08752a12）; capture/gpu/summary/miles-gb10-lab.json (runs.e4-0.6b, runs.e4-1.7b, excluded.e4-4b, excluded.e4-4b-lowmem)。
