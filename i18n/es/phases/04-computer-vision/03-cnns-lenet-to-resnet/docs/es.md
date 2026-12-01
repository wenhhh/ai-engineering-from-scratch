# 卷积神经网络: desde LeNet hasta ResNet(CNNs  LeNet a ResNet)

> En los últimos tres años, cada una de las principales cadenas de televisión de CNN ha sido una nueva idea en la misma forma de crear y desarrollar estas ideas.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 理 LeNet-5 -> AlexNet -> VGG -> Inception -> Arquitectura de ResNet, decir fuera de cada familia contribución de la nueva idea
- En PyTorch implementar LeNet-5、VGG 风格模块 y ResNet BasicBlock, cada implementación no excede de 40 行
- Explicar por qué las redes de 1.000 niveles que no pueden entrenarse se convierten en las mejores redes de nivel
- 阅读现代骨干网络(ResNet-18、ResNet-50), en la que se puede ver la fuente de la información, antes de que se pueda prever la salida de la información, la forma, el sentido y la cantidad de datos.

## 问题(El problema)

En 2011, la mejor tasa de precisión de ImageNet fue de 74% en 2012 y de 85% en 2015, no hay nuevos datos ni GPU de nueva generación, estos avances provienen de la idea de la estructura. Los ingenieros de la visión deben saber de dónde proviene cada idea, porque en 2026 se entregarán cada red de producción, son reajustes de estos componentes, y estas ideas siguen en movimiento:

按顺序研究这些网络也可以避免一个常见错误:明明 LeNet 规模的网络就能解决问题,但直接选择最大的模型――MNIST no necesita ResNet――了解每个家庭的规模扩展曲线,才能知道应选择哪个位置在曲线――

## 概念(El concepto)

### 改变视觉的四个想法(Las cuatro ideas que cambiaron la visión)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

En el campo de la visión clásica, no hay otros avances que puedan compararse con este cuatro cruces.

### LeNet-5 (en 1998)

El identificador digital de Yann LeCun, con unos 60.000 parámetros, dos volúmenes de módulos de acumulación, dos niveles de conexión completa y tanh activ, estableció todos los modelos de CNN:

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

Hoy se conoce como la estructura de CNN, es decir, el volúmenes y las subtilizaciones, el último de los siguientes pequeños segmentos, que son en esencia el aumento de la cantidad de niveles, el aumento de la vía y la mejora de la función de activación LeNet.

### AlexNet (en inglés)

Tres cambios han llevado a ImageNet a un gran avance:

1. ¿Qué es eso?**修正线性单元（Rectified Linear Unit，ReLU）**替代 tanh――梯度不再消失, entrenamiento acelerar 六倍──
2. En todo el conexión**随机失活（Dropout）**La normalización no es más un simple arte, sino una red.
3. **深度和宽度**❖ Cinco volúmenes de capa de conexión ❖ Tres niveles de conexión ❖ 6.000.000 parámetros, el modelo se divide en dos GPUs ❖

论文图 2 仍将 GPU 拆分成两条并行流―― Esta并行 es una medida de respuesta bajo la limitación de hardware, y no una estructura, pero las tres ideas anteriores todavía existen en cada modelo que uses―.

### VGG(2014)

La pregunta que VGG plantea es: ¿Qué pasaría si solo usas 3x3 rolls, y continuas creciendo en la red?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

Dos 3x3 volúmenes con un 5x5 volúmenes observar la misma 5x5 输入区域, pero los parámetros son menores($2 \cdot 9 \cdot C^2 = 18C^2$En comparación$25 \cdot C^2$), en medio de un ReLU. VGG va a desarrollar esta observación para la estructura completa. Sólo repite un modulo de diseño simple, para que sea un referente de la estructura posterior.

El precio es 1.38 mil millones de parámetros, el entrenamiento es lento, la venta es alta.

### Iniciación(2014,同年)

Para que se utilice más volumen de datos, Google responde: todo lo grande se utiliza, y se ejecuta.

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

Cada uno de ellos tiene un largo: 1x1  mixto, 3x3  capturar estructuras de la zona, 5x5  capturar un patrón más grande, piquetear, moverse y moverse.

### 退化问题 (problema de degradación)

Hasta 2015, VGG-19 能工作, VGG-32 却不行──深度原本应有帮助,但超过20层后, entrenamiento y prueba pérdida fueron alterados──这不是过拟,而是梯度经过每层时按乘法缩小,导致优化器无法找到有用权重──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

VGG en 19 niveles puede trabajar, debido a la normalización de lote de la misma temporada, que permite que el valor de activación se mantenga en una escala razonable.

### ResNet (en inglés)

