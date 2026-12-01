# 语义分割:U-Net(Segmentación semántica  U-Net)

> La división es para cada tipo de imagen. U-Net se va a hacer un par de codificadores de muestras y de codificadores de muestras, y se unirá a la conexión entre ambos para lograr esta tarea.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分语义分分、实例分和全景分分, para determinar el problema seleccionar la tarea correcta
- Utilice PyTorch desde cero construcción de U-Net, que contiene módulos de codificador, botellas, con un descifrador de volúmenes y conexión de salto
-  la pérdida de la información, así como la pérdida de la combinación de la división médica e industrial de uso actual en forma predeterminada
- 阅读按类IU与指标, diagnóstico bajo分源自小目标召回率、边界精度还是类不平衡

## 问题(El problema)

Se divide cada imagen para producir una etiqueta, se examina cada imagen para producir varios cuadros, se divide cada imagen para producir una etiqueta.`H x W`de entrada, salida y volumen de forma`H x W`(语义分割) o `H x W x N_instances`(实例分割) ・ Cada imagen necesita millones de veces de predicción, y no una sola vez―

Esta estructura ha contribuido a la división de casi todos los productos de previsión visual: el oculto de tumores en imágenes médicas, las carreteras, carreteras y obstáculos en conducción automática, las rutas de construcción y las fronteras de los campos en imágenes satélites, las rutas de diseño en análisis de documentos y las rutas de captura en los robots.

La estructura del problema se dice simple, la solución no es simple: la red debe ver al mismo tiempo la imagen en su totalidad, es decir, qué es el escenario, así como los detalles de la imagen local, es decir, qué imagen es el camino, qué es el camino de la gente.

## 概念(El concepto)

### 语义、实例与全景分割(Semantic vs. instancia vs. panóptica)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**Dije que esta imagen es una carretera, esa imagen es un automóvil. Dos vehículos vecinos se juntan en un bloque.
- **实例分割（Instance segmentation）**Dice que esta imagen pertenece a 3o car, esa imagen pertenece a 5o car.
- **全景分割（Panoptic segmentation）**统一二者: cada imagen tiene una categoría de etiqueta, cada caso tiene una identificación única, la zona de contexto y los objetos de la imagen se dividen en diferentes partes.

本课讲语义分割, 下一课 Máscara R-CNN 讲实例分割──

### La estructura de la red U-Net (la forma de la red U-Net)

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

El codificador cuatro veces reduce la resolución espacial a la mitad,并将通道数倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳连接在每个分辨率上,将应对编码器特征与解码器特征拼拼──最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射── en el que se encuentra el

 Jump Connection es indispensable, porque el decodificador intenta emitir una predicción de nivel de imagen, y en el pasado sólo veía un pequeño número de características.  No se puede determinar el borde de la conexión, ya que esta información se ha comprimido en el decodificador.  Jump Connection distribuye las características de alta resolución calculadas en el proceso de toma de datos.

### 转置卷积与双线性上采样 (transpuesto frente a la muestra de arriba bilínea)

El descifrador debe ampliar la dimensión del espacio, hay dos opciones:

- **转置卷积（Transposed convolution）**(El artículo`nn.ConvTranspose2d`):: se puede aprender de la forma en que se puede aprender, es un programa de U-Net temprano 默认方案──
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**La primera es la de la forma más moderna, la de la forma más moderna.

En el sistema real hay dos: la primera construcción de U-Net, la doble línea es más estable.

### 像素网格上交叉(Entropia cruzada en una cuadrícula de píxeles)

 para $C$类语义分,模型输出为 `(N, C, H, W)`, objetivo para contener un número completo de ID de clases `(N, H, W)`◊交叉与分类时相同, sólo se aplica a cada posición espacial:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

PyTorch de `F.cross_entropy`Origin生支持该形状, no necesita re-posición.

### Dice 损失及其必要性(Pérdida de dados y por qué lo necesitas)

交叉平等对待每像素──当某类占占绝大多数画面时, this is not appropriate, e.g. 99% 背景、1% 瘤──网络只要处处预测背景就能达到 99% 准确率,但无用──

Dice 损失直接优化预测掩码与真实掩码的重叠, resuelve este problema:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

Entre ellos `p`Es un tipo de sigmoide/softmax 概率图,`y`Es un segundo valor real escondido. Sólo cuando se superpone completamente, la pérdida es para cero.

实践中使用**组合损失（Combined loss）**¿Qué es esto ?

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 en el entrenamiento temprano proporcionar un nivel estable, Dice 让 entrenamiento posterior se centra en la forma de encubierto de verdadera coincidencia.

### 评估指标(Métricas de evaluación)

- **像素准确率（Pixel accuracy）**El porcentaje de imágenes correctas de pronóstico es fácil de calcular. Pero en los datos desequilibrados, las razones son las mismas que la tasa de precisión de las categorías.
- **逐类别交并比（IoU per class）**Las tasas de producción de los productos de la industria de la industria de la producción de productos de la industria de la industria de la producción de la industria de la industria de la producción de productos de la industria de la industria de la industria de la producción de la industria de la industria de la producción de la industria de la industria de la industria de la producción de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del
- **Dice，像素上的 F1**: con IoU  similar,$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ medicina成像更常用 Dice, auto-conductora社区更常用 IoU,二者单调相关──
- **边界 F1（Boundary F1）**Para medir la proximidad de la frontera de predicción a la frontera real, incluso los pequeños desplazamientos también sufrirán penalidades.

