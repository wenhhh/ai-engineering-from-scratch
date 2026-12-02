# 迁移学习与微调(تغییر یادگیری و تنظیم دقیق)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物体部件──自己训练前,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 区分特征提取与微调,根据 حجم مجموعه داده ها, فاصله حوزه ها و بودجه محاسبه انتخاب روش مناسب
- √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √
- استفاده از تفاوت های شیمیایی در سطح، باعث می شود که ویژگی های اولیه عمومی جدید تر از ویژگی های ویژه وظایف بعدی باشد
-  تشخیص سه نوع مشکل رایج: حل کردن نرخ یادگیری بیش از حد منجر به تغییر ویژگی ها، سقوط آمار BN در مجموعه داده های کوچک و فراموشی فاجعه آمیز

## 问题(مشکل)

در ImageNet آموزش ResNet-50  حدود 2000 GPU 小时 ⋅ کمی از تیم ها می توانند برای هر ماموریت تحویل این بودجه را صرف کنند ⋅ تقریباً تمام تیم ها در واقع تحویل داده می شوند، این ها شبکه استخوانی پیش تربیتی هستند، علاوه بر چند صد یا چند هزار وظیفه با عنوان جدید آموزش تصاویر تخصصی هستند.

این یک راه کوتاه نیست. هر یک از این کلوپ های در شبکه تصویر آموزش دیده CNN، اولین کلوپ های آن، هر یک از آن را به صورت یک دستگاه شبیه به Gabor یاد می گیرند. چند کلوپ بعدی، الگوهای یادگیری و الگوهای ساده، قسمت های یادگیری اشیاء، و آخرین کلوپ یادگیری به طور تدریجی به یک مجموعه از 1000 دسته ای از شبکه تصویر نزدیک می شوند. 90 درصد اولیه این سطح ساختار تقریباً می تواند به شکل اولیه به تصویرسازی پزشکی، آزمایش صنعتی، داده های ماهواره ای و سایر وظایف تصویری منتقل شود، زیرا حاشیه و اشکال طبیعی محدود هستند. 10 درصد نهایی تنها بخشی از کلاس های آموزشی واقعی شما هستند.

در حال انتقال صحیح سه دسته از خطا در انتظار شما هستند: نرخ یادگیری بیش از حد آسیب به ویژگی های پیشگیری، نتیجه گیری بیش از حد که باعث می شود مدل به اطلاعات کافی دست نیافت، و همچنین اجازه دادن به آمار کار BatchNorm به سمت یک مجموعه داده های کوچک که بقیه بخش های شبکه هرگز یاد نگرفته اند.

## مفهوم

### ویژگی های استخراج و تنظیم دقیق

دو نوع تمرین، بستگی به میزان اعتماد شما به ویژگی های تمرینات اولیه و همچنین مقدار داده های دست شما دارد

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

 نزدیک به ImageNet大致指包含物体内容的自然RGB 照片──医学CT 扫描、俯视卫星图像和微图像属于远领域: ویژگی ها هنوز هم مفید هستند، اما نیاز به ایجاد لایه های بیشتری برای تطابق──

### 结为何有效(چرا یخچال اصلاً کار می کند)

ویژگی های تصویری که CNN آموخته است، به طور خاص برای 1,000 دسته بندی طراحی نشده است، بلکه به ویژگی های آماری تصویر طبیعی: حاشیه، ساخت، مقایسه و شکل اساسی جهت خاصی اشاره می کند. این ویژگی های آماری تقریبا در تمام زمینه های بینایی است که می توان گفت. بنابراین، مدل آموزش تصویری فقط یک ویژگی جدید را اضافه می کند.

### 差异化学习率 (درآمدهای یادگیری تبعیض آمیز)

در زمان حل، مرحله اول باید از مرحله دوم آموزش کندتر باشد. مرحله اول کدگذاری ویژگی های عمومی نیاز به حفظ است. مرحله دوم کدگذاری نیاز به تنظیمات عمده در ساختار خاص وظایف است.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

در PyTorch، این فقط به یک مدل است.

### BatchNorm 问题(مشكلة BatchNorm)

BN 层 حفظ شده در ImageNet 上计算的 `running_mean`و`running_var`اگر تقسیم تصاویر وظایف متفاوت باشد، به عنوان مثال نور照、传感器 یا فضای رنگ متفاوت، این بخش های缓冲 نادرست هستند.

1. **让 BN 保持训练模式进行微调。**BN با بخش های دیگر با هم به تازگی انجام داده است.
2. **将 BN 冻结在评估模式。**نگه داشتن ImageNet 统计量, فقط آموزش权重.
3. **用组归一化（GroupNorm）替换 BN。**完全 از بین بردن مشکل حرکت متوسط ٬ معمولا برای هر GPU استفاده می شود ٬ دسته بندی های بسیار کوچک از آزمایش و تقسیم شبکه استخوان ٬٬

处理错误会使准确率下降 515%

### 任务头设计 (تصميم سر)

دسته بندی از 13 个线性层和可选随机失活组成── هر مشعل دید 骨干都带有可替换默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

برای مجموعه داده های کوچک، یک سطحی خطی معمولا کافی است. هنگامی که توزیع وظایف با توزیع آموزش استخوان از فاصله دورتر، افزایش سطحی پنهان شده خطی -> ReLU -> Droput -> Linear) کمک خواهد کرد.

### 逐层学习率衰减 (در سطح های مختلف کاهش LR)

现代微调 (BET, DINOv2, ViT-B 微调) یک نوع ساده تر از تفاوت های شیمیایی استفاده می شود.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

