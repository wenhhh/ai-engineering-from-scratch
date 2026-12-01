# 面向AI के लिए Docker(Docker)

> 容器(कंटेनर)                                                                                                                                                                                                                                                           

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- Dockerfile के माध्यम से 构建支持GPU、包含CUDA、PyTorch 和 AI 库的Docker 镜像(Image)
- 将宿主机(Host) सूची में भाग के लिए लटकन (Volume), मॉडल, डेटासेट और कोड को कंटेनर में पुनर्निर्माण के बाद भी बनाए रखा जाना चाहिए
-  config NVIDIA कंटेनर टूलकिट, allow容器 सक्षम पहुँच GPU
- उपयोग Docker Composer 编排(ऑर्केस्ट्रेट)多服务 AI 应用:推理服务器(इन्फरेंस सर्वर)加向量数据库(वेक्टर डेटाबेस)

## 问题(प्रश्न)

आप लैपटॉप कंप्यूटर पर PyTorch 2.3、CUDA 12.4 और Python 3.12  प्रशिक्षण मॉडल का उपयोग करते हैं। सहकर्मी PyTorch 2.1、CUDA 11.8 और Python 3.10  उपयोग करते हैं। मॉडल दूसरे मशीन पर टूट जाता है, लेकिन आपकी Dockerfile दोनों मशीनों पर इस्तेमाल की जा सकती है।

एआई परियोजनाओं पर निर्भरता का प्रबंधन करना कठिन होता है। विशिष्ट तकनीक में पाइथन, पाइटॉर्च, क्यूडीए, ड्राइविंग, क्यूडीएनएन, सिस्टम क्लास सी-बुक, और फ्लैश-एटएन शामिल हैं।

## 概念(कन्सेप्ट)

डॉकर कोड को परिभाषित करेगा, संचालन समय, रनटाइम, भंडारण और सिस्टम उपकरण को एक अलग इकाई में पैक किया जाएगा, जिसे कंटेनर कहा जाता है। इसे हल्के स्तर के वर्चुअल मशीन, वीएम के रूप में समझा जा सकता है, लेकिन यह होस्ट ऑपरेटिंग सिस्टम के आंतरिक नाभिक को साझा करता है।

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

### क्यों AI  परियोजनाओं को विशेष रूप से Docker की आवश्यकता है

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码无法在 CUDA 11.8 上运行──Docker 将 CUDA 工具包隔离在容器内部,同时通过NVIDIA कंटेनर टूलकिट共享宿主机的GPU 驱动──

2. **模型权重（Model Weights）很大。**एक 70 अरब पैरामीटर का मॉडल fp16 में है जो 14 GB का है। आप हर बार पुनर्निर्माण करना नहीं चाहते हैं।

3. **多服务架构（Multi-service Architecture）很常见。**असली एआई  अनुप्रयोग केवल एक पायथन 脚本 नहीं है, बल्कि एक सर्वर  को अनुशंसा करता है, जो रिट्रीवल-अगमेंटेड जनरेशन, आरएजी) के लिए उपयोग किया जाता है, और वेब पूर्व端  को भी शामिल करता है।

### 关键词汇(की शब्दावली)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### AI 中常见的容器模式 (आइ में सामान्य कंटेनर पैटर्न)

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

## 动手实现(यह निर्माण)

### 第 1 步:安装 Docker(चरण 1: Docker स्थापित करें)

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

### 第 2 步:安装 NVIDIA कंटेनर टूलकिट, NVIDIA GPU के लिनक्स के लिए उपयुक्त

यह Docker 容器 को GPU ⋅ macOS और Windows ⋅ WSL2 तक पहुँचने में सक्षम बनाता है।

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

यदि आप GPU  सूचना देख रहे हैं, तो उपकरण के सामान्य काम का विवरण दें।

### 第 3 步:理解基础镜像(चरण 3: मूल छवियों को समझें)

选择正确的基础镜像(Base Image),可以省省数小时调试时间──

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

### 第 4 步:编写AI 开发用Dockerfile(चरण 4:AI विकास के लिए एकDockerfile लिखें)

नीचे है `code/Dockerfile`中的 डॉकरफाइल,逐项阅读:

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

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`行中 `--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本, Apple Silicon 上的Docker Desktop 无锡机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机机`cu124`पहिया  केवल x86_64 की ओर मुड़ता है, इसलिए `pip install torch==2.6.0+cu124`सोलुगस्तर会报错 `No matching distribution found for torch==2.6.0+cu124`❖ फिक्स्ड प्लेटफार्म के बाद, ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ `docker run`命令时, कृपया हटाने `--gpus all`◊ Apple Silicon पर GPU का उपयोग करते समय, अनुच्छेद 01 के अनुसार MPS का उपयोग करना चाहिए।

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

