# 卷积神经网络: de LeNet para ResNet(CNNs  LeNet para ResNet)

> Em cada grande CNN das últimas três décadas, todos os participantes foram adicionados a uma nova ideia na mesma forma.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 理 LeNet-5 -> AlexNet -> VGG -> Inception -> Estrutura da ResNet, dizendo que cada família contribui com uma nova ideia
- Em PyTorch implementar LeNet-5、VGG 风格模块 e ResNet BasicBlock, cada implementação não excede 40 行
- Explicar o que pode tornar uma rede de 1.000 níveis incapaz de treinar a melhor rede de nível
- 阅读现代骨干网络(ResNet-18、ResNet-50), en查看源码之前预测输出形状、感受野和参数

## 问题(O problema)

Em 2011, a melhor taxa de precisão da ImageNet foi de 74% em 2012, a AlexNet atingiu 85% em 2015, a ResNet atingiu 96% em 2011, sem novos dados, sem GPUs de nova geração, esses avanços são de ideias de estrutura. Os engenheiros de visão devem saber de que ideias vem cada artigo, porque em 2026 você entrega cada uma das redes de produção, são reorganização de esses componentes, e essas ideias ainda estão em movimento:

按顺序研究这些网络还可以避免一个常见错误:明明 LeNet 规模网络就能解决问题,但直接选择最大的模型――MNIST não precisa ResNet――了解每个家庭的规模扩展曲线,才能知道应选择哪个位置在曲线――

## 概念(O conceito)

### 改变视觉的四个想法(As quatro ideias que mudaram a visão)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

No campo da visão clássica, não há outros avanços que possam ser comparados a esta quadruplação.

### LeNet-5 (em 1998)

O identificador digital de Yann LeCun, cerca de 60.000 parâmetros, dois módulos de acumulação de volumes, duas camadas completas de ligação e um tanh activ, estabeleceu todos os modelos da CNN:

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

Hoje conhecida como estrutura da CNN, ou seja, a substituição de volumes e substituição, a última substituição é a seguinte, que é essencialmente uma substituição de camadas, uma ampliação de passagens e uma melhoria da função de ativação.

### AlexNet(2012)

Três mudanças juntas trouxeram a descoberta da ImageNet:

1. Usado**修正线性单元（Rectified Linear Unit，ReLU）**A graduação não desaparece, o treino acelera seis vezes.
2. Em todo o conectar**随机失活（Dropout）**A normalização não é mais apenas uma técnica, mas uma rede.
3. **深度和宽度**❖ Cinco volumes de capa, três volumes de ligação, 6.000.000 de parâmetros, o modelo dividido em duas GPUs

论文图 2 仍将 GPU 拆分成两条并行流―― essa并行是硬件限制下的应对措施,而不是架构洞见, mas as três ideias acima ainda existem em cada modelo que você usa――

### VGG(2014)

A questão que o VGG colocou é: se usasse apenas 3x3 卷积, e continuasse a aprofundar a rede, o que aconteceria?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

Duas 3x3 volumes com um 5x5 volumes observar o mesmo 5x5 输入区域, mas o número é menor$2 \cdot 9 \cdot C^2 = 18C^2$Em relação a$25 \cdot C^2$), entre outros, há um ReLU. VGG vai desenvolver esta observação para uma estrutura completa.

O preço é de 1,38 bilhão de parâmetros, o treino é lento, a venda é alta.

### Iniciação(2014,同年)

Para o que se deve fazer com grandes volumes de energia, a resposta do Google é: todos os grandes são usados, e funcionam.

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

As diferentes secções têm um longo: 1x1  mixed pathways, 3x3  capturing local patterns, 5x5  capturing larger patterns,池化提取平移不变特征──拼接让下层选择有用分支──Inception v1 在每个分支内部使用 1x1 卷积作为瓶,将参数控制在合理范围──

### 退化问题 (Problema da degradação)

Até 2015, o VGG-19 能工作, VGG-32 却不行──深度原本应该有帮助,但超过20层后,训练和测试损失都变化──这不是过拟,而是梯度经过每层时按乘法缩小,导致优化器无法找到有用权重──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

O VGG pode funcionar em 19 níveis, porque a normalização de lote em blocos da mesma época permite que o valor de ativação mantenha uma escala razoável.

### ResNet ((2015)

