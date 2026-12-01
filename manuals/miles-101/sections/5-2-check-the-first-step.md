# 在信任运行前先核对第 0 步

> 在第 0 步时，训练器与引擎持有完全相同的权重，因此第一步就能暴露环境配置是否出错。

第 0 步是你成本最低的一次验证。此时尚未发生任何参数更新，训练器与引擎之间的所有差异都来自环境配置，而不是训练本身。

学完本节后，你能检查一次运行的第 0 步，并在模型基于错误数值继续训练之前及时叫停。

## 在第 0 步核对两个必须为 0 的指标 {#s-check-the-first-step-check-two-values-at-step-0}

在第 0 步中，训练器用与引擎相同的权重计算样本的对数概率。因此第 0 步指标行中以下两个值必须为 0：

- `train/ppo_kl`：训练器旧策略与新策略概率之间的 KL 散度；在第一次参数更新前两者完全相等。
- `train/pg_clipfrac`：被裁剪的 token 占比；在第一次更新前不可能有任何样本被裁剪。

Miles 在自己的测试中对这两项加了断言：要求 `train/ppo_kl` 低于 1e-9、`train/pg_clipfrac` 低于 1e-10。但该断言只在 Megatron 训练器开启 `--ci-test` 时于每次 rollout 的首个优化器步执行（可通过 `--ci-disable-kl-checker` 关闭）；在使用 FSDP 训练器或未加该标志时，需要你自己查看这两个值。

我们所有的运行在第 0 步记录的裁剪比例均为 0。

## 将第 0 步概率差与参考区间对比 {#s-check-the-first-step-compare-the-gap-with-your-range}

在 true on-policy 模式之外，由于两侧使用的计算内核不同，训练器与引擎之间的对数概率差永远不会为 0；但在第 0 步时，它依然必须落在健康运行的正常范围内：

| 我们的运行配置 | 第 0 步对数概率差 |
|---|---|
| Qwen3-0.6B，未设 top-p 或 top-k（17 次运行） | 0.0148 至 0.0157 |
| Qwen3-0.6B，top-p 0.95 且 top-k 64 | 0.0136 |
| Qwen3-1.7B | 0.0109 |

这个差值取决于模型与采样器设置，因此请为自己的配置建立参照范围。如果第 0 步差值达到正常范围的好几倍，说明两侧计算的根本不是同一个模型——常见原因是某一侧传错了检查点路径，或者两侧对某种模型格式的读取方式不一致。

## 直接校验权重是否一致 {#s-check-the-first-step-check-the-weights-directly}

先跑一次加了 `--check-weight-update-equal` 的短测试：在[第 1.1 节](#s-run-grpo-on-one-gpu)的运行命令上加入 `-e MILES_NUM_ROLLOUT=2 -e MILES_EXTRA_ARGS="--check-weight-update-equal"`。第一次权重更新结束后，Miles 会直接把引擎权重与训练器权重逐项对比。如果使用 FP8 或其他低精度引擎，请一并加上 `--check-weight-update-allow-quant-error`，以容忍预期的量化舍入误差。

每逢更换新模型或新镜像时跑一次该检查即可，不必每次长跑都开启。

```takeaways
- 查看第 0 步的 train/ppo_kl 和 train/pg_clipfrac，确认两者均为 0。
- 将第 0 步对数概率差与你自己的健康基线区间对比。
- 每更换新模型或新镜像时，用 --check-weight-update-equal 跑一次短测试。
```

Sources: capture/gpu/summary/miles-gb10-lab.json (每次运行的 per_step[0]); Miles 指标校验、Megatron 模型循环与权重更新校验参数（main 08752a12）。
