# Evidence: cheatsheets/detection-segmentation.md

缩写: P04 = phases/04-computer-vision. L06 = P04/06-object-detection-yolo, L07 = P04/07-semantic-segmentation-unet, L08 = P04/08-instance-segmentation-mask-rcnn, L21 = P04/21-keypoint-pose, L24 = P04/24-sam3-open-vocab-segmentation. d = docs/en.md, c = code/main.py.

## 任务形态横向对比 (defaults, 5 rows)
- Detection 输出 (N, H, W, num_anchors, 5 + C)，指标 mAP@0.5:0.95 与 AP@0.5: L06/d:137-138, 251
- Semantic 输出 (N, C, H, W)，各类别 IoU、mIoU、Dice: L07/d:90, 124-125
- Instance 掩码 (N, 1, H, W)，mask AP 与框 mAP: L08/d:200, 266, 290
- Pose 输出 (N, K, H, W)，OKS 与 PCK: L21/d:80, 137
- SAM 3 框 + 标签 + 置信度 + 掩码 + ID，mask IoU: L24/d:105, 274

## 技术选型指南 (concepts, 8)
- YOLO 单次前向传播，实时性好: L06/d:23
- 语义分割，相邻两辆车合并成一块: L07/d:40
- 实例分割，同类物体各自独立掩码: L08/d:19
- 全景分割，像素赋类且实例赋唯一 ID: L07/d:42
- 自顶向下精度最高，开销随人数线性增长: L21/d:44
- 自底向上，人群规模无关的恒定耗时: L21/d:45
- SAM 3 名词短语单次产出全套掩码与实例 ID: L24/d:21
- Grounded SAM 2 便于换检测器或协议，YOLO-World 高帧率出框: L24/d:79-81, 88, 241

## Mask R-CNN 架构 (architecture, 8 nodes)
- 输入与 ResNet 骨干网络步长 4, 8, 16, 32: L08/d:50
- FPN 自顶向下与横向连接: L08/d:51
- RPN 约 1000 候选框，IoU 0.7 做 NMS: L08/d:52, 77
- RoIAlign 双线性插值不取整: L08/d:53, 67-71
- 检测框头分类加精修: L08/d:36, 54
- 掩码头每类 28x28: L08/d:54, 81
- 输出框 + 类别 + 掩码: L08/d:40
- 连线 top-K 候选框与 NMS，框头 7x7、掩码头 14x14: L08/d:35, 38-40; L08/d:133

## YOLO 推理后处理流程 (flow, 7 steps)
1. 1x1 卷积头输出 (N, H, W, num_anchors, 5 + C): L06/d:230, 251
2. tx, ty, tw, th, obj 与类别 logits: L06/c:163-165
3. score = sigmoid(obj) * 最高类别 sigmoid: L06/c:166-167
4. 低于 conf_threshold 跳过: L06/c:168-169
5. 中心坐标 (sigmoid + cell) * stride，尺寸 anchor * np.exp: L06/d:343-346
6. nms(boxes, scores, iou_threshold): L06/c:185
7. return boxes[keep], scores[keep], classes[keep]: L06/c:186

## 核心公式 (concepts, 8)
- S x S x (5 + C) 与 B * (5 + C)，VOC S=13、B=2、C=20 得 50: L06/d:29, 53
- 解码 sigmoid(t_x) + cell_x 乘 stride，anchor_w * exp(t_w): L06/d:77-84
- IoU 交并比，IoU >= 0.5 判命中: L06/d:92-96
- mAP@0.5:0.95 覆盖 0.5 至 0.95 COCO 指标: L06/d:138
- Dice 公式与 1 - Dice 损失: L07/d:104-109
- Dice = 2 IoU / (1 + IoU): L07/d:125
- Mask R-CNN 损失 rpn_cls + rpn_box + box_cls + box_reg + mask: L08/d:89-91
- 高斯热图目标: L21/d:53-55

## 非极大值抑制实现 (annotated-code, 11 lines)
- nms 主体、降序 argsort、box_iou、保留 ious <= iou_threshold: L06/d:179-190, L06/c:30-41

## U-Net 损失函数 (annotated-code, 12 lines)
- dice_loss 主体、dims (0, 2, 3)、eps、1 - dice.mean(): L07/d:244-251, L07/c:75-82
- eps 防止缺失类别除零，宏平均 Dice: L07/d:260
- combined_loss 取 lam=1.0，结合 F.cross_entropy 并返回字典: L07/d:254-257, L07/c:85-88
- (N, C, H, W) 输出与 (N, H, W) 标签: L07/d:90

## 微调 Mask R-CNN (annotated-code, 10 lines)
- maskrcnn_resnet50_fpn_v2 DEFAULT 权重，替换 256 隐藏层的 box_predictor 与 mask_predictor: L08/d:215-220, L08/c:61-65
- num_classes 包含背景类: L08/d:227
- 冻结 model.backbone.parameters() 一并覆盖 FPN: L08/d:234-240, L08/c:69-73
- loss_dict = model(images, targets) 求和: L08/d:256-257
- binary_masks = (p['masks'] > 0.5).squeeze(1), (N, H, W): L08/d:203
- 训练期返回损失字典、评估期返回预测结果: L08/d:264

## 代码中的常见任务 (task-table, 8)
- box_iou(boxes_a, boxes_b): L06/c:11
- postprocess(pred_tensor, anchors, stride, ...): L06/c:155
- iou_per_class(logits, targets, num_classes): L07/c:92
- roi_align_single(feature, box, ...): L08/c:6
- heatmap_to_coords(heatmaps): L21/c:29
- subpixel_refine(heatmaps): L21/c:38
- split_concepts(sentence): L24/c:17
- processor.set_text_prompt(inputs, "yellow school bus"): L24/d:219

## 默认配置 (defaults, 8)
- iou_threshold 0.45: L06/c:30, 155; 检测常见默认 0.45: L06/d:112
- conf_threshold 0.25，objectness 乘以最高类别: L06/c:155, 167
- lambda_coord 5.0: L06/c:122; YOLOv1 比例: L06/d:322
- lambda_noobj 0.5，防空白网格主导: L06/c:122, L06/d:127
- RPN NMS IoU 0.7 取前约 1,000 框: L08/d:77
- 掩码阈值 0.5: L08/d:109
- sigma 2.0: L21/c:7
- lam 1.0，ce + lam * dc: L07/c:85, 88

## 故障排查 (troubleshooting, 8)
- mAP@0.5:0.95 偏低、定位粗糙，改用更好的框损失如 CIoU / DIoU: L06/d:140; L06/d:129
- 高精确低召回、过于保守，调低置信度阈值: L06/d:140
- 同物体多框、相邻锚框重叠，做 NMS: L06/d:21, 100, 112
- 准确率 99% 却全预测背景，叠加 Dice: L07/d:100-102, 113
- mIoU 掩盖了 15% 的劣势类: L07/d:128
- 转置卷积带来棋盘格，改用双线性插值 + 3x3 卷积: L07/d:83-84
- num_classes 含背景类，4 类需传 5: L08/d:227
- 500 张小数据集冻结骨干与 FPN: L08/d:231, 247

## 常见问答 (qa, 6)
- RoIPool 取整，RoIAlign 将掩码 AP 提升 3-4 点: L08/d:58, 73
- 热图与空间结构自然对齐: L21/d:59
- 锚框相对先验尺寸预测微小增量: L06/d:59
- 跳跃连接传回高分辨率特征图: L07/d:77
- 输入须被 16 整除，因连续四次减半: L07/d:132
- SAM 3 延迟大致持平或略快: L24/d:237
