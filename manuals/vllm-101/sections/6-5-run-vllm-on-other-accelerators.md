# 在其他加速器上运行 vLLM

> vLLM 通过插件支持其他硬件加速器，而每个插件都有各自独立的发布节奏。

你的硬件不是 NVIDIA GPU。读完本节后，你可以找到适配自己硬件的插件及其对应版本。

## 区分内置支持与插件支持 {#s-run-vllm-on-other-accelerators-know-what-is-built-in-and-what-is-a-plugin}

vLLM 0.31.0 原生内置了对 NVIDIA GPU、通过 ROCm 支持的 AMD GPU、Intel GPU 以及 CPU 的支持。其他硬件则通过插件方式运行。插件是一个独立的 Python 包，安装后会向 vLLM 注册一个平台实现。只要将它与 vLLM 安装在同一环境中，vLLM 就能自动识别。

这套插件设计源自 2024 年 12 月的一份 RFC。自那以后，原本位于 vLLM 主仓库内的多个后端陆续迁出为独立插件。

## 查找对应的插件 {#s-run-vllm-on-other-accelerators-find-your-plugin}

| 硬件 | 插件 | 跟随 vLLM 的发布方式 |
|---|---|---|
| Google TPU | `tpu-inference`，正在更名为 `vllm-jax` | 对应每个 vLLM 版本发布，并提供独立镜像 |
| 华为昇腾 NPU（Huawei Ascend NPU） | `vllm-ascend` | 为近期 vLLM 版本提供候选版本，大约每三个月发布一次正式版 |
| Intel Gaudi | `vllm-gaudi` | 基于指定的 vLLM 版本发布 |
| AWS Trainium 与 Inferentia | `vllm-neuron` | 版本说明中会标明所基于的 vLLM 版本 |
| IBM Spyre | `sendnn-inference` | 使用独立版本号 |
| Apple 芯片 GPU（Apple silicon GPU） | `vllm-metal`，基于 MLX 的社区插件 | 使用独立发布周期 |

## 规划前先核对版本 {#s-run-vllm-on-other-accelerators-check-the-version-before-you-plan}

插件支持的往往是比最新主线更早的 vLLM 版本。截至 2026 年 10 月，`vllm-ascend` 的最新正式版面向 vLLM 0.23.0，而 vLLM 主线本身已经来到 0.32.0；TPU 插件则在 vLLM 0.31.0 发布后几天内就推出了对应版本。

在你的硬件上规划使用某项功能前，请按以下步骤确认：

1. 找到插件的最新发布版本，查看它所适配的 vLLM 目标版本号。
2. 查阅该目标版本对应的 vLLM 文档，而不是最新版文档。
3. 核对插件的特性支持表。CUDA 路径上的某些特性（例如特定的量化格式与注意力后端）在其他硬件上可能没有对应实现。

这部分未在我们的硬件上实测。我们仅在 NVIDIA GPU 上进行过运行测试。

```takeaways
- 其他硬件通过在 vLLM 旁安装对应的插件包来运行 vLLM。
- 插件版本可能落后于最新 vLLM 好几个小版本，因此要看准它适配的目标版本。
- 请查阅该目标版本的文档，不要直接看最新版文档。
```

Sources: vLLM v0.31.0 源码（vllm/platforms/、vllm/plugins/）、vLLM v0.31.0 文档（docs/design/plugin_system.md、docs/getting_started/installation/）、vLLM RFC 11162（Hardware pluggable，2024 年 12 月）、tpu-inference、vllm-ascend、vllm-gaudi、vllm-neuron、sendnn-inference 与 vllm-metal 的发布页面（访问于 2026-10-21）。
