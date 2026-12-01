# 用 FP8 权重部署更大的模型

> FP8 权重量化能为 KV cache 腾出更多显存，而推理速度是否提升则取决于你的 GPU 硬件是否支持原生 FP8 运算。

模型能装进显存了，但留给 KV 缓冲池的空间太小。学完本节后，你将能在相同显存预算下权衡选择 BF16 还是 FP8 检查点。

**我们的实测结果：** 在锁频的 L4 上，缓冲池相同时，32 并发下 FP8 检查点的输出吞吐比 BF16 高出 36%。

## 选择现成的量化检查点 {#s-fit-a-bigger-model-with-fp8-weights-pick-a-checkpoint}

FP8 检查点把绝大部分权重从 2 字节压缩到 1 字节。许多模型发布方都会在 BF16 原版模型旁同步提供 FP8 版本。以 `Qwen/Qwen3-8B` 为例，对应的 FP8 检查点就是 `Qwen/Qwen3-8B-FP8`，启动方式与普通模型完全相同：

```bash
vllm serve Qwen/Qwen3-8B-FP8
```

vLLM 会自动从检查点配置中读取量化信息，无需额外参数。如果某个模型没有现成的 FP8 检查点，vLLM 也支持在加载 BF16 模型时通过 `--quantization fp8_per_tensor` 执行在线量化；这条路径我们尚未实测。

## 了解你的 GPU 实际执行哪种计算 {#s-fit-a-bigger-model-with-fp8-weights-know-what-your-gpu-runs}

L4 属于 Ada 架构（SM 8.9），具备原生 FP8 矩阵计算单元，因此 vLLM 可以直接用 FP8 跑矩阵乘法，在节省显存的同时往往还能提速。

早于 Ada 的 GPU（例如 A100）没有原生 FP8 计算单元。在这类卡上，vLLM 会以 FP8 存放权重，但在运行时走纯权重量化（weight-only）内核；你能享受到显存节省，但不要期待太大的速度提升。我们尚未在这类卡上做过实测。

## 计算它释放了多少显存 {#s-fit-a-bigger-model-with-fp8-weights-count-the-memory-it-frees}

改用 FP8 后，权重占用接近减半，vLLM 会把省下来的显存全部分给 KV 缓冲池。对于 `Qwen/Qwen3-8B`，正如[用 FP8 KV 缓存容纳更多用户](#s-fit-more-users-with-an-fp8-kv-cache)所示，每多出 1 GiB KV 缓冲池在 BF16 KV 下就能多存约 7,300 个 token。

在我们的速度对比测试中，为了保证两者的缓冲池空间一致，我们使用了[固定缓冲池](#s-count-the-memory-before-you-pick-a-gpu)将其锁在 24,096 个 token。因此这组运行测试并未展示扩容后的缓冲池效果；空间增长本身是字节换算的必然结果，无需单独跑一次压测来证明。

## 查看我们的实测对比 {#s-fit-a-bigger-model-with-fp8-weights-see-what-our-runs-show}

**我们实测了** `Qwen/Qwen3-8B-FP8` 与 `Qwen/Qwen3-8B` 在 L4 上的对比，测试日期为 2026-10-22，运行在[锁定为 900 MHz 的会话](#l4-sessions)中，分别测试了 1 并发与 32 并发，每组跑两个随机种子。

```figure
id: fig-2-5
kind: chart
title: 32 并发下 FP8 权重与 BF16 对比
claim: 在锁频且 KV 缓冲池大小相同的情况下，32 并发时 FP8 权重的输出吞吐达到每秒 284.7 个 token，而 BF16 为 208.8。
caption: 每根柱子代表两个随机种子的中位值；BF16 组的中位时钟频率为 881 MHz，FP8 组为 900 MHz。来自 capture/gpu/summary/l4.json。
```

| 并发用户数（L4 锁频会话） | 中位 TPOT（BF16 / FP8） | 输出 tok/s（BF16 / FP8） | 中位 SM 时钟频率（BF16 / FP8） |
|---|---|---|---|
| 32 | 119.9 / 83.8 ms | 208.8 / 284.7 | 881 / 900 MHz |
| 1 | 不做对比 / 35.3 ms | 不做对比 / 25.4 | 210 / 900 MHz |

在 32 并发下，FP8 带来了 36% 的总吞吐提升，同时把单 token 生成耗时缩短了 30%，且两项指标的随机种子区间均无重叠。BF16 组的中位频率大约低 2%，远不足以解释如此大的性能差距。

而在单用户下，BF16 组因 GPU 触发温控降频跌到了 210 MHz（低于锁定频率），因此我们在 1 并发下不做横向对比。

## 使用 4-bit 或 8-bit 整数检查点 {#s-fit-a-bigger-model-with-fp8-weights-use-a-4-bit-or-8-bit-integer-checkpoint}

FP8 让权重体积减半，而 4-bit 检查点把大部分权重压缩到大约半个字节，因此同一张卡可以塞下参数量翻倍的模型。在 L4 这类 24 GB 显存的 GPU 上，4-bit 量化是部署 14B 模型的常用手段。

vLLM 0.31.0 能直接从检查点配置识别这些格式，使用公开发布的量化检查点时通常无需额外参数：

| 格式 | 存储内容 | 0.31.0 版本说明 |
|---|---|---|
| AWQ 与 GPTQ | 4-bit 权重，16-bit 计算 | Turing 及以上 GPU 可运行，在 Ampere、Ada 与 Hopper 上走高速 Marlin 内核 |
| compressed-tensors W4A16 或 W8A8 | 4-bit 或 8-bit 权重，通过 LLM Compressor 库生成 | vLLM 官方推荐使用该库自行制作量化检查点 |
| bitsandbytes | 4-bit 权重，在服务器加载模型时现场量化 | 需额外安装 `vllm-bnb-plugin` 包，对未量化模型需显式传入 `--quantization bitsandbytes` |
| GGUF | llama.cpp 文件格式 | 需额外安装 `vllm-gguf-plugin` 包，vLLM 文档将其标注为实验性支持 |

例如，Qwen 官方发布了 Qwen3-14B 的 4-bit AWQ 检查点：

```bash
vllm serve Qwen/Qwen3-14B-AWQ --max-model-len 8192
```

我们在 L4 上未加任何 `--quantization` 标志启动过一次这个 AWQ 检查点。日志显示 `quantization=auto_awq` 并启用了 Marlin 内核，权重占用 9.44 GiB，KV 缓冲池容纳了 36,272 个 token。我们未测它的生成速度与精度。

2026-10-23，我们还在 L4 节点的第二张共享 GPU 上试跑了另外两种格式（该卡处于降频状态，因此不提供速度数据）：

- **bitsandbytes。** 未安装插件时，传入 `--quantization bitsandbytes` 会在启动时报错 `Unknown quantization method: bitsandbytes`。先安装插件（uv 路径执行 `uv pip install vllm-bnb-plugin`，pip 路径执行 `pip install vllm-bnb-plugin`）。装好后加载 `Qwen/Qwen3-1.7B` 仅占用了 1.33 GiB 显存（BF16 下为 3.22 GiB，相当于 41%），KV 缓冲池从 92,960 个 token 增长到 108,512 个 token。
- **GGUF。** 安装插件后，运行 `vllm serve unsloth/Qwen3-0.6B-GGUF:Q4_K_M --tokenizer Qwen/Qwen3-0.6B` 加载了 0.55 GiB 权重，且聊天请求正常返回 HTTP 200。

上述 41% 的比例是在小模型上测得的，其中包含了保持 16-bit 的词嵌入层与输出层，因此换到更大模型时比例会有所不同。这两种格式的精度我们均未实测。

4-bit 模型的精度损失通常比 FP8 更大，且具体损失取决于模型本身与量化方法。请务必用自己的提示词对两种格式做实测对比。

## 核查精度影响 {#s-fit-a-bigger-model-with-fp8-weights-check-the-accuracy}

2026-10-23，我们在 L4 上用 `Qwen/Qwen3-8B` 和 `Qwen/Qwen3-8B-FP8` 跑了 GSM8K 前 500 道题（8-shot 贪心解码）：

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

FP8 权重得分低 1.2 个百分点，但两者的 95% 置信区间彼此重叠。因此这次测试无法证明存在显著精度下降，也无法排除有几个百分点的轻微损耗。这仅代表一个模型在一个数据集上的表现；上线前请用你自己的提示词分别跑通两个版本并对比结果。4-bit 格式我们未跑这项精度评测。

```takeaways
- 优先部署模型方发布的现成 FP8 检查点，无需额外标志。
- 当 FP8 依然装不下模型时，改用 4-bit 检查点。
- 上线生产前，用真实业务提示词对比测试输出质量。
```

Sources: capture/gpu/summary/l4.json (load.vllm-lock-b, load.vllm-lock-fp8), vLLM v0.31.0 源码 (vllm/model_executor/layers/quantization/fp8.py), vLLM v0.31.0 官方文档 (docs/features/quantization/online.md, docs/features/quantization/README.md, docs/features/quantization/auto_awq.md, docs/features/quantization/gptqmodel.md, docs/features/quantization/bnb.md, docs/features/quantization/gguf.md, docs/features/quantization/llm_compressor/), capture/gpu/out-l4/livecheck-2026-10-22.txt, capture/gpu/out-l4/livecheck-2026-10-23.txt, vLLM v0.31.0 官方文档 (docs/features/quantization/bnb.md), capture/gpu/out-l4/gsm8k-fp8-accuracy.txt.
