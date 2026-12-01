---
id: cnn-architectures
title: CNN 架构与迁移学习
code: CA
subtitle: 计算卷积输出尺寸、构建从 LeNet 到 ResNet 的架构、训练分类器并微调预训练主干；附 PyTorch 与 NumPy 实现。
hue: 15
sources: phases/04-computer-vision/02-convolutions-from-scratch, phases/04-computer-vision/03-cnns-lenet-to-resnet, phases/04-computer-vision/04-image-classification, phases/04-computer-vision/05-transfer-learning
source_hash: fe53906273ab4e56
---

## 核心公式
type: concepts
from: phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md

- **输出尺寸**: $H_{out} = \lfloor (H - K + 2P) / S \rfloor + 1$
- **等宽填充（Same padding）**: 当卷积核 $K$ 为奇数且步长 $S = 1$ 时，$P = (K - 1) / 2$。
- **卷积参数量**: `C_out * C_in * K * K + C_out`，最后一项为偏置参数量。
- **感受野大小**: 步长为 1 时堆叠 $L$ 层卷积的感受野为 $1 + L (K - 1)$。
- **两层 3×3 vs 一层 5×5**: 拥有相同的 5×5 视野，但参数量分别为 $18C^2$ 与 $25C^2$。
- **残差块**: $y = F(x) + x$，当 $F(x) = 0$ 时网络即可轻松退化为恒等映射。
- **交叉熵损失**: 对原始 Logits 计算 $-z_y + \log \sum_j \exp(z_j)$。
- **逐层学习率衰减**: $\mathrm{lr}_k = \mathrm{base} \cdot \mathrm{decay}^{L - k}$

## 四大经典 CNN 家族
type: concepts
from: phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md

- **LeNet-5 (1998)**: 卷积、平均池化、全连接与 tanh，共 60,000 参数。
- **AlexNet (2012)**: 引入 ReLU 与 Dropout，含 5 层卷积与 3 层全连接，60M 参数。
- **VGG (2014)**: 全部采用 3×3 卷积，共 16 或 19 层，参数量达 138M。
- **Inception (2014)**: 并行计算 1×1、3×3、5×5 卷积与池化，随后沿通道拼接。
- **ResNet (2015)**: 引入恒等跳跃连接，使 100 层以上深网也可稳定训练。
- **BasicBlock**: 两个 3×3 卷积配跳跃连接，用于 ResNet-18 与 ResNet-34。
- **Bottleneck**: 先 1×1 降维、再 3×3 卷积、最后 1×1 升维，用于 ResNet-50/101/152。
- **ResNet-18 vs VGG-16**: 参数量 11.7M 对 138M，ImageNet Top-1 分别达 69.8% 与 71.6%。

## 面向 32×32 输入的 TinyResNet
type: architecture
from: phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/code/main.py

```arch
node | in | 1,1 | 输入图像 | (1, 3, 32, 32)
node | stem | 2,1 | stem | 3x3 卷积, 32 通道, BN, ReLU
node | l1 | 3,1 | layer1 | 2 BasicBlocks, 32 通道
node | l2 | 4,1 | layer2 | 步长 2, 64 通道
node | l3 | 4,2 | layer3 | 步长 2, 128 通道
node | l4 | 3,2 | layer4 | 步长 2, 256 通道
node | head | 2,2 | head | AdaptiveAvgPool2d, Linear
node | out | 1,2 | Logits | 10 分类
edge | in | stem |
edge | stem | l1 |
edge | l1 | l2 |
edge | l2 | l3 |
edge | l3 | l4 |
edge | l4 | head |
edge | head | out |
```

## ResNet BasicBlock 实现
type: annotated-code
lang: python
from: phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/code/main.py

