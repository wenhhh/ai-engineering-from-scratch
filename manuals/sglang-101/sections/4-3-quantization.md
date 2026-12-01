# --quantization 与 --kv-cache-dtype

> 量化首先买到的是显存容量，其次才是速度；SGLang 把模型权重、GEMM 算子和 KV 缓存拆成三个独立选项，让你只为真正需要的部分买单。

Cloudflare 曾用 BF16 KV 缓存部署 Kimi K2.6 并逐步加压并发：在 32 并发下服务器输出达到 1,558 tok/s，到 64 并发时直接显存溢出。换用 FP8 KV 缓存后，同一套服务在 64 并发跑出了 2,192 tok/s，比 BF16 的最高成绩高出约 41% {{field Cloudflare 2026-08}}。在所有双方都能跑起来的并发度上，FP8 缓存的单 token 速度其实都更慢，但它最终胜出——只因它能同时装下两倍的用户请求。

学完本节后，你能分清权重量化与 KV 缓存量化、在不破坏自动识别的前提下加载量化检查点、在测速前先算出容量收益，并判断低精度该用在哪些环节。

## 三个选择，三个标志 {#s-quantization-three-choices-three-flags}

**权重量化（Weight quantization）：** 用更少的比特（如 FP8、FP4 或 INT4）存储模型权重，从而缩小权重体积并降低每次矩阵乘法（GEMM）的显存读取流量。通过 `--quantization` 指定。

**GEMM 后端（GEMM backend）：** 负责执行量化权重矩阵乘法的核函数库。通过 `--fp8-gemm-backend` 和 `--fp4-gemm-backend` 指定，两者均默认为 `auto`，按 GPU 架构自动选择。

**KV 缓存数据类型（KV cache dtype）：** 已缓存的 key 和 value 的存储格式。通过 `--kv-cache-dtype` 独立指定，与权重格式解耦；默认值 `auto` 沿用模型自身的数据类型。

模型完全可以跑“FP8 权重 + BF16 KV 缓存”，也可以跑“BF16 权重 + FP8 KV 缓存”。每个选项撬动的是不同的资源预算，应当把它们当作三个独立决策来看待。

## 权重：优先选用离线量化 {#s-quantization-weights-offline-first}

在 v0.5.22 中，`--quantization` 接受 31 种方法名。其中绝大部分对应别人已经提前量化好的检查点格式：AWQ、GPTQ、ModelOpt FP8 与 FP4、compressed-tensors、GGUF、Quark 等；只有少数几个是在模型加载时在线把 BF16 权重量化：`fp8`、`mxfp8`、`nvfp4_online`，以及 Apple Silicon 上的 `mlx_q4` 和 `mlx_q8`。

**离线量化（Offline quantization）：** 检查点文件里已经直接存好了低比特权重及其缩放因子（scale）。**在线量化（Online quantization）：** SGLang 在加载模型时实时转换全精度权重。

加载已经离线量化好的检查点时，**不要传入 `--quantization`**。模型配置检查逻辑会主动从检查点中读取 `quantization_config.quant_method` 并直接应用。如果你硬传了一个不一样的方法名，校验只放行少数已知兼容组合（例如在 `modelopt` 检查点上指定 `modelopt_fp4`）；对于重定量化它会打印日志提醒你重新验证精度，其余任何不匹配组合都会在启动时直接报错退出。

```figure
id: fig-4-4
kind: flow
title: SGLang 如何决定权重的量化格式
claim: 检查点会自行声明自己的量化方法，手动传入 --quantization 只有在与检查点一致或命中已知升级路径时才帮得上忙。
caption: 按每行从左向右阅读。玫红色箭头指向启动报错退出。最后一行对应 v0.5.22 的 CUDA 路径。逻辑取自 v0.5.22 的 _verify_quantization 与 GPTQ Marlin 覆写逻辑。
```

手动传标志甚至可能挡住内置的内核升级。不带任何标志加载 GPTQ 检查点时，SGLang 会自动识别并在运行时转换格式，改由高性能的 Marlin 内核执行；但升级代码只有当你没传方法或传入 `gptq_marlin` 时才允许这种转换。

