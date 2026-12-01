# 命令行标志与默认值

> 本页按任务类别列出本手册涉及的全部标志及其在 0.31.0 中的默认值。

当某个章节提到具体标志时，可用本页快速查阅它的含义与默认配置。

以下默认值均针对 0.31.0 版本在 CUDA GPU 上运行 `vllm serve` 的情形，直接读取自源码中的配置类。

## 服务器选项 {#s-ref-flags-and-defaults-server}

| 标志 | 默认值 | 作用 | 所属页面 |
|---|---|---|---|
| `--host` | 未设置（监听全部网络接口） | 服务器监听的网络地址 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |
| `--port` | 8000 | HTTP 监听端口 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |
| `--served-model-name` | 模型名称本身 | 客户端在 `model` 字段中传入的名称 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |
| `--api-key` | 未设置 | `/v1` 路由要求校验的访问密钥 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |
| `--chat-template` | 模型自带模板 | 对话模板，可传入文件路径或模板文本 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |
| `--default-chat-template-kwargs` | 未设置 | 应用于每条请求的模板参数 | [推理模型服务](#s-serve-reasoning-models) |
| `--reasoning-parser` | 未设置 | 将思考过程从正文中分离出来的解析器 | [推理模型服务](#s-serve-reasoning-models) |
| `--enable-log-requests` | 关闭 | 为每条请求打印一行日志 | [服务器基础选项](#s-set-the-server-options-every-deployment-needs) |

## 显存与上下文长度 {#s-ref-flags-and-defaults-memory-and-length}

| 标志 | 默认值 | 作用 | 所属页面 |
|---|---|---|---|
| `--gpu-memory-utilization` | 0.92 | 单个实例可占用的 GPU 总显存比例 | [启动显存配置](#s-fix-out-of-memory-at-startup) |
| `--kv-cache-memory-bytes` | 未设置 | 以字节为单位指定 KV 缓存大小，会覆盖上述比例配置 | [启动显存配置](#s-fix-out-of-memory-at-startup) |
| `--max-model-len` | 读取模型配置 | 单条请求的提示词加回复最大总长度 | [长上下文服务](#s-serve-long-contexts-and-hybrid-models) |
| `--block-size` | 16 | 单个 KV 块容纳的词元数，或使用注意力后端的偏好值 | [块池原理](#s-how-the-block-pool-manages-kv-memory) |
| `--kv-cache-dtype` | `auto` | KV 缓存的数据类型，例如 `fp8` | [注意力后端](#s-how-vllm-picks-an-attention-backend) |
| `--num-gpu-blocks-override` | 未设置 | 强制固定 KV 块数量，用于测试 | [启动显存配置](#s-fix-out-of-memory-at-startup) |

## 调度控制 {#s-ref-flags-and-defaults-scheduling}

| 标志 | 默认值 | 作用 | 所属页面 |
|---|---|---|---|
| `--max-num-batched-tokens` | 在 70 GiB 以下 GPU 或 A100 上 `vllm serve` 默认为 2048；70 GiB 及以上为 8192；160 GiB 及以上为 16384 | 单步调度的词元总预算 | [词元预算](#s-why-one-token-budget-replaces-a-prefill-phase) |
| `--max-num-seqs` | 70 GiB 以下 GPU 或 A100 上为 256；70 GiB 及以上为 1024 | 允许同时运行的最大请求数 | [词元预算](#s-why-one-token-budget-replaces-a-prefill-phase) |
| `--enable-chunked-prefill` | 开启 | 允许将长提示词拆分为多个计算步处理 | [词元预算](#s-why-one-token-budget-replaces-a-prefill-phase) |
| `--async-scheduling` | 绝大多数生成模型默认开启 | 在 GPU 执行当前步的同时规划下一步 | [Model Runner V2](#s-what-model-runner-v2-changed) |
| `--scheduling-policy` | `fcfs` | 先来先服务，或设为 `priority` 按优先级调度 | [词元预算](#s-why-one-token-budget-replaces-a-prefill-phase) |
| `--long-prefill-token-threshold` | 未设置 | 限制单条预填充在单步内消耗的最大词元数 | [词元预算](#s-why-one-token-budget-replaces-a-prefill-phase) |

## 缓存控制 {#s-ref-flags-and-defaults-cache}

| 标志 | 默认值 | 作用 | 所属页面 |
|---|---|---|---|
| `--enable-prefix-caching` | 开启 | 复用已缓存的前缀块 | [块池原理](#s-how-the-block-pool-manages-kv-memory) |
| `--prefix-caching-hash-algo` | `sha256` | 每个 KV 块使用的哈希算法 | [块池原理](#s-how-the-block-pool-manages-kv-memory) |
| `--disable-hybrid-kv-cache-manager` | 关闭 | 对所有层类型统一使用单一缓存分组 | [长上下文服务](#s-serve-long-contexts-and-hybrid-models) |
| `--kv-transfer-config` | 未设置 | 指定 KV 连接器及其角色 | [KV 连接器](#s-how-kv-connectors-move-the-cache) |

## 执行与编译 {#s-ref-flags-and-defaults-execution}

| 标志 | 默认值 | 作用 | 所属页面 |
|---|---|---|---|
| `-O0` 至 `-O3` | `-O2` | 编译与 CUDA graph 优化级别 | [编译与图捕获](#s-how-compile-and-cuda-graphs-are-captured) |
| `--enforce-eager` | 关闭 | 关闭编译、CUDA graph 以及启动内核预热 | [编译与图捕获](#s-how-compile-and-cuda-graphs-are-captured) |
| `--max-cudagraph-capture-size` | 由优化级别决定 | 允许捕获 CUDA graph 的最大批大小 | [编译与图捕获](#s-how-compile-and-cuda-graphs-are-captured) |
| `--attention-backend` | 按候选列表自动选择 | 通过枚举名称强制指定注意力内核 | [注意力后端](#s-how-vllm-picks-an-attention-backend) |
| `--speculative-config` | 未设置 | 以 JSON 格式传入的投机解码方法及选项 | [投机解码](#s-how-speculative-decoding-checks-drafts) |

## 并行配置 {#s-ref-flags-and-defaults-parallelism}

| 标志 | 默认值 | 作用 |
|---|---|---|
| `--tensor-parallel-size`, `-tp` | 1 | 将每一层切分到多少张 GPU 上 |
| `--pipeline-parallel-size`, `-pp` | 1 | 将模型层按阶段切分到多少张 GPU 上 |
| `--data-parallel-size`, `-dp` | 1 | 部署多少份完整的模型副本 |
| `--enable-expert-parallel` | 关闭 | 在混合专家模型中将专家分散到各张 GPU |

## 环境变量 {#s-ref-flags-and-defaults-environment-variables}

| 变量名 | 默认值 | 作用 |
|---|---|---|
| `VLLM_ENABLE_V1_MULTIPROCESSING` | `1` | 将引擎核心运行在独立进程中 |
| `VLLM_USE_V2_MODEL_RUNNER` | 未设置 | 强制锁定使用的模型运行器版本 |
| `VLLM_BATCH_INVARIANT` | `0` | 设为 `1` 时启用批次不变模式 |
| `VLLM_API_KEY` | 未设置 | 设置 API 密钥，效果同 `--api-key` |
| `VLLM_LOGGING_LEVEL` | `INFO` | vLLM 日志级别 |
| `VLLM_NO_USAGE_STATS` | `0` | 设为 `1` 时禁用使用统计上报 |

Sources: vLLM v0.31.0 源码（vllm/config/cache.py、vllm/config/scheduler.py、vllm/config/compilation.py、vllm/config/model.py、vllm/config/parallel.py、vllm/engine/arg_utils.py、vllm/envs.py、vllm/entrypoints/launchers/cli_args.py、vllm/config/structured_outputs.py）。
