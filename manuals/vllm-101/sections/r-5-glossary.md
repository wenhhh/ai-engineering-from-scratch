# 术语表

> 本页定义本手册使用的每个核心术语，并给出 SGLang 中的对应名称。

当正文某节出现你不熟悉的术语时，可随时查阅本页。

| 术语 | 含义 | SGLang 对应术语 |
|---|---|---|
| API 服务器（API server） | 负责提供 HTTP 接口、执行分词并流式返回结果的进程 | 主进程中的 tokenizer manager |
| 异步调度（async scheduling） | 在 GPU 执行当前计算步的同时规划下一步调度 | 重叠调度器（overlap scheduler） |
| 注意力后端（attention backend） | 负责计算注意力的内核家族 | 注意力后端（attention backend） |
| 块（block） | KV 缓存中固定包含 16 个词元的分组 | 页（page），默认页大小为 1 |
| 块池（block pool） | 启动时一次性分配的全部 KV 块集合 | KV 缓存池（KV pool） |
| 分块预填充（chunked prefill） | 将长提示词拆分到多个计算步中逐步处理 | 分块预填充（chunked prefill） |
| 时钟频率下限（clock floor） | 我们的压测扫描工具接受一次测试的最低 SM 时钟中位数，低于该值将重跑 | 非 SGLang 术语 |
| CUDA graph | 预先录制好的一串内核启动序列，只需一次调用即可整段重放 | CUDA graph |
| 引擎核心（engine core） | 运行调度器和 KV 缓存管理器的核心进程 | 调度器进程（scheduler process） |
| 固定缓存池（fixed pool） | 通过 `--num-gpu-blocks-override` 手动指定的 KV 池大小，用于让两套引擎拥有完全相同的缓存空间 | 非 SGLang 术语 |
| ITL | 词元间延迟（inter-token latency），同一条请求流中相邻两个输出词元之间的时间间隔 | ITL |
| 拐点（knee） | 延迟开始急剧攀升、而输出吞吐量不再继续增长的并发拐点 | 非 SGLang 术语 |
| KV 缓存（KV cache） | 历史词元计算出的 Key 与 Value 张量，保留供后续生成步复用 | KV 缓存（KV cache） |
| KV 连接器（KV connector） | 用于在计算它的 GPU 之外加载和保存 KV 块的统一接口 | 分离传输后端（disaggregation transfer backend）与 HiCache 存储 |
| Model Runner V2 | 工作进程中用于组装批次并执行前向传播的新一代模型运行器代码 | model runner |
| 抢占（preemption） | 为腾出 KV 块而中止正在运行的请求，并在之后重新计算 | 回退重算（retraction） |
| 前缀缓存（prefix caching） | 复用相匹配的提示词前缀所对应的 KV 块 | 基数缓存（radix cache） |
| 推理解析器（reasoning parser） | 将推理模型的思考过程从最终回复正文中剥离出来的服务端选项 | reasoning parser |
| 降频（throttled） | 因 GPU 温度过高或与其他任务共享功耗而运行在低于满频的状态 | 非 SGLang 术语 |
| 词元预算（token budget） | 调度器在单个计算步内允许分配出去的最大词元数 | 分块预填充大小与运行中请求上限的组合 |
| TPOT | 每输出词元耗时（time per output token），单条请求生成每个输出词元的平均时间 | TPOT |
| TTFT | 首词元延迟（time to first token） | TTFT |
| 波次（waves） | 我们设计的 16 用户发送 64 条提示词的测试负载，通过长度比控制各条长度的变化幅度 | 非 SGLang 术语 |
| 工作进程（worker） | 持有单张 GPU 模型权重并执行前向计算的进程 | TP worker |

Sources: vLLM v0.31.0 文档（docs/design/arch_overview.md、docs/design/prefix_caching.md）、本课程的《SGLang 101》手册。
