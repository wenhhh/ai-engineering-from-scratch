# 视觉 Transformer(Vision Transformers,ViT)

> Resimleri bir resim parçası olarak kesip, her bir parçayı bir kelime olarak çevir, standart Transformer'ı çalıştır ve sonra ileriye doğru devam et.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- Züfreden görüntü blokları yerleşim, yerleşim, sınıf kelimeleri ve Transformer kodlayıcı modüllerini oluşturmak için en az ViT oluşturmak
- Neden insanlar, DeiT ve MAE'nin kanıtlamadığı kadar, ViT'in deniz seviyesine önceden eğitim vermesi gerektiğini düşündüklerini açıklayın.
- Ve bu nedenle, bu konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer konularda, bir diğer bir diğer konularda, bir diğer bir diğer konularda, bir diğer bir diğer bir diğer konularda, bir diğer bir diğer bir diğer konularda, bir diğer bir diğer bir diğer bir diğer konularda, bir diğer bir diğer bir diğer bir diğer konularda, bir diğer bir diğer bir diğer bir diğer konularda, bir diğer bir diğer bir diğer bir diğer bir de, bir diğer bir diğer de, bir diğer de, bir diğer de, bir diğer diğer de, bir diğer de, bir diğer de, bir de, bir diğer diğer diğer de, bir de, bir de, bir diğer diğer diğer de, bir de, diğer diğer diğer diğer de, diğer de, diğer diğer de, diğer diğer diğer diğer de, diğer de, diğer diğer de, diğer de, diğer diğer de, diğer de, diğer de, diğer de, diğer de, diğer de, diğer diğer de, diğer de, diğer de de de, diğer de, diğer de de de, diğer de de, diğer de, diğer de de de de, diğer de, diğer de de, diğer de de de, diğer de, diğer de de de de, diğer de de de, diğer de de, diğer de de de de de, diğer de de de de de de de de, diğer de de de de de, daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha
- Kullanım`timm`Standartlı İline Araştırma / Mikro Düzenleme Programı, Küçük Veri Toplamında Mikro Düzenleme Ön Eğitim

## 问题(Problem)

十年间,卷积几乎就是计算机视觉的代名词──卷积神经网络, CNN) çok güçlü bir归纳偏置 (indüktif önyargı) ile birlikte, örneğin lokal性、平移等变性 gibi, bunların değiştirilemez olduğunu düşünmektedir.

关键在于大规模──在 ImageNet-1k 上,ViT 输给ResNet;先在 ImageNet-21k 或 JFT-300M 上预训,再在 ImageNet-1k 上微调的ViT 则超过它──由此得出的结论是:Transformer 缺少有用的先验,但能从足够多的数据中学到它们──后续工作 DeiT、MAE、DINO,强强强化,自监督预训,蒸等等合适的训练方案的使用,ViT 在小数据上也能训练好──

2026 yılına kadar, tamamen CNN'in sınırında olan cihazlarda hala rekabet gücü var,ConvNeXt en güçlü; ancak diğer alanlar Transformer tarafından yönlendirilir: bölünme:DETR、RT-DETR)、多模态(CLIP、SigLIP)、视频(VideoMAE、VJEPA)。ViT'in modül yapısı, içeriği ele geçirmek zorundadır。

## 概念(Konsep)

### 流水线 (Hamır boru hattı)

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

共七步──图像块 -> 词元 -> 注意力 -> 分类器── DeiT、Swin、ConvNeXt、MAE 预训,只改变七步中的一两步,其余保持不变──

### 图像块嵌入(Patch yerleştirme)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变化由16x16 图像块组成的 14x14 网格,每个块投影为 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元──每个词元的特征维度为 768(ViT-B)、1024(ViT-L) 或 1280(ViT-H)。

### 类别词元(Sınıf simgesi)

Bir öğrenilme vektörü ekle:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

Transformer modulu geçtikten sonra,`[CLS]`Çıkışın tümü görüntü gösterir.

### 位置嵌入 (Pozisyonal yerleşim)

Transformer 没有内置空间位置概念──为每个词元添加一个可学习向量:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入式は模型参数; 梯度 tabanlı eğitim, iki boyutlu görüntü yapısına uyum sağlıyor.

### Transformer 编码器模块(Transformer kodlayıcı blok)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  12 modül topladı, her modül 12 dikkat başı, toplam 86M 参数。

### Neden kullanıyorsun?

