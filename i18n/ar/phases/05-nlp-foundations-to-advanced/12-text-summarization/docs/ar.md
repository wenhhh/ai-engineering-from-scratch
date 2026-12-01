# 文本摘要(موجب المقال)

> النظام المنتج يخبرك بما قاله المستند، النظام المنتج يخبرك ما يريد المؤلف أن يظهر. المهمة مختلفة، والعقبات مختلفة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## مشكلة (المشكلة)

信息流里来了一篇2000 字新闻,你需要用120 字概括它──可以挑出文章中最重要的三个句子(抽取式),也可以用自己的话重写内容(生成式)──都叫摘要,但是完全不同的问题──

抽取式摘要 (الخصم الاستخرجي) 是排序问题:为每个句子打分,返回前 `k`个──输出直接逐字摘取,因此语法总是正确;风险是遗漏分散在全文各处内容──

生成式摘要(الجمع المجرد) هو مشكلة إنتاج: المحول ووضعها في حالة إنتاج مقال جديد، والانتاج ووضعها في حالة ضغط، ولكن ربما يبدو أن الموقع غير موجود.

هذا الدروس يُبني طريقتين، ويعرض طريقتين الفاشلة الخاصة بهم.

## مفهوم (المفهوم)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**ضع مقال على صورة، والقطة هي جملة، والجانب هو تشابه.**TextRank**(ميهالسيّة ومع طاروا، 2004):

**生成式（Abstractive）。**في المقال خلاصة على الصفحة العليا 编码器解码器,如BART、T5、Pegasus。推理时模型读取文档,通过交叉注意力逐词元生成摘要。Pegasus 特别使用缺句预训目标(Gap-sentence pretraining objective),使其无需多微调就擅长摘要。

استخدام **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(طول التسلسل الشائع)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用 `rouge-score`-كلا

```figure
summarize-collapse
```

## 动手实现(بنيها)

### 步骤 1:抽取式 TextRank ((TextRank، استخراج)

```python
import math
import re
from collections import Counter


def sentence_split(text):
    return re.split(r"(?<=[.!?])\s+", text.strip())


def similarity(s1, s2):
    w1 = Counter(s1.lower().split())
    w2 = Counter(s2.lower().split())
    intersection = sum((w1 & w2).values())
    denom = math.log(len(w1) + 1) + math.log(len(w2) + 1)
    if denom == 0:
        return 0.0
    return intersection / denom


def textrank(text, top_k=3, damping=0.85, iterations=50, epsilon=1e-4):
    sentences = sentence_split(text)
    n = len(sentences)
    if n <= top_k:
        return sentences

    sim = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i != j:
                sim[i][j] = similarity(sentences[i], sentences[j])

    scores = [1.0] * n
    for _ in range(iterations):
        new_scores = [1 - damping] * n
        for i in range(n):
            total_out = sum(sim[i]) or 1e-9
            for j in range(n):
                if sim[i][j] > 0:
                    new_scores[j] += damping * sim[i][j] / total_out * scores[i]
        if max(abs(s - ns) for s, ns in zip(scores, new_scores)) < epsilon:
            scores = new_scores
            break
        scores = new_scores

    ranked = sorted(range(n), key=lambda k: scores[k], reverse=True)[:top_k]
    ranked.sort()
    return [sentences[i] for i in ranked]
```

هناك نقطتين تستحق التوضيح. استخدام وظيفة التشابه على تعدد التوحيد الكلمة التكلفة، هذا هو الأصلي TextRank 变体.

### 步骤 2: باستخدام BART 生成摘要(مجرد مع BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

برنامج "بارت-غريج-CNN" على CNN/DailyMail 语料 على التلوينات، والصندوقات المفتوحة لتوليد المعلومات.

### 步骤 3:ROUGE 评估(قيام تقييم ROUGE)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(投票) 否则running与run被算作不同词,ROUGE 会少算匹配。

### 超越 ROUGE:2026 年摘要评估(بعد ROUGE)

وقد تم تقييم ROUGE 主导摘要摘要 لمدة عشرين عاماً، ولكن بحلول عام 2026، لم يعد استخدامها بشكل منفرد كافياً.

