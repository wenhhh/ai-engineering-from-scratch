# 文本摘要(文本总结)

> 抽取式系统告诉你文档说什么,生成式系统告诉你作者想表达什么.任务不同,陷也不同.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题问题问题

信息流里来了一个2000字的新闻文章,你需要用120字概括它. 你可以挑出文章中最重要的三个句子,也可以用自己的话重写内容.

抽取式摘要 (抽取式摘要) 摘要) 是排序问题:为每句子打分,返回前`k`个──输出直接逐字摘取,因此语法总是正确的;风险是遗漏分散在全文各处的内容──

生成式摘要 (摘要) 抽象概括) 是生成问题:变压器以输入为条件生成新文本,输出流、压缩性强,但可能觉得出源文没有事实――风险是自信编造――

本课构建两种方法,介绍各自的失效方式.

## 概念:概念

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**把文章看作图,节点是句子,边是相似度.**TextRank**尔西亚与塔鲁,2004年

**生成式（Abstractive）。**在文档摘要对上微调 变压器编码器解码器,如BART、T5、Pegasus──推理时模型读取文档,通过交叉注意力逐词元生成摘要──Pegasus 特别使用缺句预训目标(缺句预训目标),使其无需太多微调就擅长摘要──

使用 **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估――ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(最长的常见次序) ・・・越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用`rouge-score`包

```figure
summarize-collapse
```

## 动手实现(建立它)

### 步骤1:抽取式 文本Rank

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

有两点值得说明.相似度函数使用对数归结的词重叠,这是原始的 TextRank 变体;TF-IDF 向量余弦相似度也可行.

### 步骤 2:用BART 生成摘要(用BART抽象)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

其他领域,如科学论文、对话、法律,应用于应对Pegasus 检查点,或在目标数据上调调.

### 步骤3:ROUGE 评估(ROUGE评估)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(投票) 否则运行与运行被算作不同词,ROUGE 会少算匹配

### 超越红色:2026年摘要评估

据说,在2026年,单独使用已不够.

- **BERTScore**使用上下文嵌入式相似性,直到2023年持续普及,如今大多数摘要论文将与ROUGE一起报告.
- **BARTScore**将评估视为产生的:根据预训练BART在给定源文中赋予摘要的概率来评分.
- **MoverScore**根据"地球移动的距离"的下文,在2025年摘要基准中居首,因为它比红色更能捕捉语义重叠.
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**在2021-2023年常见,如今常被**G-Eval**取代──后者是GPT-4提示链,用思维链 (思维链) 推理评估连贯性,一致性,流性和相关性──
- **G-Eval**及类似的LLM评审方法,在评分标准设计良好时,约80%的情况与人工评判一致.

生产建议:报告 ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100个工标注摘要校准──

### 步骤4:事实性问题

生成式摘要容易产生幻觉――抽取式摘要逐字取自源文,因此幻觉风险较低,但若源句脱离下文、过时或引用顺序变化,仍可能误导――这是生产系统对合规相关内容的偏好抽取式方法的主要原因――

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写约翰·史密斯,摘要写约翰·布朗
- **数字漂移（Number drift）。**源文写25,000,摘要写25万──
- **极性翻转（Polarity flip）。**源文写拒绝提议),摘要写接受提议)
- **事实编造（Fact invention）。**总裁没有提议,摘要却说CEO批准了.

有效的评估方法:

- **FactCC。**在源句与摘要句的含关系 (含义) 上训练的二分类器,预测是否符合事实或不符合事实.
- **基于问答的事实性（QA-based factuality）。**对于QA 模型提出答案在源文中的问题,若摘要支持不同答案,则标记.
- **实体级 F1（Entity-level F1）。**根据本文和摘要的名称实体,仅仅在摘要中出现的实体可疑.

对于事实性重要的用户可见内容,如新闻,医学,法律,金融,抽取式是风险较低的默认选择.

## 实际应用 (使用它)

2026 年技术:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

到2026年,计算资源不受限制,长上下文LLM 常胜过专业模型――取而代之的是成本与可复现性,专业模型的输出更一致――

## 交付成果(发送它)

保存为`outputs/skill-summary-picker.md`其他:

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

## 练习(练习)

1. **简单。**对于5篇新闻运行文本排行,将前3句与参考摘要相比并测量ROUGE-L──在CNN/DailyMail风格文章上,应看到30-45ROUGE-L──
2. **中等。**实现实体级实实验检查:使用空间从源文和摘要提取命名实体,计算源实体在摘要中的召回率,以及摘要实体对源文的精确率──高精确率、低召回率意味着安全但简单;低精确率意味着幻觉实体──
3. **困难。**在 50 篇 CNN/DailyMail 文章上比较BART-大CNN与LLM (Claude或GPT-4),报告 ROUGE-L基于实体F1的实实实性,以及每条摘要成本,记录各自的胜利场景.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(进一步阅读)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/)抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461)关于""的论文
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)斯与缺句目标
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/)们都在着.
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)概述事实性问题论文
