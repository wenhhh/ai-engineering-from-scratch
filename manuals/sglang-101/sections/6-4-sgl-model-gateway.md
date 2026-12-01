# sgl-model-gateway 与缓存感知路由

> 当后端有多台服务端时，路由器决定了你的缓存命中率，因此应将每段对话送回已经持有其前缀的那台服务端。

为了将服务容量翻倍，你启动了第二台服务端。吞吐量确实上去了，但长对话的首字延迟（TTFT）却变差了。因为每台服务端各自维护一份 KV 缓存，对话的第 5 轮可能被送到从未见过第 1 到第 4 轮的那台机器，于是它不得不把整段历史重新做一遍 prefill。[第 3.4 节](#s-prefix-friendly-prompts)实测过单机上前缀未命中的代价，而无视前缀的路由器正是在人为制造同样的未命中。

学完本节后，你可以讲清 `sgl-model-gateway` 如何为每个请求挑选服务端，能够为自己的流量选择合适的路由策略，并验证网关确实保住了缓存命中率。

## 请求在两处被路由 {#s-sgl-model-gateway-two-places-where-requests-get-routed}

SGLang 在两个位置执行请求路由，且两者的默认策略截然不同。

**在单台服务端内部：**当 `--dp-size` 大于 1 时，数据并行控制器会把请求分配给各份副本。在非 PD 分离模式下，其默认策略 `auto` 会解析为 `round_robin` {{code}}。正如[图 6.1b](#fig-6-1b)所示，轮询完全无视前缀缓存。

**在多台服务端前端：**`sgl-model-gateway` 是一个独立的 Rust 程序，负责将请求路由至多台 SGLang 服务端。它原名 `sgl-router`，直到 2025-12-05 合入 pull request [#14312](https://github.com/sgl-project/sglang/pull/14312) 才为了“减少混淆”更名为现名。它的默认策略是 `cache_aware` {{code}}。

一份一线工程报告印证了这两种路由的差别。Jarvislabs 发现默认路由会按顺序把每个请求依次发往下一张 GPU，根本不检查对话的缓存在哪里 {{field Jarvislabs 2026-08}}。

在他们的流量中，有 23% 的输入 token 被重复计算。仅仅加了一个请求头把每段对话固定到单张 GPU，缓存命中率就从 64.7% 跃升至 92.1%，中位 TTFT 直接减半。他们的[文章](https://jarvislabs.ai/blog/managed-endpoints)没有点明执行轮询的具体组件，但其行为与服务端内部的默认策略完全吻合。

## cache_aware 如何挑选服务端 {#s-sgl-model-gateway-how-cache-aware-picks-a-server}

网关为每个模型维护一棵近似基数树，每个树节点记录哪些服务端曾经见过这段前缀。这棵树存储的是请求文本的字符而非 token，因此网关做路由决策时完全不需要运行分词器 {{code}}。

**匹配率（Match rate）：**新请求中与基数树匹配的字符数除以请求总长度。

```figure
id: fig-6-4
kind: decision
title: cache_aware 如何挑选服务端
claim: 网关先检查负载均衡，仅当系统均衡且超过 30% 的请求文本命中前缀树时，才将其发往最长匹配的服务端。
caption: 从上到下阅读。琥珀色框为判断条件，蓝色框为路由结果，且两种结果都会将请求文本插入前缀树。默认值取自 v0.5.22 的网关命令行源码。
```

对每个到来的请求，`select_worker` 会依次执行三步逻辑 {{code}}：

1. 检查负载是否均衡。当两个条件同时满足时判定为失衡：最忙服务端的负载比最轻服务端高出超过 64，且高于最轻服务端的 1.5 倍。此时请求直接发往负载最轻的服务端。
2. 否则计算匹配率。当匹配率高于 0.3 时，请求发往拥有最长前缀匹配的服务端。
3. 当匹配率低于 0.3 时，请求发往负载最轻的服务端（并列时随机挑选）。

随后，网关把该请求文本插入所选服务端名下的子树中。后台任务每 120 秒清理一次最近最少使用的叶节点，直到每棵树的节点数不超过 67,108,864 个 {{code}}。

策略文件顶部的注释写着低匹配度请求会发往“树规模最小的工作节点”，但实际源码会发往负载最轻的工作节点。以源码为准，本手册描述的是源码的实际行为。

## 这棵树只是一种猜测 {#s-sgl-model-gateway-the-tree-is-a-guess}

网关从不向后端服务端查询它实际缓存了什么。它的前缀树只记录“曾经把哪些文本发给过哪台服务端”，而服务端之后随时可能驱逐那段前缀。因此，网关完全可能把请求发往早已驱逐该前缀的服务端，结果该请求像普通未命中一样重新执行 prefill。务必通过[第 5.2 节](#s-the-metrics-endpoint)的 `sglang:cache_hit_rate` 在各台服务端本身上核实命中率，而不能只看路由决策。

## 关键参数设置 {#s-sgl-model-gateway-settings-that-matter}

| 参数 | 默认值 | 作用 |
|---|---|---|
| `--policy` | `cache_aware` | 另可选 `random`、`round_robin`、`power_of_two`、`prefix_hash`、`manual` |
| `--cache-threshold` | 0.3 | 触发前缀亲和性所需的匹配率阈值 |
| `--balance-abs-threshold` | 64 | 判定系统失衡的绝对负载差 |
| `--balance-rel-threshold` | 1.5 | 判定系统失衡的相对负载倍率 |
| `--eviction-interval` | 120 | 前缀树清理周期（秒） |
| `--max-tree-size` | 67108864 | 每个模型在树中保留的最大节点数 |
| `--prometheus-port` | 29000 | 网关自身的监控指标端口 |
| `--request-timeout-secs` | 1800 | 网关等待单个请求的最长超时时间 |

以上默认值均取自 v0.5.22 发布包内附带的网关源码 {{code}}，该源码标注的版本号为 0.3.2。仓库中最新的网关标签 `gateway-v0.3.1` 指向 2026-01-08 的一次提交，因此请按实际运行的提交哈希来锁定网关版本，而不要依赖那个标签。

源码中还包含 `bucket` 与 `consistent_hashing` 两种策略，但在 v0.5.22 的命令行参数中尚不可用。若要把两台普通服务端挂到网关后，启动命令为：`python -m sglang_router.launch_router --worker-urls http://127.0.0.1:30000 http://127.0.0.1:30001 --policy cache_aware`。

## 我们的立场 {#s-sgl-model-gateway-our-position}

对于多轮共享长前缀的对话与智能体流量，使用 `cache_aware`；对于提示词彼此独立的批处理流量，匹配率低于 0.3 本来就不会触发亲和路由，改用 `power_of_two` 或 `round_robin` 即可。切勿把多轮对话直接放在服务端内部默认轮询的 `--dp-size` 后面：应改为部署多台独立服务端并前置网关，或更换其他 `--load-balance-method`。

SGLang 团队在 v0.4 引入了缓存感知路由器 {{team 2024-12}}，并报告了最高 1.9 倍吞吐提升与 3.8 倍命中率提升。这些都是他们在自己测试负载下的数字，部署前后请务必实测你自己的命中率。

## 将路由器与引擎一同锁定版本 {#s-sgl-model-gateway-pin-the-router-with-the-engine}

曾有用户报告 DeepSeek-R1 在 GB200 NVL72 上出现了两倍的吞吐回退（[issue #22095](https://github.com/sgl-project/sglang/issues/22095)）。根因并不在 SGLang，而在外部路由器：使用完全相同的 SGLang 构建，Dynamo router 0.8.1 跑出 132,140 token/s，而 Dynamo router 1.0.0 只有 69,767。请把路由器与推理引擎作为一个整体来基准测试，并同时锁定两者的版本。

另一则故障说明路由策略还会与服务发现产生交互。在 PD 分离配合 Kubernetes 服务发现时，`cache_aware` 报错 "Failed to select prefill/decode worker"，用户只好切回轮询（[issue #10608](https://github.com/sgl-project/sglang/issues/10608)）。该 issue 已关闭，但我们未能找到关闭它对应的修复提交。在正式依赖某项路由策略前，请先在与生产完全一致的部署模式下实测验证。

## 应该测量什么 {#s-sgl-model-gateway-what-to-measure}

切换路由策略前后，分别对比每台服务端上的 `sglang:cache_hit_rate`。同时关注网关 29000 端口暴露的重试与熔断指标——网关默认会对失败请求重试最多 5 次，并在某台服务端连续失败 10 次后打开熔断器 {{code}}。如果观察到 TTFT 上升且命中率下降，通常意味着请求没有再被送往持有其前缀的那台服务端。关于生产环境中 AI 网关的更全景介绍，可参阅 [AI 网关](phases/17-infrastructure-and-production/19-ai-gateways)一课。

```takeaways
- 对于对话流量，将多台 SGLang 服务端挂在采用 cache_aware 策略的 sgl-model-gateway 之后。
- 避免将多轮对话流量交给服务端内部默认的轮询数据并行。
- 当提示词之间没有长共享前缀时，改用 power_of_two 或 round_robin。
- 在各台服务端上核查 sglang:cache_hit_rate，因为网关的前缀树只是估算。
- 将路由器与引擎放在一起进行基准测试并共同锁定版本。
```

Sources: sgl-model-gateway/src/main.rs, sgl-model-gateway/src/policies/cache_aware.rs, sgl-model-gateway/Cargo.toml, python/sglang/srt/arg_groups/serving_hook.py (handle_load_balance_method), 与 python/sglang/srt/managers/data_parallel_controller.py（均基于 v0.5.22）；Pull request #14312, issues #22095 与 #10608；Jarvislabs, "Managed Endpoints", 2026-08-26；LMSYS, "SGLang v0.4", 2024-12-04。
