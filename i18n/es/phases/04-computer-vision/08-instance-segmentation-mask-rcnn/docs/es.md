# 实例分割:Máscara R-CNN(Segmentación de instancia Máscara R-CNN)

> Para un R-CNN más rápido, el inspector aumenta una pequeña sección de escondite, se obtiene el ejemplo de división.

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 端到端 理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- Desde la implementación RoIAlign, explica por qué dejar de usar RoIPool
- Usando torchvision de`maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- En pequeños conjuntos de datos de auto-definición, mediante el reemplazo de la caja de bordes y la caja de cubierta, se reduce la estructura del cuello de la máscara R-CNN

## 问题(El problema)

语义分为每类提供一个掩护; ejemplos divididos para cada objeto proporcionan un掩护, incluso si dos objetos pertenecen a la misma clase también así.

Máscara R-CNN (en inglés)  He 等,2017) 通过将实例分割重新表述为检测加掩码解决这个问题──设计非常清晰,在过去的五年中几乎每篇实例分割论文都是Máscara R-CNN 变体;torchvision 实现到今天仍然是中小数据集的生产默认选择──

困难的工程问题是采样: candid candidate box corner point与像素边界不对齐时, cómo cortar de la mitad de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la cuya de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la cuya superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la cuya superficie de la superficie de la superficie de la superficie de la cuya superficie de la superficie de la cuya superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la cuya

## 概念(El concepto)

### 架构(La arquitectura)

```mermaid
flowchart LR
    IMG["输入"] --> BB["ResNet<br/>骨干网络"]
    BB --> FPN["特征<br/>金字塔网络"]
    FPN --> RPN["区域<br/>候选<br/>网络"]
    FPN --> RA["RoIAlign"]
    RPN -->|"前 K 个候选区域"| RA
    RA --> BH["边界框头<br/>（分类 + 细化）"]
    RA --> MH["掩码头<br/>（14x14 卷积）"]
    BH --> NMS["NMS"]
    MH --> NMS
    NMS --> OUT["边界框 +<br/>类别 + 掩码"]

    style BB fill:#dbeafe,stroke:#2563eb
    style FPN fill:#fef3c7,stroke:#d97706
    style RPN fill:#fecaca,stroke:#dc2626
    style OUT fill:#dcfce7,stroke:#16a34a
```

需要理解五部件:

1. **骨干网络（Backbone）**:ImageNet  entrenamiento de ResNet-50 o ResNet-101, generar un incremento de 4、8、16、32 de niveles de características gráficas.
2. **特征金字塔网络（Feature Pyramid Network，FPN）**Desde arriba hacia abajo la conexión se incrementa hacia abajo, haciendo que cada nivel tenga características de C通道丰富语义――检测时查询与目标尺寸匹配的 FPN层级――
3. **区域候选网络（Region Proposal Network，RPN）**: pequeños volúmenes, en cada posición de la caja de pronóstico  Aquí hay un objetivo  y  Cómo se manifiesta la caja ── cada imagen produce aproximadamente 1000 个候选区──
4. **感兴趣区域对齐（RoIAlign）**: En cualquier marco de la escala FPN, se puede tomar un bloque de características de tamaño fijo, por ejemplo, 7x7── utilizar un modelo binario, no se puede medir──
5. **任务头（Heads）**: Dos niveles de bordes de cuadro responsables de la especificación de los cuadros y la selección de clases, otro pequeño volumen de cuadro para cada área de la salida de candidatos `28x28`Dos valores ocultos.

### ¿Por qué usar RoIAlign y no RoIPool?

R-CNN utilización de la región de interés de la red de grupos de interés, RoIPool: el cuadro de candidaturas se divide en red, cada unidad toma el mayor rasgo, y se ejecuta todo el eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje eje

```
RoIPool:
  边界框 (34.7, 51.3, 98.2, 142.9)
  取整 -> (34, 51, 98, 142)
  划分网格 -> 对每个单元边界取整
  每一步都累积错位

RoIAlign:
  边界框 (34.7, 51.3, 98.2, 142.9)
  用双线性插值在精确浮点坐标处采样
  全程不取整