```python
self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, stride=stride, padding=1, bias=False)  # BN 的 beta 承担偏置作用
self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, stride=1, padding=1, bias=False)
if stride != 1 or in_c != out_c:
    self.shortcut = nn.Sequential(
        nn.Conv2d(in_c, out_c, kernel_size=1, stride=stride, bias=False),
        nn.BatchNorm2d(out_c))               # 用 1x1 卷积对齐通道与空间尺寸
else:
    self.shortcut = nn.Identity()            # 无损恒等捷径
out = F.relu(self.bn1(self.conv1(x)))
out = self.bn2(self.conv2(out))              # 相加前先不加 ReLU
out = out + self.shortcut(x)                 # 计算残差 F(x) + x
return F.relu(out)
```

## 代码常用操作
type: task-table
from: phases/04-computer-vision/02-convolutions-from-scratch/code/main.py, phases/04-computer-vision/04-image-classification/code/main.py, phases/04-computer-vision/05-transfer-learning/code/main.py

| 任务 | 代码 |
|---|---|
| 计算单层卷积输出尺寸 | `output_size(h_in, k, p, s)` |
| 计算多层堆叠感受野 | `receptive_field(layers)` |
| 用矩阵乘实现二维卷积 | `conv2d_im2col(x, w, b, padding=1)` |
| 应用手工边缘卷积核 | `apply_kernel(x[0], KERNELS["sobel_x"])` |
| 对一个批次做 Mixup 混合 | `mixup_batch(x, y, num_classes, alpha=0.2)` |
| 软标签交叉熵损失 | `soft_cross_entropy(logits, soft_targets)` |
| 冻结主干并替换分类头 | `make_feature_extractor(num_classes=10)` |
| 冻结 BN 统计量更新 | `freeze_bn_stats(model)` |

## 单轮训练周期（Epoch）流程
type: flow
from: phases/04-computer-vision/04-image-classification/docs/en.md

1. **数据增强**: 仅对训练集应用 `random_hflip()` 与反射填充的 `random_crop(pad=4)`。
2. **标准化**: 使用训练集自身的均值和标准差执行 `standardize(mean, std)`。
3. **数据加载器**: 训练集设 `shuffle=True`，验证集设 `shuffle=False`。
4. **前向计算**: 先切到 `model.train()`，模型输出原始 Logits 张量 (N, C)。
5. **计算损失**: 启用 Mixup 时用 `soft_cross_entropy`，否则用带 `label_smoothing=0.1` 的 `cross_entropy`。
6. **梯度更新**: 依次执行 `optimizer.zero_grad()`、`loss.backward()`、`optimizer.step()`。
7. **记录指标**: 累加 `loss.item()` 标量，避免计算图滞留显存。
8. **轮末评估**: 调用 `scheduler.step()`，切到 `model.eval()` 并在 `torch.no_grad` 下验证。

## 差分学习率微调
type: annotated-code
lang: python
from: phases/04-computer-vision/05-transfer-learning/docs/en.md, phases/04-computer-vision/05-transfer-learning/code/main.py

```python
model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 10)   # 替换为新的分类头
groups = discriminative_param_groups(model, base_lr=1e-3, decay=0.3)
optimizer = SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True)
scheduler = CosineAnnealingLR(optimizer, T_max=epochs)
for epoch in range(epochs):
    model.train()
    if freeze_bn:
        freeze_bn_stats(model)                    # 必须在 model.train() 之后调用
start, unfreeze = progressive_unfreeze_schedule(model)
start()                                           # 初始阶段仅训练 fc 头
unfreeze(epoch)                                   # 先解冻 layer4，再解冻 layer3
```

## 迁移学习配方选择
type: concepts
from: phases/04-computer-vision/05-transfer-learning/docs/en.md

