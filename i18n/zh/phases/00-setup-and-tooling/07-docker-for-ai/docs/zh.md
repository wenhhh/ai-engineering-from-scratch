# 面向AI的Docker(Docker为AI)

> 容器 (容器) 让在我的机器上能运行成为过去.

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 通过Docker文件 构建支持GPU、包含CUDA、PyTorch 和AI库的Docker 镜像(图像)
- 将宿主机(Host) 目录挂载为卷(卷),让模型、数据集和代码在容器重建后仍然保留
- 配置NVIDIA容器工具包,让容器能够访问GPU
- 使用Docker 编排 编排 乐团) 多服务 AI 应用:推理服务器 输入服务器 加向量数据库 矢量数据库)

## 问题问题问题

你在笔记本电脑上使用 PyTorch 2.3、CUDA 12.4 和 Python 3.12 训练模型──同事使用 PyTorch 2.1、CUDA 11.8 和 Python 3.10──模型在对方机器上崩,但你的Docker文件可以在两个机器上使用──

基于AI项目,通常很难管理.典型技术包括Python,PyTorch,CUDA,驱动,cuDNN,系统级C库以及闪电,这些类型要求特定编译器版本的专用包.Docker将它们包装在同一镜子中,使其在各处运行相同的方式.

## 概念:概念

库和系统工具将代码运行时 (运行时间) 封装成一个隔离单元,称为容器. 可以理解为轻量级虚拟机 (虚拟机),但它共享主机操作系统内核 (内核),不运行自己的内核,因此几秒就能启动,而不是几分钟.

```mermaid
graph TD
    subgraph without["不使用 Docker"]
        A1["你的机器<br/>Python 3.12<br/>CUDA 12.4<br/>PyTorch 2.3"] -->|崩溃| X1["???"]
        A2["对方的机器<br/>Python 3.10<br/>CUDA 11.8<br/>PyTorch 2.1"] -->|崩溃| X2["???"]
        A3["服务器<br/>Python 3.11<br/>CUDA 12.1<br/>PyTorch 2.2"] -->|崩溃| X3["???"]
    end

    subgraph with_docker["使用 Docker：各处使用相同镜像（Image）"]
        B1["你的机器<br/>Python 3.12 | CUDA 12.4<br/>PyTorch 2.3 | 你的代码"]
        B2["对方的机器<br/>Python 3.12 | CUDA 12.4<br/>PyTorch 2.3 | 你的代码"]
        B3["服务器<br/>Python 3.12 | CUDA 12.4<br/>PyTorch 2.3 | 你的代码"]
    end
```

### 为什么人工智能项目特别需要Docker?

1. **GPU 驱动容易出兼容性问题。**库达 12.4 代码无法在库达 11.8 上运行.Docker 将CUDA 工具包隔离在容器内部,同时通过NVIDIA集装箱工具包共享主机的GPU 驱动.

2. **模型权重（Model Weights）很大。**一个70亿参数模型在fp16下占14GB──你不会希望每次重建都重新下载──Docker卷可以将主机模型目录挂在容器中──

3. **多服务架构（Multi-service Architecture）很常见。**真正的AI应用不仅仅是一个Python脚本,而是推理服务器,用于检索增强生成的向量数据库,可能还有Web前端.Docker Compose使用一个命令来编排这些服务.

### 关键词汇(关键词汇)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### 常见的容器模式 (常见的容器模式)

```text
开发容器（Dev Container）
  完整工具包、编辑器支持、Jupyter、调试工具。
  用于开发和实验。

训练容器（Training Container）
  精简配置，只包含训练脚本和依赖。
  在 GPU 集群上运行，无编辑器，无 Jupyter。

推理容器（Inference Container）
  为服务优化，镜像小，冷启动（Cold Start）快。
  在生产环境中位于负载均衡器（Load Balancer）之后。
```

```figure
s0-image-layers
```

## 动手实现(建立它)

### 第1步:安装Docker(第一步:安装Docker)

```bash
# macOS
brew install --cask docker
open /Applications/Docker.app

# Ubuntu
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Log out and back in for group change to take effect
```

验证:

```bash
docker --version
docker run hello-world
```

