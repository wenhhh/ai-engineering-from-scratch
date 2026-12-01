# PyTorch Entrada en la página de entrada

> Ya has montado un motor con un carrete y un eje, ahora vamos a aprender a conducir el mismo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Utiliza PyTorch de nn.Module、nn.Secuencial 和自动求导(Autograd) Construir y entrenar la red neuronal
- Utiliza PyTorch 张量(Tensor) √GPU 加速以及标准训练循环(zero_grad、forward、loss、backward、step)
- Se convertirá de la construcción de componentes de marco de miniatura para PyTorch para la realización
- En la misma tarea realizar análisis de rendimiento, comparar el marco de Python puro con la velocidad de entrenamiento de PyTorch

## 问题(El problema)

Ya tienes un pequeño marco de funcionamiento: líneal de nivel, ReLU,随机失活,批归归化, Adam, DataLoader, y entrenamiento ciclo.

Pero en el mismo problema, también es 500 veces más lento que PyTorch.

迷你框架使用嵌套 Python 循环一次处理一个样本──PyTorch entregará la misma operación a la GPU 上优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数)处理ImageNet(1.28M 图像) 约需6小时──你的框架完成同一任务大约需要3000小时,前提是内存先没有耗尽──

速度不是唯一差距──你的框架不支持 GPU,没有自动微分,没有自动分分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有排,没有分,没有分分,没有分分,没有分,没有分分,没有分,没有分分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有.

PyTorch  llenó todas las lagunas, al tiempo que conserva el mismo modelo de mente que ya ha establecido: módulo, adelante, parámetros, recortes, optimización, paso, concepto, lenguaje, casi igual.

## 概念(El concepto)

### PyTorch ¿qué es lo que gana?

2015 ,TensorFlow  requisito de predefinir el gráfico de cálculo estático), para poder ejecutar cualquier operación, construir gráficos, compilar, reinsertar datos,调试 significa visualización de los gráficos, cambiar la estructura significa desde zero reconstruir gráficos de cálculo.

PyTorch fue lanzado en 2017, adoptando diferentes conceptos:`y = model(x)`真正在当下计算 y, en lugar de 添加一个稍后计算 y 的图节点──这让标准Python 调试工具都能工作:print()、pdb,以及前向传播中的 if/else。

Para el año 2020, el mercado ya ha dado la respuesta. La participación de PyTorch en los trabajos de investigación de aprendizaje automático aumentó del 7% de 2017 hasta más del 75% en 2022. Meta, Google DeepMind, OpenAI, Anthropic, Hugging Face, todos utilizarán PyTorch como un marco principal.

启示是: desarrolladores experimentarán acumulación de ventajas.

### 张量(Tensores)

张量是多维数组, tiene tres atributos clave: forma (形) 、 datos tipo (Dtype) y dispositivo (Device) ⋅

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**Se puede ver en el gráfico de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen.

**数据类型（Dtype）**Control de la precisión y la memoria.

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**Decide cuál es el lugar donde ocurre.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

Cada operación requiere que todos los equipos estén en el mismo equipo. Este es el error más común de PyTorch:`RuntimeError: Expected all tensors to be on the same device` calcular antes de que todo el contenido se traslade al mismo dispositivo es reparable.

**重塑形状（Reshaping）**Es una operación de tiempo constante, sólo modifica datos y no datos.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### Autograd)

迷你框架 requiere que se realice hacia atrás para cada módulo, PyTorch no necesita── se registrará cada operación en la cantidad de张 hasta tener un gráfico de cálculo, reverso, recorrido, automáticamente calcular la escala──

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

La diferencia clave entre el sistema de construcción automática y el sistema de construcción automática es que el PyTorch utiliza un sistema de control automático basado en la cinta.`.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

Reglas de la aplicación de las reglas de la aplicación de las reglas de la aplicación de las reglas de la aplicación de las reglas de la reglas de la reglamentación

1. Sólo se ha configurado.`requires_grad=True`La cantidad de hojas de la planta se acumula
2. 默认累积梯度, por vez en que se transmite`optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度追踪, evaluación时使用

### El módulo de la red de los sistemas de comunicación

`nn.Module`Es la base de todos los componentes de redes neuronales en PyTorch. Usted ha construido este abstracto en la 10a clase. La versión de PyTorch ha aumentado la matrícula de los parámetros automáticos, la secuenciación de los módulos de descubrimiento, la gestión de dispositivos y el estado de la biblioteca.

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

En el`__init__`El jefe`nn.Module`O `nn.Parameter`Cuando se le da a la propiedad, PyTorch se registra automáticamente.`model.parameters()`递归收集每个已注册参数, por lo que no es necesario como en el marco迷你.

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

### 损失函数与优化器(Funciones de pérdida y optimizadores)

Cada función que construyes, PyTorch ha proporcionado una versión disponible para la producción.

