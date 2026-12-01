# 语义分割:U-Net(Segmentação semântica  U-Net)

> A divisão é para cada imagem de uma classe. U-Net irá fazer o par de um codificador de imagem e um codificador de imagem, e juntar-se a uma ligação entre os dois, para que essa tarefa seja realizada.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 区分语义分割、实例分割和全景分割, para um determinado problema escolher tarefas corretas
- Utilize PyTorch desde zero construção U-Net, contendo modulo de codificador, botelha, com transmissão de volumes de decodificador e ligação salto
-  a realização de um ciclo de transformação de dados, perda de dados e perda de componentes de uso em geral no sector médico e industrial
- 阅读按类IU与 Dice指标, diagnóstico de baixa divisão de origem de menor objetivo

## 问题(O problema)

Categoria por imagem: Exporta um rótulo, examina por imagem: Exporta vários quadros, divide por imagem: Exporta um rótulo:`H x W`de entrada, saída, volume de forma`H x W`(语义分割) ou `H x W x N_instances`(实例分割) ・ Cada imagem precisa de milhões de vezes de previsão, e não uma vez―

Esta estrutura contribuiu para a divisão de quase todos os produtos de previsão visual: ocultação de tumores em imagens médicas, estradas, estradas e obstáculos em autônomos, rodadas de construção e fronteiras de campos em imagens satélites, áreas de planejamento em resolução de documentos, bem como áreas de armazenamento em máquinas.

A estrutura da rede deve ver simultaneamente a imagem em sua totalidade, isto é, o que é a cena, bem como os detalhes da imagem local, isto é, qual é o caminho de condução, qual é o caminho de pessoas.

## 概念(O conceito)

### 语义、实例与全景分割(Semantic vs. instância vs. panóptica)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**Diz que esta imagem é estrada, aquela imagem é automóvel.
- **实例分割（Instance segmentation）**Diz que esse é o 3o carro, esse é o 5o carro.
- **全景分割（Panoptic segmentation）**统一二者: cada imagem tem uma classe de tag, cada exemplo tem uma única ID, o contexto e o número de objetos são divididos.

本课讲语义分割, 下一课 Mask R-CNN 讲实例分割──

### U-Net 的结构(A forma da U-Net)

```mermaid
flowchart LR
    subgraph ENC["编码器（收缩）"]
        E1["64<br/>H x W"] --> E2["128<br/>H/2 x W/2"]
        E2 --> E3["256<br/>H/4 x W/4"]
        E3 --> E4["512<br/>H/8 x W/8"]
    end
    subgraph BOT["瓶颈"]
        B1["1024<br/>H/16 x W/16"]
    end
    subgraph DEC["解码器（扩张）"]
        D4["512<br/>H/8 x W/8"] --> D3["256<br/>H/4 x W/4"]
        D3 --> D2["128<br/>H/2 x W/2"]
        D2 --> D1["64<br/>H x W"]
    end
    E4 --> B1 --> D4
    E1 -. 跳跃连接 .-> D1
    E2 -. 跳跃连接 .-> D2
    E3 -. 跳跃连接 .-> D3
    E4 -. 跳跃连接 .-> D4
    D1 --> OUT["1x1 卷积<br/>类别"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style BOT fill:#fef3c7,stroke:#d97706
    style DEC fill:#dcfce7,stroke:#16a34a
```

O codificador quatro vezes reduz a resolução espacial, e duplica o número de passagens. O descifrador operação inversa: quatro vezes duplica a resolução espacial, e reduz o número de passagens.`64 -> num_classes`- Não, não.

 Jump connection indispensável, é porque o decodificador tenta sair de imagem de nível de previsão, já só vê muito pequeno traço gráfico. Não há jump connection, não pode determinar o local de bordas, porque essas informações já foram comprimidas no decodificador.

### 转置卷积与双线性上采样 (transposto versus bilinear upsample)

O decodificador deve ampliar a dimensão do espaço, há duas opções:

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): pode ser aprendido em um modelo, é um protocolo de U-Net inicial.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**A primeira é a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a de um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, a um modelo, e a um modelo, e a um modelo de um modelo, e a um modelo de um modelo, e a um modelo de um modelo, e a um modelo de um modelo, e a mais.

