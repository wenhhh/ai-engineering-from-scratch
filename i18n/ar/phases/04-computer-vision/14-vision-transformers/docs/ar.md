# 视觉 Transformer ((Vision Transformers، فيت)

> أنقطع الصورة إلى قطعة الصورة، ووضع كل قطعة في كلمة واحدة، ونشغل المعيار المحول، ثم استمر إلى الأمام.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- من صفر تحقيق بلوك الصورة إدخال٬ قابل للتعلم موقع إدخال٬ كلاسيف الكلمات والتحول  مودولات المعدل، بناء الحد الأدنى من ViT
- لماذا كان الناس يعتقدون أن التنظيم يحتاج إلى بيانات تدريبية بحرية حتى أثبتت التنظيم والإدارة العاملة أن هذا ليس كذلك
- مقارنة مع التشكيلات السابقة في التشكيلات السابقة في التشكيلات السابقة في التشكيلات السابقة
- استخدام `timm`مع المعيارات التدريبات اللاسلكية / التدريبات الصغيرة ، في مجموعة بيانات صغيرة

## مشكلة (المشكلة)

十年间,卷积几乎就是代名词计算机视觉的代名词.卷积神经网络 (CNN) مع تعصب مقوى جداً , مثل المحلية,平移等变性, الناس يعتقدون أن هذه لا يمكن استبدالها.

關鍵在於大规模──在ImageNet-1k 上,ViT 输给ResNet;先在ImageNet-21k 或 JFT-300M 上预训练,再在ImageNet-1k 上微调的ViT 则超过它── نتيجة لذلك هي:تحول 缺少有用的先验,但能从足够的数据中学到它们──后续工作 DeiT、MAE、DINO 表明,只要使用合适的训练方案,包括强增强、自我监督预训练、蒸,ViT 在小数据上也能训练好──

حتى عام 2026، لا تزال هناك منافسة على جهازات الحدود، ConvNeXt 最强؛ ولكن المجالات الأخرى من قبل Transformer 主导:分割(Mask2Former、SegFormer) 检测(DETR、RT-DETR) 多模态(CLIP、SigLIP) 、视频(VideoMAE、VJEPA) ◦ بنية الوحدات في ViT هي المحتويات التي يجب أن تتحكم فيها──

## مفهوم (المفهوم)

### (الخط)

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

共七步──图像块 -> 词元 -> 注意力 -> 分类器── كل نوع من المتغيرات، بما في ذلك DeiT、Swin、ConvNeXt、MAE 预训练، فقط تغير واحد من الخطوات السبع، والباقي يبقى غير متغير。

### 图像块嵌入(الملعقة المضمنة)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变化由 16x16 图像块组成的 14x14 网格,每块投影为 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元──每个词元的特征维度为 768(ViT-B)、1024(ViT-L) 或 1280(ViT-H)──

### 类别词元(رمز الفئة)

في المرتبة الأولى إضافة محور يمكن تعلمه:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

بعد أن تمت محولات`[CLS]`إنتاج هو عرض الصورة بأكملها.

### 位置嵌入(التضمين الموضعي)

المحول 没有内置空间位置概念── للكلمة الواحدة إضافة محور يمكن تعلمه:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入是模型参数; تدريبات بناء على التدرج تجعل من الصورة تتناسب بتركيبات الصور الثنائية الأبعاد.

### محول 编码器模块(حجر مُحول مُحول)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ・・・

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  تراكم 12 模块 من هذا القبيل، كل 模块 12  توجه رأس، إجمالي 86M 参数。

### لماذا تستخدم المرحلة السابقة؟

