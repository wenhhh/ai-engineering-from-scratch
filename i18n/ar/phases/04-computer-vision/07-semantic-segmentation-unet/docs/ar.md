# 语义分割:U-Net(الجزء التمويلي  U-Net)

> التقسيم هو التزامن بين كل فئة من الصور. سيتم تنفيذ U-Net للإنشاء من جهاز التدوين وترتيبات التدوين، ويتم الالتحاق بالارتباط بينهما، مما يسمح بتحقيق هذه المهمة.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 区分语义分割、实例分割和全景分割,为给定问题选择正确任务
- استخدام PyTorch من الصفر تشكيل U-Net، يتضمن المعدل المعدل
- تحقيق التقاطع الفعلي والفقدان، فضلا عن التقسيم الطبية والصناعي
- 阅读按类IU与 Dice指标,诊断低分源自小目标召回率、边界精度还是类不平衡

## مشكلة (المشكلة)

تفرق كل صورة وتخرج علامة، وتحقق كل صورة وتخرج عدة مربعات، وتقسيم كل صورة وتخرج علامة.`H x W`                                                                                                                                                                                                                                                              `H x W`(语义分割) أو `H x W x N_instances`(实例分割) ∙ كل صورة تحتاج إلى ملايين التنبؤات، وليس مرة واحدة ∙

هذا النوع من الهيكل يُقسم إلى جميع منتجات التنبؤ المباشر تقريباً: مخفوفة الأورام في الصورة الطبية، والطرق والحواجز في القيادة الذاتية، والطرق المُشروعة في الصورة القمر الصناعي مع الحدود الزراعية، ومناطق التخطيط في تحليل المستندات، ومناطق قابلة للتقاط في الآلات.

المشكلة البنية تقول أنها بسيطة، وحلها ليس بسيطا: يجب على الشبكة أن ترى في نفس الوقت الصورة على جميع النقاط، أي ما هي المشهد، فضلا عن التفاصيل المحلية الصورة، أي أي الصورة هي الطريق، أي هو الطريق البشري.

## مفهوم (المفهوم)

### 语义、实例与全景分割(الاسمية مقابل النظرية مقابل النظرية)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**يقولون أن هذه الصورة هي الطريق، تلك الصورة هي السيارة.
- **实例分割（Instance segmentation）**يقولون أن هذا الصورة ينتمي إلى 3 号车, ذلك الصورة ينتمي إلى 5 号车── انها تتجاهل السماء、 الطريق、草地等背景区域(Stuff)。
- **全景分割（Panoptic segmentation）**统一二者: لكل صورة علامات فصلية، لكل حالة هو معرف واحد، يتم تقسيم المنطقة الخلفية والكثير من الأشياء.

本课讲语义分割, 下一课 ماسك R-CNN 讲实例分割──

### U-Net 的结构(شكل U-Net)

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

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳连接在每个分辨率上,将应对编码器特征与解码器特征拼拼──最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射──

跳跃连接不可缺,是因为解码器试图输出像素级预测,此前只看到很小的特征图. 没有跳跃连接,它无法精确地确定位边缘,因为这些信息已经被压缩在编码器中.

### 转置卷积与双线性上采样(تحويل مقابل عكس المخطين)

يجب أن يوسع حجم الفضاء، هناك خياران:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): يمكن تعلمها على الاطلاق، هو الاختيار الاختيارية المبكرة U-Net.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**: الأول平滑上采样,再接卷积──伪影和参数更少,已成为现代默认方案──

في الواقع، هناك نظامين في البداية، حيث تم بناء شبكة الإنترنت بشكل أكثر استقرارًا.

### 像素网格上交叉(الاندروپي المتقاطعة على شبكة البيكسل)

لـ$C$类语义分割,模型输出为 `(N, C, H, W)`، الهدف لتحديد عدد كامل من المجموعات`(N, H, W)`交叉与分类时相同,只是应用于每个空间位置:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

بيتورش `F.cross_entropy`أصل الحياة يدعم هذا الشكل، لا حاجة إلى إعادة التأهيل

