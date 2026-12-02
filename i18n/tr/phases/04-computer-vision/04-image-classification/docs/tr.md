# 图像分类(İsmin sınıflandırması)

> 分类器, bir klası olasılık dağılımının bir işlevi olarak bir görüntüyi haritalamak için kullanılan bir işlevi vardır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- CIFAR-10'da bir sonluktan sonuna kadar oluşturulan görüntüler: veri kümesi, güçlendirme, model, eğitim döngüsü ve değerlendirme
- 解釋各组件的作用 (data loader, loss, optimizer,调度器,增强) 解釋各组件的作用,并预测任一组件出错时损失曲线将如何变化
- Bu, bir araya gelmenin değerini açıklayan sıfırsal bir artış, zamanla örtüşme ve etiket düzeltme.
- 阅读混矩阵和类别精确率/召回率表,诊断总准率无法揭露的数据集和模型问题

## 问题(Problem)

Her gerçek teslimatın görsel görevi, bir seviyesinde görüntü sınıfına bağlanabilir. Bölge sınıfına kontrol, görüntü sınıfına bölünme, sınıfın kalitesiyle benzerlik sıralanmasına göre kontrol edilmelidir.

Çoğu sınıf hataları model içinde değil, akış su hattında: birleştirme sonucu oluşur. Ekip düzensiz oluşur, güçlendirilir, etiketin anlamını bozar, testleşme sonucu oluşur, veya öğrenme oranı 30'uncu sırada yayılmaya neden olur. Aynı CNN, doğru yapılandırma sırasında CIFAR-10'da %93'e ulaşabilir, yapılandırma genellikle sadece %70'e, kayıp eğriğinde ise %75'e ulaşır.

Bu ders, her bölümün kontrol edilebilmesi için tam bir su hattı ile bağlantılıdır.`torchvision.datasets`İçinde gizli sorunun bir parçası vardır.

## 概念(Konsep)

### 分类流水线(Sınıflandırma boru hattı)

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

Çemberdeki her satır yanlışlık içinde olabilir.`model(x).softmax()`,                                                                                                                                                                                                                                                               `optimizer.zero_grad()`Bu nedenle, öğrenme oranı çok dengesiz görünüyor.

### 交叉、逻辑值与 softmax(Kruç entropy, logits ve softmax)

Klasörler için her resim çıkışı `C`个数值, logical value (logits) olarak adlandırılır.

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(Kruç entropy) ölçmek

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

Sağ tarafı formada sayısal değeri sabitlik, yani sayısal gösterge ve Log-sum-exp)。PyTorch'ın `nn.CrossEntropyLoss`Nögafik Log-Likelihood,NLL) bir işlem olarak birleşir, doğrudan orijinal mantıksal değerleri alır.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, bir anlamsız miktarı

### 数据增强为何有效 (Neden artırma işe yarıyor)

CNN, bu değişimlerin resmini göstermek için tek bir yöntem olarak, bu değişimlerin resmini göstermek için bir tek yöntemdir.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

Kurallar şunlardır: güçlendirme etiketi değişmez tutmalıdır. Sayılar her zaman kapalıdır.

### 混合增强与区域混合(Kütle ve kesme karışımı)

Normal artırın, ama tek sıcak etiketlerini koruyun.**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签,打破这一做法──

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

Onun rolü: model, sadece bir sınıfın kendi kendine hatırlanmasını bırakmak, sınıf arasına ekleme hedefini öğrenmek, sınıf arasına ekleme hedefini geliştirmek, sınıf arasına ekleme hedefini geliştirmek ve sınıf arasına ekleme hedefini geliştirmek.

### 标签平滑(Etiket düzeltme)

