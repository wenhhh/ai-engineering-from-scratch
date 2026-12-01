# 按症状排查故障

> 从你观察到的现象入手，每个条目都会给出最可能的根因、排查方法以及修复手段。

前六条是我们在 GB10 上亲身遇到的问题：包括五种失败运行的症状以及一种发热导致的耗时波动。第七条以我们的健康运行作为对照基线；第八条来自 Miles 与 SGLang 的源码及文档；其余条目则整理自 Miles 问题追踪中的社区报告。第八条及其后的条目我们尚未在本地复现。

读完本节后，你将能够根据第一现象定位失败或异常运行的根因。

```figure
id: fig-7-1
kind: decision
title: 从你看到的现象开始排查
claim: 我们实测遇到的五种症状各有明确的首要排查项和修复方法。
caption: 来自我们实测运行的五种症状。下方条目还补充了因缺少奖励模块导致挂起、健康运行基准对照、一条文档说明，以及五条源自问题报告的故障现象。
```

## GPU 空闲但日志持续暴涨 {#s-troubleshoot-by-symptom-the-gpu-is-idle-and-the-log-keeps-growing}

- **原因：**rollout 推理引擎已经崩溃，而训练器仍在不断向它发送请求。
- **检查：**统计最近几分钟日志中 `503 Service Unavailable` 的出现次数。我们失败的那次运行每完整一分钟就写入超过 2,600 条 503；而每条提示词生成 16 个回答的健康运行，只会在短时间内突发少量 503，随后归零。
- **修复：**立即停止运行，然后回溯查看第一条 503 错误上方的引擎日志。所有无人值守的运行都应配合[第 1.2 节](#s-add-a-watchdog)的看门狗启动。

## 奖励模块导入报错后任务卡死 {#s-troubleshoot-by-symptom-the-run-hangs-after-a-reward-import-error}

- **原因：**Miles 无法导入 `--custom-rm-path` 指定的模块，通常是因为 `PYTHONPATH` 没有覆盖到实验目录。
- **检查：**在日志中查找包含自定义奖励模块名称的 `ModuleNotFoundError`，且其后再无 `rollout 0` 日志行出现。
- **修复：**任务不会自行退出，看门狗也不会触发停止——因为此时引擎只会输出极少数几次 503 错误。在我们的测试中，该作业一直空挂了两个小时。请手动停止容器，按[第 3.5 节](#s-write-a-custom-reward)修复 `PYTHONPATH` 后重新启动。

## 引擎启动即报 FlashAttention 3 错误 {#s-troubleshoot-by-symptom-the-engine-stops-at-start-with-a-flashattention-3-error}

- **原因：**运行配置请求使用 FlashAttention 3（通常是因为开启了严格同策略模式），但当前 GPU 不在其支持范围内。
- **检查：**在引擎日志中查找 `FlashAttention v3 Backend requires SM>=80 and SM<=90`。
- **修复：**在非 Hopper 架构的 GPU 上，关闭严格同策略模式并改用默认注意力后端。具体限制见[第 4.6 节](#s-know-the-true-on-policy-limits)。

## 作业因 Ray OutOfMemoryError 中止 {#s-troubleshoot-by-symptom-the-job-stops-with-a-ray-outofmemoryerror}

- **原因：**在统一内存架构上，Ray 将整机内存作为一个整体计数；当节点总内存接近耗尽时，Ray 会主动杀掉超过阈值的 worker。
- **检查：**日志出现类似 `Memory on the node ... was 115.86GB / 121.69GB` 的提示，但没有任何 CUDA 显存不足报错。
- **修复：**换用更小的模型或减少单步工作量，同时保留 Ray 默认内存阈值不变。单纯调低引擎静态显存占比对我们的 4B 运行并无帮助。详情见[第 2.3 节](#s-stop-ray-killing-the-job)。

## 训练器拒绝所指定的注意力实现 {#s-troubleshoot-by-symptom-the-trainer-rejects-the-attention-implementation}

- **原因：**向训练器指定了一个当前安装的 transformers 库不认可的注意力后端名称，例如 `triton`。
- **检查：**日志抛出 `ValueError`，其中会列出 transformers 当前支持的注意力实现列表。
- **修复：**从该列表中选择受支持的实现。在我们的 GB10 上，我们直接保持训练器默认设置不变。

## 每次运行的单步耗时飘忽不定 {#s-troubleshoot-by-symptom-step-times-change-from-run-to-run}

- **原因：**GPU 过热触发了温控暂停或降频。我们预期这不会改变采样结果与奖励分数，但尚未进行实测验证。
- **检查：**查看[第 1.2 节](#s-add-a-watchdog-guard-the-gpu-heat)温控保护的暂停日志，以及运行期间的 GPU 时钟频率。
- **修复：**只统计未发生暂停的干净步骤耗时，并且只在同一轮会话内做对比。具体规则见[第 5.3 节](#s-repeat-a-run)。

## 第 0 步对数概率差距远超正常范围 {#s-troubleshoot-by-symptom-the-gap-at-step-0-is-far-above-your-range}

- **原因：**推理引擎与训练器加载的不是同一份权重，或者两者读取同一份权重时使用了不同的格式。
- **检查：**将第 0 步的 `train/train_rollout_logprob_abs_diff` 与你的健康基准运行对比。在我们的 Qwen3-0.6B 运行中，该值稳定在 0.0148 到 0.0157 之间。
- **修复：**在训练器基于错误数值继续更新前立即停止运行，核对两侧各自的模型检查点路径。

## 引擎在启动阶段显存溢出 {#s-troubleshoot-by-symptom-the-engine-runs-out-of-memory-at-start}

- **原因：**`--sglang-mem-fraction-static` 与当前 GPU 不匹配。在 `--colocate` 模式下，引擎启动时训练器可能已经占用了一部分显存。比例过高会挤占激活值与 CUDA graphs 空间；比例过低则会让 KV 缓存空间严重不足。
- **检查：**在引擎启动或首个批次时出现 CUDA 显存溢出错误，但没有 `Ray OutOfMemoryError`。比例过低不一定导致引擎崩溃：请检查 `KV Cache is allocated` 日志行中的 `#tokens` 数值。在我们设为 0.02 的实测中，引擎虽以 3,082 个词元勉强启动，但首次 rollout 耗时飙升至 386 s（对比 0.25 时的 61 s）。
- **修复：**对于前一种情况逐步调低该比例，后一种情况则逐步调高，每次按 0.05 或 0.1 调整。Miles 文档建议在 `--colocate` 下设为 0.8 或更低，我们的运行使用了 0.4。[SGLang 101 第 3.2 节](https://aiengineeringfromscratch.com/manual-sglang-101.html#s-mem-fraction-static-and-startup-sizing)详细解释了引擎如何划分这部分内存。

## 小数奖励让本应为零的组优势出现偏移 {#s-troubleshoot-by-symptom-a-reward-function-with-fractions-moves-a-group-that-should-stay-}

- **原因：**问题追踪中的一份报告显示，一组 16 个得分同为 0.3 的回答，由于 float32 舍入误差产生了微小的非零优势值。使用 0 和 1 的二值奖励不会遇到此问题。
- **检查：**同一组内所有回答奖励完全相同，但计算出的优势值却不为 0。
- **修复：**尽量使用 float32 可以精确表示的奖励数值，或自行在分组计算中对这类全等组做判零检查。

## 开启 FSDP 卸载后训练出现异常 {#s-troubleshoot-by-symptom-training-goes-wrong-after-offload-on-fsdp}

- **原因：**问题追踪中的一份报告指出，在两张及以上 GPU 上使用 FSDP2 卸载训练器状态时，若模型层无法在各 rank 间均匀切分，卸载可能会破坏不均等的分片。
- **检查：**在首次卸载后出现非有限值（NaN/Inf）、损失或梯度范数骤增，或集合通信超时，且模型存在无法按 rank 均分的层结构。
- **修复：**改用 `--no-offload-train` 跑一次对比验证，并持续关注该 issue 的代码修复进展。

## 多卡下权重更新失败 {#s-troubleshoot-by-symptom-the-weight-update-fails-on-many-gpus}

- **原因：**来自问题追踪中的两份报告：其一，带有流水线并行的同卡权重更新在 NCCL 2.29 和 2.30 上配合 tuner 插件时会崩溃，升级至 NCCL 2.31 后修复；其二，双卡开启确定性推理时引擎使用的 NCCL 通道数与训练器不同，导致传输因尺寸不匹配而失败。
- **检查：**权重更新阶段出现段错误（segmentation fault）或 `Message truncated` 错误。
- **修复：**第一种情况请升级至 NCCL 2.31 及以上版本；第二种情况在修复发布前，请先关闭多卡引擎上的确定性服务模式。

## 并发未完成请求达数百条时 rollout 变慢 {#s-troubleshoot-by-symptom-rollout-gets-slow-with-hundreds-of-open-requests}

- **原因：**问题追踪中的一份报告测出客户端开销会随未完成请求数量增长而显著上升：256 个并发未完成请求时耗时 4.8 s，到 1,536 个时涨至 43.7 s。
- **检查：**rollout 耗时随并发增加的增速明显快于样本数量本身。
- **修复：**控制单个引擎上的未完成请求数量上限，或关注该 issue 对应的客户端优化进展。

## 启动脚本杀掉了你自建的 Ray 集群 {#s-troubleshoot-by-symptom-the-launcher-stops-a-ray-cluster-you-started-yourself}

- **原因：**问题追踪中的一份报告指出，六个智能体示例启动脚本会清理所有命令行里包含 `sglang` 的进程；当配合 `MILES_SCRIPT_EXTERNAL_RAY=1` 使用时，这会顺带停掉你的 Ray 集群。
- **检查：**每当 Miles 运行结束，你在同一集群上的其他 Ray 任务也随之终止。
- **修复：**在修复合入前，从这些启动脚本中删去清理命令，或为 Miles 单独分配一个独立 Ray 集群。

```takeaways
- 排查时从日志里最早出现的症状入手，先看推理引擎日志，再看训练器日志。
- 为所有无人值守的运行配备看门狗。
- 对来自问题追踪的条目，应将其视为待核查的线索，而非我们已实测复现的结果。
```

Sources: Miles main 08752a12 训练后端文档；镜像构建版本 0.5.22.dev46 中的 SGLang 显存规划代码；capture/gpu/out-gb10/engine-died-503.log；capture/gpu/out-gb10/engine-died-count.txt；capture/gpu/out-gb10/503-bursts.txt；capture/gpu/out-gb10/ray-oom-4b.log；capture/gpu/out-gb10/thermostat.log；capture/gpu/summary/miles-gb10-lab.json；manuals/sglang-101/capture/gpu/out-miles/true-on-policy-error.log；Miles issues 3649, 3714, 4003, 4019, 4134, 4238；capture/gpu/out-gb10/custom-rm-noenv-hang.txt（实测核对，2026-10-23）；capture/gpu/out-gb10/frac-low-kv.txt（实测核对，2026-10-23）。
