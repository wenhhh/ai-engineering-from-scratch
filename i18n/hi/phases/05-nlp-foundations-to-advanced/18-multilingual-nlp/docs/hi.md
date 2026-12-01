# 多语言自然语言处理 (बहुभाषी एनएलपी)

> एक मॉडल, 100 बहु भाषाएं, जिनमें से अधिकांश में कोई कार्य प्रशिक्षण डेटा नहीं है।

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(प्रश्न)

अंग्रेजी में अरबों से अधिक टैग नमूने हैं, उर्दू में केवल हजारों हैं, माइटिलि में लगभग कोई नहीं है।

बहुभाषी मॉडल कई भाषाओं में एक ही समय में एक मॉडल को प्रशिक्षित करके इस समस्या को हल करने के लिए है। साझा का कहना है कि मॉडल उच्च संसाधन भाषा में सीखी गई क्षमता को कम संसाधन भाषा में स्थानांतरित करेगा। अंग्रेजी भावनात्मक विश्लेषण में, मॉडल के साथ एक अच्छा भावनात्मक पूर्वानुमान देने के लिए एक ही समय में एक मॉडल खोला गया है।

इस वर्ग में एक निर्णय के लिए एक सरल विकल्प के साथ एक क्लासिक मॉडल का वर्णन किया गया हैः

## 概念(कन्सेप्ट)

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**बहुभाषी मॉडल सभी लक्ष्य भाषा ग्रंथों में अभ्यास के लिए उपयोग किया जाता है SentencePiece या WordPiece 分词器──词表是共享的:相同子词单元在相关语言中表示相同语素──英语和意大利语中`anti-`एक शब्द मिल जाएगा।

**共享表示（Shared Representation）。**बहुभाषी में छिपा भाषा निर्माण कार्य पर पूर्व प्रशिक्षण में Transformer, सीखेंगे कि विभिन्न भाषाओं में भाषा के निकटतम वाक्य समान छिपे हुए राज्य उत्पन्न होने चाहिए।

**零样本迁移（Zero-Shot Transfer）。**एक भाषा में (आमतौर पर अंग्रेजी में) किसी भी अन्य भाषा में संचालित होने के लिए, किसी भी अन्य भाषा में संचालित होने के लिए, एक भाषा के प्रकार का प्रभाव अधिक होता है, अंतर अधिक होता है।

**少样本微调（Few-Shot Fine-Tuning）。**加入100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%── यह बहुभाषी एनएलपी के लिए सबसे अधिक मूल्यवान एकल साधन है──

## 模型(मॉडल)

| 模型 | 年份 | 覆盖范围 | 说明 |
|-------|------|----------|-------|
| mBERT | 2018 | 104 种语言 | 在 Wikipedia 上训练。第一个实用多语言语言模型，对低资源语言较弱。 |
| XLM-R | 2019 | 100 种语言 | 在比 Wikipedia 大得多的 CommonCrawl 上训练，确立了跨语言基线。Base 为 270M，Large 为 550M。 |
| XLM-V | 2023 | 100 种语言 | 词表从 250k 扩展为 1M 词元的 XLM-R，对低资源语言更好。 |
| mT5 | 2020 | 101 种语言 | 用于多语言生成的 T5 架构。 |
| NLLB-200 | 2022 | 200 种语言 | Meta 的翻译模型，包含 55 种低资源语言。 |
| BLOOM | 2022 | 46 种自然语言 + 13 种编程语言 | 多语言训练的开放 176B LLM。 |
| Aya-23 | 2024 | 23 种语言 | Cohere 的多语言 LLM，擅长阿拉伯语、印地语和斯瓦希里语。 |

按用例选择──分类任务采用XLM-R-base 作为合理默认值即可──生成任务根据翻译或开放生成的需求选择 mT5或NLLB──LLM 风格任务可搭配 Aya-23或Claude,并明确使用多语言提示──

## 源语言选择(स्रोत भाषा निर्णय,2026 साल研究)

अधिकांश टीमों ने अंग्रेजी को एक छोटी सी भाषा के रूप में उपयोग करने का स्वीकृति दिया है।

语言相似性原始语料库规模更能预测迁移质量── स्ला夫语族目标语言 के लिए, जर्मन या रूसी भाषा आमतौर पर अंग्रेजी से बेहतर होती है; भारतीय भाषा के लिए, हिंदी भाषा आमतौर पर अंग्रेजी से बेहतर होती है──**qWALS**समानार्थीता संकेतक (२०२६, आधार पर)**LANGRANK**(Lin 等,ACL 2019) एक स्वतंत्र और पहले की विधि है, जिसमें भाषा समानता, भाषा भंडार का आकार और वंशानुक्रम शामिल है, उम्मीदवार स्रोत भाषाओं के लिए क्रमबद्ध किया जाता है।

实用规则: यदि लक्ष्य भाषा के पास उच्च संसाधनों के निकटतम प्रकार के भाषा हैं, तो पहले उस भाषा पर एक छोटा सा सा सा सा सा सा सा सा सा सा सा सा सा करने का प्रयास करें, फिर अंग्रेजी के साथ तुलना करें।

```figure
n5-crosslingual-bridge
```

