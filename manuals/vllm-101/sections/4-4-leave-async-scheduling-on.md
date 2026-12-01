# 保持异步调度开启

> 对大多数生成式模型而言，异步调度默认就是开启的；不过有几项配置会悄悄把它关掉而不报错。

你听说过异步调度，想知道需不需要手动配置它。学完本节后，你将能够核实服务器是否正在运行异步调度，并列出哪些设置会把它关掉。

**我们的实测结果：** 在降频的 L4 上，关闭异步调度使单用户每 token 生成慢了约 3%；由于当时时钟频率很低且只有两个种子，请将其视为尚待进一步确认的观测结果。

## 了解异步调度的作用 {#s-leave-async-scheduling-on-know-what-it-does}

在同步调度下，每一步都是串行推进的：调度器挑好一批请求，GPU 执行计算，调度器等拿到计算结果后再去挑下一批。调度器忙活的时候，GPU 只能干等。

开启异步调度后，当 GPU 还在执行当前批处理时，调度器已经在同步规划下一批了。它会把尚未采样出结果的 token 先记为占位符（placeholder），确保不会把某个请求调度到超出其长度上限，从而减少 GPU 在步与步之间的空闲等待。[Model Runner V2 架构变化页](#s-what-model-runner-v2-changed)解释了新版运行器是如何支撑这一机制的。

## 了解它何时会开启 {#s-leave-async-scheduling-on-know-when-it-is-on}

在 vLLM 0.31.0 中，该参数有三种状态：`--async-scheduling` 强制开启，`--no-async-scheduling` 强制关闭，不传任何标志则由 vLLM 自动决定。在不传标志时，vLLM 默认开启异步调度，除非出现以下情况之一（仅列举常见情形）：

- 模型是池化模型（pooling model），例如嵌入向量模型。
- 启用了 n-gram、suffix、Medusa 或 MLP speculator 等投机解码方法。（EAGLE、MTP、DFlash、DSpark、GPU n-gram 以及常规草稿模型仍会保持异步调度开启。）
- 开启了流水线并行且底层退回到了旧版模型运行器。
- 当前执行器（executor）本身不支持异步调度。

一旦命中上述条件，vLLM 会自动关掉异步调度。大多数情况日志里会打印一条警告，但池化模型只打一条调试（debug）日志。服务器依然会正常启动运行，所以这个变化很容易被忽略。每次启用新的投机解码方法或调整并行方式后，务必核查启动日志。

## 看看同一配置的两次运行差异有多大 {#s-leave-async-scheduling-on-see-how-much-two-runs-of-one-setting-differ}

2026-10-21，我们在 L4 的[全速时钟会话](#l4-sessions)中用 `Qwen/Qwen3-8B` 跑了两遍完全相同的负载扫描：一次不加标志，一次显式加上 `--async-scheduling`。对于未开启投机解码的该模型，加上这个标志等价于默认配置。

两次运行之间，总输出吞吐最大相差 1.8%，每 token 耗时最大相差 0.8%，而且所有并发档位上的种子区间都彼此重叠。可见在这张卡上，如果两个配置之间的差距只有百分之几且种子区间重叠，那通常只是正常的测试波动。完整对照表见[实验记录参考页](#s-ref-lab-notes)中的 `vllm-b` 与 `vllm-async` 配置。

## 看看关闭它的代价 {#s-leave-async-scheduling-on-see-what-turning-it-off-costs}

**我们实测了** `--no-async-scheduling` 与默认配置的对比，测试于 2026-10-22 在 L4 节点的[共享 GPU 会话](#l4-sessions)中使用 `Qwen/Qwen3-8B` 完成。该卡缓冲池为 2,928 个 token，因此测试了 1 并发和 4 并发。

| 并发用户数（L4 共享 GPU 会话） | 中位 TPOT（开启 / 关闭） | 输出 tok/s（开启 / 关闭） | 中位 SM 时钟频率（开启 / 关闭） | 随机种子数（开启 / 关闭） |
|---|---|---|---|---|
| 1 | 241.7 / 249.6 ms | 3.98 / 3.87 | 375 / 368 MHz | 2 / 2 |
| 4 | 272.6 / 277.2 ms | 13.02 / 12.85 | 428 / 450 MHz | 2 / 1 |

在单用户下，关闭异步调度让单 token 耗时增加了 3.3%，且种子区间没有重叠——这一差距大于前面在同配置两次运行中测到的 0.8% 波动（不过那次波动是在另一张满频卡上测的）。4 并发下耗时增加了 1.7%，但关闭组仅跑了一个种子。

注意测试期间 GPU 频率只有 368 到 450 MHz，远低于满频；且单用户关闭组的中位时钟频率本来就低了 2%，与观测到的耗时差非常接近。因此请把这一结果看作尚待确认的参考：在这些小批大小下差异本身很小，且我们未在满频或高并发下测过。

## 如何决策 {#s-leave-async-scheduling-on-decide}

不要传任何开关，让 vLLM 自己开启即可。如果你启用了投机解码或流水线并行，记得检查日志是否出现异步调度被关闭的警告；一旦看到警告，务必分别在开启与关闭该特性的情况下实测单 token 耗时，因为你同时失去了异步调度的收益。

```takeaways
- 不传额外开关，让 vLLM 自动保持异步调度开启。
- 启用投机解码或流水线并行后，检查启动日志是否有异步调度关闭的警告。
- 若不同配置间只有微小差异且种子区间重叠，应视作运行间正常波动。
```

Sources: capture/gpu/summary/l4.json (load.vllm-b, load.vllm-async, load.vllm), capture/gpu/summary/l4-gpu1.json (load.vllm-fast-b, load.vllm-no-async), vLLM v0.31.0 源码 (vllm/config/scheduler.py, vllm/config/vllm.py, vllm/v1/core/sched/async_scheduler.py), vLLM v0.31.0 官方文档 (docs/design/model_runner_v2.md).
