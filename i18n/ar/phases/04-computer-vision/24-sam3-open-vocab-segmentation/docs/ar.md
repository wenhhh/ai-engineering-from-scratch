# SAM 3 مع openwords表分割(SAM 3 & Open-Vocabulary Segmentation)

> إلى نموذج توفير النصوص والصور، على أن تحصل على مخفيات كل شيء يتناسب.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## 學习目標 (تعليم أهداف)

- 区分 SAM(仅支持视觉提示) 、مقاعد SAM / SAM 2(检测器 + SAM) و SAM 3(通过可提示概念分割原生支持文本提示)
-  شرح SAM 3 架构: مشاركة شبكة العظام  اختبار الصور  متابعة الفيديو القائمة على الذاكرة  مخطط للتنبؤ بالحياة  ومختبر وممتبع
- استخدام معنى الوجه المُقبض`transformers`SAM 3 集成,完成文本提示检测、分割和视频跟踪
- 根据延迟、概念复杂性和部署目标,在SAM 3、Grounded SAM 2、YOLO-World和SAM-MI 之间选择型

## مشكلة (المشكلة)

في عام 2023 SAM 仅支持视觉提示:点击一个点或画一个框,它就回归掩码.对于找出照片中的所有子,需要先使用检测器.

SAM 3(Meta,2025 年 11 月,ICLR 2026) 合并了这个级联过程──它接收简短名词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是**可提示概念分割（Promptable Concept Segmentation，PCS）**◊结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1),它能高效跟踪视频中同样的概念的多个实例──

يناقش هذا الدروس تغييرات النظام المترتبة على التغييرات. التقسيم التابع للتحليل والتحليل والتحديد. تم دمجها في نموذج واحد.

## 核心概念 (المفهوم)

### 三代模型 ((الأجيال الثلاثة)

```mermaid
flowchart LR
    subgraph SAM1["SAM (2023)"]
        A1["图像 + 点/框提示"] --> A2["ViT 编码器"] --> A3["掩码解码器"]
        A3 --> A4["该提示对应的掩码"]
    end
    subgraph GSAM2["Grounded SAM 2 (2024)"]
        B1["文本"] --> B2["Grounding DINO"] --> B3["边界框"] --> B4["SAM 2"] --> B5["掩码 + 跟踪"]
        B6["图像"] --> B2
        B6 --> B4
    end
    subgraph SAM3["SAM 3 (2025)"]
        C1["文本或图像示例"] --> C2["共享骨干网络"]
        C3["图像"] --> C2
        C2 --> C4["图像检测器 + 记忆跟踪器<br/>+ 存在性预测头"]
        C4 --> C5["全部匹配掩码<br/>+ 实例标识"]
    end

    style SAM1 fill:#e5e7eb,stroke:#6b7280
    style GSAM2 fill:#fef3c7,stroke:#d97706
    style SAM3 fill:#dcfce7,stroke:#16a34a
```

### 可提示概念分割(تقسيم المفاهيم المفروضة)

概念提示是简短名词短语(`"yellow school bus"`.`"striped red umbrella"`.`"hand holding a mug"`) أو مثال الصورة. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

إنه يختلف عن المشهد

1. لا حاجة إلى إعطاء النص على كل مثال:
2. 开放词表(فتح المفردات): مفهوم يمكن أن يكون أي شيء يمكن أن يستخدم لغة طبيعية وصف الأشياء。
3. مرة واحدة عودة العديد من الحالات، وليس كل نصيحة فقط عودة إلى واحدة مخفية.

### 关键架构组件(قطع معمارية رئيسية)

