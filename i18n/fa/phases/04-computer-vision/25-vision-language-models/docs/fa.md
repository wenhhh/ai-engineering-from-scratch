# 视觉语言模型:ViT-MLP-LLM 模式(نموذج های زبان دید  الگوی ViT-MLP-LLM)

> 视觉编码器将图像转换为词元,多层感知机(Multilayer Perceptron,MLP)投影器将其映射到大语言模型(Large Language Model,LLM) 的嵌入空间,语言模型完成其余工作──维特-MLP-LLM 模式用于 2026 تمام تولید级视觉语言模型(Vision-Language Model,VLM) ⋅

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (هدف های یادگیری)

-  توصیف ساختار ViT-MLP-LLM، توضیح سه بخش نقش خود
- از参数、上下文长度和基准表现比较 Qwen3-VL、InternVL3.5、LLaVA-Next با GLM-4.6V
- توضیح DeepStack: چرا ویژگی های ViT چند لایه ای بهتر از استفاده از لایه ی آخر می تواند به طور کامل به تصویر برساند
- استفاده跨模态错误率(Cross-Modal Error Rate,CMER) اندازه گیری VLM 幻觉 در تولید،并根据此采取行动

## 问题(مشکل)

CLIP (در مرحله 4 第 18 课) برای تصاویر و متن فضای اشتراک گذاری در قالب است، به اندازه کافی برای پشتیبانی از صفر نمونه در دسته بندی و بررسی. اما نمی تواند به پاسخ به  图  از ماشین های قرمز پاسخ دهد، زیرا CLIP متن تولید نمی کند، فقط شبیه سازی را محاسبه می کند.

视觉语言模型 (VLM) مانند Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V، خواهد شد CLIP خانواده ای از تصویر کدهایر به کامل زبان مدل 模型 ببینید تصویر و مشکلات پس از تولید پاسخ.

سه قطعه: (ViT、投影器、LLM) ساخت مدل استاندارد٬ تفاوت مدل های مختلف در مورد انتخاب ViT、投影器、LLM٬ آموزش داده ها و برنامه ریزی است٬ بعد از درک این مدل، جایگزینی هر قطعه به کار در مراحل مشخصی می شود٬

## 核心概念 (تصوری)

### ViT-MLP-LLM 架构 (آرشیکتوری ViT-MLP-LLM)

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

1. **视觉编码器（Vision Encoder）**:预训练 ViT، به عنوان مثال CLIP-L/14、SigLIP、DINOv3 یا微调变体، تولید تصویر بلاک词元。
2. **投影器（Projector）**:کمیک های کوچک، معمولاً به شکل 24 لایه MLP یا Q-former، به شکل نمایشگاهی به اندازه ی داخلی LLM منتقل می شوند.
3. **大语言模型（LLM）**: فقط解码器语言模型, مثلا Qwen3、Llama、Mistral、GLM、InternLM,按序读取视觉与文本词元,生成文本。

در واقع، در هنگام آموزش پروژکتور معمولاً یک ویرایشگر تصویری و LLM را به طور عمده به همراه می گیرد تا از اطلاعات ارائه شده توسط میلیاردها پارامتر با هزینه پایین تر استفاده کند.

### "مرد" (در سطح بالا)

