# 按症状排查故障

> 大多数故障都有明确原因，只需一行日志或一个指标就能锁定。

系统出问题了，你知道表面现象，却不清楚背后原因。读完本节后，你可以将具体症状匹配到对应成因，执行一项检查，并落实一条修复方案。

请在下文列表中查找你遇到的症状。每个条目都列出了常见原因、用于确认的检查手段以及修复方式。条目中提到的 Issue 编号均指 vLLM 仓库，其状态以 0.31.0 版本发布时为准。标注“来自 vLLM 官方文档”的条目取自 0.31.0 版本的排障指南，我们未亲自复现。

```figure
id: fig-7-1
kind: decision
title: 从症状定位到解决页面
claim: 从现象出发，检查一个数值或一行日志，然后跳转到对应的修复页面。
caption: 每一行按相同顺序对应下方的一个条目：先看症状，再看首要检查项，最后定位修复所在页面。依据我们的实测、vLLM Issue 与官方排障文档整理。
```

## 服务器无法启动 {#s-troubleshoot-by-symptom-the-server-does-not-start}

### 启动卡在下载模型阶段 {#s-troubleshoot-by-symptom-the-start-hangs-while-it-downloads-the-model}

- **原因：**下载速度过慢，或该模型需要 Hugging Face 访问令牌。来自 vLLM 官方文档。
- **检查：**日志停在 `Model loading took` 这一行之前，且 Hugging Face 缓存目录增长极慢或毫无变化。
- **修复：**先使用 `hf download` 命令预先下载模型，受限模型需设置 `HF_TOKEN`；随后设置 `HF_HUB_OFFLINE=1`，让 vLLM 仅使用本地副本。

### 启动因不支持该模型而中止 {#s-troubleshoot-by-symptom-the-start-stops-with-a-message-that-the-model-is-not-supported}

- **原因：**vLLM 0.31.0 尚未收录该模型架构，或因缺少依赖包导致 vLLM 无法导入模型代码。来自 vLLM 官方文档。
- **检查：**报错信息会列出加载失败的架构名称，例如 `Model architectures [...] are not supported for now` 或 `failed to be inspected`。
- **修复：**查阅当前版本的支持模型列表。如果模型确实在列表中，请向上查看错误之前是否存在依赖导入失败的日志。

### 启动因驱动或 PTX 工具链报错而中止 {#s-troubleshoot-by-symptom-the-start-stops-with-a-message-about-the-driver-or-the-ptx-toolc}

- **原因：**vLLM 所用的 CUDA 构建版本高于当前 NVIDIA 驱动所支持的版本。来自 vLLM 官方文档。
- **检查：**报错信息提示 `The NVIDIA driver on your system is too old`，或提示 PTX 使用了不受支持的工具链编译。
- **修复：**升级显卡驱动。在官方容器镜像中，部分数据中心 GPU 可通过 `-e VLLM_ENABLE_CUDA_COMPATIBILITY=1` 开启 CUDA 兼容库。

### 启动因 KV 缓存与最大长度冲突而中止 {#s-troubleshoot-by-symptom-the-start-stops-with-a-message-about-the-kv-cache-and-the-maximu}

