# PyTorch प्रवेश द्वार (पायटोरच का परिचय)

> आप पहले ही एक इंजन को जीर्ण और संचालित कर चुके हैं, अब आप सभी को ड्राइविंग करने के लिए एक मॉडल सीखना होगा।

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- PyTorch का प्रयोग nn.Module、nn.Sequential 和自动求导(Autograd) निर्माण और प्रशिक्षण
- प्रयोग PyTorch 张量(टेन्सर)、GPU 加速以及标准训练循环(零_grad、前、损失、后步)
- शून्य से निर्माण के लिए लघु फ्रेमवर्क घटक को PyTorch के लिए अनुकूलन में परिवर्तित किया जाएगा
- एक ही कार्य पर प्रदर्शन विश्लेषण, शुद्ध पायथन फ्रेमवर्क की तुलना PyTorch के प्रशिक्षण गति

## 问题(प्रश्न)

आपके पास चलाने योग्य लघु ढांचा हैः लाइनर लेयर、ReLU、随机失活、批归化、Adam、DataLoader 和训练循环── यह शुद्ध पायथन का उपयोग करके चार स्तरीय नेटवर्क पर अभ्यास करता है।

लेकिन उसी समस्या पर, यह भी PyTorch से 500 गुना धीमा है।

迷你框架 Using嵌套 Python 循环 एक बार एक नमूना को संसाधित करना──PyTorch एक ही ऑपरेशन GPU को प्रदान करेगा 优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数) ImageNet को संसाधित करना(1.28M 图像) लगभग 6 घंटे के लिए आवश्यक है──आपका फ्रेमवर्क एक ही कार्य को पूरा करने के लिए लगभग 3,000 घंटे की आवश्यकता है, पूर्व शर्त यह है कि内存 पहले समाप्त नहीं होगा──

速度不是唯一差距──你的框架不支持GPU,没有自动微分,没有自动分分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有分序列化,没有分布式训练,没有混合精度,也没有除打印语句外的梯度流调试方法.

PyTorch  ने सभी रिक्तियों को भर दिया, जबकि आपने पहले से ही स्थापित किए गए एक ही मनः विचार मॉडल को बनाए रखा हैः मॉड्यूल  फॉरवर्ड  पैरामीटर )  बैकवर्ड  ऑप्टिमाइज़र  कदम )  अवधारणा  एक से संबंधित, भाषा法 लगभग समान ।

## 概念(कन्सेप्ट)

### PyTorch क्यों जीतने के लिए

2015 में, टेन्सरफ्लो  आवश्यकता पहले परिभाषित静态计算图 (static computation graph) को लागू करने के लिए, किसी भी ऑपरेशन को चलाने के लिए, 构建图,编译, पुनः输入数据,调试 से 着图的可视化, 调试 से 重建计算图, 调试 से 着图的可视化, 调试 से 着图的可视化, 调试 से 重建计算图, 调试 से 重建计算图, 调试 से 调试 से 着图的可视化, 调试 से 调试 से 调试 से 调试 से 调试 से 调试 से 调试 से 调试 से 调整 से 调整 से 调整 调试 से 调整 调试

PyTorch  2017 में शुरू हुआ, विभिन्न अवधारणाओं को अपनाकरः即时执行 (即时执行) `y = model(x)`真正在当下计算 y, बजाय 添加一个稍后计算 y 的图节点──这让标准 Python 调试工具都能工作:print()、pdb,以及前向传播中的 if/else。

2020 तक, बाजार ने जवाब दिया है। 2017 से 2017 तक पाइटॉर्च में मशीन लर्निंग शोध पत्रों में 7% की वृद्धि हुई है। 2022 तक 75% से अधिक। मेटा, गूगल डीपमाइंड, ओपनएआई, मानव विज्ञान, हुगिंग फेस, पाइटॉर्च को मुख्य ढांचे के रूप में स्थापित करेंगे।

启示是: डेवलपर अनुभव会累积优势――运行慢10%但调试快50%的框架,总会胜出――

### 张量(टेन्सर)

张量是多维数组,有三个关键属性:形形 (形) 、数据类型 (形) Dtype) 设备 (设备) 

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**表示维度──标量形形为 (),向量为 (n,),矩阵为 (m, n),一批图像为 (बैच, चैनल, ऊंचाई, चौड़ाई)──

**数据类型（Dtype）** नियंत्रण सटीकता और内存──

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**निर्णय लेना कि क्या हुआ है।

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

प्रत्येक ऑपरेशन में सभी चेंज एक ही डिवाइस पर स्थित होने की आवश्यकता होती है। यह शुरुआती लोगों के लिए सबसे आम है।`RuntimeError: Expected all tensors to be on the same device`计算前将所有内容转移到同一设备即可修复──

**重塑形状（Reshaping）**यह सामान्य समय संचालन है, केवल डेटा को संशोधित करना है।

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### स्व动求导(ऑटोग्राड)

