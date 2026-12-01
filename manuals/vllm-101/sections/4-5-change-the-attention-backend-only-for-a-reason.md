# 只在有明确理由时才更改注意力后端

> vLLM 会为你的 GPU 自动挑选注意力后端，你只有两个正当理由去手动覆盖它。

你在论坛帖子里看到有人说某个注意力后端更快。学完本节后，你将能够查看 vLLM 实际选用的后端，并判断何时应该手动覆盖它。

**我们的实测结果：** 在我们的 L4 上，强制指定 Triton 后端成功修复了默认选中后端导致的启动失败。

## 查看 vLLM 选择了哪个后端 {#s-change-the-attention-backend-only-for-a-reason-read-the-backend-vllm-picked}

vLLM 在启动时会打印一行日志，明确列出当前选用的后端以及其余可运行的候选后端。在日志中搜索它：

```bash
grep "attention backend" server.log
```

在我们的 DGX Spark 上使用 `Qwen3-30B-A3B` 与默认设置时，这行日志如下：

```listing
title: DGX Spark 上的注意力后端日志行
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 列表里只包含兼容当前模型和配置、且按 vLLM 尝试顺序排列的可行后端。
---
(EngineCore pid=143) INFO 10-21 10:53:17 [cuda.py:526] Using FLASH_ATTN attention backend out of potential backends: ['FLASH_ATTN', 'FLASHINFER', 'TRITON_ATTN', 'FLEX_ATTENTION'].
```

## 了解 vLLM 尝试的顺序 {#s-change-the-attention-backend-only-for-a-reason-know-the-order-vllm-tries}

vLLM 为每类 GPU 都维护了一张后端优先级列表。它会剔除与当前模型或配置不兼容的后端，然后选用剩下的第一个。在 vLLM 0.31.0 中，标准模型的尝试顺序如下：

| GPU 类型 | 代表显卡 | 尝试顺序 |
|---|---|---|
| SM 10.x | B200、GB200 | FlashInfer、FlashAttention、Triton、FlexAttention、TurboQuant |
| 其他 NVIDIA GPU | L4 (SM 8.9)、H100 (SM 9.0)、DGX Spark (SM 12.1) | FlashAttention、FlashInfer、Triton、FlexAttention、TurboQuant |

每个被剔除后端的具体原因只记录在 debug 日志里，不会出现在 info 日志中。想知道哪些后端被排除了，只需把启动日志里的列表和上表对照：凡是表里有而日志列表里没有的，都是被排除的后端。

## 了解 FP8 KV 缓存引发的悄悄切换 {#s-change-the-attention-backend-only-for-a-reason-know-the-switch-that-an-fp8-kv-cache-makes}

在 vLLM 0.31.0 中，FlashAttention 仅支持在 SM 9.0 与 SM 10.x 系列显卡上读取 FP8 KV cache。因此到了 L4 或 DGX Spark 上，加上 `--kv-cache-dtype fp8` 会导致系统悄无声息地切换后端，且没有任何警告。[FP8 KV 缓存页](#s-fit-more-users-with-an-fp8-kv-cache)记录了当时在 L4 上发生的情况。

## 强制指定后端 {#s-change-the-attention-backend-only-for-a-reason-force-a-backend}

用 `--attention-backend` 显式指定后端：

```bash
vllm serve Qwen/Qwen3-8B --kv-cache-dtype fp8 --attention-backend TRITON_ATTN
```

如果你强制指定的后端与当前模型或配置不兼容，vLLM 会在启动时直接报错退出并给出原因，绝不会擅自换用另一个后端。因此强制指定后端很安全：要么顺利跑起来，要么立刻报错告诉你为什么不行。

`--block-size` 同样会过滤掉部分后端。如果它排除了列表中排在更靠前的后端，vLLM 会在日志中打印警告并点出被排除后端的名称。

## 查看我们的实测结果 {#s-change-the-attention-backend-only-for-a-reason-see-what-our-run-shows}

我们唯一一次强制指定后端的运行同时改变了后端与 KV 数据类型，因此[那组结果](#s-fit-more-users-with-an-fp8-kv-cache)并不能说明哪个后端本身更快。我们尚未在任何一块 GPU 上对同一 KV 数据类型下的不同后端做过横向测速。

## 如何决策 {#s-change-the-attention-backend-only-for-a-reason-decide}

平时就交给 vLLM 自动选择。只有遇到下面两种情况之一时才手动覆盖：

- vLLM 默认选中的后端在启动时报错失败，就像 FlashInfer 在我们 L4 上那样。
- 你在自己的真实负载上实测发现了性能退化，且切换另一个后端在相同负载下确实解决了这个问题。

论坛帖子里说“某个后端更快”，通常测的是另一块卡、另一个模型或另一套负载。修改前，务必先在自己的环境上实测。

```takeaways
- 动手修改前，先查看启动日志中的注意力后端一行。
- 只在解决启动失败或实测确认变慢时才手动覆盖后端。
- 如果强制指定的后端不兼容，服务器会在启动时直接报错并说明原因。
```

Sources: capture/gpu/out-gb10/server-load-vllm.log, capture/gpu/incidents/l4-vllm-kv-fp8-flashinfer-attention-jit.txt, capture/gpu/summary/l4.json (load.vllm-fast-b, load.vllm-kv-fp8-triton), vLLM v0.31.0 源码 (vllm/platforms/cuda.py, vllm/v1/attention/backends/fa_utils.py, vllm/v1/attention/backends/flash_attn.py).
