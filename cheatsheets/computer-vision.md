---
id: computer-vision
title: 计算机视觉基础
code: CV
subtitle: 图像预处理、卷积、分类、微调、目标检测、语义/实例分割与分块编码；附课程 PyTorch 与 NumPy 实现。
hue: 5
sources: phases/04-computer-vision/01-image-fundamentals, phases/04-computer-vision/02-convolutions-from-scratch, phases/04-computer-vision/03-cnns-lenet-to-resnet, phases/04-computer-vision/04-image-classification, phases/04-computer-vision/05-transfer-learning, phases/04-computer-vision/06-object-detection-yolo, phases/04-computer-vision/07-semantic-segmentation-unet, phases/04-computer-vision/08-instance-segmentation-mask-rcnn, phases/04-computer-vision/14-vision-transformers
source_hash: 39d79137b3c784bf
---

## Mask R-CNN 流水线
type: architecture
from: phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

```arch
node | img | 1,1 | 输入图像 | (3, H, W) 列表
node | bb | 2,1 | ResNet 主干 | 步长 4, 8, 16, 32
node | fpn | 3,1 | FPN | 自顶向下 + 横向连接
node | rpn | 4,1 | RPN | 约 1000 个候选框
node | roi | 3,2 | RoIAlign | 双线性插值，不取整
node | box | 2,2 | 检测框头 | 分类 + 边框精修
node | mask | 4,2 | 掩码头 | 每类 28x28
node | nms | 1,2 | NMS | 框、标签、掩码
edge | img | bb |
edge | bb | fpn |
edge | fpn | rpn |
edge | fpn | roi | 特征
edge | rpn | roi | top K
edge | roi | box |
edge | roi | mask |
edge | box | nms |
```

## 预训练模型图像预处理流程
type: flow
from: phases/04-computer-vision/01-image-fundamentals/docs/en.md

1. **解码**: 图像文件解码为 `[0, 255]` 范围的 `uint8` HWC 数组。
2. **色彩空间**: 转为 RGB 排列；误送 BGR 输入会直接掉约 10 个百分点。
3. **浮点与布局**: 像素除以 255 归一化，随后从 HWC 转为 NCHW。
4. **缩放**: 将短边双线性插值缩放到 256 像素。
5. **裁剪**: 中心裁剪出 224×224 区域。
6. **标准化**: 减去 ImageNet 均值并除以标准差。
7. **送入模型**: 此时输入分布与模型训练时完全对齐。

## 核心公式
type: concepts
from: phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md

- **输出尺寸**: $H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1$
- **等宽填充**: 奇数卷积核 $K$ 且步长 $S = 1$ 时，$P = (K - 1) / 2$。
- **卷积参数量**: $C_{\text{out}} \cdot C_{\text{in}} \cdot K \cdot K + C_{\text{out}}$
- **感受野**: 步长为 1 时堆叠 $L$ 层卷积为 $1 + L \cdot (K - 1)$。
- **残差连接**: $y = F(x) + x$
- **交并比（IoU）**: $\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}$
- **Dice 系数**: $\frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon}$，且 $\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$
- **YOLO 框解码**: $x = (\sigma(t_x) + \text{cell}_x) \cdot \text{stride}$，$w = \text{anchor}_w \cdot \exp(t_w)$

## 代码常用操作
type: task-table
from: phases/04-computer-vision/01-image-fundamentals/docs/en.md, phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md

| 任务 | 代码 |
|---|---|
| HWC 维度转为 CHW | `img_hwc.permute(2, 0, 1)` |
| 保持空间尺寸的 3×3 卷积 | `nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)` |
| 带标签平滑的交叉熵损失 | `nn.CrossEntropyLoss(label_smoothing=0.1)` |
| 替换 ResNet 分类头 | `model.fc = nn.Linear(model.fc.in_features, num_classes)` |
| 加载任意家族预训练主干 | `timm.create_model("resnet50", pretrained=True, num_classes=10)` |
| 对预测框执行 NMS 去重 | `nms(boxes, scores, iou_threshold=0.45)` |
| 预训练编码器 U-Net 分割 | `smp.Unet(encoder_name="resnet34", encoder_weights="imagenet", in_channels=3, classes=3)` |
| 加载预训练 ViT | `timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)` |

## ViT 前向传播
type: annotated-code
lang: python
from: phases/04-computer-vision/14-vision-transformers/code/main.py, phases/04-computer-vision/14-vision-transformers/docs/en.md

```python
self.proj = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
self.cls_token = nn.Parameter(torch.zeros(1, 1, dim))  # 可学习的分类词元
self.pos_embed = nn.Parameter(torch.zeros(1, num_patches + 1, dim))  # 可学习位置编码
x = self.proj(x)                                 # 224 px 下形状 (N, dim, 14, 14)
x = x.flatten(2).transpose(1, 2)                 # 展平为 (N, 196, dim) 词元序列
cls = self.cls_token.expand(x.size(0), -1, -1)
x = torch.cat([cls, x], dim=1)                   # 拼接后变为 (N, 197, dim)
x = x + self.pos_embed                           # 加上位置编码
normed = self.ln1(x)                             # Pre-LN 归一化
a, _ = self.attn(normed, normed, normed, need_weights=False)
x = x + a                                        # 残差连接
x = x + self.mlp(self.ln2(x))                    # D -> 4D -> D，使用 GELU
return self.head(self.ln(x[:, 0]))               # 取 [CLS] 词元做分类预测
```

## 常见张量形状
type: command-table
from: phases/04-computer-vision/01-image-fundamentals/docs/en.md, phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md

