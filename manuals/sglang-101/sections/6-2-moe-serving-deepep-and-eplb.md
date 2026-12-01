# MoE 服务：--moe-a2a-backend、DeepEP 与 EPLB

> 混合专家层需要把每个 token 发往持有对应专家的 GPU，因此 MoE 推理的瓶颈主要在通信，并由最繁忙的那张 GPU 决定整体步调。

像 DeepSeek-V3 这样的混合专家（MoE）模型，对每个 token 只激活众多专家中的少数几个。纸面上看计算量很便宜，但在真实服务端里它是一个通信问题：在每一步的每一个 MoE 层中，每个 token 都必须跨卡发往持有其选中专家的 GPU，计算结果再传回原卡。只要有一张 GPU 过载，其余所有卡就都得等它。

学完本节后，你可以追踪单个 token 在 SGLang 中流经 MoE 层的全过程，能够选择合适的 all-to-all 后端与专家并行规模，并判断何时开启负载均衡与批次重叠。

## 一个 MoE 层的五个阶段 {#s-moe-serving-deepep-and-eplb-one-moe-layer-five-stages}

**专家并行（EP）：**将每个 MoE 层的专家切分到不同 GPU 上，计算时把 token 移动到对应专家所在的卡。`--ep-size` 指定多少张 GPU 共享这些专家，默认值为 1 {{code}}。

SGLang 将 MoE 的前向传播切分为职责单一的几个阶段 {{docs}}：路由器（router）为每个 token 选择专家；分发器（dispatcher）把 token 发往持有对应专家的 GPU；执行器（runner）通过分组矩阵乘法（grouped matrix multiplication）计算本地所有专家；最后分发器再把结果传回并完成合并（combine）。

```figure
id: fig-6-2
kind: flow
title: 单个 token 流经 MoE 层的过程
claim: 分发（dispatch）与合并（combine）在每个 MoE 层把每个 token 跨 GPU 搬运两次，中间的分组矩阵乘法才是唯一的专家计算。
caption: 从左到右阅读。靛蓝箭头表示 GPU 之间的 token 通信流量，标签标注了对应 SGLang 阶段及选择其实现的参数。来自 v0.5.22 的 MoE 层源码与专家并行文档。
```

以下三个参数决定各阶段的具体实现 {{code}}：

| 参数 | 默认值 | 决定内容 |
|---|---|---|
| `--moe-a2a-backend` | `none` | token 如何在 GPU 间搬运：`deepep`、`mooncake`、`nixl`、`mori`、`pplx`、`flashinfer` 等 |
| `--moe-runner-backend` | `auto` | 由哪个分组矩阵乘法内核执行专家计算 |
| `--deepep-mode` | `auto` | prefill 批采用 `normal` 分发，decode 批采用 `low_latency` 分发 |

当设为 `none` 时，SGLang 使用 all-reduce 或 all-gather 集合通信搬运 token；这适用于任何并行布局，但在大规模集群下消耗更多带宽。all-to-all 后端则只把每个 token 发往它真正需要去的那几张卡。

## SGLang 强制执行的布局规则 {#s-moe-serving-deepep-and-eplb-the-layout-rules-that-sglang-enforces}

all-to-all 后端会跨越整个 TP 组。当你选用其中任意一个后端时，SGLang 会自动把 `--ep-size` 设为等于 `--tp-size`，并在 info 级别日志中记录这一变更 {{code}}。你不能只在八张卡中的四张上运行 DeepEP；仅当后端为 `none` 时，才支持专家并行规模小于张量并行的混合布局 {{docs}}。