### 第2步:安装NVIDIA容器工具包,适用于配备NVIDIA GPU的Linux(步骤2:安装NVIDIA容器工具包 (Linux与NVIDIA GPU))

它使Docker容器能够访问GPU──macOS和Windows (WSL2) 用户可以跳过这个步骤;Docker桌面在这些平台上以不同的方式处理GPU直通 (GPU通过) .

```bash
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | sudo gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
curl -s -L https://nvidia.github.io/libnvidia-container/$distribution/libnvidia-container.list | \
    sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
    sudo tee /etc/apt/sources.list.d/nvidia-container-toolkit.list

sudo apt-get update
sudo apt-get install -y nvidia-container-toolkit
sudo nvidia-ctk runtime configure --runtime=docker
sudo systemctl restart docker
```

测试容器内能否访问GPU:

```bash
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

如果看到GPU信息,说明工具包正常工作.

### 第3步:理解基础镜像(步骤3:理解基础图像)

选择正确的基础镜像,可以省下几个小时调试时间.

```text
nvidia/cuda:12.4.1-devel-ubuntu22.04
  完整 CUDA 工具包，包含编译器。
  适用于：构建需要 nvcc 的包（flash-attn、bitsandbytes）
  大小：~4 GB

nvidia/cuda:12.4.1-runtime-ubuntu22.04
  仅含 CUDA 运行时，不含编译器。
  适用于：运行预先构建的代码
  大小：~1.5 GB

pytorch/pytorch:2.6.0-cuda12.4-cudnn9-runtime
  在 CUDA 基础上预装 PyTorch。
  适用于：跳过 PyTorch 安装步骤
  大小：~6 GB

python:3.12-slim
  不含 CUDA，仅支持 CPU。
  适用于：CPU 推理、轻量工具
  大小：~150 MB
```

### 第4步:编写AI 开发使用Dockerfile(步骤4:为AI开发写一个Dockerfile)

下面是`code/Dockerfile`中的Dockerfile,逐项阅读:

```dockerfile
FROM --platform=linux/amd64 nvidia/cuda:12.4.1-devel-ubuntu22.04

