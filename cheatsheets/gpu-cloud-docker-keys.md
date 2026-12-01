---
id: gpu-cloud-docker-keys
title: GPU、云平台、Docker 与 API 密钥
code: GC
subtitle: 检查 GPU 与显存容量、在 Docker 中启用 CUDA、安全存储 API 密钥并排查接口报错。
hue: 135
sources: phases/00-setup-and-tooling/03-gpu-setup-and-cloud, phases/00-setup-and-tooling/04-apis-and-keys, phases/00-setup-and-tooling/07-docker-for-ai
source_hash: e45710fb5dcd7c6b
---

## 运行环境选择
type: defaults
from: phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md

| 运行环境 | 默认参考值 | 说明 |
|---|---|---|
| 本地 NVIDIA GPU | $0 | 需装 CUDA 与 cuDNN；适合日常开发与大数据集 |
| Google Colab（免费版） | $0 | 菜单 Runtime > Change runtime type > T4 GPU |
| 云端 GPU（Lambda、RunPod、Vast.ai） | $0.20-2.00/hr | SSH 连上安装环境，适合正式训练 |
| CPU | phases 1-3 | 课程前几阶段大多数实验在 CPU 即可流畅运行 |
| fp16 显存经验法则 | 2 bytes per parameter | 务必为中间激活值留出额外显存余量 |

## 检查 GPU 环境
type: annotated-code
lang: python
from: phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md, phases/00-setup-and-tooling/03-gpu-setup-and-cloud/code/gpu_check.py

```python
torch.cuda.is_available()                     # 返回 False 表示无可用 GPU
torch.version.cuda                            # PyTorch 对应的 CUDA 版本
torch.cuda.get_device_name(0)                 # 获取 0 号 GPU 型号名称
props = torch.cuda.get_device_properties(0)
vram_gb = props.total_memory / 1e9            # 以 GB 为单位的显存总量
params_fp16 = vram_gb * 1e9 / 2               # fp16 下可容纳的理论最大参数量
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
torch.cuda.synchronize()                      # GPU 计时代码块前后均须调用
```

## 存储与使用 API 密钥
type: flow
from: phases/00-setup-and-tooling/04-apis-and-keys/docs/en.md, phases/00-setup-and-tooling/04-apis-and-keys/code/first_api_call.py, phases/00-setup-and-tooling/04-apis-and-keys/code/first_api_call.ts

1. **Shell 变量**: `export ANTHROPIC_API_KEY="sk-ant-..."`，绝不将密钥硬编码进源码。
2. **.env 文件**: 写入 `ANTHROPIC_API_KEY=sk-ant-...`，并将 `.env` 加入 `.gitignore`。
3. **SDK 客户端**: `anthropic.Anthropic()` 会自动从环境变量读取密钥。
4. **发起请求**: 携带接口地址、密钥以及包含 `model`、`max_tokens`、`messages` 的请求体。
5. **解析响应**: 读取返回的 JSON 中的 `content`、`usage` 与 `stop_reason` 字段。

## 使用 SDK 发起首次调用
type: annotated-code
lang: python
from: phases/00-setup-and-tooling/04-apis-and-keys/docs/en.md, phases/00-setup-and-tooling/04-apis-and-keys/code/first_api_call.py

```python
client = anthropic.Anthropic()
MODEL = os.environ.get("LLM_MODEL", "claude-sonnet-5")   # 模型标识
response = client.messages.create(
    model=MODEL,
    max_tokens=256,
    messages=[{"role": "user", "content": "<prompt>"}]
)
print(response.content[0].text)                          # 输出模型回复文本
response.usage.input_tokens, response.usage.output_tokens  # 本次计费 Token 数
```

## 原始 HTTP 请求配置
type: defaults
from: phases/00-setup-and-tooling/04-apis-and-keys/docs/en.md, phases/00-setup-and-tooling/04-apis-and-keys/code/first_api_call.py, phases/00-setup-and-tooling/04-apis-and-keys/code/first_api_call.ts

| 设置 | 默认值 | 说明 |
|---|---|---|
| 接口端点 | `https://api.anthropic.com/v1/messages` | 请求方法 `method="POST"` |
| `x-api-key` | `ANTHROPIC_API_KEY` | 鉴权密钥请求头 |
| `anthropic-version` | `2023-06-01` | 必填协议版本请求头 |
| `LLM_MODEL` | `claude-sonnet-5` | 不带日期后缀的 Sonnet 别名 |
| `max_tokens` | 256 | 课程示例默认值 |
| `MOCK` | `"1"` | TypeScript 版本设为 1 时跳过网络请求 |

