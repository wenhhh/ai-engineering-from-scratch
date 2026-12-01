# 版本锁定清单

> 本页列出本次实测所用到的 vLLM、PyTorch、CUDA 与容器镜像版本。

在将你的环境与本手册的实测数值进行对比前，请先用本页核对环境配置。

## vLLM {#s-ref-version-pins-vllm}

| 项目 | 版本或值 |
|---|---|
| 发行版本 | 0.31.0 |
| Tag 提交哈希 | `db9527a46873454610df6dbedf79a36d6bf1a7f6`，日期 2026-10-02 |
| GitHub Release | 发布于 2026-10-05 |
| CUDA wheel 要求的 PyTorch | 2.13.0 |
| 默认镜像内置 CUDA | 13.0 |
| 默认镜像内置 Python | 3.12 |

## 测试机器 {#s-ref-version-pins-the-machines}

| 项目 | NVIDIA L4 | DGX Spark |
|---|---|---|
| GPU | NVIDIA L4，计算能力 8.9 | NVIDIA GB10，计算能力 12.1 |
| 显存/内存 | 24 GB GDDR6，可见 22.1 GiB | 统一 LPDDR5x（标称 128 GB），GPU 可见 121.69 GiB |
| CPU 架构 | x86_64 | aarch64 |
| 驱动版本 | 615.71.09 | 580.159.03 |
| vLLM 运行方式 | 虚拟环境中的 pip wheel | 容器镜像 `vllm/vllm-openai:v0.31.0` |
| 注意力后端 | FlashAttention 2（按该 GPU 的选择规则自动选用） | FlashAttention 2，启动日志中名为 `FLASH_ATTN` |

## 测试模型 {#s-ref-version-pins-models}

| 模型 | 机器 | 用途 |
|---|---|---|
| `Qwen/Qwen3-8B` | L4 | 除 FP8 权重实验外的所有 L4 测试 |
| `Qwen/Qwen3-8B-FP8` | L4 | FP8 权重实验 |
| `Tengyunw/qwen3_8b_eagle3` | L4 | EAGLE3 草稿预测头 |
| `Qwen/Qwen3-30B-A3B-Instruct-2507` | DGX Spark | 全部 GB10 测试 |

## 对比引擎与压测客户端 {#s-ref-version-pins-the-comparison-engine-and-the-client}

| 项目 | 版本或值 |
|---|---|
| SGLang | 0.5.22，用于并排对比测试 |
| 压测客户端 | 来自 SGLang 0.5.22 的 `sglang.benchmark.serving`，运行 vLLM 测试时传入 `--backend vllm` |
| 客户端环境 PyTorch | 2.14.1（搭配 CUDA 13.0） |

Sources: vLLM v0.31.0 源码（requirements/cuda.txt、docker/Dockerfile）、vllm-project/vllm 的 GitHub 发布列表（抓取于 2026-10-21）、capture/gpu/summary/l4.json 与 gb10.json（environment 字段）、capture/gpu/out-gb10/server-load-vllm.log。
