# 语义分割:U-Net(سیمانتیک تقسیم بندی  U-Net)

> تقسیم به هر یک از کلاس های تصویر است. U-Net به طور کامل با یک کدر و یک کدر با هم ترکیب می شود و به طور کامل با هم ترکیب می شود.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 区分语义分割、实例分割和全景分割,为给定问题选择正确任务
- استفاده از PyTorch از صفر ساخت U-Net، حاوی کدهایر کدها
- 实现 به صورت صورت متمایز 、Dice 损失، و همچنین از دست دادن ترکیب استفاده شده در حال حاضر در بخش پزشکی و صنعتی
- 阅读按类IU与 Dice 指标, تشخیص低分源自小目标召回率、边界精度还是类不平衡

## 问题(مشکل)

دسته بندی هر تصویر یک برچسب را صادر کنید، بررسی هر تصویر چند جعبه را صادر کنید، تقسیم کنید هر تصویر یک برچسب را صادر کنید.`H x W`                                                                                                                                                                                                                                                              `H x W`(语义分割) یا `H x W x N_instances`(实例分割) ⋅ هر تصویر نیاز به میلیون ها بار پیش بینی دارد نه یک بار

این ساختار تقریباً تمام محصولات فشرده پیش بینی تصویری را پشتیبانی می کند: مخفي تومور در تصویر پزشکی، جاده ها و جاده ها و موانع رانندگی خودکار، خطوط ساختمان در تصویر ماهواره ای و مرز کشاورزی، مناطق طرح در تجزیه اسناد و همچنین مناطق قابل گرفت در دستگاه.

架构 مسئله به سادگی گفته می شود، حل آن ساده نیست: شبکه باید همزمان به تصویر در کل تصویر، یعنی چه صحنه ای، و همچنین جزئیات تصویر محلی، یعنی چه تصویر یک مسیر است، چه یک مسیر است. استاندارد CNN 通过 فضای فشرده سازی به دست آوردن متن بالا، اما از دست دادن جزئیات.

## مفهوم

### 语义、实例与全景分割(سمنتیک در مقابل مثال در مقابل پانوپتیک)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**این تصویر جاده است، اون تصویر ماشین است. دو ماشین در کنار هم به یک قطعه متصل شده اند.
- **实例分割（Instance segmentation）**میگم این تصویر متعلق به 3 شماره ماشین است، این تصویر متعلق به 5 شماره ماشین است.
- **全景分割（Panoptic segmentation）**统一二者: هر تصویر دارای دسته بندی های برچسب است، هر نمونه دارای یک شناسه منحصر به فرد است، زمینه منطقه و اشیاء قابل توجهی تقسیم می شوند.

本课讲语义分割, 下一课 ماسک R-CNN 讲实例分割──

### ساختار U-Net (شکل U-Net)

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

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳连接在每个分辨率上,将应对编码器特征与解码器特征拼拼――最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射。

跳跃连接不可缺, زیرا در هنگام تلاش برای تولید پیش بینی درجه像素، در حال حاضر فقط ویژگی های بسیار کوچک را می بینیم. 跳跃连接 وجود ندارد, آن را نمی توان به طور دقیق در حاشیه مکان مشخص کرد, زیرا این اطلاعات در کدهایر فشرده شده است. 跳跃连接 در فرآیند نمونه سازی کدهایر، ویژگی های رزولوشن بالا را به کدهایر می دهد.

### 转置卷积与双线性上采样(تبریز شده مقابل نمونه بالا دو خط)

解码器 باید فضای را بزرگتر کند، دو گزینه وجود دارد:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): قابل یادگیری از بالا نمونه، اولین U-Net 默认方案.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**:先平滑上采样,再接卷积──伪影和参数更少,已成为现代默认方案──

در واقع، این سیستم ها در دو سیستم وجود دارد.

### 像素网格上交叉(اینترپی در شبکه پیکسل)

