# 视觉 Transformer(Vision Transformers,ViT)

> Resim bir parça, cümle bir kelime, aynı Transformer'ın da işlemesi mümkün.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题(Problem)

2020 yılından önce, bilgisayar görme, rollüktür. ImageNet、COCO 和检测基准 üzerindeki en gelişmiş modeller rollüktür.

Dosovitskiy 等(2020) 一张图像值 16x16 个词(An Image is Worth 16x16 Words) gösterir ki tamamen çöpe düşebilir: resimleri sabit küçük bir tabloya keserek, her bir tabloyu doğrusal bir şekilde içine yerleştirir, diziyi standart bir şekilde içeriye aktarır Transformer 编码器。 ölçü yeterince büyüktür, örneğin ImageNet-21k veya daha büyük bir veri kümesi öncesi eğitiminde, ViT 能匹敌或超越基于ResNet'in modeli。

ViT 2026 yılında daha geniş bir modelle başladı: bir yapı, çok çeşitli biçimler, ses sesleri birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir video birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir görüntü birleştirmek, bir dizi oluşturmak, bir dizi oluşturmak, bir dizi oluşturmak, bir dizi oluşturmak, bir dizi öğrenmek ve bir dizi oluşturmak.

2026 yılına kadar, Vietnam ve onun sonrakileri, Deit, Dinov2, Vietnam-22B, SAM 3) ile birlikte çoğu görüntü alanını ele alıyor.

## 概念(Konsep)

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### 第 1 步:图块化(Adım 1  patchify)

- Ben de .`H × W × C`Resim dağıtıldı`N × (P·P·C)`展平图块序列── tipik yapılandırma:`224 × 224`Resim,`16 × 16`Bir parça, 196 parça, her bir parça 768 değer elde eder.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

图块大小是调节杆──较小图块意味着更多词元、较高分辨率,以及二次注意力成本;较大的图块则更粗、更便宜──

### 第 2 步:线性嵌入(Adım 2  doğrusal gömülme)

Bir öğrenilme matçı her bir projeyi düz bir blokta gösterecek.`d_model`                                                                                                                                                                                                                                                              `P`、 步幅为`P`Çeviri: PyTorch 中直接是`nn.Conv2d(C, d_model, kernel_size=P, stride=P)`, 两行即可实现──

### 第 3 步:前置 `[CLS]`词元并添加位置嵌入(Adım 3  CLS jetonu önceden ekle, konumsal yerleşim ekle)

- Önceki bir öğrenilme `[CLS]`词元, son olarak gizli durumları, görüntü gösterimleri için kullanılır.
- 添加可学习位置嵌入 (原始 ViT) veya二维正弦编码 (后续变体)
- 2024 yılından sonra, RoPE, iki boyutlu bir konuma yayıldı ve bazı zamanlarda açık bir yerleşim kullanımı sona erdi.

### 第 4 步: standart Transformer 编码器(Adım 4  standart transformer kodlayıcı)

Bir sürü şey .`LayerNorm → Self-Attention → + → LayerNorm → MLP → +`模块, BERT ile tamamen aynıdır, görsel özel katman yok. Bu, makale en ilham verici sonucu.

### 第 5 步:输出头 (Başım 5  baş)

Klasik zaman`[CLS]`隐藏状态 → 线性层 → softmax──DINOv2 或 SAM 则丢弃 `[CLS]`, doğrudan bir blokla yerleştirilmiştir.

### 重要变体(Önemli olan değişimler)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### Neden biraz zaman aldı?

ViT, CNN'in özgüvenliğine göre bir dizi bilgiyi CNN'e karşı koymak için çok fazla veri gerektirir. Bu nedenle CNN'in özgüvenliğine göre bir dizi bilgiyi CNN'e karşı koymak için çok fazla veri gerektirir.

```figure
n5-patch-stream
```

## 动手实现(Build It)

参见 `code/main.py` Sadece standart kütüphanesi ile yapılandırma  線性嵌入与合理性检查──不训练, herhangi bir gerçek boyutlu ViT  PyTorch 和数小时 GPU 时间──

### 第 1 步:模拟图像(Adım 1: sahte görüntü)

Kullan .`(R, G, B)`元组的行列表表示 24 × 24 RGB 图像──使用 6 × 6 图块, get 16 图块,每个108 维嵌入向量──

### 第 2 步:图块化(Adım 2: patchify)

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

按光顺序遍历网格,即行优先──所有VIT 都使用此顺序──

### 第 3 步:线性嵌入(Adım 3: doğrusal gömülme)

Her bir düzlemeyi zamanında çarpın.`(patch_flat_size, d_model)`矩阵──验证前置 `[CLS]`后输出形为 `(N_patches + 1, d_model)`- Evet.

### 第 4 步:计算实际 ViT 的参数(Adım 4: gerçekçi ViT için sayım parametreleri)

打印 ViT-Base 参数:12 层、12 头、d=768、patch=16──与ResNet-50(約25M) 比較。ViT-Base 约86M,ViT-Large 约307M,ViT-Huge 约632M──

## 实际应用(Use It)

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

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干, training micro type output heads, applicable for分类、检索、检测、图像描述──Meta'nın DINOv2 检查点在所有非文本视觉任务上优于CLIP──

**选择图块大小。**Küçük model 16×16(ViT-B/16),密预测(分割) 8×8 veya 14×14(SAM、DINOv2),超大模型 14×14。

## 交付成果(Gemiş Yap)

参见 `outputs/skill-vit-configurator.md`◊ Bu beceri, veri kümesi büyüklüğüne göre, çözünürlük ve hesaplama bütçesine göre, yeni görüntü görevleri için ViT 变体和图块大小を選択します.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              `(H/P) * (W/P)`,展平图块维度等等 `P*P*C`- Evet.
2. **中等。**实现二维正弦位置嵌入,将每个图块 `row`和 `col`CIFAR-10'da öğrenilme pozisyonu ile yerleştirilmiştir.
3. **困难。**构建三层 ViT(PyTorch), 4×4 图块在 1,000 张 MNIST 图像上训练,测试准确率──再在同样 1,000 张图像上加入 DINOv2 预训(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929)- Evet.
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)- Öldür.
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)- Evet.
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193)Dinov2
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588)DINOv2'in寄存器词元修复方案
