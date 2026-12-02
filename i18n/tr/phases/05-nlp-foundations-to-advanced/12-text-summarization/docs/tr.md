# 文本摘要(Messin Özetleme)

> Çıkış sistemleri, yazarın ne ifade etmek istediğini anlatır. Görev farklı, tuzağı da farklı.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(Problem)

信息流里来了一篇2000 字新闻,你需要用120 字概括它──可以挑选文章中最重要的三个句子 (文章中最重要的三个句子) 抽取式),也可以用自己的话重写内容 (文章中最重要的三个句子) 生成式 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘取式 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (文章中最重要的三个句子) 摘要 (摘要) 摘要) 摘要 (摘要) 摘要) 两者都是完全不同的问题.

抽取式摘要 (extractive summation) 是排序问题:为每个句子打分,返回前 `k`个──输出直接逐字摘取,因此语法总是正确;风险是遗漏分散在全文各处的内容──

生成式摘要 (Abstraktif özet) 生成問題:Transformer 以输入为条件生成新文本,输出流、压缩性强,但可能幻觉出源文没有事实──风险是自信编造──

Bu ders, iki yöntem oluşturur, kendi başarısızlık yöntemlerini anlatır.

## 概念(Konsep)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**Yazıyı görüntülere bakmak, nokta cümle, kenarlık benzerliktir.**TextRank**(Mihalcea 与 Tarau, 2004)

**生成式（Abstractive）。**Bu nedenle, bir tür deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir de bir deyişle, bir de bir deyişle, bir deyişle, bir de bir deyişle, bir de bir deyişle, bir de, bir deyişle, bir de bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir de, bir deyişle, bir de, bir de, bir deyişle, bir de, bir de, bir de de de, bir de, bir de de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de

Kullanım**ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(En uzun yaygın alt sırada)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用`rouge-score`- Evet.

```figure
summarize-collapse
```

## 动手实现(Build It)

### 步骤 1:抽取式 TextRank(TextRank, ekstraktif)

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

Özetlenmesi gereken iki nokta vardır. Önemli olan ise, benzerlik işlevi, sayısal birleştirme sözcüğü olan bir sözcük üzerine kurulmasıdır.

### 步骤 2: BART ile 生成摘要(BART ile Abstrakt)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-large-CNN, CNN/DailyMail 语料上微调,开箱即可生成新闻风格摘要── diğer alanlarda, örneğin bilim makaleleri、对话、法律,应应应应Pegasus 检查点,或在目标数据上微调──

### 步骤 3:ROUGE 评估(ROUGE değerlendirme)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(Voting) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026年摘要评估(RUGE'den öte)

ROUGE 主导摘要评估已二十年,但到2026年,单独使用它已不够――对自然语言生成 (NLG) makale büyük boyutlu bir analiz göstermektedir:

- **BERTScore**Üstelik, bu çalışmaların çoğu, ROUGE ile bir rapor yaparak, 2023 yılına kadar yaygınlaşmaya devam ediyor.
- **BARTScore**Yaratılışın değerlendirilmesi: BART'ın önceden yapılan eğitimlere göre, bir kaynakta özet vermenin olasılıkları değerlendirilir.
- **MoverScore**Use on below embed on Earth Mover's Distance), 2025 yılında resimde yer alıyor çünkü kırmızıdan daha fazla anlamda bir araya gelebilir.
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**2021-2023 yıllarındaki sıkıntılar**G-Eval**取代──后者是GPT-4 提示链,用思维链(思维链)推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及 benzer LLM 评审方法, 评分标准设计良好时, 评分标准设计良好时, 评审的情况约有80%与人工判断一致──

生产建议:报告 ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4:事实性问题 (Faktılık sorunu)

Çözümsel özet kolayca hayal oluşur. Çöpleme özetleri kendi kaynaklarına göre yazılır. Bu nedenle hayal riskleri çok daha düşüktür.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith,摘要写John Brown──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 milyon──
- **极性翻转（Polarity flip）。**源文写 reddetmiş teklif(拒绝提议),摘要写接受提议)
- **事实编造（Fact invention）。**CEO'nun onayladığından söz ediliyor.

Etkili değerlendirme yöntemleri:

- **FactCC。**Bu nedenle, bu tür bir durumun, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin veya bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir kişinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerinin, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı
- **基于问答的事实性（QA-based factuality）。**Bu nedenle, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir soru sormak için, bir sormak için, bir sormak için, bir sormak için, bir sormak için, bir sormak için, bir sormak için, bir sormak için,
- **实体级 F1（Entity-level F1）。**Kaynak metni ve özetin isimlendirilmiş varlıkları karşılaştırırken, sadece özette ortaya çıkan varlıklar şüphelidir.

⇒ Gerçeklik için önemli olan kullanıcı görüntüleri, örneğin haber, tıp, kanun, finans, çekim biçiminde risk daha düşük bir öntanımlı seçenektir.

## 实际应用(Use It)

2026 yılının teknolojisi:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

2026 yılına kadar, hesap kaynakları sınırsız olduğunda, LLM özel modellerin çıkışı daha uyumlu olur.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-summary-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**5 篇新闻运行 TextRank,将前3句与参考摘要比较并测量 ROUGE-L──在 CNN/DailyMail 风格文章上,应见 30-45 ROUGE-L──
2. **中等。**實體級事實檢查: spaCy ile kaynaklı metin ve özetten isimlendirme, hesaplama kaynaklı metinlerin özetdeki çağrış oranı, ayrıca özetli metinlere göre kaynaktan doğrulama oranı.
3. **困难。**50 篇 CNN/DailyMail 文章上比较 BART-large-CNN vs LLM(Claude veya GPT-4), rapor ROUGE-L 、 F1'in gerçekliklerine dayalı, ayrıca her bir özet maliyetine dayanarak, kendi başarılarını kaydetmek.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(Daha Fazla Okumak)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461):BART 论文。
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)Pegasus ile eksik bir hedef.
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):ROUGE 论文。
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)Bu konuda bir çok şey var.