- **< 1k 张图像且贴近 ImageNet**: 冻结整个主干网络，仅训练线性分类头。
- **1k-10k 张图像且领域相近**: 冻结前 2-3 个阶段，微调后续深层阶段。
- **10k-100k 张图像，任意领域**: 采用差分学习率进行端到端全量微调。
- **100k+ 张图像且领域差异大**: 微调所有层，甚至考虑从头开始训练。
- **BN（样本 >= 5k）**: 保持 BN 处于训练模式，让其更新移动统计量。
- **BN（小数据集）**: 将 BN 冻结在 eval 模式，沿用 ImageNet 预训练统计量。
- **单卡微批量（Tiny batch）**: 将 BatchNorm 替换为 GroupNorm。
- **待替换分类头位置**: ResNet 为 `backbone.fc`，EfficientNet/MobileNet 为 `backbone.classifier[1]`。

## 训练默认超参数
type: defaults
span: 1
from: phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| SGD `lr` | 0.1 | 从零训练 TinyResNet，余弦退火 10 轮 |
| `momentum` | 0.9 | 配合 `nesterov=True` 使用 |
| `weight_decay` | 5e-4 | 微调场景通常降至 1e-4 |
| `label_smoothing` | 0.1 | 真实类别的目标概率置为 1 - eps |
| Mixup `alpha` | 0.2 | lambda 从 Beta(a, a) 分布采样 |
| `base_lr` | 1e-3 | 分配给 fc 分类头；浅层获得更小学习率 |
| `decay` | 0.3 | conv1 学习率约为 `base_lr` 的 0.00243 倍 |
| `batch_size` | 128 | 验证集加载器通常设为 256 |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 梯度异常、损失曲线平缓不动 | 在送入损失函数前提前做了 Softmax | 向 `CrossEntropyLoss` 传入原始 Logits |
| 表现得像学习率不稳定震荡 | 历史梯度不断累加未清除 | 每步训练显式调用 `optimizer.zero_grad()` |
| 莫名其妙损失约 1% 准确率 | 在 CIFAR-10 上错用了 ImageNet 均值方差 | 基于自身训练集重新计算均值与标准差 |
| 数字 "6" 被错误识别成 "9" | 数据增强过度旋转改变了语义标签 | 缩小旋转角度范围或关闭垂直翻转 |
| 微调效果不如冻结主干基线 | 学习率过高或 BN 模式设置错误 | 采用差分学习率并检查 BN 冻结状态 |
| 准确率无声无息暴跌 5-15% | BN 统计量受到异构分布污染 | 冻结 BN 统计量或改用 GroupNorm |
| 所有图片都被预测成同一个类别 | 过大学习率冲毁了预训练特征 | 显著降低主干网络学习率 |
| 更深的普通网络反而更难训练 | 超过 ~20 层后出现网络退化 | 引入恒等残差跳跃连接 |

## 常见问题
type: qa
from: phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md, phases/04-computer-vision/03-cnns-lenet-to-resnet/docs/en.md, phases/04-computer-vision/04-image-classification/docs/en.md, phases/04-computer-vision/05-transfer-learning/docs/en.md

- **为什么现代 CNN 偏爱 3×3 卷积核？** 它是拥有明确中心像素点的最小奇数卷积核。
- **不用池化层如何实现下采样？** 使用 `stride=2` 的卷积层，可直接将高和宽减半。
- **为什么 Mixup 会让训练损失升高？** 因为混叠后的目标变成了软标签，但测试准确率反而上升。
- **每次迁移学习实验必须对比哪两个基线数字？** 仅预训练冻结主干是下限，端到端微调是上限。
- **为什么要给浅层网络分配更小的学习率？** 浅层提取的是通用边缘与纹理特征，跨任务通用性强无需剧烈改动。
- **什么时候必须重建优化器？** 每当可训练参数集合发生变化（如渐进解冻新层）时。

## 卷积层张量形状示例
type: annotated-code
lang: python
from: phases/04-computer-vision/02-convolutions-from-scratch/docs/en.md

```python
conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
tuple(conv.weight.shape)                    # 权重形状 (C_out, C_in, K, K)
sum(p.numel() for p in conv.parameters())   # 64 * 3 * 3 * 3 + 64 = 1,792 个参数
y = conv(torch.randn(8, 3, 224, 224))       # 若 padding=0 则输出尺寸变为 222x222
```
