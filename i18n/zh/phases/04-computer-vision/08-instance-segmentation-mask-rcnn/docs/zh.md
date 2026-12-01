# 实例分割:面具R-CNN(实例分类 面具R-CNN)

> 为了快速的R-CNN检测器增加一个小型掩码分支,就得到了实例的分开.

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 端到端 理 面具 R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- 从零实现RoIAlign,解释为什么不再使用RoIPool
- 使用火视觉的`maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- 在小型自定义数据集中,通过替换边界框头和掩码头,

## 问题问题问题

语义分为每个类别提供一个掩护;实例分为每个物体提供一个掩护,即使两个物体属于同一类也如此.

通过将实例分化重新表述为检测加掩码解决这个问题.设计非常清晰,在过去的五年里几乎每篇实例分化论文都是Mask R-CNN变体;火视觉实现到目前为止仍然是中小数据集的生产默认选择.

困难的工程问题是采样:候选框角点与像素边界不对齐时,如何从中裁出固定尺寸的特征区域?处理错误会在各处损失零点几个mAP百分点.

## 概念:概念

### 架构 (建筑)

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

1. **骨干网络（Backbone）**图像网 训练的ResNet-50或ResNet-101,产生步幅为4、8、16、32级特征图.
2. **特征金字塔网络（Feature Pyramid Network，FPN）**检查时查询与目标尺寸匹配的FPN层级.
3. **区域候选网络（Region Proposal Network，RPN）**图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片的位置预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图片预测 图 图片预测 图 图片预测 图 图片预测 图片预测 图 图片预测 图 图片预测 图 图片预测 图 图片预测 图片预测 图 图片预测 图 图 图 图片预测 图 图片预测 图 图片预测 图 图片预测 图 预测 图 图 图 图 图片预测 图 图片预测 图 图 图 图 图片预测 图 图 图 图 图片预测 图 图 图 图片预测
4. **感兴趣区域对齐（RoIAlign）**采用双线性采样,不量化.
5. **任务头（Heads）**两个层边界框头负责细化框并选择类别,另一个小卷积头为每个候选区输出`28x28`隐藏值

### 为什么用RoIAlign而不是RoIPool?

原始快速R-CNN 使用感兴趣区域池化(兴趣区聚合,RoIPool):将选项框分成网格,每单元取最大特征,并把所有坐标取整.这种整合会使图标与输入像素坐标错位,最多达到一个完整的特征图像;在 224x224 图像上看起来很小,但特征图像幅为 32 时后果严重.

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

现在每一个重视定位检测器都使用它,YOLOv7分钟,RT-DETR,Mask2Former也一样.

### 一段话理解RPN(RPN在一个段落)

在特征图中,每个位置放置K个不同尺寸和形状的框.为每个框预测目标存在分数与回归偏移,将它变成更贴合目标的框.按分数保留前约1,000个框,以IoU 0.7执行NMS,将剩余框交给任务头.

### 掩码头 (面具头)

对于RoIAlign之后的每个候选区,掩码头是微型全卷积网络 (Full Convolutional Network,FCN):四个3x3卷积,一个2倍反卷积,以及最终的1x1卷积,在`28x28`分辨率下产生`num_classes`个输出通道. 仅保留预测类对应通道,忽略其他通道.

将28x28 掩码的样本到候选区的原始像素尺寸,得到最终二值掩码.

### 损失 (损失)

面具R-CNN将增加五项损失:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`,我知道.`L_rpn_box`选区的目标存在性与回归损失
- `L_box_cls`任务头分类器在包含背景的 (C+1) 类上计算的交叉──
- `L_box_reg`任务头框细化平滑 L1 损失
- `L_mask`,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,

每个损失都有默认权重,火视觉实现其作为构建函数参数暴露.

### 输出格式 (输出格式)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

掩码已经是整幅图像的分辨率.

```figure
cv3-roialign-sampling
```

## 动手实现(建立它)

### 第1步:从零实现RoIA align(第一步:从零实现RoIA align)

这是一个更容易理解的组件.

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

每个数值都来自双线性采样位置.

### 第2步:与火视的RoIAlign比较(步骤2:与火视的RoIAlign比较)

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

设置`sampling_ratio=1`和 `aligned=True`时,两者差异在`1e-5`在内

### 第3步:加载预训练面具R-CNN(步骤3:加载预训练面具R-CNN)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600万参数,91类 科) 首类 ID 0 是背景,模型实际检测的类别从ID 1 开始──

### 第4步:运行推理(步骤4:运行推断)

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

掩码张量形状为`(N, 1, H, W)`△以0.5为值,得到每个物体的二值掩盖:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第5步:为自定义类别数替换任务头 (步骤5:换头进行定制类数计数)

常见微调配方是重用骨干、FPN和RPN,替换两个分类任务头.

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

`num_classes`必须包含背景类,因此使用4个物体类的数据集.`num_classes=5`,我知道.

### 第6步:结不需要训练的部分(第6步:冷不需要训练的东西)

小数据集上结骨干和FPN,只学习RPN 目标存在性与回归,以及两个任务头.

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

在只有500张图像的数据集中,这决定了模型是否正常或过于合适.

## 实际应用 (使用它)

火视中 面具R-CNN的完整训练循环为40 行,不同任务间基本不变,换数据集即可使用.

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

`targets`列表必须包含每图像字典,带有`boxes`,我知道.`labels`和 `masks`隐藏的原因`(num_instances, H, W)`根据模型`model.training`训练时返回五项损失字典,评估时返回预测列表.

`pycocotools`评估器同时输出框和掩码的mAP@IoU=0.5:0.95;必须看两个数值,才能知道瓶在边界框头还是掩码头.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-instance-vs-semantic-router.md`提出三个问题,选择实例、语义或全景分割,并给出具体起始模型的提示词――
- `outputs/skill-mask-rcnn-head-swapper.md`给定新的`num_classes`检测模型生成10行任务头替代代代码的技能.

## 练习(练习)

1. **（简单）**在100个随机框上,将你的RoIA与与`torchvision.ops.roi_align`比较,报告最大绝对差距. 再运行RoIPool,即2017年前的行为,显示近边界的框框会产生约12个特征图像的差距.
2. **（中等）**在包含50张图像的自定义数据集上微调`maskrcnn_resnet50_fpn_v2`任选两类,例如气球,鱼,路面坑洞,标志,训练20轮,报道掩码AP@0.5。
3. **（困难）**将面具R-CNN 掩盖头条从28x28 改为56x56 预测――测量改后的 mAP@IoU=0.75,解释收益或没有收益的原因如何符合预期边界精度和内存取舍――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870)首页:原始论文,第3节 路线是重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144)现在,我在车上看到一个车.
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html)微调循环参考
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md)几乎所有检测和分变体的生产实现和训练权重
