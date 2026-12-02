# 实例分割:Maske R-CNN(Instansa Bölümselliği  Mask R-CNN)

> Daha hızlı R-CNN 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器 检测器

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 端到端 理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- RoIPool'u neden kullanmayı bıraktığını açıklayın.
- Torchvision'ı kullanın `maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- Küçük kendiliğinden tanımlanmış bir veri kitlesinde, sınır çerçevesinin başını ve örtü başını değiştirerek kemik kemikleri küçükleştirerek Mask R-CNN

## 问题(Problem)

语义分割对每类提供一个掩码;实例分割对每物体提供一个掩码,即使两个物体属于同一类也如此──个体计数、跨跟踪、物体测量,例如墙上的每块或显微图中每个细胞的边界框,都需要实例分割──

Mask R-CNN (Mask R-CNN)  He 等,2017) tarafından örnek bölümü yeniden ifade edildi 检测加掩码 解决这个问题――设计非常清晰,此后五年几乎每例分论文都是Mask R-CNN 变体;torchvision 实现到今仍是中小数据集的生产默认选择――

困难的工程问题是采样:候选框角点与像素边界不对齐时,如何从中裁出固定尺寸特征区域?处理错误会在各处损失零点几个mAP 百分点──感兴趣区域对齐(Region of Interest Align,RoIAlign)就是答案──

## 概念(Konsep)

### 架构(Mimarlık)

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

1. **骨干网络（Backbone）**ImageNet trenings ResNet-50 veya ResNet-101, 4.8 ̊16 ̊32 düzeyde bir performans gösterdi.
2. **特征金字塔网络（Feature Pyramid Network，FPN）**Bu nedenle, bu konularda, bir dizi farklı yönlerden oluşur.
3. **区域候选网络（Region Proposal Network，RPN）**Küçük bir çerçeve, her çerçeve konum tahmininde burada bir hedef var mı? ve çerçeveyi nasıl inceleyeceğini görüyor.
4. **感兴趣区域对齐（RoIAlign）**: FPN seviyesindeki herhangi bir çerçeveye göre, sabit boyutlu özellik blokları, örneğin 7x7 olarak kullanılır.
5. **任务头（Heads）**İki katlı sınır çerçeve başlığı, ayrıntılı çerçeve seçimi sınıfları, diğerleri de her aday bölgesi için küçük bir kıvrım başlığı çıkışları vardır.`28x28`İki değerli gizlenme.

### RoIAlign değil RoIPool neden kullanılır?

R-CNN kullanımı: %22, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %23, %2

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

### Bir paragrafda RPN'i anlamak)

Özellik çizelgesinde her konumdaki K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个

### Maske başı)

RoIAlign'den sonra her aday bölgesi için, maskode başlıklı küçük tüm yuvarlak ağdır: dört 3x3 yuvarlak, bir 2x反 yuvarlak ve son 1x1 yuvarlak,`28x28` 分辨率下产生 `num_classes`个输出通道―― sadece tahmin sınıfı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

28x28 掩码 üzerinde örnekleri seçilen bölgenin orijinal resim boyutuna koyup, son iki değerini掩码 elde eder.

### 损失(hüsanslar)

Mask R-CNN 5 tane kaybı olacak:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`- Evet.`L_rpn_box`RPN 候选区的目标存在性与框归归损失──
- `L_box_cls`: görev başı sınıfı ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎
- `L_box_reg`Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevle: Görevler: Görevler: Görevle: Görevler: Görevle: Görevler: Görevle: Görevle: Görevle: Görev
- `L_mask`28x28 掩码输出上逐个像素二元交叉──

Her kayıpın bir belirlenmiş yükü vardır, bir işareti gerçekleştirmek için yapısal fonksiyon parametrelerinin ortaya çıkması gerekir.

### 输出格式(İçlem biçimi)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

掩码已是整幅图像的分辨率──28x28 检测头输出已在内部上采样──

```figure
cv3-roialign-sampling
```

## 动手实现(Build It)

### 第 1 步: RoIA align'ı gerçekleştirmek için (Büyük adım 1: sıfırdan başlayın)

Bu R-CNN'de daha kolay anlaşılır bir parça.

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

Her sayı ikili bir konumdan gelir.

### 第 2 步:与火视的 RoIAlign 比较(Adım 2: Torchvision'ın RoIAlign ile karşılaştırın)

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

 ayar `sampling_ratio=1`和 `aligned=True`时,两者差在 `1e-5`İçinde.

### 第 3 步:加载预训练 Mask R-CNN(Adım 3: Önceden eğitilmiş Mask R-CNN yükleyin)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4.600.000 parametre,91 类(COCO)。第一类 ID 0 is background,模型实际检测的类别从 ID 1 开始。

### 第 4 步:运行推理(Adım 4: Tahmin et)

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

掩码张量形为 `(N, 1, H, W)` 0,5 değerinde, her nesnenin iki değerini örtün:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(Adım 5: Özel sınıf sayımı için başları değiştirin)

常见微调配方是重用骨干、FPN 和 RPN,两个分类任务头的替换.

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

`num_classes`背景类 içermelidir, bu nedenle 4 nesne sınıfı veri kümesi kullanılır `num_classes=5`- Evet.

### 第6 步:结不需要训练的部分(Büyük adım 6: Eğitim gerektirmeyen şeyleri dondurmak)

Küçük veri kitlesinde RPN ile RPN'nin hedef varlık ve dönüşü ve iki görev başlığı olarak çalışmaktadır.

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

Sadece 500 tane görüntüden oluşan bir veri kitlesinde, modelin normal olup olmadığını belirledi.

## 实际应用(Use It)

Maske R-CNN'in tam eğitim döngüsü 40 行, farklı görevler arasında temel olarak değişmez, değişen veri kümesi kullanılabilir.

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

`targets`Liste, bir resim kitlesini içermektedir.`boxes`- Evet.`labels`和 `masks`Bu yüzden saklanmak istiyorum .`(num_instances, H, W)`İki değerli bir miktar.`model.training`, eğitim sırasında geri dönmek, değerlendirme sırasında geri dönmek, tahmin listesi

`pycocotools`评估器同时输出框和掩码的 mAP@IoU=0.5:0.95; sınır çerçevesindeki şişeyi veya掩码头'yı öğrenmek için iki sayı değerini görmeli.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-instance-vs-semantic-router.md`Bu nedenle, bu konuyla ilgili üç soru ortaya çıkarılır:
- `outputs/skill-mask-rcnn-head-swapper.md`Yeni bir karar ver .`num_classes`, 检测模型生成十行任务头替代代代码的技能──

## 练习(Eğitimler)

1. **（简单）**100 adet çizgi üzerinde, RoIA'yı sizinle bağlayacağım.`torchvision.ops.roi_align`Raporların en büyük mutlak farkı, yani 2017 yılından önceki davranışların, sınırın yakınlarında gösterilen bir çizgi ile ilgili olarak, yaklaşık 1 2                                                                                                                                                                                                                                              
2. **（中等）**50 张 resim içeren kendi tanımlı verilerden oluşan bir kitleye göre düzenlenir.`maskrcnn_resnet50_fpn_v2`,任選兩類,例如气球、魚、路面坑洞、标志──结骨干,訓練 20 轮次,報告掩码 AP@0.5──
3. **（困难）**Mask R-CNN  Gizli başlığı 28x28  değiştirilen 56x56  öngörülmüştür.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 RoIAlign 是重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): küçük düzenleme referansı
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): Neredeyse tüm test ve bölünme değişkenlerinin üretim ve eğitim yetkisi
