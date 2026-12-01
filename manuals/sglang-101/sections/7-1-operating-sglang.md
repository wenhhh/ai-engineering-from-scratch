# SGLang 运维实战

> 让 SGLang 重启耗时缩短到秒级且不丢请求：锁定镜像版本、持久化编译缓存、仅向主进程发送信号，并按实测顺序调优参数。

接手一套新的推理引擎时，第一起生产事故很少出在“每秒多少 token”上。往往是滚动更新直接杀掉了十个正生成到一半的请求；新 Pod 花了四分钟才就绪，自动扩缩器于是又多拉起三个副本；或者存活探针在高负载下超时，把最忙的那台 Pod 直接重启。这些都不会出现在基准测试里，但其中任何一条的代价都比慢算子更大。

学完本节后，你可以选定合适的镜像标签并压低冷启动时间，把健康探针接到正确的端点并实现无损停机，还能按本手册实测验证的顺序调整配置，并从三份真实生产报告中汲取经验。

## 锁定你运行的镜像版本 {#s-operating-sglang-pin-the-image-you-run}

SGLang 团队在 Docker Hub 上以 `lmsysorg/sglang` 发布镜像。在 v0.5.22 时，`latest` 标签指向最新稳定版，`latest-runtime` 则是同一版本的精简运行时镜像 {{docs}}，nightly 标签则跟随 `main` 分支。这些镜像目前仅包含 CUDA 13；文档指出 `lmsysorg/sglang:v0.5.19-cu129` 是最后一个 CUDA 12 标签，因此驱动较旧的主机要么选用该标签，要么先升级驱动。

文档给出的启动命令会为容器分配较大的共享内存段并复用宿主机的 IPC 命名空间：

```bash
docker run -it --gpus all \
  --shm-size 32g \
  -p 30000:30000 \
  -v "$HF_CACHE_DIR:/root/.cache/huggingface" \
  --ipc=host \
  lmsysorg/sglang:latest bash
```

**我们的立场：**永远不要在生产中部署 `latest`。从 2026-09-18 到 2026-10-13 的短短四周内，SGLang 连续发布了 v0.5.20、v0.5.21 和 v0.5.22，且每个版本都修改了本手册实测过的默认值。锁定像 `v0.5.22` 这样的具体标签，意味着性能回退是你主动升级的结果；而使用 `latest`，则意味着某次重启就可能把未知的回退直接带上线。

## pip install 缺少了什么 {#s-operating-sglang-what-pip-install-leaves-out}

官方镜像之所以存在，是因为 pip install 会掩盖编译工具链依赖。**我们实测**过一台装有两张 NVIDIA L4 GPU、Ubuntu 24.04 与显卡驱动、但未装 CUDA 工具链的主机：`pip install sglang==0.5.22` 顺利完成且零报错，然而首次运行 `sglang serve` 直接失败，接下来的三次尝试也各自踩中了新坑：

```listing
title: 四次启动，四种缺失组件
source: capture/gpu/incidents/l4-toolchain-failures.txt
lang: text
note: 每次尝试的首条报错行。已略去重复日志与进度条。
---
=== attempt: out-l4-nopyheaders/server-default.log
<site-packages>/triton/backends/nvidia/driver.c:9:10: fatal error: Python.h: No such file or directory
…
=== attempt: out-l4-nonvcc/server-default.log
[2026-10-16 14:21:19] RuntimeError: Could not find nvcc and default cuda_home='/usr/local/cuda' doesn't exist
…
=== attempt: out-l4-jitmismatch/server-default.log
…
<site-packages>/flashinfer/data/cccl/libcudacxx/include/cuda/std/__cccl/cuda_toolkit.h:41:8: error: #error "CUDA compiler and CUDA toolkit headers are incompatible, please check your include paths"
…
=== attempt: out-l4-nolibcudart/server-default.log
/usr/bin/ld: cannot find -lcudart: No such file or directory
```

四次失败源自同一个事实：SGLang、Triton 和 FlashInfer 会在启动时于目标机器上即时编译算子内核，而编译器需要完整的工具链。