PR #32114 已于 2026-09-10 删除了普通的纯 GPTQ CUDA 内核，CUDA 构建版的方法注册表里已经没有 `gptq` 这一项。然而命令行解析器依然接受 `--quantization gptq`——结果模型配置校验跳过了 Marlin 升级，直接抛出 `Unknown quantization method: gptq`。这一路径我们在源码中核实过，未在 GPU 上实际触发。

## KV 缓存：扩容翻倍，但离不开缩放因子 {#s-quantization-the-kv-cache-capacity-with-a-scale}

`--kv-cache-dtype` 支持 `auto`、`bf16`、`fp8_e4m3`、`fp8_e5m2`、`mxfp8`（仅 FA4）、`nvfp4` 和 `fp4_mx_block16`。FP8 将每 token 字节数减半，FP4 将其缩减至四分之一，使同一个 KV 池能容纳两倍或四倍的 token。[第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)演示了如何为你的模型核算每 token 字节数。

FP8 需要为每个张量配备缩放因子（scale）。`--quantization-param-path` 的帮助说明提醒：当 KV 缓存类型为 FP8 时需要提供 scales 文件；若未提供，所有缩放因子默认取 1.0，模型精度可能下降 {{code}}。每当你改动 KV 缓存数据类型时，务必跑一次精度测试。

vLLM 团队把全 1.0 的缩放因子视为精度最坏情况。他们在 2026 年测试了未校准的 FP8 KV 缓存，大多数模型在测试中表现都紧贴 BF16，但同时点名 FlashMLA 后端上的 Kimi-K2.5 必须使用校准后的缩放因子。我们自己没有复测这一结论。

Cloudflare 公布了他们的精度评测数据：在 Kimi K2.6 上，BF16 对比 FP8 KV 在 GSM8K 上得分为 94.24 与 94.09，MMLU 上为 89.11 与 89.04，MMLU-Pro 上为 80.29 与 79.29 {{field Cloudflare 2026-08}}。那是他们在特定模型上测得的数据，你的模型表现可能不同。

我们在 2026-10-23 在 L4 上自己跑了一轮校验：使用 `Qwen/Qwen3-8B` 和 `Qwen/Qwen3-8B-FP8` 评测 GSM8K 前 500 题（8-shot、贪心解码）。两个检查点都不带 KV 缩放因子，因此 FP8 KV 组均使用 1.0 作为默认缩放因子：

```listing
title: Qwen3-8B 在 SGLang 0.5.22 上的 GSM8K 精度测试（500 题，8-shot）
source: capture/gpu/out-l4/gsm8k-fp8-accuracy.txt
lang: text
note: 节选自同一文件的 SGLang 测试行，省略了 vLLM 对比行。
---
engine   config                     correct   accuracy   Wilson 95% interval
SGLang   BF16                       458/500   91.6%      88.8 to 93.7
SGLang   FP8 weights                456/500   91.2%      88.4 to 93.4
SGLang   FP8 KV cache               458/500   91.6%      88.8 to 93.7
SGLang   FP8 weights + FP8 KV       460/500   92.0%      89.3 to 94.1
…
```

四组的 95% 置信区间完全重叠，因此本次测试未测出显著差异。不过 500 题的样本量无法排除几个百分点的微小掉点，而且这只是一个模型和一套基准，不能省去你在自己模型上的精度验收。

### 核实你的缩放因子是否真的加载成功 {#s-quantization-check-that-your-scales-load}

只要未传入 `--quantization-param-path`，启动日志就会打印警告 `Using FP8 KV cache but no scaling factors provided` {{code}}。但模型检查点自身也可能在权重文件里附带了缩放因子，因此光凭那一条警告还无法断定服务器最终用上了哪些因子。

第一步，先去检查点里找缩放因子——在权重索引文件中检索以 `k_scale` 或 `v_scale` 结尾的张量名称：

```bash
grep -oE '"[^"]*(k|v)_scale"' model.safetensors.index.json | sort -u
```

我们在 2026-10-22 对 `Qwen/Qwen3-30B-A3B-Instruct-2507-FP8` 的索引运行了这条检索，结果只列出了权重缩放因子，没有任何 KV 缩放因子，因此下文我们的 FP8 服务器实际使用的是 1.0。

