# 卷积神经网络: از لنت به لنت ((CNNs  لنت به لنت)

> در سه دهه گذشته هر سی ان ان اصلی، به طور مرتب به یک ایده جدید اضافه شده است.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 理 LeNet-5 -> AlexNet -> VGG -> آغاز -> ساختار مجموعه ی ResNet, گفتار در هر خانواده سهم اصلی ایده های جدید
- در PyTorch پیاده سازی LeNet-5、VGG 风格模块 و ResNet BasicBlock، هر پیاده سازی بیش از 40 行 نیست
- توضیح راه حل های اتصال و راه حل شبکه های 1000 سطحی که نمی توانند آموزش داده شوند به شبکه های سطح بالا تبدیل می شوند
- 阅读现代骨干网络(ResNet-18、ResNet-50),在查看源码之前预测输出形状、感受野和参数

## 问题(مشکل)

در سال 2011، بهترین ImageNet 分类器前五准确率 (در رتبه 5 دقیق) حدود 74٪ بود. در سال 2012، AlexNet به 85٪ رسید. در سال 2015، ResNet به 96٪ رسید. بدون داده های جدید، همچنین هیچ نسل جدید GPU، این پیشرفت ها از ایده های ساختاری است. مهندسین تصویری باید بدانند که هر ایده از کدام مقاله است، زیرا در هر یک از تولیدات که در سال 2026 تحویل داده می شود، این بخش ها را دوباره ترکیب می کند و این ایده ها هنوز در حال انتقال هستند: تقسیم بندی حجم از CNN به Transformer،残差 از ResNet به تمام مدل های بزرگ زبان است.

按照 ترتیب مطالعه این شبکه ها نیز می توانند یک اشتباه رایج را از بین ببرند: مشخص کردن که شبکه های بزرگ در مقیاس LeNet می توانند مشکل را حل کنند، اما مستقیماً با استفاده از بزرگترین مدل ها انتخاب می شوند.

## مفهوم

### 改变视觉的四个想法 (چاره ایده که چشم را تغییر داد)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

در زمینه ی دید کلاسیک، هیچ پیشرفت دیگری در مقایسه با این چهار مرحله وجود ندارد.

### لنت-5 (۱۹۹۸)

دستگاه شناسایی دیجیتال یان لکن، حدود ۶۰ هزار 参数٬ دو مولکول محور سازی٬ دو لایه کامل اتصال٬ و همچنین تانش فعال٬ تمام مدل های CNN را ایجاد کرد:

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

امروزه به عنوان ساختار CNN شناخته می شود، یعنی卷积与下采样交换، آخرین یک طبقه بندی کوچک بعدی، اساساً تعداد لایه های افزایش یافته است، مسیرهای گسترده و بهبود عملکرد فعال شده توسط LeNet است.

### آلیکس نت ((2012)

سه تغییر به همراه ایجاد انفجار ImageNet:

1. استفاده کرد**修正线性单元（Rectified Linear Unit，ReLU）**替代 tanh──梯度不再消失, آموزش سرعت شش برابر──
2. در کل ارتباط استفاده**随机失活（Dropout）**                                                                                                                                                                                                                                                              
3. **深度和宽度**❖ پنج لایه مجتمع٬ سه لایه کامل٬ ۶۰۰۰ میلیون پارامتر، مدل به دو GPU تقسیم می شود

论文图 2 仍然将GPU 拆分成两条并行流―― این并行是一种对应措施 تحت محدودیت سخت افزار، نه در چارچوب ساختار، اما سه ایده بالا هنوز در هر مدل مورد استفاده شما وجود دارد――

### VGG(2014)

سوال VGG این است که اگر فقط با استفاده از 3x3 卷积، و به طور مداوم به شبکه عمیق تر، چه اتفاقی می افتد؟

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

دو 3x3 卷积与一个 5x5 卷积观察相同的 5x5 输入区域,但参数较少($2 \cdot 9 \cdot C^2 = 18C^2$در مقابل$25 \cdot C^2$), در میان نیز یک ReLU.VGG این مشاهده را به یک ساختار کامل توسعه خواهد داد.

قیمت 1.38 میلیارد دلار است.

### آغاز ((2014,同年)

برای  باید با حجم زیادی استفاده شود، پاسخ گوگل این است: تمام کوچک ها استفاده می شوند، و کار می کنند.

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

هر شاخه دارای طول: ۱×۱  ترکیب مسیر ۳×۳  گرفتن ساختار محلی ۵×۵  گرفتن الگوی بزرگتر،池化提取平移不变特征──拼接让下层选择有用的分支── آغاز v1 در هر شاخه داخلی استفاده از 1x1卷积作为瓶، خواهد شد مقدار کنترل در محدوده منطقی──

### 退化问题 (مشكلة تخریب)

تا سال 2015، VGG-19 能工作, VGG-32 却不行――深度原本应该有帮助,但超过20层后,训练和测试损失都变化――这不是过拟,而是梯度经过每层时按乘法缩小,导致优化器无法找到有用的权重――

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

VGG در 19 لایه قادر به کار است، زیرا دسته بندی های منتشر شده در همان دوره (BATCH NORMALIZATION,BN) باعث می شود ارزش فعال سازی در مقیاس معقول باشد.

### [ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه ترجمه تر

