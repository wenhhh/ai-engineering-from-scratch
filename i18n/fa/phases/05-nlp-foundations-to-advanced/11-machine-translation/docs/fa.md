# 机器翻译(ترجمات ماشین)

> 翻译为NLP研究提供了三十年的资金支持,今天仍在继续──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(مشکل)

模型读取一语句,生成另一种语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──我错过你 在法语中是tu me manques,字面意思是你对我有缺点──任何单词对齐都应付不了──

机器翻译(机器翻译,MT) مجبور کردن NLP 发明编码器解码器、注意力、Transformer,最终发展出整个 LLM 范式──每次进步都源于翻译质量可测量,而人机差距始终难以消除──

本课不讲历史,直接教授 2026 年的可用流水线:预训练多语言编码器解码器(NLLB-200 یا mBART) 、子词分词、束搜索、BLEU与 chrF 评估,以及少数仍未发现就进入生产失效方式──

## مفهوم

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT 是在平行文本 (平行文本) 并文) 上训练的变压器 编码器解码器。编码器按源语言分词读取输入,解码器通过交叉注意力(تباه,第10课) با استفاده از编码器输出,个个子词生成目标──解码束搜索避免贪心陷,输出经反分词(Detokenization)、再原始大小写(Detruecasing),再与参考文文文比较评分──

سه گزینه برای تعیین کیفیت MT در واقع وجود دارد:

- **分词器（Tokenizer）。**در ترکیب زبان های زبان زبان آموزش شده است SentencePiece BPE。跨语言共享词表使NLLB 支持零样本语言对。
- **模型大小（Model size）。**NLLB-200 600M قابل اجرا در لپ تاپ های کامپیوتری,NLLB-200 3.3B
- **解码（Decoding）。**                                                                                                                                                                                                                                                              

```figure
seq2seq-alignment
```

## 动手实现(بنیادش کنید)

### 步骤 1:调用预训练机器翻译模型(یک تماس MT پیش از آموزش)

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

model_id = "facebook/nllb-200-distilled-600M"
tok = AutoTokenizer.from_pretrained(model_id, src_lang="eng_Latn")
model = AutoModelForSeq2SeqLM.from_pretrained(model_id)

src = "The cats are running."
inputs = tok(src, return_tensors="pt")

out = model.generate(
    **inputs,
    forced_bos_token_id=tok.convert_tokens_to_ids("fra_Latn"),
    num_beams=5,
    length_penalty=1.0,
    max_new_tokens=64,
)
print(tok.batch_decode(out, skip_special_tokens=True)[0])
```

```text
Les chats courent.
```

سه نکته مهم هست:`src_lang`به من بگو که چه نوع سیستم و روش نوشتن را انتخاب کنم`forced_bos_token_id`告诉解码器生成哪种语言──两者都是NLLB 专有做法;mBART و M2M-100 دارای تنظیمات جداگانه ای هستند، نمی توانند با یکدیگر تبادل کنند──

### 步骤 2:BLEU 与 chrF(BLEU و chrF)

BLEU 衡量输出与参考译文的 n 元词组重叠──采用 1-4 四种长度,取精确率的几何平均,对过短输出施加短句惩罚(Brevity penalty),分数范围为 [0, 100]──

chrF  اندازه گیری حروف درجه F 分数(F-score سطح شخصیت) ⋅ برای شکل غنی、BLEU 容易少算匹配的语言,它更敏感,通常与BLEU 一起报告──

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 三层评估体系,2026年 ((هیرارژی ارزیابی سه مرحله ای)

现代 MT 评估 استفاده از سه دسته از شاخص های متقابل، حداقل دو دسته از شاخص های متقابل را در زمان تحویل استفاده می کند.

- **启发式（Heuristic）**, مانند BLEU、chrF── سرعت سریع、 وابسته به مرجع、 قابل توضیح است، اما برای تفسیر تغییر نوشته حساس نیست، برای مقایسه تاریخی و بازپسین تستها٬
- **学习式（Learned）**از سال 2023، ارتباط ارتباط قوی ترین مطالعه COMET با MT با مطالعات است؛ تا سال 2026، این امر به عنوان یک انتخاب استاندارد تولید در زمان مهم بودن کیفیت تبدیل شده است.
- **LLM 评审（LLM-as-judge）**در مورد بررسی های GPT-4، حدود 80 درصد از موارد با قضاوت های مصنوعی مطابقت دارد. برای استفاده از محتوای باز در متن بدون مرجع ترجمه شده است.

سال ۲۰۲۶:`sacrebleu`计算 BLEU و chrF`unbabel-comet`计算 COMET,再用提示驱动的 LLM 提供最终面向人的信号――信任生产数据上的指标前,先用50-100个工标样本校准每个指标――

无参考指标(COMET-QE、BLEURT-QE、LLM 评审)让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要――

### مرحله 3: تولید در حال انجام

در حدود 80 درصد از موارد زیر، 20 درصد باقی مانده از نظر عملی ناموفق است.

- **幻觉（Hallucination）。**模型编制源文中没有内容,常见于陌生领域词汇──症状是译文流,却声称源文未陈述的事实──缓解方法:对领域术语做约束解码,受监管内容人工审核,监管远长于输入输出──
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上特别容易出现.`forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。** ثبت نام کنید在文档 1 中译为s'inscribre,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解方法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**از جمله: از طریق آموزش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش، از طریق آموزش و پرورش و آموزش و پرورش، از طریق آموزش و پرورش و آموزش و پرورش و پرورش و آموزش و پرورش و پرورش و پرورش و آموزش و پرورش و پرورش و پرورش و آموزش و پرورش و پرورش و پرورش.
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文,因为源词元少于约5个时,长度惩罚会急剧减弱――缓解方法:设置与源长率比例的硬性最大长度――

