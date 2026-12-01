# 视觉语言模型:ViT-MLP-LLM 模式(نموذجات اللغة الرؤية  نمط ViT-MLP-LLM)

> 视觉编码器将图像转换为词元,多层感知机(Multilayer Perceptron,MLP)投影器将其映射到大语言模型(Large Language Model,LLM) 的嵌入空间,语言模型完成其余工作──维特-MLP-LLM 模式用于 2026 所有生产级视觉语言模型(Vision-Language Model,VLM) ⋅

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- وصف ViT-MLP-LLM 架构, شرح ثلاثة مكونات
- من المعايير ∞ فوق ∞ طول و أداء التركيز مقارنة Qwen3-VL、InternVL3.5、LLaVA-Next مع GLM-4.6V
-  شرح DeepStack: لماذا العديد من مستويات ViT خصائص أكثر من استخدام آخر مستوى أكثر قدرة على تعزيز الرسومات على التواصل
- استخدام跨模态错误率(Cross-Modal Error Rate,CMER) قياس VLM 幻觉,

## مشكلة (المشكلة)

CLIP(المرحلة 4 第 18 课) لتوفير مساحة إدخال مشتركة للصور والنصوص، بما يكفي لدعم صفر نموذج من الفئات والتحققات. ولكن لا يمكن أن تجيب على عدد قليل من السيارات الحمراء في الصورة، لأن CLIP لا تنتج نص، فقط الحساب التشابهات.

视觉语言模型 (Vision-Language Models,VLM) مثل Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V، سوف CLIP عائلة إصدار الصور المعدلة على صورة كاملة على نموذج اللغة.

ثلاثة عناصر: (ViT、投影器、LLM) تشكيل النموذج القياسي.

## 核心概念 (المفهوم)

### ViT-MLP-LLM 架构(عملية ViT-MLP-LLM)

```mermaid
flowchart LR
    IMG["图像<br/>(H x W x 3)"] --> ViT["视觉编码器<br/>(ViT, CLIP-L,<br/>SigLIP, DINOv3)"]
    ViT --> FEATS["图像词元<br/>(N, d_vit)"]
    FEATS --> PROJ["投影器<br/>（2–4 层 MLP<br/>或 Q-former）"]
    PROJ --> VTOK["LLM 空间中的<br/>图像词元<br/>(N, d_llm)"]
    TXT["文本提示"] --> TOK["LLM 词元化器"]
    TOK --> TTOK["文本词元<br/>(M, d_llm)"]
    VTOK --> CONCAT["交错排列<br/>或拼接"]
    TTOK --> CONCAT
    CONCAT --> LLM["解码器 LLM<br/>（Qwen3、LLaMA 等）"]
    LLM --> OUT["文本答案"]

    style ViT fill:#dbeafe,stroke:#2563eb
    style PROJ fill:#fef3c7,stroke:#d97706
    style LLM fill:#dcfce7,stroke:#16a34a
```

1. **视觉编码器（Vision Encoder）**:预训练 ViT,例如 CLIP-L/14、SigLIP、DINOv3 أو التغيرات الصغيرة,生成图像块词元──
2. **投影器（Projector）**: وحدات صغيرة، عادةً على شكل 24 طبقة من MLP أو Q- سابقة، سوف يتم تصوير الكلمات فيديو إلى الدرجة المضافة في LLM.
3. **大语言模型（LLM）**: فقط解码器语言模型, على سبيل المثال Qwen3、Llama、Mistral、GLM、InternLM, حسب序读取视觉与文本词元,生成文本。

في الواقع، عادة ما تحتفظ المجهزة التدريبية في البرمجة البصرية مع LLM، وذلك لتحقيق تكلفة أقل باستخدام المعلومات المقدمة من مليارات العناصر.

### "المركز العميق"

عادي التصوير فقط باستخدام ViT 最后一层──DeepStack(Qwen3-VL) من ViT 多个深度提取并堆叠特征──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) 与具体在哪里空间定位) 之间的差距──

### 三个训练阶段(ثلاث مراحل تدريب)

