# 命名实体识别(नाम इकाई पहचान)

> इसे नाम से निकालना---सुनना आसान है, जब तक कि यह अमूर्त सीमाओं से नहीं मिलता,

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(प्रश्न)

Apple ने Google को अमेरिका में अपने iPhone खोज सौदे पर मुकदमा दायर किया।(Apple ने अपने अमेरिकी iPhone पर Google को Google पर मुकदमा दायर किया।(Apple ने अपने iPhone पर अमेरिकी खोज सौदे पर Google को Google पर मुकदमा दायर किया।

NER प्रत्येक संरचनात्मक निकासी (structured extraction) के आधारभूत शक्ति है।

इस वर्ग में पारंपरिक मार्ग से (नियम, नियम, एचएमएम, सीआरएफ) आधुनिक मार्ग की ओर बढ़ते हुए (BiLSTM-CRF, पुनः ट्रांसफार्मर तक) प्रत्येक चरण में पहले चरण की किसी विशेष सीमा का समाधान होता है, यह विकास मोड सही में इस वर्ग का मुख्य बिंदु है।

## 概念(कन्सेप्ट)

**BIO 标注（BIO tagging）**या BILOU 将实体提取转化为序列标注 (序列标注)`B-TYPE`(实体开始)`I-TYPE`(实体内部) या `O`(实体外部)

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

多词元实体串成链:`New B-GPE``York I-GPE``City I-GPE` BIO के मॉडल को समझना किसी भी प्रकार की अंतर से प्राप्त किया जा सकता है

架构演进如下:

- **基于规则（Rule-based）。**正则表达式加专名词典(गज़ेटर)查找──已知实体精确率高,对新实体则完全没有覆盖──
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(उत्सर्जन संभावना), तथा标签 के बीच संक्रमण概率(संक्रमण संभावना), Viterbi 解码 का उपयोग करके,标注数据上训练──
- **条件随机场（Conditional Random Field，CRF）。** HMM की तरह, लेकिन यह एक भेदभावपूर्ण मॉडल है, इसलिए यह किसी भी विशेषताओं को मिश्रित कर सकता है जैसे शब्द आकार, बड़ा लेखन, पड़ोसी शब्द, और 2026 तक, यह पारंपरिक उत्पादन प्रणाली में मुख्य शक्ति है।
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**प्रयोग तंत्रिका विशेषताएं हाथ के लक्षणों के बजाय।
- **基于 Transformer（Transformer-based）。**加词元分类头(टोकन-वर्गीकरण प्रमुख)微调 BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(यह निर्माण)

### 步骤 1:BIO 标注辅助函数(BIO टैगिंग सहायकों)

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

### 步骤 2:手工特征(हस्ते निर्मित विशेषताएं)

पारंपरिक गैर-नर्वन एनईआर के लिए, विशेषताएं महत्वपूर्ण हैं। निम्नलिखित विशेषताएं उपयोगी हैंः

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

`word_shape("iPhone")` लौटें `xXxxxx`,`word_shape("USA-2024")` लौटें `XXX-dddd`                                                                                                                                                                                                                                                              

### 步骤 3:简单的规则与词典基线(एक सरल नियम आधारित + शब्दकोश आधार)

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

生产专名词典包含从维基百科 和 DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`यह है कि क्यों सांख्यिकीय मॉडल जीत गया है।

### 步骤 4:CRF,示意而非完整实现 (CRF चरण)

 कोई संभावना सिद्धांत आधार नहीं, 50 行 कोड के साथ शून्य से पूर्णता प्राप्त करने के लिए CRF समझ में मदद नहीं कर सकता──改用 `sklearn-crfsuite`:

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

`c1``c2`अलग है L1 और L2 ठीक से किया गया है।`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`) यह संभव नहीं है कि यह उत्पन्न हो, इसलिए बिना किसी हाथ के लेखन के बंधन, सीआरएफ को बनाए रखने में सक्षम होगा।

### 步骤 5:BiLSTM-CRF 增加了什么(क्या एक BiLSTM-CRF जोड़ता है)

विशेषण परिवर्तन के लिए सीख प्राप्त करना।输入是词元嵌入(GloVe अथवा fastText) ⋅LSTM Left to Right、 Right to Left读取, will拼接后的隐藏状态送入CRF 输出层。CRF 仍负责标签序列一致性,LSTM 则用学习特征取代手工特征。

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

सीआरएफ 层使用 `torchcrf.CRF`(पिप इंस्टॉल पिटॉर्च-क्रफ) ◊ तुलनात्मक रूप से हस्तनिर्मित विशेषताएं CRF के बढ़ते माप सकते हैं, लेकिन जब तक आपके पास हजारों अंक अंक नहीं हैं, तब तक लाभ अपेक्षाकृत छोटा होगा ◊

## 实际应用(इसे उपयोग करें)

उत्पादन स्तर के एनईआर प्रदान करने के लिए एक खुली बक्से में है।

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

ध्यान दें`iPhone`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `ORG`नहीं `PRODUCT`,स्पेसी लघु मॉडल वस्तु वस्तुओं के लिए कवरेज से कम है――`en_core_web_lg`)更好,ट्रांसफॉर्मर 模型(`en_core_web_trf`) और बेहतर होना चाहिए.

उपयोग गले लगाने चेहरे 实现 आधारित BERT के NER:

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

`aggregation_strategy="simple"`इसे एक पार में मिलाकर एक पार में मिलाकर, इसे एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में मिलाकर, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार में, एक पार, एक पार में, एक पार में, एक पार, एक पार में, एक पार, एक पार में, एक पार, एक पार, एक पार में, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार, एक पार,

### 基于LLM的NER:2026 年的选择(LLM आधारित NER)

现在,零样本(零射) 和少样本(少数射) LLM NER कई क्षेत्रों में पहले से ही सूक्ष्म调模型竞争,标注稀缺时则明显更好──

- **零样本提示（Zero-shot prompting）。**LLM 提供实体类型列表和模式 (Schema) उदाहरण, JSON                                                                                                                                                                                                                                                     
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**                                                                                                                                                                                                                                                              
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**प्रत्येक बार तर्क के अनुकूलन के दौरान, छोटे से बीज से सबसे समान नमूना का परीक्षण किया जाता है, वास्तविक समय में कम नमूना सुझाव शब्द का निर्माण किया जाता है। 2026 में, तुलनात्मक रूप से स्थिर सुझाव पर, जीपीटी-4 बायोमेडिसिन एनईआर का F1 11-12% में वृद्धि हुई है।
- **按实体类型分解（Per-entity-type decomposition）。**दीर्घ दस्तावेजों के लिए, एक बार एक ही प्रकार के लिए एक ही समय में सभी प्रकार के लिए एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही समय में एक ही एक ही समय में एक ही समय में एक ही समय में एक ही एक ही समय में एक ही समय में एक ही समय में एक ही एक ही समय में एक ही एक ही समय में एक ही समय में एक ही एक ही समय में एक ही एक समय में एक ही समय में एक ही एक समय में एक ही एक ही एक समय में एक समय में एक ही एक समय में एक ही एक समय में एक ही एक समय में एक समय में एक ही एक समय में एक समय में एक ही एक समय में एक समय में एक ही एक ही एक समय में एक समय में एक ही एक समय में एक समय में एक ही एक समय में एक ही एक समय में एक समय में एक समय में एक समय में एक ही एक समय में एक समय में एक ही एक समय में एक समय में एक समय में एक ही एक समय में एक ही एक समय में एक समय में एक समय में एक समय में एक ही एक समय में एक समय में एक समय में एक समय में एक समय में एक समय में एक समय में एक समय में एक एक समय में एक समय में एक ही एक समय में एक समय में एक समय में एक समय में एक ही एक समय में एक समय में एक समय में एक समय में एक

截至2026年的生产建议:收集训练数据之前, पहले LLM 零样本基线──其F1 往往已经足够,以至于不必再微调──

### 传统 NER 仍然胜出的场景(जहां शास्त्रीय NER अभी भी जीतता है)

यहां तक कि LLM के लिए भी, निम्नलिखित परिस्थितियां पारंपरिक NER के अनुरूप हैंः

- 延迟预算小于50ms──
- वहाँ हजारों लेबल नमूने हैं, और 98% F1 के लिए आवश्यक है।
- 领域本体(ऑन्टोलॉजी)稳定,预训练 CRF या BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景(जहां यह टूट जाता है)

- **领域偏移（Domain shift）。**CoNLL में प्रशिक्षण के लिए NER का प्रयोग कानूनी अनुबंधों पर किया जाता है, प्रदर्शन विशेष नामों से भिन्न है।
- **嵌套实体（Nested entities）。**बैंक ऑफ अमेरिका टॉवर एक ही समय में ORG तथा सुविधा मानक बायो 无法表示重叠跨度, आवश्यकता嵌套 NER, यानी多轮或基于跨度的模型
- **长实体（Long entities）。**संयुक्त राज्य अमेरिका फेडरल डिपॉजिट इंश्योरेंस कॉर्पोरेशन. 词元级模型有时将它拆开.`aggregation_strategy`या बाद में संसाधित किया गया।
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**实现 `bio_to_spans`,即 `spans_to_bio`                                                                                                                                                                                                                                                              
2. **中等。**में CoNLL-2003 अंग्रेज़ी NER 数据集上训练上述 sklearn-crfsuite CRF, उपयोग `seqeval` रिपोर्ट में प्रत्येक भौतिक प्रकार F1, विशिष्ट परिणाम लगभग 84 F1 है
3. **困难。**चिकित्सा, कानून या वित्त जैसे क्षेत्रों में विशेष एनईआर आंकड़ों के संग्रह पर सूक्ष्म`distilbert-base-cased`, स्पेस से 小模型比较──记录数据泄漏──数据泄漏) जांच,写下令你意外的发现──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读( आगे पढ़ना)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): क्लासिक BiLSTM-CRF 论文──
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805):介绍了后来成为标准的词元分类模式──
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities):`Doc.ents`和 `Span`विभिन्न गुणों का प्रयोग संदर्भ
- [seqeval](https://github.com/chakki-works/seqeval): सही सूचक, हमेशा इसका उपयोग करें