اون زنگ رن آفتاب يه تغییر پيشنهاد کرد و اين سوالها رو حل کرد

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`یعنی این طبقه همیشه می تونه ازش عبور کنه`F(x)`变为零来选择什么都不做――现在,1,000层ResNet 最差也不会比单层网络差,因为每个额外模块都有一个简单的退出路径――有这个保证,优化器就能让每个模块发挥*一点*作用;这个作用叠加了100次,就达到最佳水平――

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

دو تا مدل مختلف در هر جا قابل مشاهده:

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): دو 3x3 卷积,跳跃连接跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152)::1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

وقتی که یک اتصال پرتاب نیاز به عبور زیر صورت دارد، مسیرهای یک به یک با شکل مناسب جایگزین می شوند.

### 残差为何不仅影响视觉 ((چرا باقیمانده ها فراتر از دید اهمیت دارند))

این ایده در واقع فقط در مورد طبقه بندی تصاویر نیست، بلکه شبکه های عمیق را از یک ابزار مهندسی قابل اعتماد و قابل گسترش تبدیل می کند. در مرحله بعدی هر ترانسفورماتور که می خوانید، هر ماژول از یک اتصال کاملاً مشابه استفاده می کند.

```figure
pooling
```

## 动手实现(بنیادش کنید)

### 第1 步: لنت-5

یک اصلاح مدرن ساده و وفادار به طراحی اصلی LeNet:tanh 激活、平均池化── تنها اصلاح مدرن در زیر استفاده است`nn.CrossEntropyLoss`، و نه با اون ارتباطات اولي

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

预期输出:`output: torch.Size([1, 10])``params: 61,706` این همان آغاز کامل دسته بندی های دیجیتال مدرن است

### 第2 步:VGG 模块( مرحله 2: یک بلوک VGG)

یک ماژول قابل استفاده: دو 3x3 卷积、ReLU、批归归归化和最大池化──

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

برای ورودی اندازه CIFAR از سه مدل VGG استفاده می شود، که به صورت خودکار و یک لایه خطی، حدود 290.000 پارامتر، برای پردازش CIFAR-10 به اندازه کافی است.

### 第3 步:ResNet 基本模块( مرحله 3: یک بلاک اساسی ResNet)

Module ساخت هسته ای ResNet-18 و ResNet-34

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

卷积层 تنظیم `bias=False`این یک عادت با همگام شدن دسته بندی است: پتانسیل های بتا BN قبلاً به جای گذاشته شده اند، پس انداز اضافی صرفاً به ضایع می شود.`shortcut`فقط در طول قدم یا تعداد مسیرها تغییر می کند که نیاز به حجم واقعی دارد، در غیر این صورت هیچ تغییراتی در نقشه برداری انجام نمی شود.

### 第4 步:小型 ResNet( مرحله 4: یک ResNet کوچک)

堆叠四组 BasicBlock،得到能处理 CIFAR اندازه输入的ResNet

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

چهار گروه، هر گروه دو ماژول. دوم، سه، چهار گروه آغاز استفاده از مرحله 2، هر زمان زیر استفاده تعداد مسیرها دو برابر خواهد شد، حدود 280 میلیون پارامنت.

### 第5 步: مقایسه پارامتر با ویژگی های بهره وری (پای 5: مقایسه بهره وری از پارامتر به ویژگی)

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

سه مدل، سه زمان، سه درجه عددی... بعد از چند دوره تمرین، CIFAR-10 准确率大致为:LeNet 60%

## 实际应用(استفاده کنید)

`torchvision.models`提供 پیش تر آموزش نسخه از تمام مدل های بالا. خانواده های مختلف با استفاده از یک امضا مشابه استفاده می کنند. این دقیقاً معنای استخوان شبکه است.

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

ResNet-18 دارای 1.170 میلیون پارامتر، VGG-16 دارای 1.38 میلیارد، از هر دو ImageNet 首选准确率 (در درجه اول دقت) نزدیک، به طور جداگانه 69.8% و 71.6% بود.

迁移学习 (تعلم انتقال) همیشه یکسانی است: 加载预训模型、结骨干网络、替换分类头──

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

فقط به سه خط نياز داريم، تو يه دسته دسته سيفر رو پيدا کردي، و به صورت صورتي به آموزش اينترنت تبديل شده بودي.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-backbone-selector.md`در این بخش، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش از از از از جمله در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش از از از از از از از از جمله در بخش های مختلف، در بخش های مختلف، در بخش های مختلف، در بخش از از از از از از از از از از از از از از از از از از از از از از از جمله، در بخش های مختلف، از از از از از از جمله، در بخش های مختلف، از از از از از از از جمله، از از از جمله، از جمله، از جمله، از جمله، از جمله، از جمله:
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块,标记跳连错的技能,包括步幅变化时缺少捷径分支、捷径激活顺序,以及 BN 相对加法的位置──

## تمرینات

1. **（简单）**手工 طبقه به طبقه محاسبه`TinyResNet`                `sum(p.numel() for p in net.parameters())`مقایسه: بیشتر بودجه پارامتر ها در حجم و یا در درجه بندی است؟
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), با استفاده از آن برای ساخت برای CIFAR ResNet-50 风格网络──与`TinyResNet`مقایسه با مقدار...
3. **（困难）**از`BasicBlock`در CIFAR-10 بالا به طور جداگانه آموزش 34 模块的普通网络 و 34 模块的ResNet، هر آموزش 10 个轮次――绘制 دو تمرین از دست دادن轮轮轮随着变化的曲线――复现 He 等人图 1 نتایج: 普通深层网络收获的损失高于对应的浅层网络――

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385):ResNet 论文,每张图都值得研究
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556): مقاله VGG 文, هنوز درک می کنم چرا با استفاده از 3x3 بهترین مرجع است
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html):AlexNet,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842): آغاز v1، از جمله افکار در حال حاضر در بینبرداری در بین
