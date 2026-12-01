# 术语表

> 下表中的每个术语在全手册中都具有唯一含义，并列出了给出该定义的章节。

每个术语仅在最后一列指出的章节中定义一次。各项释义均源自锚定版本的 SGLang 源码、实测采集记录以及正文引用的学术论文。

| 术语 | 在本手册中的含义 | 定义位置 |
|---|---|---|
| Acceptance length（接受长度） | 每次验证前向传播中确认提交的 token 数：被接受的草稿 token 数加一个奖励 token | [4.4](#s-speculative-decoding) |
| Attention backend（注意力后端） | 为一个批处理计算分页 KV 缓存注意力的核心实现类 | [4.2](#s-attention-backend) |
| Attention data parallelism（注意力数据并行） | 在单个 TP 组内部，注意力层按数据并行运行，而前馈层或专家层仍切分在全部 GPU 上 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Batch invariance（批不变性） | 算子内核的一项性质：由于归约顺序固定，单行的计算结果不依赖批内的其他行 | [4.6](#s-deterministic-inference-and-logprobs) |
| Bootstrap room（引导号） | prefill 服务端与 decode 服务端用来相互匹配同一请求的编号 | [6.3](#s-prefill-decode-disaggregation) |
| Breakable graph（可断点图） | 在每个必须 eager 执行的算子处结束当前图段、执行该算子后再开启下一图段的图捕获机制 | [4.1](#s-forwardmode-and-cuda-graphs) |
| Capture bucket（捕获桶） | SGLang 在启动期为其录制 decode CUDA graph 的预设批大小 | [4.1](#s-forwardmode-and-cuda-graphs) |
| Concurrency（基准并发度） | 所有请求的端到端延迟之和除以总运行时长 | [5.1](#s-sglang-benchmark-serving) |
| Constrained decoding（受限解码） | 在采样器选词之前屏蔽掉所有会破坏给定语法的 token | [4.5](#s-structured-outputs-with-xgrammar) |
| Counter（计数器） | 只增不减的 Prometheus 累计指标，通常配合时间窗口速率使用 | [5.2](#s-the-metrics-endpoint) |
| CUDA graph | 将固定形状与地址的一组内核启动序列录制下来，供 GPU 通过单次 CPU 调用直接重放 | [4.1](#s-forwardmode-and-cuda-graphs) |
| Data parallelism (DP)（数据并行） | 部署多份完整的模型副本，每份拥有各自的请求队列和 KV 缓存 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Decode（解码） | 逐个生成后续输出 token 的循环，每步为每个请求执行一次前向传播 | [1.3](#s-what-the-server-does-with-your-request) |
| DetokenizerManager | 将输出 token id 还原为文本并发送回 TokenizerManager 的进程 | [2.1](#s-sglang-serve-and-the-three-processes) |
| Draft model（草稿模型） | 以低成本预先猜出接下来若干个 token 的小型模型或预测头 | [4.4](#s-speculative-decoding) |
| EPLB | 专家并行负载均衡器，统计专家使用频率并在 GPU 之间迁移专家权重 | [6.2](#s-moe-serving-deepep-and-eplb) |
| Expert parallelism (EP)（专家并行） | 将每个 MoE 层的专家切分到不同 GPU 上，计算时将 token 路由至对应专家所在卡 | [6.2](#s-moe-serving-deepep-and-eplb) |
| ForwardMode | 附加在批处理上的标记，告知模型执行器当前应运行哪种前向传播 | [4.1](#s-forwardmode-and-cuda-graphs) |
| Gauge（仪表盘指标） | 调度器在每个日志周期覆写的瞬时值，每次抓取仅能看到最新值 | [5.2](#s-the-metrics-endpoint) |
| GEMM backend（GEMM 后端） | 执行量化权重矩阵乘法计算的算子内核库 | [4.3](#s-quantization) |
| Goodput（有效吞吐） | 同时满足 TTFT 与 TPOT 目标的每秒完成请求数 | [1.3](#s-what-the-server-does-with-your-request) |
| Grammar queue（语法编译队列） | 存放正在等待语法编译完成的请求列表 | [4.5](#s-structured-outputs-with-xgrammar) |
| Grouped-query attention（分组查询注意力） | 多个查询头共享同一组键值头，因此模型的 KV 头数少于注意力头数 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |
| HiCache | 分层缓存，将基数树从 GPU 显存延伸至主机内存与外部存储 | [3.5](#s-eviction-policies-and-hicache) |
| Histogram（直方图） | 由分桶计数器组成的集合，用于在时间窗口内计算分位数 | [5.2](#s-the-metrics-endpoint) |
| ITL | 汇总所有请求中任意两个流式响应块之间的时间间隔 | [5.1](#s-sglang-benchmark-serving) |
| KV cache（KV 缓存） | 为每一层、每一个历史 token 保存的键与值，避免在 decode 阶段重复计算 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |
| KV cache dtype（KV 缓存数据类型） | 缓存中存储键和值的数据格式 | [4.3](#s-quantization) |
| KV pool（KV 池） | 存放服务端所保留全部 token 的键与值的内存区域 | [1.2](#s-check-that-the-server-is-healthy) |
| L1, L2, L3 | HiCache 的三级存储：GPU 池、锁页主机内存池以及可选的共享存储后端 | [3.5](#s-eviction-policies-and-hicache) |
| Logprob | 服务端采样所用概率分布下某 token 的对数概率 | [4.6](#s-deterministic-inference-and-logprobs) |
| Mamba layer（Mamba 层） | 每个序列只维持一个固定大小状态的状态空间或线性注意力层 | [3.6](#s-hybrid-models-and-the-cache) |
| Match rate（匹配率） | 新请求文本与网关前缀树匹配的字符数除以请求总长度 | [6.4](#s-sgl-model-gateway) |
| Memory release（显存释放） | `POST /release_memory_occupation` 按标签释放 GPU 显存，`POST /resume_memory_occupation` 将其恢复 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| Model world（模型世界） | 共同持有同一份完整模型副本的那组 GPU | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Multi-head latent attention (MLA)（多头潜在注意力） | DeepSeek 的注意力架构，为每个 token 保存一条压缩潜在向量而非逐头键值 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |
| Native API（原生 API） | SGLang 原生接口，主要是 `POST /generate` | [2.5](#s-streaming-stop-strings-and-the-openai-api) |
| New token ratio（新 token 比例） | 调度器预期运行中请求将使用的剩余输出比例 | [2.3](#s-admission-and-retraction) |
| Offline quantization（离线量化） | 检查点文件本身已存储低比特权重及其缩放因子 | [4.3](#s-quantization) |
| Online quantization（在线量化） | SGLang 在加载模型时将全精度权重即时转换为低精度 | [4.3](#s-quantization) |
| OpenAI API | 兼容 OpenAI 格式的 `/v1/chat/completions`、`/v1/completions` 与 `/v1/models` 端点 | [2.5](#s-streaming-stop-strings-and-the-openai-api) |
| Overlap scheduling（重叠调度） | 将一个批处理的 CPU 调度工作与另一个批处理的 GPU 计算并行执行 | [2.4](#s-the-overlap-scheduler) |
| Pause and resume（暂停与恢复） | 带模式参数的 `POST /pause_generation`，其默认模式 `abort` 会中止全部运行中请求 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| Peak concurrent requests（峰值并发请求数） | 基准测试中任意一秒窗口内同时活跃的最大请求数 | [5.1](#s-sglang-benchmark-serving) |
| Pipeline parallelism (PP)（流水线并行） | 将完整网络层按顺序分配到不同 GPU 上，由 `--pp-size` 指定阶段数 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Prefill（预填充） | 对整段提示词执行的一次前向传播，计算其键值并产出首个输出 token | [1.3](#s-what-the-server-does-with-your-request) |
| Prefill-decode disaggregation (PD)（PD 分离） | 分别启动专门负责 prefill 与 decode 的两类 SGLang 服务端，并在其间传输 KV | [6.3](#s-prefill-decode-disaggregation) |
| RadixCache | 基于 token 序列的基数树，节点在其边上保存对应 token 的 KV 槽位索引 | [3.3](#s-radixcache) |
| ReqToTokenPool | 一张二维映射表，每行对应一个运行中请求，每列对应一个 token 位置 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |
| Retraction（回退） | 将运行中的请求移出 decode 批以释放其 KV 槽位，并将其放回等待队列 | [2.3](#s-admission-and-retraction) |
| Schedule policy（调度策略） | 在准入前对等待队列排序的规则，通过 `--schedule-policy` 设置 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| Scheduler（调度器） | 独占 GPU、组装每个批处理、执行前向计算并完成采样的独立进程 | [2.1](#s-sglang-serve-and-the-three-processes) |
| Scheduler loop（调度器循环） | 调度器进程中持续运行的主循环函数，每轮处理一个批 | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| Sliding-window attention (SWA)（滑动窗口注意力） | 仅读取最近数千个 token 的注意力机制 | [3.6](#s-hybrid-models-and-the-cache) |
| Stop condition（停止条件） | 终止请求的规则：停止 token、停止字符串、正则表达式、长度上限、中止或语法结束 | [2.5](#s-streaming-stop-strings-and-the-openai-api) |
| Tail-Optimized LRU (tlru) | 仅保留满足下一轮延迟目标所需对话前缀的驱逐策略 | [3.5](#s-eviction-policies-and-hicache) |
| Tensor parallelism (TP)（张量并行） | 将每一层的权重矩阵切分为 `--tp-size` 份，每张 GPU 持有一份 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Throughput（吞吐量） | 所有用户合计每秒产生的输出 token 数 | [1.3](#s-what-the-server-does-with-your-request) |
| TokenizerManager | 主进程中负责接收请求、套用对话模板并完成分词的对象 | [2.1](#s-sglang-serve-and-the-three-processes) |
| TokenToKVPoolAllocator | KV 槽位的空闲链表分配器 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool) |
| TPOT | 对每个请求而言，首个 token 之后耗时除以剩余输出 token 数 | [5.1](#s-sglang-benchmark-serving) |
| TreeNode | 基数树的单个节点，以其子节点的首 token 为键，并在边上保存连续 token 片段 | [3.3](#s-radixcache) |
| TTFT | 从发出请求到收到首个流式响应块的时间 | [5.1](#s-sglang-benchmark-serving) |
| Two-batch overlap (TBO)（双批重叠） | 调度器将批处理拆为两个微批，使一个执行注意力计算时另一个等待通信完成 | [6.2](#s-moe-serving-deepep-and-eplb) |
| Verify pass（验证前向） | 目标模型对全部提议 token 执行的单次前向传播，接受最长匹配前缀并追加一个 token | [4.4](#s-speculative-decoding) |
| Weight quantization（权重量化） | 以更少比特存储模型权重，如 FP8、FP4 或 INT4 | [4.3](#s-quantization) |
| Weight-update session（权重更新会话） | 先调用 `begin_weight_update`，再执行一次或多次 `update_weights_from_*`，最后调用 `end_weight_update` | [7.2](#s-sglang-as-an-rl-rollout-engine) |

Sources: sections/ 下各文件的术语定义；front.md。
