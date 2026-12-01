# 机器翻译(मशीन अनुवाद)

> 翻译为NLP研究提供了三十年的资金支持, आज भी जारी है。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(प्रश्न)

模型读取一语言的句子,生成另一语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──मैं तुम्हें मिस करता हूँ

机器翻译(机器翻译,MT) ने एनएलपी को बाध्य किया 发明编码器解码器、注意力、Transformer,最终发展出整个 LLM 范式── प्रत्येक चरण का उत्पत्ति अनुवाद质量可测量 से हुआ, जबकि मानव机差距始终难以消除──

इस कोर्स में, सीधे प्रोफेसर 2026 के लिए उपलब्ध प्रवाहः पूर्व प्रशिक्षण बहुभाषी编码器解码器(NLLB-200 या mBART) 子词分词、束搜索、BLEU और chrF 评估, तथा कुछ अभी भी उत्पादन में प्रवेश करने के लिए अप्रभावी तरीके का पता नहीं चलेगा।

## 概念(कन्सेप्ट)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT is in平行文本 (平行文本) 并行文本) 解码器──编码器按源语言分词读取输入,解码器通过交叉注意力(Cross-attention,第10 课) 编码器输出,个个子词生成目标──解码束搜索避免贪心陷,输出经反分词(Detokenization) 、再原始大小写(Detruecasing),再与参考文文比较评分──

तीन ऑपरेशन चयन वास्तविकता में एमटी गुणवत्ता को निर्धारित करने के लिए।

- **分词器（Tokenizer）。**में मिश्रित भाषा भाषा में प्रयोग पर प्रशिक्षण SentencePiece BPE。跨语言共享词表使NLLB 支持零样本语言对──
- **模型大小（Model size）。**एनएलएलबी-200 डिस्टिल 600 एम पर उपलब्ध, एनएलएलबी-200 3.3 बी प्रकाशित उत्पादन मर्मत विकल्प,54.5 बी अध्ययन पर सीमित है
- **解码（Decoding）。**सामान्य सामग्री का उपयोग करना बंधन चौड़ाई 4-5,以长度惩罚避免输出过短──需要术语一致性时使用束解码(बंद डिकोडिंग)──

```figure
seq2seq-alignment
```

## 动手实现(यह निर्माण)

### 步骤 1:调用预训练机器翻译模型(एक पूर्व प्रशिक्षित एमटी कॉल)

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

इसमें तीन महत्वपूर्ण बातें हैंः`src_lang`分词器 किस प्रकार की लेखन प्रणाली और काटने का तरीका अपनाएं,`forced_bos_token_id`告诉解码器生成哪种语言──两者都是NLLB 专有做法;mBART和M2M-100有各自约定,不能互换──

### 步骤 2:BLEU 与 chrF(BLEU और chrF)

BLEU 衡量输出与参考译文的 n 元词组重叠──采用 1-4 四种长度,取精确率的几何平均,对过短输出施加短句惩罚(Brevity penalty),分数范围为 [0, 100]── इसका उपयोग आम तौर पर, लेकिन व्याख्या करना मुश्किल है:30 BLEU 可用,40 好,50 出色, 1 से कम BLEU के अंतर शोर में आते हैं──

