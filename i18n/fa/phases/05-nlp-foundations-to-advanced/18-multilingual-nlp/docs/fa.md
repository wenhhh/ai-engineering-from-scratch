# 多语言自然语言处理 (نایل پی چند زبانی)

> یک مدل، ۱۰۰ زبان، بسیاری از آنها بدون آموزش وظایف هستند.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(مشکل)

انگلیسی دارای میلیارد ها نمونه از نشانه ها است، اردو فقط هزاران زبان است، زبان های انگلیسی تقریباً وجود ندارد. هر گونه سیستم عملی NLP برای کاربران جهانی، باید در زمان کمبود وظایف، به زبان های طولانی از داده های آموزش تخصصی اجرا شود.

مدل چند زبانی در زمان آموزش یک مدل برای حل این مشکل در چند زبان است. اشتراک نشان می دهد که اجازه می دهد که مدل توانایی یادگیری زبان های بالا را به زبان های پایین منتقل کند. بعد از تجزیه و تحلیل احساسات انگلیسی، مدل باز با استفاده از آن می تواند پیش بینی عاطفی نسبتا خوبی را در زبان اردو ارائه دهد. این یک نمونه از انتقال بین زبانی است.

این درس نشان می دهد که در این میان وزن٬ مدل های کلاسیک، و همچنین یک تصمیم گیری به راحتی اشتباه می شود: انتخاب زبان های اصلی مهاجرت.

## مفهوم

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**مدل چند زبانی استفاده می شود در تمام متن زبان هدف آموزش شده SentencePiece یا WordPiece 分词器──词表是共享的:相同子词单元在相关语言中表示相同语素──英语和意大利语中`anti-`میخوام یه کلمه رو بگیرم

**共享表示（Shared Representation）。**در چند زبان های پنهان زبان ساخت و ساز وظیفه پیش آموزش ترانسفورمتر، می آموزد که جمله های نزدیک در زبان های مختلف باید به صورت مشابه در حال پنهان باشند.

**零样本迁移（Zero-Shot Transfer）。**در یک زبان (معمولا به انگلیسی) ، در حال اجرا در هر زبان دیگری که از آن پشتیبانی می شود، استفاده از برچسب های زبان مورد نیاز نیست.

**少样本微调（Few-Shot Fine-Tuning）。**加入 100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%――这是多语言NLP中性价格最高的单项手段――

## مدل ها

| 模型 | 年份 | 覆盖范围 | 说明 |
|-------|------|----------|-------|
| mBERT | 2018 | 104 种语言 | 在 Wikipedia 上训练。第一个实用多语言语言模型，对低资源语言较弱。 |
| XLM-R | 2019 | 100 种语言 | 在比 Wikipedia 大得多的 CommonCrawl 上训练，确立了跨语言基线。Base 为 270M，Large 为 550M。 |
| XLM-V | 2023 | 100 种语言 | 词表从 250k 扩展为 1M 词元的 XLM-R，对低资源语言更好。 |
| mT5 | 2020 | 101 种语言 | 用于多语言生成的 T5 架构。 |
| NLLB-200 | 2022 | 200 种语言 | Meta 的翻译模型，包含 55 种低资源语言。 |
| BLOOM | 2022 | 46 种自然语言 + 13 种编程语言 | 多语言训练的开放 176B LLM。 |
| Aya-23 | 2024 | 23 种语言 | Cohere 的多语言 LLM，擅长阿拉伯语、印地语和斯瓦希里语。 |

按用例选择──分类任务采用 XLM-R-base 作为合理默认值即可──生成任务根据翻译或开放生成的需求选择 mT5 或 NLLB──LLM 风格任务可搭配 Aya-23 或 Claude,并明确使用多语言提示──

## 源语言选择(قرار زبان منبع,2026年研究)

بسیاری از گروه ها به طور معمول از انگلیسی به عنوان یک زبان کوچک استفاده می کنند.

语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相比 语言相似性 语言相比 语言相比 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 **qWALS**مشابه性指标 (→2026) ، بر اساس ویژگی های 世界语言结构地图集 (→2026) ، به طور متوسط خواهد شد.**LANGRANK**(Lin 等,ACL 2019) یک روش مستقل و زودتر از آن است که با ترکیب شباهت زبان، حجم و نسبات زبان، برای ترتیب دادن به زبان های منبع کاندیدایی استفاده می شود.

