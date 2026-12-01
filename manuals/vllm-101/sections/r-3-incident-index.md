# 故障与 Issue 索引

> 本页列出本手册引用的全部 Issue 及其在 0.31.0 时期的状态。

可用本页核对你在生产或测试中遇到的问题是否属于已知问题。

以下状态截至 2026-10-22，编号均指向 vLLM 仓库中的 Issue。

## 已知 Issue {#s-ref-incident-index-issues}

| Issue | 报告内容 | 状态 | 所属页面 |
|---|---|---|---|
| 44740 | GB10 上启用 MTP 投机解码时 CUDA graph 显存估算为负值，导致 KV 缓存分配过大 | 开启（open） | [DGX Spark](#s-size-memory-on-a-dgx-spark) |
| 46307 | GB10 在启动剖析期间显存占用超出 `--gpu-memory-utilization` 比例，导致主机中止进程 | 于 2026-10-22 因长期无进展被关闭且未修复 | [DGX Spark](#s-size-memory-on-a-dgx-spark) |
| 52479 | 从休眠中执行第 2 级唤醒时未重新加载投机草稿头，导致没有任何草稿词元被接受 | 开启（open） | [RL 采样引擎](#s-use-vllm-as-an-rl-rollout-engine) |
| 54623 | Qwen3.5 系列模型始终未加载检查点中的 KV 缩放因子，导致 FP8 KV 缓存以 1.0 缩放运行 | 开启（open） | [FP8 KV 缓存](#s-fit-more-users-with-an-fp8-kv-cache) |
| 57853 | 引擎休眠期间下发权重更新会导致引擎核心段错误崩溃 | 开启（open） | [RL 采样引擎](#s-use-vllm-as-an-rl-rollout-engine) |
| 60333 | 某一 MTP 草稿加载器丢弃了 FP8 KV 缩放因子，导致草稿层使用 1.0 缩放 | 开启（open） | [FP8 KV 缓存](#s-fit-more-users-with-an-fp8-kv-cache) |
| 58726 | GB10 上权重加载缓慢，原因是需要从文件映射逐张量拷贝 | 开启（open） | [DGX Spark](#s-size-memory-on-a-dgx-spark) |
| 59770 | 自 0.29.0 起某款模型在 GB10 上的 NVFP4 解码变慢 | 开启（open） | [故障排查](#s-troubleshoot-by-symptom) |
| 60174 | 在 0.30 与 0.31 上，DFlash2 或 DSpark 投机解码与前缀缓存命中后反复输出同一个词元 | 于 2026-10-22 关闭 | [故障排查](#s-troubleshoot-by-symptom) |
| 60262 | 开启 FP8 KV 缓存时自动选中 FlashInfer，但在内核编译失败时启动崩溃 | 开启（open） | [故障排查](#s-troubleshoot-by-symptom) |
| 60830 | 某款模型在同时启用 MTP 投机解码与 JSON Schema 时输出无效 JSON | 已关闭 | [故障排查](#s-troubleshoot-by-symptom) |
| 60838 | 移除 `all` Mamba 缓存模式后，`--mamba-block-size` 标志失效 | 开启（open） | [长上下文服务](#s-serve-long-contexts-and-hybrid-models) |
| 61024 | 2026 年第四季度项目路线图，计划移除旧版模型运行器 | 开启（open） | [Model Runner V2](#s-what-model-runner-v2-changed) |
| 61886 | 实现不依赖张量并行度的 KV 卸载 | 开启（open） | [KV 连接器](#s-how-kv-connectors-move-the-cache) |
| 59538 | 为 KV 传输与存储引入压缩层 | 开启（open） | [KV 连接器](#s-how-kv-connectors-move-the-cache) |
| 61229 | NIXL 连接器在远程读取期间过早释放 KV 块 | 开启（open） | [KV 连接器](#s-how-kv-connectors-move-the-cache) |
| 58253 | 提议增设评审员（Reviewer）角色以提升代码评审吞吐量 | 开启（open） | [演进历程](#s-where-vllm-came-from) |
| 61698 | 提议要求贡献者在自己的 GPU 上运行可复现评测与基准测试 | 开启（open） | [演进历程](#s-where-vllm-came-from) |

## 我们自己遇到的故障记录 {#s-ref-incident-index-our-own-incidents}

| 日期 | 机器 | 发生情况 | 所属页面 |
|---|---|---|---|
| 2026-10-22 | L4，共享 GPU | 启动失败，因为单条 2,928 词元最大长度的请求所需 KV 缓存略微超出了可用空闲量 | [启动显存配置](#s-fix-out-of-memory-at-startup) |
| 2026-10-21 | GB10 | 首次加载 56.93 GiB 权重耗时 330 秒 | [DGX Spark](#s-size-memory-on-a-dgx-spark) |

Sources: vLLM Issues 44740、46307、52479、54623、57853、58253、58726、59538、59770、60174、60262、60333、60830、60838、61024、61229、61698 与 61886（抓取于 2026-10-21，并于 2026-10-22 复核各自状态）；capture/gpu/out-gb10/server-load-vllm.log。
