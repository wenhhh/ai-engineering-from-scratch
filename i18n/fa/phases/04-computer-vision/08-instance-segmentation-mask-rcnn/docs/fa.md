# 实例分割: ماسک R-CNN(قسمت سازی لحظه  ماسک R-CNN)

> برای سریعتر R-CNN 检测器 增加 یک بخش کوچک پنهان, تا مثال تقسیم شود.

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 端到端理 ماسک R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- از صفر به راه روآئلین، توضیح دهید چرا از روآئلین استفاده نمی شود
- استفاده از مشعل دید`maskrcnn_resnet50_fpn_v2`预训模型生成 تولید کیفیت نمونه掩码,正确解读输出格式
- در مجموعه داده های کوچک خود تعریف شده، با جایگزینی سر و سر چارچوب مرزی و سر مخفي،

## 问题(مشکل)

语义分割为每类提供一个掩码; مثال تقسیم为每物体提供一个掩码,即使两个物体属于同一类也如此.

ماسک R-CNN (اینگونه است که در سال 2017) از طریق تقسیم نمونه ها دوباره به عنوان یک مشکل حل شده است. طراحی بسیار واضح است، در 5 سال گذشته تقریبا هر نمونه تقسیم مقاله ها شامل تغییرات ماسک R-CNN است.

مشکل در زمینه ی مهندسی: نمونه: نقطه ی زاویه ی قابلمه ی کاندیدای با مرز تصویر در زمان معادل نیست، چگونه از میان قطع کردن اندازه ی ثابت را از منطقه ی مشخص می کنیم؟

## مفهوم

### 架构(عمارت)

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

باید پنج بخش رو درک کنم:

1. **骨干网络（Backbone）**: ImageNet  آموزش ResNet-50 یا ResNet-101, تولید مرحله ارتفاع 4、8、16、32 سطح ویژگی تصویر
2. **特征金字塔网络（Feature Pyramid Network，FPN）**: از بالا به پایین ارتباط به بالا به بالا به بالا ارتباط، به طوری که هر سطح دارای C通道丰富语义特征――检测时查询与目标尺寸匹配的 FPN层级――
3. **区域候选网络（Region Proposal Network，RPN）**: کوچک卷积头,在每个框位置预测这里有目标吗和如何细化框──每张图片产生约1000个候选区──
4. **感兴趣区域对齐（RoIAlign）**: از هر مربع در سطح FPN، از شکل قطعات خاص اندازه ثابت، به عنوان مثال 7x7 استفاده کنید.
5. **任务头（Heads）**دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی: دو سطحی:`28x28`دو ارزش پنهان شده

### چرا روآلاين و نه روآپول استفاده ميکني؟

原始快速R-CNN 使用感兴趣区域池化(区域 of Interest Pooling,RoIPool):将候选框分成网格,每单元取最大特征,并把所有坐标取整整.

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

RoIAlign  بدون نیاز به هزینه اضافی،就将COCO 掩码AP 提高34 个百分点──如今每重视定位检测器都使用它,YOLOv7 Seg、RT-DETR、Mask2Former 也一样──

### 一段话理解 RPN ((RPN در یک پاراگراف)

در هر موقعیت در نقشه مشخصی قرار دادن K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个

### 掩码头 ((کلاه ماسک)

برای هر منطقه ای که بعد از RoIAlign انتخاب می شود، مخفف اصلی یک شبکه کوچک و کامل است: چهار شبکه 3x3 卷积、 یک 2 برابر反卷积، و یک واحد نهایی 1x1 卷积، در`28x28`分辨率下产生 `num_classes`个输出通道―― فقط نگه داشتن پیش بینی طبقه به منظور منظور از مسیر، نادیده گرفتن دیگر مسیرها―― این خواهد پوشانده پیش بینی و طبقه حل──

۲۸×۲۸ 掩码 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 模样 

### 损失(خسائر)

