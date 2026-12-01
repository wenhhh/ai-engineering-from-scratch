# 文本摘要(पाठ सारांश)

> 抽取式系统告诉你文档说什么,生成式系统告诉你作者想表达什么――任务不同,陷也不同――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(प्रश्न)

信息流里来了一篇2000 词新闻,你需要用120 词概括它──可以挑选文章中最重要的三个句子──抽取式,也可以用自己的话重写内容──生成式──都叫摘要,但它们是完全不同的问题──

抽取式摘要 (抽取式摘要)                                                                                                                                                                                                                                                         `k`个──输出直接逐字摘取, अतः语法总是正确;风险是遗漏分散在全文各处的内容中──

生成式摘要 (Abstractive abstraction) 生成問題: ट्रांसफार्मर 以输入为条件生成新文本,输出流、压缩性强, लेकिन可能幻觉出源文没有事实──风险是自信编造──

इस वर्ग में दो प्रकार के तरीके हैं, जिनमें से प्रत्येक का अपर्याप्त तरीका है।

## 概念(कन्सेप्ट)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**इसे एक लेख के रूप में देखें, बिंदु एक वाक्य है, किनारे एक समानता है।**TextRank**(मिहलसीया 与 तराऊ, २००४)

**生成式（Abstractive）。**文档摘要对上微调 变压器 编码器 解码器,如BART、T5、Pegasus。推理时模型读取文档,通过交叉注意力逐词元生成摘要。Pegasus 特别使用缺句预训目标(Gap-sentence pretraining objective),使其无需多微调就擅长摘要。

उपयोग **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(सबसे लंबा आम उपक्रम)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用 `rouge-score`包──

```figure
summarize-collapse
```

## 动手实现(यह निर्माण)

### 步骤 1:抽取式 TextRank(TextRank, निष्कर्षण)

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

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 步骤 2: BART के साथ 生成摘要(BART के साथ अमूर्त)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-big-CNN में CNN/DailyMail 语料上微调,开箱即可生成新闻风格摘要── अन्य क्षेत्रों में, जैसे वैज्ञानिक论文、对话、法律,应应应应应 पेगासस 检查点, या लक्ष्य डेटा पर微调──

### 步骤 3:ROUGE 评估(ROUGE मूल्यांकन)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(投票) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 साल摘要评估(ROUGE के परे)

ROUGE 主导摘要评估已二十年, लेकिन 2026 तक, अकेले उपयोग यह पर्याप्त नहीं है।

- **BERTScore**उपयोग उपरोक्त में सम्मिलित समानता, 2023 तक जारी है, आज अधिकांश सारांश लेखों को ROUGE के साथ एक रिपोर्ट में शामिल किया जाएगा।
- **BARTScore**मूल्यांकन करना अपेक्षित उत्पन्नः पूर्व प्रशिक्षण के आधार पर BART ने एक निर्धारित स्रोत में संक्षेप देने की संभावना को मूल्यांकन किया।
- **MoverScore**उपयोग ऊपर नीचे एम्बेडेड पर推土机距离(पृथ्वी मूवर की दूरी), में 2025 साल का सारांश基准中居首, क्योंकि यह ROUGE से अधिक पकड़ सकता है
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**2021-2023 में, आज भी आम जनता है।**G-Eval**取代──后者是GPT-4 提示链,用思维链(思维链) 推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及类似 LLM 评审方法, 评分标准设计良好时, लगभग 80% परिस्थितियां कृत्रिम निर्णय से मेल खाती हैं।

生产建议: रिपोर्ट ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4:事实性问题 (वास्तविकता समस्या)

उत्पादन संश्लेषण में सहजता उत्पन्न होती है। संश्लेषण में व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के लिए व्युत्पत्ति के कारण है।

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith,摘要写John Brown──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 मिलियन──
- **极性翻转（Polarity flip）。**源文写 प्रस्ताव अस्वीकार किया(拒绝提议),摘要写 प्रस्ताव स्वीकार किया(接受提议)。
- **事实编造（Fact invention）。**源文没提 CEO,摘要却说 CEO 批准了──

प्रभावी मूल्यांकन विधिः

- **FactCC。**संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत संकेत 
- **基于问答的事实性（QA-based factuality）。**प्रश्नों के उत्तर स्रोत में प्रस्तुत किए जाने पर, यदि संक्षेप में विभिन्न उत्तरों का समर्थन किया जाए, तो संकेत दिया जाए।
- **实体级 F1（Entity-level F1）。**स्रोत के साथ संक्षेप के नामकरण के साथ तुलना करें, केवल संक्षेप में दिखाई देने वाले वस्तुओं को संशयित किया जा सकता है।

 तथ्य के लिए महत्वपूर्ण उपयोगकर्ता दृश्य सामग्री, जैसे समाचार, चिकित्सा, कानून, वित्त, को निकालने के लिए जोखिम कम है।

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

2026 तक, जब गणना संसाधनों की सीमा नहीं है, तो LLM हमेशा विशेष मॉडल से अधिक सफल होगा।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**5 篇新闻运行 TextRank,将前3句与参考摘要比较并测量ROUGE-L──在CNN/DailyMail 风格文章上,应见30-45ROUGE-L──
2. **中等。**實體級事實檢查: स्पाइस के उपयोग से स्रोत और सारांश से निकाले गए नामित वस्तुओं, संक्षेप में गणनात्मक स्रोत वस्तुओं के लिए निकाले जाने की दर, तथा संक्षिप्त वस्तुओं के लिए स्रोत से सटीकता दरों के लिए।
3. **困难。**50 篇 CNN/DailyMail 文章上比较BART-big-CNN vs LLM(Claude या GPT-4), रिपोर्ट ROUGE-L , वस्तु F1 के तथ्यों के आधार पर, तथा प्रत्येक सारांश लागत, रिकॉर्ड अपने-अपने विजेता परिदृश्यों

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读( आगे पढ़ना)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461):बर्ट 论文──
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)पेगासस के साथ
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):ROUGE 论文──
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661):概述事实性 मुद्दों पर निबंध