He, Zhang, Ren, Sun propuso una modificación, resolvió estos problemas:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`Significa que esta capa siempre puede pasar.`F(x)`变为零来选择什么都不做―― ahora, 1.000 niveles de ResNet, lo peor no será peor que una red de una sola capa, porque cada módulo adicional tiene un camino de salida simple.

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

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): dos 3x3 卷积, saltar en conexión跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152): 1x1 降维、3x3 中间处理、1x1 升维, saltar en contacto transversal 三者──通道数高时成本更低──

Cuando el salto de conexión necesita atravesar la siguiente forma de uso, el paso = 2 y el paso = 2 se sustituyen por un paso = 1 x 1 en forma de paso.

### 残差为何不仅影响视觉 (por qué los residuos importan más allá de la visión)

Esta idea en realidad no es sólo acerca de la clasificación de imágenes, sino de transformar la red profunda de la que sólo puede pedir la escala de sobrevivencia en un instrumento de ingeniería fiable y extensible. En la siguiente etapa, cada transformador que leerás, cada módulo utiliza la misma conexión de salto.

```figure
pooling
```

## 动手实现(Construirlo)

### Paso 1: LeNet-5

Un ajuste moderno único, en uso en el mundo, es el siguiente:`nn.CrossEntropyLoss`, y no original alta conexión.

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

预期输出:`output: torch.Size([1, 10])`¿Qué es esto?`params: 61,706` Éste es el inicio de la completa clasificación digital de la moderna visión

### Se trata de un proyecto de investigación que se desarrolla en el sector de la energía.

Un módulo replicable: dos 3x3 卷积、ReLU、批归归归化和最大池化──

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

Para la entrada de CIFAR, se utilizan tres módulos VGG, reajuste de la adaptación y una capa lineal, con unos 290.000 parámetros, suficientes para procesar CIFAR-10.

### Paso 3: Un bloque básico de ResNet)

Modulos de construcción centrales de ResNet-18 y ResNet-34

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

卷积层 configuración `bias=False`Es la práctica de la combinación de los grupos: los betaparámetros de la Bn han sido procesados y los extracontenidos sólo se perderán.`shortcut`Sólo se necesita un verdadero volumen cuando el paso o el número de canales cambia, de lo contrario no se hace ningún cambio de constante y similar.

### Paso 4: Una pequeña red de rescate)

堆叠四组 BasicBlock, get能处理 CIFAR 尺寸输入的ResNet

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

Cuatro grupos, cada grupo dos módulos. El segundo, tres, cuatro grupos de uso inicial de la escala 2, cada uno de los modelos de uso de la escala duplicará el número de canales, aproximadamente 280 millones de parámetros.

### Paso 5: Comparar la eficiencia entre parámetros y características)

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

Tres modelos, tres tiempos, tres niveles de parámetros, después de varias sesiones de entrenamiento, el CIFAR-10 tiene una tasa de precisión de aproximadamente:

## 实际应用(Use It)

`torchvision.models` proporcionar la versión de entrenamiento previo de todos los modelos anteriores.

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

ResNet-18 tiene 1.170 millones de parámetros, VGG-16 tiene 1.38 mil millones, ambos de ImageNet 首选准确率 (Top-1 precisión) similar, entre otros 69.8% y 71.6%──残差连接带来了12倍参数效率提升──因此, ResNet 变体从2016一直主导到2021年 ViT出发,而且仍然主导在计算有限的实际部署──

迁移学习 (transfer learning) siempre se utiliza el mismo método:

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

Sólo necesitas tres líneas, tienes una decima clase de CIFAR, reingresó en la formación de ImageNet para poner en marcha el cambio de caracteres.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-backbone-selector.md`Según las tareas, el tamaño del conjunto de datos y el presupuesto de cálculo seleccionar para CNN Familia (LeNet/VGG/ResNet/MobileNet/ConvNeXt)
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块,标记跳跳连接错误的技能, incluida la falta de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de reglas de

## 练习(Ejercicios)

1. **（简单）**手工逐层计算 `TinyResNet`La cantidad de elementos, con`sum(p.numel() for p in net.parameters())`Comparación: ¿La mayor parte del presupuesto de los parámetros se gasta en volúmenes?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), con él construido para CIFAR's ResNet-50 风格网络──与`TinyResNet`Comparar con la cantidad de parámetros.
3. **（困难）**Desde`BasicBlock`En el CIFAR-10 se realizan 34 módulos de red ordinaria y 34 módulos de red resenada, cada uno de ellos se realiza 10 veces.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385)ResNet 论文, cada uno de ellos vale la pena ser estudiado
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556):VGG 论文, todavía se entiende por qué utilizar 3x3 es la mejor referencia
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)El artículo de AlexNet, Terminando el trabajo de la revista
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842)La idea de la máquina de transformador de imágenes todavía aparece en el
