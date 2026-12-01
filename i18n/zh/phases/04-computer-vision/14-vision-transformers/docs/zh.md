# 视觉变压器,视觉变压器,ViT)

> 将图像切成图像块,把每个块视为一个词,运行标准变压器,然后继续向前.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 从零实现图像块嵌入,可学习位置嵌入,类别词元和变压器编码器模块,构建最小的VIT
- 解释为什么人们曾认为VT需要海量预训练数据,直到DeiT和MAE证明并非如此
- 比较ViT、Swin、ConvNeXt的架构先验,分别为无先验、局部窗口注意力、卷积主干
- 使用 `timm`与标准线性探测/微调方案,在小数据集中微调预训练 ViT

## 问题问题问题

十年间,卷积几乎就是计算机视觉的代名词.卷积神经网络 (CNN) 具有强大的归纳偏置. 诱导性偏见,例如局部性,平移等变性,人们认为这些无法替代.

关键在于大规模──在ImageNet-1k上,ViT 输送到ResNet上;先在ImageNet-21k或JFT-300M上预训练,再在ImageNet-1k上微调的ViT则超过它──从此得出的结论是:变压器缺乏有用的先验,但能够从足够多的数据中学到它们──后续工作DeiT、MAE、DINO表明,只要使用合适的训练方案,包括强增强、自监控预训练、蒸,ViT 在小数据上也能训练好──

到2026年,纯CNN在边缘设备上仍然有竞争力,ConvNeXt 最强;但其他领域由变革主导:分类(Mask2Former、SegFormer) 检测(DETR、RT-DETR)、多模态(CLIP、SigLIP)、视频(VideoMAE、VJEPA)。ViT的模块结构是必须掌握的内容──

## 概念:概念

### 流水线 (管道)

```mermaid
flowchart LR
    IMG["图像<br/>(3, 224, 224)"] --> PATCH["图像块嵌入<br/>卷积 16x16 s=16<br/>-> (768, 14, 14)"]
    PATCH --> FLAT["展平为<br/>(196, 768) 词元"]
    FLAT --> CAT["在开头添加<br/>[CLS] 词元"]
    CAT --> POS["添加可学习<br/>位置嵌入"]
    POS --> ENC["N 个 Transformer<br/>编码器模块"]
    ENC --> CLS["取 [CLS]<br/>词元输出"]
    CLS --> HEAD["MLP 分类器"]

    style PATCH fill:#dbeafe,stroke:#2563eb
    style ENC fill:#fef3c7,stroke:#d97706
    style HEAD fill:#dcfce7,stroke:#16a34a
```

共七步──图像块 -> 词元 -> 注意力 -> 分类器──包括 DeiT、Swin、ConvNeXt、MAE 预训练的各种变体,只改变七步中的一两步,其余保持不变──

### 图像块嵌入 (合嵌入)

关键在第一个卷积──卷积核大小为 16,步幅为 16,因此224x224 图像变化由16x16 图像块组成的14x14 网格,每个块投影为 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

图像块为196个词元.

### 类别词元(类代币)

在序列开端添加一个可学习的向量:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

经过N 个变压器模块后,`[CLS]`的输出就是全局图像表示. 分类头条只读取这个向量.

### 位置嵌入 (位置嵌入)

变压器 没有内置空间位置概念――为每个词元添加一个可学习向量:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入是模型参数;基于梯度的训练使其适应二维图像结构.

### 变压器编码器模块(变压器编码器块)

标准结构:多头自注意力 (多头自注意力) 多层感知机 (多层感知机) 多层感知机 (多层感知机) 残差连接,前置层归归一化 (前层归一化)

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

维特-B/16 堆积了12个这样的模块,每个模块有12个注意力头,总数为86M参数.

### 为什么使用前置层归一化 (为什么前LN)

早期变压器 使用后置层归归一化`x = LN(x + sublayer(x))`),不预热时很难训练超过6-8层――前置层归结`x = x + sublayer(LN(x))`) 不需要预热也能稳定训练更深网络――每种VIT 和现代大语言模型 (大语言模型,LLM) 都使用前置层归结――

