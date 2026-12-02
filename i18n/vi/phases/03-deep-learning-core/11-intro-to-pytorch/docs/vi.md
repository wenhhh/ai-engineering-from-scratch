# PyTorch 入门(Tạo ra PyTorch)

> Anh đã sử dụng cỗ máy và máy bay, giờ anh học cách lái xe.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.10 课（构建自己的迷你框架，Build Your Own Mini Framework）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng PyTorch của nn.Module、nn.Sequential 和自动求导(Autograd) xây dựng并训练神经网络
- Sử dụng PyTorch 张量(Tensor) √GPU 加速以及标准训练循环(zero_grad、前进、损失、后退、步)
- sẽ chuyển đổi từ cấu trúc nhỏ cấu trúc thành PyTorch để thực hiện
- Phân tích hiệu suất trong cùng nhiệm vụ, so sánh khuôn khổ Python tinh khiền với tốc độ đào tạo của PyTorch

## 问题(Vấn đề)

Bạn đã có một khung hình nhỏ có thể vận hành: 线性层、ReLU、随机失活、批归化、Adam、DataLoader 和训练循环── nó sử dụng Python trong vòng trong và ngoài phân loại vấn đề để đào tạo 4 tầng mạng──

Nhưng trên cùng một vấn đề, nó cũng chậm hơn PyTorch 500 lần.

迷你框架使用嵌套 Python 循环一次处理一个样本──PyTorch sẽ chuyển giao cùng một hoạt động cho GPU 上优化的C++/CUDA 内核──单张 NVIDIA A100 上,PyTorch 训练 ResNet-50(25.6M 参数) xử lý ImageNet(1.28M 图像) 约需 6 小时──你的框架完成同一任务约需 3,000 小时,前提是内存先没有耗尽──

速度不是唯一差距──你的框架不支持 GPU,没有自动微分,没有自动分分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有自动分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分,没有分别,没有分别,没有分别,没有分别,没有分别,没有分别,没有分别.

PyTorch  đã điền vào tất cả những khoảng trống, đồng thời giữ lại mô hình tâm trí giống như bạn đã xây dựng: mô-đun, tiến lên, tham số, trở lại, tối ưu hóa. bước đi.

## 概念(The Concept)

### PyTorch 为什么胜出 ((Why PyTorch Won)

Năm 2015, TensorFlow  yêu cầu được xác định trước trạng thái tính toán图 (static computation graph), để chạy bất kỳ hoạt động nào.

PyTorch được tung ra vào năm 2017, sử dụng các ý tưởng khác nhau:即时执行 (即时执行)`y = model(x)`真正在当下计算 y, thay vì 添加一个稍后计算 y 的图节点──这让标准 Python 调试工具都能工作:print()、pdb,以及前向传播中的 if/else。

Đến năm 2020, thị trường đã đưa ra câu trả lời. Phụ thể của PyTorch trong các bài báo nghiên cứu máy học tăng từ 7% năm 2017 đến hơn 75% năm 2022. Meta, Google DeepMind, OpenAI, Anthropic, Hugging Face sẽ sử dụng PyTorch như một khuôn khổ chính.

启示是: Developers Experience will accumulate advantages──运行慢 10% Nhưng调试快 50% 的框架,总会胜出──

### 张量(Tensor)

张量是多维数组, có ba thuộc tính quan trọng: hình dạng (形) 、数据类型 (Dtype) và thiết bị (设备) ⋅

```python
import torch

x = torch.zeros(3, 4)           # shape: (3, 4), dtype: float32, device: cpu
x = torch.randn(2, 3, 224, 224) # batch of 2 RGB images, 224x224
x = torch.tensor([1, 2, 3])     # from a Python list
```

**形状（Shape）**表示维度──标量形形为 (),向量为 (n,),矩阵为 (m, n),一批图像为 (chất, kênh, chiều cao, chiều rộng)──

