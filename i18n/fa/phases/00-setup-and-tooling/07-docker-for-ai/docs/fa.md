# 面向 AI 的 Docker(Docker برای AI)

> ظرف ظرفي که ميتونه از زمان گذشته استفاده کنه

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- 通过 فایل Docker 构建 پشتیبانی از GPU 包含 CUDA、PyTorch 和 AI 库的 Docker 镜像(تصاویر)
- 将宿主机(Host) فهرست به عنوان卷(Volume) ، اجازه دهید مدل、数据集和代码 در ظرف بازسازی هنوز باقی مانده
- 配置 NVIDIA Container Toolkit,让容器能够访问 GPU
- استفاده از Docker ترکیب 编排(اورکسترات)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(مشکل)

شما در لپ تاپ کامپیوتر استفاده می کنید PyTorch 2.3、CUDA 12.4 و Python 3.12  مدل را آموزش داده اید。 همکاران شما از PyTorch 2.1、CUDA 11.8 و Python 3.10 استفاده می کنند。 مدل در دستگاه های دیگری خراب شده است، اما فایل Docker شما می تواند در هر دو دستگاه استفاده شود。

وابستگی به پروژه های AI معمولاً بسیار دشوار است. تکنیک های معمولی شامل Python, PyTorch, CUDA, drive, cuDNN, C 库 سیستم, و همچنین flash-attn این نوع نیاز به بسته بندی ویژه ای از نسخه های محدودی سازنده دارد.

## مفهوم

