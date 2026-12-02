# 图像分类(Tân loại hình ảnh)

> 分类器 là hàm phân phối tỷ lệ phân bố phân loại để mô tả các hình ảnh. Phần còn lại chịu trách nhiệm kết nối các quy trình.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong CIFAR-10 trên xây dựng đầu đến cuối hình ảnh phân loại dòng chảy: dữ liệu tập hợp, tăng cường, mô hình, tập trung vòng lặp và đánh giá
- 解释 các thành phần (data loaders, losses, optimizers, adjusters, enhancers) tác dụng, và dự đoán các thành phần sẽ thay đổi như thế nào
- Từ việc thực hiện hỗn hợp tăng cường, tự nhiên  và nhãn làm trơn, chỉ ra khi nào đáng để gia nhập chúng
- 阅读混矩阵和分类精确率/召回率表,诊断总准确率无法揭露的数据集和模型问题

## 问题(Vấn đề)

Mỗi nhiệm vụ trực quan thực tế được giao, ở một mức độ nào đó có thể được kết luận là phân loại hình ảnh. Phân tích phân loại khu vực, phân chia phân loại hình ảnh, phân loại tương tự theo phân loại.

Phần lớn các loại lỗi không nằm trong mô hình, nhưng trong dòng chảy: kết hợp thành lỗi, tập hợp đào tạo không bị rối loạn, tăng cường phá hủy ý nghĩa nhãn, kiểm tra tập hợp trộn dữ liệu đào tạo, hoặc tỷ lệ học tập sau 30 vòng dẫn đến sự lan truyền.

Đọc bài này, bạn sẽ không sử dụng.`torchvision.datasets`Trong có thể ẩn các vấn đề thành phần.

## 概念(The Concept)

### 分类流水线(Đường ống phân loại)

```mermaid
flowchart LR
    A["数据集<br/>（图像 + 标签）"] --> B["增强<br/>（随机变换）"]
    B --> C["归一化<br/>（均值/标准差）"]
    C --> D["数据加载器<br/>（分批 + 打乱）"]
    D --> E["模型<br/>(CNN)"]
    E --> F["逻辑值<br/>(N, C)"]
    F --> G["交叉熵损失"]
    F --> H["评估时<br/>取最大值索引"]
    G --> I["反向传播"]
    I --> J["优化器更新"]
    J --> K["调度器更新"]
    K --> E

    style A fill:#dbeafe,stroke:#2563eb
    style E fill:#fef3c7,stroke:#d97706
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#dcfce7,stroke:#16a34a
```

Mỗi dòng trong vòng có thể chứa lỗi.`model(x).softmax()`,都会计算错梯度──增强 chỉ ảnh hưởng đến nhập, không ảnh hưởng đến nhãn,混合增强 (mixup) trừ, nó sẽ đồng thời hỗn hợp hai người── mỗi bước đều phải được调用 một lần`optimizer.zero_grad()`Đánh qua nó sẽ tích lũy thang độ, trông giống như tỷ lệ học tập cực kỳ không ổn định.

### 交叉、逻辑值与软max(Cross-entropy, logits, và softmax)

分类器 đối với mỗi张图像输出 `C`个数值, được gọi là logic value (Logits) ◦ ứng dụng softmax 后, chúng trở thành tỷ lệ phân phối:

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(Cross-entropy) đo lường đúng loại tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ số tỷ lệ tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

Bên phải hình thức có giá trị số ổn định, tức đối với số chỉ số và(Log-sum-exp)。PyTorch của `nn.CrossEntropyLoss`将 softmax 与负对数似然 (Negative Log-Likelihood,NLL) kết hợp thành một hoạt động, trực tiếp nhận được giá trị logic nguyên thủy.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, một lượng không có ý nghĩa.

### 数据增强为何有效 (Tại sao tăng cường hoạt động)

CNN vì quyền chia sẻ và có liên quan đến chuyển đổi định vị của hình ảnh, nhưng không có cắt, chuyển đổi, màu sắc chuyển động hoặc phủ định tính không thay đổi. Giáo hội nó những không thay đổi này là cách duy nhất để thể hiện các hình ảnh thay đổi này.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