**数据类型（Dtype）**控制精度和内存──

| dtype | 位数 | 范围 | 用途 |
|-------|------|-------|----------|
| float32 | 32 | 约 7 位十进制数字 | 默认训练 |
| float16 | 16 | 约 3.3 位十进制数字 | 混合精度 |
| bfloat16 | 16 | 与 float32 范围相同，精度更低 | LLM 训练 |
| int8 | 8 | -128 到 127 | 量化推理（Quantized Inference） |

**设备（Device）**quyết định tính toán xảy ra ở đâu.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(3, 4, device=device)
x = x.to("cuda")
x = x.cpu()
```

Mỗi hoạt động đều yêu cầu tất cả các 张量 nằm trên cùng một thiết bị. Đây là lỗi PyTorch thường gặp nhất của học sinh mới bắt đầu:`RuntimeError: Expected all tensors to be on the same device` tính toán trước sẽ chuyển tất cả nội dung sang cùng một thiết bị即可修复。

**重塑形状（Reshaping）**là số lượng thời gian hoạt động, chỉ sửa đổi dữ liệu và không dữ liệu.

```python
x = torch.randn(2, 3, 4)
x.view(2, 12)      # reshape to (2, 12) -- must be contiguous
x.reshape(6, 4)    # reshape to (6, 4) -- works always
x.permute(2, 0, 1) # reorder dimensions
x.unsqueeze(0)     # add dimension: (1, 2, 3, 4)
x.squeeze()        # remove size-1 dimensions
```

### 自动求导(Autograd)

迷你框架 yêu cầu bạn thực hiện ngược lại cho mỗi mô-đun, PyTorch không cần. Nó sẽ ghi lại mỗi hoạt động trên khối lượng 张 đến có hướng không vòng.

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

Khác biệt quan trọng với tự xây dựng khung là: PyTorch sử dụng dựa trên dây chuyền tự động nhỏ nhỏ (Tape-Based Autodiff) `.backward()`时逆向回放──

```python
x = torch.randn(3, requires_grad=True)
y = x ** 2 + 3 * x
z = y.sum()
z.backward()
print(x.grad)  # dz/dx = 2x + 3
```

tự động yêu cầu dẫn đường:

1. Chỉ có thiết lập thôi.`requires_grad=True`ng lượng của lá sẽ tích lũy
2. 默认累积梯度, mỗi lần ngược chiều truyền trước调用 `optimizer.zero_grad()`
3. `torch.no_grad()`关闭梯度 theo dõi, đánh giá时使用

### 神经网络模块 (n.module)

`nn.Module`Đây là một phần của các phân loại cơ bản của tất cả các bộ phận mạng thần kinh trong PyTorch. Bạn đã xây dựng được mô hình này trong lớp 10. Phiên bản PyTorch đã tăng tự động đăng ký các tham số, chuyển tiếp các mô-đun phát hiện, quản lý thiết bị và trình tự của các tiểu thư trạng thái.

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

Trong `__init__`Trung `nn.Module`Hoặc`nn.Parameter`Khi được cấp tính, PyTorch tự động đăng ký nó.`model.parameters()`递归收集每个已注册参数, vì vậy không nhất thiết như trong framework迷你.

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

### 损失函数与优化器(Loss Functions và Optimizers)

Mỗi chức năng bạn xây dựng, PyTorch đã cung cấp phiên bản có thể được sản xuất.

**损失函数**(từ `torch.nn`):

| 损失 | 任务 | 输入 |
|------|------|-------|
| nn.MSELoss() | 回归 | 任意形状 |
| nn.CrossEntropyLoss() | 多分类 | 原始分数（Logits），非 Softmax 输出 |
| nn.BCEWithLogitsLoss() | 二元分类 | Logits，非 Sigmoid 输出 |
| nn.L1Loss() | 回归（稳健） | 任意形状 |
| nn.CTCLoss() | 序列对齐（Sequence Alignment） | 对数概率 |

chú ý:`CrossEntropyLoss`内部组合了 `LogSoftmax`+ `NLLLoss`传入原始 Logit, thay vì Softmax 输出.

**优化器**(từ `torch.optim`):

| 优化器 | 使用场景 | 典型学习率 |
|-----------|-------------|-----------|
| SGD(params, lr, momentum) | CNN、充分调优的流程 | 0.01--0.1 |
| Adam(params, lr) | 默认起点 | 1e-3 |
| AdamW(params, lr, weight_decay) | Transformer、微调 | 1e-4--1e-3 |
| LBFGS(params) | 小规模、二阶优化 | 1.0 |

### 训练循环(The Training Loop)

Mỗi vòng tập PyTorch đều theo cùng một mô hình 5 bước, bạn đã thấy trong lớp 10.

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

批次循环里五行代码──这五行训练了GPT-4、稳定扩散和LLaMA──架构会变,数据会变,这五行不变──

### 数据集与数据加载器 (Dataset và DataLoader)

PyTorch của `Dataset`                                                                                                                                                                                                                                                              `__len__`和 `__getitem__`Hai cách.`DataLoader`Để đóng gói phân lô,打乱和多进程数据加载.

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

`num_workers=4`启动 4 quá trình và tải dữ liệu, đồng thời GPU 训练当前批次── đối với khối lượng công việc bị giới hạn trên đĩa đĩa (图像), chỉ có một bộ trên có thể tăng tốc độ đào tạo gấp đôi──

### GPU 训练(GPU Training)

将模型 chuyển đến GPU:

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = model.to(device)
```

