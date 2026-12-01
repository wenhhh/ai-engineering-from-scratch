# Evidence: cheatsheets/cnn-architectures.md

缩写: P04 = phases/04-computer-vision. L02 = P04/02-convolutions-from-scratch, L03 = P04/03-cnns-lenet-to-resnet, L04 = P04/04-image-classification, L05 = P04/05-transfer-learning. d = docs/en.md, c = code/main.py.

## 核心公式 (concepts, 8)
- 输出尺寸 floor((H - K + 2P) / S) + 1: L02/d:75-79
- 奇数 K 且 S = 1 时等宽填充 P = (K - 1) / 2: L02/d:91
- 卷积参数 C_out * C_in * K * K + C_out（+ C_out 为偏置）: L02/d:146-149
- 步长 1 感受野 1 + L * (K - 1): L02/d:176
- 两层 3x3 等于 5x5 视野，18C^2 vs 25C^2: L03/d:75
- 残差 y = F(x) + x，F(x) = 0 实现恒等映射: L03/d:123-130
- 原始 Logits 交叉熵 -z_y + log sum exp(z_j): L04/d:61-68
- 逐层学习率衰减 base_lr * decay^(L - k): L05/d:101-105

## 四大经典 CNN 家族 (concepts, 8)
- LeNet-5 1998，卷积+池化+全连接、tanh、60,000 参数: L03/d:30, 40
- AlexNet 2012，ReLU、Dropout、五层卷积三层全连接、60M 参数: L03/d:58-62
- VGG 2014，纯 3x3、16 或 19 卷积层、138M: L03/d:68-77
- Inception 2014，并行 1x1/3x3/5x5 与 3x3 最大池化后拼接: L03/d:81-100
- ResNet 2015，恒等跳跃、100+ 层: L03/d:33, 119-130
- BasicBlock 双 3x3 卷积，ResNet-18/34: L03/d:147
- Bottleneck 1x1 降维、3x3、1x1 升维，ResNet-50/101/152: L03/d:148
- ResNet-18 11.7M vs VGG-16 138M，Top-1 69.8% vs 71.6%: L03/d:352

## 面向 32×32 输入的 TinyResNet (architecture, 8 nodes)
- 输入图像 (1, 3, 32, 32): L03/d:308
- stem 3x3 卷积 32 通道、BN、ReLU: L03/d:278-282, L03/c:83
- layer1 2 个 BasicBlock 32 通道: L03/d:283, L03/c:88
- layer2 步长 2、64 通道: L03/d:284, L03/c:89
- layer3 步长 2、128 通道: L03/d:285, L03/c:90
- layer4 步长 2、256 通道: L03/d:286, L03/c:91
- head AdaptiveAvgPool2d、Linear: L03/d:287-291, L03/c:93-95
- Logits 10 分类（num_classes=10）: L03/d:276

## ResNet BasicBlock 实现 (annotated-code, 12 lines)
- conv1 3x3 stride=stride padding=1 bias=False: L03/d:249, L03/c:61
- bias=False 因 BN beta 承担偏置: L03/d:268
- conv2 3x3 stride=1: L03/d:251, L03/c:63
- shortcut 条件 stride != 1 或 in_c != out_c 时用 1x1 卷积 + BatchNorm2d: L03/d:253-257, L03/c:66
- 否则 nn.Identity 空操作: L03/d:258-259, 268, L03/c:71
- forward 中 relu(bn1(conv1))、无 ReLU 的 bn2(conv2)、加 shortcut 后再 relu: L03/d:261-265, L03/c:74-77

## 代码常用操作 (task-table, 8)
- output_size(h_in, k, p, s): L02/c:13
- receptive_field(layers): L02/c:67
- conv2d_im2col(x, w, b, padding=1): L02/c:57, L02/d:313
- apply_kernel(x[0], KERNELS["sobel_x"]): L02/c:114
- mixup_batch(x, y, num_classes, alpha=0.2): L04/c:83
- soft_cross_entropy(logits, soft_targets): L04/c:94
- make_feature_extractor(num_classes=10): L05/c:47
- freeze_bn_stats(model): L05/c:82

