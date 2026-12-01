# Model Runner V2 改变了什么

> 本节解释新版模型运行器的设计思路，以及为什么异步调度离不开它。

在 vLLM 0.31.0 中同时存在两代模型运行器（Model runner），实际启用哪一代取决于你的启动标志。读完本节后，你可以判断自己的服务正在运行哪一代运行器，并理解为什么某些投机解码方法会悄悄切回旧版。

## 模型运行器负责什么 {#s-what-model-runner-v2-changed-what-a-model-runner-does}

模型运行器驻留在每个 GPU 工作进程内部。它接收调度器选出的批次，组装输入张量，执行前向传播并采样下一个词元；此外，它还负责加载权重、运行启动显存剖析（Profile）以及捕获 CUDA graph。

V1 引擎的第一代运行器膨胀到了 7,500 多行代码。vLLM 团队在设计说明中坦言，第一版存在设计失误与技术债，于是团队从第一性原理出发重写了 Model Runner V2，代码规模缩减到了原来的三分之一左右。

## 两大核心设计 {#s-what-model-runner-v2-changed-two-ideas}

**固定行槽位的请求表。** Model Runner V2 维护一个持久化批处理表，为每个 `--max-num-seqs` 槽位分配固定一行（在我们的 GPU 上默认为 256 行）。每条请求在自己的整个生命周期内独占其中一行，请求被抢占时处理方式与结束时一样会释放该行。每一步中，运行器只需增量更新发生变化的行，而不必每次都重新构建整个批次。

**消除 CPU 等待。** 运行器将工作约束在一条 CUDA 流上，尽量避免 CPU 必须阻塞等待 GPU 的同步点。这使得调度器能够在 GPU 仍在执行当前步的同时，提前规划下一步。这种机制称为异步调度（Async scheduling），在绝大多数生成模型上默认开启。

## 什么时候会退回旧版运行器 {#s-what-model-runner-v2-changed-when-you-get-the-old-runner}

只要 CUDA 环境中安装了 Triton，Model Runner V2 就是默认选项。但在以下场景（以及部分其他情况）下，vLLM 0.31.0 会退回旧版运行器：

- 使用 n-gram、suffix、Medusa 或 MLP 投机提议器方法。
- 使用 Mamba 缓存模式 `all`（该模式已在 0.32 版本中移除）。
- 使用原生 torch.compile 模式，以及部分并行特性（例如张量并行叠加序列并行）。

通过设置 `VLLM_USE_V2_MODEL_RUNNER=0` 或 `=1` 可以强制锁定选择。

这一点在测试投机解码时影响尤其明显：EAGLE3 会继续使用新版运行器和异步调度，而 n-gram 投机解码则会把你切回旧版运行器并关闭异步调度。此时如果直接拿两者对比，测出来的其实是两代运行器之间的差异，而不只是投机算法本身。

## 后续演进方向 {#s-what-model-runner-v2-changed-where-it-goes-next}

vLLM 2026 年第四季度路线图已明确计划彻底移除旧版运行器。自 0.30 起的每个版本都在把更多特性迁移到新版运行器上。如果某个标志目前会把你切到旧版运行器，在长期依赖该组合前请先关注下一版本的演进。

```takeaways
- Model Runner V2 为每条请求保留固定槽位，并消除了 CPU 阻塞等待。
- 它在 CUDA 上默认启用，但部分投机解码方法会退回旧版运行器。
- 在对比两种解码方法时，使用 VLLM_USE_V2_MODEL_RUNNER 锁定运行器版本。
```

Sources: vLLM v0.31.0 源码（vllm/config/vllm.py、vllm/v1/worker/gpu_model_runner.py、vllm/v1/worker/gpu/model_runner.py、vllm/envs.py）、vLLM v0.31.0 文档（docs/design/model_runner_v2.md）、vLLM 2026 年第四季度路线图（Issue 61024）、v0.30.0 与 v0.32.0 发行说明。
