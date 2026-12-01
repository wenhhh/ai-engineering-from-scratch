# 安装 vLLM 并启动你的第一个模型

> 只需三条命令和一个请求，就能把一台空机器变成流式输出 token 的专属 vLLM 服务器。

你手头有一块 NVIDIA GPU 和一个模型名称，想要一个属于自己的 OpenAI 兼容接口。学完本节后，你将能够安装 vLLM、启动服务器、发送请求，并看懂启动日志。

我们在所有命令中统一使用 vLLM 0.31.0。vLLM 大约每两周发布一次次版本更新，因此务必在安装命令中锁定版本号。

## 先检查 GPU {#s-install-vllm-and-serve-your-first-model-check-the-gpu-first}

首先确认驱动已经识别到你的 GPU。运行以下命令：

```bash
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv
```

每块 GPU 会输出一行，显示型号名称与显存总量。如果提示找不到命令，请先安装 NVIDIA 驱动再继续；vLLM 不会代为安装驱动。

对照下表检查机器的其余环境。该表来自 vLLM 0.31.0 安装指南，我们未对其下限做逐一测试。

| 需求项 | 0.31.0 版本要求 |
|---|---|
| 操作系统 | 使用 uv 或 pip 方式需 Linux 或 Windows WSL；使用 Docker 需宿主机已安装 NVIDIA container toolkit |
| GPU | NVIDIA 显卡，计算能力（Compute Capability）7.5 及以上，例如 T4、L4、A100 或 H100 |
| 驱动 | 默认 wheel 包需支持 CUDA 12.9 的驱动版本；CUDA 13 镜像需 R580 及以上驱动 |
| Python | 3.10 至 3.13 |
| Hugging Face 令牌 | 仅访问受限模型时需要，通过环境变量 `HF_TOKEN` 设置 |

## 安装 vLLM {#s-install-vllm-and-serve-your-first-model-install-vllm}

从下面三种方式中选择一种。除非你有明确理由，否则优先选择第一种。

**方式 1：uv。** uv 会创建干净的 Python 环境，并自动匹配与你当前 CUDA 驱动对应的 PyTorch 构建版本。

```bash
uv venv --python 3.12 --seed
source .venv/bin/activate
uv pip install vllm==0.31.0 --torch-backend=auto
```

**方式 2：pip。** 使用 Python 3.12 创建新的虚拟环境，然后安装同一版本。

```bash
python3.12 -m venv .venv && source .venv/bin/activate
pip install vllm==0.31.0
```

**方式 3：Docker。** 官方镜像内置了 vLLM、PyTorch 与 CUDA。我们在 arm64 架构的 DGX Spark 上拉取了 `vllm/vllm-openai:v0.31.0` 并成功运行。

```bash
docker run --rm --gpus all --ipc=host -p 8000:8000 \
  -v ~/.cache/huggingface:/root/.cache/huggingface \
  vllm/vllm-openai:v0.31.0 Qwen/Qwen3-0.6B --reasoning-parser qwen3
```

该镜像会直接替你启动服务器，因此用 Docker 时可以跳过下一步。记得挂载 Hugging Face 缓存目录，否则容器每次启动都会重新下载权重。可以通过 `docker logs` 查看容器日志。

用 `vllm --version` 验证安装结果，输出应为 `0.31.0`。