ماسک آر-CNN پنج تا خسارت اضافه خواهد کرد:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls``L_rpn_box`:RPN 候选区的目标存在性与框归归损失
- `L_box_cls`: وظایف در شامل زمینه (C+1) 类上计算的交叉──
- `L_box_reg`::مسؤولیت در چارچوب دقیق ساده L1 损失
- `L_mask`۲۸×۲۸ 掩码输出 

هر ضرر دارای قدرت متذکر است، مشعل بینی 实现 آن به عنوان ساخت و ساز عملکرد پتانزم های افشا شده است.

### 输出格式(فورتومات خروجی)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

掩码已经是整幅图像的分辨率──28×28 检测头输出已在内部上采样──

```figure
cv3-roialign-sampling
```

## 动手实现(بنیادش کنید)

### 第 1 步: از صفر تحقق RoIAlign( مرحله 1: RoIAlign از ابتدا)

این یک بخش از ماسک R-CNN است که در آن به راحتی قابل درک است.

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

هر عدد از دو خطی از موقعیت گرفته شده است.

### 第 2 步: با RoIAlign torchvision مقایسه کنید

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

 تنظیم `sampling_ratio=1`و`aligned=True`时,两者误差在 `1e-5`...به داخل

### 第3 步:加载预训练 ماسک R-CNN( مرحله 3: بارگذاری یک ماسک پیش از آموزش R-CNN)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000参数,91 类 (COCO) ✿第一类 ID 0 是背景,模型实际检测的类别从 ID 1 开始──

### 第4 步:运行推理( مرحله 4: نتیجه گیری اجرا کنید)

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

掩码张量形状为 `(N, 1, H, W)`                                                                                                                                                                                                                                                              

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头( مرحله 5: سر ها را برای یک شمارش کلاس سفارشی تغییر دهید)

常见微调配方是复用骨干、FPN 和 RPN,替换两个分类任务头――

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

`num_classes` باید شامل زمینه کلاس باشد، بنابراین 4 دسته از اشیاء استفاده می شود `num_classes=5`

### 第6 步:结不需要训练的部分( مرحله 6: چیزی که نیاز به آموزش ندارد را منجمد کنید)

结骨干和FPN, فقط یاد بگیرید RPN  هدف وجود و بازگشت, و همچنین دو عنوان وظیفه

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

در مجموعه داده های تنها 500 عکس، این تصمیم می گیرد که آیا مدل مناسب است یا نه.

## 实际应用(استفاده کنید)

چرخه کامل آموزش ماسک R-CNN 40 行 است، وظایف مختلف اساسی تغییر نمی کند، تغییر مجموعه داده ها در حال حاضر قابل استفاده است.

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

`targets`لیست باید شامل هر کتابی باشد`boxes``labels`و`masks`، از جمله پنهان کردن`(num_instances, H, W)`۲ ارزش 张量―― براساس مدل `model.training`, آموزش زمان بازگشت پنج مورد از دست دادن لغت, ارزیابی زمان بازگشت پیش بینی لیست

`pycocotools`评估器 همزمانoutput box و掩码的 mAP@IoU=0.5:0.95; باید به دو عدد نگاه کند تا بفهمد که بطری در قاب حاشیه یا مخفف است.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-instance-vs-semantic-router.md`: سه سوال مطرح کرد، نمونه ای را انتخاب کرد، و یا تمام منظره را تقسیم کرد و یک مثال مشخص از مدل آغاز کرد.
- `outputs/skill-mask-rcnn-head-swapper.md`: بهشون تازه ای`num_classes`, برای هر مشعل مشاهده 检测模型生成十行任务头替代代代码的技能──

## تمرینات

1. **（简单）**در 100 تا قابه اي که با شما هماهنگ ميشه`torchvision.ops.roi_align`در مقایسه، گزارش بزرگترین تفاوت مطلق. در ادامه، روپیول، یعنی رفتارهای قبل از سال 2017، نشان می دهد که در نزدیکی مرز، حدود 12 تفاوت تصویر خاص ایجاد می کند.
2. **（中等）**در مجموعه داده های تعاریفی شامل 50张 تصویر`maskrcnn_resnet50_fpn_v2`,任选两类,例如气球、鱼、路面坑洞、标志──结骨干,训练 20轮次,报告掩码 AP@0.5──
3. **（困难）**برای مقایسه ماسک R-CNN  مخفف صفحه از 28x28  تغییر به 56x56  پیش بینی  mAP@IoU=0.75                                                                                                                                                                                                                                              

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 رویا لینین 是重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): کوچک تر
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): تقریبا تمام آزمایش و تقسیم متغیرها تولید و تحقق و آموزش قدرت