### 步骤 4: حوزه微调(تحرک خوب برای یک دامنه)

预训模型是通才;;法律、医学或游戏对话翻译, در زمینه های معمولی داده ها، استفاده از نتایج قابل اندازه گیری، خاص نیست:

```python
from transformers import Trainer, TrainingArguments
from datasets import Dataset

pairs = [
    {"src": "The defendant pleaded guilty.", "tgt": "L'accusé a plaidé coupable."},
]

ds = Dataset.from_list(pairs)


def preprocess(ex):
    return tok(
        ex["src"],
        text_target=ex["tgt"],
        truncation=True,
        max_length=128,
        padding="max_length",
    )


ds = ds.map(preprocess, remove_columns=["src", "tgt"])

args = TrainingArguments(output_dir="out", per_device_train_batch_size=4, num_train_epochs=3, learning_rate=3e-5)
Trainer(model=model, args=args, train_dataset=ds).train()
```

چند هزار نمونه با کیفیت بالا از چندصد هزار نمونه با صدای بالا استفاده می شود.

## 实际应用(استفاده کنید)

2026 سال机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

تا سال 2026، LLM در برخی از زبان ها از مدل MT تخصصی فراتر رفته است، به ویژه در یادگیری محتوای زبان و长上下文―― قیمت ها بر اساس هزینه و تاخیر هزینه های کلمه است.

## 交付成果(باده اش)

保存为 `outputs/skill-mt-evaluator.md`:

```markdown
---
name: mt-evaluator
description: 评估机器翻译（Machine translation）输出是否可以交付。
version: 1.0.0
phase: 5
lesson: 11
tags: [nlp, translation, evaluation]
---

给定源文本和候选译文，输出：

1. 自动评分估计：预期的 BLEU 与 chrF 范围，说明是否有参考译文。
2. 五项可人工核验的清单：（a）保留内容、没有幻觉；（b）语言正确；（c）语域及正式程度匹配；（d）提供词汇表时术语与其一致；（e）没有截断或长度激增。
3. 一个领域专用检查点。例如法律：命名实体和法条引用；医学：药名和剂量；UI：占位变量 `{name}`。
4. 置信标记：“Ship”（交付）/“Ship with review”（审核后交付）/“Do not ship”（不交付），与步骤 2 发现的问题严重性对应。

未检查输出语言 ID 时拒绝交付译文。没有参考译文时拒绝评估，除非用户明确选择无参考评分（COMET-QE、BLEURT-QE）。指出超过 1000 词元的内容可能需要分块翻译。
```

## تمرینات

1. **简单。**استفاده کن`nllb-200-distilled-600M`将一个五句英语段落译为法语,再译回英语――衡量往返结果与原文有多接近,应看到语义保留但选词漂移――
2. **中等。**استفاده کنید`fasttext lid.176`یا`langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**در حوزه های خود انتخاب 5000 تا`nllb-200-distilled-600M`, در ترک کردن در جمع اندازه گیری کمی                                                                                                                                                                                                                                                           

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读( ادامه مطلب)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672):NLLB 论文。
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)چرا؟`sacrebleu`تنها راه درست گزارش BLEU بود.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/):chrF 论文。
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation):实用微调讲解
