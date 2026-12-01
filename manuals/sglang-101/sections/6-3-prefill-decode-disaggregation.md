# Prefill-Decode 分离部署：--disaggregation-mode

> PD 分离将 prefill 迁往独立服务端，使长提示词不再拖慢其他用户的 token 生成；但只有当实测证明该延迟确为瓶颈时，引入分离才划算。

聊天用户的流式输出原本十分顺滑，直到有人粘贴了一篇长文档——此时服务端忙着为长文档做 prefill，所有人的输出流都会瞬间卡住。prefill 是对大量 token 一次性执行的计算密集型任务，而 decode 是每步为每个请求生成一个 token。在同一台服务端上，两者共享同一个 GPU 计算步，长 prefill 会直接占满整步时间。分块 prefill 能缩短单次停顿，却无法彻底消除它。

学完本节后，你可以讲清 SGLang 如何将请求的 KV 缓存从 prefill 服务端传输至 decode 服务端，也能搭起最小可用的分离集群，并用实测数据判断是否真正需要它。

## 两台服务端，一个请求 {#s-prefill-decode-disaggregation-two-servers-one-request}

**Prefill-decode 分离（PD）：**分别以 `--disaggregation-mode prefill` 和 `--disaggregation-mode decode` 启动的两类 SGLang 服务端。该参数默认为 `null`，表示由同一台服务端同时承担两个阶段 {{code}}。prefill 服务端负责计算提示词的 KV 缓存与首个输出 token；decode 服务端接收该 KV 缓存并生成剩余 token。

SGLang 官方文档给出了拆分的两个理由 {{docs}}：第一，prefill 批会打断正在进行的 decode 批；第二，在注意力数据并行下，当一个组执行 prefill 而另一组执行 decode 时，decode 组每一步都必须等待最慢的那个组。将两类服务拆开可以同时消除这两种等待，并允许两个资源池各自采用最适合的并行布局——例如 prefill 采用宽 TP，而 decode 采用注意力数据并行。

## KV 缓存是如何迁移的 {#s-prefill-decode-disaggregation-how-the-kv-cache-moves}