قوانین عملی: اگر زبان هدف وجود دارد نوع نزدیک به منابع بالا از زبان های خود را، اول سعی در آن زبان، دوباره با انگلیسی مقایسه.

```figure
n5-crosslingual-bridge
```

## 动手实现(بنیادش کنید)

### 步骤 1:零样本跨语言分类(صفر-شوت طبقه بندی میان زبانی)

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

tok = AutoTokenizer.from_pretrained("joeddav/xlm-roberta-large-xnli")
model = AutoModelForSequenceClassification.from_pretrained("joeddav/xlm-roberta-large-xnli")


def classify(text, candidate_labels, hypothesis_template="This text is about {}."):
    scores = {}
    for label in candidate_labels:
        hypothesis = hypothesis_template.format(label)
        inputs = tok(text, hypothesis, return_tensors="pt", truncation=True)
        with torch.no_grad():
            logits = model(**inputs).logits[0]
        entail_score = torch.softmax(logits, dim=-1)[2].item()
        scores[label] = entail_score
    return dict(sorted(scores.items(), key=lambda x: -x[1]))


print(classify("I love this product!", ["positive", "negative", "neutral"]))
print(classify("मुझे यह उत्पाद पसंद है!", ["positive", "negative", "neutral"]))
print(classify("J'adore ce produit !", ["positive", "negative", "neutral"]))
```

یک مدل، سه زبان، همان API٬ از طریق آموزش داده های NLI XLM-R، از طریق مهارت های حاوی می توان به خوبی به بخش وظایف منتقل شد٬

### 步骤 2:多语言嵌入空间 (متعدد زبان ها جای نصب)

```python
from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")

pairs = [
    ("The cat is sleeping.", "Le chat dort."),
    ("The cat is sleeping.", "El gato está durmiendo."),
    ("The cat is sleeping.", "Die Katze schläft."),
    ("The cat is sleeping.", "The dog is barking."),
]

for eng, other in pairs:
    emb_eng = model.encode([eng], normalize_embeddings=True)[0]
    emb_other = model.encode([other], normalize_embeddings=True)[0]
    sim = float(np.dot(emb_eng, emb_other))
    print(f"  {eng!r} <-> {other!r}: cos={sim:.3f}")
```

互译文本在嵌入空间中距离接近,不同意义的英语句子距离远远.

### 步骤 3:少样本微调策略(فقط شوت استراتژی تنظیم دقیق)

```python
from transformers import TrainingArguments, Trainer
from datasets import Dataset


def few_shot_finetune(base_model, base_tokenizer, examples):
    ds = Dataset.from_list(examples)

    def tokenize_fn(ex):
        out = base_tokenizer(ex["text"], truncation=True, max_length=128)
        out["labels"] = ex["label"]
        return out

    ds = ds.map(tokenize_fn)
    args = TrainingArguments(
        output_dir="out",
        per_device_train_batch_size=8,
        num_train_epochs=5,
        learning_rate=2e-5,
        save_strategy="no",
    )
    trainer = Trainer(model=base_model, args=args, train_dataset=ds)
    trainer.train()
    return base_model
