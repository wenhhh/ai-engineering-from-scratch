# 命名实体识别(نام شناسه ی نهاد)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(مشکل)

اپل به خاطر توافق جستجوی آیفون در ایالات متحده گوگل را متقاضیه کرد.(اپل درباره آن در ایالات متحده آیفون 搜索交易起诉 Google。) 有五个实体:اپل ((ORG) 、گوگل ((ORG) 、iPhone(پروڈکٹ) 、搜索协议(也许算一个) 、US(GPE)。

NER است که هر ماده ساختاری است. (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت شده) (استراکت) (استراکت) (استراکت) (استراکت) (استراکت) (استراکت)))

این کلاس از روشهای سنتی (( قواعد、 HMM、 CRF) به روشهای مدرن ((BiLSTM-CRF، دوباره به ترانسفارمر) ادامه دارد.

## مفهوم

**BIO 标注（BIO tagging）**یا BILOU 将实体提取转化为序列标注 标注 标注 标注 标注 标注 标注 标注 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标签 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标`B-TYPE`(实体开始)`I-TYPE`(در داخل بدن) یا`O`(بدن خارج)

```
Apple    B-ORG
sued     O
Google   B-ORG
over     O
its      O
iPhone   B-PRODUCT
search   O
deal     O
in       O
the      O
US       B-GPE
.        O
```

多词元实体串成链:`New B-GPE``York I-GPE``City I-GPE`◊ درک مدل BIO می توان از هر نوع طول و عرض استفاده کرد.

架构演进如下:

- **基于规则（Rule-based）。**正则表达式加专名词典(Gazetteer)查找──已知实体精确率高,对新实体则完全没有覆盖────
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(احتمال انتشار) ، و همچنین احتمال انتقال بین标签(احتمال انتقال) ، با استفاده از Viterbi 解码، در آموزش داده های برچسب ها。
- **条件随机场（Conditional Random Field，CRF）。**شبیه به HMM، اما متعلق به الگوی تشخیصی است، بنابراین می تواند ویژگی های هر کدام را مانند کلمه شکل، نوشتن، همسایه کلمات، ترکیب کند. تا سال 2026، هنوز هم قدرت اصلی سیستم تولید سنتی در بخش منابع کم است.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**استفاده از ویژگی های عصبی به جای ویژگی های دستی.
- **基于 Transformer（Transformer-based）。**加词元分类头(سرپرست طبقه بندی توکن)微调 BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(بنیادش کنید)

### 步骤 1:BIO 标注辅助函数(BIO برچسبنگ دستیاران)

```python
def spans_to_bio(tokens, spans):
    labels = ["O"] * len(tokens)
    for start, end, label in spans:
        labels[start] = f"B-{label}"
        for i in range(start + 1, end):
            labels[i] = f"I-{label}"
    return labels


def bio_to_spans(tokens, labels):
    spans = []
    current = None
    for i, label in enumerate(labels):
        if label.startswith("B-"):
            if current:
                spans.append(current)
            current = (i, i + 1, label[2:])
        elif label.startswith("I-") and current and current[2] == label[2:]:
            current = (current[0], i + 1, current[2])
        else:
            if current:
                spans.append(current)
                current = None
    if current:
        spans.append(current)
    return spans
```

```python
>>> tokens = ["Apple", "sued", "Google", "over", "iPhone", "sales", "."]
>>> labels = ["B-ORG", "O", "B-ORG", "O", "B-PRODUCT", "O", "O"]
>>> bio_to_spans(tokens, labels)
[(0, 1, 'ORG'), (2, 3, 'ORG'), (4, 5, 'PRODUCT')]
```

### 步骤 2:手工特征(تخصیص های دستکاری)

برای نرنورهای غیر سنتی NER، ویژگی های کلیدی هستند.

```python
def token_features(token, prev_token, next_token):
    return {
        "lower": token.lower(),
        "is_upper": token.isupper(),
        "is_title": token.istitle(),
        "has_digit": any(c.isdigit() for c in token),
        "suffix_3": token[-3:].lower(),
        "shape": word_shape(token),
        "prev_lower": prev_token.lower() if prev_token else "<BOS>",
        "next_lower": next_token.lower() if next_token else "<EOS>",
    }


def word_shape(word):
    out = []
    for c in word:
        if c.isupper():
            out.append("X")
        elif c.islower():
            out.append("x")
        elif c.isdigit():
            out.append("d")
        else:
            out.append(c)
    return "".join(out)
```

`word_shape("iPhone")`برگرد`xXxxxx`،`word_shape("USA-2024")`برگرد`XXX-dddd`◊ مدل نوشتن برای کلمات خاص دارای تاثیر قوی است

### 步骤 3:简单的规则与词典基线(یک قانون ساده مبتنی بر + لغت پایه)

```python
ORG_GAZETTEER = {"Apple", "Google", "Microsoft", "OpenAI", "Meta", "Amazon", "Netflix"}
GPE_GAZETTEER = {"US", "USA", "UK", "India", "Germany", "France"}
PRODUCT_GAZETTEER = {"iPhone", "Android", "Windows", "ChatGPT", "Claude"}


def rule_based_ner(tokens):
    labels = []
    for token in tokens:
        if token in ORG_GAZETTEER:
            labels.append("B-ORG")
        elif token in GPE_GAZETTEER:
            labels.append("B-GPE")
        elif token in PRODUCT_GAZETTEER:
            labels.append("B-PRODUCT")
        else:
            labels.append("O")
    return labels
```

生产专名词典包含从维基百科 和 DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`به همین دلیل است که آمار ماژول برنده شده است.

### 步骤 4:CRF,示意而非完整实现 (خطای CRF)

没有概率论基础, با استفاده از 50 行代码 از صفر کامل实现 CRF نمی تواند به درک کمک کند.`sklearn-crfsuite`:

```python
import sklearn_crfsuite

def to_features(tokens):
    out = []
    for i, tok in enumerate(tokens):
        prev = tokens[i - 1] if i > 0 else ""
        nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
        out.append({
            "word.lower()": tok.lower(),
            "word.isupper()": tok.isupper(),
            "word.istitle()": tok.istitle(),
            "word.isdigit()": tok.isdigit(),
            "word.suffix3": tok[-3:].lower(),
            "word.shape": word_shape(tok),
            "prev.word.lower()": prev.lower(),
            "next.word.lower()": nxt.lower(),
            "BOS": i == 0,
            "EOS": i == len(tokens) - 1,
        })
    return out


crf = sklearn_crfsuite.CRF(algorithm="lbfgs", c1=0.1, c2=0.1, max_iterations=100, all_possible_transitions=True)
X_train = [to_features(s) for s in sentences_tokenized]
crf.fit(X_train, bio_labels_train)
```

`c1`با`c2`分别是 L1 和 L2 正则化`all_possible_transitions=True`让模型学会非法序列(如 `O`بعدش`I-ORG`) احتمال زیاد وجود ندارد، بنابراین بدون نیاز به نوشتن با دست، CRF به توان حفظ بیو یکپارچگی

### 步骤 5:BiLSTM-CRF 增加了什么(چیزی که یک BiLSTM-CRF اضافه می کند)

ویژگی های تغییر برای یادگیری بدست آوردن. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

```python
import torch
import torch.nn as nn


class BiLSTM_CRF_Head(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, n_labels):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, embed_dim)
        self.lstm = nn.LSTM(embed_dim, hidden_dim, bidirectional=True, batch_first=True)
        self.fc = nn.Linear(hidden_dim * 2, n_labels)

    def forward(self, token_ids):
        e = self.embed(token_ids)
        h, _ = self.lstm(e)
        emissions = self.fc(h)
        return emissions
```

استفاده از CRF 层 `torchcrf.CRF`(پیپ نصب pytorch-crf) ◊ نسبت به ویژگی های دستی CRF افزایش می تواند اندازه گیری شود، اما مگر اینکه شما چند هزار条标注句,否则收益会比预期小

## 实际应用(استفاده کنید)

فضای باز در حال حاضر در سطح تولید NER استفاده می شود.

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("Apple sued Google over its iPhone search deal in the US.")
for ent in doc.ents:
    print(f"{ent.text:20s} {ent.label_}")
```

```
Apple                ORG
Google               ORG
iPhone               ORG
US                   GPE
```

توجه کن`iPhone`" " "`ORG`نه`PRODUCT`,spaCy 小模型对产品实体的覆盖较弱――大模型(`en_core_web_lg`)更好,ترانسفارمر 模型(`en_core_web_trf`. بايد بهتر بشه

استفاده از Hugging Face 实现 بر اساس BERT NER:

```python
from transformers import pipeline

ner = pipeline("ner", model="dslim/bert-base-NER", aggregation_strategy="simple")
print(ner("Apple sued Google over its iPhone in the US."))
```

```
[{'entity_group': 'ORG', 'word': 'Apple', ...},
 {'entity_group': 'ORG', 'word': 'Google', ...},
 {'entity_group': 'MISC', 'word': 'iPhone', ...},
 {'entity_group': 'LOC', 'word': 'US', ...}]
```

`aggregation_strategy="simple"`برای ادامه B-X、I-X 词元合并 در یک跨度──不设置它,得到词元级标签,需要自行合并──

### 基于LLM的NER:2026年的选择(基于LLM的NER)

در حال حاضر، نماد صفر (Zero-shot) و نماد کمی (Few-shot) LLM NER در بسیاری از زمینه ها با نماد کوچک رقابت می کند، نشان دادن زمان کمیاب به وضوح بهتر است.

- **零样本提示（Zero-shot prompting）。**به LLM  ارائه نمونه های انواع و مدل های فیزیکی، نیاز به تولید JSON ⋅ open box available, in new fields ⋅ accuracy rate
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**به عنوان یک نمونه از این روش، این روش برای بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی و بررسی
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**در هر زمان استفاده از استدلال، از کوچک ترین دانه ها، نمونه های مشابه را بررسی کنید، در واقع، نمونه های کمی را بسازید. در سال 2026، نسبت به پیشنهادات ثابت، F1 GPT-4 NER 生物医学  افزایش 11-12٪ 
- **按实体类型分解（Per-entity-type decomposition）。**برای اسناد طولانی، یک بار در یک زمان، تمام انواع را به صورت یکبار، نرخ بازخواهی با افزایش طول و کاهش خواهد بود.

截至2026年的生产建议:收集训练数据之前,先做 LLM 零样本基线――其F1 往往已经够用,到不必再微调――

### 传统 NER 仍然胜出的场景(که هنوز NER کلاسیک برنده است)

حتی اگر LLM وجود داشته باشد، شرایط زیر هنوز هم با NER سنتی سازگار است:

- 延迟预算小于50ms。
- هزاران نمونه از مارک ها هست و به 98 درصد F1 نیاز داره
- 领域本体(اونتولوژی)稳定,预训练 CRF یا BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((که در آن سقوط می کند)

- **领域偏移（Domain shift）。**در CoNLL بالا آموزش NER استفاده شده در قرارداد های قانونی، عملکرد از کلمات کلیدی تخصصی نیز متفاوت است.
- **嵌套实体（Nested entities）。**بانک آف امریکا برج همزمان ORG و FASILITY استاندارد بایو 无法表示重叠跨度, نیاز به嵌套 NER,即多轮或基于跨度的模型
- **长实体（Long entities）。**آمریکا شرکت فدرال بیمه سپرده. 词元级模型有时会把它拆开.`aggregation_strategy`یا بعدش پردازش شده
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(باده اش)

保存为 `outputs/skill-ner-picker.md`:

```markdown
---
name: ner-picker
description: 为给定提取任务选择合适的命名实体识别（NER）方法。
version: 1.0.0
phase: 5
lesson: 06
tags: [nlp, ner, extraction]
---

根据任务描述（领域、标签集、语言、延迟、数据量），输出：

1. 方法：规则加专名词典、CRF、BiLSTM-CRF 或 Transformer 微调。
2. 起始模型：给出名称，如 spaCy 模型 ID、Hugging Face 检查点 ID，或“自定义，从零训练”。
3. 标注策略：BIO、BILOU 或基于跨度，用一句话说明理由。
4. 评估：使用 `seqeval`。始终报告实体级 F1，而不是词元级 F1。

标注样本少于 500 个时，拒绝推荐微调 Transformer，除非用户已有预训练领域模型。指出嵌套实体需要基于跨度或多轮模型。用户提及“生产规模”且标签仍与 CoNLL-2003 相同时，要求审计专名词典。
```

## تمرینات

1. **简单。**实现 `bio_to_spans`،即 `spans_to_bio`در مقابل، در 10 جمله، تایید به بازگشت به تغییر توافق.
2. **中等。**در CoNLL-2003 انگلیسی NER 数据集上训练上述 sklearn-crfsuite CRF, استفاده `seqeval` گزارش انواع ف1 فربند، نتایج معمول حدود 84 F1
3. **困难。**در حوزه های پزشکی، قانون یا مالی تخصصی NER`distilbert-base-cased`, با اسپاسی 小模型比较――记录数据泄漏(Data leakage) چک,写下令你意外的发现――

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读( ادامه مطلب)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): کلاسیکی BiLSTM-CRF 论文。
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805): معرفی شد بعد تبدیل به استاندارد کلمه:
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities):`Doc.ents`و`Span`استفاده از انواع مواد
- [seqeval](https://github.com/chakki-works/seqeval). . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