chrF पाईंट ग्रेड F 分数(वर्ण-स्तर F-स्कोर) ⋅ के लिए आकृति समृद्ध、BLEU 容易少算匹配的语言, यह अधिक संवेदनशील है, आमतौर पर BLEU के साथ एक रिपोर्ट ⋅

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu` यह एकजुट शब्द, विभिन्न लेखों के अनुपात को तुलनात्मक बनाता है  स्वयंचलित रूप से BLEU को प्राप्त करना गलत दिशा की आधारशिला का कारण है

### 三层评估体系,2026 年 (तीन स्तरीय मूल्यांकन पदानुक्रम)

आधुनिक एमटी  मूल्यांकन उपयोग तीन प्रकार के परस्पर सूचक, वितरण के समय कम से कम दो प्रकार के उपयोग करते हैं

- **启发式（Heuristic）**, जैसे BLEU、chrF── वेग快、 निर्भर संदर्भ、 समझाया जा सकता है, लेकिन व्याख्या परिवर्तन के प्रति संवेदनशील नहीं है, ऐतिहासिक तुलना और वापसी जांच के लिए उपयोग किया जाता है──
- **学习式（Learned）**, जैसे COMET、BLEURT、BERTScore──आर्टिफिशियल जज ट्रेनिंग पर आधारित तंत्रिका मॉडल, अनुवाद से तुलना करें
- **LLM 评审（LLM-as-judge）**, बिना संदर्भ के। सुझाव के माध्यम से बड़े मॉडल को प्रवाह, पूर्णता, भाषा, संस्कृति के अनुकूलता के लिए मूल्यांकन करें।

2026 साल में प्रयोग में आने वाली तकनीक`sacrebleu`计算 BLEU 与 chrF,`unbabel-comet`計算 COMET, पुनः प्रयोग提示驱动的 LLM 提供最终面向人的信号──信任生产数据上的指标前,先使用50-100 个人工标标样本校准每指标──

无参考指标(COMET-QE、BLEURT-QE、LLM 评审) 让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要──

### 步骤 3: उत्पादन中会出什么问题(उत्पादन में क्या टूटता है)

उपरोक्त उपलब्ध धाराओं के लगभग 80% के समय धाराओं का प्रवाह होता है, शेष 20% का उपयोग विफल रहता है।

- **幻觉（Hallucination）。**模型编制源文中没有的内容,常见于陌生领域词汇──症状是译文流,但声称源文未陈述的事实──缓解方法:
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上尤其容易出现──缓解方法:验证 `forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。**Sign up在文档 1 中译为s'inscribre,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**उदाहरण के लिए, उदाहरण के लिए, एक मॉडल का चयन करने के लिए एक आदर्श मॉडल है जो एक आदर्श मॉडल है।
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文, चूंकि源词元少于大约 5 时,长度惩罚会急剧减弱──缓解方法:

### 步骤 4: डोमेन सूक्ष्म调 (एक डोमेन के लिए ठीक-ठीक)

预训模型是通才;;法律、医学或游戏对话翻译, क्षेत्र में समकक्ष डेटा पर सूक्ष्म विनियमन के बाद लाभ मापन करने के लिए, प्रथा विशिष्ट नहीं हैः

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

 कुछ हज़ार से अधिक उच्च गुणवत्ता वाले समतल नमूनों पर कुछ सौ हज़ार से अधिक शोर वाले वेबपेजों पर नमूना निकालने पर विजय प्राप्त हुई है प्रशिक्षण डेटा गुणवत्ता उत्पादन प्रभाव को सबसे अधिक प्रभावित करने वाला कारक है

## 实际应用(इसे उपयोग करें)

2026 साल के लिए:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

2026 तक, एलएलएम कई भाषाओं के लिए विशेष एमटी मॉडल से अधिक है, विशेष रूप से जब यह भाषा सामग्री और लंबाई में देरी के अनुसार लागत और लागत पर आधारित है।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**उपयोग `nllb-200-distilled-600M`将一个五句英语段落译为法语,再译回英语──衡量往返结果与原文有多接近,应看到语义保留但选词漂移──
2. **中等。**उपयोग `fasttext lid.176`या `langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**स्व-निर्णय क्षेत्र में 5000 से अधिक भाषा सामग्री के लिए`nllb-200-distilled-600M`, में छोड़ा गया निकासी पर माप लघु调前后 BLEU;; रिपोर्ट किस प्रकार के सुधार, किस प्रकार के गिरावट

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读( आगे पढ़ना)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672):NLLB 论文──
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)क्यों ?`sacrebleu`यह ब्लू की रिपोर्ट करने का एकमात्र सही तरीका है।
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/):chrF 论文。
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation):实用微调讲解──
