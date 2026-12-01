# 面向 AI de Docker(Docker pour l'IA)

> 容器(Container) Faites que  dans mon appareil  puisse fonctionner  devenir passé。

**Type:** Build
**Languages:** Docker
**Prerequisites:** 阶段 0，第 01、03 课
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- À travers le fichier Docker Construire une prise en charge de la GPU ∞ contenant CUDA、PyTorch et l'AI ∞ de la base de données Docker 镜像(Image)
- 将宿主机(Host) L'enregistrement est chargé pour le volume (volume), faire conserver le modèle、 données collecte et code dans le récipient après la reconstruction
- Configurer le kit de contenant NVIDIA, permettre à l'appareil d'accéder au GPU
- Utilisation de Docker Composer 编排(Orchestrate)多服务 AI 应用:推理服务器(Inference Server)加向量数据库(Vector Database)

## 问题(Le problème)

Vous utilisez PyTorch 2.3 ̊CUDA 12.4 ̊Python 3.12 ̊Python 3.12 ̊PyTorch 2.1 ̊CUDA 11.8 ̊Python 3.10 ̊PyTorch 3.10 ̊PyTorch 3.8 ̊Python 3.10 ̊PyTorch 3.8 ̊Python 3.10 ̊PyTorch 3.8 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.8 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 2.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 ̊PyTorch 3.10 PyTorch 3.10 PyTor

La dépendance des projets d'IA est souvent difficile à gérer. Les techniques typiques comprennent Python, PyTorch, CUDA, Drive, cuDNN, C-Key, ainsi que Flash-attn. Ce type de projet exige un paquet spécial pour une version spécifique de l'éditeur. Docker les emballera dans le même miroir, en le faisant fonctionner de la même manière partout.

## 概念(Le concept)

Docker va concevoir le code, le temps de fonctionnement, le stockage et les outils système enveloppés dans une unité isolée, appelée un contenant. Il peut être compris comme une machine virtuelle à faible quantité, mais il ne fonctionne pas dans son propre noyau, de sorte que quelques secondes seulement peuvent être activés, et non quelques minutes.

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

### Pourquoi les projets d'IA ont-ils besoin de Docker ?

1. **GPU 驱动容易出兼容性问题。**CUDA 12.4 代码不能在 CUDA 11.8 上运行──Docker va séparer CUDA 工具包在容器内部, tout en utilisant le NVIDIA Container Toolkit pour partager la GPU du hôte.

2. **模型权重（Model Weights）很大。**Un modèle de 70 milliards de paramètres est en fp16 et représente 14 Go. Vous ne voulez pas que chaque reconstruction soit rechargée.

3. **多服务架构（Multi-service Architecture）很常见。**La vraie IA n'est pas seulement un script Python, mais un serveur de recherche utilisé pour la production de données de volumes de la génération augmentée de récupération (RAG), peut-être aussi le Web avant-début.

### 关键词汇(le vocabulaire clé)

| 术语 | 含义 |
|------|---------------|
| 镜像（Image） | 只读模板，好比菜谱，由 Dockerfile 构建。 |
| 容器（Container） | 镜像的运行实例，好比厨房。 |
| Dockerfile | 逐层构建镜像的指令。 |
| 卷（Volume） | 容器重启后仍保留的持久化存储（Persistent Storage）。 |
| docker-compose | 使用 YAML 定义多容器应用的工具。 |

### Modèle de conteneur commun dans l'IA)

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

## 动手实现(Cachez-le)

### 第 1 步: installer Docker( Étape 1: Installez Docker)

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

### 第 2 步: Installez le kit de contenant NVIDIA, adapté à la mise en place de GPU NVIDIA de Linux(Étapes 2: Installez le kit de contenant NVIDIA (Linux avec GPU NVIDIA))

