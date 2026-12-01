# Evidence: cheatsheets/computer-vision.md

缩写: P04 = phases/04-computer-vision. L01 = P04/01-image-fundamentals, L02 = P04/02-convolutions-from-scratch, L03 = P04/03-cnns-lenet-to-resnet, L04 = P04/04-image-classification, L05 = P04/05-transfer-learning, L06 = P04/06-object-detection-yolo, L07 = P04/07-semantic-segmentation-unet, L08 = P04/08-instance-segmentation-mask-rcnn, L14 = P04/14-vision-transformers. 未指明 code/main.py 时文档路径均为 docs/en.md。

## Mask R-CNN 流水线 (8 nodes)
- img “输入图像，(3, H, W) 列表”: L08/docs/en.md:31, 191-192（x = torch.randn(3, 400, 600) 时调用 model([x])）
- bb “ResNet 主干，步长 4, 8, 16, 32”: L08/docs/en.md:32, 50
- fpn “FPN，自顶向下 + 横向连接”: L08/docs/en.md:32, 51
- rpn “RPN，约 1000 个候选框”: L08/docs/en.md:33, 52
- roi “RoIAlign，双线性插值，不取整”: L08/docs/en.md:34, 53, 67-70
- box “检测框头，分类 + 精修”: L08/docs/en.md:36, 54
- mask “掩码头，每类 28x28”: L08/docs/en.md:37, 54, 81
- nms “NMS，框、标签、掩码”: L08/docs/en.md:38-40, 104-110
- 边连接: L08/docs/en.md:31-40（边 "top K" L08/docs/en.md:35、"特征" L08/docs/en.md:34）

## 预训练模型图像预处理流程 (7 steps)
1. 解码为 uint8 HWC [0, 255]: L01/docs/en.md:33, 231
2. 转 RGB，BGR 会掉十分: L01/docs/en.md:19, 34
3. 除以 255，HWC 转 NCHW: L01/docs/en.md:37, 39-40, 385, 413
4. 短边缩放到 256，双线性插值: L01/docs/en.md:388, 394, 413
5. 中心裁剪 224x224: L01/docs/en.md:399-401, 413
6. 用 ImageNet 均值和标准差标准化: L01/docs/en.md:147, 403-405, 413
7. 输入与训练分布对齐: L01/docs/en.md:29, 413

## 核心公式 (concepts, 8)
- 输出尺寸: L02/docs/en.md:77-79
- 等宽填充 P = (K - 1) / 2: L02/docs/en.md:91
- 卷积参数量 C_out * C_in * K * K + C_out: L02/docs/en.md:146
- 感受野 1 + L * (K - 1): L02/docs/en.md:176
- 残差 y = F(x) + x: L03/docs/en.md:123-127
- IoU: L06/docs/en.md:92-94
- Dice 与 Dice = 2 IoU / (1 + IoU): L07/docs/en.md:104-108, 125
- YOLO 框解码: L06/docs/en.md:77-84

## 代码常用操作 (task-table, 8)
- img_hwc.permute(2, 0, 1): L01/docs/en.md:116
- nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1): L02/docs/en.md:349
- nn.CrossEntropyLoss(label_smoothing=0.1): L04/docs/en.md:103
- model.fc = nn.Linear(model.fc.in_features, num_classes): L05/docs/en.md:294
- timm.create_model("resnet50", pretrained=True, num_classes=10): L05/docs/en.md:300
- nms(boxes, scores, iou_threshold=0.45): L06/docs/en.md:179
- smp.Unet(encoder_name="resnet34", encoder_weights="imagenet", in_channels=3, classes=3): L07/docs/en.md:359-364（合并为单行）
- timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10): L14/docs/en.md:237

## ViT 前向传播 (13 lines)
- self.proj 卷积 k=s=patch_size: L14/code/main.py:9
- cls_token、pos_embed: L14/code/main.py:45-46
- proj、flatten(2).transpose(1, 2): L14/code/main.py:13-14. 形状 (768, 14, 14) 与 (196, 768): L14/docs/en.md:50-55
- cls expand、torch.cat、+ pos_embed: L14/code/main.py:55-57. (197, 768): L14/docs/en.md:64
- normed = self.ln1(x)、attn、x + a、mlp: L14/code/main.py:32-35. Pre-LN: L14/docs/en.md:84-85. MLP d -> 4d -> d 配 GELU: L14/docs/en.md:87
- return self.head(self.ln(x[:, 0])): L14/code/main.py:60. [CLS] 输出: L14/docs/en.md:67
- 注：将 PatchEmbedding、Block 与 ViT 的代码行合并为完整前向清单。