Nó sẽ chuyển lại sẽ chuyển mỗi tham số và khu vực缓冲 đến GPU, sau đó di chuyển mỗi lô trong quá trình đào tạo:

```python
inputs, targets = inputs.to(device), targets.to(device)
```

**混合精度（Mixed Precision）**Trong hiện đại GPU ((A100、H100、RTX 4090) trên có thể sử dụng内存 giảm 1⁄2、吞吐量 gấp đôi: 前向/反向传播用 float16, 主权重仍保留 float32:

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

### Đối với:迷你框架、PyTorch và JAX(So sánh: Mini Framework vs PyTorch vs JAX)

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

## 动手实现(Construit It)

Chỉ sử dụng PyTorch  cơ sở thành phần trên MNIST đào tạo 3 tầng MLP── không cần bao bì cao cấp, cũng không cần `torchvision.datasets`, tự tải xuống và phân tích dữ liệu nguyên thủy.

### 步骤 1: từ原始文件加载 MNIST(Step 1: tải MNIST Từ các tệp thô)

MNIST  cung cấp 4 个 gzip 文件: training图像(60,000 x 28 x 28) ✓ training标签、测试图像(10,000 x 28 x 28) và测试标签──我们下载它们并解析二进制格式──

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

### 步骤 2:定义模型(Step 2: Định nghĩa mô hình)

3 层 MLP:784 -> 256 -> 128 -> 10, sử dụng ReLU 激活、随机失活正则化──为保持简单,不使用批归一化──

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

输出层产生 10 个原始 Logit, mỗi số một. Không cần Softmax.`CrossEntropyLoss`Sẽ được xử lý bên trong.

参数:$784 \cdot 256 + 256 + 256 \cdot 128 + 128 + 128 \cdot 10 + 10 = 235{,}146$△ theo tiêu chuẩn hiện đại rất nhỏ, GPT-2 nhỏ có 124M 参数──

### 步骤 3: training loop (Phát 3: Loop đào tạo)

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

chú ý đánh giá `torch.no_grad()` Đóng kết tự động truy vấn, giảm bộ nhớ và tăng tốc suy luận Không có nó, PyTorch sẽ xây dựng một张你从不使用的计算图

### 步骤 4:连接所有部分(Step 4: Cụm tất cả mọi thứ cùng nhau)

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

训练 10轮后的预期结果:测试准确率约97.8%──CPU 训练约30秒,GPU 约5秒,同架迷你框架约45分钟──

## 实际应用( Sử dụng nó)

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

接口 gần như giống nhau, sự khác biệt đều được thực hiện bên trong.

### 保存与加载模型(Tài lưu và tải mô hình)

```python
torch.save(model.state_dict(), "model.pt")

model = MNISTModel()
model.load_state_dict(torch.load("model.pt", weights_only=True))
model.eval()
```

始终保存 `state_dict()`(参数字典), thay vì mô hình đối tượng.

### Học tập tỷ lệ调度 (định trình học tập)

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
    optimizer, T_max=10
)
for epoch in range(10):
    train_one_epoch(model, train_loader, criterion, optimizer, device)
    scheduler.step()
