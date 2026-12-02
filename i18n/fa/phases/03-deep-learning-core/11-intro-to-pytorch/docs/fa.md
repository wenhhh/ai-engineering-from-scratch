# پیتورچ 入门 ((تاریخ برای پیتورچ)

> تو با استفاده از "بست" و "کروش" ماشین آلات رو درست کردی، حالا باید یاد بگیریم که چطور رانندگی کنیم.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- استفاده از PyTorch  nn.Module、nn.Sequential 和自动求导(Autograd) ساخت و آموزش شبکه های عصبی
- استفاده از PyTorch 张量(Tensor)、GPU 加速以及标准训练循环(zero_grad、前进、损失、后退、步骤)
- از ساخت و ساز کوچک به PyTorch برای اجرای
- در همان کار انجام تجزیه و تحلیل عملکرد، مقایسه با ساده Python framework با سرعت آموزش PyTorch

## 问题(مشکل)

شما دارای چارچوب کوچکی قابل اجرا هستید: خطی لایه رلو٬随机失活٬ دسته بندی٬ آدم٬ DataLoader و چرخه آموزش٬ این با استفاده از خالص پایتون در حلقه در خارج از کلاس های مختلف آموزش 4 طبقه شبکه٬

اما در اين مسئله، 500 برابر از پي تورچ آهسته تر است

迷你框架 با嵌套 Python 循环一次处理一个样本──PyTorch خواهد کرد همان عملیات به GPU 上优化C++/CUDA 内核──单张NVIDIA A100 上,PyTorch 训练ResNet-50(25.6M 参数) پردازش ImageNet(1.28M 图像) حدود 6 ساعت نیاز دارد──你的框架完成同一任务大约需要3000小时,前提是内存先没有耗尽──

速度 نیست تنها تفاوت. 您的框架不支持GPU,没有自动微分,没有自动分分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自序列化,没有分布式训,没有混合精度,也没有除打印语句外的梯度流调调试方法.

PyTorch ٬ تمام شکاف ها را پر کرد، در حالی که شما همان مدل ذهنی را که قبلاً ایجاد کرده اید حفظ کرد: ماژول٬ پیش رو٬ پارامترهای٬)٬ عقب٬ اصلاح کننده٬ مرحله٬)٬ مفهوم یک برای پاسخ، زبانف تقریباً یکسان٬ تفاوت در این است که PyTorch در حال طراحی شما از یک رابط مشابه با پشت، بسته بندی نتایج پروژه های سیستم دهه است٬

## مفهوم

### "پایتورچ" چرا برنده شد؟

سال 2015،TensorFlow  نیاز به تعریف اولیه حالت محاسبه نمودار استاتیک محاسبه نمودار) ، تا بتواند هر عملی انجام دهد.

PyTorch در سال 2017 معرفی شد، با استفاده از مختلف ایده ها:即时执行 (即时执行)`y = model(x)`در واقع در حال حاضر در حال محاسبه y است، به جای  اضافه کردن یک قطعه diagram ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

تا سال 2020، بازار پاسخ داده است. سهم PyTorch در مقالات تحقیقاتی یادگیری ماشین از سال 2017 تا سال 2022 به 7 درصد افزایش یافته است.

启示是: توسعه دهندگان تجربه می کنند که به طور کلی به نفع آنها هستند.

### 张量(تنسور)

张量是多维数组,有三个关键属性:形状 (形) 、数据类型 (Dtype) 和设备 (设备) ⋅

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**表示维度──标量形为 (),向量为 (n,),矩阵为 (m, n),一批图像为 (بخش, کانال, ارتفاع, عرض)

**数据类型（Dtype）**کنترل دقت و حافظه

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**تصمیم گیری در مورد وقوع در کجا

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

هر عملیاتی که انجام می شود، تمام حجم آن ها را در یک دستگاه قرار می دهد. این یکی از اشتباهات پیتورچ است که مبتدی ها معمولا با آن مواجه می شوند:`RuntimeError: Expected all tensors to be on the same device` محاسبه می کند که تمام مطالب به همان دستگاه منتقل می شوند.

