# 实例分割:Mask R-CNN(Instance Segmentation  Mask R-CNN)

> Để tăng tốc độ R-CNN 检测器 tăng một bộ phận ẩn nhỏ, có thể được phân chia như vậy.

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 端到端理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- Từ zero thực hiện RoIAlign, giải thích tại sao không sử dụng RoIPool
- Sử dụng torchvision của `maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- Trong tập dữ liệu tự định nhỏ, bằng cách thay đổi khung biên giới và đầu ẩn, kết nối xương để điều chỉnh R-CNN Mask

## 问题(Vấn đề)

语义分割为每类提供一个掩码; 例分为每物体提供一个掩码,即使两个物体属于同一类也如此.

Mask R-CNN (Hô hình 2017) thông qua việc phân chia các thí dụ tái thể hiện để giải quyết vấn đề này.

困难的工程问题是采样: 候选框角点与像素边界不对齐时,如何从中裁出固定尺寸特征区域?处理错误会在各处损失零点几个mAP 百分点──感兴趣区域对齐(Region of Interest Align,RoIAlign) là câu trả lời──

## 概念(The Concept)

### 架构(Khảo trúc)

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

1. **骨干网络（Backbone）**:ImageNet  đào tạo của ResNet-50 hoặc ResNet-101, tạo ra bước幅 là 4、8、16、32 cấp độ đặc điểm hình ảnh
2. **特征金字塔网络（Feature Pyramid Network，FPN）**Từ trên xuống tiếp nối tiếp nối tiếp nối, làm cho mỗi cấp có các đặc điểm của C 通道丰富语义――检测时查询与目标尺寸匹配的 FPN级――
3. **区域候选网络（Region Proposal Network，RPN）**: nhỏ, ở mỗi khung vị trí dự đoán  có mục tiêu  và  làm thế nào để tinh chỉnh khung ;; mỗi bức ảnh tạo ra khoảng 1000 个候选区。
4. **感兴趣区域对齐（RoIAlign）**Từ bất kỳ khung nào trên cấp độ FPN, lấy các khối đặc điểm kích thước cố định, ví dụ 7x7── sử dụng hình dạng hai tuyến, không định lượng──
5. **任务头（Heads）**: hai tầng khung biên giới chịu trách nhiệm phân tích khung và chọn loại, còn có một khối nhỏ để mỗi khu vực ứng cử xuất `28x28`2 giá trị ẩn chứa

### Tại sao dùng RoIAlign chứ không phải RoIPool?

原始快速R-CNN 使用感兴趣区域池化(Region of Interest Pooling,RoIPool): sẽ được phân chia thành lưới, mỗi đơn vị lấy đặc điểm tối đa,并把所有坐标取整整.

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

RoIAlign 无需额外代价,就将COCO 掩码AP 提高34个百分点──如今每个重视定位的检测器都使用它,YOLOv7 seg、RT-DETR、Mask2Former 也一样──

### 一段话 hiểu RPN(RPN trong một đoạn)

Trong mỗi vị trí, đặt K 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 

### 掩码头(Mặt mặt nạ)

Đối với mỗi khu vực ứng cử sau RoIAlign, ẩn chứa là mạng lưới toàn khối nhỏ (Full Convolutional Network,FCN): bốn khối 3x3 卷、 một khối 2 lần ngược khối, và cuối cùng là 1x1 卷积, trong`28x28`分辨率下产生 `num_classes`个输出通道. Chỉ giữ lại dự đoán phân loại đối với các đường lối, bỏ qua các đường lối khác.

Đặt 28x28 掩码 trên mẫu đến kích thước hình ảnh ban đầu của khu vực ứng cử viên, nhận được kết quả 2 掩码.

### 损失(Khối mất)

Mask R-CNN sẽ mất thêm 5 phần:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls``L_rpn_box`: RPN 候选区的目标存在性与框归归损失──
- `L_box_cls`: nhiệm vụ đầu phân loại trong chứa bối cảnh (C+1) 类上计算的交叉──
- `L_box_reg`: nhiệm vụ đầu khung chi tiết của sự bình thường L1 损失
- `L_mask`:28x28 掩码输出 trên từng hình ảnh

