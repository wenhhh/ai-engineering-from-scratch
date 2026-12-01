# 实例分割:Máscara R-CNN(Segmentação de instância Máscara R-CNN)

> Para um teste mais rápido R-CNN  detector aumentar um pequeno escondido分支, obtém um exemplo de divisão :

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 端到端理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- Desde o zero realçar RoIAlign, explicar por que não usar RoIPool
- Utilize torchvision `maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- Em pequenos conjuntos de dados de auto-definição, substituindo o cabeçalho de bordas e o cabeçalho de coberto, o esqueleto de osso é modificado para a máscara R-CNN.

## 问题(O problema)

语义分割为每类提供一个掩码; exemplos divisões para cada objeto fornecem um掩码, mesmo que dois objetos pertençam à mesma classe também assim.

Mascar R-CNN ([[He 等,2017) ]] através da análise de casos de divisão re-expressou para resolver este problema. O design é muito claro, desde então quase todos os casos de divisão de artigos são de mascar R-CNN 变体; torchvision 实现到今仍是中小数据集的生产默认选择.

困难的工程问题是采样: candid candid candid box corner point与像素边界不对齐时,如何从中裁出固定尺寸特征区域?处理错误会在各处损失零点几个mAP 百分点──感兴趣区域对齐(Region of Interest Align,RoIAlign) é a resposta──

## 概念(O conceito)

### 架构(A arquitetura)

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

1. **骨干网络（Backbone）**:ImageNet  treino de ResNet-50 ou ResNet-101, produzir um passo de 4、8、16、32 de nível de características gráficos.
2. **特征金字塔网络（Feature Pyramid Network，FPN）**A ligação de cima para baixo aumenta para baixo, fazendo com que cada nível tenha características de C.
3. **区域候选网络（Region Proposal Network，RPN）**A imagem é uma imagem de um espaço de cerca de 1000 áreas candidatas.
4. **感兴趣区域对齐（RoIAlign）**A partir de qualquer quadro de nível FPN, em blocos de características de tamanho fixo, por exemplo, 7x7── utilizam duas linhas de tipo, não quantificado──
5. **任务头（Heads）**: dois níveis de bordes de caixa responsáveis por especificar os quadros e selecionar as categorias, outro pequeno volume para cada área candidata de saída `28x28`O valor de esconder

### Por que usar RoIAlign e não RoIPool?

Origins R-CNN utilizando o interesse regional (Região de interesse) (Região de interesse, RoIPool): vai fazer um quadro de candidaturas dividido em redes, cada unidade obtém o máximo de características, e assim, todas as configurações são completas.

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

RoIAlign                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### 一段话理解 RPN(A RPN em um parágrafo)

Em cada posição, coloque K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 

### Mascara (mascara)

Para cada área candidata posterior ao RoIAlign, o conceito de coberto é uma rede de miniaturas de volumes completos (Full Convolutional Network, FCN): quatro volumes 3x3 ∞, um 2x contra-volumes, bem como o 1x1 final ∞, em`28x28` 分分辨率下 `num_classes`个输出通道―― apenas manter a previsão de que a classe se encontra em relação à mesma, ignorar outras vias─ isto irá ocultar a previsão e a classificação de que a classe se encontra em relação à mesma.

Colocar 28x28 掩码上样本到候选区原始像素尺寸, obtém o segundo valor final 掩码.

### 损失(perdas)

Mascar R-CNN vai ter cinco perdas adicionais:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`- Não.`L_rpn_box`O objetivo da RPN 候选区存在性与框归归损失──
- `L_box_cls`O que é o problema é que o sistema de cálculo não é um sistema de cálculo.
- `L_box_reg`O que é o problema?
- `L_mask`28x28 掩码输出上一像素二元交叉──

Cada perda tem um peso em comum, torchvision  realiza-lo como uma exposição de funções de construção.

### 输出格式(Formatos de saída)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

O conceito já é a resolução de toda a imagem.

```figure
cv3-roialign-sampling
```

## 动手实现(Construir)

### 第 1 步: desde zero realizar RoIAlign(Passo 1: RoIAlign a partir do zero)

É um componente mais fácil de entender do que de texto em R-CNN.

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

Cada valor é de uma posição de tomada binária. Não tem totalidade, não tem quantificação, nem perde gradiente.

### 第 2 步:与火视的 RoIAlign 比较(Passo 2: Comparar com a RoIAlign da torchvision)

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

 configuração `sampling_ratio=1`和 `aligned=True`时,两者误差在 `1e-5`É dentro.

### 第 3 步:加载预训练 Mask R-CNN(Passo 3: Carregar uma máscara pré-treinada R-CNN)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4.600.000 parametros,91 类 (COCO) ⋅ 1.o tipo de ID 0 é background, modelo de teste real

### 第 4 步:运行推理(Passo 4: Executa inferência)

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

掩码张量形为 `(N, 1, H, W)`: Em 0,5 para o valor, obtém-se o segundo valor de cada objeto:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(Passo 5: Troca as cabeças para uma contagem de classes personalizada)

常见微调配方是复用骨干、FPN和RPN, substituindo duas categorias de tarefas.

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

`num_classes` deve conter um contexto de classes, portanto, existem 4 tipos de objetos de dados utilizados `num_classes=5`- Não.

### 第 6 步:结不需要训练的部分(Passo 6: Congela o que não precisa de treinamento)

O RPN é um programa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa em pesquisa de pesquisa em pesquisa de pesquisa.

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

Em apenas 500 quadros de imagens, isso determina se o modelo é normal ou super-ajustado.

## 实际应用(Use It)

Mascaras R-CNN ciclo de treinamento completo é de 40 行, diferentes missões entre as quais os dados são utilizados.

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

`targets`A lista deve incluir cada imagem, com`boxes`- Não.`labels`和 `masks`, entre os quais:`(num_instances, H, W)`Segundo o modelo.`model.training`, treinamento ao retornar cinco números de perdas, avaliação ao retornar lista de previsões.

`pycocotools`评估器 simultaneamente output box and maskode de mAP@IoU=0.5:0.95; deve olhar para dois valores, para saber se o botelho está no limite do boxhead ou no maskode.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-instance-vs-semantic-router.md`A partir daí, o grupo de pesquisadores de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa em pesquisa em pesquisa em
- `outputs/skill-mask-rcnn-head-swapper.md`- Não .`num_classes`, para qualquer torchvision 检测模型生成十行任务头替代代码的技能──

## 练习(Exercícios)

1. **（简单）**Em 100 quadros, alinhar-se-á com o seu roia.`torchvision.ops.roi_align`Comparativamente, o relatório maior diferença absoluta. Re-lançamento do RoIPool, ou seja, o comportamento anterior a 2017, mostrando que cerca de uma caixa de fronteira produzirá cerca de 12  diferença de imagem de características.
2. **（中等）**Em um conjunto de dados de auto-definção de 50 imagens`maskrcnn_resnet50_fpn_v2`,任選兩類,例如气球、魚、路面坑洞、标志──结骨干, treinar 20 轮次, relatório掩码 AP@0.5──
3. **（困难）**MAP@IoU=0.75, explicar como as causas de lucro ou não lucro correspondem à precisão da fronteira esperada e ao seu valor interno.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870)O que é que é o "Reial"
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): Micro-recurso
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md)Praticamente todos os testes e divisões de variação de produção e realização de treinamento
