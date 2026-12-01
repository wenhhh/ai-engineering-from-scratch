# 安装 SGLang 并部署你的第一个模型

> 在大约十分钟内，我们将完成 SGLang 的安装、在单张 GPU 上启动服务器，并获得与我们实录运行一致的输出结果。

我们将从一台配有一张 NVIDIA GPU 及相应驱动的 Linux 机器出发，最终在 30000 端口上运行一个能够响应 `curl` 和 OpenAI Python 客户端的服务端。

学完本节后，你可以用 uv 或 Docker 安装 SGLang 并启动服务器。你还可以把它的首批输出结果与我们的实录逐一对比，并解决常见的启动报错。

## 准备工作 {#s-install-sglang-and-serve-your-first-model-what-you-need}

- 一台配有一张 NVIDIA GPU 及 CUDA 13 驱动的 Linux 机器。SGLang 0.5.22 仅发布 CUDA 13 的 wheel 包和镜像 {{docs}}。
- 本节所用模型 `Qwen/Qwen3-8B` 需要 24 GB 显存。如果显存不足，请改用 `Qwen/Qwen3-0.6B`；操作步骤完全相同，只是输出中的数值会有所变化。
- 为存放 `Qwen/Qwen3-8B` 权重预留约 16 GB 可用磁盘空间。
- 装有 NVIDIA Container Toolkit 的 Docker，或 Python 3.11 及以上版本搭配 `uv`。

本节记录的所有输出均采集自一张 24 GB 显存的 NVIDIA L4。每个代码块清单都标注了采集文件名，你可以将自己的运行结果与我们逐行比对。

## 检查 GPU {#s-install-sglang-and-serve-your-first-model-check-the-gpu}

首先，确认驱动能够识别到 GPU：

```bash
nvidia-smi
```

输出表格会列出你的 GPU 型号和驱动版本。如果提示找不到命令，请先安装 NVIDIA 驱动再继续；没有驱动时 SGLang 无法启动。

## 安装 SGLang {#s-install-sglang-and-serve-your-first-model-install-sglang}

根据环境二选一：如果机器只装了 GPU 驱动，请走 Docker 路径；如果机器已经装好包含 `nvcc` 在内的完整 CUDA Toolkit，请走 uv 路径。

