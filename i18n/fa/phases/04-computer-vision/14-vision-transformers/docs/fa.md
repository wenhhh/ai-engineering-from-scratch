# 视觉 ترانسفارمر

> به شکل شکل شکل شکل شکل داده، هر شکل را به عنوان یک کلمه، به شکل استاندارد ترانسفورمتر، و سپس به سمت جلو ادامه دهید.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

- از صفر پیاده سازی بلوک تصویر嵌入٬ قابل یادگیری موقعیت嵌入٬ طبقه بندی کلمات و ترانسفارمر 编码器模块، ساخت حداقل ViT
- توضیح اینکه چرا مردم فکر می کردند که ویت نیاز به داده های پیشگیری دریایی دارد تا اینکه دییت و ماین ثابت کنند که این کار درست نیست
- مقایسه با ViT、Swin、ConvNeXt,分别为无先验、局部窗口注意力、卷积主干
- استفاده کنید`timm`با استاندارد های جستجو و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی

## 问题(مشکل)

در دهه های اخیر،卷积几乎就是代名词计算机视觉的卷积神经网络 (CNN) دارای تعصب بسیار قوی در归纳, مثل محوریتی,平移等变性, مردم فکر می کنند که این موارد قابل جایگزینی نیست. سپس Dosovitski 等) نشان می دهد که, خواهد شد معمولی ترانسفورم استفاده می شود برای نمایش تصاویر ساده, حتی بدون کامل مجتمع مکانیسم, در شرایط بزرگ مقیاس نیز می تواند متناسب یا بیش از بهترین CNN.

关键在于大规模──在 ImageNet-1k 上,ViT 输给ResNet;先在 ImageNet-21k 或 JFT-300M 上预训,再在 ImageNet-1k 上微调的 ViT 则超过它── از این نتیجه گیری است:ترانسفارمر 缺少有用的先验,但能够从足够的数据中学到它们──后续工作 DeiT、MAE、DINO نشان می دهد,只要使用合适的训练方案,包括强增强、自监督预训、蒸,ViT 在小数据上也能训练好──

تا سال 2026، خالص CNN در حاشیه دستگاه ها هنوز رقابت وجود دارد، ConvNeXt 最强؛ اما سایر حوزه ها توسط Transformer 主导: تقسیم: ماسک2Former、SegFormer) 检测(DETR、RT-DETR)、多模态(CLIP、SigLIP)、视频(VideoMAE、VJEPA)。 ساختار模块 ViT است که باید در آن تسلط داشته باشد.

## مفهوم

### 流水线 ((خط لوله)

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

共七步──图像块 -> 词元 -> 注意力 -> 分类器── هر گونه متغیر، از جمله DeiT、Swin、ConvNeXt、MAE 预训, فقط تغییر یک دو مرحله از هفت مرحله, باقی مانده باقی بماند不变──

### 图像块嵌入(پچ ادغام)

关键在第一卷积──卷积核大小为16 ,步幅为16 ,因此 224x224 图像变为由16x16 图像块组成的14x14 网格 ,每块投影为768 维嵌在──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元──每个词元的特征维度为 768                                                                                                                                                                                                                                                   

### 类别词元(توکین کلاس)

در ابتدا یک محور قابل یادگیری اضافه کنید:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

بعد از اين که از اين دستگاه استفاده کرد`[CLS]`                                                                                                                                                                                                                                                              

### 位置嵌入(موقعیت گنجانده شدن)

ترانسفورماتور 没有内置空间位置概念── برای هر کلمه یک向量 قابل یادگیری اضافه کنید:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入 کردن یک پارامتر مدل است؛ تمرین مبتنی بر ترازوی آن را برای تطابق با ساختار تصویر دو بعدی استفاده می کند. همچنین یک برنامه کدگذاری موقعیت دو بعدی وجود دارد، اما در عمل استفاده کمی دارد.

### ترانسفورماتور 编码器模块(ترانسفورماتور کدهای بلاک)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  12 تا از این طرح ها را جمع آوری کرده است، هر یک از آنها دارای 12 تا از این طرح ها هستند، مجموع 86 میلیون عنصر هستند.

### چرا استفاده از قبل از LN

