# PyTorch 入门(Introdução à PyTorch)

> Já usaste o motor de motor e a máquina de condução, agora vamos aprender a conduzir a mesma.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Utilize PyTorch's nn.Module、nn.Sequencial 和自动求导(Autograd) Construir e treinar
- Utilize PyTorch 张量(Tensor) 、GPU 加速以及标准训练循环(zero_grad、forward、loss、backward、step)
- Transformar os componentes do quadro miniatura de construção de zero para PyTorch para a implementação
- Para fazer análise de desempenho na mesma tarefa, comparar o Python framework e a velocidade de treinamento do PyTorch

## 问题(O problema)

Você já tem um pequeno framework operacional: linerário de camadas, relú, como o tempo passa, bateria de reintegração, Adam, DataLoader e ciclo de treinamento. Ele usa Python em círculos de divisões de quatro camadas de rede.

Mas no mesmo problema, também é mais lento que o PyTorch 500 vezes.

迷你框架使用嵌套 Python 循环一次处理一个样本──PyTorch vai entregar a mesma operação ao GPU 上优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数) Processar ImageNet(1.28M 图像) 约需 6 小时──你的框架完成同一任务大约需要 3,000 小时,前提是内存先没有耗尽──

速度不是唯一差距──你的框架不支持 GPU,没有自动微分,没有自动微分,没有自动分分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有排序,没有分,没有分,没有分分,没有分,没有分分,没有分,没有分,没有分,没有分,没有分,没有分.

PyTorch  preencheu todas as lacunas, mantendo ao mesmo tempo o mesmo modelo de pensamento que você já estabeleceu: módulo, avanço, parâmetros, retrospectiva, optimização, passo, conceito, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, linguagem, etc.

## 概念(O conceito)

### PyTorch 为什么胜出 ((Por que PyTorch venceu)

2015 , TensorFlow  requisitedefinir primeiro o gráfico de cálculo estático), para poder executar qualquer operação.

PyTorch foi lançado em 2017, utilizando diferentes ideias:`y = model(x)`真正在当下计算 y, em vez de 添加一个稍后计算 y 的图节点──这让标准Python 调试工具都能工作:print()、pdb,以及前向传播中的 if/else──

Até 2020, o mercado já deu uma resposta. A participação do PyTorch em trabalhos de pesquisa de aprendizado de máquina aumentou de 7% em 2017 para mais de 75% em 2022. Meta, Google DeepMind, OpenAI, Anthropic, Hugging Face vão usar o PyTorch como principal framework.

O desenvolvimento de experiências é um processo de desenvolvimento de experiências.

### 张量(Tensores)

张量是多维数组, tem três atributos principais: forma (形) 、 dados tipo (Dtype) 及设备 (Device) ⋅

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**Indicação de dimensão, volume, forma (n), massa (m, n), volume (batch, canais, altura, largura)

**数据类型（Dtype）**Controle de precisão e memória.

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**Decidir o que acontecerá.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

Cada operação exige que todas as quantidades de energia estejam no mesmo dispositivo. Este é o erro mais comum dos iniciantes.`RuntimeError: Expected all tensors to be on the same device` calcular antes de tudo o que está disponível ser transferido para o mesmo dispositivo.

**重塑形状（Reshaping）**É uma operação de tempo regular, apenas modificando dados e não dados.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### Autograd)

迷你框架 requisites que você realize para cada módulo para trás, PyTorch não precisa.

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

Com a estrutura de autoconstrução, a principal diferença é: PyTorch utiliza o sistema de auto-construção baseado em fita (Tape-Based Autodiff) e, quando se inicia a propagação, cada operação é adicionada a uma linha.`.backward()`时逆向回放── Não é o que se passa?

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

3 regras de auto-exigência:

1. Só está configurado.`requires_grad=True`A quantidade de folhas acumula-se
2. 默认累积梯度, per次反向传播前调用 `optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度追踪, avaliação时使用

### 神经网络模块 (n.module)

`nn.Module`É a base de todos os componentes de redes neurais no PyTorch. Você construiu este abstracto na 10a classe. A versão do PyTorch aumentou a matrícula de parâmetros automáticos, a regressão de módulos de descoberta, gestão de dispositivos e a sequenciação de dicionários de estado.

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

Em`__init__`- Não .`nn.Module`Ou `nn.Parameter`Quando a atribuição é feita, a PyTorch automaticamente a registra.`model.parameters()`递归收集每个已注册参数,所以不必像迷你框架中的手动汇总权重――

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

### 损失函数与优化器(Funções perdidas e Optimizadores)

Para cada função que você constrói, a PyTorch forneceu uma versão para produção.

**损失函数**(Via de`torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

Nota:`CrossEntropyLoss`内部组合了                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `LogSoftmax`+ `NLLLoss`传入原始 Logit, não Softmax 输出──这是常见错误,会产生错误梯度──