## 单轮训练周期（Epoch）流程 (flow, 8 steps)
1. 仅训练集做 random_hflip、random_crop(pad=4) 与反射填充: L04/d:185-200, 211, 320
2. 按数据集自身统计量做 standardize(mean, std): L04/d:177, 320, 394
3. 训练集 shuffle=True，验证集 shuffle=False: L04/d:326-327
4. 先调 model.train()，输出 Logits (N, C): L04/d:35, 294
5. Mixup 用 soft_cross_entropy，否则 cross_entropy 配 label_smoothing=0.1: L04/d:252-258
6. optimizer.zero_grad()、loss.backward()、optimizer.step(): L04/d:259-261, 295
7. 累加 loss.item() 避免保留计算图: L04/d:262, 296
8. 每轮后调 scheduler.step()，再 model.eval() 与 torch.no_grad: L04/d:238, 273-275, 294, 297, 337

## 差分学习率微调 (annotated-code, 11 lines)
- resnet18(weights=ResNet18_Weights.IMAGENET1K_V1): L05/d:182, L05/c:56
- model.fc = nn.Linear(model.fc.in_features, 10): L05/d:183
- discriminative_param_groups(model, base_lr=1e-3, decay=0.3): L05/d:164, L05/c:63
- SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True): L05/d:221, L05/c:96
- CosineAnnealingLR(optimizer, T_max=epochs): L05/d:222
- model.train() 之后若 freeze_bn 则调 freeze_bn_stats(model): L05/d:208, 224-227, L05/c:103
- progressive_unfreeze_schedule、start() 仅训 fc、unfreeze(epoch) 先解冻 layer4: L05/d:261-284

## 迁移学习配方选择 (concepts, 8)
- < 1k 且相近，冻结主干只训头: L05/d:50
- 1k-10k 且相近，冻结前 2-3 阶段: L05/d:51
- 10k-100k 任意域，端到端差分学习率: L05/d:52
- 100k+ 且域远，微调全部或从头训: L05/d:53
- >= 5k 样本保持 BN 训练模式: L05/d:81
- 小数据集将 BN 冻结在评估模式: L05/d:82
- 单卡微批量用 GroupNorm 替代 BN: L05/d:83
- ResNet backbone.fc，EfficientNet/MobileNet backbone.classifier[1]: L05/d:92-93

## 训练默认超参数 (defaults, 8)
- SGD lr 0.1，CosineAnnealingLR T_max=10 共 10 轮: L04/d:331-334
- momentum 0.9，nesterov=True: L04/d:331
- weight_decay 5e-4，微调用 1e-4: L04/d:331, L05/d:221
- label_smoothing 0.1: L04/d:103, 258
- mixup alpha 0.2，lambda ~ Beta(a, a): L04/d:90, 218
- base_lr 1e-3，fc 获得 base_lr: L05/d:164, 192
- decay 0.3，conv1 约 0.00243 * base_lr: L05/d:192
- batch_size 128，验证集 256: L04/d:326-327

## 故障排查 (troubleshooting, 8)
- 损失前做 Softmax 致梯度错误，需传原始 Logits: L04/d:49, 68
- 漏掉 zero_grad 导致梯度累加、看似 LR 不稳: L04/d:49
- CIFAR-10 误用 ImageNet 统计量漏掉 ~1% 准确率: L04/d:394
- 旋转把 6 变成 9 需缩小旋转幅度: L04/d:82
- 微调低于仅预训练说明 LR 或 BN 出错: L05/d:116
- BN 统计量漂移掉点 5-15%，冻结 BN 或换 GroupNorm: L05/d:79-85
- 全部预测同一类因 LR 冲毁特征: L05/d:327, 324
- 普通网超 ~20 层退化，加残差连接: L03/d:104, 385

## 常见问题 (qa, 6)
- 3x3 是带明确中心像素的最小奇数核: L02/d:91
- stride=2 将尺寸减半实现无池化下采样: L02/d:113
- Mixup 抬高训练损失但提升测试准确率: L04/d:99
- 仅预训练为下限、微调为上限: L05/d:111-114
- 浅层保存通用特征故用更小学习率: L05/d:63
- 可训练参数集合改变时需重建优化器: L05/d:284

## 卷积层张量形状示例 (annotated-code, 4 lines)
- nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1): L02/d:349
- 权重形状 (C_out, C_in, K, K): L02/d:351
- 64 * 3 * 3 * 3 + 64 = 1,792: L02/d:149, 353
- torch.randn(8, 3, 224, 224) 在 padding=0 下得 222x222: L02/d:355-361
