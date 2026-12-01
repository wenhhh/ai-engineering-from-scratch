# 卷积神经网络: من لينت إلى ريزنت(CNNs  لينت إلى ريزنت)

> في كل قناة رئيسية خلال العقد الثلاثين الماضي، تم إضافة فكرة جديدة على نفس التركيبة غير الحيوية.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 理 LeNet-5 -> AlexNet -> VGG -> إنشاء -> سلسلة بنية ResNet, يقولون عن كل عائلة
- في PyTorch تنفيذ LeNet-5、VGG 风格模块 و ResNet BasicBlock، كل تنفيذ لا يزيد عن 40 行
-  شرح الارتباطات المتبقية لماذا يمكن أن تكون شبكة 1000 مستوى غير قادرة على التدريب لتصبح شبكة تتمتع بالمنحدر الأفضل
- 阅读现代骨干网络(ResNet-18、ResNet-50),在查看源码之前预测输出形状、感受野和参数

## مشكلة (المشكلة)

في عام 2011، أفضل ImageNet 分类器前五准确率(Top-5 دقة) حوالي 74%♦ في عام 2012، AlexNet 达到 85%♦ في عام 2015، ResNet 达到 96%♦ لا يوجد بيانات جديدة، ولا يوجد جي بي يو جديد، هذه التقدمات تأتي من الفكر الإطارية♦ فيديو المهندسين يجب أن يعرف كل فكرة من أي مقالة، لأن كل شبكة هيكلية إنتاجية ستسلم في عام 2026، هي إعادة تجميع هذه القطع، وتلك الأفكار لا تزال تنتقل:

按顺序研究这些网络还可以避免一个常见错误:明明 LeNet 规模的网络就能解决问题,但直接选择最大的模型――MNIST 不需要 ResNet――了解每个家庭的规模扩展曲线,才能知道应选择哪个位置在曲线――

## مفهوم (المفهوم)

### تغيير الرؤية أربعة أفكار

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

في مجال الرؤية الكلاسيكية، لا يوجد تقدم آخر يمكن مقارنة مع هذه المرحلة الأربعة.

### (لينيت-5)

جهاز تعريف الرقمية ليان ليكون، حوالي 60,000 个参数──2卷积池化模块、2全连接层,以及 tanh 激活──، يُقيم جميع نماذج CNN 继承:

```
输入 (1, 32, 32)
  卷积 5x5 -> (6, 28, 28)
  平均池化 2x2 -> (6, 14, 14)
  卷积 5x5 -> (16, 10, 10)
  平均池化 2x2 -> (16, 5, 5)
  展平 -> 400
  全连接 -> 120
  全连接 -> 84
  全连接 -> 10
```

يُعرف اليوم بهيكل CNN، أي التحول إلى النمط التالي، والآخر إلى قسم صغير، وهو في الأساس هو زيادة عدد الطبقات، والانضمام إلى المجال وتحسين وظيفة التفعيل.

### أليكسنيت ((2012)

ثلاثة تحركات جنب مع إطلاق ImageNet:

1. استخدام**修正线性单元（Rectified Linear Unit，ReLU）**替代 tanh──梯度不再消失, تدريب تسريع 六倍──
2. في جميع الاتصالات استخدام**随机失活（Dropout）**القانونية لم تعد مجرد مهارات، بل أصبحت على مستوى شبكة‬
3. **深度和宽度**خمسة طبقات مجملة ثلاثة طبقات كاملة 6000 مليون خيارات، تمزق النموذج إلى 2 GPU

论文图 2 仍将GPU 拆分图成两条并行流―― هذه并行是应对措施 تحت الحد الأجهزة، وليس في البنية الأساسية، ولكن الأفكار الثلاثة المذكورة أعلاه لا تزال موجودة في كل نموذج تستخدمها.

### (VGG(2014)

السؤال الذي طرحه VGG هو: إذا استخدم 3x3 فقط، وتزداد عمق الشبكة، ماذا سيحدث؟

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

