# 开放词汇视觉:CLIP(Open-Vocabulary Vision  CLIP)

> 联合训练图像编码器与文本编码器,让匹配图像,描述落在共享空间中的同一点――这是全部技巧――

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

- توضیح ساختار دو برج CLIP با هدف آموزش در مقایسه
- استفاده از تمرینات پیشگیری CLIP یا SigLIP  انجام صفر نمونه分类, انجام هیچ وظیفه آموزش تخصصی
- از صفر تحقق صفر نمونه分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP با مدل LLaVA/LLaMA-vision 模型، درک آنها در استفاده های خود در سال 2026

## 问题(مشکل)

传统分类器采用封闭词汇(闭词库):1000 类 ImageNet 模型只能预测1000 个标签──每增加一个类别,都需要标签数据并重新训练分类──

مقایسه زبان تصویر پیش آموزش (((Contraastive Language-Image Pre-training,CLIP;Radford 等,OpenAI,2021) نشان می دهد که 400M برای تصویر و توصیف در آموزش در وب سایت گرفته شده است، می تواند یک مدل را بدست آورد:

این نوع صفر نمونه مهاجرت (صفر شوت انتقال) توانایی، هر سیستم تصویری مدرن است که از نقطه شروع CLIP خانواده بررسی است.

## مفهوم

### 双塔(دو برج)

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

两个编码器都以线性投影结束,输出相同嵌入维度,CLIP-B/32为 512,CLIP-L/14为 1024;;进行 L2 归结后计算余弦相似度(Cosine Similarity) 

### 优化目标 (هدف)

给定包含 $N$برای نمونه های تصویر و توصیف، ساخت و ساز$N \times N$شبیه سازی مچ­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`● درجه حرارت (温度) ، معمولاً به عنوان مقدار اولیه 0.07

### سيگلپ: بهتر از دست دادن

سیگلیپ ((زای و غیره,2023) به صورت سیگمائید  جایگزین نرم:

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

 برای هر ضرر از دست دادن دسته بندی دسته بندی مورد نیاز CLIP . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

### 零样本分类(صنف صفر شوت)

给定已训练的 CLIP:

1. برای هر دسته بندی编写提示词:一张 {class} 的照片──
2. استفاده از متن编码器编码全部类别提示词 -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, د)
4. شباهت = `I @ T.T`,形状为 (1, C) ⋅
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) بسیار مهم است.OpenAI برای ImageNet 发布 80 个提示词模板، به عنوان مثال 一张 {} عکس 一张模糊的 {} عکس 一幅 {} نقاشی 等── برای هر دسته از تمام مدل های嵌入 شده به طور متوسط، می تواند به طور اضافی افزایش 1-3٪ از top-1 准确率──

### 2026 سال CLIP 风格模型的应用 ((که در سال 2026 مدل های سبک CLIP استفاده می شوند)

- **零样本分类（Zero-shot classification）**: استفاده مستقیم
- **图像检索（Image retrieval）**: یک بار تمام تصاویر را کدگذاری کنید،
- **文本条件检测（Text-conditioned detection）**:DINO 、OWL-ViT برای تست متصل به CLIP 文本塔
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL 将 CLIP 家族视觉编码器连接到大语言模型(Large Language Model,LLM) 』
- **文生图（Text-to-image generation）**:DIFUSION مستحکم DATAL-E 3 以 CLIP 文本嵌入为条件

وقتی فضای مشترک در اختیار شما قرار گیرد، هر وظیفه ویدیویی و زبان دیگر به عنوان یک فاصله محاسبه می شود.

```figure
clip-contrastive
```

## 动手构建(بنیاد آن)

### 第 1 步: مدل دو برج کوچک ( مرحله 1)

واقعا CLIP یک ViT + Transformer است. دو برج در این کلاس پردازش ویژگی های پیشگیری از ویژگی های کوچک چند لایه حسگر می باشد.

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

### 第2 步:对比损失 ( مرحله 2: خسارت متناقض)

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

### 第3 步:零样本分类器( مرحله 3: طبقه بندی کننده صفر شات)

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

هر مرحله به مرحله. این دقیقاً فرآیند تولید کلپ است.

### 第4 步:基本检查( مرحله 4: بررسی عقل)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

随着 شروع شدن مدل، خسارت باید نزدیک شود `log(N) = log(8) = 2.08`، این یک ارزش هدف برای ساخت و ساز است.

## 实际使用(استفاده کنید)

OpenCLIP یک انتخاب متفق در سال 2026 است:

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

SigLIP 更新, در مقیاس کوچک آموزش بهتر,新工作 اولویت انتخاب آن:`google/siglip-base-patch16-224`✿ چهره های خوشگله ✿ دو تا ✿

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-zero-shot-class-picker.md`: بر اساس فهرست و حوزه های طبقه بندی، برای صفر نمونه CLIP 设计类别模板的提示词――
- `outputs/skill-image-text-retriever.md`: استفاده از هر نقطه چک کلیپ  مهارت های ایجاد تصویر در فهرست، پشتیبانی از سوال متن و سوال تصویر

## تمرینات

1. **（简单）**استفاده از تمرینات پیش بینی OpenCLIP ViT-B/32 با 80 模板提示词集، در CIFAR-10 انجام صفر نمونه分类―― گزارش top-1 准确率،应约为85-90%――
2. **（中等）**در همان CIFAR-10 任务، مقایسه عکس از یک مدل 一张 {} با 80 مدل متوسط درمیانی                                                                                                                                                                                                                                                  
3. **（困难）**构建零样本图像检查索引: با استفاده از CLIP 嵌入 1,000张图像,建立 FAISS 索引, با استفاده از زبان طبیعی توضیحات جستجو.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip): جامعه代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) مقالات اصلی شامل در مقایسه با مدل های CLIP و MAE
