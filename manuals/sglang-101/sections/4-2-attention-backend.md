# --attention-backend 与注意力后端选择

> SGLang 内置了二十多种注意力算子后端，因为没有任何一个内核能在所有 GPU 和模型上通吃；而它的默认选择策略记录了前人用真金白银换来的性能回退教训。

2026 年 1 月，一位用户在 H20 GPU 上部署 Qwen3-235B 时仅升级了 FlashInfer，其余配置原封不动，结果中位 token 间延迟从 39.44 ms 暴涨到 283.52 ms，整整慢了七倍；而在同一次运行中 FA3 内核只花了 56.73 ms。这份故障报告就是 issue #17411，v0.5.22 用来替你自动挑选注意力后端的代码至今仍引用着它。

学完本节后，你能说出 SGLang 为你的 GPU 和模型默认选了哪一个后端及其原因，学会为 prefill 和 decode 拆分指定不同的后端，并判断何时值得覆盖默认选择。

## 注意力后端是什么 {#s-attention-backend-what-an-attention-backend-is}

**注意力后端（Attention backend）：** 在分页 KV 缓存上为单个批次执行注意力计算的类。每个后端都实现了同一套接口：构建批次级元数据（如页表和索引缓冲区）、为 CUDA Graph 的捕获与回放准备状态，并在 prefill 时执行 `forward_extend`、在 decode 时执行 `forward_decode`。

模型代码永远不会按名字写死某个核函数。每一层注意力只是调用模型执行器在启动时挂载好的后端，因此仅靠一个命令行标志就能替换所有模型每一层的底层内核。

在 v0.5.22 中，该标志接受 25 个名称，其中 2 个是别名（`nsa` 指向 `dsa`，`compressed` 指向 `dsv4`），实际共有 23 个独立后端：

| 后端名称 | 适用场景 |
|---|---|
| `flashinfer` | 分页 MHA 与 MLA；支持 topk 大于 1 的投机采样以及大于 1 的页大小；通用默认后端。 |
| `fa3` | 面向 Hopper 架构的 FlashAttention 3；Hopper 平台默认后端。 |
| `fa4` | 面向 Blackwell 架构的 FlashAttention 4；当模型 K 与 V 头宽不同时自动选用。 |
| `trtllm_mha`, `trtllm_mla` | 通过 FlashInfer 调用 TensorRT-LLM 内核，面向 Blackwell SM100 与 SM103。 |
| `flashmla`, `cutedsl_mla`, `tokenspeed_mla` | 专用于 DeepSeek 等 MLA 模型的 decode 内核。 |
| `dsa`, `dsv4`, `qsa`, `minicpm_*` | 各自对应单一模型家族的稀疏注意力后端。 |
| `triton` | 可移植的 Triton 内核；当 FlashInfer 不支持当前模型时的默认回退。 |
| `torch_native`, `flex_attention` | PyTorch 原生参考路径；`torch_native` 是 Apple MPS 和 ARM64 CPU 的默认后端。 |
| `aiter`, `wave` | AMD ROCm 内核；`aiter` 是 AMD 上 MHA 模型的默认后端。 |
| `intel_amx`, `intel_xpu`, `ascend`, `hpc_ops` | 带 AMX 的 x86 CPU、Intel GPU、华为昇腾 NPU 以及腾讯 SM90 内核。 |
| `llada2_cfg_flashinfer` | 扩散语言模型变体专用后端。 |

## 最直觉的做法，以及它为何行不通 {#s-attention-backend-the-obvious-fix-and-why-it-fails}

最直觉的做法是看一遍榜单评测、挑出跑分最快的核函数，然后往每台服务器上硬塞过去。这行不通，因为每个后端都有微基准跑分体现不出来的硬性约束。

`trtllm_mha` 拒绝 topk 大于 1 的投机采样，且无法在 SM120 上运行；FlashInfer 不支持带有 attention sinks 的模型；`fa4` 的原生页大小固定为 128；有些后端支持 FP8 KV 缓存而有些不支持。在上一代模型和 GPU 上夺冠的内核，换到下一套组合上可能直接拒绝启动。

## SGLang 如何选定默认后端 {#s-attention-backend-how-sglang-picks-a-default}

