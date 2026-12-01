# 图像分类(تصنيف الصورة)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- في CIFAR-10 على تشكيل نهاية إلى نهاية الصورة: مجموعة بيانات 增强、模型、 تدريب دورة وتقييم
-  شرح كل المكونات                                                                                                                                                                                                                                                            
- من التحقق من التزايد المزيج، والانغلاق والعلامات المُسطحة، تشرح متى يستحق إضافةها
- 阅读混矩阵和分类 精确率/召回率表,诊断总准确率无法揭示的数据集和模型问题

## مشكلة (المشكلة)

كل مهمة بصرية عملية تسليمها ، يمكن أن تنتهي على مستوى ما إلى فئات الصور. يمكن أن يتم اختبارها إلى فئات منطقة ، وتقسيمها إلى فئات الصور ، وتقييم التشابه مع نوعية الفئة.

غالبية الفئات من الأخطاء لا تظهر داخل النموذج، ولكن في الموجات: التأثيرات على الخطاء، وتشديدات تخريب المعلومات، أو معدل التعلم في التسعيرات الثلاثين بعد التداول.

هذا هو كل شيء يمكن التحقق منه`torchvision.datasets`المشكلة المختبئة

## مفهوم (المفهوم)

### 分类流水线(خط الأنابيب التصنيف)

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

كل خط في الدورة يمكن أن يكون مخطئ.`model(x).softmax()`، ستقوم  حسابات خطأ درجة تدريجية  الضخم فقط تعمل على الإدخال ، لا تعمل على العلامات ، اختلاط الضخم  اختلاط) باستثناء ، فإنه سوف يختلط في نفس الوقت  كل خطوة يجب أن تستخدم مرة واحدة `optimizer.zero_grad()`يُظهر أن معدل التعلم غير مستقرة للغاية. كل خطأ يُساعد على تسوية منحنى التعلم، لكنه لا يُبقى غير عادية.

### 交叉、逻辑值与软max(الاندروپي المتقاطعة واللوجات والسلم)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `C`个数值,称为逻辑值 (Logits) . 后, they become概率分布:

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(الاندروبي المتقاطع) قياس صحيح

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