### 图像块大小的权衡(补丁尺寸交易)

- 图像块 -> 196 个词元,标准选择──
- 图像块的速度更快,但分辨率更低.
- 图像块 -> 784 个词元,更精细,但$O(n^2)$关注成本难以扩展.

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 在分层窗口中使用4x4图像块──

### 为了让我们可以在图像网上学习,

首先,ViT需要JFT-300M才能超过CNN――DeiT(Touvron等,2020) 只使用ImageNet-1k就将ViT-B训练到81.8%的前一准确率,做了四项调整:

1. 强数据增强:随机增强,随机擦除,随机删除
2. 随机深度(静深度):训练时随机丢弃整个模块──
3. 重复增强(重复增强):同一图像在每批中采样3次.
4. 根据CNN的教师模型,可选,能进一步提高准确率.

所有现代VIT训练方案都源于DeiT.

### 和和

- **Swin**(Liu 等,2021):基于窗户的注意力.每个模块只在局部窗户内计算注意力.
- **ConvNeXt**(Liu 等,2022):重新设计的CNN,采用与Swin对应的架构选择,包括逐通道卷积、层归结、高斯差线性单元,Gaussian Error Linear Unit,GELU) 倒置瓶,反转瓶.

2026年,ConvNeXt-V2和Swin-V2都达到生产水平;正确选择取决于推理技术,ConvNeXt更适合编译到边缘端,以及预训语料.

### 预训练 (MAE预训练)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽75%的图像块,训练编码器只处理可见的25%,再训练小型解码器根据编码器输出重建被遮蔽的图像块──预训后丢弃解码器,微调编码器──

通过使用 ImageNet-1k 就能训练并达到当前最优的状态,SOTA)水平,是当前默认自监督方案.

```figure
batchnorm-inference
```

## 动手构建(建造它)

### 第1步:图像块嵌入(第一步:补丁嵌入)

```python
import torch
import torch.nn as nn

class PatchEmbedding(nn.Module):
    def __init__(self, in_channels=3, patch_size=16, dim=192, image_size=64):
        super().__init__()
        assert image_size % patch_size == 0
        self.proj = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
        num_patches = (image_size // patch_size) ** 2
        self.num_patches = num_patches

    def forward(self, x):
        x = self.proj(x)
        return x.flatten(2).transpose(1, 2)
```

一次卷积 一次展平 一次转置就是完整的图像转换的步骤.

### 第2步:变压器 模块(步骤2:变压器块)

现在,我们已经开始了.

```python
class Block(nn.Module):
    def __init__(self, dim, num_heads, mlp_ratio=4, dropout=0.0):
        super().__init__()
        self.ln1 = nn.LayerNorm(dim)
        self.attn = nn.MultiheadAttention(dim, num_heads, dropout=dropout, batch_first=True)
        self.ln2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, dim * mlp_ratio),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(dim * mlp_ratio, dim),
            nn.Dropout(dropout),
        )

    def forward(self, x):
        a, _ = self.attn(self.ln1(x), self.ln1(x), self.ln1(x), need_weights=False)
        x = x + a
        x = x + self.mlp(self.ln2(x))
        return x
```

`nn.MultiheadAttention`负责分离注意力头,缩放点积和输出投影设置`batch_first=True`形状为`(N, seq, dim)`,我知道.

### 第3步:ViT 模型(步骤3:ViT)

```python
class ViT(nn.Module):
    def __init__(self, image_size=64, patch_size=16, in_channels=3,
                 num_classes=10, dim=192, depth=6, num_heads=3, mlp_ratio=4):
        super().__init__()
        self.patch = PatchEmbedding(in_channels, patch_size, dim, image_size)
        num_patches = self.patch.num_patches
        self.cls_token = nn.Parameter(torch.zeros(1, 1, dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, num_patches + 1, dim))
        self.blocks = nn.ModuleList([
            Block(dim, num_heads, mlp_ratio) for _ in range(depth)
        ])
        self.ln = nn.LayerNorm(dim)
        self.head = nn.Linear(dim, num_classes)
        nn.init.trunc_normal_(self.pos_embed, std=0.02)
        nn.init.trunc_normal_(self.cls_token, std=0.02)

    def forward(self, x):
        x = self.patch(x)
        cls = self.cls_token.expand(x.size(0), -1, -1)
        x = torch.cat([cls, x], dim=1)
        x = x + self.pos_embed
        for blk in self.blocks:
            x = blk(x)
        x = self.ln(x[:, 0])
        return self.head(x)

vit = ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)
x = torch.randn(2, 3, 64, 64)
print(f"output: {vit(x).shape}")
print(f"params: {sum(p.numel() for p in vit.parameters()):,}")
```