当你不传 `--attention-backend` 时，启动流程会调用一个决策函数，综合读取你的 GPU 架构、模型的注意力类型以及投机采样配置。

```figure
id: fig-4-3
kind: decision
title: v0.5.22 的默认注意力后端决策树
claim: SGLang 根据 GPU 代际与模型注意力类型选定后端，而树的每一条分支都凝结了前人实测踩出的边界限制。
caption: 从上往下阅读。MHA 模型走左侧路径，MLA 模型走右侧路径。Hopper 要求 CUDA 12.3 及以上。逻辑取自 v0.5.22 的 get_default_attn_backend。
```

对于 Llama、Qwen 等 MHA 模型，选择顺序如下：

1. 在 CUDA 12.3 及以上的 Hopper GPU 上，且未启用 topk 大于 1 的投机采样时，默认选用 `fa3`（源码注释直接引用了 issue #17411）。
2. 在 Blackwell SM100 或 SM103 上，默认选用 `trtllm_mha`；如果模型的 K 与 V 宽度不一致，则选用 `fa4`。
3. 在 AMD 上默认选用 `aiter`，在 Apple MPS 上选用 `torch_native`。
4. 其余所有情况，只要安装了 FlashInfer 且模型没有 attention sinks 就选 `flashinfer`，否则回退到 `triton`。

对于 DeepSeek V3 等 MLA 模型，Hopper 默认选 `fa3`，Blackwell 选 `flashinfer`；AMD 上若每个 rank 有 16 或 128 个 KV 头则选 `aiter`。此外模型覆写规则还会把 SM100 上的 DeepSeek V3 进一步指定为 `trtllm_mla`。

同一个函数的文档字符串写着“当页大小大于 1 时避开 FA3”，但实际代码里根本没有检查页大小。当注释与代码打架时，真正跑在机器上的是代码。

## 在同一台服务器上混用两个后端 {#s-attention-backend-two-backends-in-one-server}

Prefill 与 decode 压榨的硬件特性截然不同：prefill 读取大块连续 query，decode 则拿单条 query 去扫长长的 KV 缓存。你可以用 `--prefill-attention-backend` 和 `--decode-attention-backend` 分别为两个阶段指定后端。当两者不同时，SGLang 会把它们包进一个按 `ForwardMode` 动态分发的混合后端。开启投机采样时，`--speculative-attention-mode` 决定验证（verify）步走哪一个后端，默认为 `prefill`。

## 文档与代码的分歧 {#s-attention-backend-docs-and-code-disagree}

v0.5.22 的官方注意力后端文档页依然列着 Cutlass MLA 和 Dual Chunk FlashAttention，但 PR #32114 早在 2026-09-10 就删掉了这两个后端，在当前版本下它们都不是合法选项。同一页文档还写着 Blackwell MHA 一律使用 `trtllm_mha`，而代码实际会为 K/V 宽度不对称的模型选择 `fa4`。遇到此类分歧时一律以代码为准，本手册亦遵循代码事实。

## 实测时看什么指标 {#s-attention-backend-what-to-measure}

做任何基准测试前，先去启动日志里看清实际解析出来的后端名称。随后每次只改一个标志，在你的真实并发度下重跑相同测试，对比 P50 和 P99 的 token 间延迟。注意力计算只是单步 decode 中的一环，因此一个单独看更快的内核心脏，对端到端延迟的拉动幅度往往比它自己的微基准测试小得多。

在我们的 Mac 采集中，SGLang 走的是 MLX 运行时。虽然启动参数里解析出的后端名字是 `torch_native`，但 MLX 实际走的是自己的注意力路径，所以表格里的这些后端当时一个都没跑。

## 我们在 L4 上的实测 {#s-attention-backend-what-we-measured-on-an-l4}

