# 视觉 Transformer(Vision Transformers,ViT)

> Để hình ảnh được cắt thành hình ảnh, để mỗi khối được xem như một từ, vận hành Standard Transformer, và tiếp tục tiến lên.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện hình ảnh khối đính kèm ∞ có thể học vị trí đính kèm ∞ và Transformer 编码器模块, xây dựng ViT tối thiểu
- 解释 tại sao người ta đã nghĩ rằng ViT  cần dữ liệu đào tạo trước biển, cho đến khi DeiT và MAE chứng minh không phải vậy
- So sánh ViT、Swin、ConvNeXt kiến trúc tiên phong, phân biệt cho không tiên phong、
- Sử dụng `timm`Với tiêu chuẩn của các phương pháp tìm kiếm / điều chỉnh nhỏ, trong tập hợp dữ liệu nhỏ điều chỉnh trước đào tạo ViT

## 问题(Vấn đề)

Trong thập kỷ qua,卷积几乎就是计算机视觉的代名词. 卷积神经网络 (CNN) có sự định vị về tính năng định dạng rất mạnh mẽ.

关键 là:  quy mô lớn . trên ImageNet-1k, ViT 输给 ResNet; trước tiên trên ImageNet-21k hoặc JFT-300M, sau đó trên ImageNet-1k 微调 ViT 则 vượt qua nó. Kết luận được rút ra là: Transformer  thiếu kinh nghiệm hữu ích, nhưng có thể học được từ đủ dữ liệu trong chúng. tiếp theo DeiT、MAE、DINO chỉ ra, chỉ cần sử dụng các chương trình đào tạo phù hợp, bao gồm tăng cường, tự giám sát 预训、蒸, ViT trong dữ liệu nhỏ cũng có thể đào tạo tốt.

Đến năm 2026, CNN trên các thiết bị cạnh tranh vẫn còn cạnh tranh, ConvNeXt 最强; nhưng các lĩnh vực khác do Transformer 主导: chia tách(Mask2Former、SegFormer) 检测(DETR、RT-DETR) 、多模态(CLIP、SigLIP) 、视频(VideoMAE、VJEPA) ⋅ ViT của cấu trúc mô hình là phải nắm bắt nội dung──

## 概念(The Concept)

### 流水线(Đường ống)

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

共七步──图像块 -> 词元 -> 注意力 -> 分类器── Mỗi biến thể, bao gồm DeiT、Swin、ConvNeXt、MAE 预训, chỉ thay đổi một hai bước trong bảy bước, phần còn lại giữ không thay đổi──

### 图像块嵌入(Patch embedding)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变化由 16x16 图像块组成的 14x14 网格,每个块投影为 768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元── mỗi词元的特征维度为 768(ViT-B)、1024(ViT-L) 或 1280(ViT-H)──

### 类别词元(Tocke lớp)

Trong chuỗi mở đầu thêm một mô hình học tập:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

经过 N 个 Transformer 模块后,`[CLS]`                                                                                                                                                                                                                                                              

### 位置嵌入(Tài đặt tích hợp)

Transformer 没有内置空间位置概念──为每个词元添加一个可学习向量:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

嵌入 là các tham số mô hình; đào tạo dựa trên thang độ giúp nó thích ứng với cấu trúc hình ảnh hai chiều.

### Transformer 编码器模块(Transformer encoder block)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  Lưu trữ 12 mô-đun như thế này, mỗi mô-đun có 12 đầu tập trung, tổng cộng 86M 参数。

### Tại sao sử dụng tiền đặt lớp归一化 (( Tại sao trước LN)