## API 常见错误排查
type: troubleshooting
from: phases/00-setup-and-tooling/04-apis-and-keys/outputs/prompt-api-troubleshooter.md, phases/00-setup-and-tooling/04-apis-and-keys/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 401 Unauthorized | 密钥有误或未导出 | `echo $ANTHROPIC_API_KEY \| head -c 10` |
| 403 Forbidden | 无权访问该接口或模型 | 检查密钥对应的权限范围 |
| 429 Too Many Requests | 触发速率限制 | 稍后重试，或降低请求频率 |
| 400 Bad Request | 请求体格式错误 | 检查字段名、模型名与 messages 结构 |
| 500/502/503 | 服务端临时故障 | 等待约一分钟后重试 |
| 请求超时（Timeout） | 生成或响应耗时过长 | 减小 `max_tokens` 或改用流式输出 |
| Connection refused | 地址错误或网络不通 | `curl -I https://api.anthropic.com` |

## 安装 Docker 与启用 GPU 访问
type: command-table
from: phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md
span: 2

| 命令 | 作用 |
|---|---|
| `curl -fsSL https://get.docker.com \| sh` | 在 Ubuntu 上一键安装 Docker |
| `sudo usermod -aG docker $USER` | 免 sudo 运行 Docker（需注销重登生效） |
| `docker run hello-world` | 验证 Docker 安装是否成功 |
| `sudo apt-get install -y nvidia-container-toolkit` | 为容器提供 GPU 访问支持（Linux） |
| `sudo nvidia-ctk runtime configure --runtime=docker` | 注册运行时，随后执行 `sudo systemctl restart docker` |
| `docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi` | 在容器内测试 GPU 是否可用 |

## 常用基础镜像
type: defaults
from: phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md

| 镜像名称 | 默认体积 | 说明 |
|---|---|---|
| `nvidia/cuda:12.4.1-devel-ubuntu22.04` | ~4 GB | 含 nvcc，可编译 flash-attn、bitsandbytes |
| `nvidia/cuda:12.4.1-runtime-ubuntu22.04` | ~1.5 GB | 运行预编译代码，不含编译器 |
| `pytorch/pytorch:2.6.0-cuda12.4-cudnn9-runtime` | ~6 GB | 已预装 PyTorch 与 cuDNN |
| `python:3.12-slim` | ~150 MB | 不含 CUDA，仅限 CPU 环境 |

## 构建并运行开发镜像
type: annotated-code
lang: bash
from: phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md, phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile

```bash
docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \               # 挂载你的代码目录
    -v ~/models:/models \                # 模型持久化，重建容器不丢失
    -p 8888:8888 \                       # 映射 Jupyter 端口
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

## Compose 服务编排栈
type: architecture
from: phases/00-setup-and-tooling/07-docker-for-ai/code/docker-compose.yml, phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md

```arch
node | host | 1,1 | 宿主机目录 | ~/models, ~/datasets, repo | store
node | dev | 2,1 | ai-dev | Jupyter 8888 端口，nvidia GPU | gpu
node | qd | 3,1 | qdrant | qdrant/qdrant:v1.12.5 | store
node | vol | 3,2 | qdrant_data | /qdrant/storage | store
edge | host | dev | 挂载卷
edge | dev | qd | http://qdrant:6333
edge | qd | vol | 持久化卷
```

## Docker 常用任务
type: task-table
from: phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md

| 任务 | 代码 |
|---|---|
| 后台启动整套服务 | `docker compose up -d` |
| 停止服务并删除数据卷 | `docker compose down -v` |
| 进入服务容器终端 | `docker compose exec ai-dev bash` |
| 查看镜像占用体积 | `docker images` |
| 清理无用镜像与缓存释放磁盘 | `docker system prune -a` |
| 在运行中容器里查 GPU | `docker exec -it <container_id> nvidia-smi` |
| 实时跟踪容器日志 | `docker logs -f <container_id>` |

## Docker 常见故障修复
type: troubleshooting
from: phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 报错 `No matching distribution found for torch==2.6.0+cu124` | Mac 默认拉取 arm64 镜像 | 指定 `FROM --platform=linux/amd64` |
| Mac 或纯 CPU 机器报无 GPU | 本机无 CUDA 设备 | 去掉 `--gpus all` 与 NVIDIA deploy 配置 |
| 停止容器后 14 GB 模型消失 | 未配置持久化卷挂载 | 添加 `-v ~/models:/models` |
| 宿主机无法访问容器内服务 | 容器内服务绑定在 localhost | 改绑 `host="0.0.0.0"` 并加 `-p 5000:5000` |

## 实用技巧
type: tips
from: phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md, phases/00-setup-and-tooling/04-apis-and-keys/docs/en.md, phases/00-setup-and-tooling/07-docker-for-ai/docs/en.md

- 测量 GPU 性能时以第二次运行耗时为准，首次运行包含启动初始化开销。
- 在 Colab 跑基准前先运行 `!nvidia-smi` 确认实际分配到的卡型。
- 按课程需要逐一配置对应服务的 API 密钥。
- SDK 封装调用失败时，用原始 HTTP 请求排查最直接。
- 将新增依赖写入 Dockerfile 重新构建，未变动的镜像层会命中缓存。