1. Triton 需要对照 Python 头文件编译一段小型 C 辅助程序，而 Ubuntu 系统自带 Python 缺少 `Python.h`；我们改用了来自 `uv`、包含头文件的 Python 构建。
2. SGLang 默认去 `/usr/local/cuda` 下寻找 `nvcc`；pip wheel 虽然在 site-packages 的 `nvidia/cu13` 下自带了 `nvcc` 13.4，但没有任何路径指向它；我们将 `CUDA_HOME` 设为该目录。
3. 随后 FlashInfer 用这个 `nvcc` 对照其自带头文件编译注意力内核，却因版本不匹配报错；我们安装了为 SM 8.9 预编译好内核的 `flashinfer-jit-cache`。
4. SGLang 的 JIT 内核链接时需要 `$CUDA_HOME/lib64` 下的 `-lcudart`，而 wheel 里只有 `lib/libcudart.so.13`；我们自建了一个 `CUDA_HOME`，并在其中创建了包含 `libcudart.so` 的 `lib64` 目录。

第五次启动终于成功服务请求。我们的 GB10 从未遇到过这些问题，因为它的 DGX 操作系统在 `/usr/local/cuda` 下预装了完整工具链。

基准测试客户端还有一个容易被防火墙暴露的依赖：`random` 数据集文本取自 ShareGPT，会从 Hugging Face Hub 下载该文件 {{code}}。开启 `HF_HUB_OFFLINE=1` 后，即便磁盘上已有全部模型，我们首次运行 GPU 基准测试依然失败（当时未保留该日志）。在无外网环境下请使用 `--dataset-name random-ids`，或通过 `--dataset-path` 传入本地 ShareGPT 文件。

**我们的立场：**请使用锁定版本的容器镜像，或在装有完整 CUDA 工具链的主机上运行 SGLang。在只有驱动的主机上用 pip install 安装后，按上述四步修补也能跑通，但每次升级 SGLang 都可能还要再折腾一遍。

## 冷启动时间花在权重加载与内核编译 {#s-operating-sglang-cold-start-is-weights-plus-compilers}

一个全新的 SGLang 进程需要加载权重、编译或加载内核、测算 KV 池并捕获 CUDA graph。我们的采集记录把各阶段耗时打在同一行日志里；本次运行使用的是已在磁盘上的模型：

```listing
title: 默认服务端的启动阶段耗时
source: capture/out/server-default.log
lang: text
note: 启动日志中的一行。由于 MLX 路径不捕获 CUDA graph，所有 cuda_graph 字段均为 0.00。
---
[2026-10-16 13:58:06] Engine startup timings (s): load_weight=0.00, kv_cache_allocation=0.00, scheduler_e2e=7.01, cuda_graph={prefill=0.00, decode=0.00, target_verify=0.00, draft_prefill=0.00, draft_decode=0.00, draft_extend=0.00}, tokenizer_e2e=11.92
```

**我们实测**在 Mac 上运行 0.6B 模型，从首条日志到 "The server is fired up and ready to roll!" 共耗时 18 秒。GPU 上的大模型则是完全不同的量级。Doubleword 在 2026-04 发表的**一线工程报告**中计时测试了 SGLang v0.5.10 在 8 张 B200 GPU 上部署 Qwen3.5-122B-A10B-FP8 {{field Doubleword 2026-04}}：冷启动总计 695 秒，其中权重加载就占了 531 秒；在运行间保留内核缓存后，热启动降至 88 秒；配合进程检查点与宿主机内存预置权重，则缩短至 9.6 秒。

源码在编译缓存这部分提供了很大帮助：只要 Python 导入 `sglang`，它就会把 Triton、TorchInductor、CUDA、TileLang 和 FlashInfer 的缓存统统指向同一目录 `SGLANG_CACHE_DIR`（默认 `~/.cache/sglang`） {{code}}。请将该目录和 Hugging Face 缓存挂载到脱离 Pod 生命周期的持久卷上，这样重启就能直接复用编译好的内核与下载好的权重。