- **原因：**按 `--max-model-len` 运行单条请求所需的 KV 缓存超出了加载权重后剩余的可用显存。
- **检查：**报错信息中会给出当前显存能容纳的最大长度。
- **修复：**将 `--max-model-len` 设为业务中最长请求的实际长度。详情见[启动显存不足处理页](#s-fix-out-of-memory-at-startup)。

### 启动因可用显存与显存占比冲突而中止 {#s-troubleshoot-by-symptom-the-start-stops-with-a-message-about-free-memory-and-the-memory-}

- **原因：**其他进程占用了 GPU 显存，导致可用空闲显存低于你请求的占比。
- **检查：**运行 `nvidia-smi` 查看 GPU 上正在运行的进程。
- **修复：**调低 `--gpu-memory-utilization` 至空闲显存比例以下，或停止占用显存的其他进程。

### 开启 FP8 KV 缓存后服务器在启动时崩溃 {#s-troubleshoot-by-symptom-the-server-crashes-at-start-after-you-set-an-fp8-kv-cache}

- **原因：**启用 FP8 缓存使 vLLM 自动切换到了 FlashInfer 后端，而 FlashInfer 无法编译其内核。Issue 60262 跟踪了此问题，目前仍处于开启状态。
- **检查：**在日志中找到标明注意力后端的那一行，以及紧随其后的 FlashInfer 报错。
- **修复：**添加 `--attention-backend TRITON_ATTN`。具体案例见[使用 FP8 KV 缓存页](#s-fit-more-users-with-an-fp8-kv-cache)。

### 首次启动提示缺少 nvcc 并中止 {#s-troubleshoot-by-symptom-the-first-start-stops-with-a-message-that-nvcc-is-missing}

- **原因：**FlashInfer 会在首次启动时现场编译内核，但宿主机只装了驱动而没有安装 CUDA toolkit。我们在 L4 节点上用 uv 全新安装 0.31.0 时就遇到了这一情况。
- **检查：**报错来自 `flashinfer/jit/cpp_ext.py`，提示 `Could not find nvcc and default cuda_home='/usr/local/cuda' doesn't exist`。
- **修复：**安装 CUDA toolkit，将 `CUDA_HOME` 指向安装路径后重启；或者直接改用自带工具链的官方镜像。

### 设置 CUDA_HOME 后采样器编译失败 {#s-troubleshoot-by-symptom-the-sampler-fails-to-compile-after-you-set-cuda-home}

- **原因：**宿主机上的 CUDA toolkit 版本与 PyTorch 构建时所用的 CUDA 版本不匹配，导致 FlashInfer 采样器无法编译。在 L4 节点上使用宿主机自带的 nvcc 13.4 时我们遇到了该报错。
- **检查：**报错信息提示 `CUDA compiler and CUDA toolkit headers are incompatible`。
- **修复：**安装与 PyTorch 构建版本相匹配的 CUDA toolkit；或者按照[使用 FP8 KV 缓存页](#s-fit-more-users-with-an-fp8-kv-cache)的做法，在启动时设置 `VLLM_USE_FLASHINFER_SAMPLER=0`。

### DGX Spark 明明留出了显存余量却依然 OOM {#s-troubleshoot-by-symptom-a-dgx-spark-runs-out-of-memory-although-the-fraction-leaves-room}

- **原因：**在统一内存（Unified memory）架构下，`--gpu-memory-utilization` 并不总能限制 vLLM 的实际占用。Issue 46307 报告在设置比例为 0.70 时仍占用了约 112 GiB，该 Issue 因长期无进展已被关闭且未修复。Issue 44740 报告在 GB10 上配合 MTP 投机解码时 KV 缓存分配过大，目前仍处于开启状态。
- **检查：**对比日志中的 `Available KV cache memory` 与你预期的配额，并在启动期间运行 `free -g` 观察内存变化。
- **修复：**通过 `--kv-cache-memory-bytes` 直接以字节数指定缓存大小。详情见[DGX Spark 显存配置页](#s-size-memory-on-a-dgx-spark)。

### DGX Spark 首次启动耗时数分钟 {#s-troubleshoot-by-symptom-the-first-start-on-a-dgx-spark-takes-many-minutes}

- **原因：**加载权重时需要从文件映射中逐个拷贝张量，而该拷贝过程在 GB10 上非常缓慢。Issue 58726 跟踪了此问题，目前仍处于开启状态。
- **检查：**查看日志中的 `Model loading took` 耗时。我们加载 57 GiB 模型用时 330 秒。
- **修复：**将模型权重存放在本地磁盘，并保持服务常驻运行。详情见[DGX Spark 显存配置页](#s-size-memory-on-a-dgx-spark)。

### 启动在编译阶段失败 {#s-troubleshoot-by-symptom-the-start-fails-in-the-compile-step}

- **原因：**编译缓存损坏，或 Triton 库版本与当前 PyTorch 不匹配。来自 vLLM 官方文档。
- **检查：**报错堆栈来自 `torch.compile` 或 `torch/_inductor` 目录。
- **修复：**先尝试使用 `VLLM_DISABLE_COMPILE_CACHE=1` 启动一次。如果能够成功，说明缓存损坏，请删除 `~/.cache/vllm/torch_compile_cache`。调试期间可使用 `-O0` 跳过编译直接启动。

### 多卡服务器在启动时挂起 {#s-troubleshoot-by-symptom-a-server-on-several-gpus-hangs-at-start}

- **原因：**由于网络、驱动或缺少共享内存挂载，各 GPU 无法通过 NCCL 互相通信。来自 vLLM 官方文档。
- **检查：**加上 `NCCL_DEBUG=TRACE` 重新启动，观察日志卡在何处；并运行[并行配置页](#s-choose-tensor-pipeline-or-data-parallelism)中介绍的 NCCL 测试脚本。
- **修复：**为容器配置 `--ipc=host` 或挂载足够大的 `/dev/shm`。在仅用 PCIe 互联的机器上，若遇到点对点访问报错，vLLM 指南建议设置 `NCCL_CUMEM_HOST_ENABLE=0` 或升级驱动。

### 升级版本后最大上下文长度变短 {#s-troubleshoot-by-symptom-the-maximum-length-is-shorter-after-an-upgrade}

- **原因：**v0.30.0 改变了 vLLM 解析 YaRN 等上下文缩放配置的方式，导致部分模型推导出的默认最大长度变短。
- **检查：**对比升级前后启动日志中推导出的最大长度数值。
- **修复：**在确认模型本身支持该长度的前提下，显式设置 `--max-model-len`。

## 运行期间请求失败 {#s-troubleshoot-by-symptom-requests-fail-while-the-server-runs}

### 请求返回关于最大上下文长度的 HTTP 400 {#s-troubleshoot-by-symptom-a-request-returns-http-400-about-the-maximum-context-length}

- **原因：**提示词词元数加上 `max_tokens` 超过了 `--max-model-len`。
- **检查：**报错会说明 `This model's maximum context length is` 并列出具体计数。若仅 `max_tokens` 一项就超出上限，报错会提示 `max_tokens` 不能大于 `max_model_len`——我们在 L4 上就触发过该提示。
- **修复：**缩短提示词或减小 `max_tokens`；若缓存池允许，也可以用更大的最大长度设置重启服务器。

### 引擎出错后所有后续请求全部失败 {#s-troubleshoot-by-symptom-every-request-fails-after-an-error-in-the-engine}

- **原因：**引擎核心进程已终止（例如发生 GPU 故障）。API 服务器进程虽仍存活，但已无法提供推理服务。来自 vLLM 源码。
- **检查：**日志中出现 `EngineCore encountered an issue`，真正的根因错误在它上方的日志行中。
- **修复：**根据上方日志解决根本原因后重启服务器。应当交由容器编排器负责拉起重启，因为该服务无法自行恢复。

## 服务器响应变慢 {#s-troubleshoot-by-symptom-the-server-is-slow}

### 首词元耗时数秒，但之后输出流很快 {#s-troubleshoot-by-symptom-the-first-token-takes-seconds-but-the-stream-is-fast-after-it}

- **原因：**由于缓存池或批处理队列已满，请求在队列中排队等待。
- **检查：**`vllm:num_requests_waiting` 大于 0，且 `vllm:kv_cache_usage_perc` 接近 1。
- **修复：**减少单卡服务的并发用户数，或通过 FP8 KV 缓存与更短的最大长度腾出缓存池空间。

### 活跃用户较多时输出流出现长停顿 {#s-troubleshoot-by-symptom-the-stream-has-long-gaps-when-many-users-are-active}

- **原因：**新到达的提示词与正在解码的请求共享同一个计算步，长提示词占用了每一步的大部分计算时间。
- **检查：**对比 P99 ITL 与中位 ITL。两者差距悬殊意味着存在卡顿停顿，而非 GPU 本身慢。
- **修复：**按照[词元预算调优页](#s-keep-long-prompts-from-stalling-short-ones)调低词元预算。在我们的测试机上，停顿程度还取决于提示词长度分布与所选引擎，详见[引擎对比页](#s-decide-between-vllm-and-sglang)。

### 抢占计数器持续上升 {#s-troubleshoot-by-symptom-the-preemption-counter-rises}

- **原因：**正在运行的请求需要分配新的 KV 块，但池中已无空闲块。vLLM 只好挂起该请求并在之后重新计算。
- **检查：**`vllm:num_preemptions_total` 上升，周期性输出日志中也会打印抢占计数。
- **修复：**提高 `--gpu-memory-utilization`，或调低 `--max-num-seqs` 与 `--max-num-batched-tokens`。

### N-gram 投机解码的收益低于预期 {#s-troubleshoot-by-symptom-n-gram-speculation-gives-less-than-you-expected}

- **原因：**在 0.31.0 中，启用 n-gram 方法会让 vLLM 退回到旧版模型运行器（Model runner），同时关闭异步调度。
- **检查：**启动日志中出现异步调度已关闭的警告。
- **修复：**在相同模型运行器条件下，结合你的真实流量对比开启与关闭投机解码的效果。

### Eager 模式下启动后的首批请求很慢 {#s-troubleshoot-by-symptom-the-first-requests-after-a-start-in-eager-mode-are-slow}

- **原因：**从 0.31.0 起，`--enforce-eager` 还会同时跳过启动阶段的内核编译预热，导致编译延迟转移到首批请求上。
- **检查：**刚启动后的前几个请求明显慢于后续请求。
- **修复：**在接入正式流量前先发送几条预热请求，或者改用 `-O0`。

### DGX Spark 上的 NVFP4 解码比旧版本更慢 {#s-troubleshoot-by-symptom-nvfp4-decode-is-slower-on-a-dgx-spark-than-on-older-releases}

- **原因：**Issue 59770 报告自 0.29.0 起，某款 NVFP4 模型在 GB10 上的解码速度变慢，该 Issue 目前仍处于开启状态。
- **检查：**对比当前版本与 0.28 版本下每个词元的生成耗时。
- **修复：**在该 Issue 修复关闭前，为该模型锁定速度更快的旧版本。

## 输出内容异常 {#s-troubleshoot-by-symptom-the-output-is-wrong}

### 回复开头包含一段很长的思考过程 {#s-troubleshoot-by-symptom-the-answer-starts-with-a-long-thinking-block}

- **原因：**运行了 Qwen3 等推理模型，但未配置推理解析器。
- **检查：**返回结果的 `content` 字段以 `<think>` 开头。
- **修复：**启动服务时添加对应模型的解析器，例如 `--reasoning-parser qwen3`。详情见[推理模型服务页](#s-serve-reasoning-models)。

### 命中前缀缓存后模型反复输出同一个词元 {#s-troubleshoot-by-symptom-the-model-repeats-one-token-after-a-prefix-cache-hit}

- **原因：**Issue 60174 报告在 0.30 和 0.31 上，当 DFlash2 或 DSpark 投机解码与前缀缓存同时开启时会出现输出损坏：从第三次请求起，凡是命中已缓存块的回复都会不断重复同一个词元。该 Issue 已于 2026-10-22（晚于 0.31.0）关闭，请确认所用版本是否包含修复补丁。
- **检查：**问题仅在命中缓存后发生，且加上 `--no-enable-prefix-caching` 后现象消失。
- **修复：**针对该模型关闭前缀缓存或关闭投机解码。

### 开启投机解码时生成的 JSON 无效 {#s-troubleshoot-by-symptom-json-output-is-invalid-with-speculative-decoding-on}

- **原因：**JSON Schema 约束与投机解码方法对下一个词元的判定可能发生冲突。Issue 60830 在某款模型启用 MTP 时展示了这一问题，目前该 Issue 已关闭。
- **检查：**去掉 `--speculative-config` 后重跑相同请求，验证是否恢复正常。
- **修复：**升级版本，或在需要输出 JSON 的流量上关闭投机解码。

### 每次运行的输出结果不一致 {#s-troubleshoot-by-symptom-the-output-changes-from-run-to-run}

- **原因：**vLLM 默认并不保证每次输出完全一致。请求被编入的批次不同，会改变浮点求和顺序；命中前缀缓存同样可能改变贪心解码（Greedy decoding）的结果。在我们用 Qwen3-0.6B 进行的单用户测试中，热缓存改变了 32 次贪心输出中的 11 次（该次使用未锁频的共享 L4）。更换数据类型（例如从 BF16 换为 FP16）也会改变绝大多数输出。
- **检查：**单独连续发送两次相同的请求。如果结果一致，说明差异来自批处理组合；如果不同，第二次请求可能命中了前缀缓存。加上 `--no-enable-prefix-caching` 再测一次，若此时结果一致，即可确认是缓存导致的变化。
- **修复：**离线推理时设置 `VLLM_ENABLE_V1_MULTIPROCESSING=0`。在线服务时开启批次不变（batch-invariant）模式有所帮助，但在 0.31.0 中尚未覆盖所有路径。对比不同实验前应重置前缀缓存。详见[可复现输出页](#s-get-reproducible-outputs)。

## 基准测试结果异常 {#s-troubleshoot-by-symptom-the-benchmark-is-wrong}

### 第二次压测明显快于第一次 {#s-troubleshoot-by-symptom-the-second-benchmark-run-is-faster-than-the-first}

- **原因：**使用固定随机种子时，随机数据集会发送完全相同的提示词，从而直接命中前缀缓存。在我们用 Qwen3-0.6B 进行的 16 用户测试中，未清空缓存的重复运行测得的中位 TTFT 低了约 6 倍（该次使用未锁频的共享 L4）。
- **检查：**第二轮测试期间 `vllm:prefix_cache_hits_total` 明显上升。
- **修复：**每次测试前重置前缀缓存、更换新的随机种子，并记录命中的缓存词元数。具体规范见[基准测试页](#s-benchmark-your-server-in-15-minutes)。注意 `POST /reset_prefix_cache` 路由仅在设置 `VLLM_SERVER_DEV_MODE=1` 时存在，切勿在暴露于公网的服务器上开启该模式。

```takeaways
- 修改任何启动标志前，先看最后几行日志以及等待队列和缓存利用率指标。
- 先排查你所用模型、GPU 和版本对应的已知 Issue，再怀疑自己的配置有误。
- 每次只改动一个变量，并在相同的压测方式和 GPU 时钟频率下对比验证。
```

Sources: vLLM Issues 44740、46307、58726、59770、60174、60262 与 60830；v0.30.0、v0.31.0 与 v0.32.0 发行说明；vLLM v0.31.0 文档（docs/usage/troubleshooting.md、docs/design/torch_compile.md、docs/configuration/optimization.md、docs/usage/reproducibility.md、docs/benchmarking/cli.md、docs/features/reasoning_outputs.md）；vLLM v0.31.0 源码（vllm/config/vllm.py、vllm/config/model.py、vllm/renderers/params.py、vllm/v1/engine/exceptions.py、vllm/envs.py）；capture/gpu/out-gb10/server-load-vllm.log；《Same Request, Different Answer: Quantization Amplifies Cache-Induced Divergence in LLM Serving》（arXiv 2609.04748，2026）、capture/gpu/out-l4/livecheck-2026-10-22.txt、capture/gpu/out-l4/prefix-cache-flush.txt、capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt、capture/gpu/out-l4/livecheck-2026-10-23.txt。
