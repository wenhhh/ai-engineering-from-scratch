# Evidence: cheatsheets/gpu-cloud-docker-keys.md

缩写: P0 = phases/00-setup-and-tooling. D3 = P0/03-gpu-setup-and-cloud/docs/en.md, C = P0/03-gpu-setup-and-cloud/code/gpu_check.py, D4 = P0/04-apis-and-keys/docs/en.md, F = P0/04-apis-and-keys/code/first_api_call.py, FT = P0/04-apis-and-keys/code/first_api_call.ts, PT = P0/04-apis-and-keys/outputs/prompt-api-troubleshooter.md, D7 = P0/07-docker-for-ai/docs/en.md, DF = P0/07-docker-for-ai/code/Dockerfile, DC = P0/07-docker-for-ai/code/docker-compose.yml.

## 运行环境选择 (defaults, 5)
- 本地 NVIDIA GPU 免费，装 CUDA + cuDNN，适合日常与大数据集: D3:28-31
- Google Colab 免费版，Runtime > Change runtime type > T4 GPU: D3:33-36, 73
- 云端 GPU（Lambda、RunPod、Vast.ai）$0.20-2.00/hr，SSH 安装，正式训练: D3:38-41
- 第 1 至 3 阶段可在 CPU 流畅运行: D3:19, 91
- fp16 经验法则每参数 2 字节并留出激活余量: D3:131, 139

## 检查 GPU 环境 (annotated-code, 8 lines)
- torch.cuda.is_available(): D3:63, C:13
- torch.version.cuda: D3:64, C:20
- torch.cuda.get_device_name(0): D3:66, C:21
- get_device_properties(0) 与 total_memory / 1e9: C:23-24, 49
- params_fp16 = vram_gb * 1e9 / 2: C:50
- device 选型行: D3:94
- GPU 计时块前后调用 torch.cuda.synchronize(): D3:118-121, C:40-44

## 存储与使用 API 密钥 (flow, 5 steps)
1. export ANTHROPIC_API_KEY，切勿硬编码进代码: D4:45-48
2. .env 文件加入 .gitignore: D4:52-55, FT:24-25, 54
3. anthropic.Anthropic() 客户端: D4:66, F:15
4. 端点、密钥与包含 model、max_tokens、messages 的请求体: D4:31-34, F:37-41
5. content、usage、stop_reason 响应字段: D4:153

## 使用 SDK 发起首次调用 (annotated-code, 9 lines)
- anthropic.Anthropic(): D4:66
- LLM_MODEL 默认 claude-sonnet-5: D4:68, 79, F:5
- client.messages.create 传入 model、max_tokens=256、messages: D4:70-74
- response.content[0].text: D4:76
- response.usage.input_tokens 与 output_tokens: F:22

## 原始 HTTP 请求配置 (defaults, 6)
- https://api.anthropic.com/v1/messages, method="POST": D4:106, 118
- 从 ANTHROPIC_API_KEY 读取 x-api-key: D4:109
- anthropic-version 2023-06-01: D4:110
- LLM_MODEL 默认 claude-sonnet-5（无日期别名）: D4:113, 79
- max_tokens 256: D4:114
- MOCK 设为 "1" 时跳过网络请求: FT:3, 71

## API 常见错误排查 (troubleshooting, 7)
- 401 Unauthorized 密钥有误或缺失: PT:12, echo 检查 PT:21, D4:155
- 403 Forbidden: PT:13
- 429 Too Many Requests: PT:14
- 400 Bad Request: PT:15
- 500/502/503: PT:16
- Timeout 减小 max_tokens 或用流式: PT:17
- Connection refused 执行 curl -I https://api.anthropic.com: PT:18, 24

## 安装 Docker 与启用 GPU 访问 (command-table, 6)
- curl -fsSL https://get.docker.com | sh: D7:90
- sudo usermod -aG docker $USER 后注销重登: D7:91-92
- docker run hello-world: D7:99
- sudo apt-get install -y nvidia-container-toolkit: D7:114
- sudo nvidia-ctk runtime configure --runtime=docker 与 sudo systemctl restart docker: D7:115-116
- docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi: D7:122

## 常用基础镜像 (defaults, 4)
- nvidia/cuda:12.4.1-devel-ubuntu22.04 ~4 GB，含 nvcc 编译 flash-attn 与 bitsandbytes: D7:132-135
- nvidia/cuda:12.4.1-runtime-ubuntu22.04 ~1.5 GB，无编译器: D7:137-140
- pytorch/pytorch:2.6.0-cuda12.4-cudnn9-runtime ~6 GB: D7:142-145
- python:3.12-slim ~150 MB，仅 CPU: D7:147-150

## 构建并运行开发镜像 (annotated-code, 6 lines)
- docker build -t ai-dev -f .../Dockerfile .: D7:214
- docker run --rm -it --gpus all、-v $(pwd):/workspace、-v ~/models:/models、-p 8888:8888 与 jupyter 命令: D7:233-237
- 模型在重建后保留: D7:242, 263
- Dockerfile EXPOSE 8888: DF:49

## Compose 服务编排栈 (architecture, 4 nodes, 3 edges)
- 宿主机 ../../../、~/models、~/datasets 挂载到 ai-dev: DC:13-16
- ai-dev 映射 8888 端口并预留 nvidia GPU: DC:2-21
- qdrant 镜像 qdrant/qdrant:v1.12.5: DC:23-24
- qdrant_data 卷挂载到 /qdrant/storage: DC:28-32
- 通过服务名访问 http://qdrant:6333: D7:313

## Docker 常用任务 (task-table, 7)
- docker compose up -d: D7:310
- docker compose down -v 删除 qdrant 卷: D7:330-333
- docker compose exec ai-dev bash: D7:382
- docker images: D7:343
- docker system prune -a: D7:346
- docker exec -it <container_id> nvidia-smi: D7:349
- docker logs -f <container_id>: D7:355

## Docker 常见故障修复 (troubleshooting, 4)
- Mac 下找不到 torch==2.6.0+cu124，加 --platform=linux/amd64: D7:219, DF:1
- 无 GPU 时去掉 --gpus all 与 NVIDIA deploy 段: D7:219, 369
- 无挂载卷时 14 GB 模型下载消失: D7:242, 249
- 绑定 localhost 导致外部无法访问，改 host="0.0.0.0" 与 -p 5000:5000: D7:375, 384

## 实用技巧 (tips, 5)
- 首次 GPU 运行含启动初始化开销: D3:135
- 在 Colab 先跑 !nvidia-smi: D3:137
- 按课程需要配置密钥: D4:136
- 调试时直接看原始 HTTP 调用: D4:124
- 向 Dockerfile 添加包并利用缓存层重建: D7:364, 393