ثلاثة 3x3 卷积 مع واحد 5x5 卷积观察 نفس 5x5 输入区域, ولكن العنصر أقل$2 \cdot 9 \cdot C^2 = 18C^2$بالمقارنة$25 \cdot C^2$), في المنتصف هناك أيضاً رئولو.

代价是1.38 مليار参数 训练缓慢 推理开销高

### بداية ((2014,同年)

بالنسبة لـ ينبغي استخدام الكثير من الحجم النووي، فإن إجابة جوجل هي:

```mermaid
flowchart LR
    IN["输入特征图"] --> A["1x1 卷积"]
    IN --> B["3x3 卷积"]
    IN --> C["5x5 卷积"]
    IN --> D["3x3 最大池化"]
    A --> CAT["沿通道轴<br/>拼接"]
    B --> CAT
    C --> CAT
    D --> CAT
    CAT --> OUT["下一模块"]

    style IN fill:#dbeafe,stroke:#2563eb
    style CAT fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

مختلف الفروع لديها ما يخصها: 1 × 1  خليط الممرات ، 3 × 3  التقاط التركيبات المحلية ، 5 × 5  التقاط أكثر نمطا ،池化提取平移不变特征──拼接让下层选择有用的分支──ابتدائية v1 في كل فروع داخل استخدام 1 × 1 卷积作为瓶 ، ستحكم العنصرات في نطاق معقول──

### 退化问题 (مشكلة التدهور)

بحلول عام 2015، فإن VGG-19 能工作، VGG-32 却不行──深度原本应该有帮助,但超过 20 طبقة، التدريب والاختبار الخسائر تغيرت تماما── هذا ليس مبالغ فيه، بل التدريج عبر كل طبقة في تناقص مع ضربات، مما أدى إلى عدم وجود الوزن المفيد للجهاز المتحقق──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

يمكن أن تعمل VGG في 19 مستوى، لأن الإعادة التأهيل المطبوعة في نفس الفترة (BATCH NORMALIZATION,BN) يجعل قيمة التفعيل تبقى على مقياس معقول.

### (ريسنت)

لقد اقترح (هانغ ران) تحويلات، وحل هذه المشاكل:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`يعني أن هذه الطبقة يمكن أن تمر بها دائما`F(x)`变为零来选择什么都不做――现在,1,000层ResNet 最差也不会比单层网络更差,因为 كل وحدات إضافية لديها طريق خروج بسيط.

```mermaid
flowchart LR
    X["输入 x"] --> F["F(x)<br/>卷积 + BN + ReLU<br/>卷积 + BN"]
    X -.->|恒等跳跃连接| PLUS(["+"])
    F --> PLUS
    PLUS --> RELU["ReLU"]
    RELU --> OUT["y"]

    style X fill:#dbeafe,stroke:#2563eb
    style PLUS fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

两种模块变体可见:

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): اثنين 3x3 卷积,跳跃连接跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152): 1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

عندما يُريد القفز للصلة عبر القطع التالية، يتم تغيير مسار القطع التالية على القطع التالية.

### 残差为何不仅影响视觉 ((لماذا المهمة البقايا خارج الرؤية)

هذه الفكرة في الواقع ليست مجرد عن تصنيف الصور، ولكن جعل شبكة عميقة من فقط يمكن أن تدعو إلى البقاء على قيد الحياة إلى أداة هندسية موثوقة قابل للتوسع.

```figure
pooling
```

## 动手实现(بنيها)

### 第 1 步: لينيت-5

واحد محدد وفقاً للتصميم الأصلي.`nn.CrossEntropyLoss`، وليس من الاصطناع الاولى

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class LeNet5(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 6, kernel_size=5)
        self.conv2 = nn.Conv2d(6, 16, kernel_size=5)
        self.pool = nn.AvgPool2d(2)
        self.fc1 = nn.Linear(16 * 5 * 5, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = self.pool(torch.tanh(self.conv1(x)))
        x = self.pool(torch.tanh(self.conv2(x)))
        x = torch.flatten(x, 1)
        x = torch.tanh(self.fc1(x))
        x = torch.tanh(self.fc2(x))
        return self.fc3(x)

net = LeNet5()
x = torch.randn(1, 1, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

预期输出:`output: torch.Size([1, 10])`.`params: 61,706` هذا هو افتتاح كامل القطع الرقمية في مجال الرؤية الحديثة

### 第2 步:VGG 模块(خطوة 2: كتلة VGG)

واحد قابل للعمل: اثنين 3 × 3 卷积、ReLU、批归归归归归归归归归归归最大池归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
class VGGBlock(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm2d(out_c)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        return self.pool(x)

class MiniVGG(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stack = nn.Sequential(
            VGGBlock(3, 32),
            VGGBlock(32, 64),
            VGGBlock(64, 128),
        )
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(128, num_classes),
        )

    def forward(self, x):
        return self.head(self.stack(x))

net = MiniVGG()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

استخدام ثلاثة وحدات VGG للدخول في حجم CIFAR، وإعادة التواصل مع الحجم التكييفي وطبقة حيوية، حوالي 290.000 عنصر، بما يكفي لمعالجة CIFAR-10:

### 第 3 步:ResNet 基本模块(خطوة 3: ResNet BasicBlock)

كجزء من بناء الرأس من ResNet-18 و ResNet-34

```python
class BasicBlock(nn.Module):
    def __init__(self, in_c, out_c, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, stride=1, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_c)
        if stride != 1 or in_c != out_c:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_c, out_c, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_c),
            )
        else:
            self.shortcut = nn.Identity()

    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = out + self.shortcut(x)
        return F.relu(out)
```

卷积层设置 `bias=False`يُساعد على تطبيق عادة التجميع: تم معالجة الجوانب البيتا من البن، والحفاظ على الجوانب البديلة من الجوانب البديلة من البن سوف تُفقد الجوانب البديلة فقط.`shortcut`لا يوجد أي تغيير في التخطيطات أو التخطيطات.

### 第 4 步:小型 ResNet(خطوة 4: ResNet صغير)

堆叠四组 BasicBlock، get能处理 CIFAR 尺寸输入的ResNet

```python
class TinyResNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1, bias=False),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
        )
        self.layer1 = self._make_group(32, 32, num_blocks=2, stride=1)
        self.layer2 = self._make_group(32, 64, num_blocks=2, stride=2)
        self.layer3 = self._make_group(64, 128, num_blocks=2, stride=2)
        self.layer4 = self._make_group(128, 256, num_blocks=2, stride=2)
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(256, num_classes),
        )

    def _make_group(self, in_c, out_c, num_blocks, stride):
        blocks = [BasicBlock(in_c, out_c, stride=stride)]
        for _ in range(num_blocks - 1):
            blocks.append(BasicBlock(out_c, out_c, stride=1))
        return nn.Sequential(*blocks)

    def forward(self, x):
        x = self.stem(x)
        x = self.layer1(x)
        x = self.layer2(x)
        x = self.layer3(x)
        x = self.layer4(x)
        return self.head(x)

net = TinyResNet()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

أربعة أجزاء، كل مجموعة اثنين من المكونات.

### 第5 步: مقارنة العوامل مع خصائص الفعالية

让同样输入通过三个网络,比较参数――

```python
def summary(name, net, x):
    y = net(x)
    params = sum(p.numel() for p in net.parameters())
    print(f"{name:12s}  input {tuple(x.shape)} -> output {tuple(y.shape)}  params {params:>10,}")

x = torch.randn(1, 3, 32, 32)
summary("LeNet5",     LeNet5(),       torch.randn(1, 1, 32, 32))
summary("MiniVGG",    MiniVGG(),      x)
summary("TinyResNet", TinyResNet(),   x)
```

ثلاث نماذج  ثلاث عصور  ثلاث درجات كمية  بعد عدة دورات من التدريب، فإن معدل الاصلاحات في CIFAR-10 يبلغ حوالي 60% 

## 实际应用(استعمل ذلك)

`torchvision.models`提供前训练版本 of all models  مختلف العائلات استخدام نفس التوقيعات، وهذا هو بالضبط معنى استخراج شبكة العظام