早期 Transformer 使用后置层归一化`x = LN(x + sublayer(x))`),不预热时很难训练超过 6-8 层──前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`) لا تحتاج إلى التدريبات المسبقة أيضاً.

### 图像块大小的权衡(تبادل حجم اللقطة)

- 16 × 16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元,更快,但分辨率更低──
- 8×8 图像块 -> 784 个词元,更精细,但 $O(n^2)$تكلفة الاهتمام صعبة التوسع

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 在分层窗口中使用4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(وصفة DeiT لتدريب ViT على ImageNet-1k)

始 ViT 需要 JFT-300M 才能超过 CNN──DeiT(Touvron 等,2020) فقط باستخدام ImageNet-1k 就将 ViT-B 训练到 81.8% 准确率,做了四个调整:

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing)。
2. 随机深度(Stochastic Depth): تدريب 随机丢弃整个模块──
3. 重复增强(تكرار الزيادة): نفس الصورة في كل فئة من الصور
4. من قناة سي إن إن، يمكن اختيارها، ويمكن زيادة معدلات الدقة.

جميع برامج تدريب في تي الحديثة من ديت

### (ساوين و كونفنيكس)

- **Swin**(Liu 等,2021): الاهتمام على أساس النافذة. كل وحدة تحسب الاهتمام فقط في نافذة محلية. تبادل وحدة تحركية في نافذة مختلفة، تبادل المعلومات بين مختلف نافذة.
- **ConvNeXt**(Liu 等,2022): إعادة تصميم CNN، تبني مع Swin لتحديد المجموعة من المكونات، بما في ذلك كل من الممرات卷积、层归归化、高斯误差线性单元(GELU غاوسيان الخطأ خطي وحدة) 倒置瓶(القلق الزجاجة المُعكس) .

2026، وصل ConvNeXt-V2 و Swin-V2 إلى مستوى الإنتاج؛ صحيح الاختيار يعتمد على تقنية التفكير، ConvNeXt 更适合编译到边缘端,以及预训语料──

### (MAE 预训练(MAE قبل التدريب)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% من كتلة الصور، تدريب المعدّد فقط معالجة 25% من الملاحظة، إعادة تدريب المعدّد الصغير حسب المعدّد المنتج إعادة بناء كتلة الصور المظلمة.

MAE 使 ViT 仅使用ImageNet-1k 就能训练并达到当前最优的状态的水平,是当前默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(بنيها)

### 第 1 步:图像块嵌入(خطوة 1: إضافة اللمسات الخاصة)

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

أحياناً يتحول الصورة إلى صورة كاملة

### 第 2 步:المتحول 模块(خطوة 2: بلوك المتحول)

السابق وضع الطبقة التوحيد 多头自注意力 带 GELU MLP 残差连接──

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

`nn.MultiheadAttention` مسئول عن تفريق الاهتمام  تخفيض النقاط والانتاج`batch_first=True`، لذلك الشكل`(N, seq, dim)`.

### 第 3 步:فيت 模型(خطوة 3:فيت)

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

حوالي 2.8M 参数، هو CPU يمكن معالجتها من نوع صغير ViT.`dim=768, depth=12, num_heads=12`.

### 第4 步: الاختبار الأساسي,单图推理(الخطوة 4: التحقق من الصحة العقلية  استنتاج صورة واحدة)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1

## 实际使用(استعمل ذلك)

`timm`提供所有 ViT 变体及其 ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`هو 2026 سنة تصنيع تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصنيف تصني

对于图像加文多模态工作,`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── هذه الموديلات تصويري كُدّر جميعها من التغيرات.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-vit-vs-cnn-picker.md`: وفقاً لجميع البيانات، الموارد الحسابية والتقنية التفصيلية، في في تي، كونفنيكست و سوين ‬
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: التحقق من إمكانية إدخال الصورة في الحجر والشكل في الحجر والشكل في الحجر، وتحديد ما إذا كان هذا الصورة يطابق ما يُحدد من المهارات المتمثلة في إدخال الحجر.

## 练习(تمارين)

1. **（简单）**打印上述微型 ViT 一次前向传播中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`.
2. **（中等）**في الصف الرابع من التدريبات المشتركة على مجموعة بيانات CIFAR`timm`في.ت-س/16: مقارنة مع نفس البيانات في ريسنت-18، وقتا التدريب والتحديد النهائي
3. **（困难）**لتنفيذ نوع ViT  التدريب المباشر: تغطي 75% من كتلة الصورة، تدريب المعدل والفحّال الصغير إعادة بناء كتلة الغطاء.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929):فييت 论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)كيف فقط في ImageNet-1k 上 тренинг ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): المعلومات المرجعية لـ:
