---
id: detection-segmentation
title: 目标检测与图像分割横向对比
code: DC
subtitle: 边界框、像素掩码、实例掩码、关键点与文本提示分割：输出形态、损失函数、指标与排错全景对比。
hue: 355
sources: phases/04-computer-vision/06-object-detection-yolo, phases/04-computer-vision/07-semantic-segmentation-unet, phases/04-computer-vision/08-instance-segmentation-mask-rcnn, phases/04-computer-vision/21-keypoint-pose, phases/04-computer-vision/24-sam3-open-vocab-segmentation
source_hash: bca46762a237299c
---

## 任务形态横向对比
type: comparison
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/21-keypoint-pose/docs/en.md, phases/04-computer-vision/24-sam3-open-vocab-segmentation/docs/en.md

| 任务 | 输出张量 | 评测指标 |
|---|---|---|
| 目标检测（YOLO） | `(N, H, W, num_anchors, 5 + C)` | mAP@0.5:0.95、AP@0.5 |
| 语义分割（U-Net） | `(N, C, H, W)` | 各类别 IoU、mIoU、Dice |
| 实例分割（Mask R-CNN） | `(N, 1, H, W)` | Mask AP 与框 mAP |
| 姿态估计（热图） | `(N, K, H, W)` | OKS、PCK |
| 开放词汇（SAM 3） | 框 + 标签 + 置信度 + 掩码 + 实例 ID | Mask IoU |

## 技术选型指南
type: concepts
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/21-keypoint-pose/docs/en.md, phases/04-computer-vision/24-sam3-open-vocab-segmentation/docs/en.md

- **YOLO 式检测器**：单次前向传播即可实时输出所有检测框与类别。
- **U-Net 语义分割**：为每个像素分配唯一类别；两辆紧挨的汽车会合并成同一块区域。
- **Mask R-CNN 实例分割**：为每个独立目标生成单独掩码，即使同类相邻目标也不混淆。
- **全景分割（Panoptic）**：每个像素归属明确类别，同时每个独立实例拥有全局唯一 ID。
- **自顶向下姿态估计**：关键点定位精度最高，但计算开销随画面人数线性上升。
- **自底向上姿态估计**：适合密集人群场景，任意人数规模下均可保持恒定耗时。
- **SAM 3**：针对给定名词短语，单次前向传播即可产出全部掩码与实例 ID。
- **Grounded SAM 2 或 YOLO-World**：适合需要替换检测器或遵循不同开源协议的场景；YOLO-World 擅长高帧率出框。

## Mask R-CNN 架构
type: architecture
from: phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

```arch
node | img | 1,1 | 输入 | 图像张量 | client
node | bb | 2,1 | ResNet 骨干 | 步长 4, 8, 16, 32 | model
node | fpn | 3,1 | FPN | 自顶向下 + 横向连接
node | rpn | 4,1 | RPN | ~1000 候选框，NMS 0.7
node | ra | 4,2 | RoIAlign | 双线性插值，不取整
node | bh | 3,2 | 检测框头 | 分类 + 框精修
node | mh | 2,2 | 掩码头 | 每类 28x28 输出
node | out | 1,2 | 输出 | 框 + 类别 + 掩码
edge | img | bb |
edge | bb | fpn |
edge | fpn | rpn |
edge | rpn | ra | top-K 候选框
edge | ra | bh | 7x7
edge | ra | mh | 14x14
edge | bh | out | NMS
edge | mh | out |
```

## YOLO 推理后处理流程
type: flow
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/code/main.py

1. **检测头**：单层 1x1 卷积直接输出 `(N, H, W, num_anchors, 5 + C)`。
2. **解包锚框**：每个锚框包含 `tx, ty, tw, th, obj` 与 C 个类别 logits。
3. **计算得分**：`sigmoid(obj)` 乘以最高类别的概率 sigmoid 值。
4. **置信度过滤**：丢弃综合得分低于 `conf_threshold` 的候选框。
5. **坐标解码**：中心点为 sigmoid 偏移加上网格坐标再乘以 `stride`；尺寸为先验锚框乘以 `np.exp`。
6. **非极大值抑制**：调用 `nms(boxes, scores, iou_threshold)` 为每个物体保留唯一最优框。
7. **返回结果**：返回 `boxes[keep], scores[keep], classes[keep]`。

