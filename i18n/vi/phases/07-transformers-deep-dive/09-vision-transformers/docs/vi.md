# 视觉 Transformer(Vision Transformers,ViT)

> Hình ảnh là hình ảnh của một khối, câu là từ của một khối, cùng một Transformer đều có thể xử lý.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题(Vấn đề)

Trước năm 2020, computer vision có nghĩa là卷积──ImageNet、COCO 和检测基准上的最先进模型都使用卷积神经网络(Convolutional Neural Network,CNN)骨干,Transformer 则用于语言──

Dosovitskiy 等(2020) 的一张图像值 16x16 个词(An Image is Worth 16x16 Words) cho thấy có thể hoàn toàn loại bỏ卷积: đưa hình ảnh cắt thành khối lớn cố định, sẽ mỗi khối được chiếu trực tuyến để nhúng, tái đưa chuỗi vào tiêu chuẩn Transformer 编码器── kích thước đủ lớn, ví dụ như trong ImageNet-21k hoặc tập hợp dữ liệu lớn hơn dự án đào tạo,ViT 能匹敌或超越基于ResNet mô hình──

ViT mở ra năm 2026 mô hình rộng hơn: một cấu trúc, nhiều mô hình, nhiều mô hình, và một mô hình khác nhau. ViT sẽ sử dụng các mô hình, ví dụ, ví dụ, ví dụ, ví dụ.

Đến năm 2026, ViT và những người tiếp theo của nó tiếp tục chiếm đa số lĩnh vực video.

## 概念(The Concept)

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### 第 1 步:图块化(Bước 1  patchify)

sẽ`H × W × C`图像拆成 `N × (P·P·C)`展平图块序列── điển hình cấu trúc:`224 × 224`Hình ảnh`16 × 16`图块, có 196 图块, mỗi khối có giá trị 768 图块.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

图块大小是调节杆──图块小 hơn có nghĩa là nhiều từ hơn、 độ phân giải cao hơn, cũng như chi phí chú ý hai lần; 图块 lớn hơn thì粗、便宜 hơn──

### 第 2 步:线性嵌入(Bước 2  nhúng tuyến tính)

Một mô hình học tập sẽ thể hiện các khối hình ảnh`d_model` Nó bằng giá khối lượng hạt nhân`P`、 bước幅为 `P`                                                                                                                                                                                                                                                              `nn.Conv2d(C, d_model, kernel_size=P, stride=P)`,两行即可实现──

### 第 3 步: 前置`[CLS]`词元并添加位置嵌入(Step 3  prepend CLS token, thêm các embed vị trí)

- 前置一个可学习的 `[CLS]`词元, trạng thái ẩn cuối cùng của nó được sử dụng để biểu thị hình ảnh phân loại.
- 添加可学习位置嵌入 (tài đặt: 添加可学习位置嵌入)
- Sau năm 2024, RoPE mở rộng đến vị trí hai chiều, đôi khi không còn sử dụng các cài đặt hiển nhiên nữa.

### 第 4 步:标准 Transformer 编码器(Step 4  mã hóa biến đổi tiêu chuẩn)

堆叠 L 个 `LayerNorm → Self-Attention → + → LayerNorm → MLP → +`模块, hoàn toàn giống như BERT, không có hình ảnh chuyên dụng lớp. Đây là kết luận đầy cảm hứng nhất của bài luận.

### 第 5 步:输出头 ( bước 5 đầu)

 分类时取 `[CLS]`隐藏状态 → 线性层 → softmax。DINOv2 或 SAM 则丢弃 `[CLS]`, trực tiếp sử dụng các khối tích hợp.

### 重要变体(Các biến thể quan trọng)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### Tại sao đã mất một thời gian?

ViT 需要*大量*数据才能匹配 CNN, vì nó không có sự phân định của CNN (平移不变性、局部性) ⋅ Nếu không có >100M张标注图像或强大的自监预训练,相同计算量下 CNN 仍然胜出――DeiT đã giải quyết vấn đề này trong năm 2021 bằng các kỹ thuật蒸,DINOv2 sẽ giải quyết hoàn toàn nó trong năm 2023 bằng tự监督.

```figure
n5-patch-stream
```

## 动手实现(Construit It)

参见 `code/main.py` Chỉ cần sử dụng các tiêu chuẩn để thực hiện khối hóa  Lợi ích tích hợp và kiểm tra hợp lý  Không được đào tạo, bất kỳ ViT kích thước thực tế nào đều cần PyTorch và một số giờ GPU  thời gian

### 第 1 步:模拟图像(Bước 1: hình ảnh giả)

用 `(R, G, B)`元组的行列表表示 24 × 24 RGB 图像──使用 6 × 6 图块,得到 16 图块,每个108 维嵌入向量──

### 第 2 步:图块化(Bước 2: Patchify)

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

按光顺序遍历网格,即行优先―― tất cả ViT đều sử dụng theo thứ tự này――

### 第 3 步:线性嵌入(Bước 3: nhúng tuyến tính)

Tạo các khối hình bằng cách nhân theo ý muốn của bạn.`(patch_flat_size, d_model)`矩阵──验证前置 `[CLS]`后输出形状为 `(N_patches + 1, d_model)`

### 第 4 步: tính toán số lượng ViT thực tế của các参数(Step 4: đếm các tham số cho một ViT thực tế)

打印 ViT-Base 参数:12 层、12 头、d=768、patch=16──与 ResNet-50(约25M)

## 实际应用( Sử dụng nó)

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

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干, huấn luyện mô hình đầu ra, phù hợp với phân loại, kiểm tra, kiểm tra, mô tả hình ảnh.

**选择图块大小。**小模型用 16×16(ViT-B/16),密预测(分割)用 8×8或 14×14(SAM、DINOv2),超大模型用 14×14。

## 交付成果(Ship It)

参见 `outputs/skill-vit-configurator.md` Kỹ năng này dựa trên bộ dữ liệu, độ phân giải và ngân sách tính toán, để chọn các nhiệm vụ mới về hình ảnh.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`                                                                                                                                                                                                                                                              `(H/P) * (W/P)`,展平图块维度等于 `P*P*C`
2. **中等。**实现二维正弦位置嵌入,将每个图块 `row`和 `col`                                                                                                                                                                                                                                                              
3. **困难。**构建三层 ViT(PyTorch), sử dụng 4×4 图块在1000张 MNIST图像上训练,测量测试准确率──再在同样1000张图像上加入 DINOv2 预训(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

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

## 延伸阅读(Vì tiếp tục đọc)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929):ViT 论文。
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)Đáng lẽ là...
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)Đồ lợn.
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193)Đình Vũ
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588):DINOv2 的寄存器词元修复方案──
