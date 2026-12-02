# 语义分割:U-Net(Semantik Bölümsellik  U-Net)

> U-Net, her bir görüntü sınıfına bir örnek kodlayıcı ile bir örnek çözücü eşleştirir ve bu görevi gerçekleştirmek için ikisi arasında sıçrayış bağlantısı kurar.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 区分语义分割、实例分割和全景分割, belirli bir sorunun doğru görevi seçmesi için
- PyTorch'i kullanarak U-Net'i oluşturun.
-                                                                                                                                                                                                                                                                                                                                                      
- 阅读按类IoU与 Dice指标,诊断分源低小目标召回率、边界精度还是类不平衡

## 问题(Problem)

Bölüm: Her resim bir etiket çıkarır, kontrol: her resim bir kaç çerçeve çıkarır, bölün: her resim bir etiket çıkarır.`H x W`                                                                                                                                                                                                                                                              `H x W`(语义分割) veya `H x W x N_instances`(实例分割) ・ Her görüntü bir kez değil, milyonlarca kez öngörülmelidir.

Bu yapı, neredeyse tüm yoğun öngörülmüş görsel ürünleri desteklemektedir: tıbbi görüntüdeki tümör örtüsü, otomatik olarak kullanılmış yollar, araç yolları ve engeller, uydu görüntülerindeki yapı çerçeveleri ve tarla sınırları, dosya çözümüdeki yapı alanları ve makinelerde ele alınan alanlar. Bu görevler sadece bir çerçeve çizmekle kalmaz, tersine, kesin bir çerçeve gerektirir.

Yapısal sorun basitçe konuşulur, çözülmez: ağ aynı anda görüntülerin genel görüntüsünü, yani bu neyin bir sahnesidir, ve yerel görüntüleri, yani hangi görüntüleri bir yoludur, hangi yoludur.

## 概念(Konsep)

### 语义、实例与全景分割(Semantik vs. örnek vs. panoptik)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**Bu bir yol, bu bir araba. İki komşu araba bir araya geldi.
- **实例分割（Instance segmentation）**Bu resim 3 numaralı bir araba, bu resim 5 numaralı bir araba.
- **全景分割（Panoptic segmentation）**统一二者: Her resmin bir sınıf etiketi vardır, her örnekte tek bir kimlik vardır, arka plan bölgesi ve sayısız nesne ayrılır.

Bu ders için, maske R-CNN 讲实例分割──

### U-Net'in yapı (U-Net şekli)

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

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳跃连接在每个分辨率上,将应对编码器特征与解码器特征拼拼──最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射──

跳跃连接不可缺, çünkü çözücü, bir grafik seviyesinin tahminini çıkarmaya çalışırken, daha önce sadece çok küçük özellik çizimlerini görüyor. 跳跃连接 yok, bu bilgiyi koder içinde sıkıştırdığı için kenarını belirleyemiyor. 跳跃连接, koder altında yapılan bir örnekleme sürecinde hesaplanan yüksek çözünürlüklü özellik çizimlerini çözücüye teslim ediyor.

### 转置卷积与双线性上采样 (Yüzde aktarılan vs. milyarda bir yukarı örnek)

Çözücü, iki seçenekle genişletilmelidir:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): Öğrenilenebilir örnek, erken U-Net 默认方案── Eğer 卷积核大小'nın tümü bir adımdan ayrılmazsa, 棋盘格伪影
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**İlk olarak, daha sonra, daha sonra, daha az, modern bir düzenleme haline geldi.

Gerçek sistemler arasında ikisi de vardır. İlk U-Net'in inşa edilmesinde ikili linye daha sağlamdır.

### 像素网格上交叉(Piksel şebekesinde çapraz entropi)

- Evet .$C$类语义分割,模型输出为 `(N, C, H, W)`, hedefleri tüm sınıf kimliklerini içermek için `(N, H, W)`◊交叉与分类时相同, sadece her bir uzay pozisyonu için uygulanır:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

PyTorch'in `F.cross_entropy`Bu şekli destekleyen, yeniden şekillendirilen bir şey yok.

### Çöp 损失及其必要性(Çöp kaybı ve neden ihtiyacın var)

交叉平等对待每一个图像――当某类占占绝大多数画面时, this is not appropriate, for example 99% 背景、1% 瘤──医学成像中 99% 背景、1% 瘤──网络只要处处处预测背景就能达到 99% 准确率,但无用──

Dice  kaybı doğrudan optimize tahmin gizleme ve gerçek gizleme, bu sorunu çözmek:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

İçlerinden `p`Bu tip bir simgelik/sımsıkı 概率图,`y`Bu, sadece tamamen üst üste dururken kaybın sıfır olmasıdır.

实践中使用**组合损失（Combined loss）**- ...

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 eğitim döneminde sabit bir seviye sunmak, Dice 让训练后期专注于真正匹配掩码形状──

### 评估指标(Başlamadan kaynaklanan metrikler)

- **像素准确率（Pixel accuracy）**Bu nedenle, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi için, bu durumun gerçekleşmesi gerekmektedir.
- **逐类别交并比（IoU per class）**: her türde gizli bir karşılaşma oranı, sınıflara göre ortalama elde edilmek için
- **Dice，像素上的 F1**Bu da bir şey.$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ 医学成像更常用 Dice, 自动驾驶社区更常用 IoU, 二者单调相关──
- **边界 F1（Boundary F1）**Önceden yapılan sınırların gerçek sınırlara yakınlığı ölçülürken, küçük bir hareket bile cezalandırılır.