## 常见张量形状 (command-table, 7)
- 解码图像 (H, W, 3) uint8: L01/docs/en.md:231
- 模型输入 (N, 3, 224, 224) float32: L01/docs/en.md:401, 407-408, 413
- 卷积权重 (C_out, C_in, K, K): L02/docs/en.md:143
- YOLO 检测头 (N, H, W, num_anchors, 5 + C): L06/docs/en.md:251
- 分割 Logits (N, C, H, W) 与目标 (N, H, W): L07/docs/en.md:90
- Mask R-CNN 掩码 (N, 1, H, W) 在 [0, 1]: L08/docs/en.md:109
- ViT 词元 (197, 768): L14/docs/en.md:64

## 默认值与关键数字 (defaults, 8)
- ImageNet 均值 [0, 1] 下为 0.485, 0.456, 0.406: L01/docs/en.md:147
- ImageNet 标准差 0.229, 0.224, 0.225: L01/docs/en.md:147
- NMS iou_threshold 0.45 L06/docs/en.md:112, 179. RPN NMS 0.7 L08/docs/en.md:77
- conf_threshold 0.25，目标置信度乘类别得分: L06/docs/en.md:329, 339
- lambda_noobj 0.5、lambda_coord 5.0: L06/docs/en.md:291, 322
- mixup alpha 0.2、Beta(alpha, alpha): L04/docs/en.md:90, 218
- 分块大小 16、196 个词元: L14/docs/en.md:48, 98
- MAE 掩码 75%、编码器见 25%: L14/docs/en.md:124

## 常见主干网络规模 (command-table, 6)
- LeNet-5 61,706: L03/docs/en.md:195
- AlexNet 60M，ReLU、Dropout、深度: L03/docs/en.md:60-62
- VGG-16 138M，纯 3x3: L03/docs/en.md:68, 77, 352
- ResNet-18 11.7M，69.8%: L03/docs/en.md:352
- ViT-B/16 86M，12 块、12 头、768 维: L14/docs/en.md:90, 266
- Mask R-CNN 46M，91 类: L08/docs/en.md:185

## 故障排查 (8)
- 原始 uint8 直接送入模型: L01/docs/en.md:19, 147
- 通道在后使首层卷积把高度当通道: L01/docs/en.md:19, 修复 L01/docs/en.md:116
- CE 前做 Softmax: L04/docs/en.md:49, 68
- 漏掉 zero_grad: L04/docs/en.md:49, 295
- 微调低于线性探测源于 LR 或 BN 缺陷: L05/docs/en.md:116. freeze_bn_stats: L05/docs/en.md:199
- 99% 准确率无用，加 Dice 损失: L07/docs/en.md:100-102, 113-119
- 棋盘格伪影改用双线性加 3x3 卷积: L07/docs/en.md:83-84
- num_classes 需包含背景类: L08/docs/en.md:227

## 缩写词表 (glossary, 8)
- IoU: L06/docs/en.md:400
- NMS: L06/docs/en.md:401
- mAP@0.5:0.95: L06/docs/en.md:138, 406
- mIoU: L07/docs/en.md:124, 397
- FPN: L08/docs/en.md:51, 286
- RPN: L08/docs/en.md:52, 287
- ViT: L14/docs/en.md:1, 266
- MAE: L14/docs/en.md:124, 268

## 常见问题 (qa, 5)
- 3x3 vs 5x5 参数量对比: L02/docs/en.md:181, L03/docs/en.md:75
- 残差恒等映射: L03/docs/en.md:130
- RoIAlign 提升 3 至 4 个掩码 AP: L08/docs/en.md:58, 73
- 锚框预测偏移量: L06/docs/en.md:59
- ViT Pre-LN 无需预热: L14/docs/en.md:94

## 实用提示 (6)
- 基于自身数据集计算均值与标准差: L04/docs/en.md:394
- 掩码与标签使用最近邻插值: L01/docs/en.md:191, 197
- 同时打印线性探测与微调结果: L05/docs/en.md:111-116
- 可训练参数集合改变时重建优化器: L05/docs/en.md:284
- 逐类报告 IoU: L07/docs/en.md:128
- 同时报告四个检测指标: L06/docs/en.md:135-140

## 省略说明
- 第 12、13 及 15 至 28 课（视频、3D、边缘部署、CLIP、OCR、目标跟踪等）：为控制两页篇幅未在本卡收录。
- 扩散模型、GAN 与 Stable Diffusion 课程（L09 至 L11、L23）：归入 diffusion-models 主题速查卡。
