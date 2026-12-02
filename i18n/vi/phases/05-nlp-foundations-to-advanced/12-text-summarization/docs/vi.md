# 文本摘要(Tổng luận văn bản)

> Hệ thống rút ra nói với bạn tài liệu nói gì, hệ thống tạo ra nói với bạn tác giả muốn thể hiện gì.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(Vấn đề)

信息流里来了一篇2000 词新闻, bạn cần sử dụng 120 词概括 nó. Bạn có thể chọn ra ba câu quan trọng nhất trong bài viết. Bạn cũng có thể sử dụng bản thân mình để viết lại nội dung.

抽取式摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要 (抽取式摘要) 摘要) 摘要 (回回回回回前) 回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回回`k`个──输出直接逐字摘取, do đó ngữ pháp luôn đúng;风险是遗漏分散在全文各处内容──

生成式摘要(Abstractive summation) là vấn đề tạo:Tình biến và nhập để tạo văn bản mới,输出流、压缩性强, nhưng có thể hình dung xuất nguồn văn không có thực tế──风险 là tự tin tạo──

Bài học này xây dựng hai phương pháp, giới thiệu các cách thất bại của riêng mình.

## 概念(The Concept)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**Để xem bài viết như hình ảnh, các đoạn là câu, bên là sự tương đồng.**TextRank**(Mihalcea 与 Tarau, 2004):

**生成式（Abstractive）。**Trong tài liệu摘要对上微调 Transformer编码器解码器,如BART、T5、Pegasus。推理时模型读取文档,通过交叉注意力逐词元生成摘要。Pegasus 特别使用缺句预训目标(Gap-sentence预训目标),使其无需多微调就擅长摘要。

Sử dụng **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(Lâu nhất phổ biến hậu thế)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用`rouge-score`包──

```figure
summarize-collapse
```

## 动手实现(Construit It)

### 步骤 1:抽取式 TextRank(TextRank, thu thập)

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

Có hai điểm đáng chú ý. Phụng tương tự sử dụng từ so sánh với số hóa, đây là biến thể TextRank nguyên thủy.

### 步骤 2: dùng BART 生成摘要(Từ trừu tượng với BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-big-CNN trên CNN/DailyMail 语料微调,开箱即可生成新闻风格摘要──

### 步骤 3:ROUGE 评估(ROUGE đánh giá)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(Voice) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 年摘要评估(Beyond ROUGE)

ROUGE 主导摘要评估已经二十年, nhưng đến năm 2026, sử dụng độc lập nó đã không đủ.

- **BERTScore**Sử dụng trên dưới đây kết hợp tương tự, tiếp tục phổ biến đến năm 2023, hiện nay hầu hết các bài luận tóm tắt sẽ được kết hợp với ROUGE một báo cáo.
- **BARTScore**Sẽ đánh giá kết quả: dựa trên bài tập trước BART trong bài viết được xác định, xác suất phân tích kết luận sẽ được đánh giá.
- **MoverScore**Sử dụng trên 下文嵌入上推土机距离(Earth Mover's Distance), vào năm 2025摘要基准中居首, vì nó hơn màu đỏ hơn có thể nắm bắt ngữ义重叠──
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**Trong năm 2021-2023 thường见,如今常被 **G-Eval**取代──后者是GPT-4 提示链,用思维链(链思维) 推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及类似 LLM 评审方法, trong khi đánh giá tiêu chuẩn được thiết kế tốt, có khoảng 80% tình huống phù hợp với phán quyết nhân tạo.

生产建议: báo cáo ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4: vấn đề thực tế (事实性问题)

Xác định của bản phác thảo có thể được thay đổi theo thứ tự. Đây là lý do chính đáng khiến hệ thống sản xuất vẫn thích cách phác thảo về các quy định liên quan.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith,摘要写John Brown──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 triệu──
- **极性翻转（Polarity flip）。**源文写 từ chối đề nghị(拒绝提议),摘要写 chấp nhận đề nghị(接受提议)。
- **事实编造（Fact invention）。**源文没提 CEO,摘要却说 CEO 批准了.

Phương pháp đánh giá hiệu quả:

- **FactCC。**Trong các bài học được tập trung trên các phương pháp phân loại, dự đoán phù hợp với thực tế hoặc không phù hợp với thực tế.
- **基于问答的事实性（QA-based factuality）。**Đối với QA  mô hình đưa ra câu trả lời trong câu hỏi trong văn bản nguồn, nếu tóm tắt hỗ trợ các câu trả lời khác nhau, thì ghi chú:
- **实体级 F1（Entity-level F1）。**So sánh các thực thể có tên trong bản tóm tắt với các thực thể có tên trong bản tóm tắt.

Đối với nội dung hiển thị của người dùng quan trọng về thực tế, chẳng hạn như tin tức, y học, luật, tài chính, rút ra là lựa chọn mặc định thấp hơn.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

Đến năm 2026, khi tài nguyên tính toán không giới hạn, LLM luôn vượt qua mô hình chuyên dụng.

## 交付成果(Ship It)

保存为 `outputs/skill-summary-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Đối với 5 bài báo News运行 TextRank,将前3句与参考摘要比较并测量 ROUGE-L── trên CNN/DailyMail 风格文章,应看 30-45 ROUGE-L──
2. **中等。**Thực hiện kiểm tra thực tế cấp vật thể: sử dụng không gianCy từ nguồn văn và bản tóm tắt lấy tên vật thể, tính toán nguồn vật thể trong bản tóm tắt, cũng như tỷ lệ chính xác của vật thể tóm tắt đối với nguồn văn.
3. **困难。**Trong 50 bài viết CNN/DailyMail 文章上比较 BART-big-CNN với LLM(Claude hoặc GPT-4), báo cáo ROUGE-L 基于实体F1的事实性,以及每条摘要成本,记录各自胜利场景──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461)BART 论文。
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)Pegasus với mục tiêu thiếu
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):RUGE 论文。
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661):概述事实性问题的论文