```python
from torchvision.models import resnet18, ResNet18_Weights, vgg16, VGG16_Weights

r18 = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
r18.eval()

print(f"ResNet-18 params: {sum(p.numel() for p in r18.parameters()):,}")
print(r18.layer1[0])
print()

v16 = vgg16(weights=VGG16_Weights.IMAGENET1K_V1)
v16.eval()
print(f"VGG-16   params: {sum(p.numel() for p in v16.parameters()):,}")
```

كان هناك 1.170 مليون عنصر في ResNet-18، و VGG-16 1.38 مليار، وبالإضافة إلى ذلك، كان هناك 1.38 مليار عنصر في ImageNet 首选准确率 (Top-1 دقة) قريبة، بتقاسم 69.8% و 71.6%، وبالتالي، كان متغيرات ResNet غالبًا من عام 2016 إلى عام 2021 في ظهور ViT، وما زالت يهيمن على التنفيذ الفعلي للمحاسبات المحدودة.

迁移学习(تحويل التعلم) التركيب دائما نفسها:

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

فقط تحتاج إلى ثلاثة أوراق، أنت حصلت على 10 فئة CIFAR، تمتد على ImageNet لتدريب في إظهار التغيير.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-backbone-selector.md`: حسب المهام DATACET Scale and Kalkulation Budget Selection مناسبة CNN عائلة 
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块,标记跳跃连接错误的技能,包括步幅变化时缺少捷径分支、捷径激活顺序,以及 BN 相对加法的位置──

## 练习(تمارين)

1. **（简单）**手工 طبقة حساب`TinyResNet`               `sum(p.numel() for p in net.parameters())`مقارنة: هل أغلب الميزانية المفروضة على العناصر تمتد على المكونات؟
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), باستخدامها بنيت لـ CIFAR ResNet-50 风格网络──与`TinyResNet`مقارنة مع الحجم
3. **（困难）**من`BasicBlock`تم تحويل الانتقال إلى الانتقال إلى الانتقال، في CIFAR-10 على التفاصيل التدريب 34 模块 من普通网络 و 34 模块 من ResNet، كل تدريب 10 个轮次── رسم كل من تدريبات الخسارة في الجولة تتغير مع التغيرات الكوينات── تعديل 图 1 نتائج: 图 1  图:                                                                                                                                                                                                                 

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 骨干网络（Backbone） | “模型” | 产生特征图并将其送入任务头的卷积模块堆叠 |
| 残差连接（Residual connection） | “跳跃连接” | `y = F(x) + x`；让优化器通过将 F 设为零学到恒等映射，使任意深度可以训练 |
| 基本模块（BasicBlock） | “两个 3x3 卷积加跳跃连接” | ResNet-18/34 的模块：卷积、BN、ReLU、卷积、BN、相加、ReLU |
| 瓶颈模块（Bottleneck） | “1x1 降维、3x3、1x1 升维” | ResNet-50/101/152 的模块；3x3 在较窄通道上运行，因此通道数高时成本低 |
| 退化问题（Degradation problem） | “越深越差” | 超过约 20 个普通卷积层后，训练与测试误差都增大；靠残差连接而非更多数据解决 |
| 输入干层（Stem） | “第一层” | 将三通道输入转换为基础特征宽度的初始卷积；ImageNet 通常用 7x7、步幅 2，CIFAR 用 3x3、步幅 1 |
| 任务头（Head） | “分类器” | 最后一个骨干模块之后的层：自适应池化、展平、一个或多个线性层 |
| 迁移学习（Transfer learning） | “预训练权重” | 加载在 ImageNet 上训练的骨干网络，只针对当前任务微调任务头 |

## 延伸阅读(تعالي القراءة)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385): مقالات ResNet, كل صورة تستحق الدراسة
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556): مقال VGG 文, ما زالت تفهم لماذا استخدام 3x3 أفضل المرجح
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html): أليكس نت,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842):بدء v1، من بينها مشروعات الجهاز
