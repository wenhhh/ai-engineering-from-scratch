# 选择阶段间卸载的内存内容

> 在单块 GPU 上，训练器与引擎轮流执行，而卸载（offload）开关决定了每一侧在让出 GPU 时交回哪些内存。

学完本节后，你可以决定一侧运行时另一侧需要释放哪些内存，并在不受温控暂停干扰的情况下评估卸载配置的影响。

**实测结果：**让引擎保持常驻显存，在一分钟左右的 rollout 中节省了 0.6 至 1.8 秒。早先一组对比曾显示出 12% 的差距，但那是回答长度更短导致的假象。

## 了解两个核心开关 {#s-choose-what-to-offload-know-the-two-switches}

`--colocate` 默认会为两侧开启内存卸载。有两个标志可以分别关闭一侧的卸载：

- `--no-offload-rollout` 在训练器工作期间将引擎权重及其 KV 缓存保留在 GPU 上，引擎启动时不启用内存节省模式。
- `--no-offload-train` 在引擎工作期间将训练器权重及其优化器状态保留在 GPU 上。

`--offload-rollout-level kv_cache` 只归还 KV 缓存和 CUDA 图（CUDA graph）内存，同时将引擎权重保留在 GPU 上。

通过 `MILES_EXTRA_ARGS` 为[第 1.1 节](#s-run-grpo-on-one-gpu)的运行添加开关：

```bash
-e MILES_EXTRA_ARGS="--no-offload-rollout --sglang-mem-fraction-static 0.25"
```

训练器侧自带计时器：`perf/sleep_time` 记录训练结束后将状态移回主机内存的时间，并由 Miles 在下一步日志中输出；`perf/wake_up_time` 记录在计算对数概率前将状态重新载入 GPU 的时间。训练开始前引擎释放内存没有单独计时，而权重更新后引擎恢复的耗时记录在 `perf/finalize_and_resume_engines_time` 中。

## 每次只改一个变量，并在相同步数上对比 {#s-choose-what-to-offload-compare-one-change-at-a-time-on-the-same-steps}

我们在同一天跑了一组对照实验：随机种子为 1、共 12 步、两次运行的引擎内存比例均为 0.25，唯一变量就是 `--no-offload-rollout`。

| 配置 | 纯净 rollout 步数 | 纯净 rollout 中位数 | 训练器卸载（全步） | 训练器重载（全步） | 权重更新（全步） |
|---|---|---|---|---|---|
| 默认卸载 | 12 步中的 4 步 | 60.7 秒 | 0.73 秒 | 0.76 秒 | 0.62 秒 |
| 引擎保持常驻 | 12 步中的 3 步 | 56.7 秒 | 0.75 秒 | 0.82 秒 | 0.64 秒 |

表中的“纯净步数”按[前言](#s-front-how-we-tested-it)中的定义统计。

两组中位数覆盖了不同的步号，而 rollout 耗时直接随回答长度变化——早期步骤生成的回答约 800 token，后期约 690 token。因此必须只对比在两次运行中都未受暂停影响的相同步号：

```figure
id: fig-2-2
kind: chart
title: 保持引擎常驻能省下一两秒
claim: 在两次运行均保持纯净的步骤上，让引擎常驻仅使单次 rollout 节省了 0.6 至 1.8 秒。
caption: 每对柱子代表同一天对照实验中步号相同的一步，两次运行在该步的回答长度几乎一致。
```

**我们实测**在第 0、第 1 和第 8 步上收益很小：69.4 秒对 68.0 秒、58.5 秒对 56.7 秒、55.8 秒对 55.2 秒，幅度仅 1% 至 3%。由于两次运行的训练阶段没有任何一步避开温控暂停，因此训练阶段无法做纯净对比；包含暂停在内的全 12 步训练中位耗时分别为 240.3 秒和 239.1 秒。

我们最初跑的一组对比曾显示出更大差距（52.0 秒对 59.1 秒），但那组实验同时改动了内存比例，而且纯净步骤的步号也不同。[实验笔记](#s-ref-lab-notes-results-from-one-run)解释了为什么那组结论不成立。

单靠一个随机种子不足以给两种配置排出高下。在承受温控暂停的 GB10 上，一两秒的收益完全落在步间噪声范围内。

## 决策建议 {#s-choose-what-to-offload-decide}

保持默认卸载设置即可。只有在显存/内存明显富余时，才关闭引擎卸载。当引擎内存比例设为 0.25 时，引擎会在训练器运行期间持续占用约四分之一的 GPU 内存；而在 GB10 上，训练器同样需要这部分内存。[第 2.1 节](#s-pick-a-model-size)展示了 4B 模型留下的余量有多紧张。

```takeaways
- 在测出明确收益之前，保持默认的卸载设置。
- 对比卸载配置时必须对齐相同步号，因为 rollout 时间随回答长度变化。
- 测试卸载标志时保持引擎内存比例不变。
```

Sources: capture/gpu/summary/miles-gb10-lab.json (runs.e3e-base-frac025, runs.e3f-no-offload-rollout-frac025, runs.e6a-base, runs.e3c-no-offload-rollout, runs.e3b-offload-kv, runs.e3d-no-offload-train); capture/gpu/summarize_miles.py; Miles torch_native actor 的 sleep 与 wake_up 实现（main 08752a12）。