约2.8M参数,是CPU可以处理的微型VIT.真正的VIT-B有86M参数,使用相同的定义,只需设置.`dim=768, depth=12, num_heads=12`,我知道.

### 第4步:基本检查,单图推理(步骤4:智力检查 单图推理)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1──

## 实际使用(使用它)

`timm`提供所有VT 变体及其ImageNet 预训练权重――一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`是2026年视觉变压器的生产默认库. 在统一API下支持ViT、DeiT、Swin、Swin-V2、ConvNeXt、ConvNeXt-V2、MaxViT、MViT、EfficientFormer及数十种其他模型.

对于图像加文多模态工作,`transformers`提供Clip、SigLIP、BLIP-2、LLaVA──这些模型的图像编码器都是VIT变体──

## 交付成果(发送它)

本课产出:

- `outputs/prompt-vit-vs-cnn-picker.md`根据数据集规模,计算资源和推理技术,在ViT,ConvNeXt和Swin之间选择的提示词.
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`验证VIT 图像块嵌入和位置嵌入形状是否匹配模型预期序列长度的技能,用于发现最常见的移植错误――

## 练习(练习)

1. **（简单）**印上述微型VT 一次前向传播中每中间张量的形状――确认:输入 `(N, 3, 64, 64)`图像块`(N, 16, 192)`后面`(N, 17, 192)`输入器`(N, 192)`输出`(N, num_classes)`,我知道.
2. **（中等）**在第4课时, 合成CIFAR数据集中微调预训练`timm`与同样的数据中的ResNet-18微调比较,报告训练时间和最终准确率.
3. **（困难）**为微型 ViT 实现MAE 预训练:遮蔽75%的图像块,训练编码器和小型解码器重建遮蔽块――评估预训前后在合成数据上的线性探测 (线性探测) 测试) 准确率――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 图像块嵌入（Patch embedding） | “第一个卷积” | 卷积核大小 = 步幅 = 图像块大小的卷积，将图像转为词元嵌入网格 |
| 类别词元（Class token） | “[CLS]” | 添加在词元序列开头的可学习向量，最终输出是全局图像表示 |
| 位置嵌入（Positional embedding） | “学习出来的位置” | 加到每个词元上的可学习向量，让 Transformer 知道每块来自哪里 |
| 前置层归一化（Pre-LN） | “子层之前做 LayerNorm” | 稳定的 Transformer 变体：使用 `x + sublayer(LN(x))`，而不是 `LN(x + sublayer(x))` |
| 多头注意力（Multi-head attention） | “并行注意力” | 将标准 Transformer 注意力拆到 num_heads 个独立子空间中，之后拼接 |
| ViT-B/16 | “基础规模，图像块 16” | 标准规模：dim=768、depth=12、heads=12、patch_size=16、image=224，约 86M 参数 |
| 数据高效图像 Transformer（Data-efficient Image Transformers，DeiT） | “数据高效的 ViT” | 仅在 ImageNet-1k 上使用强增强训练的 ViT，证明大型预训练数据集并非严格必需 |
| 掩码自编码器（Masked Autoencoder，MAE） | “遮蔽后重建” | 自监督预训练：遮蔽 75% 图像块并重建，是主流 ViT 预训练方案 |

## 延伸阅读(进一步阅读)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929)维特论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)如何仅在 ImageNet-1k 上训练 ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377)预训练:
- [timm 文档](https://huggingface.co/docs/timm)制作中使用各种视觉变压器的参考资料