DeepEP 拥有两种分发模式。**Normal 模式**面向大批量 prefill，吞吐高但无法被捕获进 CUDA graph；**Low-latency 模式**面向小批量 decode，可在 CUDA graph 内运行。默认值 `auto` 会在合适阶段自动切换对应模式。如果你强制指定 `--deepep-mode normal`，SGLang 会关闭 decode 阶段的 CUDA graph 并打印一条警告 {{code}}。没有图捕获对 decode 性能的代价见[第 4.1 节](#s-forwardmode-and-cuda-graphs)。

## 根据批大小选择专家并行规模 {#s-moe-serving-deepep-and-eplb-choose-the-expert-parallel-size-from-your-batch}

更宽的专家并行会把专家分得更散，从而让更多通信流量走上较慢的跨机链路。蚂蚁集团在 H20 GPU 上对 DeepSeek-R1 decode 实测了这一权衡 {{field Ant-Group 2025-09}}：

| Decode 批大小 | EP16 | EP32 |
|---|---|---|
| 8 | 278 tokens/s | 293 tokens/s |
| 32 | 675 tokens/s | 585 tokens/s |

EP32 在小批量时胜出，但在他们实际生产运行的批大小下反而落后了 13%。他们用流量分布解释了这一现象：在 EP16 下约有一半 MoE 通信留在 NVLink 内部，而在 EP32 下只有约四分之一。他们同时选择 EP16 来限制单张 GPU 故障所波及的请求数量。他们的[文章](https://www.lmsys.org/blog/2025-09-26-sglang-ant-group/)发表在 LMSYS 博客上，以上均为他们的实测数据。

## 专家负载均衡 {#s-moe-serving-deepep-and-eplb-expert-load-balancing}

真实流量并不会均匀落到所有专家上。少数热门专家会收到大部分 token，持有它们的 GPU 就会在每一步里成为最慢的那个 rank。

**EPLB：**即专家并行负载均衡器（expert parallelism load balancer）。它会统计每次前向传播的专家使用情况，每隔 `--eplb-rebalance-num-iterations` 步（默认 1000 步）计算一套新的专家分布并迁移专家权重 {{code}}。`--ep-num-redundant-experts` 会为热门专家增加冗余副本，默认值为 0。另有一个阈值参数会在 GPU 利用率已经很高时跳过重排；其默认值为 1.0，表示从不跳过。

EPLB 默认关闭（`--enable-eplb` 为 false）。请等到实测证明存在负载不均时再开启，不要预先打开。配合 `--expert-balancedness-report-mode prometheus` 运行并观察 `sglang:eplb_balancedness` {{code}}。SGLang 团队曾报告 EPLB 在 prefill 上带来 1.49 倍加速、在 decode 上带来 2.54 倍加速 {{team 2025-05}}，但这些数字来自模拟的不均衡负载，对原本较均衡的流量收益会小得多。

## 将通信与计算重叠 {#s-moe-serving-deepep-and-eplb-overlapping-communication-with-compute}

**双批重叠（TBO，Two-batch overlap）：**调度器将一个批拆成两个微批（micro-batch），当一个微批在等待分发或合并通信时，另一个微批并行执行注意力计算。使用 `--enable-two-batch-overlap` 开启，默认关闭 {{code}}。

对于 prefill，SGLang 按 token 数进行切分；如果找不到能让两边各自至少占 48% token 的切分点，就会把其中一条序列劈开分到两边。该阈值由 `--tbo-token-distribution-threshold` 控制，默认 0.48。

SGLang 文档称 TBO 最高可带来两倍吞吐 {{docs}}，而文档所链接的博客文章在 96 张 H100 GPU 上实测的提升为 27% 到 35% {{team 2025-05}}。请按实测数据来做容量规划。

蚂蚁集团在 H20 上放弃了 TBO {{field Ant-Group 2025-09}}：它只在批大小为 64 或 128 时有帮助，而在那样的大批量下他们的每输出 token 耗时已经超出延迟目标。他们改用了单批重叠（`--enable-single-batch-overlap`），将共享专家计算与合并通信步骤重叠，在 20 到 56 的批大小下测得 8% 到 10% 的收益。

## 单卡运行 MoE 模型：批越大，读取的专家越多 {#s-moe-serving-deepep-and-eplb-one-gpu-one-moe-model-the-batch-reads-more-experts}

在单张 GPU 上没有跨卡分发通信，MoE 看起来似乎很轻量。我们在单张 NVIDIA GB10 上部署了 Qwen3-30B-A3B，并将并发度从 1 扫描到 64。其模型配置包含 48 层，每层 128 个专家，每个 token 激活 8 个专家。

| 并发度 | BF16 中位 TPOT | FP8 中位 TPOT |
|---|---|---|
| 1 | 32.52 ms | 18.41 ms |
| 8 | 102.21 ms | 54.96 ms |
| 64 | 254.06 ms | 131.78 ms |

**我们实测**了上述数据，每个并发点运行三个随机种子。并发请求从 1 增至 64 时，每输出 token 耗时在 BF16 下增长了 7.8 倍，在 FP8 下增长了 7.2 倍。在稠密模型中，单步 decode 对整个批只读取一次权重；而在 MoE 模型中，单步需要读取的权重集合会随批大小扩大。我们未在 GB10 上运行稠密模型对照组。

```figure
id: fig-6-2c
kind: chart
title: GB10 上 MoE 模型每输出 token 耗时随并发度的变化
claim: 当批大小扩大 64 倍时，每输出 token 耗时增长了 7.8 倍，因为额外增加的请求会去读取别的专家。
caption: 从左到右阅读每条曲线。梅红色为 BF16，绿色为 FP8，阴影带表示三个随机种子的最小值到最大值范围。模型为 Qwen3-30B-A3B，输入 512 token、输出 128 token。来自 capture/gpu/summary/gb10.json。
```

一个主要原因在于被激活专家的并集。并发为 1 时，每层在单步 decode 中只读取 8 个专家的权重；到了并发 64 时，64 个 token 各自从 128 个专家里选 8 个——若路由完全均匀，单步就会读到每层 128 个专家中的约 126 个。

这只是算术估算而非实测，真实路由也不那么均匀。在 32 到 64 用户之间，即使被激活专家的并集只增加约 13%，每 token 耗时依然持续攀升，说明注意力计算、KV 读取和夹杂的 prefill 步骤也会随并发增长。模型名称里写着每个 token 激活约 3B 参数，但在 64 并发下，单步几乎要读完整个 30B 参数。

我们的提示词类型也限制了这项结论：`random` 数据集取自 ShareGPT 文本并截断或重复到 512 token，且每次回答固定生成 128 token。

NVIDIA 研究人员在 2026 年的基准研究 SPEED-Bench 中曾使用随机 token id 测试 MoE 模型，发现部分层里有 20% 到 30% 的专家始终处于闲置状态。我们的提示词虽然是真实文本，但仍不同于你的线上流量，我们也没有统计它们实际选了哪些专家。按此方法做容量规划前，请务必用你自己的提示词样本跑一遍扫描。

**我们的立场：**在单机上部署 MoE 模型时，应按满批实际读取的总字节数来做容量规划，而不要按单 token 激活参数量计算。优先启用量化：FP8 检查点配合 FP8 KV 缓存将我们测得的每 token 耗时压低至 BF16 的 0.52 到 0.57 倍（覆盖全部并发度）。由于它同时量化了所有权重与 KV 缓存，我们无法把这部分收益单独归因于专家权重。

## 我们的立场 {#s-moe-serving-deepep-and-eplb-our-position}

当一台服务端同时处理 prefill 与 decode 时，保持 `--deepep-mode` 为 `auto`。根据能够满足你延迟目标的批大小来选择 `--ep-size`，而不是盲目照搬已发表的最大规模配置。仅在 `sglang:eplb_balancedness` 明确显示失衡时再开启 EPLB。把 TBO 视为服务于大批量 decode 的吞吐特性，在正式保留前务必对照你的每输出 token 耗时实测确认。

## 两份大规模一线工程报告 {#s-moe-serving-deepep-and-eplb-two-field-reports-at-full-scale}

本部分有一项结果通过了第三方外部审计。Crusoe 使用 SGLang 0.5.15.post1 在 512 张 AMD MI355X GPU 上向 MLPerf Inference v6.1 提交了 DeepSeek-R1 结果 {{field Crusoe 2026-09}}。每个节点采用 TP8、EP8 和八个注意力组。离线场景得分约每秒 290 万个 token；在在线服务场景中，p99 每输出 token 耗时为 79.98 ms，刚好守住 80 ms 上限。他们的[技术文章](https://www.crusoe.ai/resources/blog/serving-5-75-million-tokens-per-second-crusoes-mlperf-inference-v6-1-results-on-amd-mi355x)列出了完整启动参数。

SGLang 团队的 96 卡运行则报告了每节点每秒 52.3k 输入 token 与 22.3k 输出 token {{team 2025-05}}。该测试使用了 12 台八卡 H100 节点，并将 prefill 与 decode 拆分在不同节点上。[第 6.3 节](#s-prefill-decode-disaggregation)将详细讲解这种分离架构。

## 真实故障案例：单张 GPU 显存耗尽 {#s-moe-serving-deepep-and-eplb-a-real-incident-one-gpu-runs-out-of-memory}

有团队在四台 prefill 与六台 decode 服务端上以大专家并行运行 DeepSeek V3（[issue #9787](https://github.com/sgl-project/sglang/issues/9787)）。在高负载下，某一个 prefill rank 的 GPU 利用率骤降至零，紧接着全部 prefill 进程崩溃。排查将问题定位到 DeepEP 分发：路由极度不均，把过多 token 发到了同一张 GPU 上，导致该卡显存溢出。讨论中给出的修复建议包括：缩小每个注意力组的分块 prefill 大小、调优初始专家放置以及开启 EPLB。这一教训具有普遍性：在 MoE 服务中，最忙的那张 GPU 同时决定了你的速度上限与显存上限。

```figure
id: fig-6-2b
kind: comparison
title: 两种批大小下的 EP16 与 EP32 对比
claim: 更宽的专家并行在批大小 8 时胜出，但在批大小 32 时落后 13%，因为留在 NVLink 内的流量变少了。
caption: 每列从上到下阅读。数值为 H20 上 DeepSeek-R1 的每秒 decode token 数，引自蚂蚁集团 2025-09-26 在 LMSYS 博客发表的文章。这些数据为他们的实测结果。
```

```takeaways
- 除非单独调试某种分发模式，否则保持 --deepep-mode 为 auto。
- 根据满足延迟目标的批大小来确定 --ep-size。
- 仅在 sglang:eplb_balancedness 显示存在不均后，再开启 EPLB。
- 在决定保留双批重叠之前，先对照每输出 token 耗时做实测。
- 当某个 MoE rank 出现显存溢出时，调小每个注意力组的分块 prefill 大小。
- 对单机 MoE 服务做容量规划时，按满批读取的专家总字节数计算。
```

Sources: python/sglang/srt/arg_groups/fields/exec_.py, python/sglang/srt/arg_groups/overrides.py (_a2a_ep_size), python/sglang/srt/arg_groups/moe_hook.py, python/sglang/srt/eplb/eplb_manager.py, python/sglang/srt/batch_overlap/two_batch_overlap.py, python/sglang/srt/observability/metrics_collector.py, 与 docs/docs/advanced_features/expert_parallelism.mdx（均基于 v0.5.22）；LMSYS, "Deploying DeepSeek with PD Disaggregation and Large-Scale Expert Parallelism on 96 H100 GPUs", 2025-05-05；Ant Group on the LMSYS blog, 2025-09-26；Crusoe, MLPerf Inference v6.1 results, 2026-09-16；Issue #9787；capture/gpu/summary/gb10.json, capture/gpu/sweep.py, 与 Qwen/Qwen3-30B-A3B-Instruct-2507 的 config.json；python/sglang/benchmark/datasets/random.py (sample_random_requests)（基于 v0.5.22）；Abramovich 等, SPEED-Bench: A Unified and Diverse Benchmark for Speculative Decoding, arXiv 2604.09557 (2026-02, 2026-05 修订)。
