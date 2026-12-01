# 视觉变压器,视觉变压器,ViT)

> 图像是图块的网格,句子是词元的网格,同一个变压器都能处理.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题问题问题

之前,计算机视觉意味着卷积――图像网、COCO 和检测基准上的最先进的模型都使用卷积神经网络,转化神经网络,转化器 则用于语言――

索维茨基等 (2020) 的一张图像值16x16个词 (An Image is Worth16x16 Words) 表示可以完全消除卷积:把图像切成固定小图块,将每个图块线性投影嵌入,再把序列输入标准变压器编码器.

维特开启了2026年更广泛的模式:一种架构,多种模态――语将音频词元化,维特将图像词元化;机器人使用动作词元,视频使用像素词元――变压器并不在意,给它序列,它就学习――

到2026年,越南电视台及其后代 (DeiT、Swin、DINOv2、ViT-22B、SAM 3) 占据了大多数视频领域的地位.

## 概念:概念

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### 第1步:图块化(步骤1 补丁)

将`H × W × C`图像拆成`N × (P·P·C)`展平图块序列――典型配置:`224 × 224`图像`16 × 16`图块,得到196个图块,每块768个值.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

图块大小是调节杆──较小的图块意味着更多的词元、更高的分辨率,以及二次注意力成本;较大的图块则更粗、更便宜──

### 第2步:线性嵌入(步骤2 线性嵌入)

一个可学习矩阵将各个图片展现到`d_model`△它等于核积大小为`P`步幅为`P`鱼中直接是`nn.Conv2d(C, d_model, kernel_size=P, stride=P)`两行即可实现.

### 第3步:前置`[CLS]`词元并添加位置嵌入(步骤 3 预备CLS代币,添加位置嵌入)

- 让一个可学习的`[CLS]`词元,其最终隐藏状态是用于分类图像表示.
- 添加可学习位置嵌入 (原始 ViT) 或二维正弦编码 (后续变体)
- 2024年后,RoPE 扩展到二维位置,有时不再使用显式嵌入式.

### 第4步:标准变压器编码器(步骤4 标准变压器编码器)

堆叠的`LayerNorm → Self-Attention → + → LayerNorm → MLP → +`模块与BERT完全相同,没有视觉专用层――这是论文最有启发性的结论.

### 第5步:输出头 (第5步)

分类时间取`[CLS]`隐藏状态 → 线性层 →软max――DINOv2 或 SAM 则丢弃`[CLS]`直接使用图块嵌入.

### 重要变体(重要变体)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### 为什么花了些时间 ((为什么花了一些时间))

没有100万张标注图像或强大的自监预训练,相同的计算量下CNN仍会胜出. 戴特在2021年使用蒸技巧解决了这个问题,DINOv2在2023年将完全解决它.

```figure
n5-patch-stream
```

## 动手实现(建立它)

参见`code/main.py`△仅使用标准库实现图块化、线性嵌入与合理性检查──不训练,任何实际规模的VIT都需要PyTorch和数小时GPU时间──

### 第1步:模拟图像 (第1步:假图像)

用`(R, G, B)`元组的行列表表示24 × 24 RGB 图像──使用6 × 6 图块,得到16 个图块,每个108 维嵌入量──

### 第2步:图块化(步骤2:补丁)

```python
def patchify(image, P):
    H = len(image)
    W = len(image[0])
    patches = []
    for i in range(0, H, P):
        for j in range(0, W, P):
            patch = []
            for di in range(P):
                for dj in range(P):
                    patch.extend(image[i + di][j + dj])
            patches.append(patch)
    return patches
```

按光顺序遍历网格,即行优先.

### 第3步:线性嵌入(步骤3:线性嵌入)

随时乘以各个图片的图片`(patch_flat_size, d_model)`矩阵――验证前置 `[CLS]`后输出形状为`(N_patches + 1, d_model)`,我知道.

### 第4步:计算实际VT的参数(步骤4:对现实VT的数量参数)

打印ViT-Base 参数:12层、12头、d=768、补丁=16──与ResNet-50(约25M) 相比──ViT-Base约86M,ViT-Large约307M,ViT-Huge约632M──

## 实际应用 (使用它)

```python
from transformers import ViTImageProcessor, ViTModel
import torch
from PIL import Image

processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224-in21k")
model = ViTModel.from_pretrained("google/vit-base-patch16-224-in21k")

img = Image.open("cat.jpg")
inputs = processor(img, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, 197, 768): [CLS] + 196 patches
cls_emb = out[:, 0]                       # image representation
```

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干,训练微型输出头,适用于分类,检查,检查,图像描述.

**选择图块大小。**小模型用16×16(ViT-B/16),密预测(分)用8×8或14×14(SAM、DINOv2),超大模型用14×14。

## 交付成果(发送它)

参见`outputs/skill-vit-configurator.md`△根据数据集大小,分辨率和计算预算,选择VIT变体和图块大小,

## 练习(练习)

1. **简单。**运行`code/main.py`△验证图块数量等于`(H/P) * (W/P)`展平图块维度等于`P*P*C`,我知道.
2. **中等。**实现二维正弦位置嵌入,将每个图块`row`和 `col`输入微型PyTorch ViT,嵌入可学习位置在CIFAR-10上比较准确率
3. **困难。**构建三层ViT(PyTorch),使用4×4图块在1000张MNIST图像上训练,测量测试准确率──再在同样1000张图像上加入DINOv2 预训练(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 图块（Patch） | “视觉 Transformer 的词元” | 图像中 `P × P × C` 区域像素值的展平向量。 |
| 图块化（Patchify） | “切开再展平” | 将图像切成不重叠图块，各自展平为向量。 |
| `[CLS]` 词元 | “图像摘要” | 前置的可学习词元，其最终嵌入就是图像表示。 |
| 归纳偏置（Inductive bias） | “模型的假设” | ViT 比 CNN 的先验更少，需要更多数据弥补差距。 |
| DINOv2 | “自监督 ViT” | 通过图像增强与动量教师无标签训练，提供 2026 年最佳通用图像特征。 |
| SigLIP | “CLIP 后继” | 用 sigmoid 对比损失训练 ViT 与文本编码器；相同计算量下优于 CLIP。 |
| Swin | “窗口化 ViT” | 带局部注意力与移位窗口的分层 ViT，复杂度低于二次。 |
| 寄存器词元（Register tokens） | “2023 年的技巧” | 少量额外可学习词元吸收注意力汇聚点，改善 DINOv2 特征。 |

## 延伸阅读(进一步阅读)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929)关于""的论文
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)现在,我们要去做什么?
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)子,子.
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193),我还没有说过.
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588)                                                                                                                                                                                                                   