**重塑形状（Reshaping）**این یک عملیات زمانی است که فقط داده های موجود را تغییر می دهد نه داده ها.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### خودآگاهی

迷你框架 شما را برای هر یک از ماژول ها به عقب اجرا می کند، PyTorch 不需要──它将每一项操作在张量上记录到有向无环图 (即计算图) 中,再逆向遍历,自动计算梯度──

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

با ساخت خود چارچوب کلیدی تفاوت این است:PyTorch استفاده از مبتنی بر带 خودکار微分(Tape-Based Autodiff)`.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

۳٫ قوانین خودخواهی:

1. فقط تنظیم شده`requires_grad=True`در این باره به عنوان یک مثال،
2. 默认累积梯度,每次反向传播前调用 `optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度追踪, ارزیابی时使用

### 神经网络模块 (مودول)

`nn.Module`این نوع از تمام قطعات شبکه عصبی در PyTorch است. شما در کلاس 10 این انتزاع را ساخته اید. نسخه PyTorch به ثبت خودکار پارامترها، بازپرداخت و کشف، مدیریت دستگاه ها و ترتیب دادن کتب های وضعیت را افزایش داده است.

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

در`__init__`中将 `nn.Module`یا`nn.Parameter`وقتی که به این موضوع تعلق میگیرد، پی تورچ خودش ثبتش می کنه`model.parameters()`递归收集每个注册参数, بنابراین نیازی نیست مانند در چارچوب迷你.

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

### 损失函数与优化器(فункسیون های از دست دادن و بهینه سازی کننده ها)

هر نوع از ویژگی هایی که ساختی، PyTorch نسخه ای برای تولید ارائه داده است.

