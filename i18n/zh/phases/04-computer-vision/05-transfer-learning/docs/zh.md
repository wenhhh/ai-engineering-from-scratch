# 迁移学习与微调(转移学习和精细调节)

> 别人已经花了百万个GPU 小时,教会网络识别边缘,纹理和物体部件――自己训练前,应该先借这些特征――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 区分特征提取与微调,根据数据集规模,领域距离和计算预算选择合适方法
- 运载预训骨干网络,替换分类头,使用不到20行代码,仅训练任务头,得到可用的基线
- 使用差异化习率逐步解层,使早期的通用特征更新小于后期任务专用特征
- 诊断三类常见问题:解模块学习率过高导致特征漂移,小数据集中BN统计崩,以及灾难性遗忘

## 问题问题问题

在图像网上训练ResNet-50 需要2000个GPU小时.很少有团队可以投入每一个交付任务的预算.几乎所有的团队实际交付都是预训练骨干网络,加上使用几百或几千个任务专业图像训练的新任务头.

这不是捷径. 在ImageNet上训练的任何CNN,其第一个卷积模块都会学习边缘和类似Gabor的波器.接下来的几个模块学习纹理和简单图案,中间模块学习物体部件,最后的模块学习逐渐接近ImageNet1000类组合.

正确迁移时,有三类错误等待你:学习率过高破坏预训特征,结过多使模型无法获得足够的信息,以及让BatchNorm的运行统计数据偏向一个网络的其他部分从未学习过的小数据集. 本课程将有意逐步探讨它们.

## 概念:概念

### 特征提取与微调的区别(特征提取与细调)

两种训练方式,取决于你对预训练特征的信任程度以及手中的数据量.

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

接近图像网 大致指包含物体内容的自然RGB图片.医学CT扫描.

### 结为何有效 (为什么冷却根本不有效)

根据CNN的研究,ImageNet的特征并非专为1000个类别的设计,而是针对自然图像的统计特征:特定方向的边缘,纹理,相对模式和基本形状.这些统计特征几乎在所有视觉领域都很稳定.因此,ImageNet的训练模型只增加了一个新线性头,不微调骨干,在CIFAR-10进行零样本评估,可以达到80%以上的准确率.任务头是学习:该任务应如何对现有特征加权.

### 差异化学习率 (差异化学习率)

解时,早期层应比后期层训练慢一些.早期层编码需要保留的通用特征,后期层编码需要大幅调整的任务专业结构.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

在 PyTorch 中,这只是传递到优化器的参数列表.

### 问题问题 (问题问题)

维护在图像网上计算的`running_mean`和 `running_var`如果任务的像素分布不同,例如光照,传感器或颜色空间不同,这些缓冲区就不正确.

1. **让 BN 保持训练模式进行微调。**随着其他部分的更新运行统计量.
2. **将 BN 冻结在评估模式。**保持图像网 统计量,仅训练权重.当数据集小到 BN 移动平均会产生噪音时,这是正确的选择.
3. **用组归一化（GroupNorm）替换 BN。**完全消除移动平均问题――常用于每张GPU 批次很小的检测和分裂骨干网络――

处理错误会使准确率下降了515%.

### 任务头设计 (头设计)

分类头由13个线性层和可选随机失活组成.每个火视觉骨干都带有可替换的默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

对于小数据集,一个线性层通常足够.当任务分布与骨干训练分布相距较远时,增加隐藏层将有助于.

### 逐层学习率衰减 (升)

现代微调 (BEiT、DINOv2、ViT-B 微调) 使用的一种更平滑的差异化学习率――不再将阶段按阶段分组,而是让每个阶层的学习率略小于其上层:

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

当衰变 = 0.75 √L = 12 个变压器 模块时,第一个模块的学习率为任务头`0.75^11 ≈ 0.04x`对变压器更重要,CNN通常按阶段分组设置学习率就足够.

### 评估什么?

迁移学习需要跟踪两个从零训练时不会记录的数值:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**任务头的准确率.
- **微调后准确率（Fine-tuned accuracy）**训练后的准确率.

如果微调后低于仅仅使用预训特征的结果,说明学习率或 BN 有错误――总是打印两者――

```figure
transfer-learning
```

## 动手实现(建立它)

### 第1步:加载并检查预训练骨干(第一步:加载预训练的脊椎骨干并检查它)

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

`ResNet18`有四个阶段`layer1..layer4`),其他输入层和`fc`任务头.每个火视野 分类骨干都有类似的结构.

### 第2步:特征提取,结全部参数并替换任务头(步骤2:特征提取 冷一切,取代头)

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

只有`model.fc`骨干是结尾的特征提取器.

### 第3步:差异化微调 (步骤3:歧视性细调)

构建具有阶段专业学习率参数的工具函数.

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

`decay=0.3`表示每个阶段的学习率是下阶段的30%`fc`使用 `base_lr`没有任何`layer4`使用 `0.3 * base_lr`没有任何`conv1`使用 `0.3^5 * base_lr ≈ 0.00243 * base_lr`听起来极端,实验上却有效.

### 第4步:处理批量规则(第4步:批量规则处理)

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

每轮开始时设置`model.train()`后调用它.`model.train()`会将所有模块转换为训练模式,这个函数只对BN层反向转换.

### 第5步:最小端到端微调循环 (第5步:最小端到端细调循环)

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

在CIFAR-10上述配方训练五轮,可将`ResNet18-IMAGENET1K_V1`通过测试,测试人员的准确率从70%提高到93%左右.

### 第6步:逐步解(第6步:渐进解)

从后面,每轮解一个阶段调节方法――多训练几轮为代价,减轻特征漂移――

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

首轮次前调用一次`start()`每次开始调用`unfreeze(epoch)`△可训练参数集合每次变化,必须重建优化器,否则结结参数仍然保留的缓存矩会干扰它

## 实际应用 (使用它)

多数实际任务只需要`torchvision.models`面临默认设置无法解决的问题时,上述更复杂的机制才重要.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

另外两个生产阶段默认选择:

- `timm`提供约800个预训视觉骨干,采用一致的API(`timm.create_model("resnet50", pretrained=True, num_classes=10)`模型库范围的微调,通常都使用它.
- 对于变压器,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-fine-tune-planner.md`根据数据集规模,领域距离和计算预算,在特征提取和端到端微调之间选择的提示词语.
- `outputs/skill-freeze-inspector.md`给定PyTorch 模型,报告哪些参数可以训练,哪些BatchNorm层处于评估模式,以及优化器是否实际接受训练参数的技能.

## 练习(练习)

1. **（简单）**在同一组合的CIFAR数据集上,将`ResNet18`分别作为线性探测器 (结骨干) 和完整微调模型训练――并列报告两种准确率――解释什么样的差距说明 迁移特征好,什么样的差距说明迁移不好――
2. **（中等）**故意引入错误:将 `base_lr = 1e-1`设在骨干阶段,而不是任务头.`discriminative_param_groups`辅助函数恢复――记录每阶段开始发散的学习率――
3. **（困难）**选择医学成像数据集,例如CheXpert-small、PatchCamelyon或HAM10000,比较三种方式: (a) ImageNet 预训结骨干加线性头; (b) ImageNet 预训后端到微调; (c) 从零训──报告各自的准确率和计算成本──数据集达到多大时,从零训开始具有竞争力?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792)量化不同层次的可移动性特征论文
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)差异化学习率与逐步解的原始配方,思想可以直接转移到视觉
- [timm 文档](https://huggingface.co/docs/timm)现代视觉骨干及其训练时精确微调默认配置的参考
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)线性探测准确率为什么重要,以及如何正确报告
