# 卷积神经网络: LeNet'ten ResNet'e (CNN'ler)

> Son 30 yılda her büyük CNN, aynı vol积、非线性、下采样配方 üzerinde yeni bir fikir ekledi.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 理 LeNet-5 -> AlexNet -> VGG -> Başlangıç -> ResNet'in yapısal kökenli, her aile katkılarının temel yeni fikirlerini dile getirir
- PyTorch'te LeNet-5、VGG 风格模块 ve ResNet BasicBlock'ı gerçekleştirmek için, her gerçekleştirme 40'dan fazla değil
- 解释残差连接为什么能不能训练的1000层网络变成达到最佳水平网络
- 阅读现代骨干网络(ResNet-18、ResNet-50),在查看源码之前预测输出形状、感受野和参数

## 问题(Problem)

2011 yılında, en iyi ImageNet 分类器前五准确率 (Top-5 doğruluk) %74'e ulaştı. 2012 yılında, AlexNet %85'e ulaştı. 2015 yılında, ResNet %96'a ulaştı. Yeni veriler yok, yeni nesil GPU'lar da yok. Bu gelişmeler yapısal düşüncelerden geliyor. Görüş mühendisleri her fikri nereden geldiğini bilmeli. Çünkü 2026 yılında teslim edilen her üretim köken ağında, bu parçaların yeniden birleştirilmesi, bu fikirlerin hala taşındığı: bölgecikleri CNN'den Transformer'e doğru, ResNet'ten ayrıntılar tüm büyük dil modelleri için ResNet'ten ayrıntılar.

序列研究 these networks can also avoid a common mistake: Mıhtışık LeNet 规模 网络就能解决问题,而是直接选择最大的模型──MNIST 无需 ResNet──了解每个家庭的规模扩展曲线,才能知道应选择曲线上的位置──

## 概念(Konsep)

### 改变视觉的四个想法 (görüşü değiştiren dört fikir)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

Klasik görüntü alanında, bu dört geçişle karşılaştırıldığında başka bir gelişme yoktur.

### LeNet-5(1998)

Yann LeCun'un dijital tanımlayıcı, yaklaşık 60.000 个参数── iki devreler 池化模块、 iki tam bağlantı katmanı, yanı sıra tanh 激活── tüm CNN 继承模板ları oluşturdu:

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

Bugün CNN'in yapı olarak adlandırılan, yani devrim ve aşağı biçim değişimi, son olarak bir sonraki küçük sınıf başlığı, aslında katman sayısını arttırmak, genişletmek ve aktif fonksiyonları geliştirmek LeNet'in daha sonra oluşmaktadır.

### AlexNet(2012)

Üç değişim birlikte ImageNet'in açılışını getirdi:

1. Kullanıyorum.**修正线性单元（Rectified Linear Unit，ReLU）**替代 tanh──梯度不再消失,训练加速六倍──
2. Tüm bağlantılarda kullanımı**随机失活（Dropout）**                                                                                                                                                                                                                                                              
3. **深度和宽度**❖ Beş tane yuvarlak katman ❖ üç tane tam bağlantı katman ❖ 6.000.000 parametre, model iki GPU'ya bölünmüş.

论文图 2 仍然将 GPU 拆分成两条并行流――这种并行是硬件限制下的应对措施,而不是架构洞见,但上述三条的想法仍然存在你使用的每个模型中──

### 2014 yılı

