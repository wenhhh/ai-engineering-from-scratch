# 让长会话保持低开销

> 只要历史轮次还留在缓存里就几乎零成本；当 GPU 缓冲池不够用时，卸载（offload）机制能帮它们保住缓存。

一段长对话越聊越慢。学完本节后，你将能够在不重做全量 prefill 的前提下保留历史轮次的缓存。

## 为什么长会话会变慢 {#s-keep-long-sessions-cheap-why-a-long-session-slows-down}

多轮聊天的每一轮都会把迄今为止的完整对话历史重新发给模型。如果没有缓存，服务器每次收到请求都得重新计算之前每一轮的上下文，于是每多聊一轮，首 token 等待时间就变得更长。

只要前面的轮次还留在前缀缓存中，这笔计算开销就会彻底免除。第 10 轮请求以第 9 轮的 token 序列开头，因此第 9 轮留下的块可以直接命中，服务器只需计算新增的用户消息与回答部分。

但缓存块只会保留到下一个急需显存的活跃请求到来为止。在一台繁忙的服务器上，用户只要停顿思考一分钟，原本的缓存块就可能被回收；等下一轮发过来时，整段对话又得从头算一遍。

## 保持跨轮次提示词前缀稳定 {#s-keep-long-sessions-cheap-keep-the-prompt-stable-across-turns}

要命中缓存，必须保证最前面的 token 序列与顺序完全一致：

- 历史轮次必须一字不改地原样发回；不要在轮次之间随意裁剪、改写摘要或重新格式化文本。
- 在整个会话周期内，保持系统提示词和工具列表完全不变。
- 如果确实必须缩短超长对话，请从中间删除整轮对话，而不要从最开头删改。开头的任何改动都会导致其后所有块全部失配。

## 将显存块卸载到主机内存 {#s-keep-long-sessions-cheap-offload-blocks-to-host-memory}

当 GPU 缓冲池装不下所有空闲会话时，vLLM 可以在丢弃显存块前先把它们拷贝到 CPU 内存中；后续请求到来时再从 CPU 内存重新加载回来，这通常比重新对长上下文做全量 prefill 更快。

原生卸载只需传入一个标志，指定要使用的 CPU 内存上限（单位为 GiB）：

```bash
vllm serve Qwen/Qwen3-8B --kv-offloading-size 32
```

`--kv-offloading-backend` 用于选择卸载后端：`native` 为默认值，直接调用 vLLM 内置实现；`lmcache` 则对接 LMCache 库，需要额外启动独立的 LMCache 服务进程。卸载本质上是用 CPU 内存与 PCIe 传输时间换取节省 GPU 计算。

本项未在我们的硬件上实测：我们尚未在 L4 或 GB10 上对比过从 CPU 内存回载与重算 prefill 的耗时差异。

## 在多台服务器之间共享缓存 {#s-keep-long-sessions-cheap-use-a-shared-cache-across-servers}

当路由前方挂着多台推理服务器时，用户的下一轮请求可能会被分到另一台从未见过先前对话的机器上。目前有两种解法：一种是在网关层启用会话粘性路由，把同一会话始终发往同一台机器，直接命中本地缓存；另一种是借助 LMCache 或 Mooncake 等 KV 连接器（KV connector）建立共享 KV 存储，让任意服务器都能拉取缓存块。[KV 连接器原理页](#s-how-kv-connectors-move-the-cache)解释了第二种方案。

## 检查会话缓存命中情况 {#s-keep-long-sessions-cheap-check-the-session-cache}

先发第 1 轮对话，再把第 1 轮拼在开头发送第 2 轮，并在第 2 轮前后读取前缀缓存计数器：

```bash
curl -s localhost:8000/metrics | grep -E "^vllm:(external_)?prefix_cache_(queries|hits)_total"
```

在第 2 轮处理期间，`vllm:prefix_cache_hits_total` 的增量大约等于第 1 轮的 token 总数（向下取整到 16-token 块的整数倍）。我们在 L4 上用 Qwen3-0.6B 验证过这一点：第 1 轮提示词共 2,182 个 token，第 2 轮命中计数增加了 2,176，正好对应 136 个完整块。如果开启了卸载，启动日志中会印出连接器名称（原生后端对应 `OffloadingConnector`），而从 CPU 内存成功加载回来的块会计入 `vllm:external_prefix_cache_hits_total` 计数器。

```takeaways
- 只要历史轮次还在缓冲池里，前缀缓存就能让它们零计算复用。
- 原样重发历史轮次，切勿修改对话开头的内容。
- 当 GPU 缓冲池放不下空闲会话时，将 KV 块卸载到 CPU 内存。
```

Sources: vLLM v0.31.0 源码 (vllm/config/cache.py, vllm/config/vllm.py, vllm/v1/kv_offload/base.py, vllm/v1/kv_offload/config.py, vllm/v1/kv_offload/factory.py, vllm/v1/metrics/loggers.py, vllm/distributed/kv_transfer/kv_connector/factory.py), vLLM v0.31.0 官方文档 (docs/features/kv_offloading_usage.md, docs/design/prefix_caching.md), capture/gpu/out-l4/livecheck-2026-10-22.txt.