应报告单类IU,而不仅仅是单类IU. 其他九类为85%时,平均值将掩盖某类只有15%的事实.

### 输入分辨率取舍(comercio de resolución de entrada)

U-Net 编码器 cuatro veces reducirá la resolución a la mitad, por lo que sólo cuando la dimensión de entrada puede ser 16 整除时, saltar conectarse才能精确对齐; otras dimensiones necesitan llenar o en el módulo de la toma de ejemplos.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时, sólo antes de la difusión ya ocupaba el número de GB 显存──

两种标准应对方式:
1. Introduciremos los bloques, trataremos los 256x256 bloques superpuestos entre sí, volveremos a escribirlo.
2. Usar la convulsión dilatada) sustituir la botella, en el mantenimiento de una resolución de espacio más alta, mientras que ampliar el campo de percepción, por ejemplo, DeepLab Familia。

El primer modelo utiliza 256x256 输入和基础通道数为64 U-Net, en 8 GB 显存上即可顺训练.

```figure
segmentation-flood
```

## 动手实现(Construirlo)

### Paso 1: bloque de codificación)

两个 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

 Toda la red utiliza este módulo `bias=False`, porque la beta de BN es responsable de la colocación.

### Paso 2: Bloques hacia abajo y hacia arriba)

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

Sólo revisar el espacio`shape[-2:]`), las dimensiones procesables no pueden ser 16 整除的输入;安全调用 `F.interpolate`, en el prefijo de la composición a la composición completa, la diferencia de los canales también se desencadena, mientras que la diferencia de los canales debe ser evidente, no debe ser

### Paso 3: La red de U-Net)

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

输出形为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `(1, 2, 256, 256)`, tamaño del espacio con la entrada, hay `num_classes`¿Por qué no?`base=32`Un número de 770 millones.

### Sección 4: pérdidas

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

Antes de empezar, vuelve a obtener la media, obtiene la media de la media.`eps` evitar que la falta de clases en la serie lleve a la separación de los elementos.

### Paso 5: Metrica de la UVA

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

返回长度为 C 的向量──`nan`标记批次中缺失类别,计算mIoU 时不要将它们纳入平均.

### Sección 6: Para utilizarse de extremo a extremo de la verificación de datos sintetizados

En el contexto de colores se generan imágenes, por lo que la red debe aprender forma, y no imagen de color.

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

Tres clases: contexto (0)、 círculo (1)、 cuadrangular (2)。 red debe aprender a distinguir la forma。

### Paso 7: Ciclo de entrenamiento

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

En el conjunto de datos de la formación 1030 轮次, observar la forma de clase de mIoU 超过 0.9 注意,`nan_to_num(0)`Para evaluar la existencia de un tratamiento oculto en el lote, y el uso de los mismos, se debe calcular con precisión el valor de la cantidad de unidades de producción por lote.`torch.nanmean`, en lugar de aquí en la media directa.

## 实际应用(Use It)

En el medio de la producción,`segmentation_models_pytorch`(简称 smp) Usar cualquier torchvision o timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 también vale la pena conocer:
- **DeepLabV3+**Utiliza el volumen en vacío en sustitución de la baja de la mayor acumulación, lo que permite mantener la resolución del botellón; en satélites y datos de conducción, más rápido procesar las fronteras.
- **SegFormer**Utilizando un transformador de nivel  sustituir un codificador de volumen, en muchos niveles alcanzando el nivel óptimo actual.
- **Mask2Former**- ¿ Qué ?**OneFormer**Utilizando una única estructura, ejemplos y un completo reparto de la escena.

Tres personas están en el`smp`O `transformers`En sustitución directa, y en el mismo cargador de datos.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-segmentation-task-picker.md`Para una determinada tarea, seleccionar el lenguaje, el ejemplo o el panorama completo, y señalar la estructura de la palabra de la sugerencia.
- `outputs/skill-segmentation-mask-inspector.md`El informe de la clasificación de la distribución, la previsión de la estadística de la ocultación, así como las habilidades de la clasificación de la falta de previsión o de la falta de límites.

## 练习(Ejercicios)

1. **（简单）**Para la realización de la tarea de división de dos valores de perspectiva y contexto`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**¿ Qué ?`nn.ConvTranspose2d`上采样模块 sustitución `nn.Upsample + conv`模块── en el conjunto de datos de formación de los dos y comparar mIoU, observar la versión de volúmenes en las posiciones en que aparecen figuras de la tela de juego 模块──
3. **（困难）**Usando datos de división real, por ejemplo, Oxford-IIIT Pets, Ciudad paisajes, pequeños tipos de división o medicina, U-Net  entrenar hasta con `smp.Unet`参考结果相差不超过 2 个 IoU 百分点――报告对类 IoU,指出哪些类从加入 Dice 损失中受益最大――

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597)El artículo original, que se cita con frecuencia en la segunda página
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038): primer se dividirá en partes de la cuestión del volumen
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch)Producción dividida en referencias, que contienen varias estructuras y pérdidas estándar
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) En realidad imágenes de división de concurso en U-Net 