ENV DEBIAN_FRONTEND=noninteractive
ENV PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    software-properties-common \
    git \
    curl \
    build-essential \
    && add-apt-repository -y ppa:deadsnakes/ppa \
    && apt-get update && apt-get install -y --no-install-recommends \
    python3.12 \
    python3.12-venv \
    python3.12-dev \
    && rm -rf /var/lib/apt/lists/*

RUN update-alternatives --install /usr/bin/python python /usr/bin/python3.12 1

RUN curl -sSL https://raw.githubusercontent.com/pypa/get-pip/3b73145063be545b649ad9ca83ea8da5fc915a4f/public/get-pip.py -o /tmp/get-pip.py \
    && echo "a341e1a43e38001c551a1508a73ff23636a11970b61d901d9a1cad2a18f57055  /tmp/get-pip.py" | sha256sum -c - \
    && python /tmp/get-pip.py \
    && rm /tmp/get-pip.py \
    && update-alternatives --install /usr/bin/pip pip /usr/local/bin/pip3.12 1

RUN python -m pip install --no-cache-dir --upgrade pip setuptools wheel

RUN python -m pip install --no-cache-dir \
    torch==2.6.0+cu124 \
    torchvision==0.21.0+cu124 \
    torchaudio==2.6.0+cu124 \
    --index-url https://download.pytorch.org/whl/cu124

RUN python -m pip install --no-cache-dir \
    numpy \
    pandas \
    scikit-learn \
    matplotlib \
    jupyter \
    transformers \
    datasets \
    accelerate \
    safetensors

WORKDIR /workspace

VOLUME ["/workspace", "/models"]

EXPOSE 8888

CMD ["python"]
```

构建镜像:

```bash
docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .
```

首次构建需要一些时间,因为要下载CUDA 基础镜像和PyTorch──后续构建会使用缓存层 (存层) ──

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`行中的`--platform=linux/amd64`让这个镜像能够在Mac上构建.CUDA 基础镜像也提供了 arm64 版本,在Apple Silicon 上Docker 桌面会自动选择它;但 PyTorch 的 `cu124`轮子只面向x86_64,因此`pip install torch==2.6.0+cu124`其他地方的报道`No matching distribution found for torch==2.6.0+cu124`△固定平台后,会拉取x86_64 镜像并通过真实运行:构建速度较慢,容器也无法使用GPU(Mac 本身就不支持CUDA) ・在Mac上执行下文的`docker run`命令时,请删除`--gpus all`△需要在Apple Silicon上使用GPU时,应根据第01课时使用MPS版本在主机原生运行课程中;这个镜像则留给备备 NVIDIA GPU的x86_64 Linux 主机.

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

在容器内运行 Jupyter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第5步:为数据和模型挂载卷(第5步:数据和模型的量量)

卷挂载 (Volume Mount) 对AI工作至关重要.没有它,下载的14GB模型会在容器停止时消失.

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

在训练脚本中,从挂载路径加载模型:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在主机文件系统中. 不管重建多少次容器,都不必重新下载.

### 第6步:用Docker编译 运行多服务AI应用 步骤 6:多服务AI应用程序编译Docker)

真正的RAG 应用需要推理服务器和向量数据库.

参见`code/docker-compose.yml`其他:

```yaml
services:
  ai-dev:
    build:
      context: .
      dockerfile: Dockerfile
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu]
    volumes:
      - ../../../:/workspace
      - ~/models:/models
      - ~/datasets:/data
    ports:
      - "8888:8888"
    stdin_open: true
    tty: true
    command: jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root

  qdrant:
    image: qdrant/qdrant:v1.12.5
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - qdrant_data:/qdrant/storage

volumes:
  qdrant_data:
```

启动所有服务:

```bash
cd phases/00-setup-and-tooling/07-docker-for-ai/code
docker compose up -d
```

现在,AI 开发容器可以通过服务名访问位于`http://qdrant:6333`通过数据库的数据库,Docker 构建会自动创建共享网络.

从 AI 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

添加`-v`同时删除 卷:

```bash
docker compose down -v
```

### 第7步:AI 工作中实用Docker命令(第7步:AI工作的有用Docker命令)

```bash
# List running containers
docker ps

# List all images and their sizes
docker images

# Remove unused images (reclaim disk space)
docker system prune -a

# Check GPU usage inside a running container
docker exec -it <container_id> nvidia-smi

# Copy a file from container to host
docker cp <container_id>:/workspace/results.csv ./results.csv

# View container logs
docker logs -f <container_id>
```

## 实际应用 (使用它)

现在你拥有一个可复制的人工智能开发环境.

- 使用 `docker compose up`同时启动环境和量数据库开发
- 将代码,模型和数据挂在卷中,避免在重建之间丢失内容
- 课程需要新的Python包时,将其加入Docker文件并重建
- 让他们得到完全相同的环境.

### 没有GPU?

移除`--gpus all`标志和NVIDIA 部署配置块,容器仍然可用于基于CPU的课程──PyTorch 会检查到CUDA 缺失,并自动返回CPU──

## 练习(练习)

1. 构建Docker文件,并运行在容器内`python -c "import torch; print(torch.__version__)"`
2. 启动机器组合服务,验证能否从AI容器访问`http://qdrant:6333/collections`上的
3. 将`flask`加入Dockerfile,重建,在端口5000运行一个简单的API服务器.`-p 5000:5000`映射端口
4. 使用 `docker images`查看镜像大小. 尝试将基础镜像从.`devel`换成`runtime`较大小

### 提示(提示)

**练习 1。**使用本课中的命令`docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`构建镜像,然后在`docker run --rm ai-dev`在Mac上按本课说明删除`--gpus all`容器必须打印出来`2.6.0`开头的版本号.

**练习 2。**在`code/`目录运行`docker compose up -d`再使用`docker compose exec ai-dev bash`进入`ai-dev`服务终端――在容器内运行`curl http://qdrant:6333/collections`编译 网络上解析成功.

**练习 3。**在Docker文件中加上一行`RUN pip install flask`修建镜像,并使用`host="0.0.0.0"`启动服务,因为绑定到容器内本机上,本机上无法访问主机.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行`docker images ai-dev`并记下 列数值的尺寸.`FROM` 行里 `devel`改为`runtime`运行时间镜像省份的编译器和头文件.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