第二步，检查加载日志。在 PR #35455 之前，SGLang 会静默丢弃 compressed-tensors 检查点的 KV 缩放因子，日志里会报每个 `k_scale` 参数未找到 {{issue #35455}}。v0.5.22 源码中已包含该修复 {{code}}，但如果日志仍警告缺少 `k_scale` 或 `v_scale`，依然意味着加载器跳过了它们。该 PR 在缩放因子接近 1.0 的检查点上实测 GSM8K，丢弃时为 0.960、成功加载后为 0.965。

最后一步，在上线生产前用自己的真实业务提示词分别在开启和关闭 FP8 下各跑一遍，人工比对输出差异。

## 量化首先是容量决策 {#s-quantization-quantization-is-a-capacity-decision}

```figure
id: fig-4-5
kind: comparison
title: Kimi K2.6 上 BF16 与 FP8 KV 缓存对比
claim: 在两者都能运行的每一个并发度下，FP8 KV 缓存都要慢几个百分点；但当 BF16 显存溢出后，FP8 依然继续向上扩展。
caption: 按并发度绘制的输出吞吐（tok/s），数据来自 Cloudflare 2026-08-03 报告。虚线柱为 BF16，实线柱为 FP8，玫红色标记显存溢出。原文未公布 SGLang 版本。
```

Cloudflare 还在 GLM 5.2 上测试了 INT4 权重 {{field Cloudflare 2026-08}}：decode 速度明显加快——1 并发从 60 升至 92 tok/s，64 并发从 1,672 升至 1,933 tok/s；但 prefill 反而变慢——从 FP8 下的约 10,160 tok/s 降到 INT4 下的约 8,660 tok/s。