在一台只有驱动的 L4 主机上，`pip install sglang==0.5.22` 可以无报错完成。但随后前四次启动服务器全部失败，每次都卡在工具链的不同缺失部件上。[第 7.1 节](#s-operating-sglang)列出了这四个报错及其修复方法。

### 使用 Docker {#s-install-sglang-and-serve-your-first-model-with-docker}

拉取本手册所测试版本的镜像：

```bash
docker pull lmsysorg/sglang:v0.5.22
```

我们固定了版本标签。`latest` 标签会随着每次新发布而移动，而不同版本的默认配置会发生变化。

### 使用 uv {#s-install-sglang-and-serve-your-first-model-with-uv}

创建虚拟环境并安装固定版本的 SGLang：

```bash
uv venv --python 3.12
source .venv/bin/activate
uv pip install --prerelease=allow "sglang==0.5.22"
```

务必保留 `--prerelease=allow`。SGLang 的部分依赖只发布了预发布版本，不加这个参数时，较旧版本的 uv 可能会毫无警告地安装 SGLang 0.5.9 {{docs}}。

现在检查版本：

```bash
sglang version
```

```listing
title: 已安装的版本
source: capture/gpu/out-gb10/sglang-version.txt
lang: text
---
$ sglang version
sglang version: 0.5.22
git revision: N/A
```

如果你看到的是其他版本号，说明安装过程中选用了别的发布版本。请带上固定版本号重新运行安装命令。

## 启动服务器 {#s-install-sglang-and-serve-your-first-model-start-the-server}

在你安装 SGLang 的环境中启动服务器。以下是我们实录 L4 运行使用的命令：

```bash
sglang serve --model-path Qwen/Qwen3-8B --host 127.0.0.1 --port 30000 \
  --enable-cache-report --enable-metrics --mem-fraction-static 0.85
```

使用 Docker 时，在容器内运行同一个服务器命令，并挂载 Hugging Face 缓存目录，避免重复下载权重：

```bash
docker run --rm --gpus all --ipc=host --shm-size 32g -p 127.0.0.1:30000:30000 \
  -v "$HOME/.cache/huggingface:/root/.cache/huggingface" \
  lmsysorg/sglang:v0.5.22 \
  sglang serve --model-path Qwen/Qwen3-8B --host 0.0.0.0 --port 30000 \
  --enable-cache-report --enable-metrics --mem-fraction-static 0.85
```

我们实操运行的是 uv 路径。Docker 命令遵循 SGLang 官方安装文档 {{docs}}，其中使用 `--host 0.0.0.0` 是为了让端口在容器外部可访问，而 `-p` 上的 `127.0.0.1:` 前缀则把端口限制在本机。服务器没有配置 API 密钥，切勿直接暴露在公网或外部网络接口上。

命令中有三个参数是我们主动加上的：

- `--enable-cache-report` 会在每次响应中返回 `cached_tokens`。如果不加它，客户端无法看到自己请求的前缀缓存命中情况。
- `--enable-metrics` 开启 `/metrics` 端点，供[第 1.2 节](#s-check-that-the-server-is-healthy)读取。
- `--mem-fraction-static 0.85` 设定 SGLang 占用的 GPU 显存比例。[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)会演示如何选择这个数值。

首次启动会先下载模型权重，随后服务器会划分显存容量并准备算子内核。等待下面清单中的最后一行日志出现：

```listing
title: 实录 L4 服务器的启动日志关键行
source: capture/gpu/out-l4/server-default.log
lang: text
note: 节选自启动日志的五行，省略了中间的导入、下载和告警日志。
---
[2026-10-17 14:42:45] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 22939, K size: 1.58 GB, V size: 1.58 GB
…
[2026-10-17 14:43:36] max_total_num_tokens=22939, chunked_prefill_size=4096, max_prefill_tokens=16384, max_running_requests=2048, context_len=40960, available_gpu_mem=1.31 GB
…
[2026-10-17 14:43:36] Tree cache initialized: source=default impl=UnifiedRadixCache hybrid_swa=False hybrid_ssm=False hicache_attached=False
[2026-10-17 14:43:37] Engine startup timings (s): load_weight=3.73, kv_cache_allocation=0.40, scheduler_e2e=59.11, cuda_graph={prefill=48.33, decode=2.61, target_verify=0.00, draft_prefill=0.00, draft_decode=0.00, draft_extend=0.00}, tokenizer_e2e=69.10
…
[2026-10-17 14:43:38] The server is fired up and ready to roll!
```

我们的权重此前已在磁盘中，因此加载耗时为 3.73 s，但整个启动过程仍耗时约一分钟。这一分钟里的大部分时间（48.33 s）花在了捕获 prefill 阶段的 CUDA Graph 上。之后在同一台机器上再次启动时，可以直接复用 `~/.cache/sglang` 中已编译好的内核。

### 如果服务器无法启动 {#s-install-sglang-and-serve-your-first-model-if-the-server-does-not-start}

查看日志最后一行报错，按以下情况排查：

- **日志提示缺少 `Python.h`、`nvcc` 或 `-lcudart`。** 说明宿主机缺少完整 CUDA Toolkit。请改用 Docker 路径，或按[第 7.1 节](#s-operating-sglang)的四项修复步骤处理。
- **日志显示 GPU 显存不足（out of memory）。** 说明模型权重加上缓存超出了显存容量。请调低 `--mem-fraction-static` 或换用更小的模型。[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)展示了具体的崩溃现象与修复方式。
- **权重下载失败。** 检查网络连接和模型名称。如果设置了 `HF_HUB_OFFLINE=1`，模型必须已经提前缓存在本地。
- **其他程序占用了 30000 端口。** 启动服务器时改用 `--port 30001`，并在后续所有请求中同步更换该端口。

## 用 curl 发送请求 {#s-install-sglang-and-serve-your-first-model-send-a-request-with-curl}

打开第二个终端，向 SGLang 的原生接口发送一条请求：

```bash
curl -s http://127.0.0.1:30000/generate \
  -H 'Content-Type: application/json' \
  -d '{"text": "The capital of France is", "sampling_params": {"max_new_tokens": 12, "temperature": 0}}'
```

我们的 L4 服务器返回如下结果：

```listing
title: 原生 API 返回的响应
source: capture/gpu/out-l4/generate.txt
lang: json
note: 节选自 /generate 的响应结果，省略了 token id、请求 id 以及 e2e_latency 之外的耗时字段。
---
  "text": " Paris. The capital of Italy is Rome. The capital of",
…
  "meta_info": {
…
    "finish_reason": {
      "type": "length",
      "length": 12
…
    "prompt_tokens": 5,
…
    "completion_tokens": 12,
    "cached_tokens": 2,
…
    "e2e_latency": 0.7252887019421905,
```

在温度为 0 时，你在 `Qwen/Qwen3-8B` 上得到的文本可以与我们完全一致。生成在 12 个 token 后停止，因为我们要求最多生成 12 个，`finish_reason` 显示为 `length`。

五个 prompt token 中已有两个命中缓存。服务器在启动预热时给自己发送过提示词 "The capital city of France is"，而我们的请求恰好与那条预热提示共享前两个 token，因此前缀缓存直接跳过了这两个 token 的计算。

## 通过 OpenAI API 发送相同问题 {#s-install-sglang-and-serve-your-first-model-send-the-same-question-through-the-openai-api}

大多数客户端使用 OpenAI 聊天接口，而 SGLang 在同一个端口上提供该接口。先用 curl 发送一次聊天请求：

```bash
curl -s http://127.0.0.1:30000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model": "default", "messages": [{"role": "user", "content": "Name one planet. Answer in one word."}], "max_tokens": 64, "temperature": 0, "chat_template_kwargs": {"enable_thinking": false}}'
```

```listing
title: OpenAI 聊天 API 返回的响应
source: capture/gpu/out-l4/generate.txt
lang: json
note: 节选自 /v1/chat/completions 的响应结果，省略了 id、时间戳和元数据块。
---
  "model": "default",
…
      "message": {
        "role": "assistant",
        "content": "Earth",
…
      "finish_reason": "stop",
…
  "usage": {
    "prompt_tokens": 21,
    "total_tokens": 23,
    "completion_tokens": 2,
    "prompt_tokens_details": {
      "cached_tokens": 0
    },
    "reasoning_tokens": 0
```

这个问题本身只有七个单词，但算上聊天模板在消息外层添加的角色标记后变成了 21 个 prompt token，因此规划上下文长度时务必把模板标记算进去。`"enable_thinking": false` 关闭了 Qwen3 的思考模式，所以模型只输出了一个单词，且 `reasoning_tokens` 为 0。

现在用 Python 中的 OpenAI 客户端发送同样的请求：

```python
from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:30000/v1", api_key="none")
response = client.chat.completions.create(
    model="default",
    messages=[{"role": "user", "content": "Name one planet. Answer in one word."}],
    max_tokens=64,
    temperature=0,
    extra_body={"chat_template_kwargs": {"enable_thinking": False}},
)
print(response.choices[0].message.content)
```

脚本会打印响应中的 `content` 字段。我们的采集脚本使用 Python 标准库发送了相同的 JSON 请求体，同样返回了 `Earth`。服务端未设置 `--api-key` 时，SGLang 不会校验密钥，传入任意字符串均可。

## 停止服务器 {#s-install-sglang-and-serve-your-first-model-stop-the-server}

在运行服务器的终端中按 **Ctrl+C** 即可停止服务 {{docs}}。在生产环境中，应只向主进程发送停止信号，具体原因见[第 7.1 节](#s-operating-sglang)。

## 在 Apple Silicon Mac 上运行 {#s-install-sglang-and-serve-your-first-model-on-an-apple-silicon-mac}

SGLang 也可以通过 MLX 后端运行在 Apple Silicon 上。这需要 macOS 14 或更高版本，以及约 8 GB 可用磁盘空间。从指定 tag 克隆并安装带 MLX 扩展的 SGLang：

```bash
git clone --branch v0.5.22 --depth 1 https://github.com/sgl-project/sglang.git
cd sglang
uv venv -p 3.12 .venv && source .venv/bin/activate
cp python/pyproject_other.toml python/pyproject.toml
uv pip install -e "python[srt_mps]"
```

在我们的 Mac 上，安装耗时 3 分 15 秒。接着用一个 4-bit 小模型启动服务器：

```bash
SGLANG_USE_MLX=1 sglang serve --model-path mlx-community/Qwen3-0.6B-4bit \
  --disable-cuda-graph --enable-cache-report --mem-fraction-static 0.4
```

然后发送与上文相同的 `/generate` 请求。我们的 Mac 返回了“ Paris, and the capital of Germany is Berlin. The capital”。换用更小的模型会生成不同文本，但 token 计数保持不变。如果这台 Mac 还要同时运行其他工作负载，请显式设置 `--mem-fraction-static`；[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)展示了不设置它时触发的崩溃。

```takeaways
- 在安装命令和容器镜像标签中固定 SGLang 版本。
- 仅装有 GPU 驱动的宿主机应直接使用 Docker 镜像。
- 启动服务器时加上 --enable-cache-report 和 --enable-metrics。
- 务必等待就绪日志出现后再发送第一条请求。
- 修改任何参数前，先将首次返回结果与实录输出对比一致。
```

Sources: capture/gpu/out-gb10/sglang-version.txt, capture/gpu/out-l4/server-default.command.txt, capture/gpu/out-l4/server-default.log, capture/gpu/out-l4/generate.txt, capture/gpu/out-l4/environment.json, capture/one_request.py, capture/gpu/incidents/l4-toolchain-failures.txt, capture/out/generate.txt; docs/docs/get-started/install.mdx 与 docs/docs/get-started/quickstart.mdx（v0.5.22）; docs/docs/hardware-platforms/apple_metal.mdx 与 python/pyproject_other.toml（v0.5.22）。
