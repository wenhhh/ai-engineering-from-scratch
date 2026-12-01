# 迁移学习与微调(تحويل التعلم والتأقلم الدقيق)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物体部件──自己训练前,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 区分特征提取与微调,根据数据集规模,领域距离和计算预算选择合适方法
- تحميل التدريبات المسبقة للشبكة التابعة للشكلات، وتبديل الصفوف، لا يصل إلى 20 صف code فقط لتدريب المهام، الحصول على القاعدة المتاحة
- استخدام التفاوتات الكيميائية معدل التفريغ التدريجي، مما يجعل تحديثات الصفات العامة المبكرة أقل من الصفات الخاصة للمهمة في المرحلة الأخيرة
- التشخيص ثلاثة أنواع من المشكلة الشائعة: حل  نمط التعلم المرتفع يؤدي إلى التجوّل المميز، وانهيار الإحصائيات في مجموعة البيانات الصغيرة، فضلا عن النسيان الكارثي

## مشكلة (المشكلة)

في ImageNet على تدريب ResNet-50  يحتاج إلى 2000 GPU 小时── القليل من الفرق يمكن أن تدخل في كل مهمة التسليم هذا الميزانية── تقريبا جميع الفرق العملية التسليم، هي التدريب المسبق على شبكة العظم، بالإضافة إلى استخدام مئات أو آلاف المهام الخاصة بتدريب الصور الجديدة المهام‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

هذا ليس طريق سريع. أي من كشوفات CNN التي تم تدريبها على ImageNet، أولها من كشوفات الوحدات تتعلم الحافة وتشبه Gabor 波器. بعد ذلك، عدد قليل من الوحدات تتعلم التركيبات والخطط البسيطة، وقطع القطع المتوسطة تتعلم الأشياء، وأخيرا من الوحدات تتعلم تدريجياً تقترب من مجموعة من ImageNet 1000 فئة.

هناك ثلاث فئات من الأخطاء في الانتقال الصحيح: ارتفاع معدل التعلم يفسد خصائص التدريب المسبق، والإنتهاء من عدد كبير مما يجعل النموذج غير قادر على الحصول على معلومات كافية، وكذلك جعل إحصاءات تشغيل باتش نورم تتحرك نحو مجموعة صغيرة من البيانات التي لم تتعلم قط.

## مفهوم (المفهوم)

### خصائص التغيير والتحديد

طرق التدريب، يعتمد على مدى ثقتك في خصائص التدريب المسبق، وكذلك كمية البيانات الموجودة في اليد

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

 قرب ImageNet大致指包含物体内容的自然RGB 照片──医学CT 扫描、俯视卫星图像和显微图像属于远领域:

### 结为何有效 ((لماذا التجمد يعمل على الإطلاق)

لا تتميز خصائص ImageNet التي تعلمتها CNN بتصميم الفئة الفردية ، بل تتعلق بالخصائص الإحصائية للصورة الطبيعية: حافة ذات اتجاه محدد ، والتركيبات ، والنمط المقارن والشكل الأساسي. هذه الخصائص الإحصائية مستقرة في جميع المجالات البصرية تقريبًا.

### 差异化学习率 ((معدلات التعلم التمييزية)

解时, early level应比后期层训练慢慢. 早期层编码是需要保留的通用特征,后期层编码是需要大幅调整的任务专用结构.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

في PyTorch، هذا مجرد نقل إلى قائمة المعايير للمحفزات.

### مشكلة (المشكلة)

ن 层 حفظ في ImageNet 上计算的 `running_mean`和 `running_var`إذا كان توزيع الصور المفروضة مختلفاً ، مثل الضوء ، أو جهاز الاستشعار أو مساحة اللون مختلفة ، فإن هذه المواقع المفروضة غير صحيحة.

1. **让 BN 保持训练模式进行微调。**BN مع باقي الأجزاء مع تحديث عمليات الإحصاءات.
2. **将 BN 冻结在评估模式。**حافظ على ImageNet 统计量, فقط تدريب الوزن. عندما تكون المجموعة البيانية صغيرة إلى BN 移动平均会产生噪声, هذا هو الخيار الصحيح.
3. **用组归一化（GroupNorm）替换 BN。**完全 القضاء على المتوسط الحركي المشكلة  تستخدم عادة في كل GPU 

处理错误会使准确率下降 515%

### 任务头设计 (تصميم الرأس)

تُشكل المجموعة من 13 个线性层和可选的随机失活组成── كل مشعل رؤية 骨干都带有可替换默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

بالنسبة لمجموعة صغيرة من البيانات، فإن الطبقة السريعة عادة ما تكون كافية. عندما يتم توزيع المهام وتوزيع التدريب على العظام في وقت أبعد من ذلك، فإن زيادة الطبقة المخفية (الخطية -> ReLU -> الانسحاب -> الخطية) سوف تساعد.

### 逐层学习率衰减(تدهور LR على مستوى الطبقة)

现代微调 (BEiT、DINOv2、ViT-B 微调) هو نوع من التغيرات الأكثر سلاسة في معدل التعلم الكيميائي.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