برای$C$类语义分割,模型输出为 `(N, C, H, W)`، هدف برای شامل تعداد کل شناسه های دسته بندی`(N, H, W)`交叉与分类时相同, فقط برای هر موقعیت فضایی استفاده می شود:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

پایتورچ`F.cross_entropy`اصيلش از اين شکل حمايت ميکنه، بدون نياز به تغيير شکل

### ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايعايع کردن ضايع کردن ضايع کردن ضايعايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع کردن ضايع

交叉平等对待每像素──当某类占占绝大多数画面时, this is not appropriate, for example 99% 背景、1% 瘤──网络只要处处预测背景就能达到 99% 准确率,但无用──

بازیافت بازیافت و بازیافت در یک برنامه

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

در میان آنها`p`概率图`y`فقط وقتی که کاملاً بر روی هم قرار می گیرد، خسارت به صفر می رسد. چون بر اساس تناسب، عدم تعادل کلاس بر آن تاثیر نمی گذارد.

实践中使用**组合损失（Combined loss）**:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 در اوایل آموزش ارائه استقرار تراژدی، این 让训后期专注于真正匹配掩码形状―― این مجموعه یک طرح استاندارد پزشکی است که در هر دسته از مجموعه داده های بی توازن بسیار دشوار است.

### 评估指标(متریکهای ارزیابی)

- **像素准确率（Pixel accuracy）**: پیش بینی صحیح از تصویر درصد، محاسبه آسان است. اما در عدم تعادل داده ها، علت و علت با درجه بندی دقیق است.
- **逐类别交并比（IoU per class）**: در هر نوع از مخففات، به طبق طبقه به طور متوسط دریافت می شود.
- **Dice，像素上的 F1**مثل:$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ پزشکی成像更常用 Dice, خودران رانندگی社区更常用 IoU,二者单调相关。
- **边界 F1（Boundary F1）**: اندازه گیری میزان نزدیک بودن مرز پیش بینی به مرز واقعی، حتی تغییر کوچک نیز مجازات می شود.

应报告对类别IoU,而不仅仅对类别IoU.

### 输入分辨率取舍(تبادله حل ورودی)

U-Net کدگر چهار بار خواهد شد رزولوشن را به نصف کاهش دهد، بنابراین تنها زمانی که اندازه ورودی می تواند 16 整除,跳连才能精确对齐; دیگر اندازه نیاز به پر کردن یا در بالای نمونه模块(第 2 步) در میان تنظیم اندازه.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时,仅前向传播就占用数 GB 显存

两种标准应对方式:
1. به دو قطعه وارد می شود، با دو قطعه 256×256 که روی هم قرار دارند، کار می کند، دوباره به هم می پیوندد.
2. استفاده از حفره ی خالی (Dilated Convolutions) جایگزین بطری، در حفظ رزولوشن فضایی بالاتر در عین حال گسترش حسابی، به عنوان مثال DeepLab خانواده

اولین مدل با استفاده از 256x256 输入 و پایه در 64 U-Net، در 8 GB 显存上即可顺训练.

```figure
segmentation-flood
```

## 动手实现(بنیادش کنید)

### 第 1 步:编码器模块( مرحله 1: بلاک کدرها)

دو تا 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

                                                                       `bias=False`، چون بيتا BN مسئول تعيين شده بود

### 第2 步:下采样与上采样模块( مرحله 2: بلوک های پایین و بالا)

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

فقط چکش فضای شکل`shape[-2:]`), قابل پردازش اندازه نمی تواند 16 整除的输入;安全调用 `F.interpolate`در مقایسه با شکل کامل، تفاوت های راه نیز به صورت قابل توجهی قابل پردازش است، و تفاوت های راه باید به طور آشکار گزارش شود، نباید ارزش را وارد کند.

### 第3 步:U-Net( مرحله 3: U-Net)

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

输出 شکل为 `(1, 2, 256, 256)`, اندازه فضا با واردات یکسان است,`num_classes`. راه رفتن`base=32`حدود 770 هزار تا