现代 VLM 分阶段训练:

1. **对齐（Alignment）**:结 ViT 和 LLM، فقط في الصور والوصف المقالة على المُسرح التدريب على الصور، مما يجعل دراسته تحويل الفضاء البصري إلى الفضاء اللغوي.
2. **预训练（Pre-training）**: حل جميع المكونات، على نطاق واسع交错图文数据(أكثر من 5 مليار على) على التدريب، بناء نموذج المعرفة البصرية
3. **指令微调（Instruction Tuning）**: في الصور المختارة، والمسائل والإجابات، والتحليلات على مجموعة، والحوارات والقيام بالمهام، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديدات، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والتحديد، والمساعدة.

                                                                                                                                                                                                                                                              

### 模型家族比较:2026 年初(مقارنة عائلة النموذج (أوائل 2026))

| 模型 | 参数量 | 视觉编码器 | LLM | 上下文 | 优势 |
|-------|--------|----------------|-----|---------|-----------|
| Qwen3-VL-235B-A22B（混合专家（Mixture of Experts，MoE）） | 2350 亿（激活 220 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 通用最先进水平（State of the Art，SOTA）、图形用户界面（Graphical User Interface，GUI）智能体 |
| Qwen3-VL-30B-A3B（MoE） | 300 亿（激活 30 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 较小的 MoE 替代方案 |
| Qwen3-VL-8B（稠密） | 80 亿 | 自定义 ViT | Qwen3 | 128K | 生产默认稠密模型 |
| InternVL3.5-38B | 380 亿 | InternViT-6B | Qwen3 + GPT-OSS | 128K | MMBench / MMVet 表现强 |
| InternVL3.5-241B-A28B | 2410 亿（激活 280 亿） | InternViT-6B | Qwen3 | 128K | 可与 GPT-4o 竞争 |
| LLaVA-Next 72B | 720 亿 | SigLIP | Llama-3 | 32K | 开放、易于微调 |
| GLM-4.6V | 约 700 亿 | 自定义 | GLM | 64K | 开源、光学字符识别（Optical Character Recognition，OCR）能力强 |
| MiniCPM-V-2.6 | 80 亿 | SigLIP | MiniCPM | 32K | 适合边缘部署 |

### 视觉智能体(وكلاء بصريين)

Qwen3-VL-235B في OSWorld لتحقيق الأداء الرائد العالمي.**视觉智能体（Visual Agents）** نموذج مشاهدة截图、 فهم واجهة ومخرجة النقر٬ إدخال٬ ردوال وغيرها من الحركات‬ بعد تشكيل الأدوات، فإنه يمكن أن يغلق لإنجاز مهمة المكتب العادي‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 智能体能力与 RoPE 变体(قدرات العملاء + فوارات RoPE)

فيديو 需要知道视频位于**哪个时间点**◊ Qwen3-VL من الوقت تحويل الموقع嵌入(التوابل المدارية المكثفة مؤقتة،T-RoPE)**基于文本的时间对齐（Text-based Time Alignment）**, قريباً وقت واضح 文文词元与视频交错排列──模型看`<timestamp 00:32>`ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ ـ

### 对齐问题 ((مشكلة التوصل)

وتابع: "إنه من المفاجئ أن تكون هذه الصورة هي النموذج الذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع، والذي يُستخدم في التجميع.

سكي ورك.اي 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**لتتبع هذه المشكلة:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

 CMER أعرب عن نموذج بثقة بيانات الصور غير المدعومة المحتوى. في تنفيذها، مراقبة CMER لم يعد لها كمركز أداء أساسي للإنتاج، مما يقلل من معدلات الوقوف بنحو 35%.

### استخدام LoRA / QLoRA 微调(التحقيق الجيد مع LoRA / QLoRA)

多数团队无力全量微调 700 亿参数 VLM。 على الاهتمام الطبقة مع استخدام المضربة LoRA(رتبة 1664), أو اعتماد 4 位 أساسية الوزن الكمياتية低秩适配(تكبير المرتبة المنخفضة التكيف,QLoRA),可在单张 A100 / H100 上完成──成本 5,00050,000 个样本、1005,000 美元计算费用、210 小时训练──

