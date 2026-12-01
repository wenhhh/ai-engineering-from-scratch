# استخدام LoRA مع QLoRA 微调(التنسيق الجيد مع LoRA & QLoRA)

> على النموذج 7B لإجراء التغييرات الكاملة تحتاج إلى 56GB من التخزين الضئيل. لا يوجد الكثير من التخزين الضئيل، ولا يوجد معظم الشركات. لا توجد LoRA إلا تدريب أقل من 1٪ من العناصر، على أن تكون قادرة على التغييرات الكاملة مع نفس النموذج في 6GB من التخزين الضئيل.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**المرحلة 10 من التنفيذ من حلقة SFT/DPO ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 學习目標 (تعليم أهداف)

- إلى وضعية التركيز على نموذج التدريب المُقدّم للدراسة (A 和 B) ، لتحقيق (LoRA)).
- 计算 LoRA 相比全量微调节省的参数:维度为 $d_{\text{model}}$、秩为 $r$时, تدريب $2 \cdot r \cdot d$个参数، بدلا من $d^2$个──
- استخدام QLoRA(4 位量化基座 + LoRA 适配器) نموذج التغيرات الصغيرة، لجعله قادر على تركيبها في مستوى الاستهلاك GPU 显存──
- لتحقيق الوضع الراهن في المعدات المختلفة، والتي تُستخدم في التطبيقات المختلفة.

## مشكلة (المشكلة)

لديك نموذج قاعدة Llama 3 8B، أتمنى أن يكون مع كلمة الشركة، والتي يمكن حل مشكلة، ولكن هناك مشكلة في التكلفة.

كل حجم صغير تعديل جديد للنموذج كل عنصر. لاما 3 8B لديه 80 مليار عنصر. fp16 下 كل عنصر يشكل 2 字节.

واحد A100 80GB فقط ضعيفاً في التسجيلات$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40: ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

بعد ذلك، فإن الرقم أكثر إثارة للدهشة: الوزن يبلغ 140 جيجابايت.

هناك أيضاً مشكلة أعمق. الاحتمالية لتحويل النموذج؛ إذا استخدم العملاء دعم البيانات، فيمكن أن تنخفض القدرة العامة للنموذج. هذا يسمى النسيان الكارثي: النموذج يتغير بشكل جيد في مهمتك، ولكن يتغير بشكل مختلف في مهمتك الأخرى.

تحتاج إلى طريقة تدريبية أقل، وتحتوي على ذاكرة أقل، ولا تدمير النموذج من أساليب المعرفة القائمة.

## مفهوم (المفهوم)

### لورا:低秩适配 ((تكيف منخفض الرتبة)

نشر إدوارد هو وزملاؤه في ميكروسوفت في يونيو 2021 LoRA。 دراسة洞见是: الحد الأقصى للوزن في المجموعة لديه أقل من المجموعة الداخلية。 لا حاجة إلى تحديث 4096x4096  الحد الأقصى للوزن في المجموعة كلها 1670،000 ٪؛ يمكن أن يتم التقاط المعلومات الفعالة في المجموعة إلى 16 أو 32 مجموعة。

الرياضيات:

```math
y = Wx
```

من بينهم$W$نعم$d_{\text{out}} \times d_{\text{in}}$المُطابقة:                                                                                                                                                                                                                                                            

لورا 结 $W$,并加入一个低秩分解:

```math
y = Wx + BAx
```

من بينهم$B$              $(d_{\text{out}} \times r)$،$A$لأجل$(r \times d_{\text{in}})$◯ ◯$r$远小于 $d$عادة ما يكون 8 ̊16 أو 32 ̊

لـ$r=16$4096x4096 层:
- العنصر الأصلي:4096 × 4096 = 16,777,216
- الحد الأساسي: 4096 × 16) + (16 × 4096) = 65536 + 65536 = 131 072
- 缩减后比例:131,072 / 16,777,216 = 0.78%

فقط تدريب 0.78٪ من العناصر، يمكنك الحصول على 95-100٪ من الجودة.

```mermaid
graph LR
    X["输入 x"] --> W["冻结的 W (d x d)"]
    X --> A["A (r x d)"]
    A --> B["B (d x r)"]
    W --> Plus["+（合并）"]
    B --> Plus
    Plus --> Y["输出 y"]

    style W fill:#1a1a2e,stroke:#e94560,color:#fff
    style A fill:#0f3460,stroke:#16213e,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
```

