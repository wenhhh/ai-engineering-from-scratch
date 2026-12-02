# 文本摘要(تاریخ متن)

> 抽取式系统告诉你文档说什么,生成式系统告诉你作者想表达什么――任务不同,陷也不同――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(مشکل)

信息流里来了一篇2000 词新闻,你需要用120 词概括它. 信息流里来一篇2000 词新闻,你需要用120 词概括它. 信息流里来一篇,你需要用120 词概括它. 信息流里来一篇2000 词新闻,你需要用120 词概括它. 信息流里来一篇2000 词新闻流里来一篇2000 词新闻流里来一篇2000 词新闻,你需要用120 词概括它. 信息流里来一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一篇一

抽取式摘要 (抽取式摘要)                                                                                                                                                                                                                                                         `k`个──输出直接逐字摘取,因此语法总是正确;风险是遗漏分散在全文各处的内容中──

生成式摘要 (((摘要抽象) is generating problem:Transformer 以输入为条件生成新文本,输出流、压缩性强,但可能幻觉出源文没有事实──风险是自信编造──

این کلاس دو روش را برای ساخت و ساز ارائه می دهد.

## مفهوم

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**به عنوان مثال، در یک مقاله، یک متن در یک متن نوشته شده است.**TextRank**(Mihalcea 与 Tarau، ۲۰۰۴)

**生成式（Abstractive）。**در مستند خلاصه در مورد                                                                                                                                                                                                                                                            

استفاده کنید**ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(طولین فرعی رایج) ✿越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用 ✿`rouge-score`包──

```figure
summarize-collapse
```

## 动手实现(بنیادش کنید)

### 步骤 1:抽取式 TextRank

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

دارای دو نکته قابل ذکر است. استفاده از تابع شباهت برای تعایب اعداد، این یک متغیر اصلی است.

### 步骤 2: با BART 生成摘要(استراکت با BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-بزرگ-CNN در CNN/DailyMail 语料 微调,开箱即可生成新闻风格摘要―― سایر زمینه ها, مانند нау论文、对话、法律,应用于应应Pegasus 检查点,或在目标数据上微调――

### 步骤 3:ROUGE 评估(ROUGE ارزیابی)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(投票) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 年摘要评估(بیشتر از ROUGE)

ROUGE 主导摘要评估已经二十年,但到2026年,单独使用它已经不够了.

- **BERTScore**استفاده از متن زیر به طور مشابه، تا سال 2023 ادامه دارد، امروزه اکثر مقاله های خلاصه ای با ROUGE یک گزارش خواهد بود.
- **BARTScore**ارزیابی نتیجه گیری: بر اساس تمرینات پیش بینی BART در زمان اعطای خلاصه در زمان تعیین شده ارزیابی کنید.
- **MoverScore**استفاده روی زیر متن در حال نصب در فاصله زمین حرکت کننده), در 2025 خلاصه
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**در سال های 2021-2023 سال های عادی، امروزها**G-Eval**取代──后者是GPT-4 提示链,用思维链(链思维)推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及 مشابه LLM 评审 روش، در ارزیابی استاندارد طراحی خوب، حدود 80% از شرایط با قضاوت مصنوعی مطابقت دارد.

 生产建议: گزارش ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4:事实性问题 (مسأله واقعیت)

خلاصه ی تولیدی به راحتی به وجود می آید تصورات. خلاصه ی استخراج به صورت کلمه از متن خود گرفته می شود، بنابراین خطر این که تصورات بسیار کم باشد، اما اگر واژه ها از متن خارج شوند، زمان یا ترتیب تغییر می کند، هنوز هم ممکن است اشتباه باشد. این بزرگترین دلیل است که سیستم تولید هنوز روش های استخراج مورد علاقه برای محتوای مربوط به مقررات است.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写约翰 اسمیت,摘要写约翰 براون──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 میلیون──
- **极性翻转（Polarity flip）。**源文写رفض پیشنهاد(拒绝提议),摘要写接受 پیشنهاد(接受提议)。
- **事实编造（Fact invention）。**مدیرعامل، خلاصه گفت مدیرعامل تایید کرده

روش ارزیابی موثر:

- **FactCC。**در رابطه با عبارت های اصلی و خلاصه ای، پیش بینی ها با واقعیت ها مطابقت دارند یا با واقعیت ها مطابقت ندارند.
- **基于问答的事实性（QA-based factuality）。**به QA 模型 ارائه پاسخ در سوال در متن منبع، اگر خلاصه حمایت از پاسخ های مختلف،
- **实体级 F1（Entity-level F1）。**در مقایسه با نامگذاری منابع و خلاصه، تنها موجودی که در خلاصه ظاهر می شود قابل تردید است.

برای محتوای قابل مشاهده کاربر مهم، مانند اخبار، پزشکی، قانون، مالی، استخراج به صورت پیش فرض انتخاب شده است.

## 实际应用(استفاده کنید)

سال 2026:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

تا سال 2026، زمانی که منابع محاسبه محدود نیست، LLM همیشه بر مدل های تخصصی غلبه می کند.

## 交付成果(باده اش)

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

## تمرینات

1. **简单。**برای 5 篇新闻运行 TextRank,将前 3 句子与参考摘要比较并测量ROUGE-L──在CNN/DailyMail 风格文章上,应见30-45ROUGE-L──
2. **中等。**实现 بررسی واقعی در سطح جسمانی: با استفاده از اسپاسی از منابع و خلاصه برای اخذ نام نهاد، نرخ فراخوان نهاد در خلاصه، و همچنین نرخ دقت فیزیکی در رابطه با منبع منبع.
3. **困难。**در 50 مقاله CNN/DailyMail 文章上比较 BART-Big-CNN با LLM (Claude یا GPT-4), گزارش ROUGE-L 基于实体F1的事实性,以及每条摘要成本,记录各自的胜利场景──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读( ادامه مطلب)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461):BART 论文。
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)پيگاسوس با غيبگويي
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):روج 论文。
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)خلاصه داستان:
