---
id: pick-a-4-bit-format
title: 为 24 GB 显存上的 14B 模型选择 4-bit 格式
card: gpu-memory-quantization
kind: tradeoff
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [screen, design-review]
tags: [quantization, awq, gptq, bitsandbytes, gguf]
minutes: 10
lessons: [phases/17-infrastructure-and-production/09-production-quantization, phases/10-llms-from-scratch/11-quantization]
manuals: [vllm-101#s-fit-a-bigger-model-with-fp8-weights]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
---

一个 14B 模型必须运行在 24 GB 显卡上，而在 FP8 下无法留出可用的 KV 缓存池。备选方案包括 AWQ、GPTQ、compressed-tensors 格式的检查点、加载时用 bitsandbytes 量化，以及 GGUF 文件。你该如何选择，手册对它们各自实测了哪些结果？

## Short answer

优先选择已发布的 4-bit 检查点而不是在加载时动态量化，并根据推理引擎与业务负载决定具体格式。在 GPU 服务器上，使用 Marlin 内核的 AWQ 是默认首选；若还要在基座模型上同时服务多个 LoRA 适配器则选 GPTQ；GGUF 仅适用于 CPU 或边缘端部署，因为它的内核并非为 GPU 设计。手册在 L4 上启动 AWQ 版 Qwen3-14B 时权重占 9.44 GiB、缓存池达 36,272 个词元，用 bitsandbytes 加载 Qwen3-1.7B 占 1.33 GiB（对比 BF16 的 3.22 GiB，约为 41%），而通过文档标注为实验性的插件也加载了一个 0.55 GiB 的 GGUF 文件。

## Full answer

### vLLM 支持读取的格式

| 格式 | 存储内容 | 0.31.0 版本说明 |
|---|---|---|
| AWQ 与 GPTQ | 4-bit 权重，16-bit 计算 | 支持 Turing 及以上架构 GPU，在 Ampere、Ada 和 Hopper 上使用高速 Marlin 内核 |
| compressed-tensors W4A16 或 W8A8 | 4-bit 或 8-bit 权重，由 LLM Compressor 库生成 | vLLM 项目推荐使用该库制作自定义检查点 |
| bitsandbytes | 4-bit 权重，在服务端加载模型时生成 | 需要单独安装 `vllm-bnb-plugin` 包，再对未量化模型传入 `--quantization bitsandbytes` |
| GGUF | llama.cpp 文件格式 | 需要单独安装 `vllm-gguf-plugin` 包，文档明确称之为实验性支持 |

对于已发布的量化检查点，无需传入量化参数；vLLM 会直接从检查点配置中读取量化方法。

### 手册中的启动实测

- **AWQ：** 在 L4 上不带量化参数运行 `vllm serve Qwen/Qwen3-14B-AWQ --max-model-len 8192`。日志显示 `quantization=auto_awq` 并启用了 Marlin 内核。权重占用 9.44 GiB，缓存池容纳 36,272 个词元。该次未测量速度与准确率。
- **bitsandbytes：** 未装插件时服务端报错 `Unknown quantization method: bitsandbytes` 并终止。装好插件后，Qwen3-1.7B 权重加载占用 1.33 GiB（对比 BF16 的 3.22 GiB，占比 41%），缓存池从 92,960 个词元增至 108,512 个词元。这 41% 包含了仍保持 16-bit 的词嵌入层和输出层，因此在更大模型上所占比例会有所不同。
- **GGUF：** 安装插件后，一个 4-bit 的 Qwen3-0.6B 文件加载了 0.55 GiB 权重，聊天请求返回 HTTP 200。

由于节点上的第二张 GPU 在这几次启动期间处于降频状态，手册未给出速度数据，也未测量后两种小格式的准确率。

### 课程中的选型指南

- CPU 或边缘端服务：选择 GGUF，生产环境默认选用中等 4-bit 变体。GGUF 是一种把多种量化变体打包在一起的文件格式，首尾层保留更高精度，在最快的 CPU 引擎 llama.cpp 中运行效果最好。课程实测在 vLLM 中运行 7B 模型只有约每秒 93 个词元，因为该格式并非面向 GPU 内核设计。
- 常规对话、无适配器的 GPU 服务：选择 AWQ。它在量化过程中保护最显著的权重；配合 Marlin 内核在 7B 模型上达到约每秒 741 个词元，拥有 4-bit 格式中最好的代码准确率，相比朴素内核提速 10.9 倍。
- 单基座挂多 LoRA 适配器的 GPU 服务：选择带 Marlin 内核的 GPTQ，在 7B 模型上约每秒 712 个词元，比无 Marlin 快 2.6 倍，因为截至 2026 年初它在 vLLM 中支持 LoRA，而微缩放（Microscaling）4-bit 格式尚不支持。
- 推理密集型任务：选择 FP8 并接受更高的显存开销；课程指出 AWQ 在数学推理上会损失数个百分点。

### 两个常见陷阱

校准集必须与业务领域匹配：AWQ 和 GPTQ 会通过一次校准前向传播来挑选需要保护的权重，使用通用网页文本校准会让它们在代码、医疗或法律场景下保护错权重。务必用数百个同领域样本校准，并在评测集上验证。此外，KV 缓存独立于权重之外：70B 模型在 4-bit 下权重约 35 GB，而在 128 并发、2k 上下文下其缓存还要额外占用近 20 GB。

### 准确率注意事项

4-bit 模型的准确率损失可能大于 FP8 模型，具体幅度取决于模型与方法。手册仅在 FP8 上运行了 GSM8K 评测，未在 4-bit 格式上测试。上线前务必用自己的提示词测试候选格式，若结果存在争议，对每个候选跑一次 1,000 样本的评测。

## Follow-ups

- **Level 2:** 为什么优先选已发布的检查点，而不是在加载时用 bitsandbytes 量化？ Expected: 加载时量化不仅增加启动耗时，而且产出的检查点未经充分评测；已发布的检查点方法明确、通常附带公开准确率，且 vLLM 无需额外参数即可从配置自动识别。
- **Level 3:** bitsandbytes 在 1.7B 模型上压缩到了 41%，14B 模型也会有完全相同的压缩比吗？ Expected: 不会完全相同；这 41% 包含了保留在 16-bit 的词嵌入层与输出层，在大模型中这两层占总权重的比例更小，因此节省比例会发生变化。
- **Level 3:** 需要在 4-bit 基座模型上挂载 LoRA 适配器，选哪种格式？ Expected: 选用带 Marlin 内核的 GPTQ，因为它在 vLLM 中支持 LoRA 适配器，而微缩放 4-bit 格式在 2026 年初还不支持。
- **Level 4:** 一个领域模型在用通用网页文本做 AWQ 校准后在自有评测集上掉了几个百分点，原因是什么，怎么解决？ Expected: AWQ 会根据校准集挑选重点保护的权重，通用文本会导致它保护错了与目标领域无关的权重；应用数百个同领域样本重新校准并在评测集验证后再发布。

## Wrong answers

- "GGUF 最流行，所以在 GPU 服务器上也用它。" 它是 CPU 与边缘端默认格式；在 vLLM 中不仅依赖实验性插件，内核也非为 GPU 设计，课程中 7B 模型实测速度仅约每秒 93 个词元。
- "加载时直接加上 bitsandbytes 参数就行，只需要一个开关。" 缺少插件时服务端会报未知量化方法而直接退出，且结果是一个未经评测的量化版本；应选用已发布的 AWQ 或 GPTQ 检查点并做测试。
- "4-bit 的精度损失和 FP8 一样小。" 4-bit 损失可能更大，且取决于具体模型与方法；课程显示 AWQ 在数学任务上会掉落几个百分点，必须自行验证。
- "任何模型用这种方式都能把显存降到 41%。" 实测的 41% 仅针对单个包含 16-bit 嵌入层和输出层的小模型；大模型比例会改变，且 KV 缓存并不在权重之内。

## Taught in

[用 FP8 权重装下更大模型](../../../manuals/vllm-101/sections/2-5-fit-a-bigger-model-with-fp8-weights.md)列出了各格式及三次启动测试，而[生产环境量化](../../../phases/17-infrastructure-and-production/09-production-quantization/docs/en.md)和[量化原理课](../../../phases/10-llms-from-scratch/11-quantization/docs/en.md)给出了选型指南。
