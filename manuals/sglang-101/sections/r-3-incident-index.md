# 故障索引

> 本手册中以案例形式讲述的各项故障汇总，列出症状、原因、修复或状态以及对应讲解章节。

各节均以真实故障作为证据，分别源自 SGLang 或 Miles 的 issue、pull request、一线工程报告或我们自己的采集运行。本索引按手册各部分排列，方便你根据日志中遇到的症状快速检索。标注的开启（open）或已关闭（closed）状态核实于 2026-10-16。

## 我们的采集记录 {#s-ref-incident-index-our-capture}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| 并发 32 时显存耗尽（[日志](manuals/sglang-101/capture/out/oom-exploratory.log)） | Metal 报错 `Insufficient Memory`，整个服务端进程树退出 | KV 池占用了启动时所见可用内存的 87% | `--mem-fraction-static 0.4` | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| MLX 下开启 `--disable-overlap-schedule`（[日志](manuals/sglang-101/capture/out/server-no-overlap.log)） | 首个真实批处理触发 `RuntimeError`，随后服务端通过 SIGQUIT 退出并终止进程树 | 关闭重叠调度的路径仍会以分属两个设备的张量调用 `FutureMap.stash` | 0.5.22 中仍未解决；保持重叠调度开启 | [2.4](#s-the-overlap-scheduler) |
| 向进程组发送 SIGTERM（[日志](manuals/sglang-101/capture/out/server-default.log)） | 日志记录关闭时发生崩溃 | 调度器子进程先退出，父进程随即进入崩溃路径而跳过排空（drain） | 仅向主进程发送 SIGTERM | [7.1](#s-operating-sglang) |
| GB10 上的内存守护拦截（[记录](manuals/sglang-101/capture/gpu/incidents/gb10-memory-guard-pauses.txt)） | 调度器分配 KV 池时启动中止；我们未保留那几次启动的服务端日志 | 机器上的守护进程拦截了 5 秒内暴涨至 36.7 GiB 的调度器 | 为服务端关闭或配置该守护进程 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| GB10 上驱动报错 `NV_ERR_NO_MEMORY`（[记录](manuals/sglang-101/capture/gpu/incidents/gb10-driver-no-memory.txt)） | 内核日志出现成批的驱动显存不足记录 | 这些记录集中在 2026-10-16 首次尝试启动当天；因未保留当天日志，无法与单次启动一一对应 | 后续采集中的所有服务端均恢复健康；应基于健康端点告警而非该日志行 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| 在无 CUDA 工具链的 L4 主机上使用 pip 安装（[记录](manuals/sglang-101/capture/gpu/incidents/l4-toolchain-failures.txt)） | 连续四次启动失败，依次缺少 `Python.h`、`nvcc`、FlashInfer 头文件与 `-lcudart` | 启动时编译算子内核需要完整的编译工具链 | 使用官方镜像或在装有完整 CUDA 工具链的主机上运行 | [7.1](#s-operating-sglang) |
| 开启 `HF_HUB_OFFLINE=1` 运行基准测试（未保留日志） | 尽管本地磁盘已有模型，使用 `random` 数据集仍失败 | 该数据集会从 Hugging Face Hub 下载 ShareGPT | 改用 `--dataset-name random-ids` 或指定本地 `--dataset-path` | [7.1](#s-operating-sglang) |
| L4 上设置 `--chunked-prefill-size 8192`（[记录](manuals/sglang-101/capture/gpu/incidents/l4-chunk-8192-prefill-graph-oom.txt)） | 启动阶段以 PyTorch `INTERNAL ASSERT FAILED` 结束 | 8,192 个 token 对应的 prefill 图所需显存超出了 KV 池剩余的 2.33 GB | 在 24 GB 显卡上保持默认的 4,096 分块大小 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| `--tp-size 2` 与被占用的第二张 L4（[记录](manuals/sglang-101/capture/gpu/incidents/l4-tp-unbalanced-memory.txt)） | 启动时报 `RuntimeError: The memory capacity is unbalanced` | 另一用户的两个 Pod 占用了第二张 GPU 的 3.5 GB 显存 | 使用无其他任务占用的 GPU，或改用单卡 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| 在两张 L4 上通过 TCP 分离运行 prefill 与 decode（[记录](manuals/sglang-101/capture/gpu/incidents/l4-pd-mooncake-tcp-queue.txt)，[汇总行](manuals/sglang-101/capture/gpu/incidents/l4-pd-summary-lines.txt)） | 基准测试将所有请求计为成功，但重分词输出 token 数为 0，平均 TTFT 为 0.00 ms | 通往较小 decode 池的传输队列打满，传输会话崩溃 | 评估所有 PD 分离基准测试时务必核对 `Total generated tokens (retokenized)` | [6.3](#s-prefill-decode-disaggregation) |
| L4 上的 vLLM FlashInfer 采样器（[记录](manuals/sglang-101/capture/gpu/incidents/l4-vllm-flashinfer-jit.txt)） | JIT 编译后出现 `Engine core initialization failed` | 安装环境中的 CUDA 编译器与 CUDA 工具链头文件版本不匹配 | 贪心基准测试中设置 `VLLM_USE_FLASHINFER_SAMPLER=0` | [5.3](#s-reading-other-peoples-benchmarks) |
| Miles 使用 `--attn-implementation triton`（[日志](manuals/sglang-101/capture/gpu/out-miles/true-on-policy-error.log)） | `ValueError: Specified attn_implementation="triton" is not supported` | 训练器侧不支持 Triton 后端 | 改用训练与推理双方均支持的后端契约 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| GB10 上运行 Miles true on-policy（[日志](manuals/sglang-101/capture/gpu/out-miles/true-on-policy-fa3-error.log)） | SGLang 因 FA3 计算能力断言退出，随后作业在 63 分钟内记录约 200,000 条 `503` 错误却未终止失败 | FA3 仅支持 SM 8.0 至 9.0，而 rollout 循环会不断重试已死亡的引擎 | 同时监控 SGLang 日志，并核查契约算子是否兼容当前 GPU | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| Miles 负载下 GB10 关机（[记录](manuals/sglang-101/capture/gpu/incidents/gb10-boot-list.txt)） | 机器在 2026-10-18 三次异常关机 | 系统日志未记录具体原因 | 通过脚本在 GPU 达到 84 C 时暂停容器 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| Qwen3-30B-A3B 的 EAGLE-3 草稿模型 | 启动被拒：目标上下文长度 262144 大于推导的 2048 | 草稿模型配置声明的最大位置数为 2,048 | 按 SGLang cookbook 设置 `SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1`；Qwen3-8B 草稿模型声明了 40,960 个位置，无需该变量即可启动 | [4.4](#s-speculative-decoding) |
| L4 扫描中的过热降频（[记录](manuals/sglang-101/capture/gpu/incidents/l4-thermal-throttle.txt)） | CUDA graph 未体现出任何收益，同一测量点不同随机种子相差达 49% | GPU 0 温度达 87 °C，触发温控降频，SM 时钟从 2,040 MHz 降至 360 MHz | 每次运行都必须记录 GPU 时钟频率与温度 | [5.1](#s-sglang-benchmark-serving) |
| 默认服务端在温度 0 下的输出（[日志](manuals/sglang-101/capture/gpu/out-gb10/determinism.txt)） | GB10 上 5 次完全相同的请求返回了 2 种不同回答 | 我们的运行中未单独隔离具体根因 | 开启 `--enable-deterministic-inference` 后 5 次返回同一回答 | [4.6](#s-deterministic-inference-and-logprobs) |

## 第 1 部分与第 2 部分：请求路径 {#s-ref-incident-index-part-1-and-part-2-the-request-path}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| LinkedIn 一线报告，2026-02 | 小型排序模型的 P99 延迟高达数秒 | 分词、ZMQ 消息、垃圾回收、GIL 与调度器开销 | 批量分词、专用打分路径以及预热后执行 `gc.freeze`（pull request 9241） | [1.2](#s-check-that-the-server-is-healthy), [2.1](#s-sglang-serve-and-the-three-processes) |
| [#36889](https://github.com/sgl-project/sglang/issues/36889) | 传入 `--max-running-requests 8` 未报错，但吞吐量始终停在 2 路并发 | Mamba 状态缓存将运行请求上限限制为 2 | 仅有一条 info 日志提示该上限 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| [#8463](https://github.com/sgl-project/sglang/issues/8463) | 反复打印 `KV cache pool is full. Retract requests.`，随后健康检查失败 | 回退未能释放足够显存并陷入循环 | 已无修复关闭；在 0.5.22 中调度器会中止最后一个请求 | [2.3](#s-admission-and-retraction) |
| [#26248](https://github.com/sgl-project/sglang/issues/26248) | 发生回退后 decode 速度从约 429 暴跌至 20~38 token/s | 未记录具体原因 | 因长期无活动而关闭 | [2.3](#s-admission-and-retraction) |
| [#14972](https://github.com/sgl-project/sglang/issues/14972) | 开启重叠调度时，使用率 94% 报 `KV cache pool is full` 后发生分配失败 | 回退逻辑未计入一步之后即将完成的请求 | pull request [#15626](https://github.com/sgl-project/sglang/pull/15626) 未合并即关闭；0.5.22 调度器已妥善处理 | [2.4](#s-the-overlap-scheduler) |
| [#34740](https://github.com/sgl-project/sglang/issues/34740) | 反分词开销随输出长度呈平方级增长 | 未能拼成完整字符的字节 token 始终无法推进偏移量 | 开启 | [2.5](#s-streaming-stop-strings-and-the-openai-api) |

## 第 3 部分：KV 缓存 {#s-ref-incident-index-part-3-the-kv-cache}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| [#39675](https://github.com/sgl-project/sglang/issues/39675) | 在 Apple MPS 上首次 prefill 即显存不足 | 未知容量使默认比例被设为 0.95 | 显式设置 `--mem-fraction-static` | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| [#42510](https://github.com/sgl-project/sglang/issues/42510) | 草稿模型 KV 池分配失败 | 测算目标模型 KV 池大小时，草稿模型副本仍驻留在显存中 | 已报告 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| [#6027](https://github.com/sgl-project/sglang/issues/6027) | DeepSeek-V3 在 64K token 提示词的注意力阶段显存不足 | 日志显示可容纳 274,934 个 KV token，但注意力计算仍溢出 | 调低内存分配比例 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| [#43201](https://github.com/sgl-project/sglang/issues/43201) | 旧文章提到的 `ChunkCache` 类已不复存在 | 该类已于 2026-10-08 删除 | `--disable-radix-cache` 改为构建禁用状态的 `UnifiedRadixCache` | [3.3](#s-radixcache) |
| [#32459](https://github.com/sgl-project/sglang/issues/32459) | 开启 EAGLE 后深提示词缓存命中率从 97% 降至 40%~53% | 投机解码额外的 KV 开销迫使基数树驱逐已有提示词 | 每新增一项特性都要重新实测命中率 | [3.3](#s-radixcache) |
| [#35129](https://github.com/sgl-project/sglang/issues/35129) | 命中率仅 66.8%，且 HiCache 回载时驱逐了其他会话 | 系统提示词中的随机哈希与轮换消息，外加无可用空间的回载 | 修改提示词后命中率升至 94.4% | [3.4](#s-prefix-friendly-prompts), [3.5](#s-eviction-policies-and-hicache) |
| Jarvislabs 一线报告，2026-08 | 23% 的输入 token 被重复计算 | 请求被路由到了不持有其前缀的服务端 | 用请求头将同一会话固定到单张 GPU 后，命中率从 64.7% 升至 92.1% | [3.4](#s-prefix-friendly-prompts), [6.4](#s-sgl-model-gateway) |
| [#30760](https://github.com/sgl-project/sglang/issues/30760) | 一个张量并行 rank 在预取检查处永久等待，而其他 rank 已继续执行 | 未记录具体原因 | 已报告 | [3.5](#s-eviction-policies-and-hicache) |
| [#42465](https://github.com/sgl-project/sglang/issues/42465) | 开启 HiCache 时，突发 540,000 token 的提示词导致全部 rank 卡死 | 未记录具体原因 | 关闭 HiCache 后相同提示词正常运行 | [3.5](#s-eviction-policies-and-hicache) |
| [#39830](https://github.com/sgl-project/sglang/issues/39830) | 20 次主机层缓存命中全部返回流利却对应其他提示词的回答 | 混合线性注意力模型命中了 HiCache 主机层缓存 | 信任缓存前务必先测试混合模型 | [3.6](#s-hybrid-models-and-the-cache) |
| [#22935](https://github.com/sgl-project/sglang/issues/22935) | 完全相同的提示词未复用任何 token | 节点分裂产生了不含 Mamba 状态的节点 | 针对重复提示词查看 `#cached-token` | [3.6](#s-hybrid-models-and-the-cache) |
| [#37834](https://github.com/sgl-project/sglang/issues/37834) | 命中率从 88.2% 跌至 65.9%，TTFT 从 226 ms 升至 1,063 ms | 某选项强制启用了 `no_buffer` Mamba 策略 | 除非实测更优，否则保持 `--mamba-radix-cache-strategy auto` | [3.6](#s-hybrid-models-and-the-cache) |
| [#36131](https://github.com/sgl-project/sglang/issues/36131) | 混合 SWA 模型的单路 decode 速度下降 | 新默认值释放了窗口之外的 SWA 槽位 | 已报告 | [3.6](#s-hybrid-models-and-the-cache) |

## 第 4 部分：每次前向传播 {#s-ref-incident-index-part-4-each-forward-pass}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| [#23769](https://github.com/sgl-project/sglang/issues/23769) | DeepSeek-V4-Pro-FP8 在图捕获期间退出 | 开启注意力数据并行后，图批大小按单个 rank 计 | 调小图批大小或降低显存占比 | [4.1](#s-forwardmode-and-cuda-graphs) |
| [#36478](https://github.com/sgl-project/sglang/issues/36478) | Python API 中传入 `disable_piecewise_cuda_graph=True` 抛出 `TypeError` | pull request #23906 将该字段移入分阶段图配置 | 改用 `cuda_graph_backend_prefill="disabled"` | [4.1](#s-forwardmode-and-cuda-graphs) |
| joshua8.ai 一线报告，2026-01 | SGLang 在 SM120 显卡上仅能以 eager 模式运行，且 NVFP4 无法运行 | 新硬件架构支持尚未完备 | 对比引擎前先核查图捕获与权重格式支持情况 | [4.1](#s-forwardmode-and-cuda-graphs), [4.3](#s-quantization) |
| [#17411](https://github.com/sgl-project/sglang/issues/17411) | H20 上的中位 ITL 从 39.44 ms 退化至 283.52 ms | FlashInfer 0.6.1 在 Hopper 注意力算子上出现性能回退 | SGLang 将 Hopper 默认后端改为 `fa3` | [4.2](#s-attention-backend) |
| Cloudflare 一线报告，2026-08 | BF16 KV 缓存在并发 64 时显存耗尽 | 显存空间不足 | 改用 FP8 KV 缓存后可容纳两倍 token | [3.1](#s-kv-bytes-per-token-and-the-kv-pool), [4.3](#s-quantization) |
| Pivot News 摘要，2026-05 | 混用 RTX 4090 显卡后混合集群崩溃 | FP4 路径要求计算能力 10.0 | 旧显卡无软件回退路径 | [4.3](#s-quantization), [5.3](#s-reading-other-peoples-benchmarks) |
| [#5274](https://github.com/sgl-project/sglang/issues/5274) | EAGLE-3 在并发 20 时使吞吐量从 217.8 降至 164.4 token/s | 投机解码消耗了大批量本来急需的算力 | 仅在小批量场景启用投机解码 | [4.4](#s-speculative-decoding) |
| [#6783](https://github.com/sgl-project/sglang/issues/6783) | 在 10K 输入长度下平均接受长度跌至 1.2 个 token | 草稿模型配置仅有 2,048 个位置且未配置 RoPE 缩放 | 为草稿配置补充 RoPE 缩放与 131,072 位置长度 | [4.4](#s-speculative-decoding) |
| David Noel Ng 一线报告，2026-08 | DeepSeek-V4-Flash 接受长度仅 1.3~1.8 个 token | 草稿权重加载器未映射共享专家权重 | pull request [#33276](https://github.com/sgl-project/sglang/pull/33276) | [4.4](#s-speculative-decoding) |
| [#37707](https://github.com/sgl-project/sglang/issues/37707) | 字符串字段接受了短于 `minLength` 的值 | 当字段同时包含 `pattern` 时，xgrammar 丢弃了长度规则 | 开启 | [4.5](#s-structured-outputs-with-xgrammar) |
| [#38863](https://github.com/sgl-project/sglang/issues/38863) | 投机解码下位掩码 CPU 耗时随输出长度增长 | 回退方法在每次调用时都会复制一个调试列表 | 开启 | [4.5](#s-structured-outputs-with-xgrammar) |
| [#43055](https://github.com/sgl-project/sglang/issues/43055) | gpt-oss-20b 在前缀模式下返回了不同的贪心输出 | 确定性 Triton 内核将 KV 瓦片对齐到了裁剪后的前缀 | 开启 | [4.6](#s-deterministic-inference-and-logprobs) |
| [#43413](https://github.com/sgl-project/sglang/issues/43413), [#36174](https://github.com/sgl-project/sglang/issues/36174), [#31261](https://github.com/sgl-project/sglang/issues/31261) | 确定性模式尚未覆盖 Mamba2 混合模型、DeepSeek-V4 或 Qwen3.5 | 缺乏批不变（batch-invariant）算子内核的架构 | 暂不支持 | [4.6](#s-deterministic-inference-and-logprobs) |
| [#39597](https://github.com/sgl-project/sglang/issues/39597) | 使用 DFLASH 重启服务后贪心输出文本发生变化 | FlashInfer 自动调优选中了不同的内核策略 | 开启 `--disable-flashinfer-autotune` 或确定性模式 | [4.6](#s-deterministic-inference-and-logprobs) |

## 第 5 部分：测量 {#s-ref-incident-index-part-5-measuring}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| [#3196](https://github.com/sgl-project/sglang/issues/3196) | 8 张 H200 上 DeepSeek V3 仅测得 13 token/s | 脚本按空格切分单词计数，且把 TTFT 算进了生成速率 | 改用官方基准测试客户端测量 | [5.1](#s-sglang-benchmark-serving) |
| `sglang:utilization` | 繁忙服务端上的该 gauge 始终为 0 | 源码注释指向 #22713 的一次回归 | 改用队列长度与延迟时间序列 | [5.2](#s-the-metrics-endpoint) |
| [#35884](https://github.com/sgl-project/sglang/issues/35884) | 失败的健康探针反而加重服务负载 | 超时的 `/health` 请求未取消调度器中的推理请求 | 将探针失败仅视作症状之一 | [5.2](#s-the-metrics-endpoint), [7.1](#s-operating-sglang) |
| [#22511](https://github.com/sgl-project/sglang/issues/22511) | GLM-5 高负载下出现 "health check failed" | 高负载时连续 20 秒无输出到达 Detokenizer | 就绪检查改用 `/ready` | [5.2](#s-the-metrics-endpoint), [7.1](#s-operating-sglang) |
| AIMultiple，2026-01 | “SGLang 快 29%”被至少五篇文章转述 | 一项把 SGLang 标注为 v0.2.3 的离线测试 | 忽略未标明版本号的结果 | [1.3](#s-what-the-server-does-with-your-request), [5.3](#s-reading-other-peoples-benchmarks) |
| [vLLM discussion #17221](https://github.com/vllm-project/vllm/discussions/17221) | SGLang 看起来只占用了 7 GB 显存而 vLLM 占用了 21 GB | 参数用错：对应 `--max-model-len` 的是 `--context-length` | 使用语义对齐的参数再对比引擎 | [5.3](#s-reading-other-peoples-benchmarks) |

## 第 6 部分与第 7 部分：集群与运维 {#s-ref-incident-index-part-6-and-part-7-fleets-and-operations}

| 故障 | 症状 | 原因 | 修复或状态 | 所在章节 |
|---|---|---|---|---|
| [#19953](https://github.com/sgl-project/sglang/issues/19953) | 跨节点注意力数据并行在首条消息处挂起 | 针对 IPv6 `--dist-init-addr` 绑定 ZeroMQ 套接字时未启用 IPv6 | 讨论中已有修复方案，我们未能确认是否合并 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| [#9787](https://github.com/sgl-project/sglang/issues/9787) | 一张 prefill GPU 空闲后全部 prefill 进程崩溃 | 路由不均使 DeepEP 分发将过多 token 发往同一张 GPU | 缩小分块大小、调整初始专家放置并开启 EPLB | [6.2](#s-moe-serving-deepep-and-eplb) |
| [#12591](https://github.com/sgl-project/sglang/issues/12591) | 分离部署下的 TTFT 高于单台服务端 | Mooncake 传输引擎版本过旧 | 升级 Mooncake | [6.3](#s-prefill-decode-disaggregation) |
| [#9266](https://github.com/sgl-project/sglang/issues/9266) | 64 并发请求时出现 "Prefill bootstrap failed" | 路由器给 prefill 客户端设置的超时过短 | pull request [#9803](https://github.com/sgl-project/sglang/pull/9803) | [6.3](#s-prefill-decode-disaggregation) |
| [#9926](https://github.com/sgl-project/sglang/issues/9926) | 出现 "Aborted by AbortReq" 错误 | 客户端或路由器主动中止了请求 | 排查传输问题前先检查超时设置 | [6.3](#s-prefill-decode-disaggregation) |
| Novita AI 一线报告，2026-01 | 同时开启分离部署与重叠调度后 TTFT 明显恶化 | KV 传输需等待下一批的内核启动 | 其新增参数不在 0.5.22 源码中 | [6.3](#s-prefill-decode-disaggregation) |
| [#22095](https://github.com/sgl-project/sglang/issues/22095) | GB200 NVL72 上出现两倍吞吐量回退 | SGLang 外部的路由器版本发生变化 | 将路由器与引擎一同固定版本并联合压测 | [6.4](#s-sgl-model-gateway) |
| [#10608](https://github.com/sgl-project/sglang/issues/10608) | 使用 `cache_aware` 时报错 "Failed to select prefill/decode worker" | 分离部署与 Kubernetes 服务发现交互问题 | 用户改回轮询（round robin） | [6.4](#s-sgl-model-gateway) |
| CERIT-SC 一线报告，2026-04 | 推理输出中泄露工具调用、偶发卡死，以及死循环占用 KV 缓存 | 带有超长提示词的智能体流量 | 设置 32K 输出上限并添加存在惩罚（presence penalty） | [7.1](#s-operating-sglang) |
| Doubleword 一线报告，2026-04 | 冷启动耗时 695 秒 | 权重加载耗时 531 秒及冷内核缓存编译 | 持久化缓存与进程检查点将其降至 9.6 秒 | [7.1](#s-operating-sglang) |
| [radixark/miles#860](https://github.com/radixark/miles/issues/860) | 滑动窗口模型上调用 `/release_memory_occupation` 毫无效果 | SWA 池关闭了内存节省器 | 开启 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| [radixark/miles#1485](https://github.com/radixark/miles/issues/1485) | 张量并行 2 时 `down_proj` 输出存在差异 | 两个引擎对 BF16 部分和采用不同的累加顺序 | 开启 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| [radixark/miles#3714](https://github.com/radixark/miles/issues/3714) | 权重传输报 `Message truncated` 失败 | 确定性服务将 NCCL 通道上限固定为 8，而训练器使用了 24 | 开启 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| [radixark/miles#3277](https://github.com/radixark/miles/issues/3277) | 回退后旧对数概率旁记录了新的 MoE 路由 | 在新权重下重新 prefill 覆盖了原先记录的路由 | 开启 | [7.2](#s-sglang-as-an-rl-rollout-engine) |

Sources: sections/ 下各节的故障段落；capture/out/oom-exploratory.log, server-no-overlap.log, server-default.log；capture/gpu/incidents/gb10-memory-guard-pauses.txt, gb10-driver-no-memory.txt, l4-toolchain-failures.txt, l4-thermal-throttle.txt；capture/gpu/out-gb10/determinism.txt 与 deterministic-determinism.txt；docs/cookbook/specbundle/specbundle_usage.mdx（基于 v0.5.22）；表中链接的 GitHub issue 与 pull request，以及 capture/gpu/incidents/l4-chunk-8192-prefill-graph-oom.txt, capture/gpu/incidents/l4-tp-unbalanced-memory.txt, capture/gpu/incidents/l4-pd-mooncake-tcp-queue.txt, capture/gpu/incidents/l4-pd-summary-lines.txt, capture/gpu/incidents/l4-vllm-flashinfer-jit.txt, capture/gpu/incidents/gb10-boot-list.txt, capture/gpu/out-miles/true-on-policy-error.log, capture/gpu/out-miles/true-on-policy-fa3-error.log。