使用 uv 或 pip 安装时，首次启动需要编译 FlashInfer 内核，因此必须具备包含 `nvcc` 的 CUDA toolkit，并将 `CUDA_HOME` 指向它；Docker 镜像已经自带该工具链。我们曾在只装了驱动的机器上用 uv 安装 vLLM 0.31.0，结果每次启动都在 `Could not find nvcc` 处中断。遇到这种情况，安装 toolkit 并设置 `CUDA_HOME` 后重新启动即可。[故障排查页](#s-troubleshoot-by-symptom)详细说明了这个问题以及 toolkit 版本不匹配的情况。

## 启动服务器 {#s-install-vllm-and-serve-your-first-model-start-the-server}

现在先启动一个小模型。Qwen3-0.6B 有 6 亿参数，BF16 精度下权重约占 1.2 GB。

```bash
vllm serve Qwen/Qwen3-0.6B --reasoning-parser qwen3 2>&1 | tee server.log
```

服务器默认监听 8000 端口。首次启动需要下载权重，因此耗时比后续启动更长。

`tee` 命令既会在终端实时显示日志，又会把日志写入 `server.log`。后续章节会多次用 `grep` 检索这个文件，因此建议每次启动都保留这个文件名。

Qwen3 是推理模型，它会先把思考过程写在 `<think>` 标签之间，再输出最终答案。`--reasoning-parser qwen3` 会告诉 vLLM 把思考内容从正文回答中拆分出来；如果不加这个参数，思考过程就会混在回答开头。[推理模型部署页](#s-serve-reasoning-models)会进一步解释该解析器。

启动日志很长，但其中有六行最关键。下面的日志摘自我们的 DGX Spark，当时加载的是更大的 Qwen3-30B-A3B；你的环境日志结构相同，只是数值会更小。

```listing
title: DGX Spark 上重点查看的启动日志行
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 从启动日志开头节选出这六行，横幅、完整引擎配置与路由列表已省略。
---
(APIServer pid=1) INFO 10-21 10:53:02 [api_utils.py:347]  ▄▄ ▄█ █     █     █ ▀▄▀ █  version 0.31.0
(EngineCore pid=143) INFO 10-21 10:53:14 [gpu_worker.py:479] Using V2 Model Runner
(EngineCore pid=143) INFO 10-21 10:53:17 [cuda.py:526] Using FLASH_ATTN attention backend out of potential backends: ['FLASH_ATTN', 'FLASHINFER', 'TRITON_ATTN', 'FLEX_ATTENTION'].
(EngineCore pid=143) INFO 10-21 10:58:45 [model_runner.py:407] Model loading took 56.93 GiB memory and 330.542793 seconds
(EngineCore pid=143) INFO 10-21 10:59:46 [gpu_worker.py:692] Available KV cache memory: 31.32 GiB
(EngineCore pid=143) INFO 10-21 10:59:46 [kv_cache_utils.py:2464] GPU KV cache size: 234,960 tokens, Maximum concurrency for 8,192 tokens per request: 28.68x
```

按以下顺序逐行阅读：

1. **版本号。** 必须与你安装时锁定的版本一致。
2. **模型运行器（Model runner）。** 在 CUDA 上，vLLM 0.31.0 默认使用 V2 model runner；部分特性会退回到 V1，这一行会如实体现。
3. **注意力后端（Attention backend）。** vLLM 会为你的 GPU 自动挑选一种后端；更改 KV cache 数据类型时，这一行也可能随之变化。
4. **模型加载耗时与显存。** 这一行给出了权重占用的显存大小及加载耗时。
5. **可用 KV cache 显存。** 这一行表示扣除权重和启动剖析（startup profile）后，留给 KV cache 的剩余显存。
6. **KV cache 容量。** 这一行给出了缓存可容纳的总 token 数，以及按最大上下文长度估算的同时并发请求数。第 2 部分就从这一行展开。

当日志出现 `Application startup complete.` 时，服务器就已就绪。在我们的 DGX Spark 上，加载 57 GiB 权重总共花了约 8 分钟；其中模型加载一行显示为 330.5 秒，而读取权重文件就占了 325 秒。

```figure
id: fig-1-2
kind: structure
title: 需要重点查看的六行启动日志
claim: 六行启动日志分别展示了版本号、运行器、注意力后端、权重显存、剩余 KV 显存与缓冲池容量。
caption: 从左到右依次阅读每一行：日志原文、我们在 DGX Spark 上的实测值，以及它决定的配置含义。来自 capture/gpu/out-gb10/server-load-vllm.log。
```

## 发送第一个请求 {#s-install-vllm-and-serve-your-first-model-send-the-first-request}

打开第二个终端，用 curl 发送一条对话请求：

```bash
curl http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "messages": [{"role": "user", "content": "Name three prime numbers."}], "max_tokens": 64, "chat_template_kwargs": {"enable_thinking": false}}'
```

`chat_template_kwargs` 字段会针对这一次请求关闭思考模式，因此 64 个 token 足够写出完整回答。响应是一个 JSON 对象，回答文本位于 `choices[0].message.content`，token 计数位于 `usage`。同时在服务器日志中会出现一行包含请求路径与 `200 OK` 的记录。

如果开启思考模式，模型可能会把全部 64 个 token 都花在思考上。此时思考内容进入 `reasoning` 字段，`content` 为 null，且 `finish_reason` 为 `length`。我们在 L4 上实测复现过这一现象。因此发起带思考的请求时，需要设置大得多的 `max_tokens`。

服务器兼容 OpenAI API，因此无需改动代码即可直接使用 OpenAI Python 客户端：

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="EMPTY")
stream = client.chat.completions.create(
    model="Qwen/Qwen3-0.6B",
    messages=[{"role": "user", "content": "Name three prime numbers."}],
    stream=True,
    extra_body={"chat_template_kwargs": {"enable_thinking": False}},
)
for chunk in stream:
    print(chunk.choices[0].delta.content or "", end="", flush=True)
```

随着服务器流式返回，token 会逐个打印在终端上。这就是你的第一个流式输出。

## 输出与预期不同时 {#s-install-vllm-and-serve-your-first-model-when-the-output-is-different}

- **服务器因显存不足（OOM）报错退出。** 可能是其他进程占用了 GPU，或模型体积过大。请阅读[启动显存不足排查页](#s-fix-out-of-memory-at-startup)。
- **回答开头出现很长的 `<think>` 块。** 说明服务器启动时未启用推理模型解析器。请加上 `--reasoning-parser qwen3` 重启，或在请求体中传入 `"chat_template_kwargs": {"enable_thinking": false}`。
- **回答为空且 `finish_reason` 为 `length`。** 说明思考过程耗尽了 `max_tokens`。请调大 `max_tokens`，或为该请求关闭思考模式。
- **请求返回 404。** 请求体中的模型名称必须与 `vllm serve` 的模型名称一致。运行 `curl http://localhost:8000/v1/models` 即可查看当前名称。
- **生成结果与你设置的采样参数不一致。** 默认情况下，vLLM 会应用模型仓库自带的采样配置。启动时加上 `--generation-config vllm` 即可改用 vLLM 的默认参数。
- **启动耗时数分钟。** 首次启动需要下载权重；此外在 0.31.0 版本下，DGX Spark 加载大型模型权重本身也比较慢。

```takeaways
- 在每条安装命令中都锁定 vLLM 版本号。
- 每次启动都用 `tee server.log` 记录日志，并核对六行关键启动输出。
- 在接入上层应用前，先用 curl 发送一次测试请求验证通路。
```

Sources: vLLM v0.31.0 官方文档 (docs/getting_started/quickstart.md, docs/getting_started/installation/gpu.md, docs/getting_started/installation/gpu.cuda.inc.md, docs/deployment/docker.md, docs/features/reasoning_outputs.md), capture/gpu/out-gb10/server-load-vllm.log, issue 58726, capture/gpu/out-l4/livecheck-2026-10-23.txt.
