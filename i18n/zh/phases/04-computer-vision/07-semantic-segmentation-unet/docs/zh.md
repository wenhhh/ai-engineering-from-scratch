# 语义分割:U-Net(语义分类 U-Net)

> 分分是对每个像素分类进行分分类.U-Net将下采样编码器与上采样解码器配对,并将两者之间加入跳跃连接,使这一任务实现.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 区分语义分类、实例分类和全景分类,为给定问题选择正确任务
- 用 PyTorch 从零构建U-Net,包含编码器模块、瓶、带转置卷积的解码器和跳跃连接
- 实现分化交叉、Dice 损失,以及医学和工业分区当前默认使用的组合损失
- 阅读各类IU与指标,诊断低分源自小目标召回率、边界精度还是类别不平衡

## 问题问题问题

分类每张图像输出一个标签,检查每张图像输出几个框,分分则每个图像输出一个标签.`H x W`的输入,输出张量形状为`H x W`语义分) 或`H x W x N_instances`图像需要数百万次预测,而不是一次.

这种结构使得几乎所有密集预测视觉产品都得到了分支:医学成像中的瘤掩护,自动驾驶的道路,车道和障碍物,卫星图像中的建筑轮和农田边界,文档解析中的布局区域以及机器中的可抓取区域. 这些任务不能仅仅靠物体绘制一个框,而是需要精确轮.

架构问题说起来简单,解决起来并不简单:网络必须同时看到图像的全局下文,即这是什么场景,以及局部像素细节,即哪个像素是车道,哪个是人道.

## 概念:概念

### 语义、实例与全景分割(语义与实例与全观)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**这是一个道路,那个是一个汽车.
- **实例分割（Instance segmentation）**这是一个3号车,那个是一个5号车.
- **全景分割（Panoptic segmentation）**统一二者:每个像素都有类别标签,每个实例都有唯一的ID,背景区域和可数的物体都被分开.

本课讲语义分割,下一课 面具R-CNN 讲实例分割――

### 网络结构 (U-Net的形状)

```mermaid
flowchart LR
    subgraph ENC["编码器（收缩）"]
        E1["64<br/>H x W"] --> E2["128<br/>H/2 x W/2"]
        E2 --> E3["256<br/>H/4 x W/4"]
        E3 --> E4["512<br/>H/8 x W/8"]
    end
    subgraph BOT["瓶颈"]
        B1["1024<br/>H/16 x W/16"]
    end
    subgraph DEC["解码器（扩张）"]
        D4["512<br/>H/8 x W/8"] --> D3["256<br/>H/4 x W/4"]
        D3 --> D2["128<br/>H/2 x W/2"]
        D2 --> D1["64<br/>H x W"]
    end
    E4 --> B1 --> D4
    E1 -. 跳跃连接 .-> D1
    E2 -. 跳跃连接 .-> D2
    E3 -. 跳跃连接 .-> D3
    E4 -. 跳跃连接 .-> D4
    D1 --> OUT["1x1 卷积<br/>类别"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style BOT fill:#fef3c7,stroke:#d97706
    style DEC fill:#dcfce7,stroke:#16a34a
```

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳跃连接在每个分辨率上,将对应编码器特征和解码器特征拼接――最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射──

跳跃连接不可缺少,是因为解码器试图输出像素级预测,此前只看到很小的特征图.没有跳跃连接,它无法确定位边缘,因为这些信息已经被编码器中压缩.

### 转置卷积与双线性上采样 (转置与双线性上采样)

解码器必须扩大空间维度,有两种选择:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`):可学习的上采样,是早期的U-Net默认方案.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**首先平滑上采样,再接卷积──伪影和参数更少,已成为现代默认方案──

实际系统中有两种. 首次构建U-Net时,双线性更稳定.

### 像素网格上的交叉(在像素格格上的交叉)

对于$C$类语义分,模型输出为`(N, C, H, W)`目标为包含整数类别的ID`(N, H, W)`交叉与分类时相同,只是适用于每个空间位置:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

皮托尔奇的`F.cross_entropy`原生支持该形状,无需重塑.

### 子损失及其必要性

交叉平等对待每个图像. 当某种类型占据绝大多数画面时,这不合适,例如医学成像中99%的背景,1%的瘤.

子 损失直接优化预测掩码与真实掩码的重叠,解决这个问题:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

其中`p`是某类的sigmoid/softmax概率图,`y`只有完全重叠时损失才为零. 因为基于比例,类别不平衡不会影响它.

实践中使用**组合损失（Combined loss）**其他:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉在训练早期提供稳定梯度,Dice让训练后期专注于真正匹配的掩码形状――这个组合是医学成像默认方案,在任何类型的不平衡数据集中都很难被超越――

### 评估指标 (评估指标)

- **像素准确率（Pixel accuracy）**预测正确的像素百分比,计算便宜.
- **逐类别交并比（IoU per class）**根据类别要求平均得到的数量.
- **Dice，像素上的 F1**类似于:与IU$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$△医学成像更常用 Dice,自动驾驶社区更常用 IoU,二者单调相关。
- **边界 F1（Boundary F1）**测量预测边界与真实边界的接近程度,即使小偏移也会受到惩罚.

应报告一类一类的情况,而不是仅仅是一类的情况.

### 输入分辨率取舍(输入分辨率交易)

网络编码器四次将分辨率减半,因此只有当输入尺寸被 16 整除时,跳连接才能精确对齐;其他尺寸需要填充或在采用模块上进行调整.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时,仅前向传播就占据了数 GB 显存量.

两种标准应对方式:
1. 将输入分块,处理相互叠加的256x256块图,再拼写.
2. 用空洞卷积 (Dilated Convolusion) 替换瓶,同时保持更高空间分辨率,扩大感受野,例如DeepLab家族──

首个模型使用了256x256的输入和基础通道数为64个U-Net,在8GB的显存储上即可顺训练.

```figure
segmentation-flood
```

## 动手实现(建立它)

### 第1步:编码器模块(第一步:编码器块)

两个3x3卷积分批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class DoubleConv(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(in_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.net(x)
```