```

PyTorch 提供 15 种以上调度器:StepLR、ExponentialLR、CosineAnnealingLR、OneCycleLR、ReduceLROnPlateau, tất cả đều kết nối với cùng một kết nối thiết bị tối ưu hóa.

## 交付成果(Ship It)

本课产出两个交付物物:

- `outputs/prompt-pytorch-debugger.md`: Diagnosis常见 PyTorch 训练失败的提示词
- `outputs/skill-pytorch-patterns.md`:PyTorch 训练模式的技能参考

## 练习(Các bài tập)

1. **添加批归一化。**Trong mỗi lớp, sau đó, kích hoạt trước khi cài đặt.`nn.BatchNorm1d`❖ So sánh tỷ lệ kiểm tra chính xác với tốc độ đào tạo, với chỉ sử dụng phiên bản tự nhiên mất hoạt động đối chiếu.

2. **实现学习率查找器。** tập một vòng, đồng thời sẽ tăng tỷ lệ học từ 1e-7 chỉ số lên 1.0── vẽ mối quan hệ mất mát và tỷ lệ học, mất mát bắt đầu tăng tỷ lệ học trước là giá trị tối ưu── sử dụng nó cho mô hình MNIST  chọn tỷ lệ học tốt hơn──

3. **迁移到 GPU 并使用混合精度。**Chuyện tập luyện`torch.amp.autocast`和 `GradScaler`, đo GPU trên có độ chính xác không hỗn hợp của dung lượng ((样本/秒) ⋅A100 上预期约2x 加速──

4. **构建自定义 Dataset。**Download Fashion-MNIST, hình dạng giống như MNIST, nhưng nội dung là trang phục.`__getitem__`和 `__len__`của `FashionMNISTDataset(Dataset)`类──训练同一个MLP并比较准确率──时尚-MNIST 更难,预期约88%,而MNIST约98%──

5. **将 Adam 替换为带动量 SGD。**Sử dụng `SGD(params, lr=0.01, momentum=0.9)`训练,比较收曲线,再添加 `CosineAnnealingLR`调度器,观察第10轮时 SGD 能否追上 Adam──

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

## 延伸阅读(Vì tiếp tục đọc)

- Paszke 等,PyTorch: lệnh式风格的高性能深度学习库(PyTorch: Một phong cách bắt buộc, High-Performance Deep Learning Library)(2019):解释 PyTorch 设计权衡的原始论文
- PyTorch 教程:通过示例学习 PyTorch( Học PyTorch với ví dụ)(https://pytorch.org/tutorials/beginner/pytorch_with_examples.html): Từ张量 đến nn.Module của chính thức học tập
- PyTorch 性能调优指南(PyTorch Performance Tuning Guide)https://pytorch.org/tutorials/recipes/recipes/tuning_guide.html): Mixed precision、DataLoader work process、fixes内存及其他生产优化
- Horace He,让深度学习飞快运行(Make Deep Learning Go Brrrr)(https://horace.io/brrr_intro.html): giải thích GPU 训练为何快速,并提供 PyTorch 特定优化策略
