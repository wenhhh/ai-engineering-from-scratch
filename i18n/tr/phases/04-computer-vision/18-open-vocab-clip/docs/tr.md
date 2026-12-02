# 开放词汇视觉:CLIP(Açık Sözlük Görüşü  CLIP)

> 联合训练图像编码器与文本编码器,让匹配图像、描述在共享空间中的落在点――这是全部技巧――

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

-  açıklama CLIP'in iki kule yapısı karşılaştırma eğitim hedefleri
- Clip veya Siglip için özel eğitim kullanın.
- 0 realization 0 sample分类:编码类提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP ve LLaVA/LLaMA-vizyona 模型, onları 2026 yılında kendi kullanımlarını anlamak

## 问题(Problem)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测 1000 个标签──每增加一个类别,都需要标签数据并重新训练分类──

Çeviri resimleri için yapılan 400M resim ve açıklama eğitiminin bir model elde edilebileceğini göstermiştir.

Bu tür sıfır şablon göç (Zero-Shot Transfer) yeteneği, her modern görsel sistemin başlangıç noktasından CLIP ailesinin kontrol noktasından başlaması için nedenlerdir.

## 概念(Konsep)

### İki kule)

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

两个编码器都以线性投影结束,输出相同嵌入维度,CLIP-B/32 为 512,CLIP-L/14 为 1024;;进行 L2 归结后计算余弦相似度(Cosine Similarity) 

### 优化目标 (amacını)

给定包含 $N$Resim ve açıklama grupları için, yapılandırma$N \times N$Benzerlik matçları, iki kodlayıcıyı eğitmek, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`≈ temperatur (temperatür), genellikle 0.07 olarak başlangıç olarak gösterilmiştir.

### Daha iyi bir kayıp.

SigLIP ((Zhai 等,2023) ⇒ Sigmoid ⇒ Softmax ⇒

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

                                                                                                                                                                                                                                                              

### 零样本分类(Zero-shot sınıflandırması)

给定已训练的 CLIP:

1. Çıktı. Çıktı.
2. Kullanılan metin kodlayıcı kodlama tüm sınıflar`T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, d) ・・・
4.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `I @ T.T`,形状为 (1, C) ・・・
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) çok önemlidir。OpenAI için ImageNet 发布了80 个提示词模板,例如一张 {} 的照片一张模糊的 {} 照片一幅 {} 的素描等──对每个类的全部模板嵌入取平均,可额外提高1-3% 的 top-1 准确率──

### 2026 yıl CLIP 风格模型的应用(2026 yılında CLIP tarzında modeller kullanıldığı yerlerde)

- **零样本分类（Zero-shot classification）**: doğrudan kullanımı
- **图像检索（Image retrieval）**Tüm resimleri bir kez kodlayın, soru sorguya yerleştirin.
- **文本条件检测（Text-conditioned detection）**DINO ŌWL-ViT                                                                                                                                                                                                                                                           
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**LLaVA、Qwen-VL、InternVL CLIP ailesinin görsel kodlayıcıları
- **文生图（Text-to-image generation）**:Stable Diffusion、DALL-E 3 以 CLIP 文本嵌入为条件──

Paylaşılan yerleşim alanı olduğunda, her görsel ve dil görevleri mesafe hesaplama olarak değişir.

```figure
clip-contrastive
```

## 动手构建(Build It)

### 第 1 步:微型双塔模型(Adım 1: Küçük iki kuleli bir model)

Gerçek CLIP, ViT + Transformer. Bu dersin iki kulesi, CPU'nun üzerinde gözlemleme eğitimini kolaylaştırmak için, küçük çok katlı algılama makinelerinin önceden alınan özelliklerini işlemelidir.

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

两个投影、相同维度输出、可学习温度,接口形与真实CLIP API 一致──

### 第 2 步:对比损失(Adım 2: Karşılıklı kayıp)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称──logit_scale 越高,softmax 越尖,置信度越高, ama da 不稳风险──

### 第 3 步:零样本分类器(Adım 3: sıfır atış sınıflandırıcısı)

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

Bu, CLIP'i üretmek için kullanılan bir örnekleme süreci.

### 第 4 步:基本检查(Adım 4: Akıl sağlığı kontrolü)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

Başlangıç modelinin kaybı yaklaşır.`log(N) = log(8) = 2.08`Bu, henüz öğrenilmemiş yapı zamanında karşılaştırma  hedef değeri.

## 实际使用(Yapın)

OpenCLIP 2026 yılının topluluklarının belirtilmiş seçeneği:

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

SigLIP 更新,在小规模下训练更好,新工作优先选择它:`google/siglip-base-patch16-224`❖ Yüzü sarma 提供两者──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-zero-shot-class-picker.md`Kategori listesi ve alanına göre, for zero sample CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`: kullanmak istediğiniz CLIP  kontrol noktası oluşturmak resim gömülme indeks becerileri, destek metin sorgu ve resim sorgu

## 练习(Eğitimler)

1. **（简单）**CIFAR-10 üzerinde sıfır örnekleme sınıfı kullanmak için OpenCLIP ViT-B/32 ile 80 模板提示词集, rapor top-1 准确率, 85-90% 应约
2. **（中等）**Aynı CIFAR-10 görevi üzerinde, tek bir modelle 一张 {}'nın fotoğrafını  ile 80 modelle ortalama yerleşim  量化差, açıklayın modelle  模板为有效
3. **（困难）**构建零样本图像检查索引: CLIP kullanarak 1.000 张图像嵌入, FAISS 索引 oluştur, doğal语言描述查询──手工编写 20 个留出查询,报告检索回忆@5──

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

## 延伸阅读(Daha Fazla Okumak)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip):社区代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) Asıl makale, CLIP ve MAE sınıfı modellerinin özellikleri ile karşılaştırılmış olarak yer almaktadır.