整个网络复用这个模块――设置`bias=False`由于BN的beta 负责偏置.

### 第2步:下采样与上采样模块(步骤2:下和上的块)

```python
class Down(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.MaxPool2d(2),
            DoubleConv(in_c, out_c),
        )

    def forward(self, x):
        return self.net(x)


class Up(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.up = nn.Upsample(scale_factor=2, mode="bilinear", align_corners=False)
        self.conv = DoubleConv(in_c, out_c)

    def forward(self, x, skip):
        x = self.up(x)
        if x.shape[-2:] != skip.shape[-2:]:
            x = F.interpolate(x, size=skip.shape[-2:], mode="bilinear", align_corners=False)
        x = torch.cat([skip, x], dim=1)
        return self.conv(x)
```

只检查空间形状`shape[-2:]`),可处理尺寸不能被 16 整除的输入;安全调用 `F.interpolate`道数差异也会触发处理,而通道差异应该显然报错,不应插值.

### 第3步:U-Net(步骤3:U-Net)

```python
class UNet(nn.Module):
    def __init__(self, in_channels=3, num_classes=2, base=64):
        super().__init__()
        self.inc = DoubleConv(in_channels, base)
        self.d1 = Down(base, base * 2)
        self.d2 = Down(base * 2, base * 4)
        self.d3 = Down(base * 4, base * 8)
        self.d4 = Down(base * 8, base * 16)
        self.u1 = Up(base * 16 + base * 8, base * 8)
        self.u2 = Up(base * 8 + base * 4, base * 4)
        self.u3 = Up(base * 4 + base * 2, base * 2)
        self.u4 = Up(base * 2 + base, base)
        self.outc = nn.Conv2d(base, num_classes, kernel_size=1)

    def forward(self, x):
        x1 = self.inc(x)
        x2 = self.d1(x1)
        x3 = self.d2(x2)
        x4 = self.d3(x3)
        x5 = self.d4(x4)
        x = self.u1(x5, x4)
        x = self.u2(x, x3)
        x = self.u3(x, x2)
        x = self.u4(x, x1)
        return self.outc(x)

net = UNet(in_channels=3, num_classes=2, base=32)
x = torch.randn(1, 3, 256, 256)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

输出形状为`(1, 2, 256, 256)`空间尺寸与输入相同,有`num_classes`个通道.`base=32`时约有7.7万参数.

### 第4步:损失 (步骤4)

```python
def dice_loss(logits, targets, num_classes, eps=1e-6):
    probs = F.softmax(logits, dim=1)
    targets_one_hot = F.one_hot(targets, num_classes).permute(0, 3, 1, 2).float()
    dims = (0, 2, 3)
    intersection = (probs * targets_one_hot).sum(dim=dims)
    denom = probs.sum(dim=dims) + targets_one_hot.sum(dim=dims)
    dice = (2 * intersection + eps) / (denom + eps)
    return 1 - dice.mean()


def combined_loss(logits, targets, num_classes, lam=1.0):
    ce = F.cross_entropy(logits, targets)
    dc = dice_loss(logits, targets, num_classes)
    return ce + lam * dc, {"ce": ce.item(), "dice": dc.item()}
```

首先, 计算 Dice,再取平均,得到宏平均 Dice.`eps`防止批次中缺失类型导致零零.

### 第5步:IoU指标(步骤5:IoU指标)

```python
@torch.no_grad()
def iou_per_class(logits, targets, num_classes):
    preds = logits.argmax(dim=1)
    ious = torch.zeros(num_classes)
    for c in range(num_classes):
        pred_c = (preds == c)
        true_c = (targets == c)
        inter = (pred_c & true_c).sum().float()
        union = (pred_c | true_c).sum().float()
        ious[c] = (inter / union) if union > 0 else torch.tensor(float("nan"))
    return ious
```

返回长度为 C 的向量──`nan`标记批次中缺失类别,计算 mIoU 时不要将它们纳入平均.

### 第6步:用于端到端验证的合成数据集 (第6步:合成数据集用于端到端验证)

在彩色背景上生成图形,使网络必须学习形状,而不是像素颜色.

```python
import numpy as np
from torch.utils.data import Dataset, DataLoader

