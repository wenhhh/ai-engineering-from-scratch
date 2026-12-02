# 迁移学习与微调(T chuyển học tập & Fine-Tuning)

> Người khác đã chi một triệu GPU, chia sẻ các tính năng này trước khi tập luyện.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分特征提取与微调, dựa trên quy mô tập hợp dữ liệu, khoảng cách lĩnh vực và lựa chọn ngân sách tính toán phù hợp
- Lên kết nối đầu cơ, thay thế phân loại, sử dụng không quá 20 行 mã chỉ để tập nhiệm vụ đầu, nhận được có sẵn cục cốt lõi
- Sử dụng tỷ lệ học hóa học khác nhau giải phóng từng bước, làm cho các đặc điểm chung sớm được cập nhật nhỏ hơn đặc điểm đặc biệt nhiệm vụ cuối cùng
- 诊断三类常见问题: giải模块学习率过高导致特征漂移, BN 统计崩 trên小数据集,以及灾难性遗忘

## 问题(Vấn đề)

Trong khi đó, các công ty đã được đào tạo trên ImageNet để thực hiện các nhiệm vụ trên ResNet 50 và được đào tạo trên các mạng lưới hình ảnh.

Đây không phải là một lối đi ngắn. Bất kỳ mô-đun nào được đào tạo trên ImageNet trên CNN, đầu tiên của nó sẽ học cạnh và giống Gabor 波器. Các mô-đun tiếp theo sẽ học cạnh và khuôn mẫu đơn giản, phần học giữa các mô-đun, cuối cùng là tập trung gần hơn với một tập hợp của 1.000 loại hình của ImageNet.

Trong quá trình chuyển đổi chính xác có ba loại sai lầm đang chờ đợi bạn: tỷ lệ học quá cao phá hủy các đặc điểm đào tạo trước, kết thúc quá nhiều khiến mô hình không thể có đủ thông tin, và khiến số liệu thống kê hoạt động của BatchNorm chuyển sang một tập dữ liệu nhỏ mà phần còn lại của mạng chưa bao giờ học.

## 概念(The Concept)

### Đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm: đặc điểm:

两种训练方式, phụ thuộc vào mức độ tin tưởng của bạn vào các đặc điểm huấn luyện trước, cũng như số lượng dữ liệu trong tay.

```mermaid
flowchart TB
    subgraph FE["特征提取：骨干冻结"]
        FE1["预训练骨干<br/>（无梯度）"] --> FE2["新任务头<br/>（参与训练）"]
    end
    subgraph FT["微调：端到端"]
        FT1["预训练骨干<br/>（极小学习率）"] --> FT2["新任务头<br/>（正常学习率）"]
    end

    style FE1 fill:#e5e7eb,stroke:#6b7280
    style FE2 fill:#dcfce7,stroke:#16a34a
    style FT1 fill:#fef3c7,stroke:#d97706
    style FT2 fill:#dcfce7,stroke:#16a34a
```

经验规则:

| 数据集规模 | 领域距离 | 配方 |
|--------------|-----------------|--------|
| < 1 千张图像 | 接近 ImageNet | 冻结骨干，仅训练任务头 |
| 1 千至 1 万 | 近 | 冻结前 2–3 个阶段，微调其余部分 |
| 1 万至 10 万 | 任意 | 使用差异化学习率端到端微调 |
| 10 万以上 | 远 | 微调全部参数；若领域足够远，考虑从零训练 |

 gần ImageNet大致指包含物体内容的自然RGB照片──医学CT扫描──俯视卫星图像和微图像属于远领域:特征仍有帮助,但需要让更多层适应──

### 结为何有效 (Tại sao đóng băng lại hoạt động)

Các tính năng của ImageNet mà CNN học được không chỉ dành riêng cho 1.000 loại thiết kế, mà nhắm vào các tính năng thống kê của hình ảnh tự nhiên: cạnh, cấu trúc, mô hình so sánh và hình dạng cơ bản theo hướng cụ thể. Những tính năng thống kê này đều ổn định trong hầu hết các lĩnh vực hình ảnh mà mọi người có thể nói. Do đó, mô hình đào tạo ImageNet chỉ thêm một cái đầu mới, không làm giảm xương rễ, và thực hiện phân tích mô hình trên CIFAR-10 có thể đạt được tỷ lệ chính xác hơn 80%.