- **BERTScore**استخدام على نطاق واسع، حتى عام 2023، والتي هي الآن معظم المقالة المقتبسة سوف تكون مع ROUGE على واحد تقرير.
- **BARTScore**سوف تقييم المخرجات: على أساس التدريبات المسبقة BART في إعطاء المنتج في وقت محدد
- **MoverScore**استخدام على متن التطبيقات المضمنة على مقياس المسافة ([[Earth Mover's Distance]]) ، في عام 2025
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**في 2021-2023 عام عام، اليوم عام**G-Eval**取代──后者是GPT-4 提示链,用思维链(链思维)推理评估连贯性、一致性、流性和相关性──
- **G-Eval**و مثل طريقة تقييم الـ LLM، عند تصميم المعايير الجيدة، فإن حوالي 80% من الحالات تتفق مع القرارات الاصطناعية.

النتائج: تقرير ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4: مشكلة واقعية

يصبح المنتج المنتج من السهل أن يظهر الخيال. لذلك فإن الخيال منخفض جداً، ولكن إذا كان المنتج منفصل عن النص، أو الوقت أو المرجح أن يغير، فمازال يمكن أن يكون خطأ.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写جون سميث,摘要写جون براون──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 مليون──
- **极性翻转（Polarity flip）。**源文写رفض العرض(رفض تـيـتـيـتـيـتـيـتـي) ،摘要写قبل العرض(قبل تـيـتـيـتـيـتـي)。
- **事实编造（Fact invention）。**المدير التنفيذي لم يذكر، المخرج قال المدير التنفيذي

طريقة تقييم فعالة:

- **FactCC。**في الصيغة المستمدة والصيغة المستمدة والمعنى المختلفة للصيغة المستمدة، فإن التنبؤات تتوافق مع الحقيقة أو لا تتوافق مع الحقيقة.
- **基于问答的事实性（QA-based factuality）。**إلى QA 模型 طرح الإجابة في المقال المصدر، إذا اقتباس دعم الإجابة المختلفة، تلاحظ:
- **实体级 F1（Entity-level F1）。**مقارنة الكيانات المسمّية في المقالة المصدرة والمزيد، لا شك في أن الكيانات التي تظهر في الممزيدات هي الوحيدة.

 للمحتوى الملاحظ للمستخدم المهم للواقع، مثل الأخبار والطب والقانون والمالية، فإن الاستخراج هو خيار افتراضي أقل مخاطر.

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

بحلول عام 2026، عندما لا توجد حدود للموارد الحسابية، فإن LLM سوف تفوق النموذج الخاص بشكل دائم، وتتوقف على التكلفة والتكلفة، وتتوافق نتاج النموذج الخاص بشكل أفضل.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-summary-picker.md`:

```markdown
---
name: summary-picker
description: 选择抽取式或生成式摘要，给出库名，并加入事实性检查。
version: 1.0.0
phase: 5
lesson: 12
tags: [nlp, summarization]
---

根据任务（文档类型、合规要求、长度、计算预算），输出：

1. 方法：抽取式或生成式，用一句话解释原因。
2. 起始模型或库：给出名称，如 `sumy.TextRankSummarizer`、`facebook/bart-large-cnn`、`google/pegasus-pubmed`，或 LLM 提示词。
3. 评估计划：ROUGE-1、ROUGE-2、ROUGE-L，使用带词干提取的 rouge-score。若为生成式，额外加入事实性检查。
4. 一个待查失效情况。实体替换是生成式新闻摘要最常见的问题，标记源文实体未出现在摘要中的样本。

医学、法律、金融或受监管内容若没有事实性门禁，拒绝采用生成式摘要。指出超出模型上下文窗口的输入需要分块映射–归约（Map-reduce）摘要，而不只是截断。
```

## 练习(تمارين)

1. **简单。**على 5 篇新闻运行 TextRank,将前 3 句子与参考摘要比较并测量ROUGE-L──在CNN/DailyMail 风格文章上,应看 30-45 ROUGE-L──
2. **中等。**实现实体级事实性检查: باستخدام spaCy من المستندات والإقتباسات استرجاع اسم الكيانات، والكيانات المستندة إلى الحسابات في المستندات، وكذلك نسبة الدقة في الكيانات المستندة إلى المستندات المستندة إلى المستندات.
3. **困难。**في 50 篇 CNN/DailyMail 文章上比较 BART-big-CNN与LLM(Claude أو GPT-4), تقرير ROUGE-L、 على أساس حقيقة الفريق الفني F1، فضلا عن كل 摘要成本، سجل المشهد الفائز الخاص به

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(تعالي القراءة)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461):BART 论文。
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777):بغاسوس مع غياب المقصود
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):روج 论文。
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661):概述事实性问题论文