早期 Transformer 使用后置层归一化`x = LN(x + sublayer(x))`),不预热时很难训练超过 6-8 层──前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`) öncesine gerek yok. Daha derin bir ağla daha da sabitleşebilir.

### 图像块大小的权衡(Patch size trade-off)

- 16x16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元, daha hızlı, ama çözünürlük daha düşük.
- 8x8 图像块 -> 784 个词元, daha net, ama $O(n^2)$Bu nedenle, dikkat çekmek için gereken miktarı artırmak zor.

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 分层窗户中使用4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(DeiT'in ImageNet-1k üzerinde ViT eğitimi için tarifi)

İlk ViT  JFT-300M  CNN  DeyT  Tuvron   2020) sadece ImageNet-1k ile ViT-B                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing) ・・・
2. 随机深度(Stochastic Depth): eğitim sırasında随机丢弃整个模块──
3. 重复增强(Durulayan artış): Aynı görüntü her bir grupta 3 kez
4. CNN öğretmen modelinden, seçilebilir, daha da doğruluk oranını artırabilir.

Tüm modern ViT eğitim programları DeiT'den kaynaklanıyor.

### Swin vs ConvNeXt ((Swin vs ConvNeXt)

- **Swin**(Liu 等,2021): Pencereye dayalı dikkat. Her modül sadece yerel pencerede dikkat hesaplar.
- **ConvNeXt**(Liu 等,2022): Yeniden tasarlanmış CNN, Swin ile karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

2026 yılında, ConvNeXt-V2 ve Swin-V2 üretim seviyesine ulaştı; doğru seçim, önerme teknolojisine bağlıdır, ConvNeXt daha uygun bir şekilde edgeye kadar, ve önceden eğitim için kullanılır.

### MAE 预训练(MAE öncesi eğitim)

Maskeli Otomocikodör,MAE;He etc,2022): %75'i örtüyor, eğitimli kodlayıcı yalnızca görünenlerin %25'ini işliyor, yeniden eğitimli küçük kodlayıcı kodlayıcıya göre çıkış yeniden inşa edilmiştir.

MAE 使 ViT 仅使用ImageNet-1k 就能训练并达到当前最优的艺术状态,SOTA) seviyesi,是当前默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(Build It)

### 第 1 步:图像块嵌入(Adım 1: Patch embed)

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

Bir kere yuvarlak, bir kere gösteriş, bir kere dönüşüm, tam bir görüntü dönüşüm adımıdır.

### 第 2 步:Transformer 模块(Adım 2: Transformer blok)

Ön aşama birleştirme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme, daha fazla dikkat çekme ve daha fazla dikkat çekme.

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

`nn.MultiheadAttention`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `batch_first=True`Bu yüzden şekil`(N, seq, dim)`- Evet.

### 第 3 步:ViT 模型(Adım 3: ViT)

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

2.8M 参数, CPU'nun işleyebileceği mikro ViT¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬`dim=768, depth=12, num_heads=12`- Evet.

### 第 4 步: temel kontrol,单图推理(Adım 4: Akıl sağlığı kontrolü  tek görüntü sonucu)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1──

## 实际使用(Yapın)

`timm`提供所有 ViT 变体及其 ImageNet 预训权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`Bu, 2026 yılında görsel transformatör üretimi için geçerli bir standardı.

图像加文多模态工作 için,`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── bu modellerin resim kodlayıcıları tüm ViT 变体──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-vit-vs-cnn-picker.md`Veriler: Veriler büyüklüğüne göre, hesaplama kaynakları ve önerme teknolojisine göre, ViT, ConvNeXt ve Swin arasında seçim önerileri sözcüğü
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: Test ViT ı görüntü blokları yerleşim ve konum yerleşim biçimi, en yaygın nakil hatası tespit etmek için model beklenen dizisi uzunluğu becerileri uygun olup olmadığını

## 练习(Eğitimler)

1. **（简单）**打印上述微型 ViT 一次前向传播中中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`- Evet.
2. **（中等）**4. Sınıfın yapımı CIFAR verileri üzerinde küçük bir eğitim düzenlemesi`timm`ViT-S/16: ∞ ResNet-18 ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞
3. **（困难）**Küçük ViT  gerçekleştirmek için MAE 预训练: 75% görüntü bloklarını örtmek, eğitim kodlayıcıları ve küçük çözücüler yeniden örtme bloklarını oluşturmak için.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929):ViT 论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)Nasıl sadece ImageNet-1k Üst eğitim ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): üretim içinde çeşitli görsel dönüştürücü kullanımı referans bilgileri