原因很清晰：decode 受限于显存访存流量，权重越小越快；prefill 受限于算力，而实时反量化 INT4 需要额外消耗算力。Cloudflare 于是把两个阶段拆到不同服务器上运行：decode 节点用 INT4，prefill 节点用 FP8。[第 6.3 节](#s-prefill-decode-disaggregation)会深入介绍这种 PD 分离部署。

## 我们在 GB10 上的实测 {#s-quantization-what-we-measured-on-a-gb10}

我们在单张 NVIDIA GB10 上部署了两次 `Qwen/Qwen3-30B-A3B-Instruct-2507`：第一台加载 BF16 检查点，第二台加载 FP8 检查点 `Qwen/Qwen3-30B-A3B-Instruct-2507-FP8` 并加上 `--kv-cache-dtype fp8_e4m3`。两者均使用 `--mem-fraction-static 0.7`，且均未传入 `--quantization` 参数。

```listing
title: FP8 服务器自动识别检查点并定容 KV 池
source: capture/gpu/out-gb10/server-fp8.log
lang: text
note: 节选自启动日志的四行，省略了时间戳。
---
… Detected fp8 checkpoint.
… Using FP8 KV cache but no scaling factors provided. Defaulting to scaling factors of 1.0.
… Load weight end. elapsed=152.29 s, type=Qwen3MoeForCausalLM, quant=fp8, fmt=e4m3, avail mem=83.63 GB, mem usage=29.75 GB.
… KV Cache is allocated. dtype: torch.float8_e4m3fn, #tokens: 1083008, K size: 24.79 GB, V size: 24.79 GB
```

**我们实测**这两个选择一起换来了惊人的空间与时间收益：模型权重占用从 57.75 GB 降至 29.75 GB，加载耗时从 323.61 s 缩至 152.29 s，而 KV 池容量从 227,243 个 token 暴涨到 1,083,008 个 token，整整扩大到 4.77 倍。

这个倍数由两个乘数效应叠加而来：更小的权重腾出了 28.00 GB 空间，使 KV 池空间按日志口径从 20.80 GB 扩到 49.58 GB（增加了 28.78 GB）；与此同时，每个 token 占用字节数减半——对于 48 层、4 个 KV 头、头维度 128 的模型，从 98,304 字节降为 49,152 字节。

清单第二行正是上一小节提到的告警。由于我们未提供缩放因子文件，所有因子默认取 1.0。两台服务器在温度 0 下对我们的第一条测试请求输出了完全一致的 12 个 token——当然这只是一条提示词，算不上严谨的精度评测。

全并发区间下的速度也全面翻盘。下表来自扫描测试服务器（BF16 池为 234,600 token，FP8 池为 1,084,458 token），每个并发度跑三个随机种子：

| 并发数 | BF16 输出 tok/s | FP8 输出 tok/s | BF16 中位 TPOT | FP8 中位 TPOT |
|---|---|---|---|---|
| 1 | 29.14 | 51.50 | 32.52 ms | 18.41 ms |
| 8 | 74.11 | 137.00 | 102.21 ms | 54.96 ms |
| 32 | 150.66 | 283.19 | 201.91 ms | 104.12 ms |
| 64 | 235.38 | 440.86 | 254.06 ms | 131.78 ms |

```figure
id: fig-4-3b
kind: chart
title: FP8 将整条延迟-吞吐曲线整体前推
claim: 在 GB10 上，FP8 权重加 FP8 KV 缓存在 1 到 64 的每一个并发度下都给出了更高的吞吐和更低的单 token 延迟。
caption: 每个点代表一个并发度（c1 至 c64）。横轴为输出吞吐（tok/s），纵轴为中位 TPOT。梅红色为 BF16，绿色为 FP8。数据取自 capture/gpu/summary/gb10.json。
```

这里的结论看似与前面的 Cloudflare 案例相反，其实原因很明确：Cloudflare 只量化了 KV 缓存，因此单 token 略慢而靠容量取胜；而我们这里把权重也换成了 FP8。在这台带宽有限的机器上，decode 每一步都卡在读取权重上，权重字节数减半自然让速度直接接近翻倍。

## 在 24 GB L4 上的同一组测试 {#s-quantization-the-same-test-on-a-24-gb-l4}

GB10 拥有 121.7 GiB 内存，BF16 池始终够用。为了观察显存紧张的另一种场景，我们在单张 NVIDIA L4 上用 `Qwen/Qwen3-8B` 和 `Qwen/Qwen3-8B-FP8` 重跑了这组对比。两台服务器均使用 `--mem-fraction-static 0.85`，并在每轮运行前等待显卡冷却至 72°C 以下。

```listing
title: L4 上的 BF16 服务器日志
source: capture/gpu/out-l4/server-load-default.log
lang: text
note: 节选自启动日志的两行，省略了时间戳。
---
… Load weight end. elapsed=3.92 s, type=Qwen3ForCausalLM, avail mem=6.59 GB, mem usage=15.28 GB.
… KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
```

```listing
title: L4 上的 FP8 服务器日志
source: capture/gpu/out-l4/server-load-fp8.log
lang: text
note: 节选自启动日志的两行，省略了时间戳。
---
… Load weight end. elapsed=2.54 s, type=Qwen3ForCausalLM, quant=fp8, fmt=e4m3, avail mem=13.06 GB, mem usage=8.81 GB.
… KV Cache is allocated. dtype: torch.float8_e4m3fn, #tokens: 142369, K size: 4.89 GB, V size: 4.89 GB
```

**我们实测** BF16 池容量为 24,094 个 token，而 FP8 池达到了 142,369 个 token，整整是 5.91 倍。测试中每条请求包含 512 个输入 token 和 128 个输出 token，因此 BF16 池大约只能同时容纳 37 条这样的请求。

| 并发数 | BF16 输出 tok/s | FP8 输出 tok/s | BF16 中位 TTFT | FP8 中位 TTFT |
|---|---|---|---|---|
| 1 | 13.42 | 24.53 | 189.16 ms | 140.72 ms |
| 16 | 201.09 | 313.92 | 211.78 ms | 147.52 ms |
| 32 | 270.11 | 507.20 | 2,969.61 ms | 199.09 ms |
| 64 | 250.85 | 735.91 | 18,348.57 ms | 296.42 ms |

```figure
id: fig-4-3c
kind: chart
title: 在 24 GB 显卡上 BF16 的 KV 池会先被填满
claim: 在单张 L4 上，BF16 吞吐在 32 并发即停滞在 270 tok/s，而 FP8 一路攀升至 64 并发时的 736 tok/s。
caption: 输出吞吐随最大并发数的变化，每点三个随机种子。梅红色为 BF16，绿色为 FP8 权重配 FP8 KV 缓存。数据取自 capture/gpu/summary/l4.json。
```

64 并发时的调度器日志揭示了原因：BF16 服务器最多只能同时运行 38 条请求，此时 token usage 高达 0.99，另有 26 条请求卡在等待队列里；而 FP8 服务器把全部 64 条请求全部放进去运行，token usage 仅 0.29 且队列空空如也。BF16 吞吐从 32 并发到 64 并发不升反降，正是因为排队请求变多，排队等待拉长了首 token 延迟。

即便在 1 并发下（此时 KV 池大小毫无影响），FP8 依然显著更快：每 token 39.66 ms 对比 60.16 ms。这正是 GB10 上出现的同款效应——L4 上 decode 每个 token 都要读取全量权重，FP8 权重字节数减半直接带来了加速。

在这张卡上，有效吞吐（goodput）的差距更是天壤之别。我们设定了“TTFT 低于 1 s 且 TPOT 低于 100 ms”的服务目标：在 32 和 64 并发下，BF16 的达标请求数为每秒 0 条；而 FP8 在 64 并发下每秒仍能稳稳交付 2.87 条达标请求。

### 当 KV 池小到装不下共享前缀时 {#s-quantization-when-the-pool-is-too-small-for-the-prefixes}

前面的 L4 测试给了 BF16 充裕的池子。接下来我们把两套配置的预算同步收紧到 `--mem-fraction-static 0.74`，重跑[第 3.3 节](#s-radixcache)的共享前缀扫描：在 8 并发下发送 4 组各 16 条（共 64 条）提示词，共享系统提示词长度从 0 递增到 4,096 token。4 组 4,096-token 的提示词大约需要在缓存中同时保住 16,000 个前缀 token。

```listing
title: 同一份显存预算划出的两个大小悬殊的 KV 池
source: capture/gpu/out-l4/server-small-pool-bf16-fp8.log
lang: text
note: 同样在 0.74 显存比例下的 BF16 池与 FP8 池日志。
---
[2026-10-18 19:35:26] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 6559, K size: 0.45 GB, V size: 0.45 GB
[2026-10-18 22:02:58] KV Cache is allocated. dtype: torch.float8_e4m3fn, #tokens: 107299, K size: 3.68 GB, V size: 3.68 GB
```

| 共享提示词 token 数 | 输出 tok/s（BF16 / FP8） | 中位 TTFT（BF16 / FP8） |
|---|---|---|
| 0 | 113.5 / 180.1 | 354 / 255 ms |
| 1,024 | 95.0 / 164.1 | 470 / 349 ms |
| 2,048 | 25.9 / 155.1 | 12,576 / 380 ms |
| 4,096 | 10.9 / 134.8 | 40,126 / 372 ms |

**我们实测** BF16 出现了断崖式暴跌，而 FP8 平稳如初。BF16 池只有 6,559 个 token，因此当共享提示词达到 2,048 token 时，4 个前缀再也塞不进池子里，中位 TTFT 从 470 ms 一头栽到了 12.6 s；而 FP8 池拥有 107,299 个 token，把所有前缀稳稳留住，全长度下 TTFT 始终低于 400 ms。在 2,048 共享 token 这一档，FP8 的输出吞吐达到了 BF16 的 6.0 倍。

最后一行需要附带一条说明：BF16 在 4,096 共享 token 时连续三次重跑都未能达到我们 1,000 MHz 的核心频率底线，中位频率只有 390 MHz。因此请以 2,048 那一行为准——2,048 档的 BF16 中位核心频率为 1,275 MHz（高于底线，不过有一半采样点带有温控标记），而 FP8 各档中位频率在 1,200 至 1,260 MHz 之间。

互动页面 [Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=2048&frac=0.74) 在 L4 上演示了这组小池测试。打开该链接即可看到 0.74 比例、2,048 共享 token 下的 BF16 运行：4 个前缀无法同时装进 6,559 槽位，基数树不断驱逐前缀迫使请求重算；将权重切换为 FP8 后，全部前缀稳稳驻留在 107,299 个槽位中。

## 我们的建议 {#s-quantization-our-position}

优先使用离线量化好的检查点，并且**不要传 `--quantization` 标志**，SGLang 文档也给出完全相同的建议 {{docs}}。在线量化不仅拖慢启动加载时间，还会产出一个未经任何标准评测集验证过的权重。

从显存容量而非单纯从速度出发来选择 KV 缓存数据类型。如果你的服务器因为 KV 池满而开始排队，FP8 是我们实测过的性价比最高的扩容手段。我们的实验同时改了权重和 KV 缓存；至于单独开启 FP8 KV 缓存的效果，可以参考[第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)的一线报告，而且务必配合缩放因子文件使用。如果当前池容量本就充裕，保持模型原生数据类型即可。

在我们的 GB10 上用 Qwen3-30B-A3B 实测时，FP8 权重加 FP8 KV 缓存在所有并发度下都取得了 1.73 至 1.88 倍的吞吐提升，因为在这张卡上 decode 卡在显存读取，更小的权重就意味着更快。部署前务必在自己的业务任务上跑一遍精度验证。

当采用 PD 分离架构在两套服务器上分别运行 prefill 与 decode 时，应按阶段独立选择量化格式：小权重利好 decode，但可能拖慢 prefill。

## 真实事故 {#s-quantization-incidents}

**BF16 缓存在 64 并发时直接溢出。** Cloudflare {{field Cloudflare 2026-08}} 报告称，Kimi K2.6 使用 BF16 KV 缓存在 64 并发时发生 OOM，而换用 FP8 缓存后容纳量从约 686,000 token 扩至约 137 万 token，稳稳扛住了同一负载。

**容器环境不支持 NVFP4 导致跨格式误对比。** 来自 joshua8.ai 的一线报告 {{field joshua8 2026-01}} 在 RTX PRO 6000 Blackwell 上测试时，由于 SGLang 容器当时无法运行 NVFP4，最终拿 GPTQ-INT4 的 SGLang 去对比 NVFP4 的 vLLM。引擎对比必须站在同一种权重格式上，否则你测出来的只是格式差异而非引擎差异。

**FP4 严格要求特定代际的 GPU。** Pivot News 上的一篇用户汇总 {{field Pivot News 2026-05}} 报告称，将 RTX 4090 混入 Blackwell 流水线后 SGLang 直接崩溃——它的 FP4 路径硬性要求计算能力 10.0，在老显卡上没有软件兼容回退路径。该消息来自对 Reddit 原帖的二次转述。

```takeaways
- 加载离线量化检查点时不要传 --quantization，让 SGLang 自动识别方法。
- 在 CUDA 构建版上，把 --quantization gptq 替换为不传该标志或使用 gptq_marlin。
- 启用 FP8 KV 缓存前务必提供 KV 缩放因子文件并跑完精度验收测试。
- 先在检查点索引中检索 k_scale 与 v_scale，再核对加载日志中是否有未找到缩放因子的告警。
- 根据排队长度和池占用率决定是否切换 KV 缓存数据类型，然后再去测速。
- 每次调整后查看 KV Cache is allocated 日志行，确认实际买到了多大的池容量。
```

Sources: capture/gpu/out-gb10/server-default.log, server-fp8.log, server-fp8.command.txt, generate.txt, fp8-generate.txt, capture/gpu/summary/gb10.json, capture/gpu/summary/l4.json, capture/gpu/out-l4/server-load-default.log, server-load-fp8.log, python/sglang/srt/arg_groups/choices.py (QUANTIZATION_CHOICES), arg_groups/fields/model.py (kv_cache_dtype, quantization_param_path), configs/model_config.py (_verify_quantization), layers/quantization/__init__.py (get_quantization_config), layers/quantization/gptq/gptq.py (override_quantization_method), layers/quantization/fp8.py, 与 docs/docs/advanced_features/quantization.mdx（v0.5.22）; model_executor/model_runner_components/load_model_utils.py (load_kv_cache_scales) 与 layers/quantization/compressed_tensors/compressed_tensors.py (kv_cache_scheme)（v0.5.22）; PR #32114; PR #35455 (compressed-tensors KV 缩放因子, 合入于 2026-08-20); Qwen/Qwen3-30B-A3B-Instruct-2507-FP8 的 model.safetensors.index.json（2026-10-22 读取）; vLLM 团队, The State of FP8 KV-Cache and Attention Quantization in vLLM (2026-04-22); Cloudflare (2026-08-03), joshua8.ai (2026-01-10), 与 Pivot News (2026-05-19) 一线报告; capture/gpu/out-l4/server-small-pool-bf16-fp8.log, capture/gpu/summary/l4.json (prefix.small-pool, prefix.fp8-small-pool), capture/gpu/out-l4/server-load-c64-scheduler.log, capture/gpu/out-l4/gsm8k-fp8-accuracy.txt。
