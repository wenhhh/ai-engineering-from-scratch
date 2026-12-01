# 卷积神经网络: de LeNet à ResNet(CNN  LeNet à ResNet)

> Au cours des trois dernières décennies, chaque CNN a été ajouté à la même formation de nouvelles idées.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 理 LeNet-5 -> AlexNet -> VGG -> Inception -> Le réseau résidentiel de l'architecture, explique chaque contribution de la famille
- Dans PyTorch, réaliser LeNet-5、VGG 风格模块 et ResNet BasicBlock, chaque réalisation ne dépasse pas 40 行
- Expliquer pourquoi un réseau de 1000 niveaux qui ne peut pas être entraîné devient un réseau de niveau optimal
- 阅读现代骨干网络(ResNet-18、ResNet-50), prévoir la sortie de la forme, le sens et le nombre de composants

## 问题(Le problème)

En 2011, le meilleur taux de précision de ImageNet (Top 5) est d'environ 74%[6]. En 2012, AlexNet atteint 85%[6]. En 2015, ResNet atteint 96%[6]. Pas de nouvelles données, pas de nouvelle génération de GPU, ces progrès proviennent de l'idée de structure[6]. Les ingénieurs visuels doivent savoir de quel article chaque idée vient, car chaque réseau de production livré en 2026 est une recombinaison de ces éléments, et ces idées sont toujours en mouvement:

按顺序研究这些网络还可以避免一个常见错误:明明 LeNet 规模网络就能解决问题,但直接选择最大的模型――MNIST 无需 ResNet――了解每个家庭规模扩展曲线,才能知道应选择曲线上的位置――

## 概念(Le concept)

### 改变视觉的四个想法(Les quatre idées qui ont changé la vision)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

Dans le domaine de la visualisation classique, il n'y a pas d'autres progrès comparables à ces quatre transitions.

### LeNet-5 (en 1998)

Le détecteur numérique de Yann LeCun, avec environ 60 000 paramètres, a créé deux modèles de recouvrement de contenu, deux couches complètes de connexion et un réseau de réception de contenu.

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

Aujourd'hui, la structure de CNN, appelée le volume et le sous-type, est la dernière à suivre une petite catégorie, qui est essentiellement un nombre de couches accrues, un large passage et une amélioration de la fonction activation LeNet.

### AlexNet (en 2012)

Trois changements ont contribué à la révolution d'ImageNet:

1. Avec**修正线性单元（Rectified Linear Unit，ReLU）**La température ne disparaît plus, l'entraînement s'accélère six fois.
2. Dans toute la connexion**随机失活（Dropout）**La régularisation n'est plus un simple technique, mais un réseau.
3. **深度和宽度**◊ 5 couches de couches ◊ 3 couches de couches ◊ 6 000 000 paramètres, le modèle est divisé en 2 GPUs

Le GPU est encore divisé en deux modèles. Ce modèle est un moyen de résoudre les problèmes de limitation de matériel, et non un système de conception.

### Le projet de loi de 2014

La question posée par le VGG est: si vous utilisez seulement 3x3 enveloppes, et que vous continuez à vous approfondir, que se passerait-il ?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

 Deux 3x3 卷积与一个 5x5 卷积观察相同的 5x5 输入区域,但参数较少($2 \cdot 9 \cdot C^2 = 18C^2$Pour le reste$25 \cdot C^2$), au milieu d'un autre ReLU. VGG va développer cette observation en une architecture complète.

Le prix est de 1,38 milliards de dollars.

### En 2014, il a été créé.

Pour ceux qui devraient utiliser beaucoup de volumes, Google répond:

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

Chaque branche a sa longueur: 1x1  mixed pathways, 3x3  capture de la structure de la zone, 5x5  capture de plus grand modèle, piquage 提取平移不变特征,拼接让下层选择有用的分支.

### 退化问题 (le problème de la dégradation)

En 2015, VGG-19 能工作, VGG-32 却不行──深度原本应有帮助,但超过20层后,训练和测试损失都变化──这不是过拟,而是梯度经过每层时按乘法缩小,导致优化器无法找到有用权重──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

La VGG est capable de fonctionner à 19 niveaux, car la normalisation de lotes publiée au cours de la même période permet à la valeur activée de rester à une échelle raisonnable.

### Réserve de données