### 差异化学习率 (tỷ lệ học tập phân biệt đối xử)

Khi giải thích, lớp học đầu tiên nên được thực hiện chậm hơn lớp học cuối cùng. Lớp học đầu tiên là các đặc điểm chung cần duy trì, lớp học cuối cùng là các cấu trúc đặc biệt nhiệm vụ cần được điều chỉnh đáng kể.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

Trong PyTorch, đây chỉ là một mô hình, không cần thêm mã.

### BatchNorm 问题(Vấn đề BatchNorm)

BN 层 lưu trên ImageNet trên tính toán của `running_mean`和 `running_var`Nếu các nhiệm vụ phân bố các hình ảnh khác nhau, ví dụ như ánh sáng, cảm biến hoặc không gian màu khác nhau, các khu vực缓冲 này sẽ không chính xác.

1. **让 BN 保持训练模式进行微调。**BN cùng phần khác cùng cập nhật hoạt động thống kê.
2. **将 BN 冻结在评估模式。**Bảo tồn ImageNet 统计量, chỉ tập quyền trọng lượng.
3. **用组归一化（GroupNorm）替换 BN。**完全消除移动平均问题──常用于每张GPU 批次很小的检测和分割骨干网络──

处理错误会使准确率 giảm 515%

### 任务头设计 (tạo ra đầu)

Các nhóm có 13 个线性层和可选的随机失活组成── mỗi torchvision 骨干都带有可替代默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

Đối với tập hợp dữ liệu nhỏ, một lớp tính tuyến thường đủ. Khi việc phân phối và tập luyện xương được phân phối từ xa hơn, tăng lớp ẩn sẽ giúp.

### 逐层学习率衰减 (trong lớp)

现代微调 (BeiT, DINOv2, ViT-B,微调) sử dụng một loại khác biệt hóa học đơn giản hơn.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

Khi sự suy giảm = 0,75 L = 12  biến thể 模块时, tỷ lệ học tập của mô-đun đầu nhiệm vụ `0.75^11 ≈ 0.04x`◊ Điều này đối với Transformer 微调 hơn CNN hơn; CNN thường theo giai đoạn phân组 thiết lập tỷ lệ học là đủ.

### 评估什么(Điều gì để đánh giá)

迁移学习需要跟踪两个从零训练时不会记录的数值:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**Tỷ lệ xác thực của nhiệm vụ đầu.
- **微调后准确率（Fine-tuned accuracy）**Tỷ lệ xác thực sau khi tập cùng mô hình.

Nếu điều chỉnh nhỏ sau đó thấp hơn chỉ sử dụng kết quả đặc điểm huấn luyện trước, chỉ ra tỷ lệ học hoặc BN có lỗi.

```figure
transfer-learning
```

## 动手实现(Construit It)

### 第 1 步:加载并检查预训练骨干(Bước 1: Lắp một xương sống đã được huấn luyện trước và kiểm tra nó)

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

backbone = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
print(backbone)
print()
print("classifier head:", backbone.fc)
print("feature dim:", backbone.fc.in_features)
```

`ResNet18`Có 4 giai đoạn.`layer1..layer4`), có các loại nhập khẩu khác và`fc`任务头―― mỗi ngọn đuốc phân loại xương có cấu trúc tương tự――

### 第 2 步:特征提取,结全部参数并替换任务头(Bước 2: Chế độ khai thác  đóng băng mọi thứ, thay thế đầu)

```python
def make_feature_extractor(num_classes=10):
    model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    for p in model.parameters():
        p.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model

model = make_feature_extractor(num_classes=10)
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
frozen = sum(p.numel() for p in model.parameters() if not p.requires_grad)
print(f"trainable: {trainable:>10,}")
print(f"frozen:    {frozen:>10,}")
```

Chỉ có`model.fc`Có thể đào tạo, xương là kết quả của đặc điểm.

### 第 3 步:差异化微调(Bước 3: Định nghĩa phân biệt đối xử)

构建具有阶段专业学习率参数的工具函数──

```python
def discriminative_param_groups(model, base_lr=1e-3, decay=0.3):
    stages = [
        ["conv1", "bn1"],
        ["layer1"],
        ["layer2"],
        ["layer3"],
        ["layer4"],
        ["fc"],
    ]
    groups = []
    for i, names in enumerate(stages):
        lr = base_lr * (decay ** (len(stages) - 1 - i))
        params = [p for n, p in model.named_parameters()
                  if any(n.startswith(k) for k in names)]
        if params:
            groups.append({"params": params, "lr": lr, "name": "_".join(names)})
    return groups

