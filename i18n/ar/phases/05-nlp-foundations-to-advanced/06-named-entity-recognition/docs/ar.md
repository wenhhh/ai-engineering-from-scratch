# 命名实体识别(اسم الكيان التعرف)

> أنزع الاسم. أنطلق إلى السهل حتى يصل إلى الحدود المظلمة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## مشكلة (المشكلة)

أبل دعمت جوجل بسبب صفقة بحثها عن iPhone في الولايات المتحدة.(أبل عن ذلك في الولايات المتحدة iPhone 搜索交易起诉 Google。) there are five实体:Apple(ORG)  Google(ORG) 、iPhone(PRODUCT) 搜索交易(ربما算一个) 、US(GPE) ✿

NER هي كل مدة من المعلومات المختلفة (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تتميز بالصيانة) (التي تعتميز بالصيانة) (تزين) (تزين)

هذا الدرس يتراوح من الطريق التقليدي (( قواعد  HMM  CRF) إلى الطريق الحديث ((BiLSTM-CRF ، إلى المحول) 

## مفهوم (المفهوم)

**BIO 标注（BIO tagging）**أو BILOU 将实体提取转化为序列标注`B-TYPE`(实体开始)`I-TYPE`(في الواقع) أو`O`(实体外部)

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

多词元实体串成链:`New B-GPE`.`York I-GPE`.`City I-GPE`◊ فهم نموذج BIO يمكن أن تُ提取 أيّ طول

架构演进如下:

- **基于规则（Rule-based）。**正则表达式加专名词典(Gazetteer)查找──已知实体精确率高,对新实体则完全没有覆盖────
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(احتمال الانبعاثات) ، وكذلك احتمال تحويل بين العلامات(احتمال الانتقال) ، باستخدام Viterbi 解码، في تدريب على بيانات العلامات。
- **条件随机场（Conditional Random Field，CRF）。**تشبه HMM، ولكنها تنتمي إلى نموذج التمييز، وبالتالي يمكن اختلاط أي خصائص، مثل الكلمات، والكلمات، والكلمات، والكلمات، والكلمات المجاورة.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**استخدام العصبي بدلا من الخصائص اليدوية.
- **基于 Transformer（Transformer-based）。**加词元分类头(رأس تصنيف الوهم)微调 BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(بنيها)

### 步骤 1:BIO 标注辅助函数(BIO المساعدين في وضع علامات)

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

### 步骤 2:手工特征(الميزات المصنوعة يدويا)

بالنسبة إلى النظام العصبي غير التقليدي، فإن هذه الميزات هي المفتاح.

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

`word_shape("iPhone")`عودتي`xXxxxx`،`word_shape("USA-2024")`عودتي`XXX-dddd`◊ نمط الكتابة على الكلمات ذات تأثير قوي جدا

### الخطوة الثالثة: 简单的规则与词典基线(خطوط بسيطة مبنية على القواعد + قواعد القاموس)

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

生产专名词典包含从维基百科 和 DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`مع مياهها. هذا هو السبب في النصر.

### الخطوة 4: CRF,示意而非完整实现

لا يوجد أساس للاحتمالية، باستخدام 50 صف كود من الصفر كامل لتحقيق CRF لا يمكن أن تساعد على فهمها.`sklearn-crfsuite`:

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

`c1`مع`c2`分别是 L1 和 L2 正则化.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`) لا يمكن أن يظهر، وبالتالي لا حاجة إلى كتابة اليد، كرف على أن يتمكن من الحفاظ على البيولوجيات.

### الخطوة 5: BiLSTM-CRF 增加了什么(ما يضيف BiLSTM-CRF)

خصائص تغيير لتحقيق التعلم. النسخة هي كلمة داخل. النسخة: Lsms من اليسار إلى اليمين.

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

CRF 层使用 `torchcrf.CRF`(بإضافة إلى ذلك، يمكن قياس ارتفاع CRF، ولكن ما لم يكن لديك عدة آلاف من العلامات، وإلا فإن الوصول إلى النتيجة سيكون أقل من المتوقع.

## 实际应用(استعمل ذلك)

المجال المفتوحة لتقديم مستوى الإنتاج من NER.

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

انتباه`iPhone`تم تعيينها`ORG`بدلاً من ذلك`PRODUCT`،المرحلة الصغيرة على الغطاء من المنتجات الفعلية`en_core_web_lg`(更好,Transformer 模型(`en_core_web_trf`يجب أن يكون أفضل

استخدام معنى " العناق " لتحقيق " برت "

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

`aggregation_strategy="simple"`سوف تسلسل B-X、I-X 词元合并 into a跨度──不设置它,得到是词元级标签,需要自行合并──

### 基于LLM的NER:2026 年的选择(基于LLM的NER)

现在,零样本(零射) 和少样本(少数射) LLM NER في العديد من المجالات قد تمكن من معدل التنافس على النموذج، وتشير إلى ان النقص في الوقت الحالي هو أفضل بشكل واضح.

- **零样本提示（Zero-shot prompting）。**إلى LLM قدم قائمة ونموذجات كائنية الخطة) مثال، تطلب إصدار JSON‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**أن تحل المهام إلى مرشحات 提取 → 含义解释 → 判断 → 复查──多阶段而不是 مجرد نصيحة يمكن أن يزيد بشكل ملحوظ من نسبة الوصول إلى علم الأحياء الطبية، والنموذج نفسه ينطبق أيضا على مجال القانون والمالية والعلوم──
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**في كل مرة من التفكير في استخدام، من الاختبار الصغرى للنباتات الصغيرة، في الواقع بناء أقل من النموذج النموذجية. في 2026، على المقدمة، مقارنة مع النموذج الصلب، مما يجعل GPT-4 بيوماكيد NER برفع 11-12٪.
- **按实体类型分解（Per-entity-type decomposition）。**بالنسبة إلى الملفات الطويلة، يتم استئصال جميع أنواع الملفات في نفس الوقت، فإن معدل الاستئصال سوف يزداد و ينخفض مع طولها.

截至 2026 سنة من النصيحة الإنتاجية: قبل جمع بيانات التدريب، قم أولاً بتمويل الجامعة 零样本基线──.

### 传统 NER 仍然胜出的场景(حيث لا يزال NER الكلاسيكي يفوز)

حتى لو كان هناك ماجستير في العلوم، فإن الوضع التالي لا يزال ينطبق على تقليد NER:

- 延迟预算小于50ms。
- هناك آلاف العلامات، ويحتاج إلى 98٪ + F1
- 领域本体(أونتولوجيا)稳定,预训练 CRF أو BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((حيث ينهار)

- **领域偏移（Domain shift）。**في CoNLL على تدريب NER يستخدم عقد القانون، والظهور من المسميات الخاصة أيضا.
- **嵌套实体（Nested entities）。**بـ "بانك أوف أمريكا تاور"  مع ORG و FACILITY  المعيار البيولوجي  لا يمكن أن يعبر عن التعبئة عبرة، يحتاج إلى وضع NER، أي دورة أو على أساس النموذج عبرة 
- **长实体（Long entities）。**شركة التأمين على الودائع الفيدرالية في الولايات المتحدة.`aggregation_strategy`أو بعد معالجة
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。** تحقيق `bio_to_spans`,即 `spans_to_bio`في العكس من ذلك، في 10 جملة على التحقق من التحول إلى الاتفاقية.
2. **中等。**في CoNLL-2003 英语 NER 数据集上训练上述 sklearn-crfsuite CRF, استخدام `seqeval`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. **困难。**في مجال الطب والقانون أو المالية وغيرها من المجالات المخصصة لـ NER`distilbert-base-cased`, مع spaCy 小模型比较──记录数据泄漏(Data leakage)

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(تعالي القراءة)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): كلاسيكي BiLSTM-CRF 论文。
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805): تعارف أصبح لاحقاً معايير
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities):`Doc.ents`和 `Span`المعلومات المستخدمة في كل نوع من المواد
- [seqeval](https://github.com/chakki-works/seqeval): صحيح المرجع، دائما استخدامها