## 动手实现(यह निर्माण)

### 步骤 1:零样本跨语言分类(शून्य शॉट क्रॉस-भाषा वर्गीकरण)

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

एक मॉडल, तीन भाषाएं, एक ही एपीआई── NLI डेटा प्रशिक्षण के माध्यम से XLM-R, के माध्यम से युक्त तकनीक को अच्छी तरह से वर्ग के कार्यों में स्थानांतरित किया जा सकता है──

### 步骤 2:多语言嵌入空间(बहुभाषी एम्बेडिंग स्पेस)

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

互译文在嵌入空间中距离接近,不同意义的英语句距离远远. यह कारण है कि अंतरभाषी खोज,聚类 और समानता गणना काम कर सकती है।

### 步骤 3:少样本微调策略(कुछ शॉट फाइन-ट्यूनिंग रणनीति)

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

 100500 个目标语言样本 के लिए,`num_train_epochs=5`和 `learning_rate=2e-5`यह एक स्थिर मान है। उच्च सीखने की दर से बहुभाषी को एक साथ गिरने का कारण बनता है, अंततः केवल अंग्रेजी के मॉडल को संभाल सकता है।

## 真正有效的评估(मूल्यन जो वास्तव में काम करता है)

- **在留出集上逐语言评估准确率。**न केवल汇总值 को देखो,汇总会掩盖长尾──
- **与单语言基线比较。**DATA भरे भाषाओं के लिए, शून्य प्रशिक्षण से एकल भाषा मॉडल कई भाषाओं के मॉडल से बेहतर है।
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量中差异──

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

यदि परिणामों पर ध्यान दिया जाए, तो लक्ष्य के लिए हमेशा बजट का निर्धारण किया जाए।

### 分词税:低资源语言的问题(टोकनाइजेशन टैक्स)

बहुभाषी मॉडल सभी भाषाओं को एक अलग शब्द साझा करने देता है। इस शब्द का प्रशिक्षण सामग्री अंग्रेजी, फ्रेंच, स्पेनिश, चीनी और जर्मन भाषाओं पर आधारित है। मुख्य संग्रह के बाहर की भाषाओं के लिए, तीन अतिरिक्त लागतें होती हैंः

- **词元膨胀税（Fertility Tax）。**低资源语言 प्रत्येक शब्द को अंग्रेजी में शब्दों से बहुत अधिक काटा जाता है।
- **变体恢复税（Variant Recovery Tax）。**प्रत्येक त्रुटि शब्द, परिवर्तन ध्वनि परिवर्तन, यूनिकोड, एकीकरण असंगति या बड़े लेखन परिवर्तन, सभी एम्बेडेड अंतरिक्ष में एक असंबंधित शीत प्रारंभ क्रम में बदल जाता है।
- **容量挤占税（Capacity Spillover Tax）。**पूर्व दो प्रकार की लागत उपभोग निम्न स्थान, परत गहराई और एम्बेडेड आयाम पर होती है। एक ही मॉडल वास्तविक तर्क की क्षमता को छोड़ देता है, जो उच्च संसाधन भाषा से प्राप्त क्षमता से व्यवस्थित रूप से कम है।

实际症状是: मॉडल में भारतीय भाषा में सामान्य प्रशिक्षण, हानि वक्रता सही प्रतीत होती है, मूल्यांकन उलझन भी उचित है, लेकिन उत्पादन आउटपुट में छोटी-छोटी त्रुटियां होती हैं।**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法: चयन充分覆盖目标语言的分词器,XLM-V का 1M 词元词表就是直接修复; प्रशिक्षण前在留下的目标文本上验证词元膨胀率; वास्तविक长尾 के लिए,字节级 वापसी (Byte-Level Fallback) का उपयोग करें, जैसे SentencePiece का `byte_fallback=True`या GPT-2 风格字节级 BPE, सुनिश्चित करें कि कोई भी सामग्री OOV नहीं बनती।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**अंग्रेजी, फ्रेंच, हिन्दी और अरबी भाषाओं में प्रत्येक 10 वाक्य के लिए शून्य नमूना विभाजन प्रवाह लाइन, रिपोर्ट प्रत्येक भाषा सटीकता दरों।
2. **中等。**उपयोग `paraphrase-multilingual-MiniLM-L12-v2`, लघु मिश्रित भाषा भाषा सामग्री भंडार पर निर्माण跨语言检索器──अंग्रेजी भाषा जांच, जांच किसी भी भाषा के दस्तावेज, माप recall@5──
3. **困难。**हिन्दी भाषा विभाजन के लिए, अंग्रेजी और हिन्दी भाषा के लिए स्रोत भाषा के लिए सूक्ष्म समायोजनों की तुलना में, 500 लक्ष्य भाषा नमूनों का उपयोग करके कम नमूना सूक्ष्म समायोजनों के लिए दोनों योजनाएं हैं।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读( आगे पढ़ना)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116):XLM-R 论文──
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502): खु खु खुल्ला पार भाषा प्रवास अध्ययन मार्ग के विश्लेषणात्मक निबंध
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672):NLLB-200 论文──
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):QWALS / LANGRANK 源语言选择论文──