model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 10)
for p in model.parameters():
    p.requires_grad = True

groups = discriminative_param_groups(model)
for g in groups:
    print(f"{g['name']:>10s}  lr={g['lr']:.2e}  params={sum(p.numel() for p in g['params']):>8,}")
```

`decay=0.3`Cụ thể tỷ lệ học tập của mỗi giai đoạn là 30% của giai đoạn tiếp theo.`fc`Sử dụng `base_lr`- Tôi không biết.`layer4`Sử dụng `0.3 * base_lr`- Tôi không biết.`conv1`Sử dụng `0.3^5 * base_lr ≈ 0.00243 * base_lr`                                                                                                                                                                                                                                                              

### 第 4 步: xử lý BatchNorm(Bước 4: xử lý BatchNorm)

结 BN 运行统计量而不结其权重的辅助函数──

```python
def freeze_bn_stats(model):
    for m in model.modules():
        if isinstance(m, (nn.BatchNorm1d, nn.BatchNorm2d, nn.BatchNorm3d)):
            m.eval()
            for p in m.parameters():
                p.requires_grad = False
    return model
```

Mỗi vòng bắt đầu được đặt ra`model.train()`后调用 nó.`model.train()`会将所有模块 chuyển thành training mode, hàm này chỉ đối với BN 层 ngược chiều chuyển.

### 第 5 步:最小端到端微调循环(Bước 5: Một vòng tròn chỉnh sửa tinh tế tối thiểu từ đầu đến cuối)

```python
from torch.optim import SGD
from torch.utils.data import DataLoader
from torch.optim.lr_scheduler import CosineAnnealingLR
import torch.nn.functional as F

def fine_tune(model, train_loader, val_loader, device, epochs=5, base_lr=1e-3, freeze_bn=False):
    model = model.to(device)
    groups = discriminative_param_groups(model, base_lr=base_lr)
    optimizer = SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)

    for epoch in range(epochs):
        model.train()
        if freeze_bn:
            freeze_bn_stats(model)
        tr_loss, tr_correct, tr_total = 0.0, 0, 0
        for x, y in train_loader:
            x, y = x.to(device), y.to(device)
            logits = model(x)
            loss = F.cross_entropy(logits, y, label_smoothing=0.1)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            tr_loss += loss.item() * x.size(0)
            tr_total += x.size(0)
            tr_correct += (logits.argmax(-1) == y).sum().item()
        scheduler.step()

        model.eval()
        va_total, va_correct = 0, 0
        with torch.no_grad():
            for x, y in val_loader:
                x, y = x.to(device), y.to(device)
                pred = model(x).argmax(-1)
                va_total += x.size(0)
                va_correct += (pred == y).sum().item()
        print(f"epoch {epoch}  train {tr_loss/tr_total:.3f}/{tr_correct/tr_total:.3f}  "
              f"val {va_correct/va_total:.3f}")
    return model
```

Trong CIFAR-10 trên theo các phương pháp huấn luyện trên, có thể`ResNet18-IMAGENET1K_V1`Tỷ lệ xác thực tìm kiếm đường dây không mẫu khoảng 70% tăng lên khoảng 93% tỷ lệ xác thực nhỏ. Nếu không chạm vào xương rồng, chỉ tập nhiệm vụ đầu, tỷ lệ xác thực sẽ ở khoảng 86% trong giai đoạn bước vào nền tảng.

### 第 6 步:逐步解(Bước 6: Khử đông dần)

Từ sau, mỗi vòng giải quyết một giai đoạn phương pháp điều chỉnh.

```python
def progressive_unfreeze_schedule(model):
    stages = ["layer4", "layer3", "layer2", "layer1"]
    yielded = set()

    def start():
        for p in model.parameters():
            p.requires_grad = False
        for p in model.fc.parameters():
            p.requires_grad = True

    def unfreeze(epoch):
        if epoch < len(stages):
            name = stages[epoch]
            yielded.add(name)
            for n, p in model.named_parameters():
                if n.startswith(name):
                    p.requires_grad = True
            return name
        return None

    return start, unfreeze