容器内运行 Jupyter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(चरण 5: डेटा और मॉडल के लिए मात्रा माउंट)

卷挂载(Volume Mount) AI 工作至关重要──没有它,下载的14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

प्रशिक्षण स्क्रिप्ट में, से संलग्न पथ लोड मॉडलः

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── चाहे कितनी भी बार कंटेनर पुनर्निर्माण किया जाए, पुनः डाउनलोड करने की आवश्यकता नहीं है──

### 第 6 步:用 डॉकर कम्पोज 运行多服务 AI 应用(स्टेप 6: मल्टी-सर्विस AI ऐप्स के लिए डॉकर कंपोज)

वास्तविक RAG अनुप्रयोगों को सर्वर और वेटमेंट डेटाबेस पर विचार करने की आवश्यकता होती है।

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

अब, एआई  विकसित कंटेनर सेवा के माध्यम से किया जा सकता है`http://qdrant:6333`का वेटमेंट डाटाबेस── डॉकर कंपोज स्वचालित रूप से साझा नेटवर्क बनाना──

से एआई 容器内部测试连接:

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

### 第 7 步:AI 工作中实用Docker 命令(चरण 7: AI काम के लिए उपयोगीDocker आदेश)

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

## 实际应用(इसे उपयोग करें)

अब आपके पास एक व्यवहार्य एआई विकास वातावरण है।

- उपयोग `docker compose up`पर्यावरण और वेक्टर डेटाबेस के विकास को प्रारंभ करते समय
- कोड, मॉडल और डेटा को वॉल में लटकाने से बचें, ताकि पुनर्निर्माण के बीच सामग्री खो न जाए
-  पाठ्यक्रम के लिए नए पायथन 包 जब, इसे जोड़ने Dockerfile और फिर से निर्माण
- टीम के सदस्यों के साथ Dockerfile साझा करें, उन्हें पूरी तरह से एक ही वातावरण प्राप्त करने दें।

### 没有GPU?(कोई GPU नहीं?

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器 अभी भी CPU आधारित पाठ्यक्रमों में उपयोग किया जा सकता है──PyTorch 会检测到CUDA 缺失,并自动回归CPU──

## 练习(अनुশীলन)

1. Dockerfile का निर्माण करें, और इसे कंटेनर में संचालित करें `python -c "import torch; print(torch.__version__)"`
2. 启动 डॉकर-कंपोज 服务,验证能否从 AI 容器访问 `http://qdrant:6333/collections`ऊपर का Qdrant
3. `flask`加入 Dockerfile, पुनः निर्माण, पोर्ट 5000 运行一个简单的API 服务器──使用 `-p 5000:5000`映射端口
4. उपयोग `docker images`查看镜像大小──尝试将基础镜像从 `devel`换成 `runtime`, तुलनात्मक रूप से बड़ा

### 提示(सूझाव)

**练习 1。**प्रयोग本课中的命令 `docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `docker run --rm ai-dev`अंदर चलें, बाहर निकलें, बाहर निकलें`--gpus all`◊ कंटेनर को छापकर निकालना होगा `2.6.0`开头的版本号――

**练习 2。**`code/`वर्तमान में`docker compose up -d`, पुनः उपयोग `docker compose exec ai-dev bash`प्रवेश`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`; यदि JSON लौटाएं, तो विवरण सेवानाम在 रचना 网络上解析成功──

**练习 3。**डॉकरफ़ाइल में एक पंक्ति जोड़ा `RUN pip install flask`, पुनः निर्माण दर्पण,并使用 `host="0.0.0.0"` प्रारंभ सेवा, क्योंकि कंटेनर में बंधे स्थानीय होस्ट की सेवा मेजबान द्वारा नहीं देखी जा सकती है `http://localhost:5000`确认端口映射生效──

**练习 4。**运行 `docker images ai-dev`并记下 列数值的尺寸`FROM` 行里 `devel`改为 `runtime`, नए टैग के साथ पुनर्निर्माण और दो बड़ी छवि के लिए; रनटाइम 镜像省 गया संकलक और शीर्षक फ़ाइलों में

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
