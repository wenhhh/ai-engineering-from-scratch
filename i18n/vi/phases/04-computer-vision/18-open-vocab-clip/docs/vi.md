# 开放词汇视觉:CLIP(Open-Vocabulary Vision  CLIP)

> 联合训练图像编码器与文本编码器,让匹配图像,描述落在共享空间中的同一点――这是全部技巧――

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích CLIP's twin tower architecture vs.
- Sử dụng CLIP hoặc SigLIP  thực hiện零样本分类, không thực hiện bất kỳ nhiệm vụ tập luyện chuyên dụng
- Từ 0 thực hiện 0 mẫu phân loại:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP với LLaVA/LLaMA-vision 模型, hiểu chúng trong năm 2026 sử dụng riêng của mình

## 问题(Vấn đề)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测1000 个标签──每增加一个类别,都需要标签数据并重新训练分类──

Đối với hình ảnh ngôn ngữ dự kiến đào tạo (Contraastive Language-Image Pre-training, CLIP; Radford 等, OpenAI, 2021) cho thấy, trong 400M hình ảnh và mô tả trên trang web bắt đầu, có thể có được một mô hình:

Đây là khả năng chuyển đổi mẫu (Zero-Shot Transfer) của mỗi hệ thống video hiện đại, là nguyên nhân bắt đầu từ điểm kiểm tra CLIP.

## 概念(The Concept)

### Hai tháp)

```mermaid
flowchart LR
    IMG["图像"] --> IENC["图像编码器<br/>(ViT-L/14)"] --> IEMB["图像嵌入<br/>(1024,)"]
    TXT["图像描述"] --> TENC["文本编码器<br/>（Transformer）"] --> TEMB["文本嵌入<br/>(1024,)"]
    IEMB --> SIM["余弦相似度"]
    TEMB --> SIM

    style IENC fill:#dbeafe,stroke:#2563eb
    style TENC fill:#fef3c7,stroke:#d97706
    style SIM fill:#dcfce7,stroke:#16a34a
```

Hai bộ lập trình đều kết thúc với kết quả chiếu tuyến tính, xuất cùng một kích thước nhúng, CLIP-B/32 là 512, CLIP-L/14 là 1024...

### 优化目标 (Tìm mục tiêu)

给定包含 $N$Đối với các hình ảnh và mô tả, xây dựng$N \times N$Tỷ lệ tương tự. Trình tập 2 bộ lập trình, để phù hợp trên đường góc với độ tương tự cao, không phù hợp trên đường góc với độ tương tự thấp.

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`≈ nhiệt độ), thường là một tập toán học có kích thước 0,07

### SigLIP: Better loss ((SigLIP: một tổn thất tốt hơn))

SigLIP ((Zhai 等,2023) dùng từng đối với sigmoid  thay thế softmax:

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

người mất đi từng khối lượng CLIP cần thiết. người được đào tạo tốt hơn trong khối lượng nhỏ, cùng một số lượng dữ liệu có thể phù hợp hoặc vượt quá CLIP.

### 零样本分类(Tân loại không bắn)

给定已训练的 CLIP:

1. 为每个类别编写提示词:一张 {class} 的照片──
2. 用文本编码器编码全部类别提示词 -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, d)
4. 相似度 = `I @ T.T`,形状为 (1, C) ⋅
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) rất quan trọng. OpenAI cho ImageNet đã phát hành 80 个提示词模板, ví dụ: 一张 {} của bức ảnh 一张模糊的 {} 照片一幅 {} của vẽ tranh 等── đối với mỗi loại của tất cả các mô hình được nhúng vào trung bình, có thể tăng thêm 1-3% của top-1 准确率──

### 2026 年 CLIP 风格模型的应用(Trong đó các mô hình kiểu CLIP được sử dụng vào năm 2026)

- **零样本分类（Zero-shot classification）**: trực tiếp sử dụng
- **图像检索（Image retrieval）**: Một lần mã hóa toàn bộ hình ảnh, đưa ra các yêu cầu.
- **文本条件检测（Text-conditioned detection）**: Địa điểm DINO、OWL-ViT 为检测器接入 CLIP 文本塔──
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL sẽ CLIP 家族视觉编码器连接到大语言模型(Large Language Model,LLM) ・・・
- **文生图（Text-to-image generation）**:Stable Diffusion、DALL-E 3 以 CLIP 文本嵌入为条件──

Một khi có không gian nhúng chung, mỗi nhiệm vụ video bổ sung ngôn ngữ đều sẽ được chuyển thành khoảng cách tính toán.

```figure
clip-contrastive
```

## 动手构建(Xây dựng nó)

### 第 1 步:微型双塔模型(Bước 1: Một mô hình hai tháp nhỏ)

Thực CLIP là ViT 加 Transformer. Trong 2 lớp này, hai tòa nhà xử lý các đặc điểm cảm nhận đa tầng nhỏ của Perceptron, MLP, dễ dàng để theo dõi các tín hiệu đào tạo trên CPU.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


class TwoTower(nn.Module):
    def __init__(self, img_in=128, txt_in=64, emb=64):
        super().__init__()
        self.image_proj = nn.Sequential(nn.Linear(img_in, 128), nn.ReLU(), nn.Linear(128, emb))
        self.text_proj = nn.Sequential(nn.Linear(txt_in, 128), nn.ReLU(), nn.Linear(128, emb))
        self.logit_scale = nn.Parameter(torch.ones([]) * 2.6592)  # ln(1/0.07)

    def forward(self, img_feats, txt_feats):
        i = F.normalize(self.image_proj(img_feats), dim=-1)
        t = F.normalize(self.text_proj(txt_feats), dim=-1)
        return i, t, self.logit_scale.exp()
```