**优化器**(Via de`torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环 (O ciclo de treinamento)

Cada ciclo de treinamento da PyTorch segue o mesmo padrão de cinco passos, já viste na 10a aula.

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

批次循环里五行代码──这五行训练了GPT-4、Stable Diffusion 和 LLaMA── arquitetura vai mudar, dados vão mudar,这五行不变──

### Data collection and data loaders (Datosset e DataLoader)

PyTorch `Dataset`É um abstracto, contém`__len__`和 `__getitem__`Dois métodos.`DataLoader`Para envasá-lo em batches, arranjos e processos.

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

`num_workers=4` inicia 4 processos e faz o carregamento de dados, ao mesmo tempo que o GPU  entra em execução                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

### GPU 训练(GPU Training)

O modelo será transferido para a GPU:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

Isso vai retornar para transferir cada parâmetro e área de cache para a GPU, e depois mover cada lote durante o treinamento:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**Na GPU moderna ((A100、H100、RTX 4090) acima poderá utilizar a memória reduzir a metade、吞吐量 duplicar:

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

### Comparar: Mini Framework vs PyTorch vs JAX)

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

## 动手实现(Construir)

PyTorch 基础组件在MNIST 上训练 3层 MLP──无需高级封装,也不用 `torchvision.datasets`, auto-descarregado e resolver dados originais.

### 步骤 1: From原始文件加载 MNIST(Passo 1: Carregar MNIST a partir de arquivos brutos)

MNIST  fornece 4 个 gzip 文件:训练图像(60.000 x 28 x 28) ✓训练标签、测试图像(10.000 x 28 x 28) 和测试标签──我们下载它们并解析二进制格式──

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

### 步骤 2: definir o modelo(Passo 2: Definir o Modelo)

3 层 MLP:784 -> 256 -> 128 -> 10, use ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit, cada número é um.`CrossEntropyLoss`Vai ser tratado internamente.

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$O modelo é muito pequeno, o GPT-2 é pequeno, tem 124M de parâmetros.

### 步骤 3: training loop (paço 3: ciclo de treinamento)

標準の前向、損失、反向、更新模式──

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

Atenção avaliação `torch.no_grad()`It shut down automatically, reduziu a memória e acelerou a ideia Não há, PyTorch irá construir um computador que você nunca usa

### 步骤 4:连接所有部分(Pase 4: Cable tudo juntos)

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

 treinamento 10 轮后的预期结果:测试准确率约97.8%──CPU 训练约30秒,GPU 约5秒,同架迷你框架约45分钟──

## 实际应用(Use It)

### 快速对比:迷你框架与 PyTorch(Quick Comparison: Mini Framework vs PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

O contacto é quase o mesmo, a diferença é interna.

### 保存与加载模型(Salvamento e carregamento de modelos)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典), em vez de modelos objectos, preservar modelos objectos usarão empilhadeira, código reconstrução pode não ser carregado, em vez de ser transferido.

### 學习率调度 (Agenda de taxa de aprendizagem)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch  fornece 15 tipos de módulos:StepLR,ExponencialLR,CosineAnnealingLR,OneCycleLR,ReduceLROnPlateau, todos conectados ao mesmo interface de melhoramento.

## 交付成果(Enviá-lo)

本课产出两交付物物 (artifatos):

- `outputs/prompt-pytorch-debugger.md`Diagnóstico: Diagnóstico:
- `outputs/skill-pytorch-patterns.md`O método de formação de um grupo de pessoas é:

## 练习(Exercícios)

1. **添加批归一化。**Depois de cada linha, antes de activar, depois de inserir.`nn.BatchNorm1d`❖ Comparar a taxa de exame de precisão com a velocidade de treinamento, com apenas a versão de controle de desatividade.

2. **实现学习率查找器。** treinamento uma rodada, ao mesmo tempo que a taxa de aprendizagem aumentará de 1e-7 índice de grau para 1.0― desenhar a perda e a relação entre a taxa de aprendizagem, a perda começa a subir a taxa de aprendizagem anterior é o melhor valor― usá-la para o modelo MNIST  escolher melhor taxa de aprendizagem―

3. **迁移到 GPU 并使用混合精度。**Para o ciclo de treinamento`torch.amp.autocast`和 `GradScaler`, medida GPU superior tem uma precisão sem mistura de produção de [[sample/s) ]].

4. **构建自定义 Dataset。**Descarga Fashion-MNIST, formato e MNIST são iguais, mas o conteúdo é de roupa.`__getitem__`和 `__len__`de `FashionMNISTDataset(Dataset)`类── treinamento com um MLP não comparar a taxa de precisão── Moda-MNIST é mais difícil, expectativa de cerca de 88%, enquanto MNIST 约 98%──

5. **将 Adam 替换为带动量 SGD。**Utilização `SGD(params, lr=0.01, momentum=0.9)`                                                                                                                                                                                                                                                              `CosineAnnealingLR`O que é que é que é o que é que é que é?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: An Imperative Style, High-Performance Deep Learning Library)(2019):解释 PyTorch 设计权衡的原始论文
- PyTorch 教程:通过示例学习 PyTorch(Aprender PyTorch com exemplos)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): de张量 até nn.Module
- PyTorch 性能调优指南(Guia de sintonização de desempenho de PyTorch)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Mixed precision、DataLoader  work process、 fixed内存及其他生产优化
- Horace He,让深度学习飞快运行(Fazer o Deep Learning ir brrrr)(https://horace.io/brrr_intro.html): explicar GPU  训练为何快速,并提供 PyTorch 特定优化策略