```

首个轮次前调用一次 `start()`, mỗi lần bắt đầu khi sử dụng`unfreeze(epoch)`                                                                                                                                                                                                                                                              

## 实际应用( Sử dụng nó)

多数 thực tế nhiệm vụ chỉ cần`torchvision.models`加三行代码── gặp vấn đề không thể giải quyết được cài đặt ẩn, các cơ chế phức tạp hơn được nêu trên là quan trọng──

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

Hai loại sản xuất khác được chọn:

- `timm`提供约800 预训视觉骨干,采用一致 API(`timm.create_model("resnet50", pretrained=True, num_classes=10)`(■) 超出火视 模型库范围的微调,通常都使用它■
- Đối với Transformer,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-fine-tune-planner.md`Theo quy mô tập hợp dữ liệu, khoảng cách lĩnh vực và ngân sách tính toán, các từ trong các đặc điểm được chọn từ từ từ từ từ từ từ từ từ từ từ từ từ từ đến từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ.
- `outputs/skill-freeze-inspector.md`Đặt mô hình PyTorch, báo cáo các tham số có thể đào tạo, những cấp độ BatchNorm đang trong mô hình đánh giá, cũng như kỹ năng liệu thiết bị tối ưu hóa có thực sự nhận được các tham số có thể đào tạo hay không.

## 练习(Các bài tập)

1. **（简单）**Trong cùng một tập hợp dữ liệu CIFAR, sẽ`ResNet18`分别作为线性探测器 (结骨干) 和完整微调模型训练――并列报告两种准确率――解释什么样的差距说明特征迁移良好,什么样的差距说明迁移不好――
2. **（中等）**Vì vậy, tôi muốn đưa ra một sai lầm.`base_lr = 1e-1`设在骨干阶段,而不是任务头――展示训练损失爆炸,再通过 `discriminative_param_groups`辅助函数恢复──记录每个阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集, ví dụ CheXpert-small、PatchCamelyon hoặc HAM10000, so sánh: a) ImageNet 预训结骨干加线性头; b) ImageNet 预训后端到微调; c) Từ zero训―― báo cáo tỷ lệ chính xác và chi phí tính toán riêng rẽ── dữ liệu tập đạt bao nhiêu thời gian, từ zero训开始具有竞争力?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 特征提取（Feature extraction） | “冻结骨干，训练任务头” | 骨干参数冻结，只有新的分类头接收梯度 |
| 微调（Fine-tuning） | “端到端重训” | 全部参数可训练，学习率通常远低于从零训练 |
| 差异化学习率（Discriminative LR） | “早期层用小学习率” | 优化器参数组中，早期阶段学习率是后期阶段的一部分 |
| 逐层学习率衰减（Layer-wise LR decay） | “平滑的学习率梯度” | 各层学习率乘以 decay^(L - k)，常用于 Transformer 微调 |
| 灾难性遗忘（Catastrophic forgetting） | “模型忘了 ImageNet” | 学习率过高，在学到新任务信号之前就覆盖预训练特征 |
| BN 统计量漂移（BN statistics drift） | “运行均值错了” | BatchNorm 的 running_mean/var 在不同于当前任务的分布上计算，悄悄损害准确率 |
| 线性探测（Linear probe） | “冻结骨干加线性头” | 对预训练特征的评估，即冻结表征之上最佳线性分类器的准确率 |
| 灾难性崩溃（Catastrophic collapse） | “所有输入都预测成同一类” | 微调学习率高到在任务头梯度稳定前就破坏特征时发生 |

## 延伸阅读(Vì tiếp tục đọc)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): Phân tích các đặc điểm di chuyển khác nhau
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)Sự khác biệt về tỷ lệ học hóa học và sự giải thích từng bước, ý tưởng có thể chuyển trực tiếp sang hình ảnh
- [timm 文档](https://huggingface.co/docs/timm): 现代视觉骨干及其训练时精确微调默认配置的参考
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974):Tỷ lệ xác thực tìm kiếm trực tuyến là gì quan trọng, và làm thế nào để báo cáo chính xác
