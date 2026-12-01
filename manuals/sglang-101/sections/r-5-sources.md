# 参考来源

> 本手册按权威性对来源分级，本页列出了各节引用的全部外部来源及其对应的使用章节。

分级体系与[本手册是如何编写的](#s-ref-how-this-manual-was-made)一致。当两份来源存在冲突时，以权威性更高者为准，并在正文中予以说明。各节引用的 SGLang 源码文件已记录在手册源文件中并由审计脚本校验，此处不再重复列出。下方网页均阅读于 2026-10-16；研究更新时补充的研究与报告阅读于 2026-10-22。

## 分级来源 {#s-ref-sources-the-ranked-sources}

| 优先级 | 来源 | 手册从中采信的内容 | 来源键 |
|---|---|---|---|
| 1 | 锚定标签 `baa9befa` 的 SGLang 源码 | 每一项默认值与底层机制 | 手册源文件中各节列出的源码文件 |
| 2 | 在 [Mac 上](manuals/sglang-101/capture/out)和 [GPU 上](manuals/sglang-101/capture/gpu)采集的实测运行记录 | 每一段日志清单与标明实测的数值 | 采集文件名 |
| 3 | SGLang issue 与 pull request | 生产故障及各特性的演进历史 | `issue` 及其编号 |
| 4 | 学术论文 | RadixAttention 的原始设计与 SGLang 实现的方法 | `paper` 与论文标题 |
| 5 | 锚定标签对应的 SGLang 文档 | 文档记载的行为（已逐项对照源码核验） | `docs` 与小节标题 |
| 6 | 独立的一线工程报告 | 本手册无法复现的 GPU 硬件与规模 | `field`、作者及月份 |
| 7 | SGLang 团队与厂商报告 | 各方宣称的结果，始终标注为作者声明 | `team` 或厂商名称及月份 |

## 优先级 1 与 2：源码与实测采集 {#s-ref-sources-rank-1-and-rank-2-the-code-and-the-captures}

| 来源 | 使用章节 |
|---|---|
| SGLang 0.5.22，标签 `v0.5.22`，提交 `baa9befa381511cd4d56f83980951e5a45fffc6d`，[github.com/sgl-project/sglang](https://github.com/sgl-project/sglang) | 所有章节 |
| Miles 0.1.2，标签 `v0.1.2`，提交 `a22fd824`，[github.com/radixark/miles](https://github.com/radixark/miles) | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| 采集套件及其 [Mac 运行记录](manuals/sglang-101/capture/out)，录制于 2026-10-16 | 所有包含日志清单的章节 |
| GPU 套件及其[运行记录](manuals/sglang-101/capture/gpu)，于 2026-10-16 至 2026-10-21 录制于一台 NVIDIA L4 节点与一台 DGX Spark（GB10） | 所有包含 GPU 实测的章节 |
| Miles 镜像 `radixark/miles:latest`（Miles 提交 `08752a12`，内含 SGLang 0.5.22.dev46+g7b6993a） | [7.2](#s-sglang-as-an-rl-rollout-engine) |

## 优先级 3：pull request {#s-ref-sources-rank-3-pull-requests}

各 issue 见[故障索引](#s-ref-incident-index)，以下 pull request 则解释了关键设计变更。

| Pull request | 变更内容 | 使用章节 |
|---|---|---|
| [#9241](https://github.com/sgl-project/sglang/pull/9241) | 预热后冻结垃圾回收器 | [1.2](#s-check-that-the-server-is-healthy) |
| [#11210](https://github.com/sgl-project/sglang/pull/11210) | 单线程内基于两条 CUDA 流的重叠调度 | [2.4](#s-the-overlap-scheduler) |
| [#14312](https://github.com/sgl-project/sglang/pull/14312) | 将 `sgl-router` 重命名为 `sgl-model-gateway` | [6.4](#s-sgl-model-gateway) |
| [#23906](https://github.com/sgl-project/sglang/pull/23906) | 将 prefill 图字段移入分阶段配置 | [4.1](#s-forwardmode-and-cuda-graphs) |
| [#29458](https://github.com/sgl-project/sglang/pull/29458) | CUDA 上的可断点 prefill 图 | [4.1](#s-forwardmode-and-cuda-graphs) |
| [#32114](https://github.com/sgl-project/sglang/pull/32114) | 删除 Cutlass MLA、Dual Chunk FlashAttention 与普通 GPTQ CUDA 内核 | [4.2](#s-attention-backend), [4.3](#s-quantization) |
| [#37898](https://github.com/sgl-project/sglang/pull/37898) | 将 20 至 35 GB GPU 的 decode 图上限从 24 提升至 48 | [4.1](#s-forwardmode-and-cuda-graphs) |
| [#35455](https://github.com/sgl-project/sglang/pull/35455) | 加载 compressed-tensors 检查点的 KV 缩放因子，合并于 2026-08-20 | [4.3](#s-quantization) |
| [#40795](https://github.com/sgl-project/sglang/pull/40795) | 删除旧基准测试脚本别名 | [5.1](#s-sglang-benchmark-serving) |
| [#41818](https://github.com/sgl-project/sglang/pull/41818) | 新增 `--attn-dp-size` 并使 `--dp-size` 语义单一 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| [#42285](https://github.com/sgl-project/sglang/pull/42285), [#42286](https://github.com/sgl-project/sglang/pull/42286), [#42287](https://github.com/sgl-project/sglang/pull/42287) | 移除 prefill 图的 torch.compile 路径 | [4.1](#s-forwardmode-and-cuda-graphs) |

## 优先级 4：学术论文 {#s-ref-sources-rank-4-papers}

| 论文 | 使用章节 |
|---|---|
| Zheng 等，《SGLang: Efficient Execution of Structured Language Model Programs》，[arXiv 2312.07104](https://arxiv.org/abs/2312.07104) | [2.2](#s-the-scheduler-loop-and-schedule-policy), [3.1](#s-kv-bytes-per-token-and-the-kv-pool), [3.3](#s-radixcache), [4.5](#s-structured-outputs-with-xgrammar) |
| 源码中引用的尾延迟优化 LRU 策略，[arXiv 2510.15152](https://arxiv.org/abs/2510.15152) | [3.5](#s-eviction-policies-and-hicache) |
| Lee 等，《From Tokens to Layers: Redefining Stall-Free Scheduling for MoE Serving with Layered Prefill》，[arXiv 2510.08055](https://arxiv.org/abs/2510.08055) | [2.2](#s-the-scheduler-loop-and-schedule-policy) |
| Liu、Yu 与 Yang，《When Fancy Eviction Fails: Rethinking Cache Replacement For LLM Prefix Reuse》，[arXiv 2609.28870](https://arxiv.org/abs/2609.28870) | [3.5](#s-eviction-policies-and-hicache) |
| Abramovich 等，《SPEED-Bench: A Unified and Diverse Benchmark for Speculative Decoding》，[arXiv 2604.09557](https://arxiv.org/abs/2604.09557) | [4.4](#s-speculative-decoding), [6.2](#s-moe-serving-deepep-and-eplb) |
| Kumar、Sanghavi 与 Das，《Test-Time Speculation》，[arXiv 2605.09329](https://arxiv.org/abs/2605.09329) | [4.4](#s-speculative-decoding) |
| Agrawal 等，《On Evaluating Performance of LLM Inference Serving Systems》，[arXiv 2507.09019](https://arxiv.org/abs/2507.09019) | [4.4](#s-speculative-decoding) |
| Zhao 等，《CoRun: Padding is Simple and Efficient for Deterministic LLM Inference》，[arXiv 2608.14376](https://arxiv.org/abs/2608.14376) | [4.6](#s-deterministic-inference-and-logprobs) |
| Qin 等，《Vosti: Specifying, Implementing, and Verifying Deterministic LLM Inference》，[arXiv 2609.38981](https://arxiv.org/abs/2609.38981) | [4.6](#s-deterministic-inference-and-logprobs) |
| Patodiya，《Same Request, Different Answer: Quantization Amplifies Cache-Induced Divergence in LLM Serving》，[arXiv 2609.04748](https://arxiv.org/abs/2609.04748) | [4.6](#s-deterministic-inference-and-logprobs) |
| Chandrasekar 与 Kramberger，《Identifying and Mitigating Systemic Measurement Bias in Production LLM Inference Benchmarks》，[arXiv 2605.24217](https://arxiv.org/abs/2605.24217) | [5.1](#s-sglang-benchmark-serving) |
| Li 等，《Revisiting Disaggregated Large Language Model Serving for Performance and Energy Implications》，[arXiv 2601.08833](https://arxiv.org/abs/2601.08833) | [6.3](#s-prefill-decode-disaggregation) |

## 优先级 5：锚定标签对应的 SGLang 文档 {#s-ref-sources-rank-5-sglang-documentation-at-the-tag}

| 文档页面 | 使用章节 |
|---|---|
| `docs/docs/hardware-platforms/apple_metal.mdx` | 卷首说明、[2.1](#s-sglang-serve-and-the-three-processes)、[2.4](#s-the-overlap-scheduler) |
| `docs/docs/advanced_features/hyperparameter_tuning.mdx` | [2.3](#s-admission-and-retraction) |
| `docs/docs/advanced_features/hicache_design.mdx` 与 `radix_eviction_policy.mdx` | [3.5](#s-eviction-policies-and-hicache) |
| `docs/docs/advanced_features/attention_backend.mdx` | [4.2](#s-attention-backend) |
| `docs/docs/advanced_features/quantization.mdx` | [4.3](#s-quantization) |
| `docs/docs/advanced_features/speculative_decoding.mdx` | [4.4](#s-speculative-decoding) |
| `docs/docs/advanced_features/expert_parallelism.mdx` | [6.2](#s-moe-serving-deepep-and-eplb) |
| `docs/docs/advanced_features/pd_disaggregation.mdx` | [6.3](#s-prefill-decode-disaggregation) |
| `docs/docs/get-started/install.mdx` | [7.1](#s-operating-sglang) |
| `docs/docs/advanced_features/sglang_for_rl.mdx` | [7.2](#s-sglang-as-an-rl-rollout-engine) |

## 优先级 6：独立一线工程报告 {#s-ref-sources-rank-6-independent-field-reports}

| 作者 | 报告 | 月份 | 使用章节 |
|---|---|---|---|
| AIMultiple | [Inference engines benchmark](https://aimultiple.com/inference-engines) | 2026-01，回应于 2026-10 | [1.3](#s-what-the-server-does-with-your-request), [5.3](#s-reading-other-peoples-benchmarks) |
| 阿里云 RBG 与 Mooncake 团队 | [A production inference platform with SGLang RBG and Mooncake](https://www.alibabacloud.com/blog/building-a-production-grade-cloud-native-large-model-inference-platform-with-sglang-rbg-%2B-mooncake_602933) | 2026-03 | [3.5](#s-eviction-policies-and-hicache) |
| 蚂蚁集团 | [DeepSeek-R1 on H20 with SGLang, on the LMSYS blog](https://www.lmsys.org/blog/2025-09-26-sglang-ant-group/) | 2025-09 | [4.4](#s-speculative-decoding), [6.1](#s-tp-size-dp-size-and-attn-dp-size), [6.2](#s-moe-serving-deepep-and-eplb), [7.1](#s-operating-sglang) |
| NVIDIA 开发者论坛用户 basbunarhasan | [SGLang with NVFP4 and DSpark on a DGX Spark](https://forums.developer.nvidia.com/t/qwen3-8-27b-at-34-38-tok-s-on-dgx-spark-open-source-one-command-setup-sglang-nvfp4-dspark/380257) | 2026-08 | [3.2](#s-mem-fraction-static-and-startup-sizing) |
| CERIT-SC | [Running LLMs at CERIT-SC](https://blog.cerit.io/blog/run-llm2/) 与[后续文章](https://blog-dev.cerit.io/blog/llm3/) | 2025-10, 2026-04 | [7.1](#s-operating-sglang) |
| Cloudflare | [Smaller, faster, safer models](https://blog.cloudflare.com/smaller-faster-safer-models/) | 2026-08 | [3.1](#s-kv-bytes-per-token-and-the-kv-pool), [4.3](#s-quantization) |
| Crusoe | [MLPerf Inference v6.1 results on AMD MI355X](https://www.crusoe.ai/resources/blog/serving-5-75-million-tokens-per-second-crusoes-mlperf-inference-v6-1-results-on-amd-mi355x) | 2026-09 | [5.3](#s-reading-other-peoples-benchmarks), [6.2](#s-moe-serving-deepep-and-eplb) |
| David Noel Ng | [GH200 benchmarking, part 4](https://dnhkng.github.io/posts/gh200-benchmarking-part-4-dsv4-released/) | 2026-08 | [4.4](#s-speculative-decoding) |
| DeepInfra | [vLLM vs SGLang](https://deepinfra.com/blog/vllm-vs-sglang) | 2026-08 | [5.3](#s-reading-other-peoples-benchmarks) |
| Doubleword | [Fast SGLang starts](https://fergusfinn.com/blog/fast-sglang-starts/) | 2026-04 | [7.1](#s-operating-sglang) |
| dstack | [Benchmarking prefill-decode ratios](https://dstack.ai/blog/benchmarking-pd-ratios/) | 2025-09 | [6.3](#s-prefill-decode-disaggregation) |
| Hazy Research | [Tensor-parallel Llama megakernel](https://hazyresearch.stanford.edu/blog/2025-09-28-tp-llama-main) | 2025-09 | [4.1](#s-forwardmode-and-cuda-graphs) |
| SemiAnalysis InferenceX | [GLM-5 FP8 on MI355X](https://inferencex.semianalysis.com/blog/mi355x-glm5-fp8-sglang-40-cheaper-than-b200)、[DeepSeek-V4-Pro on MI355X in 26 days](https://inferencex.semianalysis.com/blog/mi355x-deepseek-v4-pro-sglang-110x-in-26-days) 与 [GLM-5 NVFP4 on B200](https://inferencex.semianalysis.com/blog/b200-glm5-nvfp4-vs-h200-fp8-3-6x-perf-per-dollar) | 2026-05 | [4.1](#s-forwardmode-and-cuda-graphs), [5.3](#s-reading-other-peoples-benchmarks) |
| Jarvislabs | [SGLang vs vLLM on H100](https://jarvislabs.ai/blog/vllm-sglang-trtllm-comparison) | 2026-05 | [4.1](#s-forwardmode-and-cuda-graphs), [5.3](#s-reading-other-peoples-benchmarks) |
| Jarvislabs | [Managed endpoints](https://jarvislabs.ai/blog/managed-endpoints) | 2026-08 | [3.4](#s-prefix-friendly-prompts), [6.4](#s-sgl-model-gateway) |
| joshua8.ai | [LLM inference benchmark](https://joshua8.ai/llm-inference-benchmark/) | 2026-01 | [4.1](#s-forwardmode-and-cuda-graphs), [4.3](#s-quantization), [5.3](#s-reading-other-peoples-benchmarks) |
| LinkedIn 工程团队 | [Scaling LLM-based ranking systems with SGLang at LinkedIn](https://www.linkedin.com/blog/engineering/ai/scaling-llm-based-ranking-systems-with-sglang-at-linkedin) | 2026-02 | [1.2](#s-check-that-the-server-is-healthy), [2.1](#s-sglang-serve-and-the-three-processes), [7.1](#s-operating-sglang) |
| Luca Lowndes | [SGLang optimisations](https://luca.lowndes.net/blog/sglang-optimisations) | 2025-11 | [6.1](#s-tp-size-dp-size-and-attn-dp-size) |
| Modal | [LLM almanac](https://modal.com/llm-almanac/summary) | 2025-06 | [5.3](#s-reading-other-peoples-benchmarks) |
| Novita AI | [SGLang with GLM MoE models, on Hugging Face](https://huggingface.co/blog/novita/sglang-glm4-moe) | 2026-01 | [6.3](#s-prefill-decode-disaggregation) |
| Pivot News | [A summary of a mixed Blackwell benchmark](https://pivotnews.ai/build/benchmarking-vllm-vs-sglang-vs-llama-cpp-on-a-mixed-blackwel) | 2026-05 | [4.3](#s-quantization), [5.3](#s-reading-other-peoples-benchmarks) |
| RunPod | [When to choose SGLang over vLLM](https://runpod.ghost.io/when-to-choose-sglang-over-vllm-multi-turn-conversations-and-kv-cache-reuse/) | 2025-06 | [3.3](#s-radixcache), [5.3](#s-reading-other-peoples-benchmarks) |
| SemiAnalysis | [InferenceMAX](https://newsletter.semianalysis.com/p/inferencemax-open-source-inference) | 2025-10 | [5.3](#s-reading-other-peoples-benchmarks) |
| Spheron | [vLLM vs TensorRT-LLM vs SGLang](https://www.spheron.network/blog/vllm-vs-tensorrt-llm-vs-sglang-benchmarks/) | 2026 | [5.3](#s-reading-other-peoples-benchmarks) |
| Steve Rawlinson | [vLLM vs SGLang on dual H100](https://rawlinson.ca/articles/vllm-vs-sglang-performance-benchmark-h100) | 2025-12 | [3.2](#s-mem-fraction-static-and-startup-sizing), [5.3](#s-reading-other-peoples-benchmarks) |
| Thinking Machines | [Defeating nondeterminism in LLM inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) | 2025-09 | [4.6](#s-deterministic-inference-and-logprobs) |
| Varad More | [Inference engine benchmark system](https://github.com/varad-more/inference-engine-benchmark-system) | 2026-04 | [3.3](#s-radixcache), [4.2](#s-attention-backend), [4.5](#s-structured-outputs-with-xgrammar), [5.3](#s-reading-other-peoples-benchmarks) |
| vLLM 社区 | [Discussion #17221](https://github.com/vllm-project/vllm/discussions/17221) | 2025-04 | [5.3](#s-reading-other-peoples-benchmarks) |

## 优先级 7：SGLang 团队与厂商报告 {#s-ref-sources-rank-7-sglang-team-and-vendor-reports}

| 作者 | 报告 | 月份 | 使用章节 |
|---|---|---|---|
| vLLM 团队 | [The state of FP8 KV cache and attention quantization in vLLM](https://vllm.ai/blog/2026-04-22-fp8-kvcache) | 2026-04 | [4.3](#s-quantization) |
| LMSYS | [SGLang with Llama 3](https://www.lmsys.org/blog/2024-07-25-sglang-llama3/) | 2024-07 | [5.3](#s-reading-other-peoples-benchmarks) |
| LMSYS | [SGLang v0.4: zero-overhead batch scheduler](https://lmsys.org/blog/2024-12-04-sglang-v0-4/) | 2024-12 | [2.4](#s-the-overlap-scheduler), [6.1](#s-tp-size-dp-size-and-attn-dp-size), [6.4](#s-sgl-model-gateway) |
| LMSYS | [DeepSeek with PD disaggregation and large-scale EP on 96 H100 GPUs](https://lmsys.org/blog/2025-05-05-large-scale-ep/) | 2025-05 | [6.2](#s-moe-serving-deepep-and-eplb), [6.3](#s-prefill-decode-disaggregation) |
| Mooncake 团队（发布于 LMSYS 博客） | [Kimi K2 with large-scale EP](https://www.lmsys.org/blog/2025-07-20-k2-large-scale-ep/) | 2025-07 | [6.3](#s-prefill-decode-disaggregation) |
| LMSYS | [SGLang HiCache](https://lmsys.org/blog/2025-09-10-sglang-hicache/) | 2025-09 | [3.5](#s-eviction-policies-and-hicache) |
| SGLang | [v0.5.21 release notes](https://github.com/sgl-project/sglang/releases/tag/v0.5.21) | 2026-10 | [3.5](#s-eviction-policies-and-hicache) |
| Google Cloud | [EAGLE-3 on Vertex AI](https://docs.cloud.google.com/gemini-enterprise-agent-platform/blog/posts/from-research-to-production-accelerate-oss-llm-with-eagle-3-on-vertex) | 2025-11 | [4.4](#s-speculative-decoding) |
| Modal 与 Decagon | [Decagon case study](https://frontend.modal.com/blog/decagon-case-study) | 2025-11 | [4.4](#s-speculative-decoding) |
| LMSYS 与 RadixArk | [Miles](https://www.lmsys.org/blog/2025-11-19-miles/) | 2025-11 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| RadixArk | [Miles v0.1](https://www.lmsys.org/blog/2026-08-18-miles-v0-1/) | 2026-08 | [7.2](#s-sglang-as-an-rl-rollout-engine) |
| Miles 团队 | `docs/advanced/p2p-weight-transfer.md`（基于 Miles v0.1.2） | 2026-10 | [7.2](#s-sglang-as-an-rl-rollout-engine) |

Sources: front.md；sections/ 下各文件的 Sources 行及引用标注。