**损失函数**(از طرف`torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

توجه:`CrossEntropyLoss`内部组合了 `LogSoftmax`+ `NLLLoss`                                                                                                                                                                                                                                                              

**优化器**(از طرف`torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环(حلق آموزش)

هر دور تمرین PyTorch به همان روش پنج مرحله ای عمل می کند، که تو در کلاس 10 دیده ای.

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

批次循环里五行代码──这五行训练了GPT-4、稳散和LLaMA──架构会变,数据会变,这五行不变──

### اعداد و ارقام و داده ها

پایتورچ`Dataset`                                                                                                                                                                                                                                                              `__len__`و`__getitem__`دو روش`DataLoader`برای بسته بندی آن دسته بندی، برنگ و چند فرآیند داده بارگذاری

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

`num_workers=4`启动 4 فرآیند و بارگذاری داده، همزمان GPU 训练当前批次――对磁盘限制工作负载(大图像、音频),只此项就能将训练速度翻倍――

### آموزش GPU 训练(GPU آموزش)

مدل را به GPU منتقل کنید:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

این به هر پارامتر و بخش کشش منتقل می شود به GPU، سپس در تمرین هر دسته حرکت می کند:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**در GPU مدرن ((A100、H100、RTX 4090) 上可将内存使用减半、吞吐量翻倍:前向/反向传播用 float16,主权重仍保留 float32:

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

### مقایسه:迷你框架、PyTorch با JAX(مقایسه: مینی فریم ورک vs PyTorch vs JAX)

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

## 动手实现(بنیادش کنید)

 فقط با استفاده از PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `torchvision.datasets`, خود دانلود و تجزیه و تحلیل داده های اولیه

### 步骤 1: از فایل های اولیه (منست)

MNIST  ارائه 4 个 gzip 文件: آموزش图像(60,000 x 28 x 28) ✓ آموزش برچسب ها٬测试图像(10,000 x 28 x 28) و آزمون برچسب ها。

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

### 步骤 2: تعریف مدل (Step 2: تعریف مدل)

3 层 MLP:784 -> 256 -> 128 -> 10, استفاده از ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit, هر ارقام یک――不用软max,`CrossEntropyLoss`در داخل کار ميکنيم

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$✿ طبق استاندارد مدرن خیلی کوچک، GPT-2 کوچک 124M 参数✿ این مدل چند ثانیه است که می تواند تمرین✿

### مرحله 3: چرخه آموزش

标准的前向、损失、反向、更新模式──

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

توجه به ارزیابی زمان`torch.no_grad()`                                                                                                                                                                                                                                                              

### 步骤 4:连接所有部分(پای 4: همه چیز را با هم متصل کنید)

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

訓練 10 دور بعد انتظار می رود: آزمون دقیق نرخ حدود 97.8%── CPU  آموزش حدود 30 ثانیه، GPU  حدود 5 ثانیه، و ساخت و ساز چارچوب کوچک حدود 45 دقیقه──

## 实际应用(استفاده کنید)

### 快速对比:迷你框架与 PyTorch(مقایسه سریع: مینی فریم ورک در مقابل PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

接口 تقریبا یکسان است، تفاوت ها در داخل تحقق می یابد.

### 保存与加载模型(مدل های ذخیره سازی و بارگذاری)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典) ، به جای مدل对象──保存模型对象会使用,代码重构后可能无法加载──状态字典则可移植──

### 学习率调度(تفصیلات برنامه ریزی نرخ یادگیری)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch  ارائه 15 نوع یا بیشتر تنظیم کننده:StepLR、ExponentialLR、CosineAnnealingLR、OneCycleLR、ReduceLROnPlateau، همه به یک رابط بهینه سازی مشابه متصل می شوند

## 交付成果(باده اش)

本课产出两个交付物物:

- `outputs/prompt-pytorch-debugger.md`: تشخیص常见 PyTorch  آموزش شکست خورده
- `outputs/skill-pytorch-patterns.md`:پیترچ  آموزش模式

## تمرینات

1. **添加批归一化。**بعد از هر سطر خطي، فعاليت قبل از وارد شدن`nn.BatchNorm1d`❖ مقایسه ی میزان دقت آزمون با سرعت آموزش، با استفاده از نسخه های تصادفی از کار رفته برای بررسی.

2. **实现学习率查找器。** تمرین یکبار، در عین حال نرخ یادگیری از 1e-7 شاخص درجه افزایش به 1.0٬٬ نقاشی از دست دادن و رابطه با نرخ یادگیری، از دست دادن شروع به افزایش نرخ یادگیری قبل از آن بهترین ارزش است٬ با استفاده از آن برای مدل MNIST  انتخاب بهتر نرخ یادگیری٬

3. **迁移到 GPU 并使用混合精度。**به چرخه آموزش اضافه کنید`torch.amp.autocast`و`GradScaler`, اندازه گیری GPU بالا دارای بدون دقت مخلوط تولید ((نمایش/ ثانیه) ⋅A100 上预期约2x 加速──

4. **构建自定义 Dataset。**دانلود فشن-منست، قالب و قالب مشابه MNIST، اما محتوای آن لباس است.`__getitem__`و`__len__``FashionMNISTDataset(Dataset)`类──训练与一个MLP并比较准确率──时尚-MNIST 更难,预期约88%,而MNIST 约98%──

5. **将 Adam 替换为带动量 SGD。**استفاده کنید`SGD(params, lr=0.01, momentum=0.9)`آموزش، مقایسه، تکرار`CosineAnnealingLR`调度器,观察第十轮时 SGD 能否追上亚当──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: یک سبک ضروری، کتابخانه یادگیری عمیق با عملکرد بالا)(2019): توضیح PyTorch 设计权衡的原始论文
- آموزش PyTorch:通过示例学习 PyTorch(تعلّم PyTorch با نمونه ها)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): از张量 تا nn.Module 官方学习路径
- PyTorch 性能调优指南( راهنمای تنظیم عملکرد PyTorch)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): خنده دار بودن DATALoader  فرآیند کار  حافظه ثابت و دیگر بهینه سازی تولید
- هوراس هِ،让深度学习飞快运行(ماکنینگ دیپ لرنینگ رو برو برو برو)(https://horace.io/brrr_intro.html): توضیح GPU  آموزش为何快速,并提供 PyTorch 特定优化策略
