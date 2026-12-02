# PyTorch 入门(PyTorch'a Giriş)

> Sen motorumuzu birleştirmişsin. Şimdi de herkesin gerçekten kullanmayı öğrenmesi için.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- PyTorch'ın nn.Module、nn.Sequential 和自动求导(Autograd) yapılandırma ve eğitim
- PyTorch 张量(Tensor) √GPU 加速以及标准训练循环(zero_grad、forward、loss、backward、step)
- Çerez yapılandırma biçimindeki küçük çerçeve bileşenlerini PyTorch uygulaması olarak dönüştüreceğiz
- Aynı görevde performans analizi yaparak, saf Python çerçevesini PyTorch'in eğitim hızına karşılaştırın

## 问题(Problem)

Yürütülebilir küçük çerçeve var: 线性层、ReLU、随机失活、批归归化、Adam、DataLoader 和训练循环── bu, saf Python'la çevrede içe dışı sınıflandırma sorunlarında 4 katlı bir ağla eğitim verir.

Ama aynı sorunda PyTorch'tan 500 kat daha yavaş.

迷你框架 with嵌套 Python 循环 once processing a sample──PyTorch aynı işlemleri GPU'ya verecek  优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数) ImageNet 处理(1.28M 图像) 约需 6 小时──你的框架完成同一任务大约需要 3,000 小时,前提是内存先没有耗尽──

速度不是唯一差距──你的框架不支持 GPU,没有自动微分,没有自动微分,没有自动分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自动微分,没有自序列化,没有分布式训练,没有混合精度,也没有混合精度,也没有除打印语句外的梯度流调调调调方法.

PyTorch  tamamını doldurmuştur, aynı zamanda oluşturduğunuz aynı fikir modeliyi koruyor: Modül, ileri, ön, ön, ön, ön, ön, geride, optimizer, adım, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön, ön

## 概念(Konsep)

### PyTorch neden kazanıyor?

2015 yılında, TensorFlow  requirements first define静态计算图(Static Computation Graph),才能运行任何操作──构建图、编译,再输入数据──调试意味着着图的可视化,改变架构意味着从零重建计算图──

PyTorch 2017 yılında başlatıldı, farklı düşüncelerle:即时执行 (即时执行)  You write Python, it立刻运行 (即时运行) `y = model(x)`Gerçekten şu anda hesaplama yapıyoruz, bunun yerine  eklemek için biraz daha sonra hesaplama yapıyoruz.

PiyTorch'un 2017'de %7 oranında artması ve 2022'de %75'ten fazla artması 2020 yılına kadar piyasaların bir sonucu ortaya çıkmıştır. Meta, Google DeepMind, OpenAI, Anthropic, Hugging Face, PyTorch'i ana çerçeve olarak kullanmaya devam edecek.

啟示是:開發者體驗會累积優勢──運行慢 10% 但调试快 50% 的框架,總會胜出──

### 张量(Tensörler)

张量是多维数组,有三个关键属性:形形 (形) 、数据类型 (形) △D类型 (type) △设备 (device) △

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**Gösterme: △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △    △ △ △ 

**数据类型（Dtype）**Kontrol etmem ve kaydetmem.

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**Ne olduğunu belirlemek için.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

Her işlem aynı cihazda olması gerekmektedir. Bu ilk öğrencilerin en sık karşılaştığı PyTorch hatasıdır:`RuntimeError: Expected all tensors to be on the same device`△ hesaplama öncesinde tüm içeriği aynı cihaza taşınabilir.

**重塑形状（Reshaping）**Normal zaman işlemidir, sadece veri değil, veri değiştirir.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### Öz动求导(Autograd)

迷你框架 requires you for each module to implement backwards (PyTorch, gerek yok, 迷你框架 requires you for each module to implement backward) ),PyTorch, 不需要── it will record every operation on the张量 to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have to have had to have had to have had to have had to have had to have had to have had to have had to have had to have had to have had with with the ability to have had to have had to have had to have had to had to had to had to had to had to had to had to had to had to had to had to had to had to had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had had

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

Kendiliğinden inşa çerçevesinin önemli farkı: PyTorch kullanımı tabanlı otomatik parçacıklar (Tape-Based Autodiff) ◊ Ön yönlü yayımlama sırasında, her işlem bir 带 上,调用 `.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

Otomatik istek kuralları:

1. Sadece ayarlanmış.`requires_grad=True`Yapraklar 张量才会累积梯度
2. 默认累积梯度,每次反向传播前调用 `optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度 追踪,评估时使用

### 神经网络模块 (n.Module)

`nn.Module`PyTorch'un 10 . sınıfında oluşturulmuş olan tüm sinir ağ bileşenlerinin temel sınıflarıdır. PyTorch'ın versiyonu otomatik olarak birer parametreler kayıtlarını artırır, geri dönüşü modül keşiflerini, cihaz yönetimlerini ve durum sözlüklerini sıralamayı artırır.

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

- Evet .`__init__`- Ben .`nn.Module`Ya da`nn.Parameter`- Evet. - Evet.`model.parameters()`递归收集每个已注册参数,所以不必像迷你框架中的手动汇总权重──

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

### 损失函数与优化器(Kayıp İşlevler ve Optimizerler)

İnşa ettiğin her işlev için PyTorch üretilebilir bir sürüm sağladı.

**损失函数**(Bundan geliyor)`torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

Dikkat:`CrossEntropyLoss`İçeride bir araya geldi.`LogSoftmax`+ `NLLLoss`                                                                                                                                                                                                                                                              

**优化器**(Bundan geliyor)`torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环 (Eğitim Çubuğu)