### 空间推理仍然薄弱 ((الاعتقاد الفضائي لا يزال ضعيفاً)

حاليا VLM في المجال في التفكير في المراجع (((上下、左右、计数、距离) على النتيجة 5060% 

```figure
v4-vlm-projector
```

## 动手构建(بنيها)

### 第 1 步:投影器(خطوة 1: المضرب)

هذا هو الجزء الأكثر شيوعا من التدريب: استخدام 24 طبقة من MLP

```python
import torch
import torch.nn as nn


class Projector(nn.Module):
    def __init__(self, vit_dim=768, llm_dim=4096, hidden=4096):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(vit_dim, hidden),
            nn.GELU(),
            nn.Linear(hidden, llm_dim),
        )

    def forward(self, x):
        return self.net(x)
```

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`✿LLM سوف كل المخرجات تعمل ككلمة عادية✿

### 第 2 步:端到端组装 ViT-MLP-LLM(خطوة 2: تجميع ViT-MLP-LLM من نهايتها إلى نهايتها)

أسفل هي أسهل قاعدة في إرسال المعلومات`transformers`هنا تظهر مفهوم الهيكل

```python
class MinimalVLM(nn.Module):
    def __init__(self, vit, projector, llm, image_token_id):
        super().__init__()
        self.vit = vit
        self.projector = projector
        self.llm = llm
        self.image_token_id = image_token_id  # placeholder token in text prompt

    def forward(self, image, input_ids, attention_mask):
        # 1. vision features
        vision_tokens = self.vit(image)                     # (B, N_patches, d_vit)
        vision_embeds = self.projector(vision_tokens)       # (B, N_patches, d_llm)

        # 2. text embeddings
        text_embeds = self.llm.get_input_embeddings()(input_ids)  # (B, M, d_llm)

        # 3. replace image placeholder tokens with vision embeds
        merged = self._merge(text_embeds, vision_embeds, input_ids)

        # 4. run LLM
        return self.llm(inputs_embeds=merged, attention_mask=attention_mask)

    def _merge(self, text_embeds, vision_embeds, input_ids):
        out = text_embeds.clone()
        expected = vision_embeds.size(1)
        for b in range(input_ids.size(0)):
            positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]
            if len(positions) != expected:
                raise ValueError(
                    f"batch item {b} has {len(positions)} image tokens but vision_embeds has {expected} patches."
                    " Every sample in the batch must be pre-padded to the same number of image placeholder tokens.")
            out[b, positions] = vision_embeds[b]
        return out
```

文本中 `<image>`يتم استبدال 占位词元会 بواسطة الصور الحقيقية ، وهو نفس النموذج الذي يستخدم به LLaVA、Qwen-VL و InternVL.

### 第 3 步:计算 CMER(خطوة 3: حساب CMER)

إختبار النفط

```python
import torch.nn.functional as F


def cross_modal_error_rate(image_emb, text_emb, text_confidence, sim_threshold=0.25, conf_threshold=0.8):
    """
    image_emb, text_emb: embeddings of image and generated text (normalised internally)
    text_confidence:     mean per-token probability in [0, 1]
    Returns:             fraction of high-confidence outputs with low image-text alignment
    """
    image_emb = F.normalize(image_emb, dim=-1)
    text_emb = F.normalize(text_emb, dim=-1)
    sim = (image_emb * text_emb).sum(dim=-1)        # cosine similarity
    high_conf_low_sim = (text_confidence > conf_threshold) & (sim < sim_threshold)
    return high_conf_low_sim.float().mean().item()
```

ويعتبر CMER كإصدار KPI، حسب النقطة، النوع من النصوص والرقابة على حدة العملاء.

### 第 4 步:可运行的玩具 VLM 分类器(خطوة 4: تصنيف VLM لعبة (ممميز))

演示投影器可以训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

```python
class ToyVLM(nn.Module):
    def __init__(self, vit_dim=32, llm_dim=64, num_classes=5):
        super().__init__()
        self.projector = Projector(vit_dim, llm_dim, hidden=64)
        self.head = nn.Linear(llm_dim, num_classes)

    def forward(self, vision_tokens):
        projected = self.projector(vision_tokens)
        pooled = projected.mean(dim=1)
        return self.head(pooled)
```

في الصفات المختلفة والفئة على، لا يصل إلى 200 خطوة هي قابلة للتصوير، بما يكفي لإظهار نموذج المضرب فعالة.

## 实际应用(استعمل ذلك)

2026 سنة توليد فريق استخدام VLM ثلاث طرق:

- **托管 API（Hosted API）**:OpenAI Vision、Anthropic Claude Vision、Google Gemini Vision── لا حاجة إلى البنية التحتية، ولكن هناك مخاطر لتوزيعها‬
- **开源自托管（Open-source Self-host）**: من خلال `transformers`和 `vllm`部署 Qwen3-VL أو InternVL3.5── كاملة التحكم، ولكن المرحلة السابقة مدخولة أعلى──
- **领域微调（Domain Fine-tuning）**:حميل Qwen2.5-VL-7B أو LLaVA-1.6-7B، على 500050,000 个自定义样本使用LoRA,通过 `vllm`أو`TGI`提供 خدمة‬

```python
from transformers import AutoProcessor, AutoModelForVision2Seq
import torch
from PIL import Image

model_id = "Qwen/Qwen3-VL-8B-Instruct"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForVision2Seq.from_pretrained(model_id, torch_dtype=torch.bfloat16, device_map="auto")

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": Image.open("plot.png")},
        {"type": "text", "text": "What does this chart show?"},
    ],
}]
inputs = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to("cuda")
generated = model.generate(**inputs, max_new_tokens=256)
answer = processor.decode(generated[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
```

`apply_chat_template`مخبأ`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(شحن ذلك)

本课产出:

- `outputs/prompt-vlm-selector.md`: حسب معدل الاكتتاب 延迟 上下文长度和预算, اختيار Qwen3-VL、InternVL3.5、LLaVA-Next أو API。
- `outputs/skill-cmer-monitor.md`: إنتاج إنتاج VLM 端点的监测代码,包含跨模态错误率、各端点仪表盘和告警值──

## 练习(تمارين)

1. **（简单）**في إطار إطلاق المشهد، قم بتشغيل ثلاث نصائح على 5 صوراً على حدة:
2. **（中等）**استخدام المجال المستهدف 500 张带描述的图像,以 LoRA(排为 16)
3. **（困难）**لتحويل VLM 默认 SigLIP/CLIP 图像编码器 إلى DINOv3──结 LLM مع DINOv3, فقط تدريب المضرب، قياس الحسابات 空间推理等密集预测任务是否改善──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| ViT-MLP-LLM | “VLM 模式” | 视觉编码器、投影器与语言模型，2026 年所有 VLM 的组成 |
| 投影器（Projector） | “桥梁” | 将视觉词元映射到 LLM 嵌入空间的 2–4 层 MLP 或 Q-former |
| DeepStack | “Qwen3-VL 特征技巧” | 堆叠多层次 ViT 特征，而非仅使用最后一层 |
| 图像词元（Image Token） | “<image> 占位符” | 文本流中的特殊词元，由投影后的视觉嵌入替换 |
| 跨模态错误率（Cross-Modal Error Rate，CMER） | “幻觉 KPI” | 当文本置信度高、图文相似度低时升高 |
| 视觉智能体（Visual Agent） | “会点击的 VLM” | 通过工具调用操作 GUI 的 VLM，涵盖 OSWorld、移动端与网页 |
| Q-former | “固定数量词元桥梁” | BLIP-2 风格投影器，生成固定数量的视觉查询词元 |
| 对齐 / 预训练 / 指令微调（Alignment / Pre-training / Instruction Tuning） | “三个阶段” | 标准 VLM 训练流水线 |

## 延伸阅读(تعالي القراءة)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
