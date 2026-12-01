# 卷积神经网络:从LeNet到ResNet(CNN LeNet到ResNet)

> 过去三十年中,每一个主要的CNN都在增加一个新的想法,

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 理 LeNet-5 -> AlexNet -> VGG -> 创始 -> ResNet的架构谱系,说出每个家庭贡献的核心新想法
- 在 PyTorch 中实现LeNet-5、VGG 风格模块和ResNet BasicBlock,每个实现不超过40行
- 解释残差连接为什么将无法训练的1000层网络变成达到最佳水平的网络
- 阅读现代骨干网络(ResNet-18、ResNet-50),在查看源码之前预测输出形状、感受野和参数

## 问题问题问题

2011年,最佳图像网 分类器前五准确率 (前五准确率) 约为74%.2012年,AlexNet 达到85%――2015年,ResNet 达到96%――没有新数据,也没有新一代的GPU,这些进步来自架构思想――视觉工程师必须知道每个想法来自哪个论文,因为你在2026年交付的每个生产骨干网络,都是这些部分的重组,这些思想仍然在迁移:分组卷积从CNN走向变压器,残差从ResNet走向所有大语言模型(大语言模型,LLM),批量归结也现在出现在扩散模型中.

按照顺序研究这些网络也可以避免一个常见错误:明确 LeNet 规模的网络就能解决问题,但直接选择最大的模型――MNIST 不需要 ResNet――了解每个家庭的规模扩展曲线,才能知道应选择曲线上的位置――

## 概念:概念

### 改变视觉的四个想法 (四个改变视觉的想法)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

在经典视觉领域,没有其他进步可以与这四次跨越相比.

### 网-5号 (1998年)

·莱昆的数字识别器,约有60,000个参数.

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

今天被称为CNN的结构,即卷积与下采样交换,最后一个小分类头,本质上是增加层次数,加宽通道并改进激活函数后的LeNet.

### 亚历克斯网 (AlexNet) 2012年

两项改变共同带来了ImageNet的突破:

1. 用**修正线性单元（Rectified Linear Unit，ReLU）**替代,梯度不再消失,训练加速六倍.
2. 在全连接中使用**随机失活（Dropout）**正则化不再只是技巧,而是成为网络层面.
3. **深度和宽度**五个卷积层,三个全连接层,6,000万参数,模型分为两张GPU上训练.

论文图 2 仍将GPU分成两条并行流――这种并行是硬件限制下的应对措施,而不是架构洞见,但上述三个想法仍然存在于你使用的每个模型中――

### 美国

如果只用3x3卷积,并不断加深网络,

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

两个3x3卷积和一个5x5卷积观察相同的5x5输入区域,但参数更少($2 \cdot 9 \cdot C^2 = 18C^2$对于$25 \cdot C^2$),中间还有一个 ReLU──VGG将这一观察发展为完整的架构──只重复一个模块的简洁设计,使它成为后续的架构的参考──

价格是138亿参数,训练缓慢,推理开销高.

### 成立2014年同年)

对于应该使用多大卷积核,谷歌的答案是:所有大小都用,并行运行.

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

各分支有长度:1x1 混合通道,3x3 捕捉局部纹理,5x5 捕捉较大的模式,池化提取平移不变特征──拼接让下层选择有用的分支──初始 v1 在每个分支内部使用1x1 卷积作为瓶,将参数控制在合理范围──

### 退化问题 (退化问题)

到2015年,VGG-19 能工作,VGG-32 却没有行驶. 深度原本应该有帮助,但超过20层后,训练和测试损失都变化了.

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

由于同期发布的批量归化,VGG在19层时能够工作.

### 其他信息