Quy tắc là: tăng cường phải giữ nhãn không thay đổi. Đối với số được thực hiện bất cứ lúc nào. Cutout) hoặc quay, có thể biến 6 thành 9; do đó, đối với loại tập dữ liệu này nên sử dụng phạm vi quay nhỏ hơn,并 chọn phù hợp với số đặc trưng không thay đổi.

### 混合增强与区域混合(Hỗn hợp và cắt)

Thông thường tăng cường thay đổi hình ảnh, nhưng giữ lại nhãn độc đáo.**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签,打破这一做法.

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

Nó có tác dụng là: mô hình không còn nhớ mục tiêu độc lập của các loại, mà học tập trong các loại.

### 标签平滑(Làm mềm nhãn)

Đó là sự kết hợp gần gũi.`[0, 0, 1, 0, 0]`Mục tiêu, nhưng dùng nhỏ hơn.`eps`(ví dụ 0.1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`Mục tiêu tập luyện sẽ được kết hợp với phân bố trung bình, do đó tổng cộng vẫn là 1) ・ nó ngăn chặn mô hình tạo ra bất kỳ giá trị logic cấp cao, hầu như không tăng chi phí về việc cải thiện sự chuẩn bị.`nn.CrossEntropyLoss(label_smoothing=0.1)`

### 准确率之外的评估(Phân tích vượt quá độ chính xác)

Trong các nhiệm vụ phân loại thứ hai với tỷ lệ phân loại 9010, luôn có thể dự đoán đa số các loại cũng có thể đạt 90%──:

- **逐类别准确率（Per-class accuracy）**: Mỗi loại một số giá trị, ngay lập tức phát hiện ra biểu hiện không tốt.
- **混淆矩阵（Confusion matrix）**- Có thể là:$C \times C$网格,第 $i$行第 $j$列表示真实类别 $i$被预测为类别 $j$số lượng; đối với góc line biểu hiện chính xác dự đoán, không đối với góc line mô hình tiết lộ vấn đề.
- **首选 / 前五准确率（Top-1 / Top-5）**Định nghĩa: Có phải nằm trong 1 hoặc 5 dự đoán trước; Top-5 đối với ImageNet  rất quan trọng, vì 诺里奇梗和 诺福克梗
- **校准与期望校准误差（Expected Calibration Error，ECE）**Định nghĩa: Định nghĩa độ 0.8 có 80% đúng không?

```figure
receptive-field
```

## 动手实现(Construit It)

### 第 1 步:确定性合成数据集(Bước 1: Một bộ dữ liệu tổng hợp xác định)

CIFAR-10 được lưu trữ trên đĩa. Để làm cho bài học này có thể thực hiện và chạy nhanh chóng, chúng tôi xây dựng bộ dữ liệu tổng hợp tương tự như CIFAR: 32x32 RGB hình ảnh, chứa mô hình phải học các loại có cấu trúc.

```python
import numpy as np
import torch
from torch.utils.data import Dataset


def synthetic_cifar(num_per_class=1000, num_classes=10, seed=0):
    rng = np.random.default_rng(seed)
    X = []
    Y = []
    for c in range(num_classes):
        centre = rng.uniform(0, 1, (3,))
        freq = 2 + c
        for _ in range(num_per_class):
            yy, xx = np.meshgrid(np.linspace(0, 1, 32), np.linspace(0, 1, 32), indexing="ij")
            r = np.sin(xx * freq) * 0.5 + centre[0]
            g = np.cos(yy * freq) * 0.5 + centre[1]
            b = (xx + yy) * 0.5 * centre[2]
            img = np.stack([r, g, b], axis=-1)
            img += rng.normal(0, 0.08, img.shape)
            img = np.clip(img, 0, 1)
            X.append(img.astype(np.float32))
            Y.append(c)
    X = np.stack(X)
    Y = np.array(Y)
    idx = rng.permutation(len(X))
    return X[idx], Y[idx]


class ArrayDataset(Dataset):
    def __init__(self, X, Y, transform=None):
        self.X = X
        self.Y = Y
        self.transform = transform

    def __len__(self):
        return len(self.X)

    def __getitem__(self, i):
        img = self.X[i]
        if self.transform is not None:
            img = self.transform(img)
        img = torch.from_numpy(img).permute(2, 0, 1)
        return img, int(self.Y[i])
```

Mỗi loại có màu sắc và tần suất của riêng mình, tái gia nhập tiếng ồn cao, bắt buộc mô hình học tập tín hiệu thay vì hình ảnh nhớ.

### 第 2 步:归一化与增强 (Phase 2: Tiêu chuẩn hóa và tăng cường)

Mỗi dòng truyền hình đều có hai biến đổi này.

```python
def standardize(mean, std):
    mean = np.array(mean, dtype=np.float32)
    std = np.array(std, dtype=np.float32)
    def _fn(img):
        return (img - mean) / std
    return _fn


def random_hflip(p=0.5):
    def _fn(img):
        if np.random.random() < p:
            return img[:, ::-1, :].copy()
        return img
    return _fn


def random_crop(pad=4):
    def _fn(img):
        h, w = img.shape[:2]
        padded = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode="reflect")
        y = np.random.randint(0, 2 * pad)
        x = np.random.randint(0, 2 * pad)
        return padded[y:y + h, x:x + w, :]
    return _fn