Il a proposé un changement, il a résolu ces problèmes:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`Cela signifie que cette couche peut toujours être passée.`F(x)`变为零来选择什么都不做――现在, 1,000 Layer ResNet 最差也不会比单层网络更差,因为每个额外模块都有一个简单的退出路径――有这个保证,优化器就能让每个模块都发挥*一点*作用;这个作用叠加了100次,就达到最佳水平――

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

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): deux 3x3 卷积, saut connecté跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152): 1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

Lorsque le saut de connexion nécessite un passage à travers le bas de l'échantillon, le chemin est remplacé par un passage à travers le bas de l'échantillon.

### Pourquoi les résidus comptent au-delà de la vision)

Cette idée n'est pas en réalité seulement une question de classification d'images, mais de transformer le réseau profond de la simple survie de la gradience en un outil d'ingénierie fiable et extensible.

```figure
pooling
```

## 动手实现(Cachez-le)

### La première étape est le LeNet-5

Un référencement à l'original LeNet:tanh 激活、平均池化── unique référencement à l'aujourd'hui, est actuellement en cours d'utilisation `nn.CrossEntropyLoss`, et non pas le premier haut de la ligne.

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

预期输出:`output: torch.Size([1, 10])`- Je suis là.`params: 61,706`C'est le début de la classification numérique complète de la vidéo moderne.

### 第 2 步:VGG 模块(Étapes 2: Un bloc VGG)

Un module réutilisable: deux 3x3 卷积、ReLU、批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

Pour les entrées de taille CIFAR, trois modules VGG, re-connexion de l'auto-adaptation et une couche linéaire, environ 290.000 paramètres, suffisent à traiter CIFAR-10:

### 第 3 步:ResNet 基本模块(Étapes 3: Un bloc de base de ResNet)

Les modules de construction de base de ResNet-18 et ResNet-34 sont:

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

卷积层 réglage `bias=False`Il est également possible de modifier les paramètres de la phase B.B.`shortcut`Il n'y a pas de réelle convergence de la fréquence de changement de la longueur ou du nombre de passages, sinon il n'y a pas de changement de la fréquence de la projection.

### 第 4 步:Petit réseau de résistance

堆叠四组 BasicBlock, obtenir get能处理 CIFAR 尺寸输入的ResNet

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

Chaque module est composé de deux modules.

### 第5 étape: comparer les paramètres avec les caractéristiques de l'efficacité (étape 5: Comparer l'efficacité par paramètre à caractéristique)

让同样输入通过三个网络,比较参数──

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

Trois modèles, trois temps, trois classes de nombres de paramètres, après quelques séries de formation, le taux de précision de CIFAR-10 est approximativement:

## 实际应用(Utilisez-le)

`torchvision.models`提供前训练版本的所有模型. 提供前训练版本的所有模型. 提供前训练版本的所有模型.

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

ResNet-18 a 1,170 millions de paramètres, VGG-16 a 1,38 milliards, les deux images de ImageNet 首选准确率 (Top-1 accuracy) sont proches, respectivement de 69,8% et 71,6%── les décalages de connexion ont entraîné une amélioration de l'efficacité des paramètres de 12 fois. Ainsi, la variante ResNet a dominé la vitesse de la production de 2016 à 2021, et continue de dominer la déploiement réel de la vitesse limitée en calcul.

Le mode d'apprentissage de transfert est toujours le même:

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

Il vous suffit trois lignes, vous obtenez un CIFAR de classe 10, et vous avez suivi l'entraînement d'ImageNet pour mettre en place des expressions de changement.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-backbone-selector.md`Selon les tâches, la taille du groupe de données et le budget de calcul, choisir le CNN Family (LeNet/VGG/ResNet/MobileNet/ConvNeXt)
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块, marquer saut de connexion error de compétences, y compris la position du changement de pas de chemin lorsqu'il manque un détachement de chemin, ainsi que la position du BN par rapport à l'ajout de chemin.

## 练习(Les exercices)

1. **（简单）**Handwerk par étage`TinyResNet`Les données sont disponibles en ligne.`sum(p.numel() for p in net.parameters())`Comparer: la plupart des budgets de paramètres sont consacrés au volume, au niveau de la classe ?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), avec lequel il est construit pour le réseau ResNet-50 de CIFAR.`TinyResNet`Comparer avec les paramètres.
3. **（困难）**De `BasicBlock`Le CIFAR-10 a été développé en utilisant la résolution de la formation de la formation de base de la formation de base de la formation de base de base de la formation de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385):ResNet 论文, chaque image est à étudier
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556):VGG 论文, je comprends toujours pourquoi utiliser 3x3 comme référence
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)Le thème de la rédaction de l'article:
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842):Inception v1, dont les idées de l'équipement sont toujours présentes dans le cadre de la transformation visuelle
