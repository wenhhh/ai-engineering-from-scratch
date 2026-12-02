# 自监督视觉:SimCLR、DINO、MAE(Tầm nhìn tự giám sát  SimCLR, DINO, MAE)

> 标签是监督视觉的瓶──自监督预训练 loại bỏ sự phụ thuộc này: từ 100M 张无标签图像学习视觉特征, tái sử dụng 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- Từ zero thực hiện InfoNCE  lỗ, giải thích tại sao số lượng lớn 512 có hiệu quả, và 32 sẽ thất bại
- Giải thích 75% tỷ lệ phủ sóng MAE tại sao không được chọn tùy ý, cũng như sự khác biệt giữa nó và văn bản BERT 15% tỷ lệ phủ sóng
- Sử dụng DINOv2 hoặc MAE của ImageNet  kiểm tra điểm để thực hiện tìm kiếm đường dẫn và tìm kiếm mẫu

## 问题(Vấn đề)

监督式 ImageNet có 1.3M张标签图像, ước tính giá trị của标签 lên đến 1000 triệu USD. 医疗和工业数据集较小,标签较贵.

自监督学习(Self-Supervised Learning,SSL) là câu trả lời. Trong LAION hoặc JFT, mô hình tự giám sát hình ảnh được đào tạo bằng cách sử dụng Transformer,Vision Transformer,ViT),微调后 có thể đạt được hoặc vượt quá mức giám sát hình ảnh.

观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务. 重要的是, nó phải buộc mô hình học hỏi các đặc điểm hữu ích. 预测灰度图色,旋图并分旋角,遮蔽图像块重建,都曾有效.

## 概念(The Concept)

### 三类方法 (Ba gia đình)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### Đối với học tập (Contrast learning,SimCLR)

Đối với một ứng dụng hình ảnh hai lần tăng cường, nhận được hai hình ảnh. Hãy để cả hai qua cùng một bộ lập trình và đầu chiếu. Giảm thiểu một sự mất mát như vậy:

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

Đây là InfoNCE 损失. Mỗi mẫu thực cần rất nhiều mẫu tiêu cực, vì vậy lượng lớn rất quan trọng, SimCLR  cần 512-8192.

### 教师学生方法 (Tác giả- học sinh, DINO)

两个同架构网络,分别是学生与教师. 师权重是学生权重的指数移动平均. 它们都收收图增强视图. 训练学生输出匹配教师输出.

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

Tại sao không bị sụp đổ? 预测常数: giáo viên xuất khẩu qua tập trung hóa, giảm các kích thước trung bình, cũng như 化, giảm ở nhiệt độ nhỏ hơn.

DINOv2 sẽ mở rộng DINO  mở rộng lên 142M 张精选图像── nhận được các đặc điểm trong 零样本视觉检索与密预测 đạt được hiện tại tốt nhất (State of the Art, SOTA)水平──

### 掩码重建(Tái xây dựng mặt nạ,MAE)

遮蔽 ViT 输入的75% 图像块, chỉ sẽ được nhìn thấy 25% 送入编码器──小型解码器接收编码器输出,以及放置在遮蔽位置的掩码词元,训练目标是重建被遮蔽图像块的像素──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

Để MAE có hiệu quả:

- **75% 遮蔽比例（Mask ratio）**: tỷ lệ rất cao, buộc các lập trình viên học ngữ义特征── Nếu chỉ xây dựng lại 25%, nhiệm vụ gần như quá đơn giản, vì các hình ảnh lân cận có liên quan cao, CNN sẽ dễ dàng hoàn thành──
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: ViT 编码器 chỉ nhìn thấy hình ảnh khối;小型解码器,8层、512维, chịu trách nhiệm xây dựng lại。预训比朴素 BEiT 快3倍。
- **像素空间重建目标（Pixel-space reconstruction target）**:Bí BÊT's từ ngữ hóa mục tiêu đơn giản hơn, trong BÊT 上效果也更好──

预训后丢弃解码器,编码器就是特征提取器.

### Tại sao là 75%, chứ không phải 15%

BERT 遮蔽 15% từ, MAE 遮蔽 75%.

