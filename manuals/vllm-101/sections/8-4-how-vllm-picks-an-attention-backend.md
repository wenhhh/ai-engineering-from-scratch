# vLLM 如何选择注意力后端

> 本节解释不同 GPU 世代的选择顺序，以及首选后端无法运行时 vLLM 会如何回退。

注意力内核是前向传播过程中随 GPU 型号变化最大的部分。读完本节后，你可以预测 vLLM 在你的 GPU 上会选中哪个后端，也能解释为什么只改一个启动标志就会导致后端被悄悄替换。

## 按 GPU 世代排列的候选列表 {#s-how-vllm-picks-an-attention-backend-a-list-for-each-gpu-class}

vLLM 0.31.0 内置了超过 30 种注意力后端。在 CUDA GPU 上，它会按顺序遍历一张列表，选用第一个能以当前配置运行该模型的后端。对于采用标准注意力的模型，顺序如下：

| GPU 类别 | 候选顺序 |
|---|---|
| Blackwell 架构数据中心 GPU（如 B200） | FlashInfer, FlashAttention, Triton, FlexAttention, TurboQuant |
| 其他所有 CUDA GPU（包括 L4 与 GB10） | FlashAttention, FlashInfer, Triton, FlexAttention, TurboQuant |

采用多头潜在注意力（MLA）的模型（如 DeepSeek 系列）则有各自的独立列表。

FlashAttention 本身也分版本：vLLM 在 Hopper GPU 上使用第 3 版，在支持的 Blackwell 数据中心 GPU 上使用第 4 版，其余 GPU 一律使用第 2 版。因此我们的 L4 和 GB10 运行的都是 FlashAttention 2。以下是 GB10 启动日志中打印的选定后端与候选列表：

```listing
title: GB10 启动日志中的后端选择行
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: vLLM 选用了候选列表中的第一项。
---
(EngineCore pid=143) INFO 10-21 10:53:17 [cuda.py:526] Using FLASH_ATTN attention backend out of potential backends: ['FLASH_ATTN', 'FLASHINFER', 'TRITON_ATTN', 'FLEX_ATTENTION'].
```

## 为什么改一个标志就会切换后端 {#s-how-vllm-picks-an-attention-backend-why-a-flag-changes-the-backend}

每个后端都会声明自己支持的能力范围：KV 缓存数据类型、头维度大小、块大小以及 CUDA graph 模式。一旦你的配置请求了首选后端不支持的能力，vLLM 就会顺延到列表中的下一项。

FP8 KV 缓存就是最常见的例子。在 L4 上，FlashAttention 2 无法读取 FP8 缓存。传入 `--kv-cache-dtype fp8` 后，vLLM 会跳过 FlashAttention 2，如果安装了 FlashInfer 就选它，否则再退到 Triton。这样一来，你测出的 FP8 结果其实同时改变了数据类型和底层计算内核。在我们的 L4 上，FlashInfer 编译失败，具体经过见[使用 FP8 KV 缓存页](#s-fit-more-users-with-an-fp8-kv-cache)。

## 为什么不同硬件的顺序不同 {#s-how-vllm-picks-an-attention-backend-why-the-order-differs}

我们的理解是：列表顺序反映了编写该列表时，各类硬件上速度最快、验证最充分的内核组合。FlashInfer 为 Blackwell 数据中心 GPU 做了深度调优，因此在那类卡上排在首位；而在更早的架构上，FlashAttention 拥有更长期的稳定性验证。这份顺序本质上是随版本演进而调整的工程判断，而非一成不变的定律。

正因如此，本手册要求你在每次启动、以及每次调整标志之后，都检查日志里的后端选择行。如果两次对比实验用了不同的后端，你比出来的其实是内核差异，而不是参数效果。通过 `--attention-backend` 可以按枚举名称（例如 `TRITON_ATTN`）锁定某一个后端。

```takeaways
- vLLM 会按你所在 GPU 类别的候选列表顺序，选用第一个支持当前配置的后端。
- 在 L4 上开启 FP8 KV 缓存会把后端从 FlashAttention 2 切换为 FlashInfer 或 Triton。
- 每次启动后都要核对后端日志行，并在对比不同参数设置时锁定后端。
```

Sources: vLLM v0.31.0 源码（vllm/platforms/cuda.py、vllm/v1/attention/backends/registry.py、vllm/v1/attention/backends/fa_utils.py）、vLLM v0.31.0 文档（docs/design/attention_backends.md）、vLLM Issue 60262、capture/gpu/out-gb10/server-load-vllm.log。