def synthetic_segmentation(num_samples=200, size=64, seed=0):
    rng = np.random.default_rng(seed)
    images = np.zeros((num_samples, size, size, 3), dtype=np.float32)
    masks = np.zeros((num_samples, size, size), dtype=np.int64)
    for i in range(num_samples):
        bg = rng.uniform(0, 1, (3,))
        images[i] = bg
        masks[i] = 0
        num_shapes = rng.integers(1, 4)
        for _ in range(num_shapes):
            cls = int(rng.integers(1, 3))
            color = rng.uniform(0, 1, (3,))
            cx, cy = rng.integers(10, size - 10, size=2)
            r = int(rng.integers(4, 12))
            yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
            if cls == 1:
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
            else:
                mask = (np.abs(xx - cx) < r) & (np.abs(yy - cy) < r)
            images[i][mask] = color
            masks[i][mask] = cls
        images[i] += rng.normal(0, 0.02, images[i].shape)
        images[i] = np.clip(images[i], 0, 1)
    return images, masks


class SegDataset(Dataset):
    def __init__(self, images, masks):
        self.images = images
        self.masks = masks

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        img = torch.from_numpy(self.images[i]).permute(2, 0, 1).float()
        mask = torch.from_numpy(self.masks[i]).long()
        return img, mask
```

三个类别:背景 (0)、圆形 (1)、正方形 (2)──网络必须学会区分形状──

### 第7步:训练循环 (第7步:训练循环)

```python
def train_one_epoch(model, loader, optimizer, device, num_classes):
    model.train()
    loss_sum, total = 0.0, 0
    iou_sum = torch.zeros(num_classes)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss, _ = combined_loss(logits, y, num_classes)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        iou_sum += iou_per_class(logits, y, num_classes).nan_to_num(0)
    return loss_sum / total, iou_sum / len(loader)
```

在合成数据集上训练1030轮次,观察形状类别的mIoU超过0.9──注意,`nan_to_num(0)`按批次进行掩码处理,并跨批次使用.`torch.nanmean`而不是直接平均水平.

## 实际应用 (使用它)

在生产中,`segmentation_models_pytorch`简称SMP) 用任意火视觉或时间 骨干封装各种标准分架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中还值得了解:
- **DeepLabV3+**采用空洞卷积替代基于最大池化下采样,使瓶保持分辨率;在卫星和驾驶数据上更快处理边界.
- **SegFormer**用层次化变压器 替换卷积编码器,在许多基准上达到当前最佳水平.
- **Mask2Former**现在,**OneFormer**用单一架构统一语义,实例和全景分分.

任何人都可以`smp`或`transformers`中直接替换,并沿着相同的数据加载器.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-segmentation-task-picker.md`为了给定任务选择语义、实例或全景分割,并指出架构的提示词――
- `outputs/skill-segmentation-mask-inspector.md`报告类别分布,预测掩盖统计,以及预测不足或边界模糊类别的技能.

## 练习(练习)

1. **（简单）**为实现前景与背景的二值分类任务`bce_dice_loss`在合成二元交叉 (BCE) 收更快
2. **（中等）**用`nn.ConvTranspose2d`上采样模块替换`nn.Upsample + conv`模块──在合成数据集上训练两者并比较 mIoU,观察转置卷积版本在哪些位置出现棋盘格伪图──
3. **（困难）**使用真实分类数据集,例如牛津-IIIT 物,城市景观 小型分分分或医学子集,将U-Net 训练到与`smp.Unet`参考结果相差不超过2个 IOU 百分点.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语义分割（Semantic segmentation） | “标记每个像素” | 逐像素分为 C 类，同类实例会合并 |
| 实例分割（Instance segmentation） | “标记每个物体” | 区分同类中的不同实例，只处理前景 |
| 全景分割（Panoptic segmentation） | “语义加实例” | 每个像素有类别，每个可数物体实例还有唯一 ID |
| 跳跃连接（Skip connection） | “U-Net 桥梁” | 将编码器特征拼接到对应分辨率的解码器特征中，保留高频细节 |
| 转置卷积（Transposed conv） | “反卷积” | 可学习上采样，可能产生棋盘格伪影 |
| Dice 损失（Dice loss） | “重叠损失” | 1 - 2|A ∩ B| / (|A| + |B|)；直接优化掩码重叠，对类别不平衡稳健 |
| 平均交并比（Mean Intersection over Union，mIoU） | “交并比的平均值” | 跨类别平均 IoU，是分割社区标准指标 |
| 边界 F1（Boundary F1） | “边界准确率” | 仅在边界像素上计算的 F1，对精度关键任务很重要 |

## 延伸阅读(进一步阅读)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597)文章的内容:
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038)首次将分变为端到端卷积问题论文
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch)产品分类参考,包含各种标准结构和标准损失
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) 在真实图像分区竞赛中为 U-Net 使用测试时增强