我们在单张 L4 上用 `Qwen/Qwen3-8B` 跑了[第 5.1 节](#s-sglang-benchmark-serving)的负载扫描，每档跑三个随机种子。默认服务器解析出 `flashinfer` 后端，于 2026-10-16 运行；对照服务器指定了 `--attention-backend triton`，于 2026-10-18 运行。两者都拥有相同的 24,094 token KV 池，并在不超过 48 条运行请求时回放 decode 图，且所有轮次的中位 SM 核心频率均在 1,000 MHz 以上。

```listing
title: Triton 后端服务器在负载下的日志
source: capture/gpu/out-l4/server-load-triton.log
lang: text
note: 启动时的 KV 池日志，以及 33 条运行请求时的一行 decode 日志。
---
[2026-10-18 14:28:40] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
[2026-10-18 16:11:42] Decode batch, #running-req: 33, #token: 20422, token usage: 0.85, cuda graph: True, gen throughput (token/s): 311.50, #queue-req: 0
```

| 并发数 | 输出吞吐（flashinfer / triton） | 中位 TPOT（flashinfer / triton） | 中位 TTFT（flashinfer / triton） |
|---|---|---|---|
| 1 | 13.42 / 13.94 | 60.16 / 59.98 ms | 189 / 183 ms |
| 8 | 112.62 / 112.90 | 66.01 / 65.83 ms | 170 / 187 ms |
| 32 | 270.11 / 270.91 | 96.18 / 96.99 ms | 2,970 / 2,833 ms |
| 64 | 250.85 / 257.29 | 107.42 / 107.76 ms | 18,349 / 18,260 ms |

**我们实测**两者的吞吐量和单 token 耗时完全打平：全并发区间内吞吐差距在 4% 以内，中位 TPOT 差距在 1 ms 以内。中位 TTFT 在 2、16 和 32 并发下存在最高 9% 的双向波动（超出了随机种子区间），不过两台服务器相隔两天运行。我们的解读是：在上下文短于 1,000 token 的 8B 稠密模型上，注意力内核只占每步耗时的一小部分，真正卡住节奏的是模型权重读取。

## 我们的建议 {#s-attention-backend-our-position}

除非你在自己的真实流量上跑出了明确对比数据，否则不要手动设置 `--attention-backend`。默认逻辑已经沉淀了别人踩坑换来的回退规避（如 #17411）和特定硬件模型覆写（如 SM100 上的 DeepSeek V3）。当然这个案例本身也是例外证明：当某个依赖库升级突发性能回退时，愿意实测的工程师就能靠手动覆盖绕开问题。先实测、再覆盖，并把原因写在启动参数旁边的注释里。

优先选择支持你所需全部特性的后端，而不是在微基准里跑得最快的那一个。比如当页大小大于 1 且投机采样 topk 大于 1 时，你只能用 `flashinfer`、`fa3` 或 `triton`。

## 真实事故 {#s-attention-backend-incidents}

**依赖库升级让 Hopper 慢了七倍。** Issue #17411（2026-01-20）：FlashInfer 0.6.1 在 Hopper 注意力内核上发生性能回退，H20 上的中位 token 间延迟从 39.44 ms 飙升到 283.52 ms。两天后 SGLang 就把 Hopper 上 MHA 模型的默认后端改成了 `fa3`。

**另一款引擎丢掉了计算图。** Varad More 的一份一线评测 {{field Varad More 2026-04}} 在单张 A10G 上测出 Gemma 3 4B 在 SGLang 上跑出 149 tok/s，在 vLLM 上只有 84 tok/s。差距根源其实不在注意力算子速度本身——vLLM 因为该模型的交错滑动窗口注意力而自动加上了 `--enforce-eager`，完全没有启用 CUDA Graph。只有当两台服务器都处于图回放状态时，注意力后端的对比才公平。

```takeaways
- 做任何基准测试前，先在启动日志里核对最终选定的注意力后端。
- 不要主动修改 --attention-backend，除非在自有流量上的实测证明有更优选择。
- 指定后端前先核对其特性限制，如投机采样 topk 与页大小约束。
- 锁定底层核函数库版本，并在每次升级后重跑延迟回归测试。
```

Sources: python/sglang/srt/arg_groups/model_override_base.py (get_default_attn_backend), arg_groups/choices.py (ATTENTION_BACKEND_CHOICES), layers/attention/base_attn_backend.py, layers/attention/attention_registry.py, model_executor/model_runner_components/attention_backend_setup.py, arg_groups/fields/spec.py, 与 docs/docs/advanced_features/attention_backend.mdx（v0.5.22）; PR #32114; issue #17411; Varad More 一线报告 (2026-04-22); capture/gpu/out-l4/server-load-triton.log, capture/gpu/summary/l4.json (load.default, load.triton)。
