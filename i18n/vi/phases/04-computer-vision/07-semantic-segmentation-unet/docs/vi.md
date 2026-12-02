# 语义分割:U-Net(Segmentation ngữ nghĩa  U-Net)

> Chia sẻ là phân chia cho từng phân loại hình ảnh. U-Net sẽ kết hợp các bộ lập trình mẫu và các bộ giải mã mẫu trên, và kết nối nhảy giữa hai, để thực hiện nhiệm vụ này.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分语义分割、实例分割和全景分割, cho một vấn đề được xác định chọn đúng nhiệm vụ
- Sử dụng PyTorch từ không xây dựng U-Net, chứa các mô-đun lập trình viên, hộp đựng, chuyển đặt khối lượng của các giải mã và nhảy kết nối
- Thực hiện các phân chia phân chia phân tích, cũng như các phân chia y tế và công nghiệp hiện đang sử dụng mặc định
- 阅读 từng loại IoU và chỉ số Dice, chẩn đoán thấp phân nguồn từ tỷ lệ triệu hồi mục tiêu nhỏ, độ chính xác biên giới hay loại không cân bằng

## 问题(Vấn đề)

phân loại mỗi hình ảnh xuất một nhãn, kiểm tra mỗi hình ảnh xuất một vài khung, phân chia mỗi hình ảnh xuất một nhãn.`H x W`                                                                                                                                                                                                                                                              `H x W`(语义分割) hoặc `H x W x N_instances`(实例分割) ・ Mỗi hình ảnh cần hàng triệu lần dự đoán, chứ không phải một lần.

Các cấu trúc này đã hỗ trợ phân chia hầu hết các sản phẩm dự đoán trực quan dày đặc: ẩn náu khối u trong hình ảnh y học, đường bộ và rào cản trong tự lái, đường xây dựng trong hình ảnh vệ tinh và ranh giới nông nghiệp, khu vực bố trí trong phân tích tài liệu, và khu vực có thể nắm bắt trong máy tính.

Ưu điểm của cấu trúc nói lên đơn giản, giải quyết nó không đơn giản: mạng phải nhìn thấy cùng một lúc toàn cảnh của hình ảnh trên nội dung, tức là những gì là cảnh tượng, cũng như các chi tiết của hình ảnh địa phương, tức là những hình ảnh nào là đường đi, những gì là đường đi.

## 概念(The Concept)

### 语义、实例与全景分割(Tầm nghĩa vs. trường hợp vs. toàn cảnh)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**Nói rằng, hình ảnh này là đường, hình ảnh đó là xe hơi.
- **实例分割（Instance segmentation）**Nói  hình ảnh này thuộc về 3 号车, hình ảnh này thuộc về 5 号车── nó bỏ qua bầu trời, đường, cỏ, vỏ cỏ, vỏ cỏ, vỏ cỏ, vỏ cỏ, vỏ cỏ, vỏ cỏ cỏ, vỏ cỏ cỏ, vỏ cỏ cỏ, vỏ cỏ cỏ cỏ cỏ, vỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ cỏ c c c c c c c c cỏ c c c c c cỏ c c c c c cỏ c c c c c c c c c cỏ c c c c c c c c c c c c c c c c c c cỏ c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c c
- **全景分割（Panoptic segmentation）**统一二者: Mỗi hình ảnh có các loại nhãn, mỗi trường hợp có một ID duy nhất, vùng nền và vật thể có thể được phân chia.

本课讲语义分割, 下一课 Mask R-CNN 讲实例分割──

### U-Net 的结构(The U-Net hình dạng)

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

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳连接在每个分辨率上,将应对编码器特征与解码器特征拼拼――最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射──

跳跃连接不可缺, là vì máy giải mã cố gắng xuất trình dự đoán cấp像素, trước đây chỉ thấy rất ít các tính năng hình ảnh. Không có kết nối nhảy, nó không thể xác định rõ vị trí bên cạnh, vì những thông tin này đã bị nén trong máy giải mã.

### 转置卷积与双线性上采样 (Tầm ngược với mẫu tăng hàng tỷ tuyến)