VGG'nin sorduğu soru şu: Eğer sadece 3x3 卷积 ile sürekli derinleşen ağlar kullanılırsa, ne olur?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

 iki 3x3 卷积 ile bir 5x5 卷积观察 aynı 5x5 输入区域, ama参数 daha az($2 \cdot 9 \cdot C^2 = 18C^2$- Karşılaştır .$25 \cdot C^2$Bu gözlem, bir bütünleşmiş yapı olarak gelişecek. Sadece modülün basit tasarımını tekrarlayarak, sonraki yapıların referansına dönüştürülecek.

1.38 milyar parameter, yavaş bir eğitim, yüksek bir satış.

### Başlangıç(2014,同年)

                                                                                                                                                                                                                                                              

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

Her bir bölümün uzunluğu vardır: 1x1 混合通道,3x3 捕捉局部纹理,5x5 捕捉较大模式,池化提取平移不变特征──拼接让下层选择有用的分支──Inception v1 在每个分支内部使用 1x1 卷积作为瓶,将参数控制在合理范围内──

### 退化问题 (Bölümleme sorunu)

2015 yılına kadar, VGG-19 能工作, VGG-32 却不行──深度原本应有帮助,但超过20层后,训练和测试损失都变化──这不是过拟,而是梯度经过每层时按乘法缩小,导致优化器无法找到有用权重──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

VGG, aynı dönemde yayınlanan parti normallendirme nedeniyle 19 katman üzerinde çalışabilmektedir.

### ResNet (Yaprak 2015)

He, Zhang, Ren, Sun, bir değişiklik önerdi ve bu sorunları çözdü:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`Yani bu aşama her zaman geçebilir.`F(x)`变为零来选择什么都不做――现在,1,000层 ResNet 最差也不会比单层网络更差,因为每个额外模块都有一个简单的退出路径――------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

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

两种模块变体随处可见:

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): iki 3x3 卷积,跳跃连接跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152):1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

Çıkış bağlantısı geçmek için geçerli bir şekilde kullanılır.

### 残差为何不仅影响视觉 (çünkü kalıntılar görmenin ötesinde önemlidir)

Bu fikir aslında sadece resim sınıflandırması hakkında değil, derin seviyedeki ağları sadece dua edebilen bir derecede hayatta kalmak için güvenilir ve genişletilebilir bir mühendislik aracı haline getirmekle ilgilidir.

```figure
pooling
```

## 动手实现(Build It)

### 第 1 步:LeNet-5

Bir net ve orijinal tasarımına sadık olan LeNet:tanh 激活、平均池化──唯一的现代化调整,正在下游使用`nn.CrossEntropyLoss`...ve orijinal yüksek bağlantı değil.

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

预期输出:`output: torch.Size([1, 10])`- Evet.`params: 61,706`                                                                                                                                                                                                                                                              

### 第 2 步:VGG 模块(Adım 2: VGG bloğu)

Bir tekrarlanabilir modül: iki 3x3 卷积、ReLU、批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

CIFAR boyutları için giriş için üç VGG modülü kullanılır, yeniden uyumlu bir hücre ve bir liner katman, yaklaşık 290.000 parametre, CIFAR-10'u işleme için yeterli.

### 第 3 步:ResNet 基本模块(Adım 3: ResNet BasicBlock)

ResNet-18 ve ResNet-34'ün çekirdek yapı modülleri:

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

卷积层 ayarı `bias=False`Bu, bir grup birleştirme alışkanlığı ile birlikte:BN'nin beta parametri, bir grup birleştirme işleminde bulunur.`shortcut`Sadece adım boyutunda veya yol sayısında değişiklik olduğunda gerçek bir devreler gerektirir, yoksa herhangi bir değişim yapmaz.

### 第 4 步:小型 ResNet(Adım 4: Küçük bir ResNet)

BasicBlock'ı toplayıp CIFAR'ın ResNet'ini işleyebiliyoruz.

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

İki modülün bir kısmı, iki modülün bir kısmı.

### 第5 adım: parametre ile özellik verimliliğini karşılaştırın (Adım 5: Parametre ile özellik verimliliğini karşılaştırın)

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

Üç model, üç zaman, üç parametre sayısal sınıfı. Birkaç tur eğitimden sonra, CIFAR-10 doğruluk oranı yaklaşık olarak %60'dır.

## 实际应用(Use It)

`torchvision.models`提供上述所有模型的预训练版本──不同家族使用相同调用签名, işte bu köken ağının çekiminin anlamı──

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

ResNet-18'de 1.170.000.000 parametre, VGG-16'da 1.38 milyar, ikisi de ImageNet'in 首选准确率 (Top-1 doğruluk) 相近,分别为 69.8% 和 71.6%──残差连接带来了12倍参数效率提升──因此,ResNet 变体2016'den 2021'e kadar ViT'nin ortaya çıkışını yönetiyor ve hesaplama sınırlılıklarının gerçekte yerleştirilmesinde hâlâ hakimdir──

迁移学习 (Transfer learning) biçimi her zaman aynıdır:

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

Sadece üç tane yapman gerekiyor, ve bir CIFAR sınıfı var. ImageNet'in yeni bir karakterini öğrenmek için çalışıyorsun.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-backbone-selector.md`Görevlere göre, veriler ve bütçe seçeneği CNN ailesine göre, LeNet/VGG/ResNet/MobileNet/ConvNeXt)
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块,标记跳跃连接错误的技能,包括步幅变化时缺少捷径分支、捷径激活顺序,以及 BN对加法的位置──

## 练习(Eğitimler)

1. **（简单）**Handjob aşama aşama hesaplama`TinyResNet`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `sum(p.numel() for p in net.parameters())`Bireysel bütçenin büyük kısmı, bölümlerde veya sınıflarda mı geçiyor?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), CIFAR'ın ResNet-50 风格网络──与`TinyResNet`-Biraz daha fazla.
3. **（困难）**- Evet .`BasicBlock`CIFAR-10'da 34 modülün 普通 网络 ve 34 modülün ResNet'i oluşturan sıçrama bağlantılarını ortadan kaldırmak için, her bir modülün 10 sıralarını oluşturmak için, her bir modülün 普通 网络 ve 34 modülün ResNet'i oluşturmak için, her bir modülün  轮 kaybını oluşturmak için, her iki modülün  training loss loss loss 轮 rotation  曲线                                                                                                                                                                                                         

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385)ResNet'in çalışmaları, her bir resim incelemeye değer
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556):VGG 论文, neden 3x3  kullanıldığını hâlâ anlıyorum
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)AlexNet,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842):Inception v1, 波器思想 still appears in today's Visio Transformer 中