- Trong ngôn ngữ tự nhiên mỗi từ có một lượng rất cao.
- Các vùng lân cận không bị che phủ của các khối hình ảnh thường gần như xác định chính xác các hình ảnh của các khối hình ảnh bị che phủ. Nếu để cho dự đoán phải dựa trên hiểu biết ngôn ngữ, thì có thể che phủ rất nhiều.

75% 足够高, làm cho đơn giản không gian ngoài không thể giải quyết nhiệm vụ, bộ lập trình phải hiển thị nội dung hình ảnh.

### 线性探测评估 (đánh giá bằng thăm dò tuyến tính)

自监督预训练后,标准评估 là**线性探测（Linear Probe）**:结编码器, sử dụng ImageNet 标签训练单个线性分类器, báo cáo top-1 准确率──

- SimCLR ResNet-50: khoảng 71%(2020年)
- DINO ViT-S/16: khoảng 77%(2021 年)
- MAE ViT-L/16: khoảng 76%(2022 năm)
- DINOv2 ViT-g/14: khoảng 86%(2023 năm)

线性探测纯粹衡量特征质量;微调 thường tăng 2-5 个百分点, nhưng cũng trộn vào tác động của việc tái tập luyện và xuất phát.

```figure
data-augmentation
```

## 动手构建(Xây dựng nó)

### 第 1 步:双视图增强流水线(Bước 1: đường ống tăng cường hai cảnh)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

Mỗi lần__getitem__Trở lại hai hình ảnh tăng cường của cùng một hình ảnh, không cần thẻ.

### 第 2 步:InfoNCE 损失(Bước 2: mất thông tin của InfoNCE)

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行 L2 归一化──`tau=0.1`SimCLR 默认值; nhiệt độ càng thấp, mất mát càng cao, nhu cầu của mô hình tiêu cực càng nhiều.

### 第 3 步:InfoNCE 基本检查(Bước 3: Kiểm tra tinh thần InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

Tương tự đối ứng sẽ tạo ra tổn thất thấp hơn, gần 0−16 trong số các lô mẫu, theo thời gian đối ứng sẽ tạo ra$\log(2N-1) \approx \log(31) \approx 3.4$

### 第 4 步:MAE 风格遮蔽 (Phase 4: Mái hóa theo phong cách MAE)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速,给定种子后结果确定──实际 MAE 实现会批量处理,并保留独立掩码为每样品──

## 实际使用(Tận dụng nó)

DINOv2 là tiêu chuẩn sản xuất năm 2026:

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

Sinh ra 768 维嵌入 là nền tảng của việc tìm kiếm hình ảnh hiện đại, 密 đối phó và không có mẫu di chuyển dòng nước.

图文嵌入中的对应选择是 SigLIP 或 OpenCLIP; đối với MAE 风格微调,`timm`仓库提供所有 MAE 检查点──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-ssl-pretraining-picker.md`Theo quy mô dữ liệu, tài nguyên tính toán và nhiệm vụ chọn SimCLR / MAE / DINOv2
- `outputs/skill-linear-probe-runner.md`: Kỹ năng đánh giá kiểm tra trực tuyến để kết hợp lập trình tự do với tập dữ liệu có nhãn

## 练习(Các bài tập)

1. **（简单）**验证: đối với việc nhúng tốt, nhiệt độ giảm sẽ làm cho InfoNCE 损失降低; đối với nhúng tự nhiên, nhiệt độ giảm sẽ làm cho tổn thất tăng lên.`tau in [0.05, 0.1, 0.2, 0.5]`Hình ảnh liên quan đến mất mát
2. **（中等）**实现 DINO 风格的中心缓冲区──展示没有中心化时,学生会在数轮内塌为常数向量──
3. **（困难）**Theo bài học thứ 10 của TinyUNet, bài tập trên CIFAR-100 được thực hiện MAE.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读(Vì tiếp tục đọc)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709): đối với học tập
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294):结合动量、中心化、化 giáo viên học sinh phương pháp
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT's掩码自编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT  mở rộng cho sản xuất có thể sử dụng các đặc điểm
