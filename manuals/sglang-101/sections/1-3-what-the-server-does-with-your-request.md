# 服务器如何处理你的请求

> 每个请求都会经历代价截然不同的两个阶段，而四个核心指标决定了服务器在多用户并发下的表现。

你在[第 1.1 节](#s-install-sglang-and-serve-your-first-model)发送了两条请求，两条都在一秒内返回。但在十个用户并发访问时，同一台服务器可能会让部分用户等待数秒才能看到第一个字。原因就藏在每个请求必经的两个阶段中。

学完本节后，你能说出请求的这两个阶段以及评估推理服务器的四个核心指标，并清楚哪些环节由 SGLang 控制、哪些仍取决于模型与运维配置。

## 代价截然不同的两个阶段 {#s-what-the-server-does-with-your-request-two-phases-with-two-different-costs}

**Prefill（预填充）：** 对整段输入 prompt 执行一次前向传播，在单个批次中计算所有 prompt token 的 key 和 value，并产出第一个输出 token。**Decode（解码）：** 逐个生成后续 token 的循环过程，每个请求每生成一个新 token 执行一次前向传播。

这两个阶段对 GPU 的消耗方式完全不同。Prefill 在单次前向传播中包含大量 token，能够让算术计算单元保持满载；Decode 在每次前向传播中每个请求却只处理一个新 token。

每个 decode 步都需要读取该步所需的模型权重以及已缓存的 key 和 value，却只做很少量的算术运算。对于稠密模型，这几乎意味着读取全部权重；对于混合专家（MoE）模型，则需要读取共享权重以及路由选中的专家权重。因此，内存带宽决定了 decode 的速度，而计算算力决定了 prefill 的速度。

我们在 Mac 上用 0.6B 模型实测了这种差异。长度为 512 token 的 prompt 到达首 token 的中位延迟为 163 ms；之后，平均每生成一个新 token 耗时 4.38 ms。

```listing
title: 单并发请求，输入 512 token、输出 128 token
source: capture/out/bench-random-c1.txt
lang: text
note: 节选自基准测试摘要，省略了中位数之外的延迟分位值以及 token 间延迟块。
---
Max request concurrency:                 1         
Successful requests:                     16        
…
Median TTFT (ms):                        162.98    
…
Mean TPOT (ms):                          4.38      
```

折算下来，这台 Mac 上每个 prompt token 至多耗时约 0.32 ms，而每个输出 token 耗时 4.38 ms，差距约为 14 倍。这里 0.32 ms 还是一个上限值，因为 TTFT 里还包含了排队时间与第一步 decode 的耗时。在我们的 L4 上运行 Qwen3-8B 时，这个倍率达到约 160 倍：512 token 的 prompt 耗时 189 ms，而每个输出 token 耗时 60 ms。推理服务引擎可以通过共享和跳过前缀来减少 prefill 计算量，但针对 decode，它主要靠批处理（batching），让读取一次权重能够同时服务多条请求。[第 4.4 节](#s-speculative-decoding)还会介绍另一种减少 decode 步数的方法。

```figure
id: fig-1-1
kind: comparison
title: 实测 Mac 上 prefill 与 decode 的单 token 代价对比
claim: 中位 TTFT 除以 prompt 长度后约为每 prompt token 0.32 ms，而 decode 阶段每生成一个输出 token 需要 4.38 ms。
caption: 从左向右阅读。两列数据均来自单并发基准测试运行，取自 capture/out/bench-random-c1.txt。
```

## 四个核心指标 {#s-what-the-server-does-with-your-request-the-four-numbers}

评估推理服务器必须同时看这四个数字；只给出其中一项的评测报告几乎没有参考价值。

- **首 token 延迟（TTFT）：** 用户在看到第一个字之前等待的时间，由 prefill 与排队时间共同决定。
- **每输出 token 耗时（TPOT）：** 首 token 之后相邻 token 之间的平均间隔。**Token 间延迟（ITL）** 逐 token 测量同一间隔，因此其长尾分布能直接暴露停顿问题。这两项指标都由 decode 决定。
- **吞吐量（Throughput）：** 所有用户合计每秒产生的输出 token 数，由批处理规模决定。
- **有效吞吐（Goodput）：** 在同一时间既满足 TTFT 目标又满足 TPOT 目标的每秒请求数，这才是用户真正感知到的指标。

前三项指标彼此存在权衡。更大的批次能提高总吞吐量，但会拉慢每个用户的单 token 生成速度；单次处理过大的 prefill 分块虽然能更快完成长 prompt，却会在运行期间阻塞同批次中所有正在 decode 的请求。[第 5.1 节](#s-sglang-benchmark-serving)通过一次真实压测扫描展示了这一权衡。

SGLang 的基准测试工具会打印 TTFT、TPOT、ITL 和吞吐量，但在 0.5.22 版本中不会直接打印 goodput，因此需要根据逐请求记录自行计算。[推理指标课程](phases/17-infrastructure-and-production/08-inference-metrics-goodput)专门构建了这项计算。

## SGLang 负责什么，不负责什么 {#s-what-the-server-does-with-your-request-what-sglang-owns-and-what-it-does-not}

SGLang 掌控着“请求到达”到“返回 token”之间的全过程。它决定哪些 prompt token 需要计算、哪些可以直接复用，以及每条请求何时执行。

```figure
id: fig-1-2
kind: layers
title: SGLang 的职责边界
claim: SGLang 负责分词、调度、KV 缓存与前向传播，而模型决定回答质量，运维人员决定显存分配与流量路由。
caption: 从上到下按请求链路阅读，从客户端直达模型权重。灰色层级位于 SGLang 职责之外。依据 v0.5.22 源码与 capture/out/server-default.log 绘制。
```

有三件事不在 SGLang 控制之内。首先是回答内容本身由模型决定：在我们的 Mac 上，让一个 0.6B 模型说出一颗行星的名字，它回答了“Ardens”——现实中并不存在这颗行星。SGLang 正确且迅速地服务了这次推理，但没有任何服务引擎能替模型把事实答对。

其次，作为运维人员，你来决定分配给 SGLang 多少显存，以及将请求路由到哪台机器。对于多机路由这项工作，SGLang 提供了独立的路由器组件，详见[第 6.4 节](#s-sgl-model-gateway)。

## 一条请求的路径 {#s-what-the-server-does-with-your-request-the-path-of-one-request}

在 SGLang 内部，你的 `/generate` 请求会流经三个进程：tokenizer manager 将文本转换成 token id；scheduler 在缓存中命中了 5 个 prompt token 里的 2 个，并计算其余 3 个；detokenizer 再将新生成的 token id 还原成文本。

Scheduler 用一行日志记录了它所看到的这次请求：

```listing
title: 实录 L4 上 scheduler 视角的请求日志
source: capture/gpu/out-l4/server-default.log
lang: text
note: 来自第 1.1 节那条 /generate 请求的 prefill 日志行与 HTTP 响应行。
---
[2026-10-17 14:43:41] Prefill batch, #new-seq: 1, #new-token: 3, #cached-token: 2, token usage: 0.00, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 2.82
[2026-10-17 14:43:41] INFO:     127.0.0.1:58314 - "POST /generate HTTP/1.1" 200 OK
```

`#new-token: 3` 和 `#cached-token: 2` 相加正好等于 5 个 prompt token。这一对计数是 SGLang 打印出的最有用的诊断信息。[第 3.4 节](#s-prefix-friendly-prompts)仅凭这一对数字就能定位出未命中缓存的 prompt。

```figure
id: fig-1-3
kind: sequence
title: 单条 /generate 请求流经三个进程的路径
claim: tokenizer manager、scheduler 与 detokenizer 各处理该请求一次，其中 prefill 计算了 5 个 token 中的 3 个。
caption: 从上到下阅读。数值来自第 1.1 节的 L4 实录请求，取自 capture/gpu/out-l4/generate.txt 与 capture/gpu/out-l4/server-default.log。
```

## 我们的选型建议 {#s-what-the-server-does-with-your-request-our-position}

选择 SGLang 应当基于你的流量形态，绝不能只看宣传榜单上的某个亮眼数字。智能体（Agent）、带有固定系统提示词的对话，以及带有固定前导上下文的检索增强场景，都拥有大量共享前缀；在这类流量下，前缀缓存能为每一次请求省去大量 prefill 计算。如果每条 prompt 都既长又互不重复，请先在自己的真实 prompt 上对比测试两款引擎再做决定。

对于任何未注明版本号的 SGLang 基准测试，都要保持警惕。网络上流传最广的那句“SGLang 比 vLLM 快 29%”，其实出自一份只标明了 SGLang v0.2.3 的离线测试 {{field AIMultiple 2026-01}}。[第 5.3 节](#s-reading-other-peoples-benchmarks)展示了独立第三方测试达成共识的领域，以及我们自己的同台实测结果。

想了解调度器、缓存和每次前向传播具体是如何协作完成这些工作的，请继续阅读第 2 至第 4 部分，从[第 2.1 节](#s-sglang-serve-and-the-three-processes)开始沿着请求追踪三个进程。

```takeaways
- 汇报性能时，必须在明确并发数的前提下同时给出 TTFT、TPOT、吞吐量和 goodput。
- 请有心理准备：decode 的单 token 开销通常比 prefill 高出几十到上百倍。
- 排查每条请求时，留意 scheduler 日志中的 #new-token 和 #cached-token。
- 当 prompt 存在共享前缀时优先选用 SGLang；若无共享前缀，务必实测对比后再选型。
```

Sources: capture/out/bench-random-c1.txt, capture/out/generate.txt, capture/out/server-default.log, capture/gpu/out-l4/server-default.log; python/sglang/benchmark/serving.py 与 python/sglang/srt/entrypoints/http_server.py（v0.5.22）; AIMultiple, "LLM Inference Engines" (https://aimultiple.com/inference-engines, 2026-01-25), capture/gpu/summary/l4.json (load.default)
