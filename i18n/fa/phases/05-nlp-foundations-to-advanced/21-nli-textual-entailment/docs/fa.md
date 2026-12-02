# قدرت زبان:文本含(تضامن زبان طبیعی  متنی)

> t 含 h به معنای انسان می باشد 会认为 h 为真――NLI وظیفه اش پیش بینی 含、矛盾或中立――表面平淡,却是生产系统的重要支──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(مشکل)

تو يه دستگاه خلاصه ساختي، اون خلاصه پيدا کرد. چطور مي دوني که هيچ تماشايي در اون نيست؟

شما یک دستگاه چت ساختید، جوابش اینه. چطور میدونید که این پاسخ را تایید می کنه؟

شما نیاز به موضوع به عنوان 10،000 مقاله خبر، اما هیچ آموزش برچسب ها.

三个问题都归约为自然语言推断(اینترنیچرلینگ انفرنس،NLI)`t`و فرضیه`h`،`h`.`t`含、与其矛盾,还是中立(无关)?

- **幻觉检查（Hallucination Check）：**`t`= 源文档`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落،`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档`h`= با استفاده از زبان طبیعی نشان دادن برچسب ها، به عنوان مثال

یک وظیفه، سه کاربرد تولید. بنابراین هر چارچوب ارزیابی RAG در داخل هر مدل NLI وجود دارد.

## مفهوم

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`→ `h`猫在子上 含有一个猫
- **矛盾（Contradiction）。**`t`→`h`猫在子上与没有猫矛盾
- **中立（Neutral）。**دو طرف هم نميتونم حدس بزنم.

**并非逻辑蕴含（Logical Entailment）。**NLI یک *طبعی* زبان است که به مردم می گوید که این یک نتیجه گیری است. در این NLI، جان یک سگ خود را دارد. اما یک مرحله از منطق دقیق تنها پس از رسمیت شناختن مالکیت این نتیجه گیری را قبول می کند.

**数据集（Datasets）。**

- **SNLI**(2015) ∼570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**(2017)── پوشش 10 نوع  433k 个句对,是 2026 سال استاندارد آموزش语料──
- **ANLI**(2019) ――对抗式 NLI(对抗性 NLI) ――人类专门编写用于击败现有模型的样本,难度更高――
- **DocNLI、ConTRoL**(20202021) ・文档长度的前提,测试多跳和长距离推断──

**架构（Architecture）。**ترانسفورماتور 编码器(BERT、RoBERTa、DeBERTa)读取 `[CLS] premise [SEP] hypothesis [SEP]`،将 `[CLS]`نشان دادن ارسال به سه درجه نرمترین. در آموزش بالا MNLI، در ارزیابی در پس از ترک پایه، می توان بیش از 90 درصد دقت را در تقسیم بندی در جمله ها بدست آورد.

**通过 NLI 实现零样本。**                                                                                                                                                                                                                                                              `zero-shot-classification`دستگاه پشت خط آب

```figure
nli-router
```

## 动手实现(بنیادش کنید)

### 步骤 1:运行预训练 NLI 模型

```python
from transformers import pipeline

nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)  # return all labels; replaces deprecated return_all_scores=True

premise = "The cat is sleeping on the couch."
hypothesis = "There is a cat in the room."

result = nli({"text": premise, "text_pair": hypothesis})[0]
print(result)
# [{'label': 'entailment', 'score': 0.97},
#  {'label': 'neutral', 'score': 0.02},
#  {'label': 'contradiction', 'score': 0.01}]
```

生产 NLI 的开放默认选择是`facebook/bart-large-mnli`و`MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿

### 步骤 2:零样本分类(صنف صفر شوت)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是این مثال در مورد {تاریخ}.,即这个样本关于 {تاریخ}──通过 `hypothesis_template`خود تعریف: ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 步骤 3:RAG 忠实性检查(تفتیش وفاداری)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

این است که هسته RAGAS: خواهد تولید پاسخ به عنوان یک هسته ای است.

### 步骤 4: دستکاری برای تحقق NLI 分类器(概念演示)

 نمونه هایی از اسباب بازی که فقط با استفاده از استاندارد انجام می شود`code/main.py`:通过词汇重叠和否定检测比较前提与假设――它无法与Transformer 模型竞争,但显示任务形态:输入两段文本,输出三分类标签,损失为`{entail, contradict, neutral}`بالاى交叉──

## 陷(فنگ ها)

- **仅假设捷径（Hypothesis-Only Shortcuts）。**در SNLI، مدل فقط به فرض می بیند که می تواند با نرخ دقیق 60٪ از پیش بینی برچسب ها، زیرا هیچ کس هرگز چنین کلمات منفی و متناقض با برچسب ها مرتبط نیست.
- **词汇重叠启发式（Lexical Overlap Heuristic）。** هر فرقه ای که از آن ها استفاده می شود، می تواند از SNLI عبور کند، اما در HANS/ANLI شکست می خورد.
- **文档长度退化（Document-Length Degradation）。**句级 NLI 模型在文档长度前提上 F1 下降超过20点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。**این مثال در مورد {تَلَب} {تَلَب} این موضوع است {تَلَب} 等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**MNLI در آموزش عمومی انگلیسی. قانون, پزشکی و علوم در زمینه های علوم, پزشکی و علوم نیاز به مدل های تخصصی NLI دارد.

## 实际应用(استفاده کنید)

سال 2026:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

مدل عمومی سال 2026:NLI یک ابزار ارتباطی عمومی برای درک متن است.

## 交付成果(باده اش)

保存为 `outputs/skill-nli-picker.md`:

```markdown
---
name: nli-picker
description: 为分类、忠实性或零样本任务选择 NLI 模型、标签模板和评估配置。
version: 1.0.0
phase: 5
lesson: 21
tags: [nlp, nli, zero-shot]
---

给定用例（忠实性检查、零样本分类、文档级推断），输出：

1. 模型（Model）。指出具体 NLI 检查点，并结合领域、长度、语言说明理由。
2. 模板（Template，零样本时）。标签自然语言表述模式及示例。
3. 阈值（Threshold）。决策规则中的蕴含概率截断值，依据校准说明理由。
4. 评估（Evaluation）。留出标注集准确率、仅假设基线、对抗子集。

没有 100 个标注样本的合理性检查，就拒绝上线零样本分类。拒绝将句级 NLI 模型用于文档长度前提。对任何“NLI 解决了幻觉”的主张提出警示：它能减少幻觉，不能消除幻觉。
```

## تمرینات

1. **简单。**در پوشش تمام سه دسته از 20  فرد صنعت ساخت فرضیه  برچسب  سه گروه`facebook/bart-large-mnli`, اندازه گیری دقت نرخ. . . اضافه کردن: من هیچ کیک نخوردم و من هیچ کیک نخوردم. . .
2. **中等。**در 100 个 AG News 标题, مقایسه 零样本模板 `"This text is about {label}"``"The topic is {label}"`و`"{label}"`, گزارش شرح تغییر
3. **困难。** ساخت RAG  وفاداری چک: اتم اصلی تجزیه، دوباره اصلی اجرا NLI ٬ در 50 RAG تولید پاسخ زیر با استاندارد بالا ارزیابی، نسبت به برچسب های مصنوعی اندازه گیری مثبت و منفی نادرست ٬

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读( ادامه مطلب)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326). . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426): چندان
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599):ANLI 基准。
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161):将 NLI 用作分类器。
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 سال NLI 主力模型。