Il permet aux utilisateurs de Docker 容器 de pouvoir accéder à la GPU──macOS 和 Windows(WSL2) de sauter cette étape; le Docker Desktop sur ces plateformes traite la GPU directement ((GPU Passthrough) ⋅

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

Si vous voyez l'information de la GPU, indiquez que le kit fonctionne correctement.

### 第 3 步: comprendre la base des images

选择正确的基础镜像(Base Image), vous pouvez économiser quelques heures de temps de réflexion.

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

### 第 4 步:编写AI 开发使用Dockerfile(Étapes 4: Écrire un fichier Docker pour le développement de l'IA)

Je suis là .`code/Dockerfile`Le fichier Docker de l'équipe centrale, par catégorie:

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

La première construction nécessite un certain temps, car il faut télécharger CUDA 基础镜像和 PyTorch。

**macOS / Apple Silicon（M1/M2/M3/M4）：** `FROM` 行中  dans le`--platform=linux/amd64`让这个镜像能够在Mac上构建──CUDA 基础镜像也提供了 arm64 版本,Docker Desktop在Apple Silicon 上会自动选择它;但PyTorch 的 `cu124`La roue est seulement orientée vers x86_64, donc `pip install torch==2.6.0+cu124`Le rapport de la classe`No matching distribution found for torch==2.6.0+cu124` La plateforme fixe, après, va prendre x86_64 镜像并通过真实运行: la construction est plus lente, le contenant ne peut pas non plus utiliser GPU(Mac 本身就不支持 CUDA) `docker run`命令时,please deleted `--gpus all` L'utilisation de la GPU sur Apple Silicon doit être effectuée conformément à la section 1  cours en utilisant la version MPS  cours en cours de fonctionnement original de l'hôte; cet image doit être réservé à l'équipement de la GPU x86_64 Linux de NVIDIA 主机──

运行:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    ai-dev python -c "import torch; print(f'PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}')"
```

Dans le contenant, le système de navigation de Jupiter:

```bash
docker run --rm -it --gpus all \
    -v $(pwd):/workspace \
    -v ~/models:/models \
    -p 8888:8888 \
    ai-dev jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root
```

### 第 5 步:为数据和模型挂载卷(Étapes 5: Montage de volume pour les données et les modèles)

卷挂载(Volume Mount) est essentiel pour l'IA 工作至关重要──没有它,下载的14 GB 模型会在容器停止时消失──

```bash
# Mount your code
-v $(pwd):/workspace

# Mount a shared models directory
-v ~/models:/models

# Mount datasets
-v ~/datasets:/data
```

Dans le cadre de l'entraînement, du modèle de chargement de route:

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("/models/llama-7b")
```

模型保存在宿主机文件系统中── peu importe le nombre de ré-constructions, aucun besoin de re-charger──

### 第 6 步: Utilisez Docker Compose 运行多服务 AI 应用(Étapes 6: Composez Docker pour les applications d'IA multicursion)

L'application RAG réelle doit être basée sur le serveur et la base de données de données de volumes.

参见 `code/docker-compose.yml`- Le numéro de la liste:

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

Maintenant, l'IA peut développer des contenants via le service.`http://qdrant:6333`Les données de données de Docker Composer seront automatiquement créées.

Depuis l'IA 容器内部测试连接:

```python
from qdrant_client import QdrantClient

client = QdrantClient(host="qdrant", port=6333)
print(client.get_collections())
```

停止所有服务:

```bash
docker compose down
```

添加 `-v`, simultanément de supprimer 卷:

```bash
docker compose down -v
```

### 第 7 步:AI 工作中实用Docker 命令(Étapes 7: Commandes utiles de Docker pour le travail de l'IA)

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

## 实际应用(Utilisez-le)

Maintenant, vous avez un environnement de développement d'IA réalisable.

- Utilisation `docker compose up`En même temps, le développement de la base de données environnementale et de volumes
- Le code, le modèle et les données sont chargés en volumes, évitant de perdre du contenu entre les reconstructions
-  cours nécessite un nouveau Python 包时, l'ajouter à Dockerfile et reconstruire
- Partagez le fichier Docker avec les membres de l'équipe, leur permettant d'obtenir le même environnement.

### Il n'y a pas de GPU ?

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `--gpus all`标志和 NVIDIA 部署配置块, le contenant est toujours disponible pour les cours basés sur le CPU。PyTorch 会检测到CUDA 缺失,并自动回归CPU。

## 练习(Les exercices)

1. Construire Dockerfile et le faire fonctionner dans le contenant `python -c "import torch; print(torch.__version__)"`
2. 启动 docker-compose 服务,验证能否从 AI 容器访问 `http://qdrant:6333/collections`Le Qdrant du haut
3. Il va`flask`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `-p 5000:5000`映射端口
4. Utilisation `docker images`Regardez le miroir en gros.`devel`- Je suis là !`runtime`, comparer à la taille

### 提示(Des conseils)

**练习 1。**Utiliser les ordres de cours`docker build -t ai-dev -f phases/00-setup-and-tooling/07-docker-for-ai/code/Dockerfile .`Construire un miroir, puis dans`docker run --rm ai-dev`In运行导入检查―― On Mac en ligne`--gpus all`◊ Le récipient doit être imprimé.`2.6.0`开头的版本号──

**练习 2。**Dans le`code/`Actualités`docker compose up -d`, à nouveau .`docker compose exec ai-dev bash` entrer `ai-dev`服务终端──在容器内运行 `curl http://qdrant:6333/collections`; si vous retournez JSON, expliquer le service nom dans composer 网络上解析成功。

**练习 3。**Dans le fichier Docker,`RUN pip install flask`, reconstruire l'image,并使用 `host="0.0.0.0"`Initialité du service, parce que lié à un contenant localhost's services ne peuvent pas être visités par l'hôte.`http://localhost:5000`确认端口映射生效──

**练习 4。**运行  référencement`docker images ai-dev`Il est également connu pour sa taille.`FROM`Dans le monde`devel`改为 `runtime`, avec un nouveau label, il est reconstruit et comparé à deux images de taille;

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 容器（Container） | “轻量虚拟机” | 使用宿主内核的隔离进程，拥有自己的文件系统和网络 |
| 镜像层（Image Layer） | “缓存步骤” | 每条 Dockerfile 指令都会创建一层。未变化的层会被缓存，因此重建很快。 |
| NVIDIA Container Toolkit | “Docker 中的 GPU” | 通过 `--gpus` 标志将宿主 GPU 暴露给容器的运行时钩子（Runtime Hook） |
| 卷挂载（Volume Mount） | “共享文件夹” | 映射到容器中的宿主目录。容器停止后，修改仍会保留。 |
| 基础镜像（Base Image） | “起点” | Dockerfile 构建所基于的 `FROM` 镜像，决定了预装内容。 |