迷你框架 requires you for each module to implement backwards(),PyTorch 不需要── यह चेंज मात्रा पर प्रत्येक ऑपरेशन को रिकॉर्ड करेगा के लिए है करने के लिए कोई रिंगटोन( यानी गणना चित्र) में, पुनः उल्टा करने के लिए पूरे, स्वचालित रूप से गणना gradient──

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

स्वयं निर्माण ढांचे के साथ मुख्य अंतर यह हैःPyTorch उपयोग के आधार पर बैंड के स्वचालित क्षुल्लक (Tape-Based Autodiff) `.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

स्वयंचलित अनुरोध के तीन नियमः

1. 只有设置了 `requires_grad=True`पत्ते की मात्रा का स्तर
2. 默认累积梯度, प्रति बार विपरीत दिशा में प्रसारण पूर्व调用 `optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度追踪, मूल्यांकन时使用

### 神经网络模块(nn.Module)

`nn.Module`यह PyTorch में सभी तंत्रिका नेटवर्क घटकों के मूल वर्गों है। इस सार को आप 10 वीं कक्षा में बना चुके हैं। PyTorch संस्करण में स्वचालित घटक पंजीकरण, पुनः आवर्ती मॉड्यूल खोज, उपकरण प्रबंधन और राज्य लिबियों की क्रमबद्धता में वृद्धि हुई है।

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

`__init__`中将 `nn.Module`या `nn.Parameter`                                                                                                                                                                                                                                                              `model.parameters()`递归收集每一个已注册参数, इसलिए आवश्यक नहीं है जैसे迷你框架 में है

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

### 损失函数与优化器(लॉस फ़ंक्शन और ऑप्टिमाइज़र)

आपके द्वारा निर्मित प्रत्येक कार्यक्षमता के लिए, PyTorch ने एक उपलब्ध संस्करण प्रदान किया है।