## 核心公式
type: concepts
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/21-keypoint-pose/docs/en.md

- **YOLO 输出维度**：$S \times S \times B(5 + C)$；VOC 数据集取 S=13、B=2、C=20 时每个网格输出 50 维。
- **坐标解码公式**：$c_x = (\sigma(t_x) + \mathrm{cell}_x) \cdot \mathrm{stride}$，$w = a_w e^{t_w}$
- **IoU（交并比）**：交集面积除以并集面积；传统命中判定要求 IoU >= 0.5。
- **mAP@0.5:0.95**：在 IoU 阈值 0.5, 0.55, ..., 0.95 上平均得到的 COCO 标准指标。
- **Dice 系数**：$2 \sum p y / (\sum p + \sum y + \epsilon)$，对应损失函数为 1 - Dice。
- **IoU 换算 Dice**：$\mathrm{Dice} = 2 \cdot \mathrm{IoU} / (1 + \mathrm{IoU})$
- **Mask R-CNN 总损失**：rpn_cls + rpn_box + box_cls + box_reg + mask。
- **关键点热图真值**：$\exp(-((x - c_x)^2 + (y - c_y)^2) / 2\sigma^2)$

## 非极大值抑制实现
type: annotated-code
lang: python
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/code/main.py

```python
def nms(boxes, scores, iou_threshold=0.45):
    order = np.argsort(-scores)                  # 最高分框排在最前
    keep = []
    while len(order) > 0:
        i = order[0]
        keep.append(i)
        if len(order) == 1:
            break
        rest = order[1:]
        ious = box_iou(boxes[[i]], boxes[rest])[0]
        order = rest[ious <= iou_threshold]      # 剔除重叠度过高的冗余框
    return np.array(keep, dtype=np.int64)
```

## U-Net 损失函数
type: annotated-code
lang: python
from: phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/code/main.py

```python
def dice_loss(logits, targets, num_classes, eps=1e-6):
    probs = F.softmax(logits, dim=1)
    targets_one_hot = F.one_hot(targets, num_classes).permute(0, 3, 1, 2).float()
    dims = (0, 2, 3)                                    # 沿 batch、H、W 维度归约
    intersection = (probs * targets_one_hot).sum(dim=dims)
    denom = probs.sum(dim=dims) + targets_one_hot.sum(dim=dims)
    dice = (2 * intersection + eps) / (denom + eps)     # eps 防止缺失类别除零
    return 1 - dice.mean()                              # 宏平均 Dice 损失
def combined_loss(logits, targets, num_classes, lam=1.0):
    ce = F.cross_entropy(logits, targets)               # 形状 (N, C, H, W) 与 (N, H, W)
    dc = dice_loss(logits, targets, num_classes)
    return ce + lam * dc, {"ce": ce.item(), "dice": dc.item()}
```

## 微调 Mask R-CNN
type: annotated-code
lang: python
from: phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/code/main.py

```python
model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
in_features = model.roi_heads.box_predictor.cls_score.in_features
model.roi_heads.box_predictor = FastRCNNPredictor(in_features, num_classes)  # 需计入背景类
in_features_mask = model.roi_heads.mask_predictor.conv5_mask.in_channels
model.roi_heads.mask_predictor = MaskRCNNPredictor(in_features_mask, 256, num_classes)
for p in model.backbone.parameters():
    p.requires_grad = False                      # 同时冻结了 FPN 层参数
loss_dict = model(images, targets)               # 训练模式：返回各项损失字典
losses = sum(loss for loss in loss_dict.values())
binary_masks = (p['masks'] > 0.5).squeeze(1)     # 评估模式：输出 (N, H, W)
```

## 代码中的常见任务
type: task-table
from: phases/04-computer-vision/06-object-detection-yolo/code/main.py, phases/04-computer-vision/07-semantic-segmentation-unet/code/main.py, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/code/main.py, phases/04-computer-vision/21-keypoint-pose/code/main.py, phases/04-computer-vision/24-sam3-open-vocab-segmentation/code/main.py, phases/04-computer-vision/24-sam3-open-vocab-segmentation/docs/en.md