على الجانب الأيمن من الشكل لديه قيمة عددية مستقرة، أي على مؤشر العدد و(لوج-جمع-exp)`nn.CrossEntropyLoss`سوف يكون softmax مع سلبية مقابل عدد مشابهة ((منفي Log-Likelihood,NLL) تتجمع في عملية واحدة، مباشرة استلام القيمة المنطقية الأصلية.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$، a معنى غير المطلوب.

### 数据增强为何有效 ((لماذا يعمل التكثيف)

إن سي إن إن لديها الاختلافات التي تتعلق بتقليص التأثيرات على التنقل، ولكن لا يوجد فيها قطع أو تحويل أو حركة اللون أو عدم التغير.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

القاعدة هي: يجب أن يبقى الضخم دون تغيير. يجب أن يتم إزالة الأرقام بشكل متوافق مع التغيير.

### 混合增强与区域混合(مزيج وقطع)

عادةً ما يزداد قوة تغيير الصور، ولكن يحتفظون بالعلامات المختلفة**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签,打破这一做法.

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

ويتمثل دورها في: أن النموذج لم يعد يتذكر أهداف متخلفة، بل يتعلم في الفئة بين القيمة المضافة.

### 标签平滑(تسمين اللقب)

هذا هو الاختلاط القريب.`[0, 0, 1, 0, 0]`لـ الهدف، بل لـ أصغر`eps`(مثل 0.1) ،`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`وذلك من أجل منع النموذج من خلق أي قيمة منطقية متطورة، ولا تزيد تكلفة تحسين المهارات.`nn.CrossEntropyLoss(label_smoothing=0.1)`.

### 准确率之外的评估(التقييم خارج دقة)

总体准确率会掩盖类别不平衡──在类别比例为9010的二分类任务中,始终预测多数类也能获得90%──以下工具才能揭露实际情况:

- **逐类别准确率（Per-class accuracy）**: كل فئة من قيمة العدد، على الفور كشف أداء سيء من الفئة.
- **混淆矩阵（Confusion matrix）**:$C \times C$网格,第 $i$行第$j$列表示真实类别 $i$被预测为类别 $j$عدد: على الرغم من أنّه لا يُمكن أن يُظهر النّقطة، فإنّه لا يُمكن أن يُظهر النّقطة.
- **首选 / 前五准确率（Top-1 / Top-5）**: صحيح أن الفئة تقع في 1 أو 5 توقعات سابقة؛ أفضل 5 على ImageNet  مهم، لأن 诺里奇梗 و诺福克梗 هذه الفئة صعبة حقا للتمييز.
- **校准与期望校准误差（Expected Calibration Error，ECE）**هل هناك 80% صحيحة؟ التوقعات المعتمدة على شبكة الإنترنت الحديثة

```figure
receptive-field
```

## 动手实现(بنيها)

### 第 1 步:确定性合成数据集(خطوة 1: مجموعة بيانات صناعية تحديدية)

تم تخزين CIFAR-10 على القرص الصناعي. لجعلها قابلة للتطبيق وتشغيل بسرعة، قمنا ببناء مجموعة بيانات مركبة مشابهة لـ CIFAR: 32x32 صورة RGB، تحتوي على نموذج يجب أن تتعلم من فئة ذات بنية.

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

كل فئة لها نمطها الخاص باللون والتكثيف، وإعادة إضافة الضجيج العالي، إضافة إشارات تعلم النموذج إلزامية وليس صورة الذاكرة.

### 第2 步:归一化与增强 (المرحلة الثانية: التطبيع والتكبير)

كل خط تصويري لديه هذان التغيران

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

剪裁前使用反射填充,而不是补零, لأن الحدود السوداء هي طريقة تجعل النموذج يتعلم بشكل لا فائدة من تجاهل إشاراته.

### 第 3 步:混合增强(خطوة 3: اختلاط)

في مرحلة التدريب داخل مزيج من الصور والعلامات. يتم تحقيقها لتحويلات كتلة، مما يجعلها تقع إلى جانب التنشر الأمامي، وليس داخل مجموعة البيانات.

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

`soft_cross_entropy`يستهدف التوزيع التجاري التجاري، عندما يكون الهدف مناسبًا للتجاري، فإنه يتحول إلى شكل طبيعي للتجاري.

### 第4 步: تدريب دورة

التكوين الكامل: عبر مرة أخرى البيانات، كل قطعة حساب مرة واحدة التعدد، كل دورة تحديث مرة واحدة المعدل.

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

في كل دورة تدريبية لتكتيب، يجب أن تحقق من خمسة تغيرات:

1. 訓練前调用 `model.train()`, evalu前调用 `model.eval()`, التغيير مع التغيرات في الحياة والتحقيقات
2. في`.backward()`之前调用 `.zero_grad()`.
3. 累计指标时使用 `.item()`، لتجنب أي شيء يواصل الحفاظ على حسابها
4. 评估时使用 `@torch.no_grad()`,وإنقاذ الذاكرة والوقت , لتجنب الحوادث المختبئة
5. إلى القيمة المنطقية الأصلية وليس النفط 输出取最大值索引,结果相同,少一次操作──

### 第5 步:组装完整流程(خطوة 5: ضعها معا)

استخدام上一课的`TinyResNet`، تدريب عدة دورات بعد التقييم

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

في مجموعة بيانات مركبة، يمكن خلال خمس دورات الوصول إلى معدل تحديد التحقق المثالي، وهذا هو الهدف: إثبات أن التدفق الصحيح، والنموذج يمكن أن يتعلم إلى محتوى يمكن التعلم.

### 第 6 步:阅读混矩阵(خطوة 6: قراءة المصفوفة الخلط)

فقط انظر إلى معدل التأكد لا يمكنك معرفة أين النموذج خطأ،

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

## 实际应用(استعمل ذلك)

`torchvision`سوف تغليف كل المحتويات المذكورة أعلاه كمكونات مألوفة.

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

انتباه النقاط: متوسط القيمة والمعيار**数据集专用的**في CIFAR-10  التدريبات مجموعة وليس ImageNet 上计算; انعكاس الوفاء هو المجتمع المعتمدة استراتيجية قص قصة.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-classifier-pipeline-auditor.md`: على أساس ما سبق خمسة خطط تدريبية لا تتغير، وأشار إلى أول خطط مخالفة للقانون.
- `outputs/skill-classification-diagnostics.md`: قائمة المجموعات والفئات، ووضع المهارات التي تؤثر على أكبر عدد من المهارات

## 练习(تمارين)

1. **（简单）**في مجموعة بيانات مركبة، تميز بين إضافة وإضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إض
2. **（中等）**实现 Cutout: فى كل صورة تدريبية اختيار أية قطعة 8 × 8 平方 مكانها 零.
3. **（困难）**构建 CIFAR-100 流水线(100 类,相同输入尺寸),重现一次ResNet-34 训练,将准确率与公开结果差距控制在1%以内.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/): لا يزال صفحة واحدة لتعليمات التدريبات
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)هذه التقنيات الصغيرة يمكن أن تعمل على زيادة معدلات تحديد الصور على ImageNet بنسبة 34%
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412):مزيج مقال بدائي، ثلاث صفحات نظرية بالإضافة إلى تجربة مقنعة
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599): اثبات الحديث شبكة المهارات غير جيدة،并 باستخدام معايير العيار الحل