```

برای 100 تا 500 زبان هدف`num_train_epochs=5`و`learning_rate=2e-5`ارزش استاندارد است. نرخ یادگیری بالاتر منجر به سقوط چند زبان می شود و در نهایت تنها می توان با مدل انگلیسی کار کرد.

## واقعاً معتبر است ارزیابی کنید

- **在留出集上逐语言评估准确率。**فقط به ارزش汇总 نگاه نکن،汇总会掩盖长尾――
- **与单语言基线比较。**برای زبان های پر از داده، مدل یک زبان از آموزش صفر گاهی بهتر از مدل چند زبان است.
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量其中差距──

## 实际应用(استفاده کنید)

سال 2026:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

اگر به نتایج توجه کنیم، همیشه برای هدف زبان، بودجه ی پیش بینی شده و صرفاً ذخیره شده است.

### 分词税:低资源语言问题( مالیات بر توکنیزاسیون)

مدل چند زبان باعث می شود که همه زبان ها یک ابزار مشترک باشند. این ابزار آموزش زبان انگلیسی، فرانسوی، اسپانیایی، چینی و آلمانی است. برای زبان های خارج از مجموعه اصلی، سه هزینه اضافی بر روی هم می آید:

- **词元膨胀税（Fertility Tax）。**低资源语言每词会被切断远远超过英语的词语――一句印地语可能需要等义英语句 35倍的词语,消耗相应倍数的下文窗口、训练效率和延迟――
- **变体恢复税（Variant Recovery Tax）。**هر خطا، تغییر صوتی متغیر، یونیکوڈ به یکپارچه سازی عدم توافق یا تغییر کوچک در نوشتن تبدیل می شود به یک سری شروع سرد بی ربط در فضای داخلی.
- **容量挤占税（Capacity Spillover Tax）。**دو نوع هزینه مصرف در موقعیت زیر، عمق لایه و ابعاد ورودی است.

症状 واقعی این است: مدل در زبان هندی تمرین طبیعی، خم خستگی به نظر درست، ارزیابی مشکوک بودن نیز منطقی است، اما تولید و تولید وجود دارد خطا های کوچک.**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法: انتخاب充分覆盖目标语言的分词器,XLM-V 1M 词元词表就是直接修复; آموزش پیش در مانده در متن هدف; برای واقعی长尾 书写系统,使用字节级回退(Byte-Level Fallback),例如 SentencePiece 的 `byte_fallback=True`یا GPT-2 风格字节级 BPE، اطمینان حاصل کنید که هر چیزی که در آن وجود دارد، OOV نمی شود.

## 交付成果(باده اش)

保存为 `outputs/skill-multilingual-picker.md`:

```markdown
---
name: multilingual-picker
description: 为多语言 NLP 任务选择源语言、目标模型和评估计划。
version: 1.0.0
phase: 5
lesson: 18
tags: [nlp, multilingual, cross-lingual]
---

给定需求（目标语言、任务类型、每种语言可用的标注数据），输出：

1. 微调源语言（Source Language）。默认英语；如果目标语言存在类型接近的高资源语言，检查 LANGRANK 或 qWALS。
2. 基础模型（Base Model）。XLM-R 用于分类，mT5 用于生成，NLLB 用于翻译，Aya-23 用于生成式 LLM。
3. 少样本预算（Few-Shot Budget）。有条件时从 100–500 个目标语言样本开始，只有标注不可行时才采用零样本。
4. 评估计划（Evaluation Plan）。逐语言准确率而非汇总值、跨语言一致性、非拉丁文字的实体级 F1。

没有逐语言评估就拒绝上线多语言模型，汇总指标会掩盖长尾失败。对于分词覆盖率较低的书写系统，例如阿姆哈拉语、提格雷尼亚语和许多非洲语言，指出需要支持字节回退的模型，例如设置 byte_fallback=True 的 SentencePiece，或类似 GPT-2 的字节级分词器。
```

## تمرینات

1. **简单。**برای هر 10 جمله از انگلیسی، فرانسوی، هندی و عربی، گزارش دقیق بودن هر زبان را ببینید.
2. **中等。**استفاده کنید`paraphrase-multilingual-MiniLM-L12-v2`, در کتابخانه ی کوچک مخلوط زبان های زبان ساخت跨语言检索器.
3. **困难。**برای بخش بندی زبان هندی، مقایسه با زبان های منبع انگلیسی و هندی. هر دو برنامه از 500 نمونه زبان هدف برای انجام نمونه های کوچک استفاده می کنند. گزارش کدام زبان منبع منجر به دقت بیشتر زبان هندی و همچنین افزایش میزان آن می شود. این آزمایش کوچک نظریه LANGRANK است.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读( ادامه مطلب)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116):XLM-R 论文。
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502):Open across language migration studi route's analytical paper:تحقیقات راه حل مهاجرت زبان های مختلف
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672):NLLB-200 论文。
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):QWALS / LANGRANK 源语言选择论文。
