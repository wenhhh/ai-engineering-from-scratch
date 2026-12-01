# 机器翻译(ترجمة آلة)

> 翻译为NLP研究提供了三十年的资金支持,如今仍在继续──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## مشكلة (المشكلة)

模型读取一语句的句子,生成另一种语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──我错过你 在法语中是tu me manques,字面意思是你对我有缺点──任何单词对齐都应付不了──

机器翻译(机器翻译,MT) إجبار النفط النووي 发明编码器解码器、注意力、Transformer,最终发展出整个 LLM 范式── كل خطوة تمتد عن ترجمة质量可测量,而人机差距始终难消除──

本课不讲历史,直接教授 2026 年的可用流水线:预训练多语言编码器解码器(NLLB-200 أو mBART) 、子词分词、束搜索、BLEU与 chrF 评估,以及少数仍会未发现就进入生产失效方式──

## مفهوم (المفهوم)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT 是在平行文本 ([[نص متوازي) 上练的变压器 编码器解码器』.编码器按源语言分词读取输入,解码器通过交叉注意力(Cross-attention,第 10 课) باستخدام编码器输出,逐个子词生成目标──解码用束搜索避免贪心陷,输出经反分词(Detokenization)、再原始大小写(Detruecasing),再与参考文文比较评分──

ثلاث عمليات اختيار تحديد م.ت.

- **分词器（Tokenizer）。**في لغات مختلطة تعليمي على تعليميات الحرفاتBPE。 عبر اللغة مشاركة الكلمات表 يجعل NLLB 支持零样本语言对──
- **模型大小（Model size）。**NLLB-200 مستقطب 600M قابل للتشغيل على الكمبيوتر المحمول،NLLB-200 3.3B هو إصدار الإنتاج المتفق عليه،54.5B هو البحث على الحد الأقصى.
- **解码（Decoding）。**المحتويات المستخدمة لـ 4-5، إلى حد ما تعديل لتجنب الناتج عن طريق قصيرة.

```figure
seq2seq-alignment
```

## 动手实现(بنيها)

### 步骤 1:调用预训练机器翻译模型(مكالمة MT المتدربة مسبقاً)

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

هناك ثلاثة نقاط مهمة:`src_lang`أخبرني عن طريقة كتابة الكلمات`forced_bos_token_id`أخبرون المشفرين أنشأ أي لغات.

### 步骤 2:BLEU 与 chrF(BLEU و chrF)

BLEU قياس الناتج مع المرجحات تعدد ∙ استخدام 1-4 أرباع طولات، تأخذ معدل تحديد من المعدلات الجوهرية، مقابل الناتج المقصودة施加短句惩罚(عقوبة السرعة) ، حدة الحد هو [0, 100] ∙ استخدامها بشكل عام، ولكن من الصعب تفسير 30 BLEU هو可用، 40 هو好، 50 هو出色، أقل من 1 BLEU الاختلافات تنتمي إلى الضوضاء‬

chrF قياس الكتب ف ف 分数(معدل F على مستوى الشخصيات)。 بالنسبة إلى صيغة الغنية、BLEU 容易少算匹配的语言,它更敏感,通常与BLEU 一起报告──

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu`                                                                                                                                                                                                                                                              

### 三层评估体系,2026 年 ((هيئرية التقييم الثلاثي المستويات)

现代 MT 评估 استخدام ثلاث فئات من مؤشرات التكامل، على الأقل استخدام فئات اثنتين في التسليم.

- **启发式（Heuristic）**مثل BLEU、chrF── سرعت快、 تعتمد على المرجح、 يمكن تفسيرها، ولكن لا تحسّن للتغييرات في التفسير، لاستخدامها في مقارنة التاريخ والتحقق من العودة‬
- **学习式（Learned）**، مثل COMET、BLEURT、BERTScore‬، على أساس نموذج عصبي تدريب الحكم الإصطناعي، مقارنة الترجمة مع المصدرات‬، والمقارنة مع التشابه في الترجمة.
- **LLM 评审（LLM-as-judge）**، لا حاجة إلى المراجعة. من خلال اقتراحات جعل النموذج الكبير على التدفقات، والكمالية، والطريقة، والثقافة مناسبة لتقييمات. عندما يتم تصميم المعايير بشكل جيد، فإن 80% من حالات مراجعة GPT-4 تتفق مع الحكم الإصطناعي.

2026 سنة实用技术:`sacrebleu`计算 BLEU 与 chrF`unbabel-comet`计算 COMET,再用提示驱动的 LLM 提供最终面向人的信号──信任生产数据上的指标前,先用50-100 个人工标样本校准每个指标──

无参考指标(COMET-QE、BLEURT-QE、LLM 评审)让你无需参考译文即可评估翻译,对缺少参考译文长尾语言对特别重要──

### الخطوة الثالثة:

ما يلي: "الـ"مـنـفـر"

- **幻觉（Hallucination）。**模型编编译源文中没有内容,常见于陌生领域词汇──症状是译文流,但声称源文未陈述的事实──缓解方法: 限制解码对领域术语,受监管内容人工审核,监管远长于输入输出──
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上特别容易出现──缓解方法:验证 `forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。**اسجل  في文档 1 中译为s'inscribre,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**مثل اللغة الفرنسية tu مع vous、日语敬语等级── نموذج اختيار التدريبات في أشكال أكثر شيوعا، للمحتوى المرئي للعملاء عادة ما لا يناسبها──缓解方法:
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文,因为源词元少于大约5个时,长度惩罚会急剧减弱──缓解方法:设置与源长相比例的硬性最大长度──

### 步骤 4: مجال التنسيق

预训模型是通才;;法律、医学或游戏对话翻译, في مجال المعلومات المتوازية على التغييرات التدريبية، الممارسة ليست مميزة:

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

 عدة آلاف على عينة عالية الجودة على الصفحة الموازية فازت بضع ملايين على الصفحة المضادة للضوضاء ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 实际应用(استعمل ذلك)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

截至 2026، تمت تجاوز الـLLM في عدة لغات على النموذج المخصص لـMT، وخاصة في مجال تعلم المحتوى والمدة على النص.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**استخدام`nllb-200-distilled-600M`将一个五句英语段落译为法语,再译回英语──衡量往返结果与原文有多接近,应看到语义保留但选词漂移──
2. **中等。**استخدام `fasttext lid.176`أو`langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**في مجال الانتخابات الذاتية 5000 على المواد`nllb-200-distilled-600M`, في تركيب المجموعة على قياسات التغيرات التالية BLEU;; تقرير ما هي التطورات، ما هي التدهورات

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(تعالي القراءة)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672):NLLB 论文。
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)لماذا ؟`sacrebleu`هو الطريقة الصحيحة الوحيدة لتقرير BLEU
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/):chrF 论文。
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation):实用微调讲解。