**损失函数**(de la`torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

Nota:`CrossEntropyLoss`内部组合了                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `LogSoftmax`¿ Qué es eso ?`NLLLoss` Introducir Logit original, en lugar de Softmax 输出── es un error habitual, se produce una escala de error.

**优化器**(de la`torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环 (la trayectoria de entrenamiento)

Cada ciclo de entrenamiento de PyTorch sigue el mismo patrón de cinco pasos, ya lo has visto en la 10a clase.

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

批次循环里五行代码──这五行训练了GPT-4、Stable Diffusion 和 LLaMA── la arquitectura cambiará, los datos cambiarán,这五行不变──

### Datos y Datos (dataset y DataLoader)

PyTorch de `Dataset`Es un tipo de abstracción, que contiene`__len__`Y `__getitem__`Dos métodos.`DataLoader`Para ello, se empacan en grandes cantidades, desorden y muchos procesos.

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

`num_workers=4`Initiar 4 procesos y cargar datos, al mismo tiempo que la GPU  entrenar los lotes actuales ⋅ para la carga de trabajo limitada en el disco de disco ⋅ para la gran imagen ⋅ para el audio ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo de trabajo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo de tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅ para el tiempo ⋅

### GPU 训练(GPU Entrenamiento)

El modelo se trasladará a la GPU:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

Esto se devolverá a mover cada parámetro y la zona de amortiguación a la GPU, y luego mover cada lote durante el entrenamiento:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**En el GPU moderno ((A100、H100、RTX 4090) , el peso principal se mantiene en el float32:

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

### Por ejemplo, el sistema de control de las redes de seguridad de las redes de Internet (PyTorch y JAX)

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

## 动手实现(Construirlo)

 Sólo con PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `torchvision.datasets`, auto descargar y resolver los datos originales.

### 步骤 1: desde el archivo original 卡载 MNIST(Pase 1: Cargar MNIST desde archivos en bruto)

MNIST  proporciona 4 个 gzip 文件: entrenamiento图像(60,000 x 28 x 28) ✓ entrenamiento etiquetado、测试图像(10,000 x 28 x 28) y pruebas etiquetado──我们下载它们并解析二进制格式──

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

### 步骤 2: definir el modelo(Pase 2: Definir el modelo)

3 层 MLP:784 -> 256 -> 128 -> 10, utilizar ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit, cada número uno── no necesita Softmax,`CrossEntropyLoss`Me gustaría que lo tratara internamente.

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$△ Según los estándares modernos es muy pequeño, GPT-2 pequeño tiene 124M 参数― este modelo unos segundos en el entrenamiento―

### 步骤 3: ciclo de entrenamiento

標準的前向、損失、反向、更新模式──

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

Atención al tiempo de evaluación`torch.no_grad()`It shut down automatically, reduce memory and accelerate reasoning Without it, PyTorch will build a calculation picture you never use

### Paso 4: conectado todo el mundo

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

 entrenamiento 10 轮后的预期结果:测试准确率约97.8%──CPU 训练约30秒,GPU 约5秒,同架迷你框架约45分钟──

## 实际应用(Use It)

### 快速对比:迷你框架与 PyTorch(Comparación rápida: Mini Framework vs PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

La interfaz es casi la misma, las diferencias se realizan internamente.

### 保存与加载模型(Modelos de ahorro y carga)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存   siempre en el tiempo`state_dict()`(参数字典), en lugar de modelos objetos.

### 学习率调度 (programas de las tasas de aprendizaje)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch 提供 15 种以上调度器:StepLR、ExponencialLR、CosineAnnealingLR、OneCycleLR、ReduceLROnPlateau, todos conectados a la misma interface de optimización

## 交付成果(Envío)

本课产出两交付物品:

- `outputs/prompt-pytorch-debugger.md`: diagnóstico habitual PyTorch  entrenamiento fracaso de la sugerencia
- `outputs/skill-pytorch-patterns.md`:PyTorch 训练模式的技能参考

## 练习(Ejercicios)

1. **添加批归一化。**Después de cada línea de nivel, activa antes de insertar.`nn.BatchNorm1d` Comparar la tasa de precisión de los ensayos con la velocidad de entrenamiento, con la versión de control solo en el caso de que haya perdido la vida.

2. **实现学习率查找器。** Entrenamiento una ronda, al mismo tiempo que la tasa de aprendizaje aumentará de 1e-7 índices de grado a 1.0― dibujar la relación pérdida y tasa de aprendizaje, pérdida comienza a subir previo de la tasa de aprendizaje es el mejor valor― utilizarlo para el modelo MNIST  seleccionar mejor tasa de aprendizaje―

3. **迁移到 GPU 并使用混合精度。**Para el ciclo de entrenamiento añadir`torch.amp.autocast`Y `GradScaler`, la GPU de la medición tiene una densidad de producción de precisión sin mezcla (sample/s) ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A100 ⋅ A

4. **构建自定义 Dataset。**Descargar Fashion-MNIST, formato similar a MNIST, pero contenido es el vestido.`__getitem__`Y `__len__`de la `FashionMNISTDataset(Dataset)`类── entrenamiento con un MLP no comparación de precisión.

5. **将 Adam 替换为带动量 SGD。**Uso `SGD(params, lr=0.01, momentum=0.9)` entrenamiento, comparar 曲线, volver añadir `CosineAnnealingLR`调度器, observar第10轮时 SGD 能否追上亚当──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: Un estilo imperativo, de alto rendimiento de la biblioteca de aprendizaje profundo)(2019): explicar PyTorch 设计权衡的原始论文
- PyTorch 教程:通过示例学习 PyTorch(Aprender PyTorch con ejemplos)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): desde张量 hasta nn.Module
- PyTorch 性能调优指南(Guía de ajuste de rendimiento de PyTorch)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Mixed precision, DataLoader, proceso de trabajo, memoria fija y otras optimizaciones de producción
- Horace He,让深度学习飞快运行(Hacer que el aprendizaje profundo vaya Brrrr)(https://horace.io/brrr_intro.html): Explicar GPU  entrenamiento por qué rápido,并 proporcionar PyTorch  estrategia de optimización específica
