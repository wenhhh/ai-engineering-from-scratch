# 将 SGLang 作为强化学习（RL）的 Rollout 引擎

> 在强化学习中，推理服务端会成为训练循环的一部分，因此它的显存、权重与对数概率全都会变成训练器的问题。

你在用 GRPO 训练模型。每一步中，推理服务端都要写出数千条回答，奖励函数为它们打分，随后训练器更新权重。紧接着在下一步，服务端就必须用这套新权重在刚刚被训练器占用的同一批 GPU 上回答下一批提示词。一套为在线对话设计的推理引擎，原本从不需要在运行途中归还显存或热替换权重，更不需要和另一个程序的数值结果逐比特一致。

学完本节后，你可以完整描述以 SGLang 作为 rollout 引擎的 RL 单步流程、说出各阶段调用的 SGLang HTTP 端点，也能选择合适的权重传输方式，并界定“真在策略（true on-policy）”覆盖与未覆盖的边界。本节示例基于 RadixArk 紧贴 SGLang 维护的 RL 框架 Miles v0.1.2（提交 `a22fd824`）。

## 为过时数值埋单的训练账单 {#s-sglang-as-an-rl-rollout-engine-the-receipt-for-training-on-stale-numbers}

Miles 衍生自 THUDM 的 RL 框架 slime，并保留了 slime 的提交历史。RadixArk 将其称为“面向大规模模型后训练的企业级强化学习框架”。文档并未定义何为“企业级”；在源码里，它意味着三件事：rollout 与训练之间的一致性校验、引擎故障恢复以及可观测性。

这三点之所以存在，是因为 RL 彻底改变了推理服务端的定位：服务端的输出就是训练数据，它报告的对数概率（log probability）正是 PPO 与 GRPO 比值中的“旧策略”。因此，SGLang 算子与训练器算子之间的任何数值偏差，都会直接变成梯度里的偏差。Miles 正是为了防止你拿着与服务端实际采样不符的数字去训练。

## 借用服务端的训练主循环 {#s-sglang-as-an-rl-rollout-engine-the-loop-that-borrows-the-server}

训练驱动代码故意写得很短。在 v0.1.2 中，`train.py` 只有 175 行。当训练器与 SGLang 共用同一组 GPU 时，单步训练的核心逻辑如下：

```python
for rollout_id in range(args.start_rollout_id, args.num_rollout):
    await inference_controller.prepare_rollout(rollout_id)
    rollout_data_pack = await rollout_executor.get(rollout_id)

    if args.offload_rollout:
        ...
            offload_tags = [GPU_MEMORY_TYPE_CUDA_GRAPH]
            if "kv_cache" in args.offload_rollout_level:
                offload_tags.append(GPU_MEMORY_TYPE_KV_CACHE)
            if "weight" in args.offload_rollout_level:
                offload_tags.append(GPU_MEMORY_TYPE_WEIGHTS)
            await inference_controller.offload(tags=offload_tags)
    ...
        await actor_model.train(rollout_id, rollout_data_pack)
    ...
            await offload_train()
            if args.offload_rollout:
                await inference_controller.onload_weights()
        await update_weights(args, actor_model, rollout_executor, inference_controller, rollout_id=rollout_id)
        if args.offload_rollout:
            await inference_controller.onload_kv()
```