```

RoIAlign  No hay necesidad de extra costo, vamos a aumentar el COCO 掩码 AP 提高 34 个百分点──如今每重视定位的检测器都使用它,YOLOv7 seg、RT-DETR、Máscara2Former 也一样──

### 一段话理解 RPN(La RPN en un párrafo)

En cada posición de la gráfica se coloca un cuadro de K de diferentes tamaños y formas. Para cada cuadro se predice la existencia de los puntos de partida y el desplazamiento de regreso, se convertirá en un cuadro más apto al objetivo.

### La cabeza de la máscara)

Para cada área de candidato posterior al RoIAline, el buscador es una red de microvolúmenes completos (Full Convolutional Network, FCN): cuatro volúmenes 3x3 ∞, uno 2 veces contravolúmenes, y el final 1x1 ∞, en`28x28`Se produce bajo la resolución`num_classes`个输出通道―― sólo conservar la predicción de los tipos de pasajes, ignorar los otros tipos de pasajes― esto ocultará la predicción y la clasificación de las soluciones──

Colocar 28x28 掩码上采样到候选区的原始像素尺寸, obtén el segundo valor final 掩码.

### 损失(Perdidas)

Máscara R-CNN se va a perder cinco veces más:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`¿Qué es esto?`L_rpn_box`El objetivo de la RPN es la existencia y el regreso de los candidatos a la región.
- `L_box_cls`En el caso de los sistemas de cálculo, el número de unidades de cálculo de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los mismos.
- `L_box_reg`El trabajo de la empresa se ha desarrollado en el campo de la información.
- `L_mask`28x28 掩码输出 上一个像素二元交叉──

Cada pérdida tiene un peso y un peso por defecto, y la visión de la torcha se realiza como exponente de la función de construcción.

### 输出格式(Formatos de salida)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

El cuadro ya tiene una resolución de toda la imagen.

```figure
cv3-roialign-sampling
```

## 动手实现(Construirlo)

### 第 1 步: desde el punto de vista de la implementación de la RoIA align(Pase 1: RoIA align desde cero)

Es un componente más fácil de entender en R-CNN que en las páginas de código.

```python
import torch
import torch.nn.functional as F

def roi_align_single(feature, box, output_size=7, spatial_scale=1 / 16.0):
    """
    feature: (C, H, W) single-image feature map
    box: (x1, y1, x2, y2) in original image pixel coordinates
    output_size: side of the output grid (7 for box head, 14 for mask head)
    spatial_scale: reciprocal of the feature map stride
    """
    C, H, W = feature.shape
    x1, y1, x2, y2 = [c * spatial_scale - 0.5 for c in box]
    bin_w = (x2 - x1) / output_size
    bin_h = (y2 - y1) / output_size

    grid_y = torch.linspace(y1 + bin_h / 2, y2 - bin_h / 2, output_size)
    grid_x = torch.linspace(x1 + bin_w / 2, x2 - bin_w / 2, output_size)
    yy, xx = torch.meshgrid(grid_y, grid_x, indexing="ij")

    gx = 2 * (xx + 0.5) / W - 1
    gy = 2 * (yy + 0.5) / H - 1
    grid = torch.stack([gx, gy], dim=-1).unsqueeze(0)
    sampled = F.grid_sample(feature.unsqueeze(0), grid, mode="bilinear",
                            align_corners=False)
    return sampled.squeeze(0)
```

Cada valor es de una posición de doble línea.

### 第 2 步: Compare con la línea de rotación de la torchvision)

```python
from torchvision.ops import roi_align

feature = torch.randn(1, 16, 50, 50)
boxes = torch.tensor([[0, 10, 20, 100, 90]], dtype=torch.float32)  # (batch_idx, x1, y1, x2, y2)

ours = roi_align_single(feature[0], boxes[0, 1:].tolist(), output_size=7, spatial_scale=1/4)
theirs = roi_align(feature, boxes, output_size=(7, 7), spatial_scale=1/4, sampling_ratio=1, aligned=True)[0]

print(f"shape ours:   {tuple(ours.shape)}")
print(f"shape theirs: {tuple(theirs.shape)}")
print(f"max|diff|:    {(ours - theirs).abs().max().item():.3e}")
```

 configuración `sampling_ratio=1`Y `aligned=True`时,两者差差在 `1e-5`En el interior.

### Paso 3: Cargar una máscara preentrenada R-CNN)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000 parametros,91 类(COCO)。第一类 ID 0 是背景,模型实际检测的类别从 ID 1 开始──

### Paso 4: ejecutar la inferencia)

```python
with torch.no_grad():
    x = torch.randn(3, 400, 600)
    predictions = model([x])
p = predictions[0]
print(f"boxes:  {tuple(p['boxes'].shape)}")
print(f"labels: {tuple(p['labels'].shape)}")
print(f"scores: {tuple(p['scores'].shape)}")
print(f"masks:  {tuple(p['masks'].shape)}")
```

掩码张量形为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `(N, 1, H, W)`: en 0,5 para el valor, obtendemos el segundo valor de cada objeto:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(Pase 5: Cambiar las cabezas para un conteo de clases personalizado)

常见微调配方是重用骨干、FPN和RPN, sustituyendo dos clases de tareas.

```python
from torchvision.models.detection.faster_rcnn import FastRCNNPredictor
from torchvision.models.detection.mask_rcnn import MaskRCNNPredictor

def build_custom_maskrcnn(num_classes):
    model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
    in_features = model.roi_heads.box_predictor.cls_score.in_features
    model.roi_heads.box_predictor = FastRCNNPredictor(in_features, num_classes)
    in_features_mask = model.roi_heads.mask_predictor.conv5_mask.in_channels
    hidden_layer = 256
    model.roi_heads.mask_predictor = MaskRCNNPredictor(in_features_mask, hidden_layer, num_classes)
    return model

custom = build_custom_maskrcnn(num_classes=5)
print(f"custom cls_score.out_features: {custom.roi_heads.box_predictor.cls_score.out_features}")
```

