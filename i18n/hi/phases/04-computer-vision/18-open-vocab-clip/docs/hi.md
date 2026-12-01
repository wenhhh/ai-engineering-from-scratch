# 开放词汇视觉:CLIP(खुली शब्दावली दृष्टि  CLIP)

>  संयुक्त प्रशिक्षण छवि संपादक और पाठ संपादक, एक संगत छवि  साझा अंतरिक्ष में एक ही बिंदु पर गिरने का वर्णन करें।

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  व्याख्या CLIP के दो टावर संरचना और तुलना प्रशिक्षण लक्ष्य
- प्रयोग पूर्व प्रशिक्षण CLIP या SigLIP  शून्य नमूना分类, कोई भी कार्य विशेष प्रशिक्षण नहीं
- से शून्य实现零样本分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP और LLaVA/LLaMA-vision 模型, उन्हें 2026 में अपने-अपने उपयोग के लिए समझें

## 问题(प्रश्न)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测1000 个标签──每增加一个类别,都需要标注数据并重新训练分类──

तुलनात्मक भाषा छवि पूर्व प्रशिक्षण (Contraastive Language-Image Pre-training,CLIP;Radford आदि,OpenAI,2021) से पता चलता है कि 400M चित्रों और विवरणों के लिए प्रशिक्षण के लिए एक मॉडल प्राप्त किया जा सकता हैः

इस प्रकार की शून्य नमूना संक्रमण (Zero-Shot Transfer) क्षमता, प्रत्येक आधुनिक विज़ुअल सिस्टम के लिए एक कारण है जो CLIP परिवार जाँच बिंदु से शुरू होता है।

## 概念(कन्सेप्ट)

### 双塔(दो टावर)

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

 दो कोडिंग डिवाइस                                                                                                                                                                                                                                                            

### 优化目标 (उद्देश्य)

给定包含 $N$चित्र एवं विवरण के लिए, निर्माण$N \times N$समानता की रेखाएँ── दो एडिटरों को प्रशिक्षित करें, जिससे विपरीत रेखाओं पर समानता की समानता उच्च हो, तथा गैर-विरोधी रेखाओं पर असमानता कम हो।

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效──`tau`है तापमान (तापमान), आमतौर पर 0.07 के रूप में प्रारम्भिक है।

### सिगलिप: बेहतर हानि

सिग्लिप ((झाय आदि,2023) से सिग्मोइड के प्रति सॉफ्टमैक्स को प्रतिस्थापित करेंः

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

 प्रति हानि CLIP की आवश्यकता वाले बैचों के स्तरों को एकीकरण में खो दिया गया है SigLIP छोटे बैचों में प्रशिक्षण बेहतर है, एक ही डेटा मात्रा CLIP से मेल या अधिक हो सकती है

### 零样本分类(शून्य शॉट वर्गीकरण)

给定已训练的 CLIP:

1. 一张 {class} के फोटो──
2. प्रयोग करें सभी प्रकार के संकेत शब्द -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, डी)
4. समानता = `I @ T.T`,形状为 (1, C) ⋅
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) बहुत महत्वपूर्ण है。OpenAI ने ImageNet के लिए 80 个提示词模板 प्रकाशित किए हैं, उदाहरण के लिए 一张 {} की तस्वीर一张模糊的 {} 照片一幅 {} के चित्र等── प्रत्येक श्रेणी के सभी模板 में औसत, अतिरिक्त वृद्धि 1-3% की शीर्ष-1 准确率──

### 2026 साल CLIP 风格模型的应用(जहां 2026 में CLIP शैली के मॉडल का उपयोग किया जाता है)

- **零样本分类（Zero-shot classification）**: प्रत्यक्ष उपयोग
- **图像检索（Image retrieval）**: एक बार में सभी छवियों को कोडित करना, विचार करना, पूछताछ में सम्मिलित करना
- **文本条件检测（Text-conditioned detection）**: ग्राउंडिंग DINO、OWL-ViT लिए परीक्षक कनेक्ट CLIP 文本塔。
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL CLIP परिवार विडियो编码器连接到大语言模型(Large Language Model,LLM) ⋅
- **文生图（Text-to-image generation）**:स्थिर विसारण、DALL-E 3 以 CLIP 文本嵌入为条件──

एक बार जब साझा एम्बेड स्पेस हो जाता है, तो प्रत्येक विडियो और भाषा का कार्य दूरी की गणना में बदल जाता है।

```figure
clip-contrastive
```

## 动手构建(इसे बनाएं)

### 第 1 步:微型双塔模型(चरण 1: एक छोटा दो-tower मॉडल)

वास्तविक CLIP ViT加 ट्रांसफार्मर है। इस वर्ग के दो टावरों में से एक है, जो CPU पर निगरानी करने के लिए सुविधाजनक है।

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

 दो प्रोजेक्शन  समान आयाम आउटपुट  सीखने योग्य तापमान, इंटरफेस आकार और वास्तविक CLIP API 

### 第 2 步:对比损失 (दर 2)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称──logit_scale 越高,softmax 越尖,置信度越高,但也有不稳风险──

### 第 3 步:零样本分类器(चरण 3: शून्य शॉट वर्गीकरण)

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

प्रत्येक चरण में एक पंक्ति। यह क्लिप का उत्पादन करने की प्रक्रिया है।

### 第 4 步:基本检查(चरण 4: मानसिक स्वास्थ्य जांच)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

 जब प्रारम्भिक मॉडल का नुकसान निकट होना चाहिए `log(N) = log(8) = 2.08`, यह संरचना के लिए अभी तक नहीं सीखा गया है।

## 实际使用(इसे उपयोग करें)

OpenCLIP 2026 साल के लिए समुदाय का एक आदर्श विकल्प हैः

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

SigLIP 更新, in small scale training better,新工作 प्राथमिकता इसे चुनेंः`google/siglip-base-patch16-224` हागिंग फेस 提供两者──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-zero-shot-class-picker.md`श्रेणी सूची और क्षेत्र के अनुसार, शून्य नमूना CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`: किसी भी CLIP  चेकपॉइंट का उपयोग करके छवि इम्बेड करने के लिए कौशल का उपयोग करें, पाठ और छवि पूछताछ का समर्थन करें

## 练习(अनुশীলन)

1. **（简单）**प्रयोग पूर्व प्रशिक्षण OpenCLIP ViT-B/32 के साथ 80 模板提示词集, CIFAR-10 पर शून्य नमूना分类进行── रिपोर्ट शीर्ष-1 准确率,应约为85-90%──
2. **（中等）**उसी CIFAR-10 任务 पर, एकल模板一张 {} की तस्वीर की तुलना 80 模板 औसत में嵌入量化差, समझाएं क्यों प्रभावी模板
3. **（困难）**构建零样本图像检查索引: क्लिप के साथ 1,000张图像嵌入 करें, FAISS 索引 स्थापित करें, प्राकृतिक भाषा विवरण जांच करें, 20 留出查询, रिपोर्ट检索 recall@5。

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip)समुदाय कोड库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) मूल लेख में CLIP और MAE के मॉडल के लक्षणों की तुलना में आधारभूत तुलना शामिल है।
