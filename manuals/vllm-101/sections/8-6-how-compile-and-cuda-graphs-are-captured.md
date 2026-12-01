# 如何执行编译与捕获 CUDA graph

> 本节解释 torch.compile、分段图与全图模式，以及捕获批大小列表。

每次启动的最后阶段，vLLM 都会花时间执行编译与图捕获。读完本节后，你可以说清各个优化级别分别开启了哪些功能，以及为什么全图 CUDA graph 无法覆盖所有批次。

## 两个独立的工具 {#s-how-compile-and-cuda-graphs-are-captured-two-separate-tools}

**torch.compile** 会将模型的 Python 代码追踪成计算图并生成融合内核（Fused kernel）。内核融合能把归一化与量化等小算子合并为单个内核。编译产物会缓存在 `~/.cache/vllm/torch_compile_cache` 下，后续使用相同配置重启时可以跳过大部分编译工作。服务器会在处理第一条请求前完成全部编译。

**CUDA graph** 则会录制固定形状下的一串内核启动序列，并在运行时只需一次 CPU 调用即可整段回放。小批次的解码步往往包含数百个短小的内核，使用 CUDA graph 可以省去逐个启动它们的 CPU 开销。

## 图模式 {#s-how-compile-and-cuda-graphs-are-captured-the-graph-modes}

CUDA graph 要求张量形状固定，但注意力计算并不总能满足这一条件，例如一个批次可能混合了不同长度的提示词。vLLM 通过以下几种模式来应对：

| 模式 | 录制范围 |
|---|---|
| `NONE` | 不录制任何内容 |
| `PIECEWISE` | 除注意力计算以外的所有部分，在每次注意力调用前后分段录制 |
| `FULL_DECODE_ONLY` | 整个计算步，但仅用于单词元解码批次 |
| `FULL_AND_PIECEWISE` | 当注意力后端支持时录制整步全图，否则退回分段录制 |

默认模式为 `FULL_AND_PIECEWISE`。运行时，调度分发器会根据每个批次的词元数、请求数以及形状是否统一来选择模式。如果注意力后端无法为某个批次重放全图，分发器就会切换为分段模式。

在 L4 和 GB10 上，FlashAttention 2 仅对形状统一的批次（如纯解码步）支持全图模式；包含新提示词的混合批次则会以分段模式运行。

## 优化级别 {#s-how-compile-and-cuda-graphs-are-captured-the-optimization-levels}

`-O0` 到 `-O3` 可一并配置编译与图模式：

| 级别 | 编译 | CUDA graph | 算子融合 |
|---|---|---|---|
| `-O0` | 关闭 | 关闭 | 关闭 |
| `-O1` | 开启 | 分段图（piecewise） | 归一化与激活量化 |
| `-O2`（默认） | 开启 | 全图与分段图 | 更多融合，如 all-reduce 与归一化融合 |
| `-O3` | 在 0.31.0 中与 `-O2` 相同 | | |

显式指定的命令行标志优先级高于优化级别。`--enforce-eager` 可以一键同时关闭编译和 CUDA graph。自 0.31.0 起，它还会一并关闭启动阶段的内核预热，而 `-O0` 仍会保留预热。

## 捕获规模 {#s-how-compile-and-cuda-graphs-are-captured-capture-sizes}

vLLM 会针对一组预设的批大小列表捕获 CUDA graph。如果实际批次大于列表中的最大值，就不会使用全图执行。`--max-cudagraph-capture-size` 用于设置最大捕获规模，`--cudagraph-capture-sizes` 用于指定完整列表。捕获的尺寸越多，启动耗时越长，占用的 GPU 显存也越多（这部分显存会从 KV 缓存池中扣除）。

`vllm bench startup` 可以分别测量冷编译缓存与热编译缓存下的启动时间，方便你评估每项取舍的开销。

```takeaways
- torch.compile 负责算子融合，CUDA graph 负责消除内核启动开销，二者是相互独立的工具。
- 默认模式会在注意力后端允许时录制全图，其余情况采用分段图。
- -O2 是默认级别，在 0.31.0 中 -O3 与 -O2 相同，而 --enforce-eager 还会跳过启动预热。
```

Sources: vLLM v0.31.0 源码（vllm/config/compilation.py、vllm/config/model.py、vllm/v1/attention/backends/flash_attn.py、vllm/benchmarks/startup.py）、vLLM v0.31.0 文档（docs/design/optimization_levels.md、docs/design/torch_compile.md、docs/design/cuda_graphs.md）、v0.31.0 发行说明。