解码器 phải mở rộng không gian, có hai lựa chọn:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): có thể học được trên mẫu, là các chương trình dự định đầu tiên của U-Net.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**:先平滑上采样,再接卷积──伪影和参数更少, đã trở thành phương pháp tiêu chuẩn hiện đại──

Trong thực tế, hai hệ thống này có:

### 像素网格上交叉(Tăng nhập chéo trên lưới pixel)

 Đối với $C$类语义分割,模型输出为 `(N, C, H, W)`, mục tiêu để chứa toàn bộ số loại ID của `(N, H, W)`交叉与分类时相同, chỉ được ứng dụng cho mỗi vị trí không gian:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

PyTorch của `F.cross_entropy`Đời sống hỗ trợ hình dạng này, không cần tái tạo.

### Dice 损失及其必要性(Dice loss và tại sao bạn cần nó)

Trong khi một loại hình chiếm đa số hình ảnh, điều này không phù hợp, ví dụ như 99% trong hình ảnh y tế 背景、1% 瘤── mạng chỉ cần ở trong một bối cảnh dự đoán để đạt được tỷ lệ chính xác 99%, nhưng không có ích gì.

Dice 损失 trực tiếp tối ưu hóa dự đoán ẩn chứa với sự chồng chất của ẩn chứa thực sự, giải quyết vấn đề này:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

Trong số đó `p`là một loại hình hình ảnh 概率`y`Chỉ có sự mất mát hoàn toàn khi chồng lên là 0.

实践中使用**组合损失（Combined loss）**- Có thể là:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 trong quá trình đào tạo đầu tiên cung cấp độ ổn định, Dice 让训练后期专注于真正匹配掩码形状――

### 评估指标(Các chỉ số đánh giá)

- **像素准确率（Pixel accuracy）**: dự đoán tỷ lệ phân tích chính xác, tính toán dễ dàng. Nhưng trong dữ liệu không cân bằng, nguyên nhân giống như tỷ lệ phân loại chính xác.
- **逐类别交并比（IoU per class）**Các loại hình ẩn chứa được phân phối, theo loại yêu cầu trung bình được mIoU.
- **Dice，像素上的 F1**:与IoU 类似,$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊医学成像更常用 Dice, tự lái cộng đồng更常用 IoU,二者单调相关──
- **边界 F1（Boundary F1）**: đo mức độ gần gũi của biên giới dự đoán với biên giới thực, ngay cả khi chuyển động nhỏ cũng sẽ bị phạt.

应报告 từng loại IoU, không chỉ mIoU. Trong 9 loại khác, giá trị trung bình sẽ che giấu một loại chỉ 15% thực tế.

### 输入分辨率取舍(transaction phân giải đầu vào)

U-Net 编码器 bốn lần sẽ giảm độ phân giải, do đó chỉ khi kích thước nhập được 16 整除, nhảy kết nối才能精确对齐; các kích thước khác cần phải điền hoặc trên mẫu mô hình.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时, chỉ trước đến truyền tải đã chiếm số lượng GB 显存──

两种标准应对方式:
1. sẽ nhập các khối, xử lý các khối 256x256 chồng lên nhau, tái đính kèm
2. 用空洞卷积 (Dilated convolution) thay thế chai, trong khi giữ độ phân giải không gian cao hơn, đồng thời mở rộng cảm nhận, ví dụ: DeepLab 家族。

首个模型使用 256x256 输入和基础通道数为64 U-Net, trong 8 GB 显存上即可顺训练──

```figure
segmentation-flood
```

## 动手实现(Construit It)

### 第 1 步:编码器模块(Bước 1: Block Encoder)

2 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

 toàn bộ mạng tái sử dụng mô-đun này.`bias=False`, vì BN của beta  chịu trách nhiệm

### 第 2 步:下采样与上采样模块(Bước 2: Bàn xuống và lên)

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

Chỉ kiểm tra hình dạng không gian`shape[-2:]`), có thể xử lý kích thước không thể được 16 整除的输入;安全调用 `F.interpolate`, trong拼接前对齐张量──若比较完整形状,通道数差异也会触发处理,而通道差异应显然报错,不应插值──

### 第 3 步:U-Net(Bước 3: U-Net)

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