وقتی تجزیه = 0.75 L = 12 ترانسفورماتور 模块时, اولین模块                                                                                                                                                                                                                                                     `0.75^11 ≈ 0.04x` این برای ترانسفارمر 微调比CNN مهم تر است؛CNN معمولاً به ترتیب مراحل در گروه است.

### 评估什么(چرا ارزیابی کنیم)

迁移学习 نیاز به دنبال دو مقدار از صفر در تمرین ثبت نمی شود:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**:: 骨干结时任务头的准确率──这是下限──
- **微调后准确率（Fine-tuned accuracy）**: همان مدل از پایان تا پایان آموزش بعد از دقت نرخ.

اگر کمی از نتایج فقط از ویژگی های تمرینات قبلی استفاده شود، شرح یادگیری یا BN دارای خطا است.

```figure
transfer-learning
```

## 动手实现(بنیادش کنید)

### 第 1 步:加载并检查预训练骨干( مرحله 1: ستون فقرات پیش از آموزش را بارگذاری کنید و آن را بررسی کنید)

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

`ResNet18`چهار مرحله هست`layer1..layer4`), دیگر واردات و`fc`任务头―― هر مشعل دید 分类骨干 دارای ساختار مشابهی است――

### 第2 步:特征提取,结全部参数并替换任务头( مرحله 2: استخراج ویژگی  همه چیز را منجمد کنید، سر را جایگزین کنید)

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

فقط`model.fc`قابل آموزش، استخوان ها، ویژگی های انتخابی هستند.

### 第3 步:差异化微调( مرحله 3: تنظیم دقیق تبعیض)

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

`decay=0.3`نشان دادن میزان یادگیری هر مرحله 30 درصد از مرحله بعدی است.`fc`استفاده کنید`base_lr`،`layer4`استفاده کنید`0.3 * base_lr`،`conv1`استفاده کنید`0.3^5 * base_lr ≈ 0.00243 * base_lr`✿ به نظرم خیلی خوب بود، تجربه اش خوب بود

### 第4 步:处理BatchNorm( مرحله 4: دسته بندیBatchNorm)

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

هر نوبت شروعش می کنه`model.train()`بعد از استفاده از آن`model.train()`می شود تمام ماژول ها را به حالت آموزش تغییر داد، این تابع فقط برای BN 层 به سمت برعکس تغییر می کند.

### 第 5 步:最小端到端微调循环( مرحله 5: یک حلقه دقیق از پایان تا پایان)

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

در CIFAR-10 بالا طبق آموزش طرح بالا پنج دوره می توان`ResNet18-IMAGENET1K_V1`از حدود ۷۰ درصد نرخ دقت در کشف خطی صفر به حدود ۹۳ درصد افزایش یافته است.

### 第 6 步:逐步解( مرحله 6: تخفیف آهسته آهسته)

از پس به جلو، هر دور حل کردن یک مرحله از راه تنظیمات است.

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

اولین باری که میخوام استفاده کنم`start()`، هر دور شروع کردن زمان استفاده`unfreeze(epoch)`️ هر بار که مجموعه پارامتر ها تغییر می کند باید دوباره بهینه سازی را بسازد، در غیر این صورت 结参数 هنوز باقی مانده است که به آن آسیب می رساند

## 实际应用(استفاده کنید)

تعداد وظایف عملی فقط نیاز دارد`torchvision.models`در صورت مواجه شدن با مشکلاتی که تنظیمات خرده پوشی نمی توانند حل شوند، مکانیسم پیچیده تر که در بالا ذکر شده است مهم است.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

دو مرحله تولید متذکر انتخاب:

- `timm`提供约800 预训视觉骨干, با استفاده از API متفق`timm.create_model("resnet50", pretrained=True, num_classes=10)`)― از طریق نوروزشویی 模型库 دامنه 模型库范围 模型库范围的微调,通常都使用它──
- به سمت ترانسفورماتور`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-fine-tune-planner.md`: بر اساس حجم مجموعه داده ها٬ فاصله حوزه ها و بودجه محاسبه، در خصوصیت های انتخاب٬ تدریجی و در میان انتخاب،
- `outputs/skill-freeze-inspector.md`: به ماډل PyTorch مشخص کنید، گزارش کنید که کدام پارامتر ها قابل آموزش هستند، کدام لایه های BatchNorm در حال ارزیابی هستند و مهارت های اینکه آیا بهینه سازی کننده ها واقعاً پارامتر های قابل آموزش را دریافت می کنند.

## تمرینات

1. **（简单）**در همان مجموعه داده های CIFAR،`ResNet18`分别作为线性探测器 (结骨干) 和完整微调模型训练――并列报告两种准确率――解释什么样的差距说明特征迁移良好,什么样的差距说明迁移不好――
2. **（中等）**از نظر اشتباه:`base_lr = 1e-1`设在骨干阶段,而不是任务头――展示训练损失爆炸,再通过 `discriminative_param_groups`辅助函数恢复――记录每阶段开始发散的学习率――
3. **（困难）**选择医学成像数据集,例如CheXpert-small、PatchCamelyon یا HAM10000,比较三种方式:(a) ImageNet 预训结骨干加线性头;(b) ImageNet 预训后端到微调;(ج) از صفر训报告各自准确率和计算成本──数据集达到多大时,从零训开始具有竞争力?

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): مقادیر مختلف طبقه بندی ویژگی های قابل انتقال
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)تفاوت در نرخ یادگیری و ترکیب اولیه از مراحل حل و فصل، ایده ها می توانند به طور مستقیم به تصویر منتقل شوند
- [timm 文档](https://huggingface.co/docs/timm): عصری و آموزش های مدرن
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)چرا نرخ دقیقیت و چگونه گزارش درست
