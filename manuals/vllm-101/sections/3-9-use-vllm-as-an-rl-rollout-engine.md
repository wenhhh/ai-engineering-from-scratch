# 将 vLLM 用作强化学习 Rollout 引擎

> 强化学习（RL）训练器会在训练步之间“借用”推理服务器，而 vLLM 提供了让其休眠、唤醒以及热更新权重的接口路由。

你的 RL 训练器需要先生成一批轨迹样本（rollout），随后更新模型权重。学完本节后，你将能准确说出 RL 框架所调用的各项控制路由及其注意事项。

## 核心循环 {#s-use-vllm-as-an-rl-rollout-engine-the-loop}

一个 RL 训练步分为前后两半：前半段是 rollout 阶段，用当前权重生成回答；后半段是训练阶段，计算损失并更新权重。随后生成端必须在下一次 rollout 开始前拿到新权重。

如果训练和推理共用同一组 GPU，这两半就必须轮流占用同一块显存：生成端要在训练期间把显存让出来，训练完再拿回来。vLLM 服务器为此提供了全套原语，许多主流 RL 框架都在直接调用它们——vLLM 文档列出的使用者包括 verl、OpenRLHF、TRL、NeMo-RL、SkyRL、Prime-RL 等。

## 核心组件 {#s-use-vllm-as-an-rl-rollout-engine-the-pieces}

下面这些控制路由只有在启动服务器时设置 `VLLM_SERVER_DEV_MODE=1` 才会暴露。它们能直接释放显存、替换模型权重并在所有 worker 上执行任意方法，因此绝对不要把开启此模式的服务器暴露到训练器所在网络之外。

**休眠模式（Sleep mode）。** 启动时加上 `--enable-sleep-mode`。调用 `/sleep` 会释放 GPU 显存，调用 `/wake_up` 则重新收回显存。休眠共有两级，在更深的一级中连模型权重也会一并卸载——这非常适合训练器紧接着就要推送新权重的训练步。传入 `--sleep-preserve-parameter-names` 可以把冻结权重留在 GPU 上，免去每步重复搬运。

**暂停与恢复（Pause and resume）。** `/pause` 用于停止新生成任务，`/resume` 用于恢复执行。暂停时可以选择立即中止、等待完成或保留正在运行中的请求。

**权重热更新（Weight updates）。** 训练器先调用 `/init_weight_transfer_engine` 初始化传输，再调用 `/start_weight_update`、推送权重并调用 `/finish_weight_update`。传输可以通过多卡间的 NCCL 完成，或在单机内通过 CUDA 内存句柄完成。`/update_weight_version` 用于记录下一轮 rollout 所使用的权重版本号。

**集合调用（Collective calls）。** `/collective_rpc` 会在每个 worker 上执行指定方法，各框架常用来完成 vLLM 未原生覆盖的定制初始化。

**外部拉起（External launch）。** 配合 `--distributed-executor-backend external_launcher`，`torchrun` 等启动器可以直接在训练器进程内部拉起 vLLM worker，部分共置部署（colocated）框架采用的就是这条路径。

## 手动体验休眠与唤醒 {#s-use-vllm-as-an-rl-rollout-engine-try-sleep-and-wake-by-hand}

以开发模式并开启休眠功能启动服务器，同时用 `--host 127.0.0.1` 把控制路由限制在本机：

```bash
VLLM_SERVER_DEV_MODE=1 vllm serve Qwen/Qwen3-8B --enable-sleep-mode --host 127.0.0.1 2>&1 | tee server.log
```

在第二个终端中依次让服务器休眠、查询状态并唤醒：

```bash
curl -X POST 'http://localhost:8000/sleep?level=1'
curl http://localhost:8000/is_sleeping
curl -X POST 'http://localhost:8000/wake_up'
curl http://localhost:8000/is_sleeping
```

两个 POST 请求都会返回 HTTP 200 和空响应体。第一次 `/is_sleeping` 返回 `{"is_sleeping":true}`，唤醒后返回 `{"is_sleeping":false}`。在调用间隙运行 `nvidia-smi`，就能亲眼看到 GPU 显存占用在休眠时骤降、唤醒后恢复。

我们在 L4 上用小模型 Qwen3-0.6B 实测了 level 1 休眠：两次 POST 均返回 200 空响应体，休眠耗时 1.9 秒，GPU 显存从 14,861 MiB 降到 4,245 MiB，唤醒后完全恢复。日志中的 `Sleep mode freed 10.37 GiB memory` 也印证了释放量。

## 了解 0.31.0 版本下休眠模式的已知问题 {#s-use-vllm-as-an-rl-rollout-engine-know-the-sleep-mode-problems-at-0-31-0}

0.31.0 版本的休眠模式有三个已知缺陷（我们未亲自复现）：