**损失函数**(आता से `torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

ध्यान दें:`CrossEntropyLoss`内部组合了 `LogSoftmax`+ `NLLLoss`传入原始 Logit, बजाय Softmax 输出── यह एक सामान्य त्रुटि है,

**优化器**(आता से `torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环 (प्रशिक्षण लूप)

प्रत्येक पिटोरच प्रशिक्षण चक्र एक ही पांच चरणों के मॉडल का पालन करता है, आप पहले ही कक्षा 10 में देखा है।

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

### डाटा集与数据加载器 (डाटासेट और डेटा लोडर)

पिटॉर्च की `Dataset`                                                                                                                                                                                                                                                              `__len__`和 `__getitem__`दो तरीके`DataLoader`इसे पैकेज करें, विभिन्न प्रक्रियाओं के साथ।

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

`num_workers=4` 4  प्रक्रियाओं को प्रारंभ करें और  डेटा लोड करें, साथ ही GPU  प्रशिक्षण वर्तमान बैचों को प्रारंभ करें।

### जीपीयू 训练(जीपीयू प्रशिक्षण)

मॉडल GPU में स्थानांतरित होगाः

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

यह प्रत्येक पैरामीटर और बूफिंग क्षेत्र को GPU में स्थानांतरित करेगा, फिर प्रशिक्षण के दौरान प्रत्येक बैच को स्थानांतरित करेगाः

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**आधुनिक GPU में ((A100、H100、RTX 4090) पर इस्तेमाल किया जा सकता है内存 उपयोग घटाएँ、吞吐量 दुगुना: पूर्ववर्ती/反向传播 के साथ फ्लोट16, 主权重 अभी भी फ्लोट32 को बरकरार रखता हैः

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

### तुलनाः迷你框架、PyTorch और JAX(तुलनाः मिनी फ्रेमवर्क बनाम PyTorch बनाम JAX)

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

## 动手实现(यह निर्माण)

 केवल PyTorch  आधारभूत घटक MNIST में प्रशिक्षण 3 स्तर MLP── कोई उच्च ढाँचा, कोई भी उपयोग नहीं `torchvision.datasets`, स्वयं डाउनलोड और मूल डेटा को हल करें.

### 步骤 1: from原始文件加载 MNIST(चरण 1: कच्चे फ़ाइलों से MNIST लोड करें)

MNIST 提供 4 个 gzip 文件: प्रशिक्षण图像(60,000 x 28 x 28) ✓ प्रशिक्षण标签、测试图像(10,000 x 28 x 28) 及测试标签──我们下载它们并解析二进制格式──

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

### 步骤 2: परिभाषित模型(चरण 2: मॉडल को परिभाषित करें)

3 层 MLP:784 -> 256 -> 128 -> 10, उपयोग ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit, प्रत्येक संख्या एक──`CrossEntropyLoss`मैं आंतरिक रूप से संसाधित होगा।

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$◊ आधुनिक मानक के अनुसार बहुत छोटा, GPT-2 छोटा है 124M 参数── यह मॉडल कुछ सेकंड में प्रशिक्षण कर सकता है──

### 步骤 3: प्रशिक्षण चक्र (शिक्षा चक्र)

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

ध्यान मूल्यांकन समय के `torch.no_grad()`यह स्वचालित रूप से निर्देशित, स्मृति को कम और विचार को तेज करता है

### 步骤 4:连接所有部分(चरण 4: सब कुछ एक साथ तार)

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

 प्रशिक्षण 10 राउंड के बाद अपेक्षित परिणामः परीक्षण सटीकता दर लगभग 97.8%──सीपीयू  प्रशिक्षण लगभग 30 सेकंड, जीपीयू  लगभग 5 सेकंड, तथा संरचना के迷你框架 लगभग 45 मिनट──

## 实际应用(इसे उपयोग करें)

### 快速对比:迷你框架与 PyTorch(त्वरित तुलना: मिनी फ्रेमवर्क बनाम PyTorch)

| 迷你框架（第 10 课） | PyTorch |
|---------------------------|---------|
| `model = Sequential(Linear(784, 256), ReLU(), ...)` | `model = nn.Sequential(nn.Linear(784, 256), nn.ReLU(), ...)` |
| `pred = model.forward(x)` | `pred = model(x)` |
| `optimizer.zero_grad()` | `optimizer.zero_grad()` |
| `grad = criterion.backward()`，然后 `model.backward(grad)` | `loss.backward()` |
| `optimizer.step()` | `optimizer.step()` |
| 不支持 GPU | `model.to("cuda")` |
| 每个模块手写反向传播 | 自动求导处理全部工作 |

接口 लगभग समान, अंतर सभी आंतरिक रूप से लागू होते हैं।

### 保存与加载模型(बचत और लोड मॉडल)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典), बजाय मॉडल对象──保存模型对象会使用,代码重构后可能无法加载──状态字典则可移植──

### 学习率调度 (शिक्षा दर अनुसूची)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch 提供 15 种以上调度器:StepLR、ExponentialLR、CosineAnnealingLR、OneCycleLR、ReduceLROnPlateau, सभी एक ही अनुकूलन उपकरण के साथ जुड़े हुए हैं

## 交付成果(जहाज यह)

本课产出两交付物物:

- `outputs/prompt-pytorch-debugger.md`: निदान常见 PyTorch 训练失败的提示词
- `outputs/skill-pytorch-patterns.md`:PyTorch  प्रशिक्षण मोड का कौशल संदर्भ

## 练习(अनुশীলन)

1. **添加批归一化。**प्रत्येक लाइन स्तर के बाद  सक्रिय करने से पहले प्लग इन `nn.BatchNorm1d`️परीक्षा सटीकता दर और प्रशिक्षण गति की तुलना में, केवल आकस्मिक रूप से अनुपस्थित संस्करणों के साथ परीक्षण करें️

2. **实现学习率查找器。** प्रशिक्षण एक दौर, साथ ही सीखने की दर 1e-7 अंक से बढ़कर 1.0 हो जाएगी।

3. **迁移到 GPU 并使用混合精度。**प्रशिक्षण चक्र जोड़ने`torch.amp.autocast`和 `GradScaler`, मापने GPU ऊपर है मिश्रित सटीकता के संचलन (( नमूना/ सेकंड) ⋅A100 ऊपर अनुमानित गति लगभग 2x ⋅

4. **构建自定义 Dataset。**डाउनलोड फैशन-एमएनआईएसटी, प्रारूप MNIST के समान है, लेकिन सामग्री है पोशाक.`__getitem__`和 `__len__``FashionMNISTDataset(Dataset)`类── प्रशिक्षण एक MLP के साथ नहीं तुलना सटीकता दर── फैशन-MNIST अधिक कठिन, प्रत्याशा लगभग 88%, जबकि MNIST  98%──

5. **将 Adam 替换为带动量 SGD。**उपयोग `SGD(params, lr=0.01, momentum=0.9)` प्रशिक्षण, तुलना, पुनः जोड़ना `CosineAnnealingLR`调度器,观察第10轮时 SGD 能否追上亚当──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: एक अनिवार्य शैली, उच्च प्रदर्शन गहरी सीखने पुस्तकालय)(2019):解释 PyTorch 设计权衡的原始论文
- PyTorch शिक्षण: उदाहरण के माध्यम से सीखना PyTorch(उदाहरणों के साथ सीखना PyTorch)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): चान्ग मात्रा से nn.Module के आधिकारिक सीखने के मार्ग
- PyTorch 性能调优指南(PyTorch प्रदर्शन ट्यूनिंग गाइड)(https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): मिश्रित सटीकता DATALoader  कार्य प्रक्रिया स्थिर स्मृति एवं अन्य उत्पादन अनुकूलन
- होरेस हे,让深度学习飞快运行(Deep Learning Go Brrrr)(https://horace.io/brrr_intro.html): समझाएँ GPU  प्रशिक्षण 快速为何,并提供 PyTorch 特定优化策略