Os sistemas reais têm dois. Na primeira construção da U-Net, a binária é mais estável.

### 像素网格上交叉(Entropia cruzada em uma grade de pixels)

Para o$C$类语义分割,模型输出为 `(N, C, H, W)`, objetivo para conter um número total de IDs de classes `(N, H, W)`◊交叉与分类时相同, apenas aplicada a cada posição espacial:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

PyTorch `F.cross_entropy`Originalmente, o que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.

### A perda de dados e sua necessidade

交叉平等对待每个图素──当某类占占绝大多数画面时, this is not appropriate, e.g. 99% 背景、1% 瘤──网络只要处处预测背景就能达到 99% 准确率,但无用──

Dice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

Entre eles `p`É um tipo de sigmoide/softmax 概率图,`y`É um segundo valor real masquerado. Só quando se sobrepõe completamente, a perda é para zero.

实践中使用**组合损失（Combined loss）**- Não .

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 fornecer estabilidade na formação inicial, Dice 让训后期专注于真正匹配掩码形状── Este conjunto é um modelo médico, em qualquer categoria de dados desequilibrados são muito difíceis de superar.

### 评估指标(Metricas de avaliação)

- **像素准确率（Pixel accuracy）**A previsão de imagem correta é uma taxa de precisão de uma classe, mas não funciona em dados desequilibrados.
- **逐类别交并比（IoU per class）**A taxa de transferência de dados é de aproximadamente 0,5% para cada categoria.
- **Dice，像素上的 F1**Como é que é?$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ medicina成像更常用 Dice, autotráfico comunidade更常用 IoU, 二者单调相关。
- **边界 F1（Boundary F1）**A medida da proximidade da fronteira de previsão com a fronteira real, mesmo que pequenos desvios também sejam penalizados, é importante para tarefas de alta precisão, como o teste de semicondutores.

O valor médio de um relatório deve ser de 85%, mas não apenas de 15%.

### 输入分辨率取舍(comércio de resolução de entrada)

U-Net 编码器 4 vezes irá reduzir a resolução em metade, portanto, apenas quando a dimensão de entrada pode ser 16 整除时,跳连才能精确对齐; outras dimensões precisam ser preenchidas ou em cima de um modelo.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时,仅前向传播就占用数 GB 显存──

两种标准应对方式:
1. Vou inserir blocos, processar 256x256 blocos sobrepostos, re-página
2. Usar o espaço em volume (Dilated Convolutions) para substituir o recipiente, em simultâneo com a maior resolução espacial, como DeepLab Family.

O primeiro modelo usa 256x256                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

```figure
segmentation-flood
```

## 动手实现(Construir)