| 张量 | 形状与数据类型 |
|---|---|
| 解码后原始图像 | `(H, W, 3)`，uint8 |
| 模型标准输入 | `(N, 3, 224, 224)`，float32 |
| 二维卷积核权重 | `(C_out, C_in, K, K)` |
| YOLO 检测头输出 | `(N, H, W, num_anchors, 5 + C)` |
| 语义分割 Logits | `(N, C, H, W)`，标签目标 `(N, H, W)` |
| Mask R-CNN 掩码 | `(N, 1, H, W)`，取值在 [0, 1] |
| 224 px 下的 ViT 词元 | `(197, 768)`，含 [CLS] 词元 |

## 默认值与关键数字
type: defaults
from: phases/04-computer-vision/01-image-fundamentals/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| ImageNet 均值 | 0.485, 0.456, 0.406 | 作用于 [0, 1] 归一化像素 |
| ImageNet 标准差 | 0.229, 0.224, 0.225 | 按 RGB 三通道分别归一化 |
| NMS iou_threshold | 0.45 | RPN 阶段使用 0.7 |
| conf_threshold | 0.25 | 目标置信度乘以类别概率 |
| lambda_noobj | 0.5 | YOLOv1 系数，lambda_coord 为 5.0 |
| Mixup alpha | 0.2 | lam 从 Beta(alpha, alpha) 采样 |
| ViT 分块大小（Patch） | 16 | 224 px 下切出 196 个图像块 |
| MAE 掩码遮挡比例 | 75% | 编码器仅可见其余 25% 图像块 |

## 常见主干网络规模
type: command-table
from: phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

| 模型 | 参数规模与核心特点 |
|---|---|
| LeNet-5 | 61,706 参数；卷积、池化、全连接 |
| AlexNet | 60M 参数；引入 ReLU、Dropout 与深层结构 |
| VGG-16 | 138M 参数；全部使用 3×3 卷积 |
| ResNet-18 | 11.7M 参数；恒等跳跃连接，Top-1 69.8% |
| ViT-B/16 | 86M 参数；12 个块、12 头注意力、维度 768 |
| Mask R-CNN R50 FPN | 46M 参数；支持 91 个 COCO 类别 |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/01-image-fundamentals/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 输出全是乱码且无任何报错 | 将原始 uint8 像素直接喂入模型 | 先除以 255，再做标准化 |
| 第一层卷积把图像高度当成了通道 | 输入仍是通道在后的 HWC 格式 | 使用 `permute(2, 0, 1)` 转为 CHW |
| 梯度计算错误且无显式报错 | 交叉熵损失之前提前做了 Softmax | 向损失函数直接传入原始 Logits |
| 训练损失剧烈震荡不稳定 | 每步未调用 `zero_grad()` 清零梯度 | 在 `backward()` 前显式清零梯度 |
| 全量微调不如线性探测基线 | 学习率设置过高或 BN 状态异常 | 采用差分学习率并执行 `freeze_bn_stats` |
| 像素准确率达 99% 但掩码全黑无用 | 前景与背景类别极度不平衡 | 在损失中加入 Dice 损失项 |
| 分割图出现棋盘格伪影 | 转置卷积（Transposed conv）引起重叠不均 | 改用双线性上采样加 3×3 卷积 |
| 检测/分割头少了一个输出类别 | 忘记把背景类算进总类别数 | 设置 `num_classes` = 目标类别数 + 1 |

## 缩写词表
type: glossary
from: phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md

- **IoU**: 交并比（Intersection over Union），衡量两个框或掩码的重叠度。
- **NMS**: 非极大值抑制，保留得分最高框并抑制重叠度过高的框。
- **mAP@0.5:0.95**: COCO 标准 AP，按步长 0.05 取 IoU 0.5 至 0.95 的均值。
- **mIoU**: 各类别交并比的平均值，语义分割核心评价指标。
- **FPN**: 特征金字塔网络，在每个空间步长尺度都提供丰富语义特征。
- **RPN**: 区域提议网络，对每个锚框预测前景或背景。
- **ViT**: 视觉 Transformer，将图像切分后的小块当作词元序列处理。
- **MAE**: 掩码自编码器，随机遮挡 75% 图像块并重建原始像素。

## 常见问题
type: qa
from: phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/08-instance-segmentation-mask-rcnn/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md

- **为什么几乎所有网络都堆叠 3×3 卷积？** 两层 3×3 卷积拥有与 5×5 相同的感受野，参数量却只需 $18C^2$ 而非 $25C^2$。
- **为什么残差连接如此有效？** 残差块可以轻松学到恒等映射，使网络加深时不再发生退化。
- **为什么 RoIAlign 优于 RoIPool？** 它不做整数坐标取整而是用双线性插值，在 COCO 上能直接提升 3 到 4 个掩码 AP。
- **为什么检测头要基于锚框（Anchor）预测？** 网络只需预测相对于先验锚框的微小偏移量，回归更稳定。
- **为什么 ViT 普遍采用 Pre-LN 结构？** 它能无需复杂学习率预热就稳定训练深层堆叠块。

## 实用提示
type: tips
from: phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md, phases/04-computer-vision/07-semantic-segmentation-unet/docs/en.md, phases/04-computer-vision/06-object-detection-yolo/docs/en.md, phases/04-computer-vision/01-image-fundamentals/docs/en.md

- 务必基于你自己的训练集计算均值与标准差。
- 缩放语义分割掩码与标签图时，一律使用最近邻插值（nearest）。
- 每次迁移学习实验都同时打印线性探测与微调两者的准确率。
- 每当可训练参数集合发生变化时，务必重建优化器。
- 语义分割评测不仅要报 mIoU，还要逐类报告各自的 IoU。
- 目标检测评估需同时报告精确率、召回率、AP@0.5 与 mAP@0.5:0.95。
