# 实例分割:मास्क R-CNN(इंस्टेंस सेगमेंट मास्क R-CNN)

> तेजी से आर-सीएनएन जांचकर्ता एक छोटे से छिपा हुआ शाखाओं को बढ़ाने के लिए, उदाहरणों को विभाजित करने के लिए मिलता है।

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 端到端理 मास्क आर-सीएनएन 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- RoIAlign को शून्य से प्राप्त करने से, समझाएँ कि RoIPool का उपयोग क्यों नहीं किया जाता है
- उपयोग टर्चविजन के `maskrcnn_resnet50_fpn_v2`预训练模型生成生产质量的 उदाहरण掩码,正确解读输出格式
- छोटे स्व-परिभाषित डेटा संग्रह में, सीमा सीमा फ्रेम हेड और कवर हेड को बदलकर, मास्क आर-सीएनएन को छोटा करने के लिए

## 问题(प्रश्न)

语义分为每类提供一个掩码; उदाहरण分为每物体提供一个掩码, भले ही दो वस्तुएं एक ही श्रेणी में हों।

मास्क आर-सीएनएन (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CNN) (R-CN) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (

困难的工程问题是采样:候选框角点与像素边界不对齐时,如何从中裁出固定尺寸特征区域?处理错误会在各处损失零点几个mAP 百分点──感兴趣区域对齐(Region of Interest Align,RoIAlign)就是答案──

## 概念(कन्सेप्ट)

### 架构(आर्किटेक्चर)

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

1. **骨干网络（Backbone）**ImageNet  प्रशिक्षण के ResNet-50 या ResNet-101, उत्पन्न चरण चौड़ाई 4、8、16、32 स्तर विशेषता छवियों
2. **特征金字塔网络（Feature Pyramid Network，FPN）**: ऊपर से नीचे तक कनेक्ट करें, प्रत्येक स्तर में सी के गुण हों।
3. **区域候选网络（Region Proposal Network，RPN）**: लघु卷积头, प्रत्येक 框位置预测 यहाँ लक्ष्य है और  कैसे 框细化── प्रति 张图像产生大约1000个候选区──
4. **感兴趣区域对齐（RoIAlign）**: किसी भी FPN स्तर पर किसी भी फ़्रेम में, जैसे कि 7x7 के आकार के लक्षण ब्लॉक, उदाहरण के लिए, उपयोग करें द्वि-लाइनर, नमाज नहीं
5. **任务头（Heads）**: दो स्तरीय सीमाएँ फ़ोक्स हेड जो फ़ोक्स को विस्तृत करने और फ़ोक्स चुनने के लिए जिम्मेदार हैं, प्रत्येक उम्मीदवार क्षेत्र के लिए एक अन्य छोटा फ़ोक्स हेड जो आउटपुट के लिए जिम्मेदार है `28x28`दोहरे मूल्य को छुपाए रखना

### क्यों RoIAlign और नहीं RoIPool के लिए

आर आर सीएनएन प्रयोग感兴趣区域池化(Region of Interest Pooling,RoIPool): उम्मीदवारों के लिए एक चयनित क्षेत्र में विभाजित होना चाहिए, प्रत्येक इकाई को अधिकतम विशेषताएं प्राप्त होती हैं, और सभी को एक साथ जोड़ना चाहिए।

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

RoIAlign  बिना अतिरिक्त लागत के, हम COCO 掩码 AP 提高 34 个百分点── आज प्रत्येक重视定位的检测器都使用它,YOLOv7 सेग、RT-DETR、Mask2Former भी वैसे ही──

### 一段话理解 RPN(एक पैराग्राफ में RPN)

प्रत्येक स्थान पर K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个

### 掩码头(मास्क सिर)

RoIAlign के बाद प्रत्येक उम्मीदवार क्षेत्र के लिए, कवरडॉड हेड माइक्रो-टाइप फुल-वॉल्यूशन नेटवर्क (Full Convolutional Network,FCN) हैः चार 3x3 वॉल्यूशन, एक 2 गुना प्रति वॉल्यूशन, तथा अंतिम 1x1 वॉल्यूशन,`28x28`分辨率下 उत्पन्न `num_classes`个输出通道―― केवल पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान वर्ग के लिए पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में पूर्वानुमान के रूप में उपयोग किया गया है।

28x28 掩码 पर नमूना को उम्मीदवार क्षेत्र के मूल चित्र आकार तक ले जाएं, अंतिम 2 मान掩码 प्राप्त करें

### 损失(हानि)

मास्क आर-सीएनएन 5 नुकसान होगाः

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls``L_rpn_box`:आरपीएन 候选区的目标存在性与框归归损失──
- `L_box_cls`:任务头分类器在包含背景的 (C+1) 类上计算的交叉──
- `L_box_reg`: टास्क टास्क फोर्स की परिष्कृतता
- `L_mask`२८x२८ 掩码输出 पर क्रमशः

प्रत्येक हानि का एक स्वीकृत भार होता है, जो कि एक निर्माण कार्य के रूप में प्रकट होता है।

### 输出格式(आउटपुट प्रारूप)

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

## 动手实现(यह निर्माण)

### 第 1 步: From零实现 RoIAlign(चरण 1: खरोंच से RoIAlign)

यह मास्क आर-सीएनएन में देखने के लिए कोड से अधिक समझने के लिए आसान है।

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

प्रत्येक संख्यात्मक मान दोतरफा स्थान से है।

### 第 2 步:与火视的 RoIAlign比较(चरण 2:火视的 RoIAlign से तुलना करें)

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

 सेटिंग `sampling_ratio=1`和 `aligned=True`时,两者误差在 `1e-5`में

### 第 3 步:加载预训练 मास्क आर-सीएनएन(चरण 3: एक पूर्व प्रशिक्षित मास्क आर-सीएनएन लोड करें)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000参数,91 类 (COCO) ⋅ प्रथम श्रेणी ID 0 है पृष्ठभूमि, मॉडल वास्तविक परीक्षण के वर्ग से ID 1 开始──

### 第 4 步:运行推理(चरण 4: निष्कर्षण चलाएं)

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

掩码张量形状为 `(N, 1, H, W)` 0.5 के लिए, प्रत्येक वस्तु के दो-मूल्य छिपा हुआ मिलता हैः

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(चरण 5: कस्टम वर्ग गणना के लिए सिर स्विच)

常见微调配方是重用骨干、FPN和RPN, दो分类任务头的替换.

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

`num_classes` पृष्ठभूमि वर्गों को शामिल करना चाहिए, इसलिए 4 वस्तु वर्गों के डेटा संग्रह का उपयोग करना चाहिए `num_classes=5`

### 第6 步:结不需要训练的部分(步骤 6: प्रशिक्षण की आवश्यकता नहीं है जो फ्रीज)

骨干和FPN, केवल RPN 目标存在性与归归,以及两个任务头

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

केवल 500 छवियों के डेटा सेट पर, यह निर्धारित करता है कि मॉडल सामान्य है या अनुचित है।

## 实际应用(इसे उपयोग करें)

मशाल दृष्टि 中 मास्क आर-सीएनएन का पूर्ण प्रशिक्षण चक्र 40 行 है, विभिन्न कार्य间基本不变,换数据集即可使用──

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

`targets`सूची में प्रति छवि लिपि शामिल होनी चाहिए, साथ में `boxes``labels`和 `masks`, जिसमें से छिपा हुआ है`(num_instances, H, W)`√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √`model.training`, प्रशिक्षण में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में वापसी में

`pycocotools`评估器同时输出框和掩码的 mAP@IoU=0.5:0.95; दो मानों को देखना होगा, ताकि पता चल सके कि बोतल  सीमा के फ्रेम में है या掩码头

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-instance-vs-semantic-router.md`: तीन प्रश्न प्रस्तुत करते हैं, उदाहरण चुनते हैं, अर्थों या पूर्ण दृश्यों को विभाजित करते हैं, और विशिष्ट प्रारम्भिक मॉडल के सुझाव शब्द देते हैं।
- `outputs/skill-mask-rcnn-head-swapper.md`: नया निर्धारित `num_classes`, 检测模型生成十行任务头替代代码的技能──

## 练习(अनुশীলन)

1. **（简单）**100 के साथ अपने RoIA align करने के लिए`torchvision.ops.roi_align`तुलना करें, रिपोर्ट मेस्ट अप्सर्व डिफरेंस। पुनःप्रक्रिया रोइपॉल, यानी 2017 से पहले के व्यवहार, सीमा के पास के फ्रेम प्रदर्शित करते हुए लगभग 12  विशेषता चित्रों के अंतर उत्पन्न करते हैं।
2. **（中等）**50 张 छवियों के स्वयं परिभाषित डेटा संग्रह पर सूक्ष्म समायोजन`maskrcnn_resnet50_fpn_v2`,任选两类,例如气球、鱼、路面坑洞、标志──结骨干,训练 20轮次,报告掩码 AP@0.5──
3. **（困难）**मास्क आर-सीएनएन को 28x28 से 56x56 में बदला जाना 预测── माप परिवर्तन पूर्ववर्ती mAP@IoU=0.75, व्याख्या लाभ या लाभहीनता के कारणों को कैसे अपेक्षित सीमा सटीकता और内存取舍 से मेल खाती है।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 रोयलिन 是重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): लघु संशोधन
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): लगभग सभी परीक्षण और विभाजन चर के उत्पादन और प्रशिक्षण के लिए अधिकार
