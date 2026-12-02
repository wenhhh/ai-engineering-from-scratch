# 图像分类(تصاویر طبقه بندی)

> 分类器 یک تابع توزیع احتمال طبقه بندی است. بقیه بخش ها مسئول اتصال فرآیند هستند.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- در CIFAR-10 بالا ساخت از انتهای تا انتهای تصویر: مجموعه داده ها٬ افزایش٬ مدل٬ چرخه و ارزیابی
-  توضیح دادن عملکرد هر یک از اجزای DATALOADER, Loss, Optimizer, REDULER, REDULER) و پیش بینی کردن تغییر مسیر خروجی در زمان اشتباه
- از صفر تا افزایش ترکیبی٬ به صورت صورت صورت پوشان و تگ ها، توضیح دهید که چه زمانی ارزش اضافه کردن آنها را دارد
- 阅读混矩阵和个类精确率/召回率表,诊断总准率无法揭示数据集和模型问题

## 问题(مشکل)

هر وظیفه تصویری که در یک سطح به عنوان یک دسته تصویر انجام می شود، به یک دسته تصویر، دسته بندی منطقه ای، دسته بندی طبقه بندی تصویر، دسته بندی مشابهی با درجه بندی طبقه بندی می شود.

بسیاری از انواع خطا در داخل مدل وجود ندارد، بلکه در جریان آبی:归结出错、训练集未打乱、增强破坏标签含义、验证集混入训练数据,或学习率在第30轮后导致 انتشار .

.این کار رو با تمام خط آب انجام میدم تا هر قسمت رو بتونم چک کنم`torchvision.datasets`در ممکن است در مورد مسائل پنهان باشد.

## مفهوم

### 分类流水线 ((خط لوله طبقه بندی)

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

هر خط در چرخه می تواند اشتباهات داشته باشد. در عوض، هر خط در چرخه می تواند اشتباهات داشته باشد.`model(x).softmax()`,都会计算错梯度──增强只作用于输入,不作用于标签,混合增强(混合) را حذف می کند,它会同时混合二者──每一步都必须调调一次`optimizer.zero_grad()`هر اشتباه باعث می شود که منحنیات یادگیری ثابت شود، اما به طور غیر معمول به نظر نمی رسد.

### 交叉、逻辑值与软max(اینترپی کراس، لوگیت ها و نرمماکس)

دسته بندی برای هر تصویر`C`个数值، به عنوان ارزش منطقی (logits) نامیده می شود.

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(اینترپی کراس) اندازه گیری صحیح

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

در سمت راست شکل دارای مقدار استقرار، یعنی نسبت به عدد شاخص و  Log-sum-exp)`nn.CrossEntropyLoss`به طور مستقیم به یک عملیاتی پیوند می شود، به طور مستقیم ارزش منطقی اصلی را دریافت می کند.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$، یک مقدار بی معنی

### 数据增强为何有效 (چرا افزایش کار می کند)

CNN به دلیل اشتراک گذاری وزن و دارای مربوط به تعویض归纳平移, اما بدون قطع داخلی, تغییر, تغییر رنگ, تغییر یا تغییر نیست.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

规则是:增强必须保持标签不变――对数字进行随机遮 (Cut-out) 或旋转,可能把6变成9; بنابراین, برای این نوع مجموعه داده باید از محدوده چرخش کوچکتر استفاده شود,并选择 مطابق با افزایش ارقام دارای تغییر نیست――

### 混合增强与区域混合 (مکس و برش)

معمولاً افزایش می دهد تا تغییر شکل کند، اما تنها برچسب های گرم را حفظ می کند.**混合增强（Mixup）**和**区域混合（Cutmix）**通过 همزمان وارد کردن ارزش واردات و برچسب ها، این شیوه را شکست.

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

نقش آن در این است که: مدل دیگر به یادآوری یگانه ی خودکشی نیست، بلکه به یاد گرفتن در کلاس های مختلف می آید.

### 标签平滑(سوار کردن برچسب)

اين يه رابطه نزديک با مخلوطيت بود`[0, 0, 1, 0, 0]`به منظور هدف، به جای استفاده از کوچکتر`eps`(به عنوان مثال 0.1) ،`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`برای آموزش هدف، هدف منحصر به فرد با توزیع متوسط مخلوط خواهد شد، بنابراین مجموعی هنوز هم 1) است.`nn.CrossEntropyLoss(label_smoothing=0.1)`

### 准确率之外的评估 (در غیر از دقت ارزیابی)

总体准确率会掩盖类别不平衡―― در کلاس تناسب 9010 در دو دسته از وظایف، همیشه پیش بینی اکثریت کلاس ها نیز می تواند 90٪―― ابزار زیر برای افشای واقعیت:

- **逐类别准确率（Per-class accuracy）**: هر دسته از یک عدد، بلافاصله نشان می دهد که عملکرد بد دارد.
- **混淆矩阵（Confusion matrix）**:$C \times C$网格,第 $i$行第$j$列表示真实类别 $i$被预测为类别 $j$تعداد:对角线表示正确预测,非对角线揭示模型问题──
- **首选 / 前五准确率（Top-1 / Top-5）**: آیا دسته بندی درست در پیش بینی 1 یا 5                                                                                                                                                                                                                                                          
- **校准与期望校准误差（Expected Calibration Error，ECE）**آیا پیش بینی 0.8٪ درست است؟

