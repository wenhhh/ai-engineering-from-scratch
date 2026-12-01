# 用 FP8 KV 缓存容纳更多用户

> FP8 KV cache 能让可容纳的 token 数翻倍；不过在 L4 上，它还会悄悄切换注意力后端而不报任何警告。

你的服务器因为 KV cache 打满而开始排队。学完本节后，你将能够把 KV 缓冲池容量翻倍，并核验它在速度与精度上的代价。

**我们的实测结果：** 在 L4 上第一次开启 FP8 时启动失败，改用 Triton 后端后恢复正常；在缓冲池大小固定不变的情况下，单用户每 token 生成速度提升了 2.3%。

## 开启 FP8 KV 缓存 {#s-fit-more-users-with-an-fp8-kv-cache-turn-it-on}

KV cache 为每一层、每一个注意力头、每一个 token 存储键与值两个张量。默认情况下，vLLM 按模型自身的数据类型存储它们（对于 `Qwen/Qwen3-8B` 是 BF16，即每个数值占 2 字节）。开启 FP8 后，每个数值只占 1 字节：

```bash
vllm serve Qwen/Qwen3-8B --kv-cache-dtype fp8
```

模型权重仍然保持 BF16 不变，改动的只有 KV cache。

## 算清它能换来多少容量 {#s-fit-more-users-with-an-fp8-kv-cache-count-what-it-gives-you}

