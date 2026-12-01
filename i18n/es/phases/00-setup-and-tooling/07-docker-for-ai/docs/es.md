# 面向 AI de Docker(Docker para la IA)

> 容器(contenedor) Deja que el  en mi máquina pueda funcionar  en el pasado.

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- A través de archivo de Docker Construir soporte para GPU ✓ Incluye CUDA ✓ PyTorch y ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ 
- 将宿主机(Host)目录挂载为卷(Volume),让模型、数据集和代码在容器重建后仍然保留
- Configurar NVIDIA Container Toolkit, hacer que el contenedor pueda acceder a la GPU
- Utiliza Docker Compose 编排(Orquestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(El problema)

Usas PyTorch 2.3 ̊CUDA 12.4 ̊Python 3.12 ̊ en tu ordenador portátil.

La dependencia de los proyectos de IA es difícil de gestionar. La técnica típica incluye Python, PyTorch, CUDA, Drive, cuDNN, C 库, así como flash-attn. Este tipo de proyectos requiere un paquete especial de una versión específica de un compilador.

## 概念(El concepto)

Docker va a codificar, ejecutar y ejecutar el tiempo de ejecución de la base de datos y el sistema de herramientas envasado en una unidad aislada, llamada un contenedor. Puede entenderse como una máquina virtual de pequeña cantidad, pero no funciona en su propio núcleo, por lo que puede iniciarse en pocos segundos, en lugar de en pocos minutos.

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

### ¿Por qué los proyectos de IA necesitan Docker más que la mayoría)

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码不能在 CUDA 11.8 上运行──Docker separará CUDA 工具包在容器内部, al mismo tiempo que a través de NVIDIA Container Toolkit compartir la GPU 驱动的宿主机──

2. **模型权重（Model Weights）很大。**Un modelo de 70 mil millones de parámetros en fp16 es de 14 GB. No te gustaría volver a descargarlo cada vez que lo reconstruís.

3. **多服务架构（Multi-service Architecture）很常见。**La aplicación de IA real no es sólo un guión de Python, sino que se utiliza para la búsqueda de datos de la generación de datos de velocidad de la generación de recuperación-aumentada, RAG, puede haber una web de la primera línea.

### 关键词汇(Creo vocabulario)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### Modelo de contenedores de IA (modelo de contenedores común en IA)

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

## 动手实现(Construirlo)

### 第 1 步:安装 Docker(Pase 1: Instalar Docker)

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

### Paso 2: Instalar el NVIDIA Container Toolkit (Linux con NVIDIA GPU))

Permite que los usuarios de Docker puedan acceder a la GPU.MacOS y Windows.WSL2.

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

Si ves la información de la GPU, explica que el kit de herramientas funciona.

### 第 3 步: comprender la base de la imagen (Etap 3: Comprender las imágenes básicas)

选择正确的基础镜像(Base Image), puede ahorrar un poco de tiempo en el tiempo de prueba。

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

### 第 4 步:编写AI 开发使用Dockerfile(Pase 4: Escriba un archivo de Docker para el desarrollo de IA)

En el fondo es`code/Dockerfile`En el centro de Dockerfile, cada uno lee:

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

La primera construcción necesita algún tiempo, ya que para descargar CUDA 基础镜像和 PyTorch── posterior construcción se utiliza la capa de almacenamiento ((Cached Layer)──

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM`En el`--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本,Docker Desktop在Apple Silicon 上会自动选择它; pero PyTorch `cu124`rueda  sólo hacia x86_64, por lo tanto `pip install torch==2.6.0+cu124`Los informes de la reunión de nivel`No matching distribution found for torch==2.6.0+cu124` Instalación de la plataforma fija, retira x86_64 镜像并通过真实运行: construcción más lenta, el contenedor tampoco puede usar GPU(Mac en sí mismo no soporta CUDA)  en Mac 上执行下文的 `docker run`命令时, por favor, eliminar `--gpus all` Cuando se utiliza la GPU en Apple Silicon, debe utilizarse la versión MPS en el programa de ejecución original del host机; este espejo se deja en el equipo de la GPU x86_64 de NVIDIA Linux 主机──

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

En el contenedor de la operación de Jupyter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(Pase 5: Montajes de volumen para datos y modelos)

卷挂载(Volume Mount) para AI 工作至关重要──没有它,下载的 14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

En el guión de entrenamiento, desde el modelo de carga de ruta:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── no importa cuántos contenedores vuelvan a construir, no hay necesidad de volver a descargar──

### 第 6 步: Using Docker Compose 运行多服务 AI 应用(Pase 6: Compose Docker para aplicaciones de AI multicervicio)

Real RAG  aplicación necesita para calcular el servidor y la base de datos de velocidad.

参见 `code/docker-compose.yml`¿Qué es esto ?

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

Ahora, la IA puede desarrollar contenedores a través de servicios.`http://qdrant:6333`La base de datos de la velocidad.

Desde AI 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `-v`, simultáneamente eliminar qdrant 卷:

```bash
docker compose down -v
```

### 第 7 步:AI 工作中实用Docker 命令(Pase 7: Comandoes útiles de Docker para el trabajo de la IA)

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

Ahora tienes una IA de desarrollo real.

- Uso `docker compose up`Al mismo tiempo, se inicia el desarrollo de la base de datos de entorno y de velocidad
- Codificar, montar modelos y datos en volúmenes, evitar la pérdida de contenido entre la reconstrucción
-  cursos necesitan un nuevo Python 包时, se añade a Dockerfile y reconstruye
- Compartir el archivo de Docker con los miembros del equipo, para que obtengan el mismo entorno.

### ¿No hay GPU?

移除                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `--gpus all`标志和 NVIDIA 部署配置块, el contenedor todavía se puede utilizar en cursos basados en CPU。PyTorch 会检查 CUDA 缺失,并自动回归CPU。

## 练习(Ejercicios)

1. Construir un archivo de archivo y ejecutarlo en el contenedor `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否从 AI 容器访问 `http://qdrant:6333/collections`El Qdrant de arriba
3. ¿ Qué ?`flask`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `-p 5000:5000`映射端口
4. Uso `docker images`查看镜像大小──尝试将基础镜像从 `devel`换成   cambió`runtime`, comparado con

### 提示(Intigo)

**练习 1。**Uso de las órdenes de la clase`docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`Construir un espejo, luego en`docker run --rm ai-dev`En Mac, en el manual de instrucciones, se elimina`--gpus all`◊ El recipiente debe ser impreso para`2.6.0`开头的版本号──

**练习 2。**En el`code/`Ahora mismo`docker compose up -d`, reutilizar`docker compose exec ai-dev bash`Entrar en`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`Si devuelve JSON, se puede indicar que el nombre de servicio está componiendo 网络上解析成功。

**练习 3。**En el archivo de Docker`RUN pip install flask`, reconstruir imágenes,并使用 `host="0.0.0.0"`Initiación del servicio, ya que está atado a un contenedor localhost de servicio no puede ser visitado por el host机.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `docker images ai-dev`并记下 SIZE 列数值──将 `FROM`En el camino`devel`改为     cambió por`runtime`, con nuevas etiquetas reconstruido y comparado con dos grandes imágenes; tiempo de ejecución 镜像省去了编译器和头文件──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