把它当成一种“分时租赁”来理解：SGLang 先生成并评分 rollout；接着释放其 CUDA graph、KV 缓存与模型权重；训练器随即加载、训练并卸载自己；然后 SGLang 拿回权重显存、接收新权重，最后再拿回 KV 缓存与 CUDA graph。[图 7.2b](#fig-7-2b) 展示了每个阶段 GPU 显存中驻留的内容。

```figure
id: fig-7-2b
kind: timeline
title: 同卡共置 RL 单步期间的 GPU 显存占用
claim: 在该模式下 SGLang 与训练器从不同时占用 GPU，且 SGLang 只会在新权重到达之后才恢复 KV 缓存。
caption: 从左到右阅读，每列对应 train.py 中的一个阶段，填充格表示该部分显存当前驻留在 GPU 上。来自 Miles v0.1.2 的 train.py 与 inference_controller.py。
```

## 原生 SGLang 为训练器提供的能力 {#s-sglang-as-an-rl-rollout-engine-what-stock-sglang-gives-the-trainer}

这套租借流程完全通过原生 v0.5.22 中已存在的 HTTP 端点驱动 {{code}}。SGLang 的 RL 指南明确了设计原则：SGLang 扮演被训练器调用的库，而不是自己接管训练循环的框架 {{docs}}。Miles 正是把每个推理引擎当作普通的 `sglang serve` 进程，通过 HTTP 进行调度。

**显存释放：**`POST /release_memory_occupation` 按标签释放 GPU 显存，`POST /resume_memory_occupation` 将其恢复。服务端启动时需传入默认关闭的 `--enable-memory-saver`。可用标签包括 `kv_cache`、`weights` 与 `cuda_graph`——文档只列出了前两个，而源码接受全部三个，因此以源码为准。内存节省器只释放物理显存而保留虚拟地址，因此恢复后原先捕获的 CUDA graph 无需重新捕获即可继续生效。该调用会断言服务端处于空闲状态，所以必须先暂停生成。

**暂停与恢复：**`POST /pause_generation` 接受一个模式参数。SGLang 的默认值是 `abort`，会直接中止全部运行中请求；Miles 默认使用 `retract`，把运行中的请求退回等待队列，使它们在权重更新后重新 prefill；第三种模式 `in_place` 则直接保留旧权重算出的 KV 缓存。

**权重更新会话：**先调用 `begin_weight_update`，再执行一次或多次 `update_weights_from_*`，最后调用 `end_weight_update`。之所以要做成会话，是因为量化层在加载后需要执行一次性的重排（repack）——每次参数刷新只重排一次，远比按桶重排省事。会话结束后，调用 `update_weight_version` 盖上新版本戳。任何横跨了权重刷新的请求都会在 `meta_info` 中返回 `weight_versions` 区间，让你看清哪些 token 出自哪套权重。[图 7.2](#fig-7-2) 展示了默认传输方式下的单次更新时序。

```figure
id: fig-7-2
kind: sequence
title: Miles 与 SGLang 之间的一次权重更新
claim: 权重更新是一个完整会话：暂停生成、开启会话、逐桶发送、结束并执行一次重排、更新版本号、恢复生成。
caption: 从上到下阅读。在默认的 NCCL 广播传输下，第 3、4 行会针对每个桶重复执行。来自 Miles v0.1.2 的 weight_update/session.py、protocols/broadcast.py 与 SGLang v0.5.22 的 http_server.py。
```

## 搬运权重的四种方式 {#s-sglang-as-an-rl-rollout-engine-four-ways-to-move-the-weights}

Miles 通过 `--update-weight-transfer-mode` 选择传输方式 {{code}}：

| 模式 | 字节搬运方式 | 适用场景 |
|---|---|---|
| `broadcast`（默认） | 每个流水线阶段一个 NCCL 组，训练器 rank 0 将每个桶广播至全部引擎 GPU | 训练器与引擎分属不同 GPU |
| `broadcast_packed` | 同一通信组，每个桶打包为一个扁平字节张量 | 非共置部署的 Megatron |
| `p2p` | 通过 Mooncake RDMA 直接写入各引擎 rank 公布的 GPU 地址 | 多节点 MoE |
| `disk-delta` | 仅将检查点变更字节写入共享存储，各引擎就地修补本地副本 | 无 RDMA 或 NCCL 链路 |

一旦启用 `--colocate`，Miles 会忽略该参数，一律通过 `/update_weights_from_tensor` 发送 CUDA IPC 句柄。在共置运行中把模式设为 `p2p` 的团队测出的其实是另一条路径，自己却浑然不觉。

**Miles 团队报告了**在 H100 集群上以 1 GB 桶大小测得的 P2P 耗时 {{team 2026-10}}：8 节点 Qwen3-235B-A22B 从 NCCL 广播的 10,754 ms 降至 3,162 ms（缩短 71%）；32 节点 Kimi-K2 从 53,279 ms 降至 7,227 ms（缩短 86%）。但在单节点上 P2P 反而更慢：GLM-4.7-9B-Flash 多花了 68.6%，一个 4 层 GLM-5 测试多花了 72.2%。原因就在设计本身：广播把完整模型发给每个引擎 rank，而在专家并行下每个 rank 实际只需要其中一小部分。

**RadixArk 报告**单步训练中约有 2% 的 BF16 参数会发生变化 {{team 2026-08}}。对于 GLM-4.7-Flash，disk-delta 每次更新的传输负载从 62.4 GB 降至 0.69~0.83 GB，生成暂停时间仅 3 到 5 秒。以上数字来自 2026-08-18 的 Miles v0.1 博客，我们未自行复现。

**我们的立场：**先从单节点同卡共置的 CUDA IPC 路径起步；只有当 rollout 耗时主导整个训练步时再拆到独立 GPU；仅在多节点 MoE 场景（即厂商实测显示显著收益的场景）下选用 `p2p`，其余情况保持 `broadcast`。

## 真在策略（True on-policy）及其边界 {#s-sglang-as-an-rl-rollout-engine-true-on-policy-and-where-it-stops}

在这一模式下，推理引擎与训练器必须算出一模一样的数字。即便给 SGLang 和 Megatron 或 FSDP 喂入完全相同的权重与 token，它们的算子内核仍可能因为归约顺序不同而返回不同的对数概率，导致 PPO 比值里把“策略变了”和“内核不一样”混在一起。Miles 用 `train/train_rollout_logprob_abs_diff` 报告这一差值——在真正的在策略模式下它应当精确等于 0。

首先要明确 SGLang 的两个事实。第一，除非请求是贪心采样或设置了 `SGLANG_RETURN_ORIGINAL_LOGPROB`，否则 SGLang 返回的是经过温度缩放之后的对数概率（见[第 4.6 节](#s-deterministic-inference-and-logprobs)）。当 rollout 用非 1 温度采样、而训练器固定按温度 1 计算对数概率时，训练器就会看到并非由算子差异引起的偏差。

第二，在 v0.5.22 中 `--rl-on-policy-target` 仅接受一个取值 `fsdp`，它会强制启用确定性推理 {{code}}。该模式会将矩阵乘、softmax 与归一化内核全部替换为批不变版本，并强制使用 PyTorch 采样器；除非注意力后端为 `fa3`、`fa4`、`triton` 或 `ascend`，否则还会关闭基数缓存。

Miles 在此基础上通过一套启动计划同时锁定双侧匹配参数，但支持面非常窄：在 v0.1.2 中，唯一的模型配置档案是 Qwen3 稠密系列（Qwen3-0.6B、Qwen3-4B、Qwen3-4B-Base 与 Qwen3-4B-Instruct-2507）。Miles 仓库中的三个开放 issue 揭示了逐比特一致仍会在哪些地方破裂：

- **Issue #1485：**张量并行 2 时 Qwen3-4B 的 `down_proj` 输出存在差异。SGLang 把 38 个部分和分两组各 19 个相加，Miles 则按成对二叉树累加，而 BF16 加法不满足结合律 {{issue radixark/miles#1485}}。
- **Issue #3714：**确定性服务将 NCCL 通道上限锁在 8，而训练器使用 24，导致权重传输报 `Message truncated : received 6144 bytes instead of 2048` 失败 {{issue radixark/miles#3714}}。
- **Issue #3277：**发生回退后，在新权重下重新 prefill 覆盖了原本记录的 MoE 路由，导致返回样本里旧对数概率旁边配着新路由 {{issue radixark/miles#3277}}。

**我们的立场：**在当前版本把 true on-policy 当作 Qwen3 稠密模型的诊断工具，而不要当作所有训练任务都可以随手打开的开关。但无论如何，请在每次运行中记录对数概率差——过大的差值往往意味着权重转换或内核出了问题，而没有任何 RL 算法能修好底层错误。

## 我们在 GB10 上对 Miles 的实测 {#s-sglang-as-an-rl-rollout-engine-what-we-measured-with-miles-on-a-gb10}

我们在单张 NVIDIA GB10 上使用 `radixark/miles:latest` 镜像运行了 GRPO。该镜像包含 Miles 提交 `08752a12` 与 SGLang `0.5.22.dev46+g7b6993a`。模型为 GSM8K 数据集上的 `Qwen/Qwen3-0.6B`，FSDP 与 SGLang 共置在同一张 GPU 上。共运行 12 步，每步以温度 1 对 32 条提示词各采样 8 次，最多生成 1,024 个输出 token，SGLang 静态显存比例设为 0.4。

```listing
title: Miles 日志中的单步 GRPO 记录
source: capture/gpu/out-miles/plain-excerpt.log
lang: text
note: 第一步的 rollout 与训练指标、一次权重更新以及一条警告。过长行已截断。
---
metrics.py:94 - perf 0: {'rollout/raw_reward_unfiltered': 0.62890625, 'rollout/num_training_samples': 256, 'rollout/episode_raw_reward': 0.62890625, 'rollout/episode_response_length/mean': 739.92578125, 'rollout/episode_response_length/median': 759.5, 'rollout
{'train/loss': -4.656612873077393e-10, 'train/pg_loss': -4.656612873077393e-10, 'train/entropy_loss': 0.0, 'train/pg_clipfrac': 0.0, 'train/ppo_kl': 0.0, 'train/ess_ratio': 1.0, 'train/train_rollout_logprob_abs_diff': 0.015336457639932632, 'train/train_rollout_kl': 0.0006840902497060597, 'train/grad_norm': 0.5216571092605591, 'train/lr-pg_0': 1e-06, 'train/step': 0}
timer.py:42 - Timer update_weights end (elapsed: 0.7s)
[2026-10-17 15:55:01] post-warmup freeze_gc failed
```

**我们实测**了各阶段的耗时：SGLang rollout 中位耗时 57.2 秒，速率约 3,113 token/s；随后训练器重算对数概率耗时 25.2 秒、实际训练耗时 80.3 秒；通过 CUDA IPC 向 SGLang 更新权重耗时 0.65 秒；释放 SGLang 显存中位耗时 0.8 秒（最长 4.0 秒），恢复显存耗时 0.9 秒。

```figure
id: fig-7-2c
kind: chart
title: GB10 上单步 GRPO 的分阶段耗时
claim: 在单张 GB10 上，训练器阶段耗时是 SGLang rollout 的 1.8 倍，而权重更新耗时不到一秒。
caption: 12 个步骤各阶段耗时的中位数（秒）。蓝色为 SGLang 生成，紫色为训练器阶段，琥珀色为两者之间的权重更新与显存释放。来自 capture/gpu/summary/miles-gb10.json。
```

在这一模型规模下，rollout 并非瓶颈。在单卡跑 0.6B 模型时，更快的推理引擎最多只能省下约三分之一（35%）的单步时间；而本节重点讨论的权重更新与显存释放总共只花了 2.4 秒。按各阶段中位数相加，整个训练步约耗时 165 秒。

在全部 12 步中，对数概率差稳定在 0.0143 到 0.0163 之间——这正是 true on-policy 模式试图压到 0 的数字，普通模式下训练本身不会消除它。原始奖励在 0.586 到 0.758 之间波动；12 步太短，不足以体现收敛曲线，因此应把这组运行当作耗时与数值偏差测试来读。

### 48 步运行 {#s-sglang-as-an-rl-rollout-engine-forty-eight-steps}

接着我们用完全相同的配置（显存比例 0.4、温度 1、先用默认随机种子）把同一任务跑满 48 步。随着步数推进，策略开始学会解题，rollout 也随之变快。

```listing
title: 48 步训练的最后一步 GRPO 记录
source: capture/gpu/out-miles/plain-48-excerpt.log
lang: text
note: 第 47 步的 rollout 与训练指标、调度器退出日志及作业状态。过长行已截断。
---
metrics.py:94 - perf 47: {'rollout/raw_reward_unfiltered': 0.79296875, 'rollout/num_training_samples': 256, 'rollout/episode_raw_reward': 0.79296875, 'rollout/episode_response_length/mean': 421.73046875, 'rollout/episode_response_length/median': 369.5, 'rollou
{'train/loss': -3.4924596548080444e-09, 'train/pg_loss': -3.4924596548080444e-09, 'train/entropy_loss': 0.0, 'train/pg_clipfrac': 0.0, 'train/ppo_kl': 0.0, 'train/ess_ratio': 1.0, 'train/train_rollout_logprob_abs_diff': 0.014126655645668507, 'train/train_rollo
Subprocess scheduler_0 (pid=3263) crashed with exit code -15. Triggering SIGQUIT for cleanup...
Job 'raysubmit_MKE9XLVeZ87U7iQV' succeeded
```

**我们实测**前 8 步的平均原始奖励为 0.636，后 8 步升至 0.758。回答明显变短，平均长度从 724 token 降至 447 token，在 1,024 token 上限处被截断的样本比例也从 0.33 降至 0.08。由于需要生成的 token 变少，rollout 每步耗时从 60.2 秒降至 32.7 秒，生成速率也从 3,084 升至 3,501 token/s。

```figure
id: fig-7-2d
kind: chart
title: GB10 上的 48 步 GRPO 训练
claim: 在 48 步训练期间，平均原始奖励从 0.636 升至 0.758，被截断样本占比从 0.33 降至 0.08。
caption: 默认随机种子每一步的原始奖励与 1,024 token 截断比例，虚线为随机种子 2 和 3 的原始奖励；均值统计覆盖前 8 步与后 8 步。来自 capture/gpu/summary/miles-gb10.json。
```

相邻两步之间的奖励单步波动最高可达 0.207（第 30 步为 0.801，第 31 步跌至 0.594），因此务必通过多步均值而非单步数值判断趋势。

对数概率差几乎纹丝不动：前 8 步均值 0.0153，后 8 步均值 0.0146，全部 48 步均保持在 0.0138 至 0.0162 之间。在这套 0.6B 模型的 48 步训练中，训练过程并没有弥合这一差距。Miles 将其归因于 SGLang 与 FSDP 内核之间的差异，而 true on-policy 模式正是为此而生。

末尾那几行日志也值得注意：SGLang 调度器打印了 `crashed with exit code -15`，而 Ray 作业随后报告成功。退出码 -15 表示调度器收到了 SIGTERM，这只是作业正常结束清理进程的表现。请以作业整体状态为准，不要单独对着那一行日志告警。

采信此类日志前还有两处细节需要留意：12 步运行中约 30% 的样本触及了 1,024 token 上限，48 步运行中约 20%，因此统计出的奖励包含了尚未写完就被截断的回答；此外，SGLang 在启动时打印过一次 `post-warmup freeze_gc failed`，但随后训练正常进行，此处该警告没有造成任何负面影响。

### 另外两个随机种子 {#s-sglang-as-an-rl-rollout-engine-two-more-seeds}

我们又用 `MILES_SEED=2` 和 `MILES_SEED=3` 把同样的 48 步跑了两遍；该环境变量同时控制训练种子与 rollout 种子。由于 2026-10-18 这台 GB10 在持续负载下三次异常关机（启动日志记录了当天三次短暂重启），这两次运行启用了温控守卫脚本：当 GPU 达到 84 C（或运行前 30 分钟内达到 80 C）时暂停容器，待降至 72 C 及以下（约 45 到 60 秒后）再恢复运行。

在随机种子 2 和 3 合计 9.3 小时的运行中，容器有约 58% 的时间处于暂停状态。暂停进程不会改变其数学计算结果，因此我们认为奖励、长度、截断占比与对数概率差依然有效（不过我们未在同一随机种子上对照测试“暂停”与“不暂停”）；而耗时指标不再有效，因此我们不报告种子 2 和 3 的 rollout 时间。

```listing
title: 随机种子 2 的最后一步记录
source: capture/gpu/out-miles/plain-48-s2-excerpt.log
lang: text
note: MILES_SEED=2 第 47 步的 rollout 与训练指标及作业状态。过长行已截断。
---
metrics.py:94 - perf 47: {'rollout/raw_reward_unfiltered': 0.6484375, 'rollout/num_training_samples': 256, 'rollout/episode_raw_reward': 0.6484375, 'rollout/episode_response_length/mean': 514.0390625, 'rollout/episode_response_length/median
{'train/loss': -5.122274160385132e-09, 'train/pg_loss': -5.122274160385132e-09, 'train/entropy_loss': 0.0, 'train/pg_clipfrac': 0.0, 'train/ppo_kl': 0.0, 'train/ess_ratio': 1.0, 'train/train_rollout_logprob_abs_diff': 0.014963770285248756,
Job 'raysubmit_y4umCbEa8Qp5Bbad' succeeded
```

| 前 8 步均值 / 后 8 步均值 | 默认种子 | 种子 2 | 种子 3 |
|---|---|---|---|
| 原始奖励 | 0.636 / 0.758 | 0.653 / 0.736 | 0.614 / 0.766 |
| 回答长度（token） | 724 / 447 | 712 / 480 | 734 / 456 |
| 1,024 token 截断占比 | 0.33 / 0.08 | 0.30 / 0.12 | 0.34 / 0.09 |
| 对数概率差 | 0.0153 / 0.0146 | 0.0153 / 0.0150 | 0.0156 / 0.0146 |

**我们实测**三个随机种子复现了一致趋势：奖励上升，回答变短，截断占比下降；全部 144 步中的对数概率差均停留在 0.0136 到 0.0164 之间。三个种子相邻两步的最大奖励跳变分别为 0.207、0.160 和 0.203。

### True on-policy 未能在 GB10 上启动 {#s-sglang-as-an-rl-rollout-engine-true-on-policy-did-not-start-on-a-gb10}

随后我们按 Miles 的 Triton 示例设置了 `--true-on-policy-mode`。SGLang 成功启动，但训练器在启动器开始 61 秒后直接报错中止。

```listing
title: FSDP 训练器拒绝 Triton 注意力实现
source: capture/gpu/out-miles/true-on-policy-error.log
lang: text
note: 启动器首行、训练器报错与初始化失败日志。过长行已截断。
---
[2026-10-17 16:28:41.340 launcher] common.py:290 - EXEC: mkdir -p /root/lab/mode
ValueError: Specified `attn_implementation="triton"` is not supported. The only possible arguments are `attn_implementation="eager"`, `"paged|eager"`, `"attn_implementation=flash_attention_2"`, `"attn_implementation=paged|flash_attention_2"`, `"attn_implementa
[2026-10-17 16:29:42.606 trainer_controller_actor] cell.py:251 - ft op=execute phase=fail cell=trainer-engine-actor-00000 fn=init elapsed_s=0.7
```

我们用错了示例里的参数值。在 FSDP actor 中，SGLang 的 Triton 注意力桥接仅在设置了 `torch.version.hip`（即 AMD GPU）时才会启用 {{code}}；在 NVIDIA GPU 上，该参数会直接传给没有 `triton` 注意力的 transformers 库。

Miles 中唯一可用于 NVIDIA 的 true on-policy 契约是将 SGLang 的 `fa3` 后端与 FSDP 的 `flash_attention_3` 配对 {{code}}。我们改用这组契约参数重跑了一遍，观察它会在哪里停下。

```listing
title: GB10 上的契约参数启动日志
source: capture/gpu/out-miles/true-on-policy-fa3-error.log
lang: text
note: SGLang 启动、崩溃以及随后出现的首尾两条 rollout 报错，已略去进程前缀。
---
[2026-10-17 21:03:03] Enable deterministic inference because of legacy rl_on_policy_target.
AssertionError: FlashAttention v3 Backend requires SM>=80 and SM<=90. Please use `--attention-backend flashinfer`.
[2026-10-17 21:03:24] Received sigquit from a child process. It usually means the child failed.
[2026-10-17 21:03:30.637 rollout_executor] http_utils.py:241 - Error: Server error '503 Service Unavailable' for url 'http://172.17.0.3:20035/generate'
[2026-10-17 22:06:46.137 rollout_executor] http_utils.py:241 - Error: Server error '503 Service Unavailable' for url 'http://172.17.0.3:20035/generate'
```

SGLang 启动 21 秒后便退出：它的 FA3 后端仅支持 SM 8.0 到 SM 9.0，而 GB10 是 SM 12.1。在我们运行的 Miles 镜像（提交 08752a12）中，唯一的 true on-policy 契约强依赖 FA3，因此在 GB10 上无法启动。

接下来发生的事才是最该记住的教训：rollout 引擎已经彻底退出，Miles 作业却并没有停下来。它的 rollout 循环持续向路由器发请求，后者不断返回 `503 Service Unavailable`。在接下来的 63 分钟里，日志一共写入了约 200,000 条此类报错，直到我们手动停止容器，作业本身自始至终都没有上报失败（这一个小时里我们未记录 GPU 状态）。

**我们对 GB10 结果的立场：**在规划 true on-policy 运行之前，先核查你的 GPU 和镜像是否同时支持契约两端的算子内核；此外务必同时监控 SGLang 服务端日志而不只看训练器，因为彻底挂掉的 rollout 引擎从外观看上去就像“跑得很慢”。在我们运行的 Miles 提交 08752a12 镜像中，这套契约意味着两侧都用专为 Hopper GPU 编写的 FlashAttention 3。

## Miles 运行在它自己的 SGLang 分支上 {#s-sglang-as-an-rl-rollout-engine-miles-runs-on-its-own-sglang}

Miles 并没有使用本手册其余章节描述的原生 SGLang 发行版。它的 Docker 镜像基于 `lmsysorg/sglang:v0.5.21` 并检出了 `sglang-miles` 分支，v0.1.2 发布锁文件则固定在 SGLang 提交 `b84bec5761a6`。Miles 文档直言不讳：在 Miles 旁边安装原版 `sglang` 或上游 Megatron-LM 是无法工作的 {{docs}}。

Miles 调用的至少四个接口在原生 v0.5.22 中并不存在：用于 disk-delta 的 `/pull_weights` 端点、`register_lora_adapter`、`get_parallelism_info` 以及 `--true-on-policy-contract` 参数。

这个分支本身就是本节最好的注脚：强化学习向推理引擎提出了一系列普通在线服务用户从未提过的需求——它必须能在运行时把显存交还出来并热更新权重，必须能汇报每个 token 由哪一版权重生成，还必须与另一个训练程序实现逐比特一致。其中一部分能力如今已经合入原生 SGLang，其余的则暂时留在专用分支里等待成熟。

**真实故障案例：**Miles 仓库的 issue #860 报告称，对于使用滑动窗口注意力的模型，`/release_memory_occupation` 会“静默地毫无反应” {{issue radixark/miles#860}}。因为滑动窗口 KV 池在构造函数中关闭了内存节省器，导致共置模式下 Megatron 一启动就显存溢出——有用户在 DeepSeek-V4-Flash 上看到 30.19 GB KV 池始终常驻显存。该 issue 在 2026-10-16 仍处于开启状态。在新模型上依赖同卡共置之前，先验证每个显存标签确实把显存释放干净了。

```takeaways
- 严格锁定 Miles 镜像及其发布锁文件，切勿混入原生 SGLang。
- 释放显存前先暂停生成，因为显存释放会断言服务端处于空闲状态。
- 从单节点同卡共置起步，并记住 `--colocate` 会覆盖传输模式设置。
- 仅对多节点 MoE 任务选择 `p2p`，且先实测权重更新时间。
- 每次运行都记录 rollout 与训练的对数概率差；在我们的 48 步实验中，训练不会自行消除该差值。
- 通过多步均值判读奖励变化，因为单步波动可达 0.2。
- GPU 过热时可暂停长周期 RL 作业；我们预期暂停只影响计时，不过未对此做直接对照验证。
- 当 rollout 温度不为 1 而训练器按温度 1 计算对数概率时，设置 `SGLANG_RETURN_ORIGINAL_LOGPROB`。
- 在 v0.1.2 中将 true on-policy 视作仅面向 Qwen3 稠密模型的诊断工具。
- 核查你的 GPU 与镜像是否具备 true on-policy 契约所需的两端算子内核。
- 为 rollout 服务端自身的错误配置告警，否则训练器可能会对着死掉的引擎空等。
```

Sources: Miles v0.1.2 (a22fd824): train.py, release-lock.json, docker/Dockerfile, docs/developer/versions.md, miles/ray/rollout/inference_controller.py, miles/backends/training_utils/weight_update/protocol.py, session.py, protocols/broadcast.py, protocols/cuda_ipc.py, protocols/p2p.py, protocols/delta.py, miles/true_on_policy/model_profiles.py, docs/advanced/p2p-weight-transfer.md；SGLang v0.5.22: python/sglang/srt/entrypoints/http_server.py, python/sglang/srt/managers/io_struct.py (PauseGenerationReqInput), python/sglang/srt/managers/scheduler_components/weight_updater.py, python/sglang/srt/constants.py, python/sglang/srt/arg_groups/fields/exec_.py, python/sglang/srt/arg_groups/choices.py, python/sglang/srt/arg_groups/attention_hook.py, python/sglang/srt/layers/logprob_processor.py, docs/docs/advanced_features/sglang_for_rl.mdx；Miles issues #860, #1485, #3277, #3714；RadixArk 与 LMSYS 文章：lmsys.org/blog/2025-11-19-miles 与 lmsys.org/blog/2026-08-18-miles-v0-1；Miles 提交 08752a12: miles/backends/fsdp_utils/actor.py, miles/true_on_policy/schema.py, examples/infra_features/true_on_policy/run_simple.py 与 run_simple_amd_triton.py；capture/gpu/miles_grpo.py, capture/gpu/miles_summary.py, capture/gpu/out-miles/plain-excerpt.log, capture/gpu/out-miles/plain-48-excerpt.log, capture/gpu/out-miles/plain-48-s2-excerpt.log, capture/gpu/out-miles/plain-48-s3-excerpt.log, capture/gpu/out-miles/plain-48-thermostat.log, capture/gpu/out-miles/true-on-policy-error.log, capture/gpu/summary/miles-gb10.json, capture/gpu/out-miles/true-on-policy-fa3-error.log, capture/gpu/incidents/gb10-boot-list.txt。