def compose(*fns):
    def _fn(img):
        for fn in fns:
            img = fn(img)
        return img
    return _fn
```

剪裁前使用反射填充, chứ không phải补零, vì khung màu đen là một cách để mô hình học vô ích để bỏ qua các tín hiệu của nó.

### 第 3 步:混合增强(Bước 3: Mixup)

Trong giai đoạn đào tạo, bên trong trộn hai hình ảnh và hai nhãn.

```python
def mixup_batch(x, y, num_classes, alpha=0.2):
    if alpha <= 0:
        return x, torch.nn.functional.one_hot(y, num_classes).float()
    lam = float(np.random.beta(alpha, alpha))
    idx = torch.randperm(x.size(0), device=x.device)
    x_mixed = lam * x + (1 - lam) * x[idx]
    y_onehot = torch.nn.functional.one_hot(y, num_classes).float()
    y_mixed = lam * y_onehot + (1 - lam) * y_onehot[idx]
    return x_mixed, y_mixed


def soft_cross_entropy(logits, soft_targets):
    log_probs = torch.log_softmax(logits, dim=-1)
    return -(soft_targets * log_probs).sum(dim=-1).mean()
```

`soft_cross_entropy`Đơn vị này được sử dụng để phân phối các nhãn mềm.

### 第 4 步: training loop (Phase 4: Chuyển tập vòng)

完整配方: xuyên qua dữ liệu, mỗi lô tính một lần gradient, mỗi lô cập nhật một lần调度器──

```python
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.optim import SGD
from torch.optim.lr_scheduler import CosineAnnealingLR

def train_one_epoch(model, loader, optimizer, device, num_classes, use_mixup=True):
    model.train()
    total, correct, loss_sum = 0, 0, 0.0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        if use_mixup:
            x_m, y_soft = mixup_batch(x, y, num_classes)
            logits = model(x_m)
            loss = soft_cross_entropy(logits, y_soft)
        else:
            logits = model(x)
            loss = nn.functional.cross_entropy(logits, y, label_smoothing=0.1)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        # Training accuracy vs the un-mixed labels `y` is only an approximation
        # when mixup is on (the model saw soft targets, not y). Treat it as a
        # rough progress signal; rely on val accuracy for real performance.
        with torch.no_grad():
            pred = logits.argmax(dim=-1)
            correct += (pred == y).sum().item()
    return loss_sum / total, correct / total


@torch.no_grad()
def evaluate(model, loader, device, num_classes):
    model.eval()
    total, correct = 0, 0
    loss_sum = 0.0
    cm = torch.zeros(num_classes, num_classes, dtype=torch.long)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss = nn.functional.cross_entropy(logits, y)
        pred = logits.argmax(dim=-1)
        for t, p in zip(y.cpu(), pred.cpu()):
            cm[t, p] += 1
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        correct += (pred == y).sum().item()
    return loss_sum / total, correct / total, cm