### 第4 步:损失( مرحله 4: خسارات)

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

پیش از هر نوع حساب ها باز هم به طور متوسط باز هم به طور متوسط باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم به طور متوسط باز هم باز هم باز هم به طور متوسط باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز هم باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز باز`eps`防止 دسته بندی های گمشده در دسته بندی ها منجر به حذف صفر شود

### 第 5 步:IU 指标( مرحله 5:IU متریک)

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

返回长度为 C 的向量。`nan`标记批次中缺失类别,计算 mIoU 时不要将它们纳入平均中.

### 第6 步:用于端到端验证的合成数据集( مرحله 6: مجموعه داده های مصنوعی برای تأیید از پایان به پایان)

در رنگین زمینه ایجاد نمودار، شبکه باید شکل را یاد بگیرد، نه رنگ تصویر.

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

三个类别:背景 (0)、圆形 (1)、正方形 (2)。网络必须学会区分形――

### 第7 步: چرخه آموزش ( مرحله 7: چرخه آموزش)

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

در مجموعه داده های مصنوعی تمرین 1030 轮次, مشاهده شکل کلاس mIoU 超过 0.9  توجه,`nan_to_num(0)`دسته بندی های گمشده در دسته بندی ها را به صورت صفر برسانید؛ باید به طور دقیق به دسته بندی های مختلف محاسبه شود، ارزیابی شود که آیا دسته بندی ها در حال انجام پردازش پنهان شده و استفاده از دسته بندی ها هستند یا خیر.`torch.nanmean`، نه در اینجا مستقیم متوسط

## 实际应用(استفاده کنید)

در دوران تولید`segmentation_models_pytorch`(简称 smp) با هر گونه مشعل یا زمان 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 همچنین ارزش درک کردن:
- **DeepLabV3+**با استفاده از کلوله خالی، با استفاده از زیر نمونه های با حداکثر محموله، باعث می شود که بطری ها با وضوح حفظ شوند؛ در ماهواره ها و داده های رانندگی، مرز پردازش سریعتر است.
- **SegFormer**استفاده از درجه بندی ترانسفورمتر  جایگزین کدوگر، در بسیاری از基准 ها به بهترین سطح فعلی برسد.
- **Mask2Former**-**OneFormer**با استفاده از یک ساختار یکپارچه، مثال و تقسیم کلی منظر

سه نفر هم هست`smp`یا`transformers`در حال تغییر، در حال استفاده از همان بارنده داده است.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-segmentation-task-picker.md`: برای تعیین وظایف انتخاب语义、实例或全景分割,并指出架构的提示词──
- `outputs/skill-segmentation-mask-inspector.md`: گزارش طبقه بندی توزیع٬ پیش بینی مخفي آمار، و همچنین مهارت های پیش بینی کمبود یا مرز پوشیدگی طبقه بندی

## تمرینات

1. **（简单）**برای تحقق ماموریت تقسیم دو ارزش در زمینه و پیش بینی`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**استفاده کن`nn.ConvTranspose2d`上采样模块替换 `nn.Upsample + conv`模块── در مجموعه داده های مصنوعی آموزش دو را مقایسه کنید، مشاهده کنید که نسخه های گردآوری در چه موقعیت هایی ظاهر می شوند.
3. **（困难）**با استفاده از مجموعه داده های واقعی تقسیم، به عنوان مثال آکسفورد-IIIT حیوانات خانگی٬ منظره های شهری٬`smp.Unet`参考结果相差不超过 2 个 百分点―― گزارش به طبقه بندی 个,指出哪些类从加入 Dice 损失中最大受益

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597): مقالۀ اصلی، اغلب نقل شده
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038): اولین بار خواهد شد تقسیم به پایان به پایان卷积 سوال مقاله
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch): تولید تقسیم شده است، شامل انواع معیارهای ساخت و ساز و معیارهای از دست دادن
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) در واقع تصویر تقسیم رقابت در U-Net استفاده از تست زمان افزایش 
