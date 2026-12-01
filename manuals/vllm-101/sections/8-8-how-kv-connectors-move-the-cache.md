# KV 连接器如何搬运缓存

> 本节解释 KV 连接器接口及其底层的传输实现。

有些部署架构需要把某条请求的 KV 缓存搬运到计算它的 GPU 之外的地方。读完本节后，你可以说清 KV 连接器承担的工作，以及预填充解码分离究竟能带来什么、又带不来什么。

## 为什么要搬运缓存 {#s-how-kv-connectors-move-the-cache-why-move-the-cache}

主要有三类架构需要这项能力：

- **分离式预填充（Disaggregated prefill）。** 一台服务器计算提示词，另一台服务器生成回复，KV 缓存必须从前者传输到后者。
- **缓存卸载（Offloading）。** 将 GPU 显存装不下的块卸载到 CPU 内存或持久化存储中，待后续请求命中同一前缀时再加载回来。
- **跨实例共享缓存（Shared cache）。** 多台服务器从同一个共享存储读取前缀，让计算过一次的前缀可以服务所有实例。

## 一个接口，多种传输后端 {#s-how-kv-connectors-move-the-cache-one-interface-many-transports}

vLLM 将这些需求统一抽象在同一个接口——KV 连接器（KV connector）之后。调度器向连接器询问一条请求的哪些块可以从外部加载，随后把这些块对应的词元记为已计算（处理方式与命中前缀缓存相同）。工作进程则在每次前向传播前后调用连接器加载或保存相应块。

在 0.31.0 中，仓库内置了面向多种传输后端的连接器：

| 连接器 | 缓存搬运载体 |
|---|---|
| NIXL | NVIDIA 传输库，支持走 RDMA 或普通网络 |
| Mooncake | Mooncake 传输引擎 |
| LMCache | LMCache 库，支持 CPU、磁盘与共享存储 |
| Offloading | 原生卸载到 CPU 内存 |
| MultiConnector | 将两个或多个连接器组合使用 |

通过 `--kv-transfer-config` 可以配置连接器，需要指定连接器名称、服务器角色以及传输参数。角色决定了服务器是生产缓存、消费缓存，还是兼具两者。

## 分离式架构能买到什么 {#s-how-kv-connectors-move-the-cache-what-disaggregation-buys}

vLLM 文档指出，分离式预填充并不会提高总吞吐量。采用它主要有另外两个理由：第一，可以在不同服务器上独立调优首词元延迟和输出流平滑度；第二，避免长提示词阻塞其他用户的生成流，从而控制词元间延迟的尾部表现。

付出的代价是每条请求都需要一次缓存传输，并且需要部署更多机器。如果加载缓存失败，默认策略是让该请求直接失败；也可以将策略设为可选的重计算（recompute）。

## 演进方向 {#s-how-kv-connectors-move-the-cache-where-it-goes}

连接器接口是当前代码库中最活跃的模块之一。截至 2026 年 10 月，社区正在推进三项主要工作：不依赖张量并行度的 KV 卸载、针对传输块的压缩层，以及修复远程读取过程中块被提前释放的问题。如果要在生产中基于某个连接器构建方案，请先锁定版本并查阅它的未关闭 Issue。

```takeaways
- KV 连接器使 vLLM 能够在计算它的 GPU 之外加载和保存缓存块。
- 分离式预填充可以独立控制首词元和生成流，但不会提高总吞吐量。
- 基于连接器构建系统前，请先锁定版本并检查相关未关闭的 Issue。
```

Sources: vLLM v0.31.0 源码（vllm/distributed/kv_transfer/、vllm/config/kv_transfer.py）、vLLM v0.31.0 文档（docs/features/disagg_prefill.md、docs/features/nixl_connector_usage.md）、vLLM Issues 61886、59538 与 61229。