应报告每类IoU,而不仅仅 mIoU;; diğer dokuz sınıf %85 olduğunda, ortalama değer bir sınıfın sadece %15'ini örtbas eder.

### 输入分辨率取舍(Gelecek çözünürlük pazarlama)

U-Net kodlayıcı dört kez çözünürlüğünü yarıya düşürecek, bu nedenle sadece giriş boyutunun 16 整除 edildiğinde, sıçrayıp bağlantı için kesin bir şekilde hazırlanır; diğer boyutlar doldurmak veya üzerinde örnekleme modülü olması gerekir.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时,仅前向传播就占用数 GB 显存──

两种标准应对方式:
1. Birbirine takılan 256×256 parçaları yeniden yazıp biçimlendireceğim.
2. Use空洞卷积 (Dilated convolution) 代替瓶, 保持高空间分辨率的同时扩大感受野,例如DeepLab 家族。

İlk model 256x256  giriş ve temel geçit sayısı 64 U-Net kullanıyor, 8 GB 显存上即可顺训练──

```figure
segmentation-flood
```

## 动手实现(Build It)

### 第 1 步:编码器模块(Adım 1: Kodlayıcı blok)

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

整个网络复用这个模块──设置 `bias=False`Çünkü BN'in beta sorumluluğu var.

### 第 2 步:下采样与上采样模块(Adım 2: Aşağı ve yukarı bloklar)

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

Sadece boşluk şeklini kontrol et`shape[-2:]`), işleme edilebilir boyutlar 16 整除的输入;安全调用 `F.interpolate`, in拼接前对齐张量──如果比较完整形状,通道数差异也会触发处理,而通道差异应显然报错,不应插值──

### 第 3 步:U-Net(Adım 3: U-Net)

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

输出形为 `(1, 2, 256, 256)`, yer boyutu ve giriş aynı,`num_classes`- Yol.`base=32`770 milyon kişilik bir parti.

### 第 4 步:损失(Adım 4: Kayıplar)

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

Önceden birbiriyle hesaplanan Dice, tekrar ortalama, elde edilen makro ortalama Dice.`eps`⇒ Bütçe içinde eksik sınıfların ayrımından kaçınmak.

### 第 5 步:IU 指标(Adım 5: IU metrik)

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

C'nin yönü için 返回长度为 C's向量──`nan`标记批次中缺失类别,计算 mIoU 时不要将它们纳入平均.

### 第 6 步:端到端验证的合成数据集(Adım 6: Sonundan sona doğru doğrulama için sentetik veri kümesi)

Renkli bir arka planda resim oluşturmak, ağın şekil öğrenmesi gerektiğini, resimlerin renk değil.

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

Üç sınıf: arka plan (0)、öküm (1)、 düz şekil (2)。

### 第7 步: eğitim döngüsü (Düşenme döngüsü)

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

Bu nedenle, bir grup grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak,`nan_to_num(0)`Satır içindeki eksik sınıfı sıfır olarak değerlendirmek; sınıfı-katı hesaplamaları doğrulamak, sınıfın gizli işlem yapılması olup olmadığını değerlendirmek ve satırın üzerinde kullanım yapılması `torch.nanmean`Bu yüzden, bu kadar çok şey var.

## 实际应用(Use It)

Doğuşta,`segmentation_models_pytorch`(简称 smp) With any torchvision 或 timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 ayrıca anlamak gerekir:
- **DeepLabV3+**Boşlukların çözünürlüğünü korumak için en büyük bir depolama tabanlı alt örnek kullanın. Uydu ve sürücü verilerinde daha hızlı işlem sınırları kullanın.
- **SegFormer**Utilised Levelised Transformer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- **Mask2Former**- Ne ?**OneFormer**Tek bir yapı, örnek ve tüm görünüm bölümü kullanmak.

Üç kişi var .`smp`Ya da`transformers`Orta doğrudan değiştirilmiş, aynı veri yükleyiciyi kullanmıştır.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-segmentation-task-picker.md`: için belirlenmiş görev seçimi语义、实例或全景分割,并指出架构的提示词──
- `outputs/skill-segmentation-mask-inspector.md`Rapor sınıfı dağılım, tahmin gizlenme istatistikası ve tahmin eksikliği veya sınır belirsizlik sınıfı becerileri

## 练习(Eğitimler)

1. **（简单）**Önceden ve Arka Yöntemde Değerleri Bölme Görevini Gerçekleştirmek için`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**Kullan .`nn.ConvTranspose2d`Üncel modül değiştirme`nn.Upsample + conv`模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块
3. **（困难）**Bu nedenle, bu programın en iyi şekilde yapılması gereken bir şey de var.`smp.Unet`参考结果相差不超过2 个 IoU 百分点―― 报告对类 IoU, 指出哪些类从加入 Dice 损失中最大受益──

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

## 延伸阅读(Daha Fazla Okumak)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597)Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Ç Çeviri
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038)İlk kez bölünmüş olacak sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu sonu
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch): üretim bölünmesi, çeşitli standart yapı ve standart kaybı içerir
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) 在真实图像分赛中为 U-Net 使用测试时增强(Test-Time Augmentation,TTA) ⋅
