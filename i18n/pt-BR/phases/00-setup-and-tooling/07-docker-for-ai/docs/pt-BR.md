# 面向 AI 的 Docker(Docker para AI)

> Container (container) Deixe-me operar no meu aparelho.

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## Objectivos de aprendizagem)

-  através do arquivo docker construir suporte a GPU ✓ contendo CUDA、PyTorch e DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA 
- 将宿主机(Host)目录挂载为卷(Volume),让模型、数据集和代码在容器重建后仍然保留
- Configure o Container Toolkit NVIDIA, deixe o contêiner acessar a GPU
- Utilize Docker Compose 编排(Orchestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(O problema)

Você usa PyTorch 2.3 ̊CUDA 12.4 ̊Python 3.12 ̊ em seu computador de computador, treinado modelo.

A dependência de projetos de IA é difícil de gerir. Tecnologias típicas incluem Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, etc.

## 概念(O conceito)

Docker irá codificar, executar, executar, executar, armazenar e equipar o sistema em uma unidade isolada, chamada de recipiente. Pode ser entendido como uma máquina virtual de pequeno porte, mas não funciona em seu próprio núcleo, por isso pode ser iniciado em poucos segundos, em vez de em poucos minutos.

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

### Por que os projetos de IA precisam de Docker (especialmente do Docker)

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码不能在 CUDA 11.8 上运行──Docker irá separar CUDA 工具包在容器内部, simultaneamente através de NVIDIA Container Toolkit 共享宿主机的 GPU 驱动──

2. **模型权重（Model Weights）很大。**Um modelo de 70 bilhões de parâmetros em fp16 ocupa 14 GB. Você não quer que cada reconstrução seja re-descarregada.

3. **多服务架构（Multi-service Architecture）很常见。**A verdadeira aplicação de IA não é apenas um Python script, mas sim um servidor de análise, usado para pesquisar e aumentar a geração de dados de RPGs, possivelmente também Web.

### 关键词汇(vocabulário chave)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### AI 中常见的容器模式 (patrões comuns de recipientes em IA)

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

## 动手实现(Construir)

### 第 1 步:安装 Docker(Passo 1: Instale Docker)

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

### 第 2 步:安装 NVIDIA Container Toolkit,适用于配备 NVIDIA GPU 的 Linux(Step 2: Instale NVIDIA Container Toolkit (Linux com NVIDIA GPU))

Ela permite que os usuários do Docker contenedores possam acessar GPUs. macOS e Windows (WSL2) podem saltar este passo; o Docker Desktop em estas plataformas processar GPUs de forma diferente diretamente.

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

Se virem a informação da GPU, indiquem que o toolbox está funcionando.

### 第 3 步: compreender基础镜像(Passo 3: Entender imagens básicas)

选择正确的基础镜像(Base Image), pode economizar algumas horas de tempo de teste.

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

### 第 4 步:编写 AI 开发使用 Dockerfile(Step 4: Escrever um Dockerfile para desenvolvimento de IA)

A seguir.`code/Dockerfile`Dockerfile, por um lado:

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

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM` 行中 `--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供 arm64 版本,Docker Desktop在Apple Silicon 上会自动选择它; porém PyTorch `cu124`roda  apenas em direção a x86_64, portanto `pip install torch==2.6.0+cu124`O que é que é isso ?`No matching distribution found for torch==2.6.0+cu124` Instalação de computadores e computadores em computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de`docker run`命令时,请删除 `--gpus all` Quando o aplicativo é usado na Apple Silicon, deve ser usado em MPS                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

Em contêiner:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(Passo 5: Montes de volume para dados e modelos)

卷挂载(Volume Mount) para a IA 工作至关重要──没有它,下载的14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

Em seu manual de treinamento, o modelo de transporte de carga:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── não importa quantas vezes o recipiente seja reconstruído, não é necessário re-descarregá-lo──

### 第 6 步: Use Docker Compose 运行多服务 AI 应用(Step 6: Docker Compose para aplicativos de AI multi-serviço)

Real RAG  aplicação precisa de servido e de dados de velocidade.

参见 `code/docker-compose.yml`- Não .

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

Agora, o AI  desenvolve o recipiente pode ser usado através de serviços.`http://qdrant:6333`O Docker Compose irá criar uma rede de partilha de dados.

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

添加 `-v`, simultâneo eliminar qdrant 卷:

```bash
docker compose down -v
```

### 第 7 步:AI 工作中实用Docker 命令(Passo 7: Comandações de Docker úteis para o trabalho da IA)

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

Agora você tem uma IA reprodutiva  desenvolvimento ambiente.

- Utilização `docker compose up`Simultaneamente, inicia-se o desenvolvimento de uma base de dados ambiental e de veículos
- Codificar, modelar e encharcar dados em volumes, evitando a perda de conteúdo entre a reconstrução
-  cursos necessitam de um novo Python 包时, integrá-lo ao Dockerfile e reconstruir
- Compartilhe o Dockerfile com os membros da equipe, deixando-os obter o mesmo ambiente.

### Não há GPU?

移除 `--gpus all`标志和 NVIDIA 部署配置块,容器 still available for CPU-based classes──PyTorch 会检查 CUDA 缺失,并自动回归CPU──

## 练习(Exercícios)

1. Construir o Dockerfile e executar no contêiner `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否从 AI 容器访问 `http://qdrant:6333/collections`Qdrant de cima
3. - Não .`flask`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `-p 5000:5000`映射端口
4. Utilização `docker images`查看镜像大小──尝试将基础镜像从 `devel`- Não .`runtime`Comparar com o maior

### 提示(Pensas)

**练习 1。**Use 本课中的命令 `docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`Construir um espelho, então está`docker run --rm ai-dev`Introdução e verificação.`--gpus all`O recipiente deve ser impresso.`2.6.0`开头的版本号──

**练习 2。**Em`code/`Agora é o dia.`docker compose up -d`, reutilizar`docker compose exec ai-dev bash`Entrar`ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`; se retornar JSON, indicar que o nome do serviço está compondo 网络上解析成功。

**练习 3。**Em Dockerfile 中加上一行 `RUN pip install flask`, reconstruir imagens,并使用 `host="0.0.0.0"`Início de serviço, porque amarrado no recipiente localhost's serviço não pode ser visitado pelo anfitrião.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行 `docker images ai-dev`Não se esqueça de tamanho do número.`FROM`- Não .`devel`改为 `runtime`, reedificar com novos rótulos e comparar os dois espelhos de tamanho; tempo de execução 镜像省去了编译器和头文件──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
