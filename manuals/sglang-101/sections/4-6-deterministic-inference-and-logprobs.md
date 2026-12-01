# --enable-deterministic-inference 与对数概率

> 同一条提示词只因周围同批次的请求不同，就可能吐出不一样的 token；SGLang 为它验证过的模型和后端固定了归约计算顺序。

你在温度 0 下连跑两次评测，得分却对不上；或者同一条提示词单独发一遍、再塞进繁忙批次里发一遍，第二次的回答在四十个 token 之后突然分道扬镳。你的请求没有任何改动——改变的是服务器替你拼出来的批次，而批次改变了底层的浮点运算顺序。

学完本节后，你能讲清为什么批处理会改变输出、确定性推理模式切换了哪些开关，读懂 SGLang 返回的 logprobs 含义，并亲自检验你的模型是否真正具备确定性。

## 代价：浮点加法顺序取决于批大小 {#s-deterministic-inference-and-logprobs-the-cost-addition-order-depends-on-the-batch}

浮点数加法不满足结合律。把同一批数字按不同顺序相加，结果最末几位有效数字就会出现微小差异。矩阵乘法、softmax 和归一化都会把求和拆分成若干分块（tile），而许多核函数会根据批大小动态挑选分块切分策略——同一条请求在批大小为 1 和批大小为 37 时走过的切分路径并不一样。

最末位比特的微小差异就可能改变哪一个 token 拿到最高 logit；一旦某一步挑出了不同的 token，后面的每一个 token 都会基于这段分叉文本继续生成。Thinking Machines 在 2025 年关于推理非确定性的文章中阐述过这一效应 {{field Thinking Machines 2025-09}}，SGLang 的确定性模式正是基于同一思路构建的。

**批次不变性（Batch invariance）：** 核函数的一项性质——只要固定了归约累加顺序，某一行输入算出的结果就绝对不随同批次里其他行的变化而改变。

## 该标志切换了哪些组件 {#s-deterministic-inference-and-logprobs-what-the-flag-switches}

`--enable-deterministic-inference` 默认关闭（设置 `--rl-on-policy-target fsdp` 也会连带开启它）。开启后，启动阶段会完成以下六项切换：

1. 将 PyTorch 算子 `aten::mm`、`addmm`、`_log_softmax`、`mean.dim`、`rms_norm` 与 `bmm` 替换为具备批次不变性的确定性内核。
2. 强制将采样后端切换为 `pytorch`。
3. 在 CUDA 上启用张量并行时，设置 `NCCL_ALGO=allreduce:tree` 固定通信归约树顺序；在 AMD 上则采用单阶段 all-reduce。
4. 仅放行 `ascend`、`fa3`、`fa4`、`flashinfer`、`intel_xpu` 和 `triton` 这六个注意力后端。
5. 除非注意力后端是 `ascend`、`fa3`、`fa4` 或 `triton`，否则**直接关闭基数树前缀缓存**。
6. 为所有未传 `sampling_seed` 的请求统一赋予默认种子 42。

```figure
id: fig-4-9
kind: comparison
title: 同一行输入在两个不同批大小下的归约路径对比
claim: 默认核函数在两个批大小下对同一行采用不同的切分累加方式，而批次不变核函数对所有批次始终保持同一种切分。
caption: 每列从上往下阅读。长条代表单条请求所在行，小块代表部分和分块。逻辑取自 v0.5.22 的批次不变算子覆写实现。
```

