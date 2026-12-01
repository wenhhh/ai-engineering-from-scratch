# 在生产环境中运行 vLLM

> vLLM 每两周发布一个版本，因此务必锁定镜像版本，并为冷启动和版本升级做好预案。

你的服务器必须能够平稳应对重启与升级。读完本节后，你可以部署一台既能快速启动、又能安全升级的服务实例。

## 锁定镜像版本 {#s-run-vllm-in-production-pin-the-image}

务必锁定具体版本号（例如 `vllm/vllm-openai:v0.31.0`），切勿使用 `latest`。大约每两周就会发布一个新的次版本，而每个版本几乎都会更改默认值或移除旧标志。例如在 0.30 到 0.32 之间就发生了以下变化：

- 0.31 版本让 `--enforce-eager` 同时跳过内核预热。
- 0.31 版本重命名了一项 Mamba 前缀缓存标志，并移除了慢速分词器模式。
- 0.32 版本不再支持 Python 3.10，并将默认 CORS 允许来源从全部来源改为无。

最后一项变更会直接导致由浏览器直接发起请求的客户端失效。升级到 0.32 后，请将 `--allowed-origins` 设为可信来源列表。

## 为冷启动做好规划 {#s-run-vllm-in-production-plan-for-the-cold-start}

一次启动有三个耗时环节：权重加载、图编译以及 CUDA graph 捕获。在我们的 DGX Spark 上，仅加载 57 GiB 模型权重就耗时 330 秒。

- **权重（Weights）。** 将权重存放在本地磁盘。网络挂载或每次重建时重新拉取都会拖慢每一次启动。
- **编译（Compile）。** vLLM 会把编译结果缓存在 `~/.cache/vllm` 下。请将该目录挂载到持久化卷上，以便重启时复用。
- **预加载（Preload）。** 0.31 版本新增了 `vllm preload` 命令，可在服务器正式接管前提前加载并预热模型。

`vllm bench startup` 可以分别测量冷启动和热启动耗时。每更换一个新镜像版本，都应当运行一次该测试。

这部分未在我们的硬件上实测。我们尚未测试过保留编译缓存后的热启动耗时。

## 放行流量前先做健康检查 {#s-run-vllm-in-production-check-health-before-traffic}

存活探针（Liveness probe）使用 `/health`。就绪探针（Readiness probe）则应发送一条真实的短推理请求，以证明引擎确实能够正常生成词元。两个探针的初始延迟都要大于你实测的冷启动时间。

## 优雅停机 {#s-run-vllm-in-production-shut-down-cleanly}

向服务进程发送 `SIGTERM` 信号，而不是强制杀进程。停机前先将 Pod 从负载均衡器摘除，确保不再有新请求进入，并给 Pod 留出至少等于最长请求耗时的宽限期。强制终止会直接中断所有正在运行的请求。

## 按以下顺序调整配置 {#s-run-vllm-in-production-change-settings-in-this-order}

每次只修改一项配置，并在每次修改后重新测量：

1. 显存配置：最大上下文长度与显存占比。
2. 并发配置：`--max-num-seqs` 与词元预算。
3. 数据精度：先试 FP8 KV 缓存，再试 FP8 权重。
4. 加速特性：投机解码与编译优化级别。

后面的每一步都依赖于前面的基础是否稳固。如果在一台本身就会显存溢出的服务器上测试加速特性，你测出来的只是显存瓶颈，而不是该特性的真实效果。

## 留意安全公告 {#s-run-vllm-in-production-read-the-security-advisories}

在 0.31 和 0.32 发布前后的几周里，vLLM 项目披露了数十条安全公告，其中多条被评为高危。许多漏洞出在多模态输入路径上，也有部分位于 KV 传输连接器中。切勿在没有前置网关的情况下将服务器直接暴露到公网。请按照[部署必备选项页](#s-set-the-server-options-every-deployment-needs)的配置启用 `--api-key`，并在选定发布版本前先查阅安全公告。

```takeaways
- 锁定具体的镜像版本，每次升级前先通读破坏性变更说明。
- 将模型权重和编译缓存保存在本地持久化存储中。
- 存活检查用 `/health`，就绪检查用真实请求，摘除流量后再发 `SIGTERM` 优雅停机。
- 选定版本前先阅读官方安全公告。
```

Sources: v0.30.0、v0.31.0 与 v0.32.0 发行说明、vllm-project/vllm 的 GitHub 安全公告（2026-09-21 至 2026-10-21）、vLLM v0.31.0 文档（docs/design/torch_compile.md、docs/serving/online_serving/openai_compatible_server.md）、vLLM v0.31.0 源码（vllm/benchmarks/startup.py）、capture/gpu/out-gb10/server-load-vllm.log。
