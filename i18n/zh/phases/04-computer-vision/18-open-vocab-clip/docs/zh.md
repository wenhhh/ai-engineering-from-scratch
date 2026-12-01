# 开放词汇视觉:CLIP(开放词汇视觉 CLIP)

> 联合训练图像编码器和文本编码器,让相匹配的图像,描述共享空间中的相同点.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 解释Clip的双塔架构与对比训练目标
- 使用预训练 CLIP 或 SigLIP 进行零样本分类,不进行任何任务专业训练
- 从零实现零样本分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP 与LLaVA/LLaMA视觉模型,理解它们在2026年各自的用途

## 问题问题问题

传统分类器采用封闭词汇(闭词库):1000 类 图像网 模型只能预测1000 个标签――每增加一个类别,都需要标签数据并重新训练分类――

对于图像和描述的训练,可以得到一种模型:推理时只用自然语言描述任意类别集合,就能进行分类.

这种零样本迁移 (零射击转移) 能力,是每个现代视觉系统都从CLIP家庭检查点开始的原因.检测.

## 概念:概念

### 双塔 (两个塔)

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

两个编码器都以线性投影结束,输出相同嵌入维度,CLIP-B/32为 512,CLIP-L/14为 1024──进行L2 归结后计算余弦相似度(邻相似性) ⋅

### 优化目标 (目标)

给定包含$N$图像和描述的批次,构建$N \times N$类似度矩阵――训练两个编码器,让对角线的匹配对相似度高,非对角线的不匹配对相似度低――

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`是温度),通常作为标量参数数学习,初始化为0.07──

### ,我不想让你,我不想让你.

,等,2023) 用对 sigmoid 换软max:

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

对于损失而言,Clip所需的批次级别归化.

### 零样本分类 (零射击分类)

给定已训练的 CLIP:

1. 为每个类编写提示词:一张 {类} 的照片。
2. 用文本编码器编码全部类别提示词 -> `T`形状为 (C,d)
3. 编码测试图像 -> `I`形状为 (1,d) ⋅
4. 类似度 = `I @ T.T`形状为 (1, C) ⋅
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) 很重要――OpenAI 为 ImageNet 发布了80个提示词模板,例如一张 {} 的照片一张模糊的 {} 照片一幅 {} 的素描等――对每个类别的全部模板嵌入取平均,可额外提高1-3% 的顶级-1 准确率――

### 2026年CLIP模型的应用 (在2026年使用CLIP型模型)

- **零样本分类（Zero-shot classification）**直接使用
- **图像检索（Image retrieval）**总体来说,我们需要一个问题.
- **文本条件检测（Text-conditioned detection）**接的检测器连接 CLIP 文本塔
- **文本条件分割（Text-conditioned segmentation）**通过CLIPSeg;SAM 通过CLIPS 使用文本提示输入
- **视觉语言模型（Vision-Language Model，VLM）**语:LLaVA、Qwen-VL、InternVL 将 CLIP 家族视觉编码器连接到大语言模型(大语言模型,LLM) ⋅
- **文生图（Text-to-image generation）**的散,DALL-E 3 以CLIP文本嵌入为条件

一旦有共享嵌入空间,每个视觉加语言任务都会变为距离计算.

```figure
clip-contrastive
```

## 动手构建(建造它)

### 第1步:微型双塔模型 (步骤1:一个小的两个塔模型)

真正的CLIP是ViT加变压器. 本课程的两个塔是处理预提取特征的小型多层感知机.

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

两个投影,相同维度输出,可学习温度,接口形状与真实CLIPAPI 一致.

### 第2步:对比损失 (第2步:对比损失)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称――登录规模越来越高,软max越来越尖,置信度越来越高,但也有不稳定的风险――

### 第3步:零样本分类器(步骤3:零射击分类器)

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

通过Clip检查点的零样本流程.

### 第4步:基本检查 (步骤4:精神检查)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

随着初始化模型的损失应接近`log(N) = log(8) = 2.08`结构时的对称交叉目标值.

## 实际使用(使用它)

开放CLIP是2026年社区的默认选择:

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

标签: 更新, 在小规模下训练更好,新工作优先选择它:`google/siglip-base-patch16-224`抱着脸 提供两者

## 交付成果(发送它)

本课产出:

- `outputs/prompt-zero-shot-class-picker.md`根据类别列表和领域,为零样本 CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`通过任意的CLIP查查点构建图像嵌入索引的技能,支持文本查询和图像查询.

## 练习(练习)

1. **（简单）**使用预训 OpenCLIP ViT-B/32 与 80 模板提示词集,在 CIFAR-10 上进行零样本分类――报告前一准确率,应约为 85-90%――
2. **（中等）**在同一CIFAR-10任务上,比较单模板一张 {}的照片与80模板平均嵌入量差,解释模板为何有效
3. **（困难）**构建零样本图像检查索引:使用Clip 嵌入1000张图像,建立FAISS 索引,使用自然语言描述查询――手工编写20个留出查询,报告检索回忆@5。

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip)社区代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) 原文包含与CLIP类和MAE类模型的特征基准对比.