第五条对服务端影响最大：使用 `flashinfer` 时，确定性模式会关闭前缀缓存，导致所有重复前缀都要从头重算 prefill。[第 3.3 节](#s-radixcache)展示了这笔缓存原本能省下多少代价。

## logprobs 是经过温度缩放的结果 {#s-deterministic-inference-and-logprobs-logprobs-are-temperature-scaled}

**对数概率（Logprob）：** 服务器实际用于采样的概率分布下某个 token 的对数概率。当请求设置 `return_logprob` 或 OpenAI 接口的 `logprobs` 字段时，SGLang 会返回该值。

当批次并非全为贪心请求时，采样器按 `log_softmax(logits / temperature)` 计算返回的 logprobs；只有当全批次都是贪心请求，或者设置了环境变量 `SGLANG_RETURN_ORIGINAL_LOGPROB` 时，它才返回不除以温度的 `log_softmax(logits)`。因此，温度为 0.7 的请求拿到的是经过锐化分布后的对数概率。

在我们的测试中，top-p 并不会改变返回的 logprob 数值。2026-10-23 我们在 L4 节点第二张卡（共享、未锁频，不过频率不影响这些概率值）上用 BF16 精度的 `Qwen/Qwen3-0.6B` 测试了温度 1、top-p 0.9 下的 `return_logprob`，共发送 16 条 48-token 提示词，并将每个返回的 logprob 与基于 float32 Transformers 全词表前向算出的参考值对比：

```listing
title: 返回的 logprob 与全词表参考值的差值对比
source: capture/gpu/out-l4/logprobs-top-p.txt
lang: text
note: 节选自该文件的两行 SGLang 数据，省略了 vLLM 行。ORIGINAL_LOGPROB 为 SGLANG_RETURN_ORIGINAL_LOGPROB 缩写。
---
engine and mode                                  returned minus reference, median   median absolute
…
SGLang return_logprob, ORIGINAL_LOGPROB=0        0.0000                             0.0066
SGLang return_logprob, ORIGINAL_LOGPROB=1        0.0000                             0.0066
```

无论该环境变量设为 0 还是 1，SGLang 返回的都是**截断 top-p 之前**的原始分布 logprob（在温度为 1 时两者计算公式本就一致）。而在同一批提示词上，按 top-p 保留词表重归一化后的真实采样 logprob 要更高出约“减去保留概率质量的对数”，中位差值约为 0.053。因此，如果下游训练器是在截断后的分布上重新归一化，就不能直接拿这个返回值去对齐。

当温度不等于 1 时，经过温度缩放的数值才是本次采样真正遵循的分布；但这往往会让拿它和温度为 1 的模型去对数的人大吃一惊。比如强化学习训练器如果用未缩放的原始 logits 计算 logprobs，就会在每一个 token 上看到对不上的差值，乍一看就像是个数值计算 bug——[第 7.2 节](#s-sglang-as-an-rl-rollout-engine)会说明这对强化学习训练有多致命。

## 在 Apple Silicon 上的行为差异 {#s-deterministic-inference-and-logprobs-on-apple-silicon}

我们的采集运行在 MLX 运行时上，而 MLX 对采样的处理与 CUDA 不同。`--mlx-enable-sampling` 的帮助文本清楚写明了具体差异：

```listing
title: sglang serve --help 中 MLX 采样标志的说明
source: capture/out/serve-help.txt
lang: text
note: 节选自参数说明列表，省略了关于重叠调度器的三行内容。
---
  --mlx-enable-sampling
                        MLX backend only: sample decode tokens (temperature /
                        top-k / top-p / min-p) instead of greedy argmax.
…
                        exact argmax behavior. Also enables on the MLX path:
                        grammar vocab masks and custom logit processors (these
                        break decode chaining per step; custom processors run
                        on pure-decode steps only), logit_bias, output
                        logprobs (sampled token / top-k / token_ids; prompt
                        input logprobs are not computed), NaN sanitization
                        (SGLANG_SANITIZE_NAN_LOGITS), and per-request
                        sampling_seed under --enable-deterministic-inference
                        (deterministic within MLX only). Penalties are not
                        applied.
```

不传这个标志时，MLX 上的每一步 decode 都会无视请求里的温度参数，直接取最高 logit 的 token；同时语法掩码和输出 logprobs 也依赖此标志，且各种惩罚项（penalties）在 MLX 上一律不生效。由于我们的采集套件只发温度 0 的请求，所以测试结果不受此标志影响。

## 实测时看什么指标 {#s-deterministic-inference-and-logprobs-what-to-measure}

SGLang 自带了一个校验脚本，把同一条提示词放进随机批大小中发送并统计产生过几种不同输出。它支持三种模式：`single`、`prefix`（测共享前缀）和 `radix_cache`（对比缓存与非缓存 prefill）：

```bash
python3 -m sglang.test.test_deterministic --n-trials 50 --test-mode single
python3 -m sglang.test.test_deterministic --n-start 1 --n-trials 50 --test-mode prefix
```

直接在你的模型、注意力后端和并行拓扑上跑一遍：每条提示词只出现 1 种输出才算通过。接着分别在开启和关闭确定性标志下测量吞吐量，因为批次不变内核会牺牲一部分运行速度。

## 我们在 GB10 上的实测 {#s-deterministic-inference-and-logprobs-what-we-measured-on-a-gb10}

我们的探针脚本在温度 0 下发送一条要求生成 128 个 token 的提示词：先单独发送 5 次，再混在 16 条请求的批次里与另外 15 条提示词一起发送 5 次。我们在单张 NVIDIA GB10 上用 `Qwen/Qwen3-30B-A3B-Instruct-2507` 先跑了默认服务器，再开启 `--enable-deterministic-inference` 重跑了一遍。

**我们实测**默认服务器居然给出了两种不同的回答：第 1 条单独请求和全部 5 条同批次请求输出了一模一样的文本，而紧接着后 4 条单独请求却输出了另一段文本，在第 238 个字符之后就分了叉——整个过程中请求本身没有丝毫变化。

我们的解读是：第 1 条请求从零算完了整条提示词，随后那 4 条单独请求在基数树里命中了该提示词并走了另一条前缀命中路径。上面自检命令的 `radix_cache` 模式正是专门检查这种情况。

开启确定性标志后，全部 10 条请求写出了完全一致的文本。启动日志如实反映了前面列出的各项切换：

```listing
title: 确定性模式在 GB10 上切换的配置日志
source: capture/gpu/out-gb10/server-deterministic.log
lang: text
note: 节选自启动日志的三行，省略了时间戳以及第二行的末尾部分。
---
… Sampling backend is set to pytorch for deterministic inference.
… Attention backend not specified. Falling back to 'flashinfer' for deterministic inference. You can explicitly set --attention-backend to one of ['ascend', 'fa3', 'fa4', 'flashinfer', 'intel_xpu', 'tri…
… Currently radix cache is not compatible with flashinfer attention backend for deterministic inference. It will be supported in the future.
```

在各自跑了一轮的 8 并发测试中，换取确定性的吞吐代价是 18%：输出从 78.92 跌至 64.83 tok/s，中位单 token 耗时从 97.30 升至 117.43 ms。而且这里还是在基数树缓存被关闭的前提下测的，如果负载有大量共享前缀，真实代价会比本次测试更大。

## 我们在 L4 上的实测 {#s-deterministic-inference-and-logprobs-what-we-measured-on-an-l4}

在 L4 上跑 BF16 精度的 `Qwen/Qwen3-8B` 时，后 4 条单独请求同样彼此一致却与第 1 条不同，而且同批次内的 5 条请求又额外分叉出了另外两种文本——默认服务器对同一条提示词整整给出了四种不同答案。开启确定性标志后，L4 上全部 10 条请求也实现了完全一致。

随后我们在同一 L4 节点的第二张卡上用 `Qwen/Qwen3-8B-FP8` 重做了测试：第 1 条单独请求依然与后 4 条不同，不过这次同批次请求只多出了 1 种而非 2 种新文本；开启确定性标志后，10 条再次完全吻合。

这次测试还顺带暴露出一次默认注意力后端的变化：在 SM 8.9 的 L4 上开启确定性模式且不传 `--attention-backend` 时，SGLang 自动选用了 `fa3`——而同一张卡上的默认服务器用的其实是 `flashinfer`。

```listing
title: 确定性模式在 L4 上选用的注意力后端
source: capture/gpu/out-l4/livecheck-2026-10-23.txt
lang: text
note: 启动日志中的一行及其下方的实测附注。
---
Attention backend not specified. Falling back to 'fa3' for deterministic inference
The server ran on fa3 on SM 8.9 with no error. The default server on this GPU uses flashinfer.
```

可见在这张卡上该标志还顺手换掉了注意力后端——而且因为选用的是 `fa3`，前面切换清单里的第五条规则得以继续保留基数树缓存开启。

## 缓存、批处理与数据类型分别带来了多少分叉 {#s-deterministic-inference-and-logprobs-what-the-cache-the-batch-and-the-dtype-changed}

我们统计了两次运行之间有多少条贪心输出发生了变化。提示词采用带有约 170-token 共享系统提示词的 ShareGPT 问题，输出 128 个 token 并关闭思考模式。测试在 L4 节点第二张卡上用 `Qwen/Qwen3-0.6B` 进行（该卡未锁频，但频率只影响速度，不会改变贪心选出的 token）：

```listing
title: 单并发下 32 条输出中出现分叉的数量
source: capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt
lang: text
note: 括号中的数字为首个分叉 token 出现的中位位置，vLLM 列取自 vLLM 0.31.0 上同一探针的结果。
---
comparison                     SGLang 0.6B   vLLM 0.6B
flushed repeat against fresh   0 of 32       0 of 32
cache off against cache off    0 of 32       0 of 32
fresh against warm cache       21 of 32 (45) 11 of 32 (57)
cache on against cache off     25 of 32 (26) 21 of 32 (48)
```

- **单并发且缓存状态相同。** 清空缓存后重跑，或全程关闭基数树缓存重跑，32 条提示词全部一字不差。
- **单并发但对比冷与热缓存。** 对同一批提示词，冷启动与预热后的热缓存相比有 21/32 条输出分叉；开缓存与关缓存相比则有 25/32 条分叉。
- **64 并发同时发送。** 即便全程关闭缓存，两轮 64 并发运行之间也有 27/64 条输出不一致——光靠批处理本身就足以引发大量分叉，在高并发下已经分不清缓存的单独影响。
- **数据类型差异。** 我们在单并发、关缓存下发送了 64 个问题：对比 BF16 与 FP16，Qwen3-0.6B 有 51/64 条输出分叉，Qwen3-1.7B 有 57/64 条分叉，首个分叉 token 分别出现在中位第 41 和第 54 个位置；而在同一数据类型内重复运行则一条都没变。

2026 年一篇对比两款推理引擎的研究也发现了完全相同的缓存分叉现象。不过我们这里测的是单卡小模型，换用你的大生产模型时务必用同样方法实测一遍。

## 认清我们测试结果的局限性 {#s-deterministic-inference-and-logprobs-know-the-limits-of-our-result}

前面那 18% 的开销只是在单模型、单并发度下的单次运行测得。其他团队也测出过确定性模式的代价与盲区（以下数据非我们亲自测量）：

- **速度代价。** Thinking Machines Lab 在 vLLM 上跑 1,000 条 Qwen3-8B 请求，默认耗时 26 s，换成批次不变内核后涨到 55 s；换用更优的注意力内核后降到了 42 s。
- **高负载下的更大代价。** 2026 年的研究 CoRun 测出，批次不变内核在高负载下可能带来两倍以上延迟，以及最高 74% 的吞吐损失。
- **其他执行维度引发的变化。** 2026 年的验证研究 Vosti 测试了提示词分块与 KV 缓存复用等运行变化，发现 SGLang 确定性模式在其中某些条件下仍会输出不同的 logits。

因此，务必在你的目标业务并发度下实测性能代价，并严格按照生产完整配置来验证：模型、注意力后端、并行方式、分块大小与缓存设置缺一不可。

## 我们的建议 {#s-deterministic-inference-and-logprobs-our-position}

把 `--enable-deterministic-inference` 看作针对“特定模型 + 特定后端”的一份契约，并且亲自跑测试去核验这份契约。在强化学习采样（rollout）以及要求可复现的评估任务中开启它；而在日常生产流量中保持关闭，因为前缀缓存和高速内核带来的收益远比逐比特完全一致更重要。千万不要以为只要设了温度 0 输出就一定完全一致——我们在 GB10 上已经证明它并不一致。

每条要求可复现的采样请求都要显式传入各自的 `sampling_seed`——如果所有人共用默认的 42，所有采样请求就会抽到一模一样的随机数序列。

对比两组评测结果时，要逐 token 比对输出内容，而不能只看总分。两轮评测之间务必像[第 5.1 节](#s-sglang-benchmark-serving)那样调用 `POST /flush_cache` 或重启服务器，并在评测记录旁标明缓存设置与命中 token 数。

## 真实事故 {#s-deterministic-inference-and-logprobs-incidents}

**参数被接受了，但输出依然飘忽不定。** Issue #43055（2026-10-08）：gpt-oss-20b 在开启前缀缓存模式下对同一条提示词产生了多种不同的贪心输出。评论追踪发现问题出在滑动窗口层的确定性 Triton extend 内核上——它把 KV 分块对齐到了裁剪后的前缀而非绝对位置。本手册核查时该 issue 仍未关闭。

**部分模型架构尚未适配。** Issue #43413 报告称某个 Mamba2 混合模型不满足批次不变性；Issues #36174 与 #31261 也列出了 DeepSeek-V4 与 Qwen3.5 在确定性模式下尚不受支持。

**重启服务器后贪心输出变了。** Issue #39597（2026-09-15）：使用 DFLASH 投机采样算法时，同一条提示词在服务重启前后的输出竟然不同。原因是 FlashInfer 自动调优器（autotune）每次启动选出了不同的算子策略。临时绕过办法是加上 `--disable-flashinfer-autotune` 或开启确定性模式。

```takeaways
- 在依赖可复现输出之前，先在你的模型和后端上跑通 sglang.test.test_deterministic。
- 留意确定性模式在 flashinfer 上会关闭前缀缓存；若 GPU 支持，可选 triton、fa3 或 fa4。
- 别轻信温度 0 的一致性，先把同一条提示词单发与混批各测一遍，统计产出几种不同结果。
- 对比两次评测前先清空缓存，并把缓存配置和命中 token 数记在结果旁边。
- 在实际服务的并发度下测量确定性模式的性能开销，不要只测单一并发点。
- 当采样温度不为 1 且训练器按温度 1 计算分数时，记得设置 SGLANG_RETURN_ORIGINAL_LOGPROB。
- 对比两组测试结果时确保使用完全相同的数据类型（dtype）。
- 在 Apple Silicon 上若需要温度采样或 logprobs，务必传入 --mlx-enable-sampling。
```

Sources: capture/gpu/out-gb10/determinism.txt, deterministic-determinism.txt, server-deterministic.log, bench-random-c8.txt, deterministic-bench-random-c8.txt, capture/gpu/out-l4/determinism.txt, deterministic-determinism.txt, capture/gpu/out-l4/livecheck-2026-10-23.txt, capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt, capture/gpu/out-l4/logprobs-top-p.txt, capture/gpu/determinism_probe.py, python/sglang/srt/batch_invariant_ops/batch_invariant_ops.py (enable_batch_invariant_mode), arg_groups/attention_hook.py (handle_deterministic_inference), arg_groups/choices.py (DETERMINISTIC_ATTENTION_BACKEND_CHOICES, RADIX_SUPPORTED_DETERMINISTIC_ATTENTION_BACKEND), sampling/sampling_batch_info.py, layers/sampler.py, 与 python/sglang/test/test_deterministic.py（v0.5.22）; capture/out/serve-help.txt; issues #43055, #43413, #36174, #31261, 与 #39597; Thinking Machines, Defeating Nondeterminism in LLM Inference (2025-09), vLLM 上的 1,000 条 Qwen3-8B 请求; python/sglang/srt/entrypoints/http_server.py (flush_cache)（v0.5.22）; Patodiya, Same Request, Different Answer: Quantization Amplifies Cache-Induced Divergence in LLM Serving, arXiv 2609.04748 (2026-09, 2026-10 修订); Zhao et al., CoRun: Padding is Simple and Efficient for Deterministic LLM Inference, arXiv 2608.14376 (2026-08); Qin et al., Vosti: Specifying, Implementing, and Verifying Deterministic LLM Inference, arXiv 2609.38981 (2026-09)。