- **共享骨干网络（Shared Backbone）**:单个视觉变压器(Vision Transformer,ViT) معالجة الصور، والتحقيق الرأس ومتابعة الأجهزة القائمة على الذاكرة
- **存在性预测头（Presence Head）**: التنبؤ ما إذا كان هناك هذا المفهوم في الصورة، وسوف يكون هناك أي  مع  في أي  حل، والحد من النوع المزيف من المفهوم غياب الوقت.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**: تصويريات الاختبار و الفيديوات الالتحاق باستخدام التوقعات المستقلة ، وتجنب التداخل مع بعضها البعض
- **记忆库（Memory Bank）**: عبر حفظ خصائص كل حالة، للاستخدام فيديو تتبع، نفس آلية SAM 2

### تدريب على نطاق واسع

SAM 3 استخدام **400 万个独特概念**التدريب، هذه المفاهيم من قبل محركات البيانات جنبا إلى جنب مع الذكاء الاصطناعي، الذكاء الاصطناعي، الذكاء الاصطناعي) مع النوو الاصطناعي،代标注和修正而成──新**SA-CO 基准**يحتوي على 270.000 مفهوم فريد، والحجم هو 50 ضعف الأساس السابق.

### SAM 3.1 对象多路复用(SAM 3.1 كائن متعدد)

2026 سنة 3 月更新的**对象多路复用（Object Multiplex）** إدخال آلية التذكر المشترك، في نفس الوقت تتبع العديد من الحالات من نفس المفهوم. في وقت سابق، تتبع N 个例需要 N 个独立记忆库.多路复用将合并为一个共享记忆,并为各例使用独立查询.‬

### SAM الأرضية في 2026 سنة لا تزال هناك قيمة من المشهد ((حيث SAM الأرضية لا تزال مهمة في 2026)

