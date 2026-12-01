# 开放词汇视觉:CLIP(رؤية المفردات المفتوحة  CLIP)

> 联合训练图像编码器和文本编码器,让匹配图像,描述落在共享空间中的同一点――这是全部技巧――

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

-  شرح CLIP من اثنين من البنايات مع مقارنة التدريب الهدف
- استخدام تدريبات CLIP أو SigLIP  إجراء صفر نموذج分类، لا إجراء أي مهمة تدريبات خاصة
- من صفر تحقيق صفر نموذج分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP مع LLaVA/LLaMA-vision 模型، فهمها في استخدامها الخاص في عام 2026

## مشكلة (المشكلة)

传统分类器采用封闭词汇(Closed Vocabulary): 1000 类 ImageNet 模型只能预测 1000 个标签──每增加一个类别,都需要标签数据并重新训练分类──

على مقارنة اللغة صورة التدريبات المقبلة (((التدريبات المقابلة للغة الصورة التدريبات المسبقة، CLIP؛ رادفورد وغيرها، OpenAI,2021) أظهرت، على الصفحة المقبلة 400M على الصورة والوصف على التدريب، يمكن الحصول على نموذج: التفكير عندما فقط باستخدام اللغة الطبيعية وصف أي نوع من المجموعات،

هذا النوع من التحول الصفر الصورية (Zero-Shot Transfer) القدرة ، هو سبب بدء كل نظام فيديو الحديث من نقطة فحص CLIP عائلة.

## مفهوم (المفهوم)

### برجين)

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

### 优化目标 (الهدف)

给定包含 $N$على الصور والوصف من الجزء، بناء$N \times N$تمرين المعدلات المماثلة، جعل المماثلة على خط الزاوية على شبيهة عالية، وغير المماثلة على خط الزاوية على شبيهة منخفضة.

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`هو حرارت (درجة الحرارة) ، عادةً كمعيار للمحاسبة، ابتداءً 0.07。

### سيجليب: أفضل خسارة

إضافة إلى إضافة إضافية إلى إضافية،

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

فقدت كل خسرة تخصيص المجموعات المطلوبة من CLIP 

### 零样本分类(صنف الصفر)

给定已训练的CLIP:

1. 为每个类别编写提示词: 一张 {class} 的照片──
2. استخدام النص المعدل المعدل جميع النوعيات المفردة -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, د)
4. = `I @ T.T`,形状为 (1, ج)
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) مهم للغاية.OpenAI 为 ImageNet 发布 80 个提示词模板,例如 一张 {} صور 一张模糊的 {} 照片一幅 {} 素描等──

### 2026 年 CLIP 风格模型的应用(حيث تستخدم نماذج على النمط CLIP في 2026)

- **零样本分类（Zero-shot classification）**: مباشرة استخدام
- **图像检索（Image retrieval）**: كود واحد للجميع الصور، التفكير في وقت إضافة استفسار
- **文本条件检测（Text-conditioned detection）**: إرسال DINO、OWL-ViT 为检测器 متصلة CLIP 文本塔──
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通過 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL 将 CLIP 家族视觉编码器连接到大语言模型(Large Language Model,LLM) 』
- **文生图（Text-to-image generation）**:الوساطة المستقرة DATAL-E 3 以 CLIP 文本嵌入为条件──

بمجرد وجود مساحة تشاركية، كل مهمة فيديو إضافية للغة تتحول إلى مسافة حسابية.

```figure
clip-contrastive
```

## 动手构建(بنيها)

### 第 1 步: نموذج صغير من برجين)

حقيقة CLIP هو ViT 加 Transformer. اثنين من هذه الدورة هي معالجة خصائص الاستخدامات الاحتياطية المختلفة للجهازات الشعرية الصغيرة متعددة المستويات.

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

两个投影、相同维度输出、可学习温度, 接口形与真实CLIP API 一致──

### 第2 步:对比损失 (الخطوة الثانية: الخسارة المتناقضة)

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

### 第3 步:零样本分类器(خطوة 3: تصنيف الصفر)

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

كل خطوة على خطها. هذا هو بالضبط عملية التخلص من النماذج التي تستخدمها منتجات التفتيش.

### 第 4 步: الاختبار الأساسي

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

مع تقدم النموذج الأولية يجب أن تقترب`log(N) = log(8) = 2.08`، هذا هو لا يصل إلى القيمة المستهدفة في الوقت الذي لم يتم فيه تعلمها.

## 实际使用(استعمل ذلك)

OpenCLIP هو اختيار متضمن للمجتمع عام 2026:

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

SigLIP 更新,在小规模下训练更好,新工作优先选择它:`google/siglip-base-patch16-224`✿"الوجهه المقبلة"‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-zero-shot-class-picker.md`: حسب قائمة المجموعات والمجال، لتشكل الصفحة المختلفة
- `outputs/skill-image-text-retriever.md`: استخدام أي نقطة تفتيش CLIP  بناء الصور في إندكيزات مهارات، دعم استفسارات النص ومطالبة الصور

## 练习(تمارين)

1. **（简单）**استخدام التدريبات المسبقة OpenCLIP ViT-B/32 مع 80 模板提示词集, على CIFAR-10 إجراء صفر نموذج分类── تقرير أعلى-1 准确率,应约为85-90%──
2. **（中等）**في نفس مهمة CIFAR-10 ، مقارنة صور من لوح واحد 一张 {} مع 80 模板 متوسط إدخالها.
3. **（困难）**构建零样本图像检查索引: باستخدام CLIP 嵌入 1,000张图像,建立 FAISS 索引, باستخدام لغة طبيعية شرح الاستفسار.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip): مجتمع
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) مقال أولي يتضمن مع CLIP و MAE نموذج خصائص