早期 Transformer 使用后置层归一化(Post-LN,`x = LN(x + sublayer(x))`),不预热时很难训练超过 6-8层──前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`(Làm theo: L.L.M.)

### 图像块大小的权衡(Pach size trade-off)

- 16x16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元, nhanh hơn, nhưng độ phân giải thấp hơn.
- 8x8 图像块 -> 784 个词元,精细 hơn, nhưng $O(n^2)$                                                                                                                                                                                                                                                              

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 在分层窗户中使用4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(DeiT's recipe for training ViT on ImageNet-1k)

 原始 ViT 需要 JFT-300M 才能超过 CNN──DeiT(Touvron等,2020) chỉ sử dụng ImageNet-1k 就将 ViT-B 训练到 81.8% 的顶级-1 准确率,做了四项调整:

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing)。
2. 随机深度(Stochastic Depth): tập luyện时随机丢弃整个模块──
3. 重复增强(Tăng cường lặp lại): cùng hình ảnh trong mỗi lô中采样 3 lần。
4. Từ CNN, mô hình giáo viên có thể được chọn, có thể tăng thêm tỷ lệ chính xác.

Tất cả các chương trình đào tạo ViT hiện đại đều xuất phát từ DeiT.

### Swin vs ConvNeXt

- **Swin**(Liu 等,2021): dựa trên cửa sổ chú ý. Mỗi mô-đun chỉ tính chú ý trong cửa sổ địa phương.
- **ConvNeXt**(Liu 等,2022): tái thiết kế CNN, sử dụng các lựa chọn cấu trúc đối phó với Swin, bao gồm từng đường cong卷积、层归结、高斯差差线性单元, Gaussian Error Linear Unit, GELU) 倒置瓶(Bottleneck đảo ngược) .

Năm 2026, ConvNeXt-V2 và Swin-V2 đạt đến mức độ sản xuất; sự lựa chọn chính xác phụ thuộc vào các kỹ thuật, ConvNeXt 更适合编译到边缘端,以及预训语料──

### MAE 预训练(MAE trước khi tập luyện)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% khối hình ảnh, huấn luyện编码器 chỉ xử lý 25% có thể thấy, tái huấn luyện nhỏ giải mã theo bộ编码器输出重建被遮蔽的图像块──预训后丢弃解码器,微调编码器──

MAE 使 ViT 仅使用ImageNet-1k 就能训练并达到当前最优的状态,SOTA)水平,是当前默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(Xây dựng nó)

### 第 1 步:图像块嵌入(Bước 1: Patch embedding)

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

Một lần tròn, một lần tròn, một lần tròn, là bước chuyển đổi hình ảnh hoàn chỉnh.

### 第 2 步:Tranformator 模块(Bước 2: khối Transformer)

Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm: Ưu điểm:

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

`nn.MultiheadAttention`负责分分注意力头、缩放点积和输出投影──设置 `batch_first=True`, vì vậy hình dạng là`(N, seq, dim)`

### 第 3 步:ViT 模型(Bước 3: ViT)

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

约2.8M参数, là CPU có thể xử lý ViT nhỏ.`dim=768, depth=12, num_heads=12`

### 第 4 步: Basic check,单图推理(Bước 4: Kiểm tra tâm lý  suy luận hình ảnh đơn)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为1──

## 实际使用(Tận dụng nó)

`timm`提供所有 ViT 变体及其ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`là 2026 năm của thị giác Transformer. trong thống nhất API dưới sự hỗ trợ ViT, DeiT, Swin, Swin, V2 ConvNeXt, ConvNeXt, V2 MaxViT, MViT, EfficientFormer và hàng chục mô hình khác.

Đối với nhiều hình ảnh thêm văn bản`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-vit-vs-cnn-picker.md`Theo quy mô tập hợp dữ liệu, tài nguyên tính toán và kỹ thuật suy đoán, trong ViT, ConvNeXt và Swin 之间选择的提示词语.
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: xác nhận ViT  hình ảnh khối nhúng và vị trí nhúng hình dạng liệu phù hợp mô hình dự kiến chuỗi dài kỹ năng, để phát hiện các lỗi chuyển thể phổ biến nhất.

## 练习(Các bài tập)

1. **（简单）**印上述微型 ViT 一次前向传播中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后`(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`
2. **（中等）**Trong lớp 4 tổng hợp CIFAR dữ liệu tập hợp`timm`ViT-S/16── so với ResNet-18 trên cùng dữ liệu 微调 so sánh, báo cáo thời gian đào tạo và tỷ lệ xác thực cuối cùng──
3. **（困难）**Để thực hiện mô hình ViT 预训练:遮蔽 75% khối hình ảnh, huấn luyện bộ lập trình và máy giải mã nhỏ tái tạo khối遮蔽.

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

## 延伸阅读(Vì tiếp tục đọc)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929):ViT 论文
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)Làm thế nào để chỉ tập ViT
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): sản xuất sử dụng các biến thể hình ảnh