- 需要换入特定开放词表检测器,例如 DINO-X أو فلورنسا-2
- SAM 3 许可构成障碍,其拥抱面 访问需要申请──
- تحتاج إلى تحليل أكثر تفصيلاً من المقدمة من SAM 3
- إجراء أبحاث أو تجارب لجهاز الاختبار ((Ablation)

模块化流水线仍然有用武之地── بالنسبة لمعظم عمليات الإنتاج، فإن SAM 3 هو خيار أسهل──

### يوولو-العالم مقابل سام 3 مقابل ((يوولو-العالم مقابل سام 3)

- **YOLO-World**: فقط تقديم مفتوحة الكلمات، لا يوجد مخفوفات.
- **SAM 3**: التقسيم الكامل مع التتبع، السرعة أبطأ، ولكن الإنتاج أكثر غنى

生产分工: فقط بحاجة إلى فحص سريع لل流水线(机器人导航、快速更新的仪表盘) باستخدام YOLO-World; بحاجة إلى إخفاء أو تتبع المشهد باستخدام SAM 3。

### كفاءة SAM-MI

SAM-MI(20252026) لمعالجة SAM, الأساسية من خلال:

- **稀疏点提示（Sparse Point Prompting）**: باستخدام عدد قليل من النقاط التي يتم اختيارها بدلاً من النقاط المكثفة، سيتم تقليل استخدام المفردات بنسبة 96%
- **浅层掩码聚合（Shallow Mask Aggregation）**:将粗略掩码预测合并为更清晰的掩码──
- **解耦掩码注入（Decoupled Mask Injection）**: إلى المفردات تقديم مخبأة خصائص الحسابات المسبقة، لتجنب إعادة التشغيل.

结果:在开放词表基准上,相比 Grounded-SAM 提速约1.6倍──

### 三种模型的输出格式 (شكل الخروج للنماذج الثلاثة)

جميعها تعود إلى نفس الهيكل العامة الحدودية، والتي تعتبر مربعًا، وذلك بدون الحاجة إلى التنفيذ على أساس النموذج الذي يتم تعيينه.

```figure
cv3-open-vocab
```

## 动手构建(بنيها)

### 第 1 步:构造提示(خطوة 1: بناء سريع)

构建辅助函数,将用户句转换为 SAM 3 概念提示列表──这里是用户输入与模型消费内容的接边界──

```python
def split_concepts(sentence):
    """
    Heuristic splitter for multi-concept prompts.
    Returns list of short noun phrases.
    """
    for sep in [",", ";", "and", "or", "&"]:
        if sep in sentence:
            parts = [p.strip() for p in sentence.replace("and ", ",").split(",")]
            return [p for p in parts if p]
    return [sentence.strip()]

print(split_concepts("cats, dogs and balloons"))
```

SAM 3 كل مرة قبل التنشر تلقي مفهوم ؛ بالنسبة لمزيد من المفاهيم استفسار ، دورة أو معالجة الكتلة.

### 第2 步:后处理辅助函数(خطوة 2: المساعدين بعد المعالجة)

تحويل المخرج الأصلي من SAM 3 إلى قائمة نتائج الاختبار الواضحة ، بما يتماشى مع المرحلة 4 من القسم 16  

```python
from dataclasses import dataclass
from typing import List

@dataclass
class ConceptDetection:
    concept: str
    instance_id: int
    box: tuple          # (x1, y1, x2, y2)
    score: float
    mask_rle: str       # run-length encoded


def rle_encode(binary_mask):
    flat = binary_mask.flatten().astype("uint8")
    runs = []
    prev, count = flat[0], 0
    for v in flat:
        if v == prev:
            count += 1
        else:
            runs.append((int(prev), count))
            prev, count = v, 1
    runs.append((int(prev), count))
    return ";".join(f"{v}x{c}" for v, c in runs)
```

游程编码(Run-length Encoding,RLE) حتى في مواجهة كميات كبيرة من الحلول عالية الحرارة掩码也能缩小响应负荷──

### 第 3 步:统一开放词表分割接口(الخطوة 3: واجهة توحيد لتنسيق الكلمات المفتوحة)

سوف يكون هناك أي نهاية بعد ذلك.

```python
from abc import ABC, abstractmethod
import numpy as np

class OpenVocabSeg(ABC):
    @abstractmethod
    def detect(self, image: np.ndarray, concept: str) -> List[ConceptDetection]:
        ...


class StubOpenVocabSeg(OpenVocabSeg):
    """
    Deterministic stub used for pipeline testing when real models are not loaded.
    """
    def detect(self, image, concept):
        h, w = image.shape[:2]
        return [
            ConceptDetection(
                concept=concept,
                instance_id=0,
                box=(w * 0.2, h * 0.3, w * 0.5, h * 0.8),
                score=0.89,
                mask_rle="0x100;1x50;0x200",
            ),
            ConceptDetection(
                concept=concept,
                instance_id=1,
                box=(w * 0.55, h * 0.25, w * 0.85, h * 0.75),
                score=0.74,
                mask_rle="0x80;1x40;0x220",
            ),
        ]
```

 فعلي `SAM3OpenVocabSeg` 子类会封装 `transformers.Sam3Model`和 `Sam3Processor`.

### 第 4 步:انضمام الوجه SAM 3 用法参考(خطوة 4:انضمام الوجه SAM 3 استخدام (إشارة))

对于真实模型,使用 `transformers`集成:

```python
from transformers import Sam3Processor, Sam3Model
import torch

processor = Sam3Processor.from_pretrained("facebook/sam3")
model = Sam3Model.from_pretrained("facebook/sam3").eval()

inputs = processor(images=pil_image, return_tensors="pt")
inputs = processor.set_text_prompt(inputs, "yellow school bus")

with torch.no_grad():
    outputs = model(**inputs)

masks = processor.post_process_masks(
    outputs.masks, inputs.original_sizes, inputs.reshaped_input_sizes
)
boxes = outputs.boxes
scores = outputs.scores
```

نصيحة واحدة، مرة واحدة تعيد جميع الموافقة

### 第 5 步:衡量Grounded SAM 2 原本提供能力(خطوة 5: قياس ما أعطاك المجموعة المأهولة 2 مجانا)

القيام مرة واحدة مثلما هو الحال في التأثيرات التجريبية: في المياه الحقيقية، سوف يتم استبدال SAM 2 إلى SAM 3

- 延迟:SAM 3 省去一次前向传播, لأنه لم يعد يحتاج إلى متجر مستقل, ولكن النموذج نفسه أكثر ثقلًا.
- 准确率:SAM 3 على مفهوم نادر أو مجموعة ((红色条纹雨) واضح أفضل ؛ على مفهوم الكلمات العادية
- 灵活性: SAM 2 允许替换检测器(DINO-X、فلورنسا-2、DINO 1.5 ),SAM 3 则是整体式模型──

结论:SAM 3 هو 2026 年开放词表分割的默认选择――如果需要灵活替换检测器或不同许可条款,Grounded SAM 2 仍然是合适方案――

## 实际应用(استعمل ذلك)

النظام:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT 的标签即文本提示功能──标签人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: استخدام SAM 3.1 Object Multiplex  لإجراء متابعة متعددة الأهداف، سوف تصدر فيديو إلى جهاز متابعة قائم على الذاكرة
- **机器人（Robotics）**:SAM 3 تستخدم لتحكم الكلمات المفتوحة، على سبيل المثال拿起红色杯، كمناسبة عملية التشغيل
- **医学成像（Medical Imaging）**: في المفهوم الطبي على التغير SAM 3 ، تحتاج إلى في العناق الوجه  تطبيق访问。

الـ " ألتراليتيكس " في " بايثون " محطّة " سام 3 "

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(شحن ذلك)

本课产出:

- `outputs/prompt-open-vocab-stack-picker.md`: حسب تأخر、 مفهوم تعقيد والترخيص، في SAM 3、 SAM 2٬YOLO-World و SAM-MI ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬
- `outputs/skill-concept-prompt-designer.md`: تحويل تصريح المستخدم إلى نمط مناسب SAM 3 概念提示的技能,涵盖拆分、消歧和回退──

## 练习(تمارين)

1. **（简单）**باستخدام فكرة اختيار الذاتية، تم تشغيل SAM 3 على 10 صوراً على نفس الصورة مع SAM 2 + Grounding DINO 1.5 مقارنة، تقرير كل نموذج يفقد مفهومها
2. **（中等）**في SAM 3 上构建点击纳入 /点击排除界面:文本提示返回候选例,用户点击选择哪些计为正例──将最终概念集合输出为 JSON──
3. **（困难）**في مجموعة المفاهيم ذاتية التعريف على تحليل SAM 3، على سبيل المثال 5 فئة من العناصر الإلكترونية، لكل فئة 20 张标注图像.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 开放词表分割（Open-vocabulary Segmentation） | “按文本分割” | 为自然语言描述的对象生成掩码，而非局限于固定标签集 |
| 可提示概念分割（Promptable Concept Segmentation，PCS） | “用概念提示进行分割” | SAM 3 的核心任务：给定名词短语或图像示例，分割所有匹配实例 |
| 概念提示（Concept Prompt） | “文本输入” | 简短名词短语或图像示例，而非完整句子 |
| 存在性预测头（Presence Head） | “这里有没有？” | 在定位前判断图像中是否存在概念的 SAM 3 模块 |
| SA-CO | “SAM 3 基准” | 包含 27 万个概念的开放词表分割基准，规模是此前开放词表基准的 50 倍 |
| 对象多路复用（Object Multiplex） | “SAM 3.1 更新” | 基于共享记忆的多目标跟踪，可快速联合跟踪多个实例 |
| Grounded SAM 2 | “模块化流水线” | 检测器与 SAM 2 级联，需要替换检测器时仍有价值 |
| SAM-MI | “高效 SAM 变体” | 通过掩码注入（Mask Injection）实现相对 Grounded-SAM 的 1.6 倍提速 |

## 延伸阅读(تعالي القراءة)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