套用[选卡前先算清显存](#s-count-the-memory-before-you-pick-a-gpu)一节中的公式，将每值字节数改为 1 字节。对 `Qwen/Qwen3-8B` 而言，一个 token 在 BF16 下需要 144 KiB，而在 FP8 下只需 72 KiB。

```figure
id: fig-2-4
kind: chart
title: 每 GiB 显存容纳的 KV token 数
claim: 对于 Qwen3-8B，1 GiB KV cache 在 BF16 下可存约 7,300 个 token，在 FP8 下可存约 14,600 个 token。
caption: 数值由每 token 字节数计算得出，并非实测运行数据。来自 Qwen/Qwen3-8B 模型配置。
```

同样大小的显存现在可以存下两倍的 token。这意味着在相同上下文长度下能多服务一倍的用户，或者允许每位用户使用两倍长的上下文。

## 修复 L4 上的启动报错 {#s-fit-more-users-with-an-fp8-kv-cache-fix-the-start-on-an-l4}

在我们的 L4 上，首次加上 `--kv-cache-dtype fp8` 时启动直接失败了。根因出在注意力后端的选择顺序上：

1. vLLM 在 L4 上优先尝试 FlashAttention。
2. vLLM 0.31.0 中的 FlashAttention 仅支持在 Hopper 与 Blackwell 数据中心 GPU 上读取 FP8 KV cache；L4 属于 Ada 架构（SM 8.9）。
3. 于是 vLLM 自动退到候选列表里的下一个后端 FlashInfer。
4. FlashInfer 会在首次启动时现场编译内核；在我们的节点上，这次编译失败了。

```listing
title: L4 上 FlashInfer 编译失败日志
source: capture/gpu/incidents/l4-vllm-kv-fp8-flashinfer-attention-jit.txt
lang: text
note: 2026-10-22 启用 FP8 的启动日志。vLLM 从两个可用后端中选了 FlashInfer，但由于系统中的 CUDA 编译器与 CUDA 头文件版本不一致，FP8 prefill 内核编译失败。
---
(EngineCore pid=814129) INFO 10-22 09:11:03 [cuda.py:526] Using FLASHINFER attention backend out of potential backends: ['FLASHINFER', 'TRITON_ATTN'].
(EngineCore pid=814129) ERROR 10-22 09:11:53 [core.py:1433] /data/vllm/.venv/lib/python3.12/site-packages/flashinfer/data/cccl/libcudacxx/include/cuda/std/__cccl/cuda_toolkit.h:41:8: error: #error "CUDA compiler and CUDA toolkit headers are incompatible, please check your include paths"
RuntimeError: Engine core initialization failed. See root cause above. Failed core proc(s): {}
```

同一台节点上，FlashInfer 采样器也存在完全相同的编译失败问题。因此我们的压测脚本在启动 vLLM 时统一附带 `VLLM_USE_FLASHINFER_SAMPLER=0`。

直接选用 Triton 后端即可：它原生支持读取 FP8 KV cache，且不依赖 FlashInfer 的现场编译。同时像我们的压测脚本那样禁用 FlashInfer 采样器：

```bash
VLLM_USE_FLASHINFER_SAMPLER=0 vllm serve Qwen/Qwen3-8B --kv-cache-dtype fp8 --attention-backend TRITON_ATTN
```

[注意力后端选择页](#s-change-the-attention-backend-only-for-a-reason)详细解释了 vLLM 选择后端的优先级逻辑。

## 查看我们的实测对比 {#s-fit-more-users-with-an-fp8-kv-cache-see-what-our-run-shows}

**我们实测了** `Qwen/Qwen3-8B` 在 L4 上使用 Triton 后端的 FP8 KV cache 与默认 BF16 配置的差异，测试日期为 2026-10-22。两组均运行于[降频会话](#l4-sessions)中，分别测试了 1 并发与 32 并发用户。

两组测试都将缓冲池固定在 24,096 个 token（即上文的[固定缓冲池](#s-count-the-memory-before-you-pick-a-gpu)做法）。因此这组对比测试的并不是扩容后的缓冲池，而只是单纯的速度变化。

| 并发用户数（L4 降频会话） | 中位 TPOT（BF16 / FP8） | 输出 tok/s（BF16 / FP8） | 中位 SM 时钟频率（BF16 / FP8） | 随机种子数（BF16 / FP8） |
|---|---|---|---|---|
| 1 | 104.1 / 101.8 ms | 10.59 / 10.75 | 210 / 210 MHz | 3 / 2 |
| 32 | 142.7 / 138.0 ms | 186.68 / 192.00 | 450 / 480 MHz | 3 / 2 |

在单用户下，两者的时钟频率完全相同，FP8 每 token 生成速度快了 2.3%，且不同种子的分布区间互不重叠。但在 32 用户下，种子的结果区间相互重叠，且 FP8 组的 SM 时钟频率更高，因此我们在 32 用户下不宣称存在速度提升。

注意这里同时改变了两个变量：KV 数据类型与注意力后端。仅凭这张表无法拆出究竟是哪一项带来了提速；此外测试期间 GPU 处于降频状态，应看相对比例而非绝对耗时。

## 核查精度影响 {#s-fit-more-users-with-an-fp8-kv-cache-check-the-accuracy}

2026-10-23，我们在 L4 上跑了 GSM8K 前 500 道题的 8-shot 贪心解码评测。Qwen3-8B 本身不带 KV 量化缩放因子（scale），因此 FP8 KV 测试使用的是默认缩放因子 1.0，后端同样采用上文的 Triton。

```listing
title: Qwen3-8B 在 vLLM 0.31.0 上的 GSM8K 精度评测（500 题，8-shot）
source: capture/gpu/out-l4/gsm8k-fp8-accuracy.txt
lang: text
note: 仅保留 vLLM 各行，同一文件中的 SGLang 对照行已省略。
---
engine   config                     correct   accuracy   Wilson 95% interval
…
vLLM     BF16                       459/500   91.8%      89.1 to 93.9
vLLM     FP8 weights                453/500   90.6%      87.7 to 92.9
vLLM     FP8 KV cache               454/500   90.8%      87.9 to 93.0
vLLM     FP8 weights + FP8 KV       453/500   90.6%      87.7 to 92.9
```

所有配置的 95% 置信区间都与 BF16 重叠，因此这轮测试未观测到显著差异；但在 500 题样本量下，也不能排除存在几个百分点的微弱下降。这只是一个模型在一个基准上的结果，上线前务必在自己的模型与业务任务上跑一遍验证。采用不同注意力布局的模型可能会有更大的精度波动。

vLLM 官方博客在 2026 年 4 月发布了一篇由 AWS 与 Red Hat 作者撰写的文章《The State of FP8 KV-Cache and Attention Quantization in vLLM》，专门测试了未校准（uncalibrated）的 FP8 KV cache。他们的测试显示，多数模型能保持与 BF16 接近的水平，但也有例外——文中点名使用了 FlashMLA 后端的 Kimi-K2.5 在未校准缩放因子下表现不佳。这些外部结论我们未亲自复测。

### 确认缩放因子是否真正加载 {#s-fit-more-users-with-an-fp8-kv-cache-check-that-your-scales-load}

即使模型检查点里自带了经过校准的缩放因子，vLLM 也未必总能正确加载它们。在 0.31.0 版本下，Issue 54623 报告 Qwen3.5 系列模型从未真正加载其 KV 缩放因子；Issue 60333 则报告某 MTP 草稿模型加载器存在同样问题。两个 Issue 目前均处于开启状态。

首先检查权重检查点里是否包含缩放因子。在 Hugging Face 缓存目录的权重索引文件中搜索以 `k_scale` 或 `v_scale` 结尾的张量名称（把模型目录名替换为你自己的模型）：

```bash
grep -oE '"[^"]*(k|v)_scale"' ~/.cache/huggingface/hub/models--Qwen--Qwen3-8B/snapshots/*/model.safetensors.index.json | head
```

如果没有任何输出，说明该检查点本身不包含缩放因子。

单文件权重检查点没有索引文件，可以用 `safetensors` Python 包直接列出所有张量名称来排查。

接着查看启动日志。如果看到 `Using KV cache scaling factor 1.0` 这条警告，说明 vLLM 正在使用默认缩放因子 1.0。若检查点明明自带了缩放因子而日志仍出现这条警告，就意味着加载器把它们丢弃了。

最后，上生产前务必用你自己的业务提示词分别在开启和关闭 FP8 下跑一遍，直接比对生成结果。

## 0.31.0 之后的演进 {#s-fit-more-users-with-an-fp8-kv-cache-know-what-changed-after-0-31-0}

0.32.0 版本为 SM 8.x 与 SM 12.x 架构 GPU（包括 L4 与 GB10）新增了 NVFP4 KV cache，每 token 占用的字节数比 FP8 更少。我们尚未测试该特性。

```takeaways
- 更改 KV 数据类型后，务必查看启动日志中的注意力后端一行。
- 如果 FlashInfer 编译失败，启动时加上 --attention-backend TRITON_ATTN。
- 检查日志中是否出现 scale 1.0 警告，并在自己的真实提示词上验证生成质量。
```

Sources: capture/gpu/summary/l4.json (load.vllm-fast-b, load.vllm-kv-fp8-triton), capture/gpu/incidents/l4-vllm-kv-fp8-flashinfer-attention-jit.txt, capture/gpu/incidents/l4-vllm-flashinfer-jit.txt, vLLM v0.31.0 源码 (vllm/platforms/cuda.py, vllm/v1/attention/backends/fa_utils.py, vllm/v1/attention/backends/triton_attn.py), vLLM v0.31.0 官方文档 (docs/features/quantization/quantized_kvcache.md), vLLM 官方博客文章 The State of FP8 KV-Cache and Attention Quantization in vLLM (2026-04-22), vLLM issues 54623 与 60333, v0.32.0 发布说明 (NVFP4 KV cache), capture/gpu/out-l4/gsm8k-fp8-accuracy.txt.