早期 Transformer 使用后置层归一化`x = LN(x + sublayer(x))`),不预热时很难训练超过 6-8层――前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`) نمی نیاز به پیش گرم نیز می تواند آموزش مستحکم عمیق تر شبکه.

### 图像块大小的权衡(بخش اندازه تراکنش)

- 16x16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元, سریعتر, اما رزولوشن کمتر
- 8x8 图像块 -> 784 个词元,更精细,但 $O(n^2)$هزینه توجه دشوار است گسترش یابد

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 در پنجره های طبقه بندی استفاده می شود 4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(وصف DeiT برای آموزش ViT در ImageNet-1k)

ابتدا ViT  نیاز به JFT-300M 才能超过 CNN──DeiT(Touvron 等,2020) تنها با استفاده از ImageNet-1k برای آموزش ViT-B تا 81.8% 准确率، چهار تنظیم انجام شد:

1. 强数据增强:randAugment、Mixup、CutMix、随机擦除(random Erasing)
2. 随机深度(Stochastic Depth): آموزش 随机丢弃整个模块──
3. 重复增强(تكرار افزایش): همان تصویر در هر دسته از نمونه های 3 بار
4. از CNN مدل معلم است، قابل انتخاب، می تواند میزان دقت را بیشتر افزایش دهد.

تمام برنامه های آموزشی مدرن از DeiT گرفته شده است.

### سوين با کنوين (Swin vs ConvNeXt)

- **Swin**(Liu 等,2021): توجه مبتنی بر پنجره ها. هر ماژول فقط توجه را در پنجره های محلی محاسبه می کند.
- **ConvNeXt**(Liu 等,2022): طراحی مجدد CNN، با استفاده از Swin برای انتخاب معماری، شامل به طور جداگانه卷积、层归归化、高斯误差线性单元 (GELU) 倒置瓶 (Gaucian Error Linear Unit) 倒置瓶 (Inverted Bottleneck) .

در سال 2026، کنوینت-V2 و سوین-V2 به سطح سطح تولید رسیده است؛ درست انتخاب بستگی به تکنیک های پیش بینی، کنوینت-V2 بیشتر مناسب برای ترکیب تا کنار، و همچنین مواد آموزش قبلی دارد.

### آموزش قبل از آموزش

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% از بلوک های تصویری, آموزش编码器 فقط پردازش قابل مشاهده 25%,再训练小型解码器根据编码器输出重建被遮蔽的图像块──预训后丢弃解码器,微调编码器──

MAE 使 ViT 仅用 ImageNet-1k 就能训练并达到当前最优的状态,SOTA)水平,是当前默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(بنیاد آن)

### 第 1 步:图像块嵌入( مرحله 1: پیوند پیوند)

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

یک دفعه یک طومار، یک دفعه یک عرض، یک دفعه یک تغییر، این است که یک تصویر کامل به طور کامل تغییر می کند.

### 第2 步:ترانسفارمر 模块( مرحله 2: بلوک ترانسفارمر)

◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄ ◄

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

`nn.MultiheadAttention`负责分分注意力头、缩点积和输出投影──设置 `batch_first=True`، به همین خاطر شکل گرفته`(N, seq, dim)`

### 第3 步:VIT 模型( مرحله 3:VIT)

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

 参数 حدود 2.8M، یک CPU قابل پردازش است.                                                                                                                                                                                                                                                       `dim=768, depth=12, num_heads=12`

### 第4 步:基本检查,单图推理( مرحله 4: بررسی عقلانی  نتیجه گیری از یک تصویر)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1

## 实际使用(استفاده کنید)

`timm`提供所有 ViT 变体 و ImageNet 预训权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`این مدل در سال 2026 توسط یک API تحت حمایت ViT、DeiT、Swin、Swin-V2、ConvNeXt、ConvNeXt-V2、MaxViT、MViT、EfficientFormer 及数十 مدل دیگر استفاده می شود.

برای کارهای متعدد در زمینه تصاویر و متن`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── این مدل ها کدهای تصویری هستند ViT 变体──

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-vit-vs-cnn-picker.md`در این زمینه، در میان ویتی، کنوینکس و سوین، پیشنهادات انتخاب شده است.
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: تایید ViT  تصویر بلوک های ورودی و موقعیت ورودی شکل آیا متناسب با مدل پیش بینی طول سری مهارت برای شناسایی رایج ترین اشتباهات پیوند

## تمرینات

1. **（简单）**打印上述微型 ViT 一次前向传播中每中间张量形――确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`
2. **（中等）**در کلاس چهارم، ترکیب CIFAR در مجموعه داده ها`timm`ViT-S/16── با مقایسه با ResNet-18 در داده های مشابه، زمان آموزش گزارش و میزان دقیق نهایی──
3. **（困难）**برای مدل های کوچک ViT 实现 MAE 预训:遮蔽 75% از بلوک های تصویر, آموزش编码器 و کوچک解码器 بازسازی بلوک های遮蔽―― ارزیابی预训前后在合成数据上线性探测(Linear Probe)准确率――

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929): ویت 论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)چطور فقط در ImageNet-1k بالا آموزش ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): تولید در استفاده از انواع ویدئویی ترانسفورمتر