Her PyTorch eğitim döngüsü aynı beş adımlı bir modüye uyar.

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

Bu beşlik GPT-4'yi eğitmiş, Stabil Diffusion, LLaMA'yı eğitmiş, yapı değişmiş, veriler değişmiş, bu beşlik değişmemiş.

### Data集与数据加载器 (Bilgi kümesi ve DataLoader)

PyTorch'in `Dataset`∈ R.`__len__`和 `__getitem__`İki yöntem.`DataLoader`Bu yüzden, çok sayıda süreç var.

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

`num_workers=4`启动 4 进程并行加载数据,同时 GPU 训练当前批次――对受磁盘限制的工作负载(大图像、音频),只此项就能将训练速度翻倍――

### GPU 训练(GPU Eğitim)

Model GPU'ya geçecek:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

Bu, her parametre ve buhur bölgesi GPU'ya aktarılır ve sonra antrenman sırasında her partiyi hareket ettirir:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**Moderne GPU ((A100、H100、RTX 4090) üzerinde kullanılabilecek内存 kullanımı kısıtlamak、吞吐量 doubling: 前向/反向传播用 float16, 主权重仍保留 float32:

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

### Göreş:迷你框架、PyTorch ve JAX(Tarif: Mini Framework vs PyTorch vs JAX)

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

## 动手实现(Build It)

Sadece PyTorch 基础组件在MNIST上训练 3层 MLP──无需高级封装,无需`torchvision.datasets`, otomatik olarak indirmiş ve orijinal verileri çözdü.

### 步骤 1: from原始文件加载 MNIST(Adım 1: Çıkarın MNIST Raw Files)

MNIST 提供 4 个 gzip 文件:训练图像(60,000 x 28 x 28) ✓训练标签、测试图像(10,000 x 28 x 28) 和测试标签──我们下载它们并解析二进制格式──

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

### 步骤 2: define模型(Adım 2: Model tanımlayın)

3 层 MLP:784 -> 256 -> 128 -> 10, ReLU kullan 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit,每个数字一个――不用软max,`CrossEntropyLoss`İçeride işlenir.

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$△Modern Standards çok küçük, GPT-2 küçük 124M 参数── bu model birkaç saniye üzerinde eğitim görebilir──

### 步骤 3: training loop (Treyin döngüsü)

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

Dikkatli değerlendirme zamanı `torch.no_grad()`                                                                                                                                                                                                                                                              

### 步骤 4:连接所有部分(Adım 4: Her şeyi Birlikte Kablo)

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

訓練 10 轮後の予想結果:测试准确率約97.8%──CPU 訓練約30 saniye,GPU 訓練約5 saniye,同架迷你框架約45 dakika──

## 实际应用(Use It)

### 快速对比:迷你框架与 PyTorch(Hızlı karşılaştırma: Mini Framework vs PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

接口 neredeyse aynı, farkı iç içi gerçekleşmektedir.

### 保存与加载模型(Saving and Loading Models)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典), model objektı değil, 保存模型 objektı, kod yeniden yapılandırılmasının ardından yüklenemez.

### 学习率调度 (Öğrenme oranı)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch 提供 15 种以上调度器:StepLR、ExponentialLR、CosineAnnealingLR、OneCycleLR、ReduceLROnPlateau,全部连接相同优化器接口──

## 交付成果(Gemiş Yap)

Bu iki şeyle ilgili bir makale:

- `outputs/prompt-pytorch-debugger.md`Diagnosis常见 PyTorch 训练失败的提示词:
- `outputs/skill-pytorch-patterns.md`:PyTorch 训练模式的技能参考

## 练习(Eğitimler)

1. **添加批归一化。**Her bir aşama sonra, aktive önce ekle.`nn.BatchNorm1d`❖ Test doğruluğu oranı ve eğitim hızı ile karşılaştırıldığında, sadece rastlantı sonucu kaybedilen sürümlerle kontrol edilmelidir.

2. **实现学习率查找器。**訓練一轮, aynı zamanda öğrenme oranı 1e-7 puan seviyesinden 1.0'a yükseltilmiş olacaktır.

3. **迁移到 GPU 并使用混合精度。**Eğitim döngüsü eklenir`torch.amp.autocast`和 `GradScaler`, ölçüm GPU üzerinde karışıklıklı kesinlik için bir miktarı var.

4. **构建自定义 Dataset。**Mod-MNIST, biçimi MNIST ile aynı, ama içeriği 服饰──实现包含 `__getitem__`和 `__len__``FashionMNISTDataset(Dataset)`类──训练同一个MLP并比较准确率──时尚-MNIST 更难,预期约88%,而MNIST 约98%──

5. **将 Adam 替换为带动量 SGD。**Kullanım`SGD(params, lr=0.01, momentum=0.9)`訓練,比较收曲线,再添加 `CosineAnnealingLR`调度器,观察第 10 轮时 SGD 能否追上 Adam

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: An Imperative Style, High-Performance Deep Learning Library)(2019):解释 PyTorch 设计权衡的原始论文
- PyTorch öğretimi:通过示例学习 PyTorch(Örneğinle PyTorch Öğrenmek)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): Zhang 量'dan nn.Module'ye kadar
- PyTorch 性能调优指南(PyTorch Performance Tuning Guide)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Mixed accity、DataLoader  çalışma süreci、 sabit bellek ve diğer üretim optimize
- Horace He,让深度学习飞快运行(Dep Learning'i yaparak çok güzel bir şey yaptım)(https://horace.io/brrr_intro.html): Açıklayın GPU  訓練为何快速,并提供 PyTorch 特定优化策略