استخدامات كوسز كسر التوزيع ابتدائية، ب ابتدائية إلى صفر. لذلك LoRA المساهمة الأولية إلى صفر، النموذج من السلوك الأصلي يبدأ التدريب، تدريجيا يتعلم التكيف.

### 缩放因子: ألفا ((عامل التوسع: ألفا)

لورا 引入缩放因子 $\alpha$, التحكم في التطورات على درجة تأثير الإنتاج:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

عندما$\alpha = r$时,缩放倍数为 1x.$\alpha = 2r$(معيار المفهوم) ، عندما يتم تقليص عدد المضاعفات إلى 2x. هذا العيار المفيد يعتمد على معدل التعلم الأساسي، والتحكم في معدل التعلم في طريق LoRA.

实践建议:
- $\alpha = 2 \cdot \text{rank}$هو مجتمع常见约定(原论文多数实验使用 $\alpha = \text{rank}$(‬)
- $\alpha = \text{rank}$提供 1x 缩放,保守但稳定──
- أعلى$\alpha$يعني كل خطوة تحديث أكبر، قد تسرع الإصدار، وربما تسبب عدم الاستقرار.

### في أي طبقة تطبيق LoRA ((أين تطبيق LoRA)

المحول لديه العديد من الطبقات الخطية، لا حاجة إلى إضافة كل LORA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

أفضل نقطة توازن لمهام متعددة هي q_proj + v_proj. إنها تستهدف استفسارات وتقديم القيمة في الانتباه، والتحكم في النموذج حول ما و ما الذي يتم استخدامه.

### 秩的选择(اختيار الرتبة)

秩 $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

وذلك من أجل أن يكون الأمر سهلاً.$r=4$已能捕获大部分适配──实践中最常选 $r=8$和 $r=16$ فوق $r=64$تحسن نوعية القليل جدا، وبدأت في فقدان ميزة الاحتفاظ بالخزانة.

### QLoRA:4 位量化 + LoRA(4-bit Quantization + LoRA)

نشر تيم ديتمرز من جامعة واشنطن وزملاؤه في مايو 2023 QLoRA。 فكره هو تحديد مقياس نموذج القاعدة إلى 4 نقاط دقة، وإعادة تنسيق لورا 适配器 fp16。

هذا تغير بشكل كبير الطلب على الذاكرة:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA لديها ثلاث مساهمات تقنية:

**NF4（正态浮点 4 位，Normal Float 4-bit）**: النوع الجديد من البيانات التي تم تصميمها خصيصاً لسيطرة الشبكات العصبية. السلطة العصبية للشبكات هي مهمة في الالتزام بالتوزيع الصارم.

**双重量化（Double quantization）**: تكوين العوامل نفسها أيضاً في النخول. في كل مجموعة 64 个权重需要一个fp32 缩放因子(4 字节),7B 模型因此额外占用0.4GB.

**分页优化器（Paged optimizers）**: التدريب على طول التسلسل، تحسين حالة المعدل (((القدرة والفرق في النظام) قد تتجاوز GPU 显存.

### 质量问题 (سؤال الجودة)

減量化基座会损害质量吗?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$الـ LoRA في معظم المراجع تتباين مع الـ 1٪$r=16$لا يصل إلى نقطة مئة$r=64$                                                                                                                                                                                                                                                              

### 实际成本(التكاليف العالمية الحقيقية)

في 50،000 个样本上微调 لاما 3 8B ((3 个轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级 GPU 上的QLoRA 成本比一顿午餐还低――这解释了为什么开放权重微调社区在2023爆发,也解释了下面的每个训练框架为什么在2026年都默认提供QLoRA――

### 2026 年 PEFT 技术(المركز 2026 PEFT)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

 تجربة قانون: دراسة أو تجربة واحدة → PEFT。可重复的生产流水线 → 启用 Unsloth 内核的 Axolotl。临时原型 → LLaMA-Factory。

### 合并适配器(مصممة المضخم)

بعد التدريب سوف تحصل على قسمين: 结的基座模型和一个小型 LoRA 适配器(عادة 10-100MB)。 يمكن اختيار:

1. **保持分离**: أولا تحميل نموذج القاعدة، إعادة تحميل المعدلات.

2. **永久合并**:计算 $W' = W + (\alpha/r) \cdot BA$, ضع النتائج تحت الحفظ لنموذج جديد كامل.

服务多个任务(客服适配器、代码适配器、翻译适配器) عند الحفاظ على الانفصال;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(يادف 等,2023): خفض القيمة الصغيرة من العنصرات، حلّة الصراع، إعادة التجمع، تقليل الاضطرابات بين المعدات.
- **DARE**(Yu 等,2023):合并前随机丢弃部分适配器参数,并重新缩放其余参数──组合能力的效果出人意料地好──
- **任务算术（Task arithmetic）**: مباشرة إضافة إلى خفض الوزن المعدل. إضافة إلى الوسائل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل المعدل.

### 何时不应微调 ((عندما لا إلى المزج)

الاختيار الثالث هو الاختيار الأول وليس الاختيار الثالث

**第一：提示词工程（prompt engineering）。**كتابة أفضل نظام النصيحة، إضافة قليل من المثال، استخدام فكريات سلسلة.

**第二：检索增强生成（RAG）。**إذا كان النموذج بحاجة إلى معرفة بياناتك المحددة (ملفات المستندات، المكتبات المعرفة، المنتجات) ، فإن طلب المعرفة في الاختبار هو أكثر تكلفة، وسهولة في الحفاظ عليه.

**第三：微调（fine-tuning）。**عندما تحتاج إلى نموذج لاستخدام النموذج لا يمكن تحقيقه عند استخدام النموذج المحدد أو النموذج أو النموذج التفكير؛ عندما تحتاج إلى استخدام النموذج الموحد عند الناتج الموحد؛ عندما تحتاج إلى استخدام النموذج الكبير لتبديل النموذج الصغير؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد؛ عندما تحتاج إلى استخدام النموذج المحدد.

```mermaid
graph TD
    Start["需要改善模型行为？"] --> PE["尝试提示词工程"]
    PE -->|"有效"| Done["交付"]
    PE -->|"还不够"| RAG["需要外部知识？"]
    RAG -->|"是"| RAGBuild["构建 RAG 流水线"]
    RAG -->|"否，需要改变风格/格式"| FT["使用 LoRA/QLoRA 微调"]
    RAGBuild -->|"有效"| Done
    RAGBuild -->|"还需要改变风格"| FT
    FT --> Done

    style Start fill:#1a1a2e,stroke:#e94560,color:#fff
    style Done fill:#0f3460,stroke:#16213e,color:#fff
```

```figure
lora-params
```

## 动手构建(بنيها)

نحن نستخدم PyTorch نقية من الصفر لتحقيق LoRA، لا تعتمد على مخزون إضافي، ولا يوجد سحر.

### 第 1 步: لورا 层

```python
import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.rank = rank
        self.alpha = alpha
        self.scaling = alpha / rank

        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))

    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling
```

بعد استخدام التكبير، يبدأ القيمة التلقائية، ب يبدأ إلى صفر.

### 第 2 步:LoRA 包装的线性层(LoRA-Wrapped Linear Layer)

```python
class LinearWithLoRA(nn.Module):
    def __init__(self, linear, rank=8, alpha=16):
        super().__init__()
        self.linear = linear
        self.lora = LoRALayer(
            linear.in_features, linear.out_features, rank, alpha
        )

        for param in self.linear.parameters():
            param.requires_grad = False

    def forward(self, x):
        return self.linear(x) + self.lora(x)
```

تمّ إختيار الطبقة الأولية، فقط لورا 参数(A 和 B) قابل للتدريب

### 第 3 步:向模型注入 LoRA(إدراج LoRA في النموذج)

```python
def inject_lora(model, target_modules, rank=8, alpha=16):
    for param in model.parameters():
        param.requires_grad = False

    lora_layers = {}
    for name, module in model.named_modules():
        if isinstance(module, nn.Linear):
            if any(t in name for t in target_modules):
                parent_name = ".".join(name.split(".")[:-1])
                child_name = name.split(".")[-1]
                parent = dict(model.named_modules())[parent_name]
                lora_linear = LinearWithLoRA(module, rank, alpha)
                setattr(parent, child_name, lora_linear)
                lora_layers[name] = lora_linear
    return lora_layers
```

قبل结 كل عنصر في النموذج، ثمّ إعادة مرور شجرة النموذج، والعثور على الصفحات اللاسلكية التي تطابق الهدف، واستبدالها بإصدار محمول من LoRA.

### 第 4 步:统计参数 ((أوجه العد))

```python
def count_parameters(model):
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    frozen = total - trainable
    return {
        "total": total,
        "trainable": trainable,
        "frozen": frozen,
        "trainable_pct": 100 * trainable / total if total > 0 else 0
    }
```

### 第 5 步:合并回权重(مدمج الوزن مرة أخرى)

```python
def merge_lora_weights(model):
    for name, module in model.named_modules():
        if isinstance(module, LinearWithLoRA):
            with torch.no_grad():
                merged = (
                    module.lora.A @ module.lora.B
                ) * module.lora.scaling
                module.linear.weight.data += merged.T
            parent_name = ".".join(name.split(".")[:-1])
            child_name = name.split(".")[-1]
            if parent_name:
                parent = dict(model.named_modules())[parent_name]
            else:
                parent = model
            setattr(parent, child_name, module.linear)
```

合并后 LoRA 层消失,适配已融入权重,模型大小与原来相同,没有推理开销.

### 第 6 步:模拟 QLoRA 量化(حاكاة QLoRA كمية)

```python
def quantize_to_nf4(tensor, block_size=64):
    blocks = tensor.reshape(-1, block_size)
    scales = blocks.abs().max(dim=1, keepdim=True).values / 7.0
    scales = torch.clamp(scales, min=1e-8)
    quantized = torch.round(blocks / scales).clamp(-8, 7).to(torch.int8)
    return quantized, scales

def dequantize_from_nf4(quantized, scales, original_shape):
    dequantized = quantized.float() * scales
    return dequantized.reshape(original_shape)
```

من خلال ذلك سيتم تصوير 64 الوزن لكل مجموعة إلى 16 درجة منفصلة لتشبه 4 بثات الكمياتية.

### 第7 步: تدريب دورة

```python
def train_lora(model, data, epochs=5, lr=1e-3, batch_size=4):
    optimizer = torch.optim.AdamW(
        [p for p in model.parameters() if p.requires_grad], lr=lr
    )
    criterion = nn.MSELoss()

    losses = []
    for epoch in range(epochs):
        epoch_loss = 0.0
        n_batches = 0
        indices = torch.randperm(len(data["inputs"]))

        for i in range(0, len(indices), batch_size):
            batch_idx = indices[i:i + batch_size]
            x = data["inputs"][batch_idx]
            y = data["targets"][batch_idx]

            output = model(x)
            loss = criterion(output, y)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            n_batches += 1

        avg_loss = epoch_loss / n_batches
        losses.append(avg_loss)

    return losses
```

### 第8 步: كامل عرض

```python
def demo():
    torch.manual_seed(42)
    d_model = 256
    n_classes = 10

    model = nn.Sequential(
        nn.Linear(d_model, 512),
        nn.ReLU(),
        nn.Linear(512, 512),
        nn.ReLU(),
        nn.Linear(512, n_classes),
    )

    n_samples = 500
    x = torch.randn(n_samples, d_model)
    y = torch.randint(0, n_classes, (n_samples,))
    y_onehot = torch.zeros(n_samples, n_classes).scatter_(1, y.unsqueeze(1), 1.0)

    data = {"inputs": x, "targets": y_onehot}

    params_before = count_parameters(model)

    lora_layers = inject_lora(
        model, target_modules=["0", "2"], rank=8, alpha=16
    )

    params_after = count_parameters(model)

    losses = train_lora(model, data, epochs=20, lr=1e-3)

    merge_lora_weights(model)
    params_merged = count_parameters(model)

    return {
        "params_before": params_before,
        "params_after": params_after,
        "params_merged": params_merged,
        "losses": losses,
    }
```

演示 إنشاء نموذج صغير، في اثنين من الطبقات إدراج LoRA، التدريب بعد وضع الوزن مع التجمع والعودة إلى الوراء.

## 实际使用(استعمل ذلك)

借助 Hugging Face 生态، تطبيق على النموذج الحقيقي LoRA 约需 20 行代码:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model, TaskType

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"],
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

 بالنسبة لـ QLoRA، أضف بيتساند بايتس 量化:

```python
from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)

model = get_peft_model(model, lora_config)
```

هذا هو الحال. تدريب الدورة والمدرجات البيانية لا تتغير.

استخدام تعليمات معاناة الوجه

```python
from transformers import TrainingArguments, Trainer
from datasets import load_dataset

dataset = load_dataset("tatsu-lab/alpaca", split="train[:5000]")

training_args = TrainingArguments(
    output_dir="./lora-llama",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    optim="paged_adamw_8bit",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()

model.save_pretrained("./lora-adapter")
```

保存的适配器大小为10-100MB,基座模型不变──你可以在 Hugging Face Hub 分享适配器,无需重新分发完整模型──

## 交付产物(شحن ذلك)

本课产出:
- `outputs/prompt-lora-advisor.md`: لمساعدتك في تحديد المهام المحددة LoRA 秩、 هدف模块及超参数的提示词。
- `outputs/skill-fine-tuning-guide.md`: تعليم الذكاء من خلال القرارات القرارات كيفية تحديد المهارات

## 练习(تمارين)

1. **秩消融研究（Rank ablation study）。**تميز بفعل 2、4、8、16、32、64 عرض التشغيل، رسم العلاقة النهائية للخسارة مع ترتيبها.

2. **目标模块比较（Target module comparison）。**修改 inject_lora,分别只针对层 "0"、只针对层 "2"、只针对层 "4" 以及全部三层── كل متغير تدريب 20 دورة,比较收速度和最终损失──这应对实际选择 q_项目、v_项目或所有线性层的决策──

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在 quantize_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均方差、最大绝对误差以及原始与重建权重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**في مختلف المجموعات البيانية ((مؤشر العدد المتكرر ومؤشر العدد الغريب) على تدريب اثنين من لورا 适配器并保存── فقط تحميل مرة واحدة نموذج القاعدة، ثم تبديل المعدد، والتحقق من اثنين على نفس المدخلات تسبب انتاج مختلف.

5. **合并与未合并推理（Merge vs. unmerged inference）。**للمثل 100 دخول، مقارنة LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5 内) ・・・再测试两者推理速度:合并后应略快,因为只需要一次矩阵乘法,而不是两次──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 低秩适配（LoRA） | “高效微调” | 冻结基座权重，训练两个小矩阵 A、B，其乘积近似完整权重更新 |
| 量化 LoRA（QLoRA） | “在笔记本上微调” | 以 4 位 NF4 加载基座，在其上以 fp16 训练 LoRA 适配器，使 7B 微调可在 6GB 显存内完成 |
| 秩（Rank，r） | “模型能学多少” | A、B 矩阵的内维度；控制表达能力与参数量的权衡 |
| Alpha | “LoRA 学习率” | 应用于 LoRA 输出的缩放因子；$\alpha/r$ 缩放适配对最终输出的贡献 |
| 正态浮点 4 位（NF4） | “4 位量化” | 量化级别位于正态分布分位点的 4 位数据类型，对神经网络权重最优 |
| 适配器（Adapter） | “训练得到的小部分” | 独立保存为文件（10-100MB）的 LoRA A、B 矩阵，可加载到基座模型的任意副本上 |
| 目标模块（Target modules） | “在哪些层使用 LoRA” | 注入 LoRA 适配器的特定线性层（q_proj、v_proj 等） |
| 合并（Merging） | “融入进去” | 计算 $W + (\alpha/r) \cdot BA$ 并替换原始权重，消除推理时适配器开销 |
| 分页优化器（Paged optimizers） | “训练别 OOM” | GPU 显存耗尽时，将优化器状态（Adam 动量、方差）卸载到 CPU |
| 灾难性遗忘（Catastrophic forgetting） | “微调破坏了其他一切” | 更新全部权重导致模型失去先前学会的能力 |

## 延伸阅读(تعالي القراءة)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Low-Rank Adaptation of Large Language Models) (2021): طرح مقال أساسي لنهج تحليل الوضع الزمني، في GPT-3 175B 上以低至 4 的秩测试──
- ديتمرز 等,QLoRA: 量化语言模型的高效微调(QLoRA: كفاءة التنسيق النهائي لنماذج اللغة المعدلة) (2023): إدخال NF4、双重量化、分页优化器,使单张 48GB GPU 可以微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- ياداب 等،TIES-مدمج: حل模型合并中的干扰(TIES-مدمج: حل التداخلات عند دمج النماذج)(2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290):DPO 推导;SFT 后的偏好微调阶段,无需奖励模型──
- [TRL 文档](https://huggingface.co/docs/trl/):`SFTTrainer`.`DPOTrainer`.`KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/):让微调吞吐量翻倍、内存减半的融合内核;TRL 底层的性能层──
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/):YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