2 hình ảnh, cùng kích thước, có thể học nhiệt độ, hình dạng giao tiếp với thực tế CLIP API

### 第 2 步: đối với lỗ ((Bước 2: Lãng mất tương phản)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称──logit_scale 越高,softmax 越尖,置信度越高, nhưng cũng không ổn định风险──

### 第 3 步:零样本分类器(Bước 3: Đánh phân loại không bắn)

```python
@torch.no_grad()
def zero_shot_classify(model, image_feats, class_text_feats, class_names):
    """
    image_feats:      (N, img_in)
    class_text_feats: (C, txt_in)   one averaged embedding per class
    """
    i = F.normalize(model.image_proj(image_feats), dim=-1)
    t = F.normalize(model.text_proj(class_text_feats), dim=-1)
    sim = i @ t.T
    pred = sim.argmax(dim=-1)
    return [class_names[p] for p in pred.tolist()]
```

Mỗi bước một dòng. Đây chính là quá trình sản xuất CLIP  kiểm tra điểm sử dụng.

### 第 4 步: cơ bản kiểm tra (Phase 4: kiểm tra tâm lý)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

Khi mô hình khởi nghiệp bị mất thì nên gần`log(N) = log(8) = 2.08`, là chưa học được đối với giao giao quan quan trọng trong cấu trúc.

## 实际使用(Tận dụng nó)

OpenCLIP là lựa chọn tiêu chuẩn của cộng đồng năm 2026:

```python
import open_clip
import torch
from PIL import Image

model, _, preprocess = open_clip.create_model_and_transforms("ViT-B-32", pretrained="laion2b_s34b_b79k")
tokenizer = open_clip.get_tokenizer("ViT-B-32")

image = preprocess(Image.open("dog.jpg")).unsqueeze(0)
text = tokenizer(["a photo of a dog", "a photo of a cat", "a photo of a car"])

with torch.no_grad():
    image_features = model.encode_image(image)
    text_features = model.encode_text(text)
    image_features = image_features / image_features.norm(dim=-1, keepdim=True)
    text_features = text_features / text_features.norm(dim=-1, keepdim=True)
    probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)

print(probs)
```

SigLIP 更新, trong quy mô nhỏ đào tạo tốt hơn,新工作优先选择它:`google/siglip-base-patch16-224`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ Membuat ✿ Membuat ✿ Membuat ✿

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-zero-shot-class-picker.md`Theo danh sách và lĩnh vực của CLIP, cho 0 mẫu CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`: sử dụng bất kỳ CLIP  kiểm tra điểm xây dựng hình ảnh nhập mục kỹ năng, hỗ trợ truy vấn văn bản và truy vấn hình ảnh

## 练习(Các bài tập)

1. **（简单）**Sử dụng dự án đào tạo OpenCLIP ViT-B/32 với 80 模板提示词集, trên CIFAR-10 được thực hiện零样本分类―― báo cáo top-1 准确率,应约为85-90%──
2. **（中等）**Trong cùng nhiệm vụ CIFAR-10, so sánh ảnh của một mô hình đơn 一张 {} với 80 mô hình trung bình được đặt trong, phân biệt số lượng, giải thích mô hình làm thế nào có hiệu quả.
3. **（困难）**构建零样本图像检查索引: sử dụng CLIP 嵌入 1,000张图像, xây dựng FAISS 索引, sử dụng ngôn ngữ tự nhiên mô tả truy vấn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 双塔（Two-tower） | “双编码器” | 独立图像与文本编码器，以相同维度的投影头结束 |
| 零样本（Zero-shot） | “无需任务专用训练” | 推理时仅根据文本描述的类别分类，不使用标签 |
| 温度 / logit_scale（Temperature / logit_scale） | “tau” | 在 softmax 前缩放相似度矩阵的可学习标量 |
| 提示词模板（Prompt template） | “一张 {} 的照片” | 用自然语言包裹类别名，平均多个模板可提高零样本准确率 |
| 对比语言图像预训练（CLIP） | “图文模型” | OpenAI 2021 年模型，也是 2026 年该领域的通用术语 |
| SigLIP | “采用 sigmoid 的 CLIP” | 用逐对 sigmoid 替换 softmax，小批量训练更好 |
| OpenCLIP | “开放复现” | 社区在 LAION 上训练的 CLIP 变体，是开源流水线的生产默认选择 |
| 视觉语言模型（Vision-Language Model，VLM） | “视觉加语言模型” | CLIP 家族编码器加 LLM，训练后回答图像相关问题 |

## 延伸阅读(Vì tiếp tục đọc)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip):社区代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) Bài viết gốc chứa các mô hình CLIP và MAE
