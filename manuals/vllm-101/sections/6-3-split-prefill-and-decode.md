# 拆分预填充与解码

> 只有在长提示词严重拖慢其他用户的输出流时，拆分预填充与解码服务器才划算。

长提示词会拖慢所有并发用户的生成流。读完本节后，你可以判断何时采用分离式（Disaggregated）部署才物有所值。

## 明确它解决的问题 {#s-split-prefill-and-decode-know-the-problem-it-solves}

在单台服务器上，长提示词会与正在生成的流式请求共享同一个计算步。只要它在计算，其他所有流就必须多等一小会儿才能拿到下一个词元。当大量长提示词涌入时，所有用户的最差词元间隔都会被拉长。

分离式服务部署两类服务器：预填充（Prefill）服务器专门计算提示词并构建 KV 缓存；解码（Decode）服务器接收该缓存并生成回复。这样一来，长提示词就再也不会和正在输出词元的生成流挤在同一个计算步里。

## 明确它解决不了的问题 {#s-split-prefill-and-decode-know-what-it-does-not-solve}

vLLM 官方文档指出，预填充与解码分离并不能提升总吞吐量。它给你带来的是将首词元延迟和生成流延迟作为两个独立指标分别控制的能力，从而压低词元间延迟的尾延迟。但代价是每次请求都要传输 KV 缓存，而且需要运维更多的服务器。

即便是尾延迟方面的收益，也并非无条件成立。论文《Revisiting Disaggregated Large Language Model Serving for Performance and Energy Implications》对比了分离式服务器与同时处理两阶段的服务器，结果发现收益并不绝对，而是取决于请求负载以及传输 KV 缓存的链路路径。这一点我们未自行实测。

仅当第 99 百分位词元间延迟很关键、且问题确实由长提示词引起时，才选择分离式方案。不要指望靠它在同样数量的 GPU 上服务更多用户。在决定长期采用前，务必用相同数量 GPU 跑普通一体化服务器，在你的真实负载下做一次对比。

## 配置部署 {#s-split-prefill-and-decode-set-it-up}

每台服务器都需要通过 `--kv-transfer-config` 指定一个 KV 连接器和角色。NIXL 连接器是常见选择，它依赖 NIXL 库，而 vLLM 的 wheel 包默认不安装该库，需先在同一个 vLLM 环境中安装。vLLM 0.31.0 的依赖清单锁定为 1.4.1 版本：

```bash
uv pip install nixl==1.4.1
```

预填充服务器负责生成缓存，解码服务器负责消费缓存。在配有两张 GPU 的单台主机上，分别为两个服务器分配独立的 GPU、独立的服务端口以及独立的 NIXL 侧信道端口：

```bash
CUDA_VISIBLE_DEVICES=0 VLLM_NIXL_SIDE_CHANNEL_PORT=5600 \
vllm serve Qwen/Qwen3-8B --port 8100 \
  --kv-transfer-config '{"kv_connector": "NixlConnector", "kv_role": "kv_producer"}'
```

```bash
CUDA_VISIBLE_DEVICES=1 VLLM_NIXL_SIDE_CHANNEL_PORT=5601 \
vllm serve Qwen/Qwen3-8B --port 8200 \
  --kv-transfer-config '{"kv_connector": "NixlConnector", "kv_role": "kv_consumer"}'
```

每台服务器都会在启动日志中写入 `Creating v1 connector with name: NixlConnector` 和 `Initializing NIXL wrapper`。如果日志出现 `NIXL is not available`，说明环境中缺少该依赖库。

接着在前面放一个路由器。针对每条请求，路由器先发往预填充服务器，并从响应中读取 KV 传输参数；然后再携带这些参数将请求转发给解码服务器，让解码服务器加载对应的缓存。vLLM 仓库提供了配套的示例脚本和代理实现，它自身的 CI 也在双 L4 GPU 上测试这套流程。

如果缓存传输失败，默认策略会直接让请求失败。将 `kv_load_failure_policy` 字段设为 `recompute`，则会改为由解码服务器重新计算提示词。

这部分未在我们的硬件上实测。我们尚未在双 L4 上运行过 vLLM 分离式服务。

```figure
id: fig-6-3
kind: flow
title: 两台服务器上的预填充与解码
claim: 预填充服务器计算提示词，KV 连接器将缓存拷贝给负责生成词元的解码服务器。
caption: 青色箭头表示迁移 KV 缓存，虚线箭头表示词元输出流。依据 vLLM v0.31.0 文档绘制。
```

## 规划两侧的容量配比 {#s-split-prefill-and-decode-size-the-two-sides}

预填充服务器与解码服务器的数量配比取决于提示词与回复的长度比例。长提示词配短回复的场景需要更多预填充算力；短提示词配长回复的场景则需要更多解码算力。请分别测量两侧的首词元延迟与流式生成速度，每次只调整一台服务器来平衡配比。

```takeaways
- 拆分预填充与解码是为了保护生成流不受长提示词干扰，而不是为了提升总吞吐量。
- 每台服务器都需要配置 KV 连接器和角色，并由前置路由器依次将请求发往两侧。
- 记得配置传输失败策略，因为默认策略会直接令请求失败。
- 正式定型前，务必在真实负载下与相同 GPU 数量的普通服务器做对比测试。
```

Sources: vLLM v0.31.0 文档（docs/features/disagg_prefill.md、docs/features/nixl_connector_usage.md）、vLLM v0.31.0 源码（vllm/config/kv_transfer.py、vllm/distributed/kv_transfer/）、vLLM v0.31.0 CI 配置（.buildkite）、《Revisiting Disaggregated Large Language Model Serving for Performance and Energy Implications》（arXiv 2601.08833）、v0.31.0 版本 requirements/kv_connectors.txt、vLLM v0.31.0 源码（vllm/distributed/kv_transfer/kv_connector/factory.py、vllm/distributed/kv_transfer/kv_connector/v1/nixl/base_worker.py）。
