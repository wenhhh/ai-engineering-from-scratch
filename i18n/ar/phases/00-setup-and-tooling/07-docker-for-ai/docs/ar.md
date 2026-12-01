# 面向 AI 的 Docker(Docker للذكاء الاصطناعي)

> حاوية (محتويات) دعـيـنـي أـتـركـب على آلـتـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـيـنـنـيـنـيـنـيـنـنـيـنـيـنـنـيـنـيـنـيـنـنـنـيـنـيـنـنـيـنـيـنـنـيـنـيـنـنـنـيـنـنـيـنـنـيـنـنـنـيـنـنـيـنـنـيـنــنـنـيـنـنــــنــنـيـنـنـيـنـنـــــــنــــنـــــنـــــنـنــــــــــــــــنــــــــــــنـــ

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- من خلال ملف Docker 构建支持 GPU、包含 CUDA、PyTorch 和 AI 库的 Docker 镜像(صورة)
- 将宿主机(Host)目录挂载为卷(Volume),让模型、数据集和代码在容器重建后仍然保留
-  تكوين NVIDIA حاوية أدوات، جعل الحاوية قادرة على الوصول إلى GPU
- استخدام Docker Compose 编排(Orchestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## مشكلة (المشكلة)

أنت تستخدم في الكمبيوتر المحمول PyTorch 2.3、CUDA 12.4 و Python 3.12  تدريب النموذج‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

يعتمد مشروع AI  من الصعب إدارته  التقنية النموذجية  تشمل Python  PyTorch  CUDA  محرك  cuDNN  نظام درجة C 库، فضلا عن فلاش-attn  هذا النوع يتطلب إصدارات محددة للمؤلفة  Docker سوف يضعها في نفس المرآة، حتى يتم تشغيلها في كل مكان بنفس الطريقة 

## مفهوم (المفهوم)

سوف Docker سوف كود ̇ تشغيل وقت ̇ تشغيل ̇库 ̇ و نظام أدوات محجوزة في وحدة منفصلة، تسمى حاوية. يمكن فهمها على أنها جهاز افتراضي خفيف المستوى، ولكن يمكن أن تشارك المضيف النظام التشغيلي النووي، النووي، لا تعمل النووي الخاص بها، لذلك يمكن أن تشغيل بضع ثوان، وليس بضع دقائق.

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

### لماذا تحتاج المشاريع الذكاء الاصطناعي خاصة إلى Docker ((لماذا تحتاج مشاريع الذكاء الاصطناعي إلى Docker أكثر من معظم)

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码不能在 CUDA 11.8 上运行──Docker سوف CUDA 工具包隔离在容器内部,同时通过NVIDIA Container Toolkit共享宿主机的 GPU 驱动──

2. **模型权重（Model Weights）很大。**نموذج واحد من 70 مليار عنصر في fp16 يحتوي على 14 جيجابايت. لا تريد إعادة تحميل كل مرة إعادة بناء.

3. **多服务架构（Multi-service Architecture）很常见。**التطبيقات الحقيقية لـ AI ليست مجرد كتابة Python ، بل هي خدمة تقييمية تستخدم لتحقيق زيادة قوة إنتاج البيانات المتقدمة لـ RG ، وربما هناك موقع ويب على الجهة الأولى.

### 关键词汇(ملفاظ المفتاح)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### النمط المشترك في الحاويات في الذكاء الاصطناعي)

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

## 动手实现(بنيها)

### 第 1 步:安装 Docker(خطوة 1: إثباط Docker)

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

### 第 2 步: تنصيب NVIDIA Container Toolkit ، مناسب لتجهيز NVIDIA GPU من لينكس(خطوة 2: تثبيت NVIDIA Container Toolkit (لينكس مع NVIDIA GPU))

يسمح للمستخدمين بـ "دوكر" بالوصول إلى "جيبيو" بـ "ماكوس" و "ويندوز" (WSL2) ، حيث يمكن للمستخدمين تجاوز هذه الخطوة.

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

إذا رأيت معلومات الجيبو، فلنشرح أن المعدات تعمل بشكل طبيعي.

### 第 3 步: فهم الأساس镜像(خطوة 3: فهم الصور الأساسية)

选择正确的基础镜像(Base Image) ، يمكن أن توفر عدد ساعات لتجربة الوقت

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

### 第 4 步:编写AI 开发使用Dockerfile(خطوة 4: كتابةDockerfile لتطوير AI)

أسفل هو`code/Dockerfile`中的 Dockerfile,逐项阅读:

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

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM` 行中`--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本,Docker Desktop 在Apple Silicon 上会自动选择它;但 PyTorch 的 `cu124`العجلة  فقط في الاتجاه x86_64, لذلك `pip install torch==2.6.0+cu124`المرتبة الأولى`No matching distribution found for torch==2.6.0+cu124` منصة ثابتة بعد، سوف تأخذ x86_64 镜像并通过仿真运行: إنشاء أسرع بطيئة، الحاوية أيضا لا يمكن استخدام GPU(Mac 本身就不支持 CUDA) `docker run`命令时,请删除 `--gpus all` تحتاج إلى استخدام الجيبو في أبل سيليكون ، يجب أن تستخدم في المرحلة الأولى من الدورة إصدار MPS  في المضيف الموقع الناتج في الدورة التشغيل الأصلية ؛ هذا الصورة تترك لتجهيز جيبو NVIDIA x86_64 لينكس 主机。

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

في حاوية:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(خطوة 5: صبوحات حجم للبيانات والنماذج)

卷挂载(Volume Mount) للذكاء الاصطناعي 工作至关重要──没有它,下载的14GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

في كتاب التدريب، من النموذج التسلل إلى النموذج التسلل:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统── مهما أعاد بناء الحاويات،都不必重新下载──

### 第 6 步: باستخدام Docker Compose 运行多服务 AI 应用(خطوة 6: Docker Compose للتطبيقات متعددة الخدمات AI)

تطبيقات RAG الحقيقية تحتاج إلى إضافة الخادم إلى قاعدة بيانات السموم.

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

الآن، يمكن أن يطور الوعاء الاصطناعي حاوية من خلال خدمة`http://qdrant:6333`قاعدة بيانات النطاقات.

من AI 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

إضافة`-v`, مع حذف 卷:

```bash
docker compose down -v
```

### 第7 步:AI 工作中实用 Docker 命令(خطوة 7: أوامر Docker مفيدة للعمل في AI)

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

## 实际应用(استعمل ذلك)

الآن لديك إصلاحي للذكاء الاصطناعي في بيئة تطويرها.

- استخدام `docker compose up`في نفس الوقت بدء تطوير البيانات البيئية والحجم
- إرسال الموديل والبيانات إلى الكتلة ، لتجنب فقدان المحتوى بين إعادة البناء
- المدرسة تحتاج إلى Python 包 جديدة، ويشاركها في Dockerfile ويعيد بناؤها
- مشاركة الملفات الدوكر مع أعضاء الفريق، والسماح لهم الحصول على نفس البيئة تماما.

### لا يوجد GPU؟

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器仍可用于基于CPU课程──PyTorch 会检查 CUDA 缺失,并自动回归CPU──

## 练习(تمارين)

1. إنشاء Dockerfile، وتشغيلها في الحاوية `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否 from AI 容器访问 `http://qdrant:6333/collections`العليا
3. ستعمل`flask`加入 Dockerfile, إعادة بناء, على المحطة 5000 运行简单的API 服务器──使用 `-p 5000:5000`映射端口
4. استخدام `docker images`查看镜像大小──尝试将基础镜像从 `devel`换成 `runtime`, مقارنة

### 提示(معلومات)

**练习 1。**استخدام本课中的命令 `docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`بناء المشاهد، ثم في`docker run --rm ai-dev`في النظام الآلي`--gpus all`يجب أن تكون المكونة مطبوعة`2.6.0`إصدار أولى

**练习 2。**في`code/`目录运行 `docker compose up -d`, استعمل ثانية`docker compose exec ai-dev bash`دخول`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`إذا أعدت JSON، تشرح اسم الخدمة في التركيب

**练习 3。**في ملف دوكر 中加上一行 `RUN pip install flask`, إعادة بناء الصورة ,并使用 `host="0.0.0.0"` إطلاق الخدمة، لأن خدمة المضيف المحلي مقيدًا في الحاوية لا يمكن الوصول إليها من المضيف.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行 `docker images ai-dev`并记下 SIZE 列数值──将 `FROM`في`devel`改为 `runtime`، مع علامة جديدة إعادة بناء ومقارنة مع اثنين من الصور الكبيرة؛ الوقت المطلوب  الصورة في الوصول إلى المُعدّل والملف المُرَتَبِع.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