### 第 1 步:编码器模块(Passo 1: Bloco de codificação)

 dois 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class DoubleConv(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(in_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.net(x)
```

 Toda a rede reutiliza este módulo── configuração `bias=False`, porque a beta do BN é responsável pela posição.

### 第 2 步:下采样与上采样模块(Passo 2: Blocos para baixo e para cima)

```python
class Down(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.MaxPool2d(2),
            DoubleConv(in_c, out_c),
        )

    def forward(self, x):
        return self.net(x)


class Up(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.up = nn.Upsample(scale_factor=2, mode="bilinear", align_corners=False)
        self.conv = DoubleConv(in_c, out_c)

    def forward(self, x, skip):
        x = self.up(x)
        if x.shape[-2:] != skip.shape[-2:]:
            x = F.interpolate(x, size=skip.shape[-2:], mode="bilinear", align_corners=False)
        x = torch.cat([skip, x], dim=1)
        return self.conv(x)
```

Só para verificar o espaço`shape[-2:]`), dimensões de tratamento não podem ser 16 整除的输入;安全调用 `F.interpolate`, em拼接前对齐张量──若比较完整形状,通道数差异也会触发处理,而通道差异应显然报错,不应插值──

### 第 3 步:U-Net(Passo 3: A U-Net)

```python
class UNet(nn.Module):
    def __init__(self, in_channels=3, num_classes=2, base=64):
        super().__init__()
        self.inc = DoubleConv(in_channels, base)
        self.d1 = Down(base, base * 2)
        self.d2 = Down(base * 2, base * 4)
        self.d3 = Down(base * 4, base * 8)
        self.d4 = Down(base * 8, base * 16)
        self.u1 = Up(base * 16 + base * 8, base * 8)
        self.u2 = Up(base * 8 + base * 4, base * 4)
        self.u3 = Up(base * 4 + base * 2, base * 2)
        self.u4 = Up(base * 2 + base, base)
        self.outc = nn.Conv2d(base, num_classes, kernel_size=1)

    def forward(self, x):
        x1 = self.inc(x)
        x2 = self.d1(x1)
        x3 = self.d2(x2)
        x4 = self.d3(x3)
        x5 = self.d4(x4)
        x = self.u1(x5, x4)
        x = self.u2(x, x3)
        x = self.u3(x, x2)
        x = self.u4(x, x1)
        return self.outc(x)

net = UNet(in_channels=3, num_classes=2, base=32)
x = torch.randn(1, 3, 256, 256)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

输出形为 `(1, 2, 256, 256)`, tamanho do espaço com a entrada,`num_classes`- Não.`base=32`Cerca de 770 milhões de parâmetros.

### 第 4 步: 损失(Passo 4: Perdas)

```python
def dice_loss(logits, targets, num_classes, eps=1e-6):
    probs = F.softmax(logits, dim=1)
    targets_one_hot = F.one_hot(targets, num_classes).permute(0, 3, 1, 2).float()
    dims = (0, 2, 3)
    intersection = (probs * targets_one_hot).sum(dim=dims)
    denom = probs.sum(dim=dims) + targets_one_hot.sum(dim=dims)
    dice = (2 * intersection + eps) / (denom + eps)
    return 1 - dice.mean()


def combined_loss(logits, targets, num_classes, lam=1.0):
    ce = F.cross_entropy(logits, targets)
    dc = dice_loss(logits, targets, num_classes)
    return ce + lam * dc, {"ce": ce.item(), "dice": dc.item()}
```

Primeiro, segundo o cálculo, recomeço em média, obtendo grande média em dados.`eps`Prevenção de que a falta de categorias em lote leve a um "desemprego"

### 第 5 步:IoU 指标(Passo 5: Metrica de IoU)

```python
@torch.no_grad()
def iou_per_class(logits, targets, num_classes):
    preds = logits.argmax(dim=1)
    ious = torch.zeros(num_classes)
    for c in range(num_classes):
        pred_c = (preds == c)
        true_c = (targets == c)
        inter = (pred_c & true_c).sum().float()
        union = (pred_c | true_c).sum().float()
        ious[c] = (inter / union) if union > 0 else torch.tensor(float("nan"))
    return ious
```

返回长度为 C 的向量──`nan`标记批次中缺失类别,计算mIoU 时不要将它们纳入平均――

### 第 6 步:用于端到端验证的合成数据集(Passo 6: conjunto de dados sintéticos para verificação de ponta a ponta)

Em um contexto colorido, gerar imagens, fazendo com que a rede tenha de aprender a forma, e não a imagem de cores.

```python
import numpy as np
from torch.utils.data import Dataset, DataLoader

def synthetic_segmentation(num_samples=200, size=64, seed=0):
    rng = np.random.default_rng(seed)
    images = np.zeros((num_samples, size, size, 3), dtype=np.float32)
    masks = np.zeros((num_samples, size, size), dtype=np.int64)
    for i in range(num_samples):
        bg = rng.uniform(0, 1, (3,))
        images[i] = bg
        masks[i] = 0
        num_shapes = rng.integers(1, 4)
        for _ in range(num_shapes):
            cls = int(rng.integers(1, 3))
            color = rng.uniform(0, 1, (3,))
            cx, cy = rng.integers(10, size - 10, size=2)
            r = int(rng.integers(4, 12))
            yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
            if cls == 1:
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
            else:
                mask = (np.abs(xx - cx) < r) & (np.abs(yy - cy) < r)
            images[i][mask] = color
            masks[i][mask] = cls
        images[i] += rng.normal(0, 0.02, images[i].shape)
        images[i] = np.clip(images[i], 0, 1)
    return images, masks


class SegDataset(Dataset):
    def __init__(self, images, masks):
        self.images = images
        self.masks = masks

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        img = torch.from_numpy(self.images[i]).permute(2, 0, 1).float()
        mask = torch.from_numpy(self.masks[i]).long()
        return img, mask
```

Três categorias: contexto (0)、 circunfiguração (1)、 rectangular (2)。

### 第 7 步: training loop (fase 7: ciclo de treinamento)

```python
def train_one_epoch(model, loader, optimizer, device, num_classes):
    model.train()
    loss_sum, total = 0.0, 0
    iou_sum = torch.zeros(num_classes)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss, _ = combined_loss(logits, y, num_classes)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        iou_sum += iou_per_class(logits, y, num_classes).nan_to_num(0)
    return loss_sum / total, iou_sum / len(loader)
```

Em conjunto de dados sintetizados, a formação de 1030 轮次, observe a forma de classe de mIoU 超过 0.9 注意,`nan_to_num(0)`Para a análise das categorias de falta de lote em série, deve-se calcular com precisão a quantidade de unidades de valor de cada categoria, avaliar se a categoria deve ser tratada em forma oculta e utilizar-se em várias categorias.`torch.nanmean`Não é aqui que se encontra a média.

## 实际应用(Use It)

Produção`segmentation_models_pytorch`(简称 smp) Usar qualquer torchvision ou timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 também vale a pena saber:
- **DeepLabV3+**Usar o volume em vazio em substituição à base de uma maior quantidade de pilhas, permitindo que a solução do frasco seja mais rápida em lidar com os dados de satélite e de condução.
- **SegFormer**Utilizando o transformador de nível substituindo o codificador de volume, alcançando o melhor nível atual em muitos níveis.
- **Mask2Former**- Não .**OneFormer**Usando uma única estrutura, um único significado, um exemplo e uma divisão de todo o cenário.

Três pessoas estão lá.`smp`Ou `transformers`Em vez disso, ele usa o mesmo carregador de dados.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-segmentation-task-picker.md`Para uma determinada tarefa, escolher o significado, o exemplo ou a divisão do cenário, e indicar as proposições da estrutura.
- `outputs/skill-segmentation-mask-inspector.md`Relatório de classificação de distribuição, de previsão de ocultação de estatística, bem como de competências de falta de previsão ou de confins de obscuridade.

## 练习(Exercícios)

1. **（简单）**Para a realização da tarefa de divisão de dois valores de perspectiva e contexto`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**- Não .`nn.ConvTranspose2d`上采样模块替换 `nn.Upsample + conv`模块── em conjunto de dados sintetizados, os dois são treinados e comparados em mIoU, observando em que posições aparecem as versões de volumes em que aparecem as imagens falsas──
3. **（困难）**Usar o verdadeiro segmentação de dados, por exemplo, Oxford-IIIT Pets, Citiescapes,`smp.Unet`参考结果相差不超过 2 个 IoU 百分点――报告对类 IoU,指出哪些类别从加入 Dice 损失中受益最大――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语义分割（Semantic segmentation） | “标记每个像素” | 逐像素分为 C 类，同类实例会合并 |
| 实例分割（Instance segmentation） | “标记每个物体” | 区分同类中的不同实例，只处理前景 |
| 全景分割（Panoptic segmentation） | “语义加实例” | 每个像素有类别，每个可数物体实例还有唯一 ID |
| 跳跃连接（Skip connection） | “U-Net 桥梁” | 将编码器特征拼接到对应分辨率的解码器特征中，保留高频细节 |
| 转置卷积（Transposed conv） | “反卷积” | 可学习上采样，可能产生棋盘格伪影 |
| Dice 损失（Dice loss） | “重叠损失” | 1 - 2|A ∩ B| / (|A| + |B|)；直接优化掩码重叠，对类别不平衡稳健 |
| 平均交并比（Mean Intersection over Union，mIoU） | “交并比的平均值” | 跨类别平均 IoU，是分割社区标准指标 |
| 边界 F1（Boundary F1） | “边界准确率” | 仅在边界像素上计算的 F1，对精度关键任务很重要 |

## 延伸阅读(Ler mais)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597)O artigo original, frequentemente citado
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038)O primeiro será dividido para terminar
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch)A produção é dividida em referências, contendo várias estruturas e perdas de padrões
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) 在真实图像分赛中为 U-Net 使用测试时增强(Test-Time Augmentation,TTA) ⋅