```

Mỗi vòng tập luyện viết, phải kiểm tra 5 điều không thay đổi:

1. 训练前调用 `model.train()`, evaluate前调用 `model.eval()`, thay đổi theo thời gian mất sinh và hành vi tái hợp hàng.
2. Trong `.backward()`之前调用 `.zero_grad()`
3. 累计指标时使用 `.item()`, tránh bất kỳ đối tượng nào tiếp tục giữ tính toán.
4. 评估时使用 `@torch.no_grad()`, tiết kiệm bộ nhớ và thời gian, tránh những tai nạn ẩn
5. Đối với giá trị logic gốc thay vì softmax 输出取最大值索引, kết quả giống nhau, ít lần hoạt động.

### 第 5 步:组装完整流程(Bước 5: Đặt nó lại)

Sử dụng trên một lớp của `TinyResNet`, đào tạo vài vòng sau đánh giá.

```python
from main import synthetic_cifar, ArrayDataset
from main import standardize, random_hflip, random_crop, compose
from main import mixup_batch, soft_cross_entropy
from main import train_one_epoch, evaluate
# TinyResNet comes from the previous lesson (03-cnns-lenet-to-resnet).
# Adjust the import path to wherever you stored the previous lesson's code.
from cnns_lenet_to_resnet import TinyResNet  # example placeholder

X, Y = synthetic_cifar(num_per_class=500)
split = int(0.9 * len(X))
X_train, Y_train = X[:split], Y[:split]
X_val, Y_val = X[split:], Y[split:]

mean = [0.5, 0.5, 0.5]
std = [0.25, 0.25, 0.25]
train_tf = compose(random_hflip(), random_crop(pad=4), standardize(mean, std))
eval_tf = standardize(mean, std)

train_ds = ArrayDataset(X_train, Y_train, transform=train_tf)
val_ds = ArrayDataset(X_val, Y_val, transform=eval_tf)

train_loader = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=0)
val_loader = DataLoader(val_ds, batch_size=256, shuffle=False, num_workers=0)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = TinyResNet(num_classes=10).to(device)
optimizer = SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)
scheduler = CosineAnnealingLR(optimizer, T_max=10)

for epoch in range(10):
    tr_loss, tr_acc = train_one_epoch(model, train_loader, optimizer, device, 10, use_mixup=True)
    va_loss, va_acc, _ = evaluate(model, val_loader, device, 10)
    scheduler.step()
    print(f"epoch {epoch:2d}  lr {scheduler.get_last_lr()[0]:.4f}  "
          f"train {tr_loss:.3f}/{tr_acc:.3f}  val {va_loss:.3f}/{va_acc:.3f}")
```

Trong tập dữ liệu tổng hợp, trong 5 vòng, chúng ta có thể đạt được tỷ lệ xác thực xác thực gần như hoàn hảo, đó chính là mục đích: chứng minh dòng chảy đúng, mô hình có thể học được nội dung có thể học được.

### 第 6 步:阅读混矩阵(Bước 6: Đọc các mã số nhầm lẫn)

Chỉ cần xem tỉ lệ chính xác không bao giờ biết mô hình sai ở đâu, hãy xem xét.

```python
def print_confusion(cm, labels=None):
    c = cm.shape[0]
    labels = labels or [str(i) for i in range(c)]
    print(f"{'':>6}" + "".join(f"{l:>5}" for l in labels))
    for i in range(c):
        row = cm[i].tolist()
        print(f"{labels[i]:>6}" + "".join(f"{v:>5}" for v in row))
    print()
    tp = cm.diag().float()
    fp = cm.sum(dim=0).float() - tp
    fn = cm.sum(dim=1).float() - tp
    prec = tp / (tp + fp).clamp_min(1)
    rec = tp / (tp + fn).clamp_min(1)
    f1 = 2 * prec * rec / (prec + rec).clamp_min(1e-9)
    for i in range(c):
        print(f"{labels[i]:>6}  prec {prec[i]:.3f}  rec {rec[i]:.3f}  f1 {f1[i]:.3f}")

_, _, cm = evaluate(model, val_loader, device, 10)
print_confusion(cm)
```

行是真类,列是预测类. Các loại 3 và 5 tập hợp giữa các loại 3 và 5 không đối nghịch với các kiểu tính toán, mô hình mô hình kết hợp hai loại này, cung cấp điểm khởi điểm cho việc thu thập dữ liệu cụ thể hoặc tăng cường chuyên dụng của các loại.

## 实际应用( Sử dụng nó)

`torchvision`Để thực hiện CIFAR-10, dòng nước hoàn chỉnh chỉ cần bốn bước thêm một vòng tập luyện.

```python
from torchvision.datasets import CIFAR10
from torchvision.transforms import Compose, RandomCrop, RandomHorizontalFlip, ToTensor, Normalize