### الخسارة والضرورة

交叉平等对待每一个图像素──当某类占绝大多数画面时,这不合适,例如 99% 背景、1% 瘤在医学成像中──网络只要处处预测背景就能达到 99% 准确率,但无用之处──

الحل المشكلة:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

من بينهم`p`هو نوع من sigmoid/softmax 概率图`y`هو الثاني قيمة حقيقية المحتومة. فقط عندما تتداخل تماما، الخسارة هي صفر. لأن النسبة، على أساس النسبة، عدم توازن الفئة لن يؤثر عليه.

实践中使用**组合损失（Combined loss）**:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 في بداية التدريب توفر درجة ثابتة، هذا 让训练后期专注于真正匹配掩码形状── هذا المجموعة هي طبية تصميم افتراضية، في أي فئة من المجموعات البيانية غير المتوازنة من الصعب تجاوزها──

### 评估指标(مقاييس التقييم)

- **像素准确率（Pixel accuracy）**: التنبؤ بالنسبه الصحيحة للصورة، والحساب سهل. ولكن في عدم توازن البيانات، السبب هو نفس معدل التدقيق في الفئة.
- **逐类别交并比（IoU per class）**: كل نوع من المعلومات المتداولة، حسب الفئة المطلوبة المتوسط الحصول على المعلومات.
- **Dice，像素上的 F1**: مع IoU 类似,$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ الطب تصميم أكثر استخدامًا للدوس, المجتمع الذاتي القيادة أكثر استخدامًا للدوس,
- **边界 F1（Boundary F1）**: قياس درجة قرب الحدود التوقعات للحدود الحقيقية، حتى التحركات الصغيرة سوف تعرض للعقوبة.

يجب أن يبلغ الفئة الواحدة عن الوفد، وليس مجرد الوفد. عندما تكون التسعة فئات أخرى 85٪، فإن القيمة المتوسطة تغطي حقيقة أن فئة واحدة فقط 15٪.

### 输入分辨率取舍(التفاوض في حل المدخل)

