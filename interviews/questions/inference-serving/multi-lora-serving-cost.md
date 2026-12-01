---
id: multi-lora-serving-cost
title: 单台服务器挂多个 LoRA 适配器的开销
card: inference-serving
kind: design
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [system-design, screen]
tags: [lora, adapters, max-loras, prefix-cache, cuda-graphs]
minutes: 8
lessons: [phases/17-infrastructure-and-production/09-production-quantization]
manuals: [vllm-101#s-serve-many-fine-tunes-with-multi-lora, sglang-101#s-prefix-friendly-prompts]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
---

你有二十个基于同一个基础模型的微调版本，每一个都是一个 LoRA 适配器，现在你想用一台 vLLM 服务器同时提供服务。你需要配置哪些参数、是什么决定了成本，以及开启 LoRA 后服务器内部还有哪些地方会发生变化？

## Short answer

启动时用 `--enable-lora` 打开 LoRA 支持，用 `--lora-modules` 命名各个适配器，并让每个请求在 `model` 字段中指定所需的适配器。决定成本的主要是三个上限：`--max-loras`（默认为 1，限制单批能同时运行的适配器数量）、`--max-lora-rank`（默认为 16，按最大秩预留显存）以及 `--max-cpu-loras`（缓存在 CPU 内存中随时待命加载的适配器数）。LoRA 还会改变前缀缓存与 CUDA 图：适配器是每个缓存块键的一部分，因此不同适配器之间绝不会共享缓存块；同时每个适配器还会增加额外的 CUDA 图，使启动更慢并占用更多显存。

## Full answer

### 启动方式

```bash
vllm serve Qwen/Qwen3-8B \
  --enable-lora \
  --lora-modules support=/adapters/support legal=/adapters/legal \
  --max-loras 4 --max-lora-rank 64
```

每个路径指向一个 PEFT 格式目录，里面包含大多数训练库导出的 `adapter_config.json` 以及 `adapter_model.safetensors`（或 `adapter_model.bin`）权重文件。请求通过在 `model` 字段传入适配器名称来选型，`/v1/models` 会同时列出基础模型和各个适配器。指向不同适配器的请求可以在同一个批次中混跑。手册使用 Qwen3-0.6B 搭配两个公开的 rank 8 和 rank 64 适配器进行了验证，发往两个适配器的对话请求都成功返回了 HTTP 200。

### 合理规划三个上限

| 参数 | 默认值 | 限制的内容 |
|---|---|---|
| `--max-loras` | 1 | 单个 GPU 批次中能同时运行的适配器数量 |
| `--max-lora-rank` | 16 | 服务器接受的最大适配器秩（Rank） |
| `--max-cpu-loras` | 未设置 | 常驻 CPU 内存以备快速加载的适配器数量 |

默认每批只能跑 1 个适配器，对于多适配器服务来说太低了。发往第二个适配器的请求必须排队等待第一个适配器的批次结束。请把 `--max-loras` 调高到同时活跃的适配器数量。将 `--max-lora-rank` 设为现有适配器中的最大秩，不要盲目设高：服务器会按可接受的最大秩预留显存，官方文档也明确不建议把它设成诸如 256 这样的大默认值。驻留在 CPU 内存中的适配器在被请求点名时可以快速换入 GPU，因此按热适配器的数量来配置 `--max-cpu-loras`。

### 运行时动态加载适配器

配置 `VLLM_ALLOW_RUNTIME_LORA_UPDATING=True` 后，就可以向 `/v1/load_lora_adapter` 提交名称和路径来加载新适配器，或调用 `/v1/unload_lora_adapter` 卸载。但只有在你完全信任这台服务器的所有调用方时才开启此功能，因为该接口会直接从调用方传入的文件路径加载文件。

### 其他连带变化

- **前缀缓存。** 适配器名称是 vLLM 中每个块键以及 SGLang 中每个树键的组成部分。哪怕提示词完全相同，两个不同的适配器也绝不会共享缓存块。一份共享的系统提示词会按每个适配器各自缓存一份，而不是全服共享一份。
- **CUDA 图。** vLLM 会为带有适配器的批次单独捕获 CUDA 图。适配器越多、图尺寸越多，启动耗时与显存开销就越大。
- **命名约束。** 从 0.31 版本起，适配器不能与所服务的模型同名。

手册未在其硬件上单独测量适配器数量或秩大小带来的具体性能开销。

### 结合 LoRA 选型基础模型格式

课程的量化选型指南指出，在 vLLM 中 4-bit GPTQ 基础模型搭配高速 Marlin 内核可以支持 LoRA 适配器，而微缩放（Microscaling）4-bit 格式在 2026 年初尚不支持 LoRA。当需要一个基础模型搭配众多微调变体时，GPTQ 是 4-bit 方案的首选；不需要 LoRA 时选 AWQ；对质量无损要求严格时选 FP8。

## Follow-ups

- **Level 2:** 两个租户通过两个不同的适配器发送同一段很长的系统提示词。第二个请求能命中缓存吗？ Expected: 不能；适配器本身就是 vLLM 块键和 SGLang 树键的一部分，因此即使词元完全相同，两个适配器也绝不会共享缓存块。
- **Level 3:** 明明 GPU 还很空闲，发往第二个适配器的请求却在排队等待。为什么？ Expected: 单批适配器上限默认是 1，导致一次只跑一个适配器，发往其他适配器的请求只能等当前批次结束；把该上限调高到同时活跃的适配器数量即可。
- **Level 3:** 为什么不图省事把最大秩上限直接设成 256？ Expected: 服务器会按允许的最大秩预留显存，过高的上限会替你根本没有的适配器占用空间、挤占 KV 缓存池；按实际最大的秩来设置即可。
- **Level 4:** 你还想把基础模型量化到 4-bit。该选哪种格式，它排除了什么选项？ Expected: 选用 4-bit GPTQ 基础模型，因为它在 vLLM 中通过 Marlin 内核支持 LoRA 适配器；微缩放 4-bit 格式在 2026 年初尚不支持 LoRA，在获得支持前不能选用。

## Wrong answers

- "每个适配器起一台独立服务器更简单。" 每台服务器都要独占一份基础模型权重和自己的缓存池；单基础模型按请求加载适配器可以共享权重和缓存池，且不同适配器的请求能在同一步混批。
- "用默认上限就行。" 默认每批只跑 1 个适配器会让其他适配器的请求排队，而默认秩上限 16 会直接拒绝 rank-64 适配器；两者都必须按实际服务的适配器来设置。
- "打开运行时加载适配器，这样运维不用重启就能上新版本。" 该加载接口会从调用方提供的路径读取文件，只有完全信任服务器的所有调用方时才能启用。
- "基础模型相同，所以 LoRA 对前缀缓存没有额外成本。" 适配器会改变计算出的键和值，因此它是缓存块键的一部分，不同适配器之间绝不共享缓存块。

## Taught in

[用多 LoRA 服务大量微调模型](../../../manuals/vllm-101/sections/3-7-serve-many-fine-tunes-with-multi-lora.md)介绍了参数与上限配置，[对前缀友好的提示词](../../../manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md)说明了树键隔离规则，[生产环境量化课程](../../../phases/17-infrastructure-and-production/09-production-quantization/docs/en.md)给出了 4-bit 基础模型与适配器的搭配建议。
