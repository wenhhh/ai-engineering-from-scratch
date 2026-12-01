# PyTorch (introduction à PyTorch)

> Tu as déjà mis en place un moteur avec des ciseaux et des roues, maintenant viens apprendre à conduire la même version.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Utilisation de PyTorch de nn.Module、nn.Sequentiel 和自动求导(Autograd) Construire et former réseau
- Utilisation de PyTorch 张量(Tensor) √GPU 加速以及标准训练循环(zero_grad、forward、loss、backward、step)
- La mise en œuvre de la mise en œuvre de PyTorch
- Analyser les performances sur la même tâche, comparer le cadre Python pur à la vitesse de formation de PyTorch

## 问题(Le problème)

Vous avez déjà un petit cadre opérationnel: ligneur de couche, RELU, éventuel désintégration, collecte de données, Adam, DataLoader et cycle de formation. Il utilise Python purement pour former les problèmes de catégories de couches à quatre niveaux.

Mais dans le même cas, il est aussi 500 fois plus lent que PyTorch.

迷你框架使用嵌套 Python 循环一次处理一个样本──PyTorch va effectuer la même opération sur GPU 上优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数) 处理ImageNet(1.28M 图像) 约需6小时──你的框架完成同一任务大约需3000小时,前提是内存先没有耗尽──

速度不是唯一差距──你的框架不支持 GPU,没有自动微分(Automatic Differentiation), chaque module est écrit à la main.

PyTorch a rempli toutes les lacunes, tout en conservant le même modèle mental que vous avez déjà créé: Module, avance, paramètres, recul, optimisateur, étape, conception, langage, langue, etc.

## 概念(Le concept)

### PyTorch pour quoi gagner ?

En 2015, TensorFlow  requisit de définir le diagramme de calcul statique (static computation graph), afin de pouvoir exécuter toute opération.

PyTorch est lancé en 2017, en utilisant différents concepts:`y = model(x)`En effet, les données de base de Python sont généralement utilisées pour calculer les données de base de Python.

En 2020, le marché a donné une réponse. La part de PyTorch dans les travaux de recherche sur l'apprentissage automatique a augmenté de 7% en 2017 à plus de 75% en 2022.

Le développement de l'expérience est un processus qui s'effectue à 10% mais qui se développe à 50%.

### 张量(Tensors)

张量是多维数组, il existe trois attributs clés: forme (形) 、 données (类型) ∆type (D) 及设备 (设备) 

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**Indiquer la taille, la taille, la taille, la largeur, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, la taille, etc.

**数据类型（Dtype）**- Je ne sais pas.

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**Décider de calculer ce qui se passe dans le monde.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

Chaque opération exige que tous les appareils soient sur le même appareil.`RuntimeError: Expected all tensors to be on the same device` calculer tout le contenu sera transféré au même appareil.

**重塑形状（Reshaping）**C'est une opération de temps régulier, modifier uniquement les données et non les données.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### Autograd)