那篇一线报告也为漫长的启动时间做了辩护：对他们而言，持续多出来的 10% token/s 吞吐远比快上 10 秒的启动时间值钱 {{field Doubleword 2026-04}}。对于连续运行数天不重启的集群，我们完全同意；而对于每天夜间缩容至零的集群，启动耗时就是实打实的成本，挂载持久化缓存则是性价比最高的第一步优化。

## 健康检查：/ready、/health 与 /health_generate {#s-operating-sglang-health-checks-ready-health-and-health-generate}

SGLang 提供两类健康检查端点 {{code}}：

- `/ready` 在 TokenizerManager 就绪后返回 200，在此之前返回 503。
- `/health` 与 `/health_generate` 共用同一个处理函数：在服务端启动期间和关闭期间返回 503。
- 其他时候，该处理函数会向调度器发送一个 `max_new_tokens` 为 1 的单 token 请求，并等待 Detokenizer 返回任意输出。
- `SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION` 默认为 true，因此普通的 `/health` 也会真正触发一次 token 生成。
- 等待超时由 `SGLANG_HEALTH_CHECK_TIMEOUT` 控制，默认 20 秒；若超时仍无输出，处理函数会将服务端标记为 `UnHealthy` 并返回 503。

文档注释称繁忙时该探测请求几乎没有额外开销，因为调度器产出的任意输出都算存活证明——这在“计算量”上没错，在“排队耗时”上却大错特错。**真实故障案例：**issue #22511 报告称，在 v0.5.10 上用 2 张 H800 GPU 高负载运行 GLM-5 时出现了 "health check failed. server could not get a response from detokenizer for last 20 seconds" {{issue #22511}}。另一条相关反馈 #35884 发现，超时的探针会把请求留在调度器里，导致失败的探针越积越多 {{issue #35884}}。

**我们的立场：**就绪探针（readiness）使用 `/ready`；存活探针（liveness）则要禁止触发推理——设置 `SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION=false`，这样 `/health` 不向调度器发请求即可直接返回 200 {{code}}。将 `/health_generate` 留给低频深度检查，用于触发人工告警而不是自动重启 Pod。这样繁忙的服务端就不会因为探针在队列里排了 20 秒而把最忙的 Pod 杀掉。

## 优雅停机：仅向主进程发送信号 {#s-operating-sglang-graceful-shutdown-signal-the-main-process-only}