عندما التدهور = 0.75 L = 12 ة محول 模块时, التعلم من المادة الأولى للقيام بالمهام `0.75^11 ≈ 0.04x` هذا بالنسبة لـ Transformer 微调比 CNN أكثر أهمية ؛CNN عادةً حسب الحد الأوّل

### 评估什么(ما الذي يجب تقييمه)

迁移学习需要跟踪两个值从零训练时不会记录:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**: 骨干结时任务头的准确率──这是下限──
- **微调后准确率（Fine-tuned accuracy）**: نفس النموذج من نهاية إلى نهاية التدريب بعد معدل الاصلاح.

إذا كان التغييرات التالية أقل من استخدام النتائج فقط خصائص التدريب المسبق، تشير إلى معدل التعلم أو BN هناك خطأ.

```figure
transfer-learning
```

## 动手实现(بنيها)

### 第 1 步:加载并检查预训练骨干(خطوة 1: تحميل العمود الفقري المسبق للتدريب وتفتيشه)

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

`ResNet18`هناك أربع مراحل`layer1..layer4`), هناك أيضاً`fc`任务头―― كل مشعل من هذه المجموعات

### 第2 步:特征提取,结全部参数并替换任务头(خطوة 2: استخراج الميزة  تجميد كل شيء، استبدال الرأس)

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

فقط`model.fc`يمكن تدريبها، العظام هو الخصائص النهائية

### 第3 步:差异化微调(الخطوة 3: التأثير التمييزي)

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

`decay=0.3`يظهر معدل التعلم في كل مرحلة 30% من المرحلة التالية.`fc`استخدام `base_lr`،`layer4`استخدام `0.3 * base_lr`،`conv1`استخدام `0.3^5 * base_lr ≈ 0.00243 * base_lr`يبدو أنه جيد جداً، لكن التجربة كانت فعالة

### 第 4 步: إدارة اللحظة (Norm)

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

كل دورة تبدأ`model.train()`بعد استخدامها.`model.train()`سوف تغير كل المودولات إلى وضع التدريب، هذه الوظيفة فقط على BN 层反向切换.

### 第 5 步:最小端到端微调循环(خطوة 5: حلقة تحسينية من نهاية إلى نهاية)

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

في CIFAR-10 على النحو المذكور أعلاه تدريبات التكوين خمس مرات، يمكن`ResNet18-IMAGENET1K_V1`من حوالي 70% من معدلات التحقق من الاختبار السريع إلى حوالي 93% من معدلات التحقق من الاختبار الصحي.

### 第 6 步:逐步解(خطوة 6: التجمد التدريجي)

من بعد، كل دورة من التفريغات تصل إلى مرحلة واحدة.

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

أول جولة من الموعد`start()`، كل دورة بدأت في استخدامها`unfreeze(epoch)`可训练参数集合每次改变,必须重建优化器,否则结参数仍保留缓存矩会干扰它

## 实际应用(استعمل ذلك)

عدد المهام العملية فقط`torchvision.models`علاوة على ذلك، عندما يواجه المجموعة المجهولة مشكلة لا يمكن حلها، فإن الآلية المعقدة المذكورة أعلاه هي المهمة.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

هناك نوعان من الانتاج المتبقي:

- `timm`提供大约800 预训视觉骨干,采用一致 API(`timm.create_model("resnet50", pretrained=True, num_classes=10)`◊ فوق مشعل رؤية 模型库范围的微调,通常都使用它──
- على المحول`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-fine-tune-planner.md`: وفقاً لجمعة المجموعة البيانية، فاصل المجال والمدفوعة الحسابية، في خصائص التقطيع والتقليص التدريجي والتحديد بين النهاية والنهاية.
- `outputs/skill-freeze-inspector.md`: إعطاء نموذج PyTorch ، تقرير ما هي العناصر التي يمكن تدريبها ، ما هي مستويات BatchNorm في وضع التقييم ، وكذلك ما إذا كان المحفز بالفعل يتقبل العناصر التي يمكن تدريبها مهاراتها.

## 练习(تمارين)

1. **（简单）**على نفس المجموعة المكونة من بيانات CIFAR،`ResNet18`تميز كمتبّر خطيّة (بصفة مختلفة) ومتابعة نموذجية كاملة.
2. **（中等）**فيتم إدخال خطأ:将 `base_lr = 1e-1`في مرحلة العظام، وليس في المهام.`discriminative_param_groups`辅助函数恢复──记录每阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集,例如 CheXpert-small、PatchCamelyon أو HAM10000, compare三种方式: (((a) ImageNet 预训结骨干加线性头; (((b) ImageNet 预训后端到微调; ((c) من التدريب الصفر── تقرير معدلات تحديد وتكلفة الحسابات الخاصة بها── المجموعة البيانية تصل إلى عدد كبير من الزمن، من التدريب الصفر تبدأ في المنافسة؟

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): مقياس مختلف المستويات من الخصائص المتنقلة
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)التفاوتات: معدل التعلم الكيميائي والتركيب الأصلي للتفاهم التدريجي، يمكن الانتقال مباشرة إلى الرؤية
- [timm 文档](https://huggingface.co/docs/timm): الحديثة بصرية العظام وتدريبها
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)لماذا هو مهم، وكيفية تقديم تقرير صحيح
