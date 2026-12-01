# 实例分割:قناع R-CNN(تقسيم الحالة قناع R-CNN)

> لسرعة R-CNN 检测器增加一个小型掩码分支,就得到实例分化──难点是RoIAlign,而且比看起来更难──

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 端到端理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- من التحقق من خط الـ RoIA, شرح لماذا لم يعد يستخدم RoIPool
- استخدام مشعل رؤية `maskrcnn_resnet50_fpn_v2`预训练模型生成生产质量实例掩码,正确解读输出格式
- في مجموعة بيانات ذاتية تعريف صغيرة، من خلال استبدال الرأس الحدودي والرأس الحجري، لتنظيم القاعدة العظمية

## مشكلة (المشكلة)

语义分割为每类提供一个掩码; مثال تقسيم لكل كائن يوفر掩码, حتى لو كان اثنين من الكائنات تنتمي إلى نفس الفئة كذلك.

ماسك R-CNN ((هي 等,2017) من خلال إعادة صياغة تقسيم الحالات لتحل هذه المشكلة. التصميم واضح جدا، بعد خمس سنوات تقريبا كل مقال تقسيم الحالات هو ماسك R-CNN 变体; torchvision 实现 حتى الآن ما زال منتجات مجموعة صغيرة من البيانات الاختيار المتفق عليها.

مشكلة في مجال الهندسة هي: كيفية تقسيم منطقة ذات حجم ثابت؟ كيفية إصلاح الخطأ في كل مكان فقدان نقطة صفر على عدد قليل من المخططات 百分点──

## مفهوم (المفهوم)

### 架构(الهيكل)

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

1. **骨干网络（Backbone）**: ImageNet  تدريبات ResNet-50 أو ResNet-101, تسبب ارتفاع قدم إلى 4、8、16、32 من الصفوف الخصائص
2. **特征金字塔网络（Feature Pyramid Network，FPN）**: التواصل من الأعلى إلى الأسفل إضافة إلى التواصل، بحيث كل مستوى له خصائص C通道丰富语义.
3. **区域候选网络（Region Proposal Network，RPN）**: حلقة صغيرة، في كل مربع موقع التنبؤ  هنا هناك أهداف  و كيفية تحسين مربع 🏼 كل صورة تنتج حوالي 1000 个候选区。
4. **感兴趣区域对齐（RoIAlign）**: من أي مربع على مستوى FPN ، تمثل قطعة خصائص ذات الحجم الثابت ، على سبيل المثال 7 × 7 ⋅ استخدام خيطين ، عدم قياسها ⋅
5. **任务头（Heads）**: الصفوف الحدودية المرتبة على الصفوف المحددة والخيار ، والصفوف الصغيرة للمنتجات لكل منطقة المرشحة`28x28`ثمن المخفف

### لماذا تستخدم رويالين وليس رويبول

المجموعة المشتركة: المجموعة المشتركة للمناطق المشتركة: المجموعة المشتركة للمناطق المشتركة: المجموعة المشتركة للمناطق المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المشتركة: المجموعة المجموعة المشتركة: المجموعة المشتركة: المجموعة المكونة المشتركة: المجموعة المكونة المكونة المكونة: المكونة المكونة المكونة: المكونة المكونة: المكونة المكونة المكونة: المكونة المكونة: المكونة: المكونة المكونة: المكونة المكونة: المكونة: المكونة: المكونة: المكونة: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: المكون: الم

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

رويالين  بدون حاجة إلى مزيد من التكلفة، على وشك رفع كوكو 掩码 AP 提高 34 个百分点──如今每重视定位的检测器都使用它,YOLOv7 seg、RT-DETR、Mask2Former 也一样──

### 一段话理解 RPN ((ال RPN في فقرة واحدة)

في كل موقع في الرسم البياني وضع K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个

### 掩码头 ((رأس القناع)

على كل منطقة مرشحة بعد خط الروتين، فإن المخطوطة هي شبكة صغيرة كاملة من المكونات (Full Convolutional Network,FCN): أربعة 3x3 卷积、 واحد 2x反卷积، فضلا عن 1x1 卷积، في`28x28`تظهر في`num_classes`个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输出通道. 个输入通道.

وضع 28 × 28 掩码 على النموذج إلى حجم الصورة الأصلية لمنطقة المرشحين، تحصل على الثاني قيمة掩码.

### 损失(خسائر)

ستضيف " ماسك آر سي إن " خمسة خسائر:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`.`L_rpn_box`: وجود و إعادة إصدار الأهداف في منطقة المرشحين في RPN
- `L_box_cls`: المهام الرئيسية فئة فئة الحسابات في المحتويات خلفية (C+1)
- `L_box_reg`: المهام الصفحة المحددة
- `L_mask`28x28 掩码输出 

كل خسارة لها الوزن المتبني، وبرنامج التشويق لتحقيقها كعاملات تشكيل

### 输出格式(صيغة الخروج)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

المظهر هو بالفعل هو كامل حجم الصورة في التوصل إلى القرارات.

```figure
cv3-roialign-sampling
```

## 动手实现(بنيها)

### 第 1 步: من التحقق من التخطيط المطلوب

هذا هو جزء من قناة R-CNN التي يسهل فهمها من الكتب.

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

كل قيمة من المواقع ذات الخطين. لا تأخذ كاملة، لا تتقييم، ولا تخسر التعدد.

### 第 2 步: مع مشعل رؤية رايا خطة مقارنة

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

 إعداد `sampling_ratio=1`和 `aligned=True`时,两者误差在 `1e-5`فى الداخل

### 第 3 步:加载预训练 ماسك R-CNN(خطوة 3: تحميل ماسك R-CNN مسبقًا تدريب)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000参数,91 类(COCO) ⋅第一类 ID 0 是背景,模型实际检测的类别从 ID 1 开始──

### 第4 步:运行推理(خطوة 4: إضافة الاستنتاج)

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

### 第 5 步:为自定义类别数替换任务头(خطوة 5: تبادل الرؤوس لعدة فئات مخصصة)

常见微调配方是重用骨干、FPN 和 RPN,بدل من نوعين من المهام.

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

`num_classes`يجب أن يحتوي على فئات خلفية، لذلك هناك 4 مجموعات بيانات من فئات الأشياء تستخدم`num_classes=5`.

### 第6 步:结不需要训练的部分(خطوة 6: تجميد ما لا يحتاج إلى تدريب)

 小数据集上结骨干和FPN, فقط تعلم RPN  هدف وجود وعودة, فضلا عن مشروعين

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

في مجموعة بيانات فقط من 500 صورة، هذا يحدد ما إذا كان النموذج عادي أو غير مناسب.

## 实际应用(استعمل ذلك)

مدة تدريب كاملة لـ R-CNN 40 行، مختلف المهام间基本不变,换数据集即可使用──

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

`targets`يجب أن تتضمن هذه القائمة كتاباً في صورة`boxes`.`labels`和 `masks`، من بينها مخفي`(num_instances, H, W)`√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √`model.training`, التدريبات العودة إلى 5 نقاط خسارة, تقييمات العودة إلى قائمة التنبؤات

`pycocotools`评估器同时输出框和掩码的 mAP@IoU=0.5:0.95; يجب أن ننظر إلى اثنين من القيم، كي نعرف عبارة عن بطاقة في الحدود أو مخبأة.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-instance-vs-semantic-router.md`: طرح ثلاثة أسئلة، اختيار مثالات أو كلام أو تمزيق المشهد، ومعطاة النموذج المحدد التشريع.
- `outputs/skill-mask-rcnn-head-swapper.md`: إعطاء جديدة `num_classes`، لتحديد المصابيح 检测模型生成十行任务头替代代代码的技能──

## 练习(تمارين)

1. **（简单）**على 100 مربع عشوائي، سوف تتوافق مع المملكة الخاصة بك`torchvision.ops.roi_align`مقارنةً، فإن أكبر اختلاف مطلق في تقرير التطبيقات، أي أنّ السلوكيات التي كانت موجودة قبل عام 2017، التي تظهر بالقرب من الحدود، ستخلق حوالي 12 تناقض في الصور المميزة.
2. **（中等）**في مجموعة بيانات تعريفية ذاتية تحتوي على 50 صورة`maskrcnn_resnet50_fpn_v2`,任選兩類,例如气球、魚、路面坑洞、标志──结骨干, تدريب 20 دورة, 報告掩码 AP@0.5──
3. **（困难）**لنقوم بتحويل قناة R-CNN  مخفية من 28 × 28  تحويل إلى 56 × 56  توقعات ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 رويا لين هو重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): ميكروتيك
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): تقريبا كل اختبارات وتقسيم المتغيرات لإنتاج وتحقيق وتدريب الوزن