每一次交互都由[第 6.4 节](#s-sgl-model-gateway)的网关发起。它分别选定一台 prefill 服务端和一台 decode 服务端，在请求中写入三个字段——prefill 服务的引导主机（bootstrap host）、引导端口以及一个称为引导号（bootstrap room）的 63 位随机数——然后同时把同一份请求发给这两台服务端 {{code}}。

**引导号（Bootstrap room）：**两台服务端用来识别同一请求各自对应部分的一串编号。可以把它看作预约号：decode 服务端据此预留 KV 槽位，prefill 服务端再把数据写入对应位置。

```figure
id: fig-6-3
kind: sequence
title: 一次分离请求的处理时序
claim: decode 服务端先预留 KV 槽位并公布其地址，随后 prefill 服务端将 KV 页直接写入 decode 显存。
caption: 从上到下阅读。实线箭头代表请求通信，青绿箭头代表显存写入，虚线箭头代表返回客户端的 token 流。来自 v0.5.22 的网关 PD 路由、prefill/decode 调度器与 Mooncake 连接源码。
```

1. decode 服务端创建接收器，通过引导服务定位对应的 prefill rank，并为提示词预留 KV 槽位。
2. 它将这些槽位的内存地址发送给 prefill 侧。
3. prefill 服务端为提示词执行正常的 prefill 前向传播。
4. 它将算出的 KV 页写入 decode 服务端预留的槽位中。在默认的 Mooncake 后端下，这是一次单边 RDMA 写操作；Mooncake 会把两端连续的页合并成一次批量传输 {{code}}。
5. decode 服务端检测到传输完成后，直接将该请求加入运行批继续生成，无需再做 prefill。
6. 返回给客户端的流式输出直接来自 decode 服务端。

引导服务运行在 prefill 主机上，默认端口为 8998 {{code}}。传输双方通过五种状态追踪每次迁移：Failed、Bootstrapping、WaitingForInput、Transferring 和 Success {{code}}。

```figure
id: fig-6-3b
kind: state
title: 单次传输的 KVPoll 状态流转
claim: 每次传输依次经由 bootstrapping、waiting 与 transferring 抵达 success，而任意阶段都可能直接进入 failure。
caption: 从左到右阅读。数字对应 KVPoll 类的枚举值，琥珀色箭头表示状态迁移，玫瑰红箭头表示失败路径。来自 v0.5.22 的基础连接源码。
```

## 关键参数配置 {#s-prefill-decode-disaggregation-settings-that-matter}

| 配置项 | 默认值 | 含义 |
|---|---|---|
| `--disaggregation-mode` | `null` | 设置角色为 `prefill` 或 `decode` |
| `--disaggregation-transfer-backend` | `mooncake` | 可选 `mooncake_tcp`、`nixl`、`mori`、`ascend`、`fake` |
| `--disaggregation-bootstrap-port` | 8998 | prefill 主机上的引导服务端口 |
| `--num-reserved-decode-tokens` | 512 | 请求加入运行批时为其预留的 decode token 显存量 |
| `SGLANG_DISAGGREGATION_BOOTSTRAP_TIMEOUT` | 300 | prefill 等待 decode 侧槽位地址的超时秒数 |
| `SGLANG_DISAGGREGATION_WAITING_TIMEOUT` | 300 | decode 等待 KV 页传输完成的超时秒数 |
| `SGLANG_DISAGGREGATION_QUEUE_SIZE` | 4 | 并行传输队列数 |

所有默认值均来自 v0.5.22 源码 {{code}}。`mooncake_tcp` 专用于没有 RDMA 网卡的集群，我们未实测其传输速率。

切勿把请求直接发给 prefill 或 decode 服务端。调度器会断言请求必须带有引导号，若缺失则直接报错并提示你改走路由器 {{code}}。

## 我们的立场 {#s-prefill-decode-disaggregation-our-position}

不要一上来就上 PD 分离。先从单台服务端起步，然后通过网关挂载多份数据并行副本。只有当你实测发现在目标并发度下，prefill 干扰确实拖垮了 token 间延迟（ITL）时，再拆开 prefill 与 decode。分离架构会引入一整套新的故障面：引导握手、RDMA 传输、两套超时机制，以及必须准确配对双侧节点的路由器。

即便对于尾延迟，收益也取决于具体条件而非必然发生。2025 年的一项研究对比了分离服务端与混合服务端，发现性能提升并非无条件成立，而是取决于请求负载以及传输 KV 缓存的链路路径。我们未亲自复现这项对比；在决定保留分离部署前，请务必用相同数量的 GPU 在你的真实负载下与普通服务端做对照测试。

一则真实故障印证了跳过基线对比的代价。有用户分别部署了一台 prefill 和一台 decode 服务端，各自使用 TP4（[issue #12591](https://github.com/sgl-project/sglang/issues/12591)），结果 TTFT 反倒高于不拆分的单台 TP4 服务端。排查发现根因是 Mooncake 传输引擎版本过旧；升级后问题解决，维护者还建议在未开注意力数据并行时设置 `SGLANG_DISAGGREGATION_QUEUE_SIZE=1`。如果没有单机基线，根本没人会发现分离部署反而让性能倒退。

## 另外两起源自路由器的故障 {#s-prefill-decode-disaggregation-two-more-incidents-both-from-the-router}

在 64 并发请求下，一套 GLM-4.5 分离集群在 prefill 侧大量报错 "Prefill bootstrap failed" 和 "Aborted by AbortReq"（[issue #9266](https://github.com/sgl-project/sglang/issues/9266)），而 4 到 7 并发时却完全正常。原因在于路由器给 prefill 客户端设置的超时过短，把仍在正常排队的请求直接中止了。Pull request [#9803](https://github.com/sgl-project/sglang/pull/9803) 修复了该超时。

在另一条相关讨论中（[issue #9926](https://github.com/sgl-project/sglang/issues/9926)），维护者给出了一条通用排查准则：看到 "Aborted by AbortReq" 就说明是客户端或路由器主动中止了请求——在怀疑底层 KV 传输之前，先检查超时配置。

Novita AI 则在 H200 上部署 GLM-4.7 时遇到了另一类延迟问题 {{field Novita 2026-01}}。在开启 PD 分离与重叠调度器后，吞吐量提升了约 10%，但 TTFT 却大幅恶化。原来在 prefill 侧，KV 传输必须等到下一批的内核启动；在未启用 CUDA graph 的情况下，他们那套 92 层模型的内核启动耗时高达数百毫秒。他们的修复方式是新增参数 `--disaggregation-async-transfer`；我们在 v0.5.22 源码中未能找到该参数，因此照搬其命令前请先核对版本。

## 每台 decode 需要配几台 prefill {#s-prefill-decode-disaggregation-how-many-prefill-servers-for-each-decode-server}

具体配比取决于你的业务流量。dstack 在八张 H200 GPU 上仅用张量并行对 gpt-oss-120b 测试了 SGLang 分离部署 {{field dstack 2025-09}}。在高并发下，无论是重 prefill、重 decode 还是均衡负载，1 台 prefill 配 3 台 decode 都在所有指标上胜出；而在低并发下，3:1 与 2:2 提供了更好的 TTFT。他们的[文章](https://dstack.ai/blog/benchmarking-pd-ratios/)只展示无绝对数值的图表，因此仅可参考趋势方向。

在更大规模上，SGLang 团队在 12 台八卡 H100 节点上运行了 DeepSeek {{team 2025-05}}。对于 2000 token 输入，他们分别在 4 台 prefill 节点与 9 台 decode 节点上单独测得每节点每秒 52.3k 输入 token 与 22.3k 输出 token。Mooncake 团队则报告了在 128 张 H200 GPU 上以 4 台 prefill 节点配 12 台 decode 节点运行 Kimi K2 {{team 2025-07}}，为 decode 分配更多节点是为了让 KV 池能容纳 480 的批大小。这两份数据均来自系统开发团队自身的报告。

## 两张 L4 上发生了什么 {#s-prefill-decode-disaggregation-what-happened-on-two-l4s}

我们在第一张 L4 上启动 prefill 服务端、第二张 L4 上启动 decode 服务端来运行 Qwen3-8B。由于两张卡没有 RDMA，我们使用了 `--disaggregation-transfer-backend mooncake_tcp`。第二张卡同时还运行着其他团队的 Pod，因此 decode 的 KV 池只有 2,925 个 token，而 prefill 有 24,094 个。随后我们通过路由器运行了[第 5.1 节](#s-sglang-benchmark-serving)的开环扫描。

```listing
title: KV 传输队列打满并导致会话中断
source: capture/gpu/incidents/l4-pd-mooncake-tcp-queue.txt
lang: text
note: 8 请求/秒压测下的 prefill、decode 日志行以及基准测试结果。已略去时间戳。
---
… Decode batch, #running-req: 2, #token: 1206, token usage: 0.41, pre-allocated usage: 0.00, #prealloc-req: 19, #transfer-req: 0, #retracted-req: 0
… TCP lane queue-full rejection count: 4096
… Session 151.242.195.41:15367 failed.
Prefill transfer failed lines: 2902
Successful requests:                     240
Total generated tokens (retokenized):    0
Mean TTFT (ms):                          0.00
```

decode 侧同时只能跑 2 个请求，另有 19 个在排队等待 decode 显存。prefill 侧则不停地为它们生成 KV 缓存，最终把发往 decode 的 TCP 传输队列塞满。压测进行到第三分钟时，传输会话崩溃且再未恢复，此后每一个请求的传输全部失败。

最危险的现象紧随其后：通过路由器返回的所有失败请求在压测工具里依然被计为“成功”，只是内容为空文本。在 8 请求/秒档位，基准测试统计了 240/240 个成功请求，甚至打印出 751.85 tok/s 的输出吞吐量——比同速率下 FP8 单卡服务端的 728.61 tok/s 还高。只有两个数字暴露了真相：重分词后的生成 token 总数为 0，以及平均 TTFT 为 0.00 ms。

我们没有采信或发布那组吞吐数字，我们的套件现在也会直接拒绝全部请求 TTFT 均为 0 的运行结果。

随后我们将两张卡的角色对调再跑一次：decode 拥有完整的 24,094 token 池，prefill 则落到 2,925 token 的共享卡上。从 1 到 8 用户，所有请求都能正常返回文本；到 16 用户时，8,192 个声称生成的 token 中只有 2,048 个实际返回了文本；到 32 用户时，全部请求返回空文本，套件中止了扫描。

```listing
title: 对调角色后的分离部署在崩溃时的表现
source: capture/gpu/out-l4/bench-pd-swap.txt
lang: text
note: 8、16 与 32 用户下的基准汇总行，对比声称生成的 token 数与重分词后的实际 token 数。
---
c8: Successful requests: 32 
c8: Total generated tokens: 4096 
c8: Total generated tokens (retokenized): 4096 
c16: Successful requests: 64 
c16: Total generated tokens: 8192 
c16: Total generated tokens (retokenized): 2048 
c32: Successful requests: 128 
c32: Total generated tokens: 16384 
c32: Total generated tokens (retokenized): 0 
```

原先的方向在两种扫描下都更早失效：2 用户时 2,048 个 token 中只有 512 个返回文本，4 用户起全为空白；固定速率扫描从 0.5 请求/秒就开始丢失大部分文本。因此我们在这一对显卡上没有获得高负载下 PD 分离的有效实测结果，也不作任何性能宣称。在采信任何分离部署基准测试的吞吐前，务必检查 `Total generated tokens (retokenized)`。

## 应该测量什么 {#s-prefill-decode-disaggregation-what-to-measure}

先用[第 5.1 节](#s-sglang-benchmark-serving)的基准测试在单台服务端上测出 TTFT 与 ITL。只有当你观察到长提示词到达会拉高 ITL 时，分离部署才可能帮上忙。拆分之后，重点监控以下指标 {{code}}：

- `sglang:num_bootstrap_failed_reqs_total` 与 `sglang:num_transfer_failed_reqs_total`，必须保持水平不涨
- `sglang:kv_transfer_latency_ms` 与 `sglang:kv_transfer_speed_gb_s`，反映每次 KV 迁移的开销
- `sglang:num_decode_prealloc_queue_reqs` 与 `sglang:num_decode_transfer_queue_reqs`，反映正在等待显存或等待传输的请求数

```takeaways
- 拆分服务之前，先在单台服务端上实测 TTFT 与 token 间延迟（ITL）。
- 从 1 台 prefill 配 1 台 decode 起步，并与单台服务端做对照。
- 始终通过网关发送请求，切勿直连角色服务端。
- prefill 日志出现 Aborted by AbortReq 时，优先排查路由器与客户端超时。
- 调整队列大小之前，先升级传输库版本。
- 采信任何分离部署基准测试前，务必核对重分词后的生成 token 数。
- 根据自身并发特征选择 prefill 与 decode 的比例，并持续监控传输失败率。
```

Sources: python/sglang/srt/arg_groups/fields/disagg.py, python/sglang/srt/arg_groups/choices.py, python/sglang/srt/environ.py, python/sglang/srt/disaggregation/prefill.py, python/sglang/srt/disaggregation/decode.py, python/sglang/srt/disaggregation/base/conn.py (KVPoll), python/sglang/srt/disaggregation/common/conn.py, python/sglang/srt/disaggregation/mooncake/conn.py, python/sglang/srt/managers/data_parallel_controller.py, python/sglang/srt/observability/metrics_collector.py, sgl-model-gateway/src/routers/http/pd_router.rs 与 pd_types.rs, 以及 docs/docs/advanced_features/pd_disaggregation.mdx（均基于 v0.5.22）；capture/gpu/incidents/l4-pd-mooncake-tcp-queue.txt, capture/gpu/out-l4/bench-pd-swap.txt；Issues #12591, #9266, #9926, pull request #9803；Novita AI on Hugging Face, 2026-01-22；dstack, "Benchmarking Prefill-Decode ratios", 2025-09-25；LMSYS, 96 H100 deployment, 2025-05-05；The Mooncake team on the LMSYS blog, 2025-07-20；capture/gpu/incidents/l4-pd-summary-lines.txt；Li 等, Revisiting Disaggregated Large Language Model Serving for Performance and Energy Implications, arXiv 2601.08833 (2025-11)。
