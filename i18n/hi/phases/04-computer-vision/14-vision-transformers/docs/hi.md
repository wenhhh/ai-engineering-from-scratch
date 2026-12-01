# 视觉 ट्रांसफार्मर

> छवि को छवि ब्लॉक में काटकर प्रत्येक खंड को एक शब्द के रूप में देखें, मानक ट्रांसफार्मर चलाएं, फिर आगे बढ़ें

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से छवि ब्लॉक में सम्मिलित होने से, स्थान सम्मिलित होने का अध्ययन करने योग्य है, वर्ग शब्द और ट्रांसफार्मर 编码器模块, न्यूनतम ViT का निर्माण
-  समझाएँ कि लोगों ने क्यों सोचा था कि वीटी को समुद्री प्रशिक्षण के डेटा की आवश्यकता है, जब तक डीईटी और एमएई साबित नहीं करते
- तुलना ViT、Swin、ConvNeXt के वास्तुकला पूर्व प्रयोग,分别为无先验、局部窗口注意力、卷积主干
- उपयोग `timm`मानक के साथ, लघु डेटा संग्रह में लघु प्रशिक्षण

## 问题(प्रश्न)

十年间,卷积几乎就是计算机视觉的代名词――卷积神经网络,CNN) के पास बहुत मजबूत归纳偏置 (उदाहरण के लिए, स्थानीय性、平移等变性) के साथ प्रेरक पूर्वाग्रह है, लोगों का मानना है कि ये अपरिवर्तनीय हैं। इसके बाद डोसोविट्स्की आदि (2020) साबित हुआ कि सामान्य ट्रांसफार्मर  को पूर्ण रूप से बिना卷积 तंत्र के चित्रण ब्लॉक के रूप में उपयोग किया जाएगा।

关键在于大规模──在ImageNet-1k上,ViT 输给ResNet;先在ImageNet-21k या JFT-300M上预训练,再在ImageNet-1k上微调的ViT 则超过它── इससे निष्कर्ष निकाला गया है कि:ट्रांसफॉर्मर 缺少有用的先验,但能从足够的数据中学到它们──后续工作 DeiT、MAE、DINO 表明,只要使用合适的训练方案,包括强增强、自监督预训练、蒸,ViT 在小数据上也能训练好──

2026 तक, शुद्ध सीएनएन के किनारे उपकरणों पर अभी भी प्रतिस्पर्धा है, ConvNeXt 最强; लेकिन अन्य क्षेत्रों में ट्रांसफार्मर द्वारा 主导: विभाजन(मास्क2Former、SegFormer) 检测(DETR、RT-DETR) 、多模态(CLIP、SigLIP) 、视频(VideoMAE、VJEPA) ⋅ViT के मॉड्यूल संरचना सामग्री को आत्मसात करना अनिवार्य है।

## 概念(कन्सेप्ट)

### 流水线(पाइपलाइन)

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

共七步──图像块 -> 词元 -> 注意力 -> 分类器── प्रत्येक प्रकार के परिवर्तन, जिसमें DeiT、Swin、ConvNeXt、MAE 预训练 शामिल हैं, केवल परिवर्तन सात चरणों में से एक दो चरणों, शेष बरकरार रखें

### 图像块嵌入(पैच एम्बेडिंग)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变为 16x16 图像块组成的 14x14 网格, प्रत्येक ब्लॉक का प्रोजेक्शन 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元── प्रत्येक词元的特征维度为 768(ViT-B)、1024(ViT-L) 或 1280(ViT-H)。

### 类别词元(वर्ग टोकन)

क्रम में एक सीखने योग्य वेट्यूम जोड़ेंः

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

经过 N 个 ट्रांसफार्मर 模块 के बाद,`[CLS]`का आउटपुट है संपूर्ण चित्र का प्रतिनिधित्व करना।

### 位置嵌入(स्थिति एम्बेडिंग)

ट्रांसफार्मर 没有内置空间位置概念── प्रत्येक शब्द के लिए एक सीखने योग्य तरंग जोड़ेंः

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入式是模型参数;梯度 आधारित प्रशिक्षण इसे दो आयामी छवि संरचना के अनुकूल बनाता है।

### ट्रांसफार्मर 编码器模块(ट्रांसफार्मर एन्कोडर ब्लॉक)