- **level 2 唤醒不会重新加载投机解码草稿模型。** Issue 52479 报告称权重重载只覆盖了目标模型，导致目标模型拒绝所有草稿 token，解码速度退化到不开启投机解码的水平——虽然输出依然正确且没有任何报错。该 Issue 目前仍处于开启状态。
- **level 2 休眠会清空已校准的 KV 缩放因子。** 在带 FP8 KV cache 的 compressed-tensors 检查点上，重新加载权重后的第一条请求返回了 NaN 对数概率以及错误的首个 token。0.32.0 版本修复了这个问题。
- **休眠期间更新权重会让引擎崩溃。** Issue 57853 报告称，若训练器在 `/sleep` 之后、`/wake_up` 之前发送权重更新，引擎进程会发生段错误（segfault）；此时 API 服务器进程虽然还活着，但之后每条请求都会失败。该 Issue 目前仍处于开启状态。

因此，每次 level 2 唤醒之后，务必确保重新加载全部权重、清空前缀缓存，并检查投机解码接受率计数器；此外，永远先唤醒服务器，再由训练器下发权重。

## 检查 rollout 对数概率 {#s-use-vllm-as-an-rl-rollout-engine-check-the-rollout-logprobs}

训练器通常会拿 vLLM 返回的对数概率（logprobs）与自己前向算出来的对数概率做比对。由于底层计算内核不同，两者永远不可能逐位相等。微小且稳定的差值是正常的；如果差值持续扩大，往往意味着新权重没有真正同步到生成端。请在每一步持续监控这个差值。关于为什么相同权重仍会算出不同数值，见[获取可复现的输出结果](#s-get-reproducible-outputs)。

在解读这个差值之前，先确认 vLLM 返回的究竟是哪一种对数概率。开启 top-p 或 top-k 时，绝大多数 token 的两种口径数值都不一样。

**对数概率模式（Logprobs mode）：** 服务器选项 `--logprobs-mode` 决定了 vLLM 为每个 token 返回哪种值。默认是 `raw_logprobs`，即基于完整词表计算的对数概率；`processed_logprobs` 则是经过采样参数过滤调整分布后的对数概率；另外还有 `raw_logits` 和 `processed_logits` 两种模式直接返回 logits。

2026-10-23，我们在 L4 节点的第二张 GPU 上核验了这两种对数概率模式。测试采用 BF16 精度的 `Qwen/Qwen3-0.6B`，16 条 48-token 提示词，temperature=1，top-p=0.9，并以 float32 精度的 Transformers 对相同 token 算出的结果为基准参照。该卡为共享卡且未锁频，但时钟频率不会影响这些概率数值。

```listing
title: 返回对数概率与全词表基准参照的差值
source: capture/gpu/out-l4/logprobs-top-p.txt
lang: text
note: 仅保留两行 vLLM 数据，SGLang 行已省略。
---
engine and mode                                  returned minus reference, median   median absolute
vLLM --logprobs-mode raw_logprobs                0.0000                             0.005
vLLM --logprobs-mode processed_logprobs          +0.0527
```

- `raw_logprobs` 与全词表对数概率一致，内核差异带来的绝对偏差中位数仅为 0.005。
- `processed_logprobs` 会高出 top-p 保留概率质量的负对数；按该公式校验后的残差中位数仅为 8e-9。
- 在 top-p 为 0.9 时，多数采样 token 的保留概率质量低于 0.99，中位偏移量约为 0.053。

因此，如果训练器是在全词表上计算分数，请对齐 `raw_logprobs`；只有当训练器同样在保留集合上打分时，才去对比 `processed_logprobs`。

本项未完整实测：我们只在小模型上跑过这一次 level 1 休眠校验与对数概率核对，尚未测过 level 2 休眠或权重传输耗时。我们的《Miles 101》手册使用 SGLang 作为生成端实测了同一套 RL 循环。

```takeaways
- 利用休眠为训练释放 GPU 显存，训练结束后再唤醒收回。
- 权重热更新是一组由训练器通过服务器路由发起并收尾的传输流程。
- 在每个训练步持续追踪生成端与训练端对数概率之间的偏差。
- 让 --logprobs-mode 与训练器实际计算概率的词表口径保持一致。
- 在 0.31.0 下，level 2 唤醒后记得检查草稿接受率，且务必先唤醒再推送权重。
```

Sources: vLLM v0.31.0 源码 (vllm/config/model.py, vllm/config/parallel.py, vllm/entrypoints/serve/dev/sleep/api_router.py, vllm/entrypoints/serve/dev/rlhf/api_router.py, vllm/entrypoints/serve/dev/rpc/api_router.py, vllm/distributed/weight_transfer/base.py, vllm/distributed/weight_transfer/factory.py, vllm/distributed/weight_transfer/nccl_engine.py, vllm/distributed/weight_transfer/ipc_engine.py), vLLM v0.31.0 官方文档 (docs/training/rlhf.md, docs/training/async_rl.md, docs/features/sleep_mode.md, docs/training/weight_transfer/), v0.31.0 与 v0.32.0 发布说明, vLLM issues 52479 与 57853, v0.32.0 发布说明 (level 2 休眠与已校准 KV 缩放因子), capture/gpu/out-l4/livecheck-2026-10-22.txt, capture/gpu/out-l4/logprobs-top-p.txt.