迷你框架 requires you for each module to implement backward (((),PyTorch 不需要── il enregistrera chaque opération sur la quantité de张到有向无环图 (((即计算图) 中,再逆向遍历,自动计算梯度──

```mermaid
graph LR
    x["x（叶子节点）"] --> mul["*"]
    w["w（叶子节点，requires_grad）"] --> mul
    mul --> add["+"]
    b["b（叶子节点，requires_grad）"] --> add
    add --> loss["损失（loss）"]
    loss --> |".backward()"| add
    add --> |"grad"| b
    add --> |"grad"| mul
    mul --> |"grad"| w
```

La différence avec le cadre de construction autonome est: PyTorch utilise des microtons automatiques basés sur des bandes (Tape-Based Autodiff) `.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

Les trois règles de l'autodétermination:

1. Il n' y a que le réglage.`requires_grad=True`La quantité de feuilles accumulée
2. 默认累积梯度, à chaque fois à l'inverse de la propagation`optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度追踪, évaluation

### Il est également utilisé pour la communication de données.

`nn.Module`La version de PyTorch a augmenté la séquestration des paramètres automatiques de l'enregistrement, de la récupération des modules de découverte, de la gestion des appareils et des dictionnaires d'état.

```python
import torch.nn as nn

class MLP(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim):
        super().__init__()
        self.layer1 = nn.Linear(input_dim, hidden_dim)
        self.relu = nn.ReLU()
        self.layer2 = nn.Linear(hidden_dim, output_dim)

    def forward(self, x):
        x = self.layer1(x)
        x = self.relu(x)
        x = self.layer2(x)
        return x
```

Dans le`__init__`Le directeur`nn.Module`Ou `nn.Parameter`Quand on lui donne une propriété, PyTorch l'enregistre automatiquement.`model.parameters()`递归收集每个已注册参数, donc pas nécessairement comme dans le迷你框架.

关键构建模块:

| 模块 | 功能 | 参数量 |
|--------|-------------|------------|
| nn.Linear(in, out) | $Wx + b$ | in*out + out |
| nn.Conv2d(in_ch, out_ch, k) | 二维卷积（2D Convolution） | in_ch*out_ch*k*k + out_ch |
| nn.BatchNorm1d(features) | 归一化激活值 | 2 * features |
| nn.Dropout(p) | 随机置零 | 0 |
| nn.ReLU() | $\max(0, x)$ | 0 |
| nn.GELU() | 高斯误差线性激活 | 0 |
| nn.Embedding(vocab, dim) | 查找表（Lookup Table） | vocab * dim |
| nn.LayerNorm(dim) | 逐样本归一化 | 2 * dim |

### 损失函数与优化器(Perreurs de fonctions et optimisateurs)

Pour chaque fonction que vous avez construite, PyTorch a fourni une version disponible pour la production.

**损失函数**(de la`torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

Attention !`CrossEntropyLoss`内部组合了 `LogSoftmax`+ `NLLLoss`                                                                                                                                                                                                                                                              

**优化器**(de la`torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环 (la boucle d'entraînement)

Chaque cycle d'entraînement PyTorch suit le même modèle de cinq étapes, vous l'avez déjà vu en 10ème classe.

```mermaid
sequenceDiagram
    participant D as 数据加载器（DataLoader）
    participant M as 模型（Model）
    participant L as 损失函数（Loss fn）
    participant O as 优化器（Optimizer）

    loop 每个训练轮次
        D->>M: batch = next(dataloader)
        M->>L: predictions = model(batch)
        L->>L: loss = criterion(predictions, targets)
        L->>M: loss.backward()
        O->>M: optimizer.step()
        O->>O: optimizer.zero_grad()
    end
```

标准模式:

```python
for epoch in range(num_epochs):
    model.train()
    for inputs, targets in train_loader:
        inputs, targets = inputs.to(device), targets.to(device)
        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()
```

La formation de la série de données est en cours.

### Data collection et chargement de données

PyTorch de `Dataset`est abstrait, comprend`__len__`et `__getitem__`Deux méthodes.`DataLoader`Pour l'emballage en lots, en troubles et en multiples processus

```python
from torch.utils.data import Dataset, DataLoader

class MNISTDataset(Dataset):
    def __init__(self, images, labels):
        self.images = images
        self.labels = labels

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        return self.images[idx], self.labels[idx]

loader = DataLoader(dataset, batch_size=64, shuffle=True, num_workers=4)
```

`num_workers=4`Initier 4 processus et faire des données, en même temps que la GPU entraînement des lots actuels ⋅ pour les disques limités ⋅ image ⋅ son, seul un seul projet ⋅ pourra entraîner la vitesse à doubler ⋅

### Le groupe de formation (GPU)

Le modèle sera transféré à la GPU:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

Cela se traduira par le transfert de chaque paramètre et zone de réparation au GPU, puis le transfert de chaque lot pendant l'entraînement:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**Dans le cadre de la mise en œuvre de la technologie de la technologie, le système de gestion de la charge de charge de la charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de

```python
from torch.amp import autocast, GradScaler

scaler = GradScaler()
for inputs, targets in loader:
    with autocast(device_type="cuda"):
        outputs = model(inputs)
        loss = criterion(outputs, targets)
    scaler.scale(loss).backward()
    scaler.step(optimizer)
    scaler.update()
    optimizer.zero_grad()
```

### Pour la comparaison: Mini Framework vs PyTorch vs JAX)

| 特性 | 迷你框架（第 10 课） | PyTorch | JAX |
|---------|---------------------|---------|-----|
| 自动微分 | 手动 backward() | 基于带的自动求导 | 函数变换 |
| 执行方式 | 即时（Python 循环） | 即时（C++ 内核） | 追踪 + 即时编译（JIT） |
| GPU 支持 | 无 | 有（CUDA、ROCm、MPS） | 有（CUDA、TPU） |
| 速度（MNIST MLP） | 约 300 秒/轮 | 约 0.5 秒/轮 | 约 0.3 秒/轮 |
| 模块系统 | 自定义 Module 类 | nn.Module | 无状态函数（Flax/Equinox） |
| 调试 | print() | print()、pdb、breakpoint() | 更困难（JIT 追踪会使 print 失效） |
| 生态 | 无 | Hugging Face、Lightning、timm | Flax、Optax、Orbax |
| 学习曲线 | 你自己构建的 | 中等 | 陡峭（函数式范式） |
| 生产使用 | 玩具问题 | Meta、OpenAI、Anthropic、HF | Google DeepMind、Midjourney |

```figure
dropout-mask
```

## 动手实现(Cachez-le)

 seulement PyTorch 基础组件在MNIST上训练 3层 MLP──不用高级封装,也不用 `torchvision.datasets`, télécharger et résoudre les données originales.

### 步骤 1: From原始文件加载 MNIST(Étape 1: Charger MNIST à partir de fichiers bruts)

MNIST  fournis 4 个 gzip 文件: entraînement图像(60,000 x 28 x 28) ✓ entraînement étiquette、测试图像(10,000 x 28 x 28) 及测试标签──我们下载它们并解析二进制格式──

```python
import torch
import torch.nn as nn
import struct
import gzip
import urllib.request
import os

def download_mnist(path="./mnist_data"):
    base_url = "https://storage.googleapis.com/cvdf-datasets/mnist/"
    files = [
        "train-images-idx3-ubyte.gz",
        "train-labels-idx1-ubyte.gz",
        "t10k-images-idx3-ubyte.gz",
        "t10k-labels-idx1-ubyte.gz",
    ]
    os.makedirs(path, exist_ok=True)
    for f in files:
        filepath = os.path.join(path, f)
        if not os.path.exists(filepath):
            urllib.request.urlretrieve(base_url + f, filepath)

def load_images(filepath):
    with gzip.open(filepath, "rb") as f:
        magic, num, rows, cols = struct.unpack(">IIII", f.read(16))
        data = f.read()
        images = torch.frombuffer(bytearray(data), dtype=torch.uint8)
        images = images.reshape(num, rows * cols).float() / 255.0
    return images

def load_labels(filepath):
    with gzip.open(filepath, "rb") as f:
        magic, num = struct.unpack(">II", f.read(8))
        data = f.read()
        labels = torch.frombuffer(bytearray(data), dtype=torch.uint8).long()
    return labels
```

### 步骤 2: définir le modèle

3 Layer MLP:784 -> 256 -> 128 -> 10, utilisez ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

```python
class MNISTModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(784, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, 10),
        )

    def forward(self, x):
        return self.net(x)
```

输出层产生 10 个原始 Logit, chaque chiffre un──`CrossEntropyLoss`Il sera traité à l'intérieur.

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$◊ Selon les normes modernes très petit, GPT-2 petit a 124M 参数── ce modèle quelques secondes en train de s'entraîner──

### 步骤 3: cycle de formation

Les normes de l'économie de marché sont les mêmes que celles de l'industrie de l'énergie.

```python
def train_one_epoch(model, loader, criterion, optimizer, device):
    model.train()
    total_loss = 0
    correct = 0
    total = 0
    for images, labels in loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        total_loss += loss.item() * images.size(0)
        _, predicted = outputs.max(1)
        correct += predicted.eq(labels).sum().item()
        total += labels.size(0)
    return total_loss / total, correct / total


def evaluate(model, loader, criterion, device):
    model.eval()
    total_loss = 0
    correct = 0
    total = 0
    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            loss = criterion(outputs, labels)
            total_loss += loss.item() * images.size(0)
            _, predicted = outputs.max(1)
            correct += predicted.eq(labels).sum().item()
            total += labels.size(0)
    return total_loss / total, correct / total
```

Attention à l'évaluation `torch.no_grad()`                                                                                                                                                                                                                                                              

### 步骤 4: connexion de tous les éléments

```python
def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    download_mnist()
    train_images = load_images("./mnist_data/train-images-idx3-ubyte.gz")
    train_labels = load_labels("./mnist_data/train-labels-idx1-ubyte.gz")
    test_images = load_images("./mnist_data/t10k-images-idx3-ubyte.gz")
    test_labels = load_labels("./mnist_data/t10k-labels-idx1-ubyte.gz")

    train_dataset = torch.utils.data.TensorDataset(train_images, train_labels)
    test_dataset = torch.utils.data.TensorDataset(test_images, test_labels)
    train_loader = torch.utils.data.DataLoader(
        train_dataset, batch_size=64, shuffle=True
    )
    test_loader = torch.utils.data.DataLoader(
        test_dataset, batch_size=256, shuffle=False
    )

    model = MNISTModel().to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

    num_params = sum(p.numel() for p in model.parameters())
    print(f"Device: {device}")
    print(f"Parameters: {num_params:,}")
    print(f"Train samples: {len(train_dataset):,}")
    print(f"Test samples: {len(test_dataset):,}")
    print()

    for epoch in range(10):
        train_loss, train_acc = train_one_epoch(
            model, train_loader, criterion, optimizer, device
        )
        test_loss, test_acc = evaluate(
            model, test_loader, criterion, device
        )
        print(
            f"Epoch {epoch+1:2d} | "
            f"Train Loss: {train_loss:.4f} | Train Acc: {train_acc:.4f} | "
            f"Test Loss: {test_loss:.4f} | Test Acc: {test_acc:.4f}"
        )

    torch.save(model.state_dict(), "mnist_mlp.pt")
    print(f"\nModel saved to mnist_mlp.pt")
    print(f"Final test accuracy: {test_acc:.4f}")
```

 entraînement 10 rounds 后期预期结果:测试准确率约97.8%──CPU 训练约30秒,GPU 约5秒,同架迷你框架约45分钟──

## 实际应用(Utilisez-le)

### 快速对比:迷你框架与 PyTorch(Compareur rapide: Mini Framework vs PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

Les interactions sont presque les mêmes, les différences sont réalisées à l'intérieur.

### 保存与加载模型(Modèles de sauvegarde et de chargement)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典), plutôt que de modèle objet.

### 學习率调度 (taux de formation)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch  fournir 15 types de régulateurs:StepLR,ExponentielLR,CosineAnnealingLR,OneCycleLR,ReduceLROnPlateau, tous connectés au même réseau d'optimisation

## 交付成果(Envoyez-le)

本课产出两交付物品:

- `outputs/prompt-pytorch-debugger.md`: Diagnosis habituelle PyTorch  entraînement défait de conseils
- `outputs/skill-pytorch-patterns.md`:PyTorch 训练模式的技能参考

## 练习(Les exercices)

1. **添加批归一化。**Après chaque étape, activation avant inscription.`nn.BatchNorm1d` Comparer le taux de précision des tests avec le taux de formation, avec seulement des versions inactives à l'occasion.

2. **实现学习率查找器。**trainage un tour, tout en augmentant le taux d'apprentissage de 1e-7 à 1,0♦, dessiner la relation entre le taux d'apprentissage et le taux de perte, le taux d'apprentissage de perte et de progression est le meilleur.

3. **迁移到 GPU 并使用混合精度。**À l'entraînement`torch.amp.autocast`et `GradScaler`, mesure la GPU avec une précision non mélangée de la puissance de débit (échantillon/seconde) A100

4. **构建自定义 Dataset。**La mode-MNIST, format similaire à MNIST, mais contenu est un vêtement.`__getitem__`et `__len__``FashionMNISTDataset(Dataset)`类── entraînement avec un MLP et pas de comparaison de précision──时尚-MNIST 更难, prévue d'environ 88%, MNIST 约98%──

5. **将 Adam 替换为带动量 SGD。**Utilisation `SGD(params, lr=0.01, momentum=0.9)` entraînement, comparer 曲线, reajouter `CosineAnnealingLR`Le gouvernement a décidé de mettre fin à la guerre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 张量（Tensor） | “多维数组” | 带类型、设备感知的数组，每项操作都内置自动微分支持 |
| 自动求导（Autograd） | “自动反向传播” | 前向传播时记录操作，再逆向回放计算精确梯度的带式系统 |
| 神经网络模块（nn.Module） | “一个层” | 任意可微计算块的基类，注册参数、支持嵌套、处理训练/评估模式 |
| 状态字典（state_dict） | “模型权重” | 将参数名映射到张量的 OrderedDict，是训练后模型可移植、可序列化的表示 |
| 反向传播（.backward()） | “计算梯度” | 逆向遍历计算图，为每个 requires_grad=True 的叶子张量计算并累积梯度 |
| 设备迁移（.to(device)） | “移至 GPU” | 将全部参数和缓冲区递归传至指定设备（CPU、CUDA、MPS） |
| 数据加载器（DataLoader） | “数据流水线” | 从 Dataset 分批、打乱并可选地并行加载数据的迭代器 |
| 混合精度（Mixed Precision） | “使用 float16” | 前向/反向用 float16 提速，同时保留 float32 主权重以维持数值稳定 |
| 即时执行（Eager Execution） | “现在就运行” | 操作调用时立即执行，不延迟到后续编译步骤，这是 PyTorch 区别于 TF 1.x 的核心设计 |
| 梯度清零（zero_grad） | “重置梯度” | 下次反向传播前将全部参数梯度设为零，因为 PyTorch 默认累积梯度 |

## 延伸阅读(Profondir la lecture)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: An Imperative Style, High-Performance Deep Learning Library)(2019): expliquer PyTorch 设计权衡的原始论文
- PyTorch enseignement: travers l'exemple apprendre PyTorch(Apprendre PyTorch avec des exemples)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): du Zhang 量 à nn.Module
- PyTorch 性能调优指南(Guide de réglage des performances de PyTorch)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Mixed accuracy、DataLoader  processus de travail、 mémoire fixe et autres optimisations de production
- Horace He,让深度学习飞快运行(Faire de l'apprentissage profond aller Brrrr)(https://horace.io/brrr_intro.html): expliquer le GPU entraînement为何快速,并提供 PyTorch 特定优化策略