收到 SIGTERM 后，HTTP 服务端会设置 `gracefully_exit`，`/health` 随即开始返回 503。TokenizerManager 中的看门狗每 5 秒检查一次该标志 {{code}}，随后每 5 秒打印一次剩余请求数直至归零，接着向各调度器发送 `ShutdownReq`，并留出 15 秒等待其退出，超时再强杀。[图 7.1](#fig-7-1) 展示了这条优雅退出路径以及会跳过排空（drain）的另外两条路径。

```figure
id: fig-7-1
kind: state
title: SGLang 服务端停止的三种路径
claim: 只有仅向主进程发送 SIGTERM 才能排空运行中的请求；强行退出或向整个进程组发信号都会直接中断正在处理的请求。
caption: 沿顶部从左到右阅读优雅停机路径，向下阅读其余两条路径，编号对应图例。来自 v0.5.22 的停机源码及 capture/out/shutdown-exploratory.log、capture/out/server-default.log。
```

**我们实测**了 Mac 上的两种情况。我们的采集套件起初通过向整个进程组发送 SIGTERM 来停止服务端，结果调度器子进程也收到了信号并率先退出：

```listing
title: 向进程组发送 SIGTERM
source: capture/out/server-default.log
lang: text
note: 默认运行日志文件末尾的四行连续输出。
---
[2026-10-16 14:01:45] SIGTERM received. signum=None frame=None. Draining requests and shutting down...
[2026-10-16 14:01:45] Subprocess scheduler_0 (pid=5909) crashed with exit code -15. Triggering SIGQUIT for cleanup...
[2026-10-16 14:01:45] SIGQUIT received. signum=None, frame=None. It usually means one child failed.
[2026-10-16 14:01:46] Sleeping 5 seconds before crash diagnostics to let GPU activity settle.
```

父进程看到子进程异常退出，便直接走入崩溃清理路径并杀死整棵进程树。当时恰好没有运行中的请求，所以没有丢失结果；但若在线上有流量时，所有在途请求都会当场失败。随后我们重启服务端，发送一个请求生成 3,000 个输出 token，并仅向主进程发送 SIGTERM：

```listing
title: 在有一条请求运行中时仅向主进程发送 SIGTERM
source: capture/out/shutdown-exploratory.log
lang: text
note: 从独立运行日志中节选的行，中间的 decode 批日志已略去。
---
[2026-10-16 14:13:54] SIGTERM received. signum=None frame=None. Draining requests and shutting down...
…
[2026-10-16 14:13:55] INFO:     127.0.0.1:53237 - "GET /health HTTP/1.1" 503 Service Unavailable
…
[2026-10-16 14:13:57] Gracefully exiting... Remaining number of requests 1. Remaining requests remaining_rids=['ef12359aaaaf40d78fedb4e7f7aaed25'].
…
[2026-10-16 14:14:04] INFO:     127.0.0.1:53209 - "POST /generate HTTP/1.1" 200 OK
[2026-10-16 14:14:07] Gracefully exiting... Remaining number of requests 0. Remaining requests remaining_rids=[].
…
[2026-10-16 14:14:07] INFO:     Finished server process [53853]
```

```listing
title: 客户端观测到的结果
source: capture/out/shutdown-exploratory.txt
lang: text
note: 探测脚本的完整输出。
---
health before SIGTERM: 200
sent SIGTERM to the server process only
health during drain: 503
in-flight request: {"status": 200, "completion_tokens": 3000, "finish_reason": {"type": "length", "length": 3000}, "seconds": 14.2}
server exit code: 0
```

在途请求完整拿到了全部 3,000 个 token，排空期间 `/health` 正确返回 503，服务端在收到信号 13 秒后以退出码 0 正常退出。`docker stop` 和 Kubernetes 默认只向容器主进程发送 SIGTERM；只要 `sglang serve` 本身就是主进程（使用 `exec` 或直接作为 entrypoint 启动），就能命中正确的路径。前面交互式命令那样用 `bash` 做主进程，而 `bash` 不会把信号透传下去；而若使用了会把信号转发给整个进程组的包装脚本或进程管理器，你就会得到上面第一份日志那样的崩溃退出。

源码中还有两处会跳过排空的直接退出路径：如果服务端已经处于 `UnHealthy` 状态，看门狗会立刻退出；如果环境变量 `SGL_FORCE_SHUTDOWN` 为真，同样立刻退出。在 v0.5.22 中，看门狗直接读取的是这个旧环境变量名 {{code}}。

环境变量模块虽然声明了新名称 `SGLANG_FORCE_SHUTDOWN`，但其兼容逻辑只把 `SGL_` 变量复制到 `SGLANG_` 名称下，从不反向复制。**源码表明**仅设置 `SGLANG_FORCE_SHUTDOWN` 并不会生效至看门狗——这是我们阅读源码发现但未实际运行验证的缺陷，暂称其为疑似 bug。如果你确实需要强制立即停机，请设置 `SGL_FORCE_SHUTDOWN=1`。

**我们的立场：**将终止宽限期（termination grace period）设得比你输出上限下最长请求的耗时还要长。在 30 token/s 速度下生成 32K token 需要超过 18 分钟；务必先用 `max_tokens` 限制输出上限，再据此设置宽限期，否则排空永远不可能按时完成。

## 信任测量结果前的三项检查 {#s-operating-sglang-before-you-trust-a-measurement}

以下三项检查能挡掉我们在自己测试机器上踩到的大部分假结论：

1. 每次对比测试前先清空前缀缓存，并记录缓存命中 token 数（见[第 5.1 节](#s-sglang-benchmark-serving)）。在我们的采集套件中，热缓存曾让更高并发看上去反而更快；后来在 `Qwen/Qwen3-0.6B`、并发上限 16 的测试中，未清空缓存的重复运行测得的中位 TTFT 偏低了约 4.8 倍。
2. 每次运行都必须记录 SM 时钟频率与温度（见[第 5.1 节](#s-sglang-benchmark-serving)）。过热的 L4 报告的吞吐量比正常低了高达 28%。
3. 在共享内存的 GB10 上，请把 SGLang 放进带内存上限的容器中运行，并在启动期间记录空闲内存（见[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)）。

当两次运行之间贪心输出发生改变时，先检查缓存。命中缓存的请求走的是不同的 prefill 计算路径，如[第 4.6 节](#s-deterministic-inference-and-logprobs)所示。在单请求并发下，热缓存使 32 次贪心输出中的 21 次发生了变化，而清空缓存后精确可重复性立即恢复。这两组测试跑在共享、未锁频的 L4 GPU 上，因此请采信比例与次数变化，不要套用绝对耗时。

## 剧烈驱逐下服务端中止或挂起 {#s-operating-sglang-the-server-aborts-or-hangs-under-heavy-eviction}

**症状：**在多轮对话负载中途，服务端因 `CUDA error: an illegal memory access was encountered` 崩溃退出，或日志停止输出而 GPU 占用率持续 100%。

我们在 2026-10-23 于 L4 节点的第二张卡（由机主共享且未锁频）上使用 SGLang 0.5.22 运行 `Qwen/Qwen3-0.6B` 时遇到了该问题，当时 KV 池设为 8,192 token，负载为[第 3.5 节](#s-eviction-policies-and-hicache)的多轮轨迹。从第四轮开始，KV 池几乎每步都在驱逐前缀，且按默认配置同时开启了 CUDA graph 与重叠调度器。

```listing
title: 同一服务端与轨迹在不同变体下的中止与挂起统计
source: capture/gpu/out-l4/small-pool-crash.txt
lang: text
note: 汇总统计。连续 5 分钟无新日志输出或单次运行超过 15 分钟判定为挂起。
---
variant                                          runs   aborts   hangs   clean
lru, CUDA graph and overlap on (default)         6      1        3       2
lru, CUDA_LAUNCH_BLOCKING=1                      3      0        0       3
lru, --disable-cuda-graph                        4      0        0       4
lru, --enable-hierarchical-cache                 3      1        0       2
lru, HiCache, CUDA_LAUNCH_BLOCKING=1             2      0        0       2
```

在默认配置下，6 次运行失败了 4 次；开启 HiCache 也未能避免，3 次中仍有 1 次中止。每次中止与挂起都停在同一个位置：调度器正在等待一次 decode 结果拷贝完成。关闭 CUDA graph 后 4 次全部正常；设置 `CUDA_LAUNCH_BLOCKING=1` 后 3 次全部正常。

由于启用同步启动后故障不再复现，我们未能定位出问题的具体算子内核，也未向上游提交 issue。

**临时规避：**加上 `--disable-cuda-graph`。正如[第 4.1 节](#s-forwardmode-and-cuda-graphs)所示，在我们的 L4 跑 8B 模型时 CUDA graph 对单步 decode 仅节省约 1%；小模型在内核启动上花的时间占比更高，因此请在你自己的模型上实测其开销。`CUDA_LAUNCH_BLOCKING=1` 虽然也掩盖了该故障，但它会强制每次内核启动都阻塞等待前一次完成，只可用于调试，绝不可用于线上服务。

**还可测试：**扩大 KV 池。当 KV 池增至 16,384 token 及以上时，同一测试轨迹不再频繁颠簸驱逐（见第 3.5 节）。不过我们没有在大池下专门统计崩溃次数，因此不能将其视为已证实的彻底修复。

## 修改配置的顺序 {#s-operating-sglang-the-order-to-change-settings}

大多数调优指南只是罗列参数，但调整顺序比参数列表更重要，因为每一步都会改变下一步测量到的现象。[图 7.1b](#fig-7-1b) 给出了本手册遵循的调优顺序，每一行都链接到对应给出实测依据的章节。

```figure
id: fig-7-1b
kind: flow
title: 调整 SGLang 配置的顺序
claim: 先建立测量基线，再处理内存、提示词与并发度，最后才去动内核、并行与 PD 分离。
caption: 从上到下阅读。每一行是一项设置或动作，附带其依据的测量方法及展示该实测的章节。
```

1. 按[第 5.1 节](#s-sglang-benchmark-serving)的方法用 `sglang.benchmark.serving` 在三个并发档位建立基线。没有基线，后续一切改动都没有参照数字。
2. 根据共享机器情况设置 `--mem-fraction-static`（见[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)）。在我们的 Mac 上，自动默认值导致服务端在并发 32 时崩溃。
3. 把共享文本放到每条提示词最前面（见[第 3.4 节](#s-prefix-friendly-prompts)）。系统提示词开头放一个请求 ID 曾让我们的 TTFT 暴增约 14 倍。
4. 将 `--max-running-requests` 上限设在实测拐点处。在我们的 L4 上，超过拐点后吞吐量下降而 TTFT 飙升；在我们的 GB10 上到 64 用户仍在上升，我们未单独测量限流效果。
5. 到这一步才开始一次一项地调整 CUDA graph 与 `--attention-backend`（见[第 4.1 节](#s-forwardmode-and-cuda-graphs)和[第 4.2 节](#s-attention-backend)）。在 v0.5.22 中 `--disable-cuda-graph` 已弃用，应改用 `--cuda-graph-backend-decode` 与 `--cuda-graph-backend-prefill`。
6. 当单份副本饱和后再引入张量、数据或注意力数据并行（见[第 6.1 节](#s-tp-size-dp-size-and-attn-dp-size)）。
7. 最后才考虑拆开 prefill 与 decode，且仅在实测证明 prefill 明显拖累 decode 之后（见[第 6.3 节](#s-prefill-decode-disaggregation)）。

## 生产团队的一线经验 {#s-operating-sglang-what-production-teams-report}

来自 SGLang 团队之外的三份生产报告揭示了真实运维精力究竟花在哪里。

**LinkedIn** 在 2026-02-20 发表的独立工程博客中介绍了他们在 H100 GPU 上服务 375M 至 0.6B 参数排序模型的经验 {{field LinkedIn 2026-02}}。该业务只需 prefill 并取最后一个 token 的 logits，结果瓶颈全部出在分词器、ZMQ 消息、Python 垃圾回收、GIL 和调度器上，没有一个在 GPU 算子。

批量分词将 P99 延迟从 4,583 ms 降到 464 ms；跳过 decode 的专用打分路径将 P99 从 6,220 ms 降到 454 ms；预热后调用 `gc.freeze()` 消除了 100 至 300 ms 的 GC 停顿。375M 排序模型的单卡吞吐从每秒 750 条提升至 2,200 条。其中大部分优化 PR 由 LinkedIn 自己贡献，因此他们的“优化前”对应更早期的 SGLang。

**CERIT-SC**（一家捷克学术计算服务机构）在 2025 年从 vLLM 迁往 SGLang，并在 2026-04 报告累计服务了 1,000 亿 token {{field CERIT-SC 2026-04}}。真正值得学习的是他们的流量形态：对于 Kimi K2.6，提示词中位长度为 2,179 token，而第 95 百分位高达 99,746 token——他们归因于智能体编程工具。他们遇到的 SGLang 问题包括工具调用泄露到推理输出中、偶发卡死以及模型陷入死循环占住 KV 缓存。他们的解法纯属运维手段：强制设置 32K 输出长度上限，并为易循环的负载加上存在惩罚（presence penalty）。他们至今仍根据模型特点同时混用两套引擎。

**蚂蚁集团**于 2025-09-26 在 LMSYS 博客发表了基于 SGLang v0.5.2 在 H20 GPU 上部署 DeepSeek-R1 的实践 {{field Ant Group 2025-09}}。他们宁可选择 16 路专家并行而不选 32 路，因为在批大小 32 时 EP16 跑出 675 token/s，高于 EP32 的 585。增加投机草稿 token 数在批大小 1 时带来 21% 加速，但在批大小 32 时反而慢了约 18%。他们对外提供三档延迟服务，最严苛的低于 30 ms TPOT 档位运行在批大小 12 下——真正重要的正是这种基于实测的分档表背后所体现的产品权衡。

**我们的立场：**阅读生产报告时，重点看它的流量特征与排障修复顺序，不要只盯着绝对吞吐数字。LinkedIn 先解决 CPU 问题再谈 GPU；CERIT-SC 先限制输出长度再做其他调优；蚂蚁集团选较小的专家组，是因为故障爆炸半径与所售卖批大小下的延迟远比峰值吞吐重要。

```takeaways
- 锁定类似 `lmsysorg/sglang:v0.5.22` 的具体镜像标签，有意识地推进升级。
- 仅在装有完整 CUDA 工具链的主机上不使用容器镜像直接运行。
- 将 `~/.cache/sglang` 与 Hugging Face 缓存挂载到持久化存储卷。
- 就绪检查用 `/ready`，存活检查用关闭生成功能的 `/health`。
- 仅向主进程发送 SIGTERM，并在日志中确认看到排空输出。
- 在 v0.5.22 中如需强制停机请设置 `SGL_FORCE_SHUTDOWN`，不要只设 `SGLANG_FORCE_SHUTDOWN`。
- 先限制输出长度上限，再据此设定终止宽限期。
- 按图 7.1b 的顺序调整参数，每次实测只改一项。
- 每次对比测试前都清空前缀缓存并记录 GPU 时钟频率。
- 在剧烈驱逐下若遇非法内存访问，尝试增大 KV 池或加上 --disable-cuda-graph。
```

Sources: python/sglang/srt/entrypoints/http_server.py (ready, health_generate, HEALTH_CHECK_TIMEOUT), python/sglang/srt/managers/tokenizer_manager.py (sigterm_watchdog, _SCHEDULER_EXIT_TIMEOUT_SECS), python/sglang/srt/environ.py (SGLANG_FORCE_SHUTDOWN, SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION, SGLANG_CACHE_DIR, redirect_third_party_caches, _handle_deprecated_envs) 与 python/sglang/__init__.py（基于 v0.5.22）；docs/docs/get-started/install.mdx（基于 v0.5.22）；capture/out/server-default.log, capture/out/server-default.command.txt, capture/out/shutdown-exploratory.log, capture/out/shutdown-exploratory.txt, capture/shutdown_probe.py, capture/gpu/incidents/l4-toolchain-failures.txt；python/sglang/benchmark/datasets/random.py（基于 v0.5.22）；issues #22511 与 #35884；一线工程报告：Doubleword, fergusfinn.com/blog/fast-sglang-starts (2026-04-06), LinkedIn Engineering, linkedin.com/blog/engineering/ai/scaling-llm-based-ranking-systems-with-sglang-at-linkedin (2026-02-20), CERIT-SC, blog.cerit.io/blog/run-llm2 (2025-10-19) 与 blog-dev.cerit.io/blog/llm3 (2026-04-27), Ant Group on the LMSYS blog, lmsys.org/blog/2025-09-26-sglang-ant-group (2025-09-26)；capture/gpu/out-l4/os-release.txt；本手册第 3.2、4.6 与 5.1 节（缓存、时钟与内存检查）；capture/gpu/out-l4/prefix-cache-flush.txt, capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt, capture/gpu/out-l4/small-pool-crash.txt, capture/gpu/out-l4/eviction-multiturn.txt；本手册第 4.1 节（L4 上 CUDA graph 的开销）。