معمولاً فقط با استفاده از ViT آخرین لایه بعدی استفاده می شود. DeepStack ((Qwen3-VL) از ViT چندین عمیق ترسیم و جمع آوری شده است.

### 三个训练阶段 (۳ مرحله آموزش)

现代 VLM 分阶段 آموزش:

1. **对齐（Alignment）**:结 ViT 和 LLM، تنها در تصاویر و توصیف متن برای آموزش بالا رژکتور، به این ترتیب می تواند دانش خود را به فضای تصویری نقشه برداری به فضای زبان.
2. **预训练（Pre-training）**:解全部组件,大规模交错图文数据(超过5亿对) 上训练,建立模型的视觉知识──
3. **指令微调（Instruction Tuning）**در این مرحله، مدل زبان بصری و درک شده به عنوان دستیار قابل استفاده تبدیل می شود.

                                                                                                                                                                                                                                                              

### 模型家族比较:2026 年初(موازنہ خانواده مدل ( اوایل 2026))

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

### 视觉智能体(کارگزاران بصری)

Qwen3-VL-235B در OSWorld به سطح جهانی پیشرفت کرد.**视觉智能体（Visual Agents）** مدل مشاهده截图、 درک界面并输出点击、输入、滚动等动作── بعد از ترکیب ابزار، می تواند به پایان برساند تا وظایف میزبانی عادی را تکمیل کند── این روش عملیاتی بیشتر از نمایش های 2026 است.

### 智能体能力与 RoPE 变体(قدرات عامل + انواع RoPE)

VLM 需要知道视频位于**哪个时间点**✿Qwen3-VL از زمان چرخ موقعیت ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿**基于文本的时间对齐（Text-based Time Alignment）**, زمان مشخصی در حال حاضر است 文文词元与视频交错排列──模型看`<timestamp 00:32>`、提示،就能推理时间关系──

### 对齐问题 (مشكلة تعادل)

یک کلپ در جمع آوری داده ها، ۱۲ درصد از تصاویر شامل توصیف تصاویر نیست. در این نوع داده ها VLM 会然学会产生幻觉: ساخت اشیاء、误读数字、虚构关系―― این یک مدل اصلی ناکامی در تولید است.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**برای پیگیری این مشکل:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

 CMER بالاتر نشان می دهد که مدل با اعتماد به نفس بیان محتوای تصویری را پشتیبانی نمی کند. در انتشار خود، نظارت بر CMER را به عنوان شاخص عملکرد کلیدی تولید، KPI، کاهش می دهد، که باعث کاهش میزان تشخیص حدود 35٪ می شود.

### استفاده از LoRA / QLoRA 微调(فائن تدوین با LoRA / QLoRA)

تعداد تیم بدون قدرت تمام مقدار کوچک 700 میلیارد پارامنت VLM。 برای توجه لایه و استفاده از پروژکتور LoRA(رتب 1664), یا اتخاذ 4 بایت پایه وزن وزن کمی کمی در رتبه مناسب(Quantized Low-rank Adaptation,QLoRA), می تواند در یک واحد A100 / H100 بالا تکمیل شود。 هزینه برای 5,00050,000 个样本、1005,000 美元计算费用、210 小时训练──

### 空间推理 هنوز薄弱 ((برخی از منطق فضایی هنوز ضعیف است))

در حال حاضر VLM در فضا در استدلال پایه (→ بالا 左右 计数 距离) امتیاز 5060% است. اگر از مثال وابسته باشد به کدام یک از اجسام در یک جسم دیگر، باید به طور کامل تأیید شود، زیرا VLM عمومی نشان دهنده کمتر از انسان است.

```figure
v4-vlm-projector
```

## 动手构建(بنیاد آن)

### 第 1 步:投影器( مرحله 1: پروژکتور)

این بخش معمول ترین تمرین است: استفاده از 24 لایه MLP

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

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`✿LLM هر output رو به عنوان یک کلمه ی عادی می کنه

### 第 2 步:端到端组装 ViT-MLP-LLM( مرحله 2: جمع آوری ViT-MLP-LLM از پایان به پایان)

زیر ساده ترین ساختار VLM پیش به گسترش است.`transformers`, اینجا مفهوم ساخت را نشان می دهد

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

文本中 `<image>`占位词元会被真实图像嵌入替换, این با LLaVA、Qwen-VL و InternVL مشابه است.

### 第3 步:计算 CMER( مرحله 3: محاسبه CMER)

یک نوع سبک حمل و نقل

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

به عنوان تولید KPI CMER، به عنوان نوع نقطه، پیشنهاد و کنترل مشتری به طور جداگانه.

### 第 4 步:可运行的玩具 VLM 分类器( مرحله 4: طبقه بندی کننده VLM بازی ( قابل اجرا))

演示投影器可训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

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

در ترکیب ویژگی ها و کلاس ها، کمتر از 200 مرحله قابل تطابق است، به اندازه کافی برای نشان دادن مدل پروژکتور موثر است.

## 实际应用(استفاده کنید)

تولیدات سال 2026 با استفاده از VLM سه روش:

- **托管 API（Hosted API）**:OpenAI Vision、Anthropic Claude Vision、Google Gemini Vision٬ نیازی به زیرساخت ندارد، اما خطر عرضه وجود دارد٬
- **开源自托管（Open-source Self-host）**: از طریق `transformers`و`vllm`部署 Qwen3-VL یا InternVL3.5── کنترل کامل، اما مدت قبل واردات بیشتر است
- **领域微调（Domain Fine-tuning）**:加载 Qwen2.5-VL-7B یا LLaVA-1.6-7B, در 5,00050,000 个自定义样本上使用LoRA,通过 `vllm`یا`TGI`提供服务。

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

`apply_chat_template`پنهان شده`<image>`占位符的词元化细节,模型在内部处理合并──

## 交付产物(باده اش)

本课产 出:

- `outputs/prompt-vlm-selector.md`بر اساس نرخ دقیق 延迟 上下文长度和预算، انتخاب Qwen3-VL、InternVL3.5、LLaVA-Next یا API。
- `outputs/skill-cmer-monitor.md`: تولید تولید VLM 端点的监测代码,包含跨模态错误率、各端点仪表盘和告警值──

## تمرینات

1. **（简单）**در VLM آزاد، به پنج张 تصویر به طور جداگانه اجرا کنید سه نکته: این چیست؟ تعداد یک عدد از اشیاء توصیف صحنه──人工将每个答案评为正确、部分正确或存在幻觉,计算初步类 CMER比率──
2. **（中等）**استفاده از هدف حوزه 500 张带描述的图像,以 LoRA(排为 16)微调 Qwen2.5-VL-3B یا LLaVA-1.6-7B──比较零样本与微调后的MMBench风格准确率──
3. **（困难）**برای VLM 默认 SigLIP/CLIP 图像编码器 جایگزین DINOv3 结 LLM با DINOv3, فقط وزن آموزش投影器, اندازه گیری 空间推理等密集预测任务是否改善──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