| 任务 | 代码 |
|---|---|
| 成对计算边界框 IoU | `box_iou(boxes_a, boxes_b)` |
| 将检测头张量解码为框 | `postprocess(pred_tensor, anchors, stride)` |
| 计算逐类别分割 IoU | `iou_per_class(logits, targets, num_classes)` |
| 从特征图中精确裁剪区域 | `roi_align_single(feature, box)` |
| 将热图转为 (x, y) 坐标 | `heatmap_to_coords(heatmaps)` |
| 亚像素级关键点精修 | `subpixel_refine(heatmaps)` |
| 将句子拆分为概念短语 | `split_concepts(sentence)` |
| SAM 3 文本提示分割 | `processor.set_text_prompt(inputs, "<concept>")` |

## 默认配置
type: defaults
from: phases/04-computer-vision/06-object-detection-yolo/code/main.py, phases/04-computer-vision/07-semantic-segmentation-unet/code/main.py, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/21-keypoint-pose/code/main.py

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `iou_threshold` | 0.45 | 目标检测中的 NMS 阈值 |
| `conf_threshold` | 0.25 | 目标置信度乘以最高类别概率 |
| `lambda_coord` | 5.0 | 边界框坐标损失权重（YOLOv1 比例） |
| `lambda_noobj` | 0.5 | 防止大量空白网格主导损失 |
| RPN NMS IoU | 0.7 | 在保留前约 1,000 个候选框时使用 |
| 掩码二值化阈值 | 0.5 | 将浮点概率掩码转为二值掩码 |
| 热图高斯 `sigma` | 2.0 | 每个关键点的高斯平滑核标准差 |
| Dice 权重 `lam` | 1.0 | 总损失为 ce 加上 lam 乘以 dice |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 仅在高阈值下 mAP@0.5:0.95 偏低 | 边界框回归定位不够精确 | 改用 CIoU 或 DIoU 等更优框回归损失 |
| 精确率高但召回率很低 | 检测阈值过于保守 | 适当下调置信度过滤阈值 |
| 同一物体出现大量重叠框 | 相邻锚框重复预测 | 以 0.45 阈值运行 NMS 去重 |
| 像素准确率达 99% 但掩码全空 | 背景像素在样本中占绝对多数 | 在交叉熵损失中叠加 Dice 损失 |
| mIoU 看似不错但实际体验差 | 某个仅占 15% 的小类别被掩盖 | 按类别分别汇报独立的 IoU |
| 分割边缘出现棋盘格伪影 | 转置卷积采样不均所致 | 改为双线性上采样接 3x3 卷积 |
| 预测类别标签整体错位 1 | `num_classes` 未把背景类算进去 | 4 个前景类别需设置 `num_classes=5` |
| 在 500 张小数据集上严重过拟合 | 骨干网络与 FPN 参数全量微调 | 先冻结 `model.backbone` 参数 |

## 常见问答
type: qa
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/21-keypoint-pose/docs/en.md, phases/04-computer-vision/24-sam3-open-vocab-segmentation/docs/en.md

- **为什么用 RoIAlign 而不是 RoIPool？** RoIPool 会对坐标做整数取整带来量化误差，RoIAlign 则通过双线性插值直接将 Mask AP 提升 3 到 4 个点。
- **为什么姿态估计预测热图而不是直接回归 (x, y)？** 卷积特征图天然保持与空间位置的一一对应关系。
- **为什么要设置先验锚框（anchors）？** 检测头只需相对先验框尺寸预测小幅偏移量，收敛更稳定。
- **为什么 U-Net 需要跳跃连接（skips）？** 编码器下采样会丢失精细边缘细节，跳跃连接能把高分辨率特征直接回传给解码器。
- **为什么 U-Net 输入分辨率通常必须被 16 整除？** 因为编码器会连续四次将空间分辨率减半（$2^4 = 16$）。
- **SAM 3 比 Grounded SAM 2 更快吗？** 实测通常在延迟上基本持平或略微提速。