Docker 将代码、运行时((Runtime)、库和系统工具 را به یک واحد جداگانه بسته بندی می کند، به عنوان容器.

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

### چرا پروژه های هوش مصنوعی به خصوص به Docker نیاز دارند؟

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码无法在 CUDA 11.8 上运行──Docker CUDA 工具包隔离在容器内部,同时通过NVIDIA Container Toolkit共享宿主机的 GPU 驱动──

2. **模型权重（Model Weights）很大。**یک مدل ۷۰ میلیارد پارامتر در fp16 زیر ۱۴ جی بی است. شما نمی خواهید هر بار بازسازی و بار دیگر دانلود شود.

3. **多服务架构（Multi-service Architecture）很常见。**استفاده واقعی از هوش مصنوعی نه تنها یک اسکریپت پایتون است بلکه یک سرویس دهنده است که برای بررسی و افزایش تولیدات (Retrieval-Augmented Generation، RAG) استفاده می شود.

### 关键词汇(کلمه کلیدی)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### مدل ظرف های AI 中常见的容器模式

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

## 动手实现(بنیادش کنید)

### 第 1 步:安装 Docker( مرحله 1: نصب Docker)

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

### 第 2 步:安装 NVIDIA Container Toolkit,适用于配备 NVIDIA GPU 的 Linux( مرحله 2: نصب NVIDIA Container Toolkit (Linux با NVIDIA GPU))

این اجازه می دهد تا ظرف های Docker قادر به دسترسی به GPUها باشد.MacOS و Windows (WSL2) کاربران می توانند این مرحله را رد کنند.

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

اگه اطلاعات گپيو رو ديدي، شرح بده که ابزارها کارشون خوبه.

### 第3 步: درک基础镜像( مرحله 3: درک تصاویر پایه)

选择正确的基础镜像(Base Image) ، می توان به مدت چند ساعت زمان استفاده کرد.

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

### 第4 步:编写 AI 开发用 Dockerfile( مرحله 4: نوشتن یک Dockerfile برای توسعه AI)

اون پایین`code/Dockerfile`در میان فایل های Docker، به صورت جداگانه:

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

首次构建需要一些时间,因为要下载 CUDA 基础镜像和 PyTorch──后续构建会使用缓存层(Cached Layer)──

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`در میان`--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本,Docker Desktop在Apple Silicon 上会自动选择它;但PyTorch 的 `cu124`چرخ فقط به سمت x86_64 است، بنابراین`pip install torch==2.6.0+cu124`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`No matching distribution found for torch==2.6.0+cu124`△ بعد از نصب، می گیرم x86_64 镜像并通过仿真运行: ساخت سرعت کندتر،容器 نیز نمی تواند از GPU استفاده کند(Mac خود خود به طور کامل پشتیبانی نمی کند CUDA)  در Mac 上执行下文的 `docker run`命令时, لطفا حذف کنید `--gpus all` نیاز به استفاده از GPU در Apple Silicon  باید طبق ماده 01                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

در ظرف کار کردن Jupyter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷( مرحله 5: حجم نصب برای داده ها و مدل ها)

卷挂载(Volume Mount) برای AI 工作至关重要──没有它,下载的 14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

در آموزش اسکرپتون از راه های نصب

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中──不管重建容器多少次都不必重新下载──

### 第 6 步: با استفاده از Docker Compose 运行多服务 AI 应用( مرحله 6: Docker Compose برای برنامه های AI چند سرویس)

واقعاً RAG  برنامه نیاز به استفاده از سرور و مخزن داده های محرک دارد.

参见 `code/docker-compose.yml`:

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

حالا، هوش مصنوعی  توسعه ظرف می تواند از طریق سرویس نام بازدید در واقع `http://qdrant:6333`با استفاده از این ابزار، می توان به طور خودکار شبکه های مشترک را ایجاد کرد.

از AI 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

添加 `-v`,同时删除 qdrant 卷:

```bash
docker compose down -v
```

### 第7 步:AI 工作中实用Docker 命令( مرحله 7: دستورات مفید Docker برای کار AI)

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

## 实际应用(استفاده کنید)

در حال حاضر شما یک محیط توسعه هوش مصنوعی قابل اجرا دارید.

- استفاده کنید`docker compose up`در عین حال شروع به توسعه پایگاه داده محیط و محور
- کد، مدل و داده ها را به صورت ورق نصب کنید تا از بین رفتن محتوا در بین بازسازی جلوگیری شود
-  دوره نیاز به Python جدید 包时, آن را به Dockerfile اضافه کنید و دوباره ساخت
- با اعضای تیم، فایل Docker را به اشتراک بگذارید، اجازه دهید آنها کاملاً یک محیط مشابه را داشته باشند.

### هيچ گپيوي نداره؟

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器 هنوز هم قابل استفاده بر اساس CPU درسی.

## تمرینات

1.  ساخت فایل Docker و در آن ظرف اجرا شود `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否 از AI 容器访问 `http://qdrant:6333/collections`بالاى Qdrant
3. .`flask`加入 Dockerfile, بازسازی, در بندر 5000 运行一个简单的API 服务器──使用`-p 5000:5000`映射端口
4. استفاده کنید`docker images`查看镜像大小──尝试将基础镜像从 `devel`换成 `runtime`، نسبت به بزرگ

### 提示(مسلحات)

**练习 1。**استفاده از دستورات در کلاس`docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`构建镜像,然后在 `docker run --rm ai-dev`در مک بر اساس این آموزش حذف شد`--gpus all`◊ ظرف باید چاپ شود`2.6.0`开头的版本号――

**练习 2。**در`code/` 目录运行`docker compose up -d`، دوباره استفاده کن`docker compose exec ai-dev bash` وارد شدن`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`اگر JSON را برگردانید، توضیح نام سرویس در ترکیب 网络上解析成功。

**练习 3。**در دوکرفايل 中加上一行 `RUN pip install flask`, بازسازی عکس ,并使用 `host="0.0.0.0"`启动服务, چون بسته به ظرف, خدمات میزبان محلی نمی تواند از میزبان بازدید شود.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行 `docker images ai-dev`并记下 SIZE 列数值──将 `FROM`در خط`devel`改为 `runtime`, با برچسب جدید بازسازی و نسبت به دو عکس بزرگ; زمان اجرا  عکس به دستگاه ویرایشگر و عنوان فایل ها پرداخت.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