```figure
receptive-field
```

## 动手实现(بنیادش کنید)

### 第 1 步:确定性合成数据集 (پای اول: مجموعه داده های سنتی تعیین کننده)

CIFAR-10  ذخیره شده در دیسک. برای این که این کلاس قابل تکرار و اجرا سریع باشد، ما مجموعه داده های ترکیبی شبیه به CIFAR را ساختیم: 32x32 تصویر RGB، شامل مدل هایی است که باید یاد بگیرند.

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

هر دسته دارای الگوی رنگ و فرکانس خود است، دوباره اضافه کردن صدای بلند، مجبور کردن مدل یادگیری سیگنال نه حافظه تصویر.

### 第2 步:归一化与增强 (در مرحله دوم: عادی سازی و افزایش)

هر خطي که از بين مي رود اين دو نوع تغيير داره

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

剪裁前使用反射填充,而不是补零, چون مرز سیاه یک روش است که باعث می شود مدل به شیوه ای بی فایده یاد بگیرد تا سیگنال آن را نادیده بگیرد.

### 第3 步:混合增强( مرحله 3: مخلوط شدن)

در مرحله آموزش، دو تصویر و دو برچسب در داخل ترکیب می شوند.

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

`soft_cross_entropy`در حال حاضر، این روش برای استفاده از یک برچسب خاص در یک برنامه ی کاربردی است.

### 第4 步: آموزش چرخه ( مرحله 4: چرخه آموزش)

 کامل: در طول یک بار داده ها، هر دسته یک بار تراژدی را محاسبه می کند، هر دوره یک بار تنظیم کننده را به روز می کند.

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

هر دوره آموزش نوشتن، باید پنج تا تغییر را بررسی کنیم:

1. 训练前调用 `model.train()`, ارزیابی `model.eval()`، تغییر در حال از دست دادن زندگی و تغییر در دسته بندی
2. در`.backward()`之前调用 `.zero_grad()`
3. 累计指标时使用 `.item()`، از هر گونه عكس رو حفظ كنيم
4. 评估时使用 `@torch.no_grad()`, حفظ حافظه و زمان , اجتناب از حوادث پنهان
5. برای ارزش منطقی اصلی نه نرمترین مقدار 输出取最大值索引,结果相同,少一次操作――

### 第5 步:组装完整流程( مرحله 5: جمعش کن)

استفاده上一课的`TinyResNet`، آموزش چند دوره بعد از ارزیابی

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

در مجموعه داده های مصنوعی، در پنج دوره می توان به میزان دقت آزمایش تقریبا کامل رسید، این دقیقاً هدف است: اثبات جریان جریان صحیح، مدل می تواند به محتوای قابل یادگیری برسد.

### 第6 步:阅读混矩阵( مرحله 6: ماتریس سردرگمی را بخوانید)

فقط به دقت نمیدونم که مدل کجاست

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

行是真类,列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类. 列是预测类.

## 实际应用(استفاده کنید)

`torchvision`تمام مطالب بالا به عنوان یک بخش معمول بسته بندی خواهد شد. برای یک CIFAR-10 واقعی، کل جریان آب فقط به چهار خط اضافه می شود.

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

توجه دو نکته: متوسط و استاندارد تفاوت**数据集专用的**در CIFAR-10  آموزش مجموعه و نه ImageNet 上 محاسبه; عکس پر کردن است که در جامعه متفق به استراتژی برش.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-classifier-pipeline-auditor.md`در این مقاله، در این مقاله، در مورد پنج مورد از موارد زیر توضیح داده شده است.
- `outputs/skill-classification-diagnostics.md`: به عنوان یک لیست از مکاتب و دسته بندی ها، به عنوان یک مجموعه از دسته بندی ها، و به عنوان یک مهارت بزرگ برای اصلاحات پیشنهادات ارائه می شود.

## تمرینات

1. **（简单）**در مجموعه داده های مصنوعی، به طور جداگانه فعال و غیر فعال مخلوط، تمرین یک مدل پنج دوره است.
2. **（中等）**实现 برش: در هر张 آموزش تصویر به طور随机 انتخاب یک 8×8 مربع قرار دادن صفر.
3. **（困难）**构建 CIFAR-100 流水线(100 类,相同输入尺寸), تکرار یک بار آموزش ResNet-34 , خواهد شد دقت نرخ و تبعیض نتایج عمومی کنترل شده در 1% 以内.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/)هنوز هم تنها صفحه ی توضیحات
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)این تکنیک های کوچک می توانند میزان دقت ResNet در ImageNet را 3 تا 4 درصد افزایش دهند.
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412): مخلوط اصلی مقالات، سه صفحه نظریه اضافه شده به تجربیات متقاعد کننده
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599): اثبات مدرن شبکه کیک بندی خوب نیست،并 با یک نماد معیار حل مسئله مقاله