Bu karışımın yakınları.`[0, 0, 1, 0, 0]`Amacın daha küçük olması.`eps`(örneğin 0.1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`Bu nedenle, toplam ve hala 1) olarak, bir modelin herhangi bir akıcı mantıksal değer üretmesini engelleyecek, kurulumunu geliştirmek için neredeyse hiçbir maliyet artmayacak.`nn.CrossEntropyLoss(label_smoothing=0.1)`- Evet.

### 准确率之外的评估(Düzgünlüğü aşan değerlendirme)

总体准确率会掩盖类别不平衡──类比比例为9010 的二分类任务中,始终预测多数类也能获得90%──以下工具才能揭露实际情况:

- **逐类别准确率（Per-class accuracy）**: Her sınıf bir sayı değerinde, hemen ortaya çıkıyor kötü performans gösterilen sınıflar
- **混淆矩阵（Confusion matrix）**- ...$C \times C$网格,第 $i$Çekil$j$列表示真实类别 $i$被预测为类别                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $j$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △ △ △                                               
- **首选 / 前五准确率（Top-1 / Top-5）**Top-5'ün ImageNet için önemli olduğu için, bu sınıfın farkı gerçekten zor.
- **校准与期望校准误差（Expected Calibration Error，ECE）**%80 doğru mu? Modern Network genelinde aşırı güven, sıcaklık azalması veya etiket düzeltmesi kullanılabilir.

```figure
receptive-field
```

## 动手实现(Build It)

### 第 1 步:确定性合成数据集(Adım 1: Determinizm sentetik veri kümesi)

CIFAR-10'u disk üzerinde saklamak için, CIFAR'ın benzer bir yapılandırma oluşturduk. 32x32 RGB görüntüler, modelin öğrenilmesi gereken bir sınıfın yapılandırılması içerir.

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

Her sınıfın kendi renk ve frekans modeli vardır, yüksek seslere yeniden katılır, anı görüntüleri yerine öğrenme sinyallerini zorlar.

### 第2 步:归一化与增强 (Düşünme ve artırma)

Her video akışında bu iki değişim vardır.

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

剪前使用反射填充,而非补零, çünkü siyah sınır bir yöntemdir ki, modelin yararlı olmayan bir şekilde öğrenmesine izin verir.

### 第 3 步:混合增强(Adım 3: Karıştırma)

Eğitim aşamasında iki resim ve iki etiket karışımı yapılır. Bu, bir dizi değişim için gerçekleşir.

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

`soft_cross_entropy`Bu, bir tek etiket için doğru bir hedef olduğunda, normal bir tek etiket biçimine dönüşür.

### 第 4 步: eğitim döngüsü (Düşünme döngüsü)

完整配方:遍历一遍数据,每个批次计算一次梯度,每个轮次更新一次调度器──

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

Her yazma eğitim döngüsünde, beş değişkenliği kontrol etmelisiniz:

1. 訓練前调用 `model.train()`, evaluate前调用 `model.eval()`, değişim ve birleştirme davranışları
2. - Evet .`.backward()`之前调用 `.zero_grad()`- Evet.
3. 累计指标时使用 `.item()`, herhangi bir nesneyi kalıcı olarak hesaplamayı önlemek için.
4. 评估时使用 `@torch.no_grad()`, kaydı ve zamanı tasarruf etmek, saklı bir kaza önlemek.
5. İlk mantıksal değere göre softmax 输出取最大值索引, sonuç aynı, daha az bir kez işlem.

### 第 5 步:组装完整流程(Adım 5: Birleştir)

Uygulayacak ders`TinyResNet`, eğitim birkaç tur sonra değerlendirme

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

Yapılandırılmış veri kümesi üzerinde, beş sıra içinde neredeyse mükemmel bir verification doğruluk oranına ulaşabilmek için, bu tam olarak amaçlanmıştır: su akışı doğru, model öğrenilebilir içeriği kanıtlamak için.

### 第 6 步:阅读混矩阵(Adım 6: Kafası karışıklık matrisi okuyun)

Sadece doğru oranı asla bilemezsin.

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

行是真类,列是预测类. 3 ve 5 sınıfları arasında toplanan karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

## 实际应用(Use It)

`torchvision`Bu konularda, tüm içerikleri alışkanlıklı bir bileşek olarak kaplayacaklar.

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

Not: ortalama değer ve standart fark**数据集专用的**CIFAR-10'da değil ImageNet'de hesaplanır; refleks doldurmak topluluktan gelen bir kesim stratejisidir.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-classifier-pipeline-auditor.md`Bu nedenle, bu konuda bir diğer önemli nokta da var.
- `outputs/skill-classification-diagnostics.md`: given definite mixed matri­c and class names list,总结逐类问题,并提出最大影响的一项修复建议的技能──

## 练习(Eğitimler)

1. **（简单）**Synthetic Data Sets'te, ayrı ayrı etkinleştirme ve etkinleştirme Mixup, aynı modelin eğitiminin beş sıralarında bulunmaktadır.
2. **（中等）**实现 Cutout: ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒     ⇒                                                                                                                                                              
3. **（困难）**CIFAR-100 流水线 (100 sınıf, aynı giriş boyutu), bir kez tekrar gerçekleştirilen ResNet-34 訓練, doğrulama oranını ve açık sonuçların farkını% 1'den kontrol edecek.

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

## 延伸阅读(Daha Fazla Okumak)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/): hala tek sayfa açıklama tren akım su hattı en net bilgi
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)Bu küçük teknikler sayesinde ResNet'in ImageNet'deki doğruluk oranı %3'ten %4'e yükselmiş olabilir.
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412):Mixup 原始文,三页理论加上有说服力的实验
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599):证明现代网络校准不佳,并用标量参数解决问题论文