يقلل المعدات الأربع مرات من الحد الأربع عشر، لذلك فقط عندما يتم تقسيم حجم الدخول إلى 16 × 1024 × 2048 × 1024 × 2048 × 1024 × 2024 × 2012 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1024 × 1012 × 1012 × 1012 × 1012 × 1012 × 1012 × 1012 × 1012 × 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / 10 / / /`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时, فقط قبل التوزيع على المستخدمين عدد جي بي 显存

两种标准应对方式:
1. سوف ننقل قطع من الطوائف، ونقوم بمعالجة 256 × 256 قطعة متداخلة، ونقوم بإعادة صياغةها.
2. استخدام الفجوة卷积 (Dilated convolution) استبدال الزجاجة، في الحفاظ على عالية التوصل إلى الفضاء في نفس الوقت توسيع الحساسية، على سبيل المثال DeepLab عائلية.

أول نموذج يستخدم 256x256 عدد المدخلات والبنية من 64 من شبكة U-Net، على 8 جيجابايت 显存上即可顺训练──

```figure
segmentation-flood
```

## 动手实现(بنيها)

### 第 1 步:编码器模块(خطوة 1: حجر تشفير)

ثنين 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

كل شبكة استعمل هذا المودول ‬`bias=False`لأن بيتا (بن) مسؤولة عن التأثير

### 第2 步:下采样与上采样模块(خطوة 2: قطع أسفل وعلى الأعلى)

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

فقط تحقق صيغة المكان`shape[-2:]`), لا يمكن معالجة الحجم يمكن أن تكون 16 整除的输入;安全调用 `F.interpolate`، في المرتبة السابقة على الصفحة المكملة. إذا تم مقارنة الشكل الكامل، فإن الاختلافات في الممرات سوف تسبب أيضاً المعالجة، بينما يجب أن يكون الاختلافات في الممرات واضحاً، لا ينبغي أن يضع قيمة.

### 第 3 步:U-Net(خطوة 3: U-Net)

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

输出形状为 `(1, 2, 256, 256)`, حجم الفضاء مع الإدخال نفسها,`num_classes`-أجل`base=32`حوالي 770 مليون عنصر

### 第4 步: خسارة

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

أولاً وراء الحسابات العريضة، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ،`eps`防止批次中缺失类导致除零──

### 第5 步:IU 指标(خطوة 5: متري IU)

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

返回长度为 C 的向量──`nan`علامة على فئات المجموعات المفقودة، الحسابات المعدلة لا تضمها في المتوسط.

### 第 6 步:用于端到端验证的合成数据集(الخطوة 6: مجموعة بيانات اصطناعية للتحقق من النهاية إلى النهاية)

في الوان الاخيرة تُنتج الصور، بحيث يتعين على الشبكة أن تتعلم الشكل، وليس الصورة الوان.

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

ثلاث فصائل: خلفية (0)、حجم (1)、حجم (2)。

### 第7 步: تدريب دورة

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

في مجموعات البيانات المكوّنة تدريب 1030 轮次، مشاهدة شكل فئة الميولوجية 超过 0.9 `nan_to_num(0)`أن تعتبر فئة المفقودات في الحزمة صفر ؛ يجب تحديد حسابها بشكل دقيق لكل فئة ، وتقييم ما إذا كان هناك عملية تخفيض حسب الفئة ، وتعديل استخدامها عبر الحزمة`torch.nanmean`بدلاً من ذلك في المتوسط المباشر

## 实际应用(استعمل ذلك)

في المرحلة الولادة`segmentation_models_pytorch`(简称 smp) باستخدام أي مشعل أو timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中:
- **DeepLabV3+**باستخدام الحفرة الفارغة استبدال على أساس أكبر استنتاجات البحيرة، مما يجعل الزجاجة تُحافظ على الدقة؛ وتتعامل بشكل أسرع مع الحدود على البيانات القائمة على القمر الصناعي والقائمة.
- **SegFormer**استخدام الترانسفارمر المتعدد بمرحلة تغيير المعدات، في العديد من المراحل الاولية لتحقيق أفضل مستوى حالي.
- **Mask2Former**- لا ، لا**OneFormer**باستخدام هيكل واحد، مثالات وجملة المشهد

ثلاثة من الممكن أن يكون`smp`أو`transformers`في البداية، وبدلاً من ذلك،

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-segmentation-task-picker.md`: لتحديد المهام اختيار语义、实例或全景分割,并指出架构的提示词──
- `outputs/skill-segmentation-mask-inspector.md`: تقرير فئة التوزيع والتوقعات السرية الإحصائية، فضلا عن مهارات فئة التوقعات أو الحدود المظلمة

## 练习(تمارين)

1. **（简单）**لتحقيق مهمة تقسيم القيم الثنائية من المشهد والسياق`bce_dice_loss` في مجموعة بيانات مركبة: %%  , خسارة المجموعة مقارنة باستخدام الثنائي الفردي
2. **（中等）**استخدام`nn.ConvTranspose2d`上采样模块替换 `nn.Upsample + conv`模块── في مجموعة بيانات مركبة تم تدريب الاثنين ومقارنة mIoU، مشاهدة تحويل وضع نسخة مجملة في أي مواقع تظهر على اللوحة مثل الصورة المزيفة──
3. **（困难）**استخدام حق تقسيم المجموعات البيانية، مثل أكسفورد-آي آي تي الحيوانات الأليفة أو المناظر الطبية الصغيرة أو الطبية المجموعات، سوف U-Net  التدريب إلى مع`smp.Unet`参考结果相差不超过 2 个 IoU 百分点――报告对类 IoU,指出哪些类别从加入 Dice 损失中受益最大――

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597): original论文,经常引用的那张图在第2页
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038): أول مرة سوف تقسيم تغير إلى نهاية
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch): إنتاج تقسيم المعلومات، وتتضمن مختلف المعايير والمعايير الخسارة
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) في واقع الصور تقسيم المنافسة في U-Net استخدام测试时增强(اختبار الزمن الزيادة، TTA)