Mỗi lỗ có quyền mặc định, torchvision 实现将其作为构建函数参数暴露.

### 输出格式(Phương thức đầu ra)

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

## 动手实现(Construit It)

### 第 1 步: Từ零实现 RoIAlign(Step 1: RoIAlign từ đầu)

Đây là một bộ phận của R-CNN Mask có thể dễ hiểu hơn so với văn bản.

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

Mỗi số lượng đều đến từ vị trí có tính hai chiều không lấy cả không đo, cũng không mất độ.

### 第 2 步: 与火视的 RoIAlign 比较(Step 2: So sánh với火视的 RoIAlign)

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

设置 `sampling_ratio=1`和 `aligned=True`时,两者差差在 `1e-5`Trong

### 第 3 步:加载预训练 Mask R-CNN(Bước 3: Lắp một Mask R-CNN được huấn luyện trước)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000参数,91 类(COCO)。第一类 ID 0 是背景,模型实际检测的类别从 ID 1 开始──

### 第 4 步:运行推理(Bước 4: Đi kết luận)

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

掩码张量形状为 `(N, 1, H, W)` Với 0,5  giá trị, nhận được 2  giá trị của mỗi vật thể:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(Bước 5: Thay đổi các đầu cho một con số lớp tùy chỉnh)

常见微调配方是复用骨干、FPN 和 RPN, thay thế hai phân loại nhiệm vụ.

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

`num_classes`必须包含背景类, vì vậy có 4 loại vật liệu sử dụng tập hợp dữ liệu `num_classes=5`

### 第 6 步:结不需要训练的部分(Bước 6: Đóng băng những gì không cần đào tạo)

小数据集上结骨干和FPN, chỉ học RPN 目标存在性与归归,以及两个任务头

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

Trong chỉ 500 hình ảnh, nó quyết định mô hình có được nhận được bình thường hay không.

## 实际应用( Sử dụng nó)

Trình tập tập toàn bộ của R-CNN dài 40 行, các nhiệm vụ khác nhau không thay đổi, thay đổi tập dữ liệu là có thể sử dụng:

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

`targets`Danh sách phải bao gồm từng hình ảnh,带有`boxes``labels`和 `masks`, trong đó là ẩn chứa`(num_instances, H, W)`二值张量──模型根据 `model.training`, training时返回五项损失字典,评估时返回预测列表──

`pycocotools`评估器 đồng thời xuất khung và ẩn chứa của mAP@IoU=0.5:0.95; phải xem hai số giá trị, để biết là chai  ở biên giới khung đầu hay ẩn chứa đầu.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-instance-vs-semantic-router.md`: đưa ra ba vấn đề, chọn thí dụ, ngữ义 hoặc toàn cảnh chia, và đưa ra các lời khuyên cụ thể cho mô hình bắt đầu.
- `outputs/skill-mask-rcnn-head-swapper.md`: Đặt mới `num_classes`, để xem ngọn đuốc tùy chọn 检测模型生成十行任务头替代代代码的技能──

## 练习(Các bài tập)

1. **（简单）**Trong 100 khung tự động, sẽ làm cho bạn phù hợp với RoIA`torchvision.ops.roi_align`So sánh, báo cáo lớn nhất đối với sự khác biệt.
2. **（中等）**Trong tập dữ liệu tự định nghĩa chứa 50张 hình ảnh`maskrcnn_resnet50_fpn_v2`,任选两类,例如气球、鱼、路面坑洞、标志──结骨干,训练 20轮次,报告掩码 AP@0.5──
3. **（困难）**Để làm cho mặt nạ R-CNN  ẩn đầu từ 28x28  thay đổi thành 56x56  dự đoán.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870):原始论文,第 3 节 RoIAlign 是重点
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): 微调循环参考
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md): Hầu hết các biến thể kiểm tra và phân chia sản xuất thực hiện và đào tạo quyền trọng lượng
