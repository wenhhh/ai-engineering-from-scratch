# 用 FP8 执行 Rollout 并用 BF16 训练

> FP8 rollout 能降低生成成本，但会放大训练器与引擎之间的数值差异，因此需要配合校正手段使用。

rollout 往往是单步中最耗时的阶段。让引擎以 FP8 精度运行，可将每次读取的模型权重字节数减半；与此同时训练器仍保持 BF16 权重，两侧从此有意以不同的数值精度进行计算。

学完本节后，你可以选择合适的低精度模式，并知道应当为它搭配哪种校正方法。

我们未在 GB10 上实跑 FP8 rollout，本页内容整理自 Miles 低精度文档与参数定义。

## 选择混合精度模式 {#s-roll-out-in-fp8-pick-a-mode}

Miles 文档列出了四种混合精度组合方式：

| 模式 | Rollout 精度 | 训练精度 | 适用场景 |
|---|---|---|---|
| 1 | FP8 | BF16 | 想降低 rollout 成本，同时尽量少改动训练侧 |
| 2 | 分块 FP8 | 分块 FP8 | rollout 与训练两侧都需要极致速度 |
| 3 | MXFP8 | MXFP8 | 在数据中心级 Blackwell GPU 上训练 |
| 4 | NVFP4 | NVFP4 | 在数据中心级 Blackwell GPU 上训练 MoE 模型的路由专家 |

建议从模式 1 起步，它只改变引擎加载的检查点。

模式 1 上手最简单，但并非在所有场景下都安全。我们尚未亲自测试以下边界，它们来自公开技术报告：

- 2026 年的一项研究发现，在长度约 4K token 以下的 rollout 中，FP8 推理搭配 BF16 训练的效果与纯 BF16 持平；到 8K token 时开始出现偏离，到 16K token 时训练崩溃。在基座模型本身较吃力的难题上，崩溃出现得更早。
- Miles 团队及其合作者的一篇文章指出，在 30B 到 1T 参数规模的 MoE 模型上，这种精度失配会随模型增大而加剧；他们的解决方案是如模式 2 那样在两侧同时使用 FP8。
- 另一个强化学习框架也针对小模型发出过警告：在每次权重更新时把权重重新量化为 FP8 的耗时，可能比 FP8 在生成阶段省下的时间还要多。

[参考来源](#s-ref-sources)列出了上述研究论文、技术博客和框架文档。

## 配置模式 1 {#s-roll-out-in-fp8-set-up-mode-1}

让引擎加载 FP8 检查点，同时让训练器加载 BF16 权重：

- `--hf-checkpoint` 指向 FP8 检查点，由引擎加载。
- 训练器加载 BF16 权重；在 Megatron 训练器中，通过 `--ref-load` 指向该路径。

模式 1 必须使用 Megatron 训练器。FSDP 训练器自己也会从 `--hf-checkpoint` 加载权重，因此在 FSDP 下两侧都会加载 FP8 检查点。我们的 GB10 实验采用 FSDP，这也是我们没有测试模式 1 的原因之一。

**分块 FP8（Block-wise FP8）：**一种为每 128×128 权重块单独存储一个缩放因子的格式。文档列明其支持 Hopper GPU、Blackwell B200 及更新型号，以及 AMD MI350X 与 MI355X。

使用 `--check-weight-update-equal --check-weight-update-allow-quant-error` 验证第一次权重更新；第二个标志允许校验器容忍 FP8 引入的量化舍入误差。

## 搭配校正方法 {#s-roll-out-in-fp8-pair-it-with-a-correction}

FP8 舍入会加大训练器与引擎之间的对数概率差——这部分差异无法通过任何计算内核设置消除。文档建议将模式 1 与 MoE 路由重放以及可选的带上限重要性采样（capped importance sampling）搭配使用：

- **带上限的重要性采样：**`--use-tis --tis-clip 2.0` 会用训练器概率与引擎概率的比值对每个 token 加权，并将该比值裁剪到上限内。
- **路由重放：**在 MoE 模型上加上 `--use-rollout-routing-replay`，防止 FP8 舍入进一步改变专家选择（详见[第 3.4 节](#s-train-a-moe-model)）。

[第 8.2 节](#s-the-correction-methods)对比了这几种校正方法。

## 需要测量什么 {#s-roll-out-in-fp8-what-to-measure}

在开启与关闭 FP8 rollout 时，分别测量第 0 步及前几步的对数概率差；同时务必对比 rollout 耗时，因为目前对于小模型开启 FP8 究竟能省多少时间尚无实测数据。

文档中为模式 3 和模式 4 列出的硬件为 B200、B300、GB200 和 GB300；我们的 GB10 既不在这份列表里，也不在分块 FP8 的支持列表中，因此无法按文档方式测试这些模式。

```takeaways
- 先从 FP8 rollout 加 BF16 训练起步，但对超长 rollout、高难任务和大 MoE 模型保持警惕。
- 开启量化误差容忍标志，检查第一次权重更新。
- 在 MoE 模型上配合路由重放，并在概率差增大时启用带上限的重要性采样校正。
```

Sources: Miles FSDP actor（main 08752a12，训练器从 hf_checkpoint 参数加载权重）、Miles 低精度文档、权重更新检查参数与重要性采样参数（main 08752a12）; Jet-RL（arXiv 2601.14243）; Unified FP8（LMSYS 博客，2025-11-25）; SkyRL 量化 rollout 文档。