Ele, Zhang, Ren, Sun, propôs uma mudança, resolveu estes problemas:

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`Significa que esta camada pode ser sempre passada.`F(x)`变为零来选择什么都不做―― agora, 1.000 níveis ResNet 最差也不会比单层网络差, pois cada módulo extra tem um caminho de saída simples. Com esta garantia, otimizador pode fazer com que cada módulo desempenhe um papel; esse papel superpõe-se 100 vezes, alcançando o melhor nível.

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

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): dois 3x3 卷积, jumpconneck跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152): 1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

Quando o salto de ligação precisa de atravessar o padrão de passagem = 2, o padrão é substituído por um padrão de passagem = 2, em forma de correspondência.

### 残差为何不只影响视觉 (por que os resíduos importam além da visão)

Esta ideia na realidade não é apenas sobre a classificação de imagens, mas transformar a rede profunda de um nível só pode ser invocado para sobreviver em um instrumento de engenharia confiável e expandível.

```figure
pooling
```

## 动手实现(Construir)

### 第 1 步:LeNet-5(Passo 1: LeNet-5)

Uma modificação simplificada e fiel ao original LeNet:tanh 激活、平均池化──唯一的现代化调整,正在下游使用 `nn.CrossEntropyLoss`Não é o que é o "computador".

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

预期输出:`output: torch.Size([1, 10])`- Não.`params: 61,706` É o início da moderna visão completa digital 

### 第 2 步:VGG 模块(Passo 2: Um bloco VGG)

Um módulo reutilizável: dois 3x3 卷积、ReLU、批归归归归化和最大池化──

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

Para a entrada de tamanhos CIFAR, utilizam-se três módulos VGG, reajustados à adaptação e a uma camada linear, com cerca de 290.000 parâmetros, suficientes para processar CIFAR-10.

### 第 3 步:ResNet 基本模块(Passo 3: Um ResNet BasicBlock)

Modulos de construção do núcleo de ResNet-18 e ResNet-34:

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

卷积层 configuração `bias=False`É um costume de combinação de lote: o beta do Bn parâmetros já foi processado, extra reserva de volume parâmetros só será desperdiçado `shortcut`O que é necessário é um volume real quando a amplitude ou o número de passagens mudam, ou então não há nenhuma mudança de constante.

### 第 4 步:小型 ResNet(Passo 4: Uma pequena ResNet)

堆叠四组 BasicBlock, get能处理 CIFAR 尺寸输入的ResNet──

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

O número de passagens duplicará-se, aproximadamente, 280 milhões de parâmetros.

### 第 5 步: Comparar parametros e características eficiência (Etapho 5: Comparar eficiência de parâmetro para característica)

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

Três modelos, três tempos, três classes numéricas de parâmetros, após algumas sessões de treinamento, o CIFAR-10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

## 实际应用(Use It)

`torchvision.models`提供上述所有模型的预训练版本──不同家族使用相同调用签名,这是骨干网络抽象的意义──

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

ResNet-18 tem 1.170 milhões de parâmetros, VGG-16 tem 1.38 bilhões, ambos de ImageNet 首选准确率 (Top-1 precisão) Quase, entre outros, de 69,8% 和 71,6%──残差连接带来了12倍参数效率提升──因此, ResNet 变体从2016一直主导到2021年 ViT出发,而且仍然占主导在计算有限的实际部署──

迁移学习 (Transfer learning) é sempre o mesmo:

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

Só preciso de três linhas, e você tem uma classe CIFAR de classe, herdar a formação da ImageNet para a mudança de sinais.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-backbone-selector.md`A partir de hoje, o programa é lançado no Brasil.
- `outputs/skill-residual-block-reviewer.md`O que é um erro de ligação, incluindo a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação, a falta de rotação de rotação de rotação, a falta de rotação de rotação de rotação, a taxa de rotação de rotação de rotação de rotação, a taxa de rotação de rotação de rotação de rotação de rotação de rotação, a taxa de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação

## 练习(Exercícios)

1. **（简单）**Handwerk por nível`TinyResNet`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `sum(p.numel() for p in net.parameters())`Comparar: a maior parte do orçamento de parâmetros é gasto em volume,BN ou em divisão?
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), usá-lo para construir para o CIFAR ResNet-50 风格网络──与`TinyResNet`Comparar com a quantidade de
3. **（困难）**De`BasicBlock`CIFAR-10: Resnet de 34 módulos de redes e de 34 módulos de redes, cada um de 10 módulos de treinamento.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385)ResNet 论文,每张图都值得研究
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556)O artigo VGG 文, ainda está entendendo por que usar 3x3 é o melhor referência
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html)AlexNet, Terminando o trabalho
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842)Início v1, entre os quais a ideia de um transformador de visão ainda aparece no