标准结构:多头自注意力(मल्टी-हेड सेल्फ-अटेंशन) 多层感知机(मल्टीलेयर पर्सेप्ट्रॉन,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  ऐसी 12 मॉड्यूलों को ढेर कर दिया गया है, प्रत्येक मॉड्यूल में 12 ध्यान केंद्रित हेड हैं, कुल 86M 参数

### क्यों उपयोग पूर्ववर्ती परत पुनर्मिलन (पहले LN)

早期 ट्रांसफार्मर 使用后置层归一化`x = LN(x + sublayer(x))`),不预热时很难训练超过 6-8 层──前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`) नहीं जरूरत पूर्व热也能稳定训练更深网络―― प्रत्येक प्रकार के ViT 和现代大语言模型 (Large Language Model,LLM) सभी पूर्वस्तरीय स्तरों का उपयोग करते हैं।

### 图像块大小的权衡(प्लाच आकार व्यापार)

- 16x16 图像块 -> 196 个词元,标准选择──
- 32x32 图像块 -> 49 个词元, अधिक तेज़, लेकिन संकल्प कम
- 8x8 图像块 -> 784 个词元, अधिक精细, लेकिन $O(n^2)$ध्यान की लागत का विस्तार करना मुश्किल है।

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2分层窗口中使用4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(DeiT की छविनेट-1k पर ViT के प्रशिक्षण के लिए नुस्खा)

मूल ViT 需要JFT-300M 才能超过CNN──DeiT(Touvron等,2020) केवल ImageNet-1k के साथ ViT-B 训练将达到81.8% के शीर्ष-1 准确率, चार समायोजन किए गएः

1. 强数据增强: रैंडमAugment、मिक्सअप、कटमिक्स、随机擦除(रैंडम मिटाना)
2. 随机深度(Stochastic Depth): प्रशिक्षण समय随机丢弃整个模块──
3. 重复增强( दोहराया बढ़ाव): एक ही छवि में प्रत्येक बैट में 3 बार
4. सीएनएन के शिक्षक मॉडल से पता चलता है कि सटीकता दर में और वृद्धि हो सकती है।

सभी आधुनिक वीटी प्रशिक्षण कार्यक्रमों का उत्पत्ति डेटी से हुई है।

### स्विन vs कन्वेन्सिट

- **Swin**(Liu 等,2021): खिड़की पर आधारित ध्यान। प्रत्येक मॉड्यूल केवल स्थानीय खिड़की के भीतर ध्यान का गणना करता है।
- **ConvNeXt**(Liu 等,2022): पुनः डिजाइन किए गए सीएनएन, स्विन के साथ अनुकूलित संरचनात्मक चयन का उपयोग करके, जिसमें प्रत्येक मार्ग卷积、层归归化、高斯差差线性单元 शामिल हैं।

2026 में, ConvNeXt-V2 और Swin-V2 उत्पादन स्तर पर पहुंच गए; सही चयन पर निर्भर करता है

### एमएई 预训练(एमएई प्रीट्रेनिंग)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% छवि ब्लॉकों, प्रशिक्षण编码器 केवल दृश्यमान का 25% संसाधित करता है, पुनः प्रशिक्षण लघु解码器

MAE उपयोग ViT केवल ImageNet-1k पर काम कर सकते हैं प्रशिक्षण并 वर्तमान में सबसे अच्छा प्राप्त करना

```figure
batchnorm-inference
```

## 动手构建(इसे बनाएं)

### 第 1 步:图像块嵌入(चरण 1: पैच एम्बेडिंग)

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

एक बार उलटा, एक बार दिखाया गया, एक बार बदल दिया गया, यह पूर्ण छवि रूपांतरण चरण है।

### 第 2 步:ट्रांसफॉर्मर 模块(चरण 2:ट्रांसफॉर्मर ब्लॉक)

पूर्वस्थापना परत归结化、多头自注意力、带 GELU 的 MLP、残差连接──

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

`nn.MultiheadAttention`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `batch_first=True`, अतः आकार के लिए`(N, seq, dim)`

### 第 3 步:ViT 模型(चरण 3: ViT)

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

 लगभग 2.8M 参数, CPU के लिए संसाधित किया जा सकता है माइक्रोटाइप ViT── वास्तविक ViT-B में 86M 参数 है, एक ही प्रकार की परिभाषा का उपयोग, बस सेट करने की आवश्यकता है `dim=768, depth=12, num_heads=12`

### 第 4 步:基本检查,单图推理(चरण 4: मानसिकता जांच  एकल छवि निष्कर्ष)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1──

## 实际使用(इसे उपयोग करें)

`timm`提供所有 ViT 变体及其ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`यह 2026 साल का विजन ट्रांसफार्मर का उत्पादन मानक भंडार है।

् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ्`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── इन मॉडल के छवि कोडर्स सभी ViT 变体──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-vit-vs-cnn-picker.md`: डेटाबेस के आकार, गणना संसाधन और सुझाव प्रौद्योगिकी के आधार पर, वीटी, कन्वेक्सट और स्विन के बीच चयन के सुझाव शब्द।
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: सत्यापन ViT  छवि ब्लॉक एम्बेड और स्थिति एम्बेड आकार क्या मॉडल पूर्वानुमान क्रम लंबाई के अनुकूल कौशल, सबसे आम प्रत्यारोपण त्रुटियों का पता लगाने के लिए उपयोग किया जाता है

## 练习(अनुশীলन)

1. **（简单）**印上述微型 ViT 一次前向传播中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`
2. **（中等）**चौथे वर्ग में संश्लेषित CIFAR डेटा संग्रह पर सूक्ष्म पूर्व प्रशिक्षण`timm`ViT-S/16── इसी डेटा पर ResNet-18 微调比较, रिपोर्ट प्रशिक्षण समय एवं अंतिम सटीकता दर──
3. **（困难）** लघु प्रकार के वीटी  एमएई 预训练: 75% छवि ब्लॉक को आच्छादित करना, प्रशिक्षण编码器 और लघु解码器 पुनः आच्छादित ब्लॉक का निर्माण करना ️ मूल्यांकन预训前后在合成数据上线性探测️ रैखिक जांच) सटीकता दर️

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929):ViT 论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877): कैसे केवल ImageNet-1k ऊपर प्रशिक्षण ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): उत्पादन में विभिन्न विजन ट्रांसफार्मर का उपयोग संदर्भ