mean = (0.4914, 0.4822, 0.4465)
std = (0.2470, 0.2435, 0.2616)
train_tf = Compose([
    RandomCrop(32, padding=4, padding_mode="reflect"),
    RandomHorizontalFlip(),
    ToTensor(),
    Normalize(mean, std),
])
eval_tf = Compose([ToTensor(), Normalize(mean, std)])

train_ds = CIFAR10(root="./data", train=True,  download=True, transform=train_tf)
val_ds   = CIFAR10(root="./data", train=False, download=True, transform=eval_tf)
```

chú ý: giá trị trung bình và tiêu chuẩn khác nhau là**数据集专用的**, trong tập hợp đào tạo CIFAR-10 không phải ImageNet lên tính toán; phản xạ lấp đầy là một chiến lược cắt giảm mặc định của cộng đồng.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-classifier-pipeline-auditor.md`Theo 5 bài tập trên, và chỉ ra các đề xuất về các quy định vi phạm đầu tiên:
- `outputs/skill-classification-diagnostics.md`: Đặt các vấn đề về các loại, và đề xuất một kỹ năng có ảnh hưởng lớn nhất.

## 练习(Các bài tập)

1. **（简单）**Trong tập dữ liệu tổng hợp, phân biệt kích hoạt và tắt Mixup, đào tạo mô hình tương tự năm lần.
2. **（中等）**实现 Cutout: 在每张训练图像上随机选择一个8x8 方块置零;;进行消融比较:不增强、水平翻转加剪剪、水平翻转加剪 Cut Out、水平翻转加剪 加混合──报告各配置的验证准确率──
3. **（困难）**Xây dựng CIFAR-100 流水线(100 类, cùng kích thước nhập), tái hiện một lần ResNet-34 训练, sẽ kiểm soát tỷ lệ chính xác và khoảng cách kết quả công khai trong 1% 以内;; mở rộng:扫描三种学习率和两种权重衰减, ghi lại CSV địa phương, tạo ra bảng tổng hợp của các hỗn hợp phổ biến nhất trong矩阵 cuối cùng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 逻辑值（Logits） | “原始输出” | 每张图像在 softmax 前的 C 维向量；交叉熵需要它，而不是经过 softmax 的值 |
| 交叉熵（Cross-entropy） | “损失” | 正确类别概率的负对数；将 log-softmax 和 NLL 合并为一次稳定运算 |
| 数据加载器（DataLoader） | “批次生成器” | 为数据集封装打乱、分批和可选的多进程加载；半数训练错误常被归咎于它 |
| 数据增强（Augmentation） | “随机变换” | 训练时保持标签不变的任意像素级变换，教会 CNN 本来不具备的不变性 |
| 混合增强 / 区域混合（Mixup / Cutmix） | “混合两张图像” | 同时混合输入和标签，让分类器学习平滑插值而非硬边界 |
| 标签平滑（Label smoothing） | “更软的目标” | 用 (1-eps+eps/C, eps/C, ...) 替代独热标签，改善校准并略微提高准确率 |
| 前 k 准确率（Top-k accuracy） | “Top-5” | 正确类别在概率最高的 k 个预测中；用于存在真正模糊类别的数据集 |
| 混淆矩阵（Confusion matrix） | “错误所在” | C x C 表，(i, j) 统计真实类别 i 被预测为 j 的图像数；对角线正确，非对角线指出应修复什么 |

## 延伸阅读(Vì tiếp tục đọc)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/): vẫn là một trang giải thích đào tạo dòng nước thông tin rõ ràng nhất
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)Những kỹ thuật nhỏ này có thể giúp ResNet tăng tỷ lệ xác thực trên ImageNet lên 3~4%.
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412)Trộn Original luận, 3 trang lý thuyết cộng với các thí nghiệm thuyết phục
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599)chứng minh: chứng minh现代网络校准不佳,并用标量参数解决问题论文