他,伦,孙提出了改变,解决了这些问题:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`这意味着这个层次总是可以通过.`F(x)`变为零来选择什么都不做.现在,1000层ResNet 最差也不会比单层网络差,因为每个额外模块都有一个简单的退出路径.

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

- **基本模块（BasicBlock）**两个3×3卷积,跳跃连接跨越二者――
- **瓶颈模块（Bottleneck）**通过数量高时成本更低――

当跳跃连接需要跨越下采样时,恒等路径被步骤=2的1x1卷积替代,以匹配形状.

### 残差为何不仅影响视觉 (为什么残留物在视觉之外重要)

这种想法实际上不仅仅是关于图像分类,而是把深层网络从只能祈祷梯度生存变成可靠的可扩展工程工具――下一阶段你将阅读的每个变压器,每个模块都使用完全相同的跳跃连接――没有ResNet,没有GPT――

```figure
pooling
```

## 动手实现(建立它)

### 第1步:LeNet-5

一个简单而忠于原始设计的LenNet:tanh 激活、平均池化──唯一的现代化调整,正在下游使用`nn.CrossEntropyLoss`没有原始高斯连接.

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

预期输出:`output: torch.Size([1, 10])`,我知道.`params: 61,706`这就是现代视觉的完整数字分类器的开端.

### 第2步:VGG 模块(第二步:VGG块)

一个可复制模块:两个3x3卷积、ReLU、批量归结和最大池化──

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

对于CIFAR尺寸的输入使用三个VGG模块,再接自适应池化和线性层,约29万参数,足以处理CIFAR-10──

### 第3步:ResNet 基本模块(步骤3:ResNet 基本区块)

据了解,该系统的核心构建模块是ResNet-18和ResNet-34的核心构建模块.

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

卷积层设置`bias=False`配合批量归纳的惯例:BN的beta参数已经处理偏置,额外保留卷积偏置只会浪费参数.`shortcut`只有在步幅或通道数量变化时需要真正的卷积,否则就是没有任何变化的恒等映射.

### 第4步:小型 ResNet(步骤4:一个小的 ResNet)

堆叠四组 BasicBlock,得到能处理CIFAR尺寸输入的ResNet.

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

两组,每组两个模块. 第二,三,四组开头使用步幅 2,每次采用将通道数量翻倍,约2.8亿参数.

### 第5步:比较参数与特征效率 (第5步:比较参数与特征效率)

让同样的输入通过三个网络,比较参数.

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

三个模型,三个时代,三个参数数级,几轮训练后,CIFAR-10准确率大致为:LeNet 60%,MiniVGG 89%,TinyResNet 93%.

## 实际应用 (使用它)

`torchvision.models`提供上述所有模型的预训练版本.不同家庭使用相同的调用签名,这是骨干网络抽象的意义.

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

雷斯网-18有1.170万参数,VGG-16有1.38亿,两者ImageNet首选准确率 (Top-1准确率) 接近,分别为69.8%和71.6%──残差连接带来了12倍参数效率提升──因此,雷斯网变体从2016年一直主导到2021年ViT出现,并且仍然占据了计算限制实际部署的主导地位──

迁移学习 (转移学习) 的配方始终相同:加载预训练模型、结骨干网络、替换分类头──

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

只有三行,你就得到了一个10级的CIFAR分类器,继承了ImagenNet训练,

## 交付成果(发送它)

本课产出:

- `outputs/prompt-backbone-selector.md`根据任务,数据集规模和计算预算选择合适 CNN 家族 (LeNet/VGG/ResNet/MobileNet/ConvNeXt) 的提示词.
- `outputs/skill-residual-block-reviewer.md`读取 PyTorch 模块,标记跳跃连接错误技能,包括步幅变化时缺少捷径分支、捷径激活顺序,以及 BN 相对加法位置──

## 练习(练习)

1. **（简单）**手工逐层计算`TinyResNet`的参数,与`sum(p.numel() for p in net.parameters())`比较:大部分参数预算都在卷积,BN还是分类头上?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接),使用它构建用于CIFAR的ResNet-50风格网络──与`TinyResNet`比较参数量.
3. **（困难）**从`BasicBlock`中移除跳跃连接,在CIFAR-10上分别训练34个模块的普通网络和34个模块的ResNet,各训练10个轮次――绘制两种训练损失轮次随着变化的曲线――复现 他等图 1 的结果:普通深层网络收到的损失高于对应的浅层网络――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385)网论文,每张图都值得研究
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556)现在还在理解为什么使用3x3的最佳参考
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)亚历克斯网,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842)开始的第一版本,其中的并行波器思想仍然存在视觉变压器中
