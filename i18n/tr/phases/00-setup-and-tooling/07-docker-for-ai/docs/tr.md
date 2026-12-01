# 面向 AI'nın Docker(AI için Docker)

> 容器(Container) 让在我的机器上能运行成为过去──

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Dockerfile Construct Support GPU ∞ CUDA ∞ PyTorch ∞ AI 库 ∞ Docker 镜像 ∞
- 将宿主机(Host) katalog yüklenmesi için卷(Volume),模型、数据集和代码在容器重建后仍然保留
-  Configuration NVIDIA Container Toolkit, 容器 सक्षम GPU erişimi
- kullan Docker Composer 编排(Orkestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(Problem)

Siz pytorch 2.3 ̊CUDA 12.4 ̊Python 3.12 ̊Pytorch 2.3 ̊Python 3.12 ̊Pytorch 2.1 ̊CUDA 11.8 ̊Python 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 ̊Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch 3.10 Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch Pytorch 

AI projelerinin bağımlılığı genellikle yönetilmekte zorlaşır. Tipik teknikler arasında Python, PyTorch, CUDA, sürücü, cuDNN, sistem seviyesinin C kütüphanesi ve flash-attn bulunmaktadır. Bu türler belirli bir yazıcı sürümünün özel paketlerini gerektirir. Docker bunları aynı ayna içinde paketleyecek ve her yerde aynı şekilde çalışmasını sağlayacak.

## 概念(Konsep)

Docker kodunu 运行时 (Runtime) 库和系统工具ı bir ayrı birim olarak kaplanmıştır. Bu bir kaplama olarak anlaşılabilir.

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

### Neden AI projeleri özellikle Docker'a ihtiyaç duyarlar?

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码 cannot be running on CUDA 11.8 上.Docker CUDA 工具包隔离在容器内部,同时通过NVIDIA Container Toolkit共享宿主机的GPU 驱动──

2. **模型权重（Model Weights）很大。**70 milyarlık bir parametre modeli fp16'da 14 GB'yi oluşturuyor.

3. **多服务架构（Multi-service Architecture）很常见。**Gerçek AI  uygulaması sadece bir Python  skript değil, bir sunucu ı düşünerek ı kullanmak için ı kullanmak için ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullanmak ı kullan ı kullan ı kullan ı ı kullan ı ı kullan ı ı kullan ı ı kullan ı ı kullan ı ı kullan ı ı kullan ı ı ı kullan ı ı ı ı kullan ı ı ı ı kullan ı ı ı ı ı ı kullan ı ı ı ı ı ı ı ı kullan ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı                                                                                           

### 关键词汇(Key kelime birikimi)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### AI 中常见的容器模式 (İL'deki ortak konteyner kalıpları)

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

## 动手实现(Build It)

### 第 1 步:安装 Docker(Adım 1: Docker yükle)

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

### 第 2 步: NVIDIA GPU'ları için Linux'a uygun NVIDIA konteyner araç seti yükle

Bu, Docker'ın 容器'larına GPU'ya erişebilmesine izin verir. MacOS ve Windows'a (WSL2) kullanıcılar bu adımdan geçebilir.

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

Eğer GPU'nun bilgisini görüyorsan, araç paketinin normal çalışmasını açıkla.

### 第 3 步:理解基础镜像(Adım 3: Temel görüntüleri anlamak)

选择正确的基础镜像(Base Image), birkaç saatlik bir deney süresi tasarrufu yapılabilir.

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

### 第 4 步:编写AI 开发用Dockerfile(Adım 4: AI geliştirme için Dockerfile yazın)

Aşağıda `code/Dockerfile`İçinde Dockerfile, ayrılı olarak okuyun:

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

İlk inşaat biraz zaman gerektirir, çünkü CUDA 基础镜像和 PyTorchı indirmek için.

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`行中 `--platform=linux/amd64`Bu görüntü Mac üzerinde inşa edilebilir. CUDA'nın temel görüntüleri de arm64 versiyonunu sunar.`cu124`Tekerlek sadece x86_64'e doğru.`pip install torch==2.6.0+cu124`Toplantı raporları`No matching distribution found for torch==2.6.0+cu124`❖ sabit platform sonra, x86_64 镜像并通过真实运行: yapı hızı daha yavaş,容器也无法使用GPU(Mac 本身就不支持CUDA) ◦在Mac 上执行下文的 `docker run`命令时, lütfen kaldır `--gpus all` Apple Silicon üzerinde GPU kullanırken, MPS kullanmak için 1. sınıfın uygulanması gerekir.

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

"Jupyter" için:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(Adım 5: Veriler ve modeller için boyut montları)

卷挂载(Volume Mount) AI için 工作至关重要──没有它,下载的14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

Eğitim kitabında, yükleme yolundan yükleme modeli:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── ne kadar konteyner yeniden inşa edildiyse, yeniden yüklenmesi gerekmez──

### 第 6 步:用 Docker Compose 运行多服务 AI 应用(Adım 6: Docker Multi-servis AI uygulamaları için Compose)

Gerçek RAG  uygulaması, sunucu ve akım veritabanını düşünmelidir. Docker Composer bir emir ile birlikte çalıştırılabilir.

参见 `code/docker-compose.yml`- ...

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

Şimdi, AI  geliştirme konteynerleri servis adı ile ziyaret edilebilir.`http://qdrant:6333`Docker Compose otomatik olarak paylaşım ağı oluşturur.

AI 容器内部测试连接:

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

### 第 7 步:AI 工作中实用Docker 命令(Adım 7: AI çalışması için yararlı Docker komutları)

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

## 实际应用(Use It)

Şimdi, senin bir AI geliştirme ortamın var.

- Kullanım`docker compose up`Aynı zamanda geliştirme ve vektör veritabanı başlatıldı
- Kod, model ve verileri bir tomara yükleyerek yeniden inşa edilmek arasında kayıp içeriği önlemek
-  ders yeni Python  paketini gerektirir, Dockerfile'e katılır ve yeniden yapılandırılır
- Takım üyeleriyle Dockerfile paylaşın, böylece tamamen aynı ortamı elde edebilirler.

### GPU yok mu?

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器 hâlâ CPU tabanlı derslerde kullanılabilir.

## 练习(Eğitimler)

1. Dockerfile oluşturun ve konteyner içinde çalıştırın `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否从 AI 容器访问 `http://qdrant:6333/collections`Yukarıdaki Qdrant
3. - Ben de .`flask`加入 Dockerfile, yeniden yapılandır, 运行一个简单的API服务器──使用`-p 5000:5000`映射端口
4. Kullanım`docker images`查看镜像大小──尝试将基础镜像从 `devel`换成 `runtime`, तुलना

### 提示(İşaretler)

**练习 1。**Kullanım dersindeki emirler`docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`构建镜像,然后在 `docker run --rm ai-dev`İçeri girdi, içeri girdi, Mac'te çıkardı.`--gpus all`◊ Kapaklar basılmalıdır.`2.6.0`Başlangıç:

**练习 2。**- Evet .`code/`Şimdilik`docker compose up -d`, tekrar kullan `docker compose exec ai-dev bash` Giriş`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`JSON'u geri gönderirseniz, servise adı 网络上解析成功に表示します.

**练习 3。**Docker dosyası içinde bir satır ekle`RUN pip install flask`, yeniden inşa edilmesi, kullanılmaması`host="0.0.0.0"`启动服务,因为绑定到容器内本机开机的服务无法从主机访问――在本机开机`http://localhost:5000`确认端口映射生效──

**练习 4。**运行  İşlem`docker images ai-dev`并记下 SIZE 列数值──将 `FROM`Çıkışlar`devel`改为 `runtime`, yeni etiketle yeniden inşa edilmiştir ve iki görüntü ile karşılaştırıldığında, çalıştırma zamanı 镜省去了编译器和头文件──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
