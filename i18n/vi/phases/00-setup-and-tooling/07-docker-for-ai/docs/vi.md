# 面向 AI của Docker(Docker cho AI)

> 容器(Container) để  trên máy của tôi có thể vận hành  trở thành quá khứ。

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Thông qua Dockerfile  cấu trúc hỗ trợ GPU 包含 CUDA、PyTorch 和 AI 库的 Docker 镜像(Image)
- 将宿主机(Host)目录挂载为卷(Volume),让模型、数据集和代码在容器重建后仍然保留
-  cấu hình NVIDIA Container Toolkit, để容器 có thể truy cập GPU
- Sử dụng Docker Compose 编排(Orchestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(Vấn đề)

Bạn sử dụng PyTorch 2.3 ̊CUDA 12.4 ̊Python 3.12 ̊ trên máy tính xách tay ̊ bạn đã luyện tập mô hình. Bạn đang sử dụng PyTorch 2.1 ̊CUDA 11.8 ̊Python 3.10 ̊ mô hình trên máy tính đối phương bị hỏng, nhưng Dockerfile của bạn có thể được sử dụng trên cả hai máy tính.

Việc phụ thuộc vào các dự án AI thường rất khó quản lý. Các kỹ thuật điển hình bao gồm Python, PyTorch, CUDA, ổ đĩa, cuDNN, hệ thống cấp C, cũng như flash-attn.

## 概念(The Concept)

Docker sẽ mã hóa, chạy thời gian, bộ và các công cụ hệ thống được đóng gói thành một đơn vị tách biệt, được gọi là容器. Có thể hiểu nó là một máy ảo hạng nhẹ, nhưng nó không hoạt động trong hạt nhân của chính nó, vì vậy chỉ vài giây mới có thể khởi động, chứ không phải vài phút.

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

### Tại sao AI  dự án đặc biệt cần Docker (( Tại sao AI dự án cần Docker nhiều hơn hầu hết)

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码 không thể hoạt động trên CUDA 11.8 Docker sẽ tách CUDA 工具包 trong container bên trong, đồng thời thông qua NVIDIA Container Toolkit chia sẻ máy chủ của máy chủ 驱动.

2. **模型权重（Model Weights）很大。**Một mô hình có số lượng 70 tỷ tham số trong fp16 chiếm 14 GB. Bạn không muốn mỗi lần xây dựng lại được tải lại.

3. **多服务架构（Multi-service Architecture）很常见。**Thực tế AI  ứng dụng không chỉ là một Python 脚本, mà còn là một máy chủ n dụng để kiểm tra tăng cường sản xuất n hệ thống tăng cường truy cập, có thể còn là Web n đầu.

### 关键词汇(Key từ vựng)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### AI 中常见的容器模式(Phần thức chứa thông thường trong AI)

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

## 动手实现(Construit It)

### 第 1 步:安装 Docker(Bước 1: Lắp đặt Docker)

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

### 第 2 步: cài đặt NVIDIA Container Toolkit, phù hợp để trang bị NVIDIA GPU của Linux(Bước 2: cài đặt NVIDIA Container Toolkit (Linux với NVIDIA GPU))

Nó cho phép các thiết bị Docker có thể truy cập GPU.MacOS và Windows.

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

测试容器内能否访问 GPU:

```bash
docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi
```

Nếu thấy thông tin của GPU, hãy chỉ ra công cụ hoạt động bình thường.

### 第 3 步: hiểu cơ sở镜像(Bước 3: hiểu hình ảnh cơ bản)

选择正确的基础镜像(Base Image), có thể tiết kiệm một vài giờ调试时间──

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

### 第 4 步:编写 AI 开发使用 Dockerfile(Step 4: Tạo một Dockerfile cho phát triển AI)

Đứng dưới đây là`code/Dockerfile`Trung của Dockerfile, từng bài đọc:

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

首次构建需要一些时间,因为要下载CUDA 基础镜像和 PyTorch──后续构建会使用缓存层(Cached Layer)──

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`行中 `--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本,Docker Desktop在Apple Silicon上会自动选择它;但PyTorch 的 `cu124`bánh xe chỉ hướng x86_64, vì vậy `pip install torch==2.6.0+cu124`Các báo cáo cấp độ`No matching distribution found for torch==2.6.0+cu124`❖ Phương trình cố định sau đó, sẽ kéo x86_64 镜像并通过仿真运行: xây dựng tốc độ chậm hơn,容器 cũng không thể sử dụng GPU(Mac 本身就不支持 CUDA) ◦ trên Mac 上执行下文的 `docker run`命令时,请删除 `--gpus all` cần sử dụng GPU trên Apple Silicon, nên theo mục 01  lớp sử dụng MPS  phiên bản trên máy chủ để chạy bản thân; bức ảnh này được để lại để trang bị cho NVIDIA GPU của x86_64 Linux 主机。

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

Trong容器内运行 Jupyter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(Bước 5: Lập khối lượng cho dữ liệu và mô hình)

卷挂载(Volume Mount) đối với AI 工作至关重要──没有它,下载的14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

Trong bài viết tập luyện, từ ải tải

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── dù tái xây dựng bao nhiêu lần,都不必重新下载──

### 第 6 步: dùng Docker Compose 运行多服务 AI 应用(Step 6: Docker Compose cho các ứng dụng AI đa dịch vụ)

Thực tế RAG  ứng dụng cần phải tính toán máy chủ và kho dữ liệu khối lượng. Docker Compose sử dụng một lệnh để chạy cùng lúc.

参见 `code/docker-compose.yml`- Có thể là:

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

Bây giờ, AI  phát triển dung lượng có thể thông qua dịch vụ`http://qdrant:6333` Docker Compose sẽ tự động tạo mạng chia sẻ

Từ AI 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

添加 `-v`, đồng thời xóa qudrant 卷:

```bash
docker compose down -v
```

### 第 7 步:AI 工作中实用Docker命令(Step 7: Docker lệnh hữu ích cho công việc AI)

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

## 实际应用( Sử dụng nó)

Bây giờ bạn có một AI có thể thực hiện được  phát triển môi trường.

- Sử dụng `docker compose up`Đồng thời bắt đầu phát triển môi trường và dữ liệu khối lượng
- Đưa mã, mô hình và dữ liệu lên các tập, tránh bị mất nội dung trong quá trình xây dựng lại
- 课程 cần Python mới 包时, sẽ tham gia Dockerfile và xây dựng lại
- Chia sẻ Dockerfile với thành viên nhóm, cho họ có được hoàn toàn cùng một môi trường.

### Không có GPU?

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器 vẫn có thể được sử dụng dựa trên các khóa học dựa trên CPU。PyTorch 会检查 CUDA 缺失,并自动返回 CPU。

## 练习(Các bài tập)

1.  cấu trúc Dockerfile, và vận hành trong容器 `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否 từ AI 容器访问 `http://qdrant:6333/collections`Cao cấp
3. sẽ`flask`加入 Dockerfile, tái cấu trúc, trên cổng 5000 运行一个简单的API 服务器──使用`-p 5000:5000`映射端口
4. Sử dụng `docker images`查看镜像大小──尝试将基础镜像从 `devel`换成 `runtime`, so sánh lớn

### 提示(Công cớ)

**练习 1。**使用本课中的命令 `docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`构建镜像, rồi trong `docker run --rm ai-dev`Trong vận hành, nhập kiểm tra.`--gpus all`◊ Bảng phải được in ra`2.6.0`开头的版本号――

**练习 2。**Trong `code/`目录运行 `docker compose up -d`, tái sử dụng`docker compose exec ai-dev bash` vào `ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`Nếu trả lại JSON,说明 dịch vụ tên trong composing 网络上解析成功。

**练习 3。**Trong file Docker 中加上一行 `RUN pip install flask`, tái cấu trúc hình ảnh,并使用 `host="0.0.0.0"` khởi động dịch vụ, vì bị ràng buộc vào container trong dịch vụ của localhost không thể truy cập từ máy chủ.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行 `docker images ai-dev`并记下 SIZE 列数值──将 `FROM`行里 `devel`改为 `runtime`, sử dụng thẻ mới xây dựng lại và đối với hai hình ảnh lớn; thời gian chạy 镜像省去了 biên dịch viên và các tập tin chính.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