输出形状为 `(1, 2, 256, 256)`, kích thước không gian giống như nhập, có`num_classes`个通道.`base=32`时约7.7 triệu参数

### 第 4 步:损失(Bước 4: Lãng mất)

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

Trước tiên tính toán Dice, lấy trung bình, lấy trung bình lớn Dice.`eps`防止批次中缺失类导致除零──

### 第 5 步:IoU 指标(Step 5: IoU metric)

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

返回长度为 C 的向量──`nan`标记批次中缺失类别, tính toán mIoU 时不要将它们纳入平均.

### 第 6 步:用于端到端验证的合成数据集(Step 6: Bộ dữ liệu tổng hợp để xác minh từ đầu đến cuối)

Trong bối cảnh màu tạo ra hình ảnh, nên mạng phải học hình dạng, chứ không phải hình ảnh màu.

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

三个类别:背景 (0)、圆形 (1)、正方形 (2)──网络必须学会区分形――

### 第7 步: training loop (Phase 7: vòng tập luyện)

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

Trong tập hợp dữ liệu tổng hợp tập luyện 1030 轮次, quan sát hình dạng loại mIoU 超过 0.9 `nan_to_num(0)`Để xem các loại thiếu sót trong hàng là không; phải chính xác tính toán từng loại IoU, đánh giá thời gian nên theo loại liệu có được xử lý ẩn chứa hay không, và sử dụng qua hàng.`torch.nanmean`, thay vì ở đây trung bình trực tiếp.

## 实际应用( Sử dụng nó)

sinh sản,`segmentation_models_pytorch`(简称 smp) dùng bất kỳ torchvision hoặc timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 cũng đáng để biết:
- **DeepLabV3+**Sử dụng các khối lượng trống thay thế dựa trên các mẫu quy mô lớn nhất, giúp giữ độ phân giải của chai; xử lý biên giới nhanh hơn trên các vệ tinh và dữ liệu lái xe.
- **SegFormer**Sử dụng trình độ biến đổi  thay thế bộ lập trình khối lượng, đạt được mức tốt nhất hiện tại trên nhiều基准.
- **Mask2Former**- **OneFormer**Sử dụng một cấu trúc thống nhất, ví dụ và toàn cảnh chia rẽ.

3 người có thể ở đây`smp`Hoặc`transformers`Trung trực tiếp thay thế,并沿沿用相同的数据载机──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-segmentation-task-picker.md`: cho một nhiệm vụ định nghĩa, cho các trường hợp hoặc cho toàn cảnh chia, và chỉ ra các lời khuyên về cấu trúc.
- `outputs/skill-segmentation-mask-inspector.md`Các kỹ năng về phân bố phân loại, dự đoán ẩn số, và thiếu dự đoán hoặc phân loại mơ hồ biên giới.

## 练习(Các bài tập)

1. **（简单）**Để thực hiện nhiệm vụ chia rẽ giá trị hai trong bối cảnh và bối cảnh`bce_dice_loss` Trong tập hợp dữ liệu phân loại tổng hợp: 5% , tổng hợp mất hơn so với giao giao dịch phân tử đơn lẻ(BC)
2. **（中等）**用 `nn.ConvTranspose2d`上采样模块替换 `nn.Upsample + conv`模块── trên tập hợp dữ liệu tập hợp tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu tập hợp dữ liệu
3. **（困难）**Sử dụng tập hợp dữ liệu phân chia thực tế, ví dụ như Oxford-IIIT Pets、Citycapes 小型划分或医学子集, sẽ U-Net 训练到与`smp.Unet`参考结果相差不超过2 个 IoU 百分点――报告 từng类 IoU, chỉ ra những loại nào được hưởng lợi lớn nhất từ gia nhập Dice 损失――

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597): nguyên bản, thường được trích dẫn đó张图在第 2 页
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038):首次将分变为端到端卷积 câu hỏi luận
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch): sản xuất phân chia tham khảo, bao gồm các cấu trúc tiêu chuẩn và tiêu chuẩn mất mát
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) Trong thực tế hình ảnh chia sẻ竞赛中为 U-Net 使用测试时增强(Test-Time Augmentation,TTA)