`num_classes` debe contener clases de contexto, por lo que hay 4 tipos de objetos de datos de uso `num_classes=5`¿Qué es eso?

### Paso 6: Congela lo que no necesita entrenamiento)

Solo se aprende RPN  objetivo existencia y regreso, así como dos tareas principales.

```python
def freeze_backbone_and_fpn(model):
    # torchvision Mask R-CNN packs the FPN inside `model.backbone` (as
    # `model.backbone.fpn`), so iterating `model.backbone.parameters()` covers
    # both the ResNet feature layers and the FPN lateral/output convs.
    for p in model.backbone.parameters():
        p.requires_grad = False
    return model

custom = freeze_backbone_and_fpn(custom)
trainable = sum(p.numel() for p in custom.parameters() if p.requires_grad)
print(f"trainable after freeze: {trainable:,}")
```

En un conjunto de datos de sólo 500 imágenes, esto determina si el modelo es normal o está demasiado adecuado.

## 实际应用(Use It)

El ciclo de entrenamiento completo de R-CNN tiene 40 行, diferentes tareas entre los datos de la misión.

```python
def train_step(model, images, targets, optimizer):
    model.train()
    loss_dict = model(images, targets)
    losses = sum(loss for loss in loss_dict.values())
    optimizer.zero_grad()
    losses.backward()
    optimizer.step()
    return {k: v.item() for k, v in loss_dict.items()}
```

`targets`La lista debe incluir cada imagen en el libro, con`boxes`¿Qué es esto?`labels`Y `masks`, entre ellos esconde`(num_instances, H, W)`Segundo valor de la cantidad.`model.training`, entrenamiento en el regreso de cinco puntos de pérdida, evaluación en el regreso de la lista de pronóstico.

`pycocotools`评估器 simultáneamente de salida y de encubierto de mAP@IoU=0.5:0.95; hay que ver dos valores, para saber si el botellón está en el marco de la frontera o en el encubierto.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-instance-vs-semantic-router.md`Se plantean tres cuestiones, se escogen ejemplos, se hacen palabras o se dividen en un panorama completo, y se dan sugerencias de un modelo específico.
- `outputs/skill-mask-rcnn-head-swapper.md`: dar un nuevo`num_classes`, para la visión de la antorcha arbitraria 检测模型生成十行任务头替代代码的技能──

## 练习(Ejercicios)

1. **（简单）**En 100 cuadros de juego, alinear tu roya con el`torchvision.ops.roi_align`En comparación, el informe reaparece en el RoIPool, que muestra comportamientos anteriores a 2017, que se producen cerca de la frontera, generando aproximadamente 12                                                                                                                                                                                                                                            
2. **（中等）**En el conjunto de datos de auto-definición de 50 imágenes`maskrcnn_resnet50_fpn_v2`,任選兩類,例如氣球、魚、路面坑洞、标志──结骨干, entrenamiento 20 轮次, informes掩码 AP@0.5──
3. **（困难）**La medida de la variación de la medida anterior a la medida mAP@IoU=0.75, explicar cómo las causas de la pérdida o no de la pérdida se ajustan a la precisión de la frontera esperada y a la pérdida de memoria.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| Mask R-CNN | “检测加掩码” | Faster R-CNN 加小型 FCN 头，为每个候选区域的每一类预测 28x28 掩码 |
| 特征金字塔网络（FPN） | “特征金字塔” | 自顶向下与横向连接，使每个步幅层级都有 C 通道的丰富语义特征 |
| 区域候选网络（RPN） | “区域提议器” | 每张图像产生约 1000 个目标/无目标候选区域的小型卷积头 |
| 感兴趣区域对齐（RoIAlign） | “不取整的裁剪” | 从任意浮点坐标框中双线性采样固定尺寸的特征网格 |
| 感兴趣区域池化（RoIPool） | “2017 年前的裁剪” | 与 RoIAlign 目的相同，但对框坐标取整，已过时 |
| 掩码平均精度（Mask AP） | “实例 mAP” | 用掩码 IoU 而非框 IoU 计算平均精度，是 COCO 实例分割指标 |
| 二值掩码头（Binary mask head） | “逐类别掩码” | 为每个候选区域的每一类预测二值掩码，只保留预测类别通道 |
| 背景类（Background class） | “类别 0” | 统一表示“无目标”的类别，真实类别索引从 1 开始 |

## 延伸阅读(Lea más)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 RoIAlign es重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): micro-reciclo
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): Casi todos los controles y divisiones de los cambios de producción y realización de entrenamiento
