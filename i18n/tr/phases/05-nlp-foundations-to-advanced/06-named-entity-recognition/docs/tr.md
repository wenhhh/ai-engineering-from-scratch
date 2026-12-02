# 命名实体识别(Adı Tanımlı Birlik)

> Bu yüzden, bu konuyu daha kolay anlayabilirsiniz.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(Problem)

Apple, ABD'deki iPhone arama anlaşması için Google'ı dava etti. Apple, ABD'deki iPhone'u hakarete çekmiş. Apple ise beş kişiye sahip: Apple, ORG, Google, ORG, iPhone, Ürün, arama anlaşması.

NER her yapısal çekimdir (Strukturlandırılmış çekim) su akımının temel gücü:简历解析、合规日志扫描、病历匿名化、搜索查询理解、聊天机器人回答的依据关联 (Grounding) 、法律合同提取──

Bu ders, geleneksel yollardan (( kurallar, HMM, CRF) modern yollara ((BiLSTM, CRF, tekrar Transformer) doğru ilerliyor.

## 概念(Konsep)

**BIO 标注（BIO tagging）**Ya da BILOU 将实体提取转化为序列标注 (sequence labeling)`B-TYPE`(实体开始)`I-TYPE`(beden içi) veya `O`(实体外部)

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

Çok sözlü bir iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç iç`New B-GPE`- Evet.`York I-GPE`- Evet.`City I-GPE`❖ BIO'nun modelini anlamak istediğiniz çaptan elde edebilirsiniz.

架构演进如下:

- **基于规则（Rule-based）。**Doğruluk: Yeni bir varlık için tamamen kapsamlı değil.
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(Emission probability),以及标签之间转移概率(Transition probability), Viterbi 解码 kullanarak,标注数据上训练──
- **条件随机场（Conditional Random Field，CRF）。**HMM'ye benzer, ancak ayırt edici bir modelin parçasıdır, bu nedenle, sözcük biçimi, büyük yazılım, yakın sözcük gibi herhangi bir özelliği karıştırılabilir. 2026 yılına kadar, bu, düşük kaynaklı bir üretim sisteminin ana gücü olmaya devam edecek.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**C.R.F.                                                                                                                                                                                                                                                            
- **基于 Transformer（Transformer-based）。**加词元分类头(Token-classification head)微调 BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(Build It)

### 步骤 1:BIO 标注辅助函数(BIO etiketleme yardımcıları)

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

### 步骤 2:手工特征(El yapımı özellikler)

Geleneksel sinir dışı NER için, özellikler önemli bir özelliktir.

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

`word_shape("iPhone")`Geri dön .`xXxxxx`- Evet .`word_shape("USA-2024")`Geri dön .`XXX-dddd`◊ büyük yazma biçimi özel isimlere çok güçlü bir ipucu etkisi vardır.

### 步骤 3:简单的规则与词典基线(Sadece kural tabanlı + sözlük tabanı)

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

Üretim Özel Ad Sözcükleri Wikipedia ve DBpedia'dan 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`Bu da bir statistiksel başarının sebebi.

### 步骤 4:CRF,示意而非完整实现 (CRF adım)

概率 teorisi temelinde, 50 行 kodu kullanarak sıfırdan tam olarak gerçekleştirmek CRF anlayışını değiştirmek için yardımcı olamıyor.`sklearn-crfsuite`- ...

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

`c1`ile`c2`分别是 L1 和 L2 正则化.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`Bu nedenle, birleştirme yapılması gerekmez.

### 步骤 5:BiLSTM-CRF 增加了什么(BiLSTM-CRF ne ekliyor)

Özellikler değiştirmek için öğrenme yoluyla elde edilmek için. Giriş sözcükler yerleştirilmek için.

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

CRF 层使用 `torchcrf.CRF`(Pip install pytorch-crf) ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊ ◊ ◊ ◊     ◊    ◊ ◊    ◊ ◊           ◊                ◊                                                                                               

## 实际应用(Use It)

Bu nedenle, bu ürünlerin üretimi için çok fazla araç kullanılabilir.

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

Dikkat et .`iPhone`Üzerine`ORG`Hayır.`PRODUCT`,spaCy 小模型对产品实体的覆盖较弱──大模型(`en_core_web_lg`)更好,Transformer 模型(`en_core_web_trf`Daha iyi olmalı.

BERT'e dayalı NER'i gerçekleştirmek için:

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

`aggregation_strategy="simple"`B-X ∈ I-X 词元合并并将连续的B-X 词元合并并 into a跨度──不设置它, get word class tag, needs to do it by itself 词元合并──

### 基于LLM的NER:2026年的选择(LLM tabanlı NER)

Şimdi,零样本(Zero-shot) 和少样本(Few-shot) LLM NER birçok alanda artık az düzenli modellerle yarışabiliyor, belirgin olarak daha iyi bir zamanıdır.

- **零样本提示（Zero-shot prompting）。**LLM'ye  提供实体类型列表和模式(Schema) örnekleri, JSON­ı çıkarmak için gerekli olan ︎­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**Bu nedenle, bu yöntemin bir diğer yönü de, biyolojik tıbbın NER doğruluğunu önemli ölçüde artırabilmesi için çok sayıda aşama yerine tek bir öneride bulunması gerekir.
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**Her düşünce düzenlenmesinde, küçük tohum etiketleme merkezi inceleme en benzer örnek, gerçek zaman inşaat daha az örnek önerme sözcüğü. 2026 yılında, daha hareketli önerme, GPT-4 生物医学 NER  F1  11-12% arttı.
- **按实体类型分解（Per-entity-type decomposition）。**Uzun dosyalarda, bir kez kullanıldığında tüm türleri çıkarılır, çağrı oranı uzunlukla artıp düşer.

2026 yılına kadar üretim önerisi: Toplama eğitim verilerine kadar önce LLM 零样本基线── F1 往往已经够用,至至至无需再微调──

### 传统 NER 仍然胜出的场景(Klasik NER hala kazanırken)

LLM bile olsa, aşağıdaki durumlar geleneksel NER'e uygundur:

- 延迟预算小于50ms──
- Binlerce etiket örneği var ve %98+ F1 gerekiyor.
- 领域本体(Ontology)稳定,预训练 CRF veya BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((Kendiye düştüğünde)

- **领域偏移（Domain shift）。**CoNLL'de eğitim gören NER'ler yasal anlaşmalara göre, performansları özel kelimelerden farklıdır.
- **嵌套实体（Nested entities）。**Bank of America Tower  Aynı zamanda ORG 和 FASILITY  standart BIO 无法表示重叠跨度,需要嵌套 NER,即多轮或基于跨度的模型──
- **长实体（Long entities）。**United States Federal Deposit Insurance Corporation. 词元级模型有时将它拆开──使用 `aggregation_strategy`Ya da son işleme.
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-ner-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。** gerçekleştirmek `bio_to_spans`,即 `spans_to_bio`Bu, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir diğer yönüyle, bir yönüyle, bir yönü, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü ile, bir yönü, bir yönü ile, bir yönü, bir yönü ile, bir yönü ile, bir yönü, bir yönü, bir yönü ile, bir.
2. **中等。**Bu nedenle, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temelinde, bu programın temel olarak, bu programın temel olarak, bu programın temelinde,`seqeval`報告各实体类型 F1, tipik sonuç 84 F1─
3. **困难。**Tıp, hukuk veya finans alanlarında özel NER verileri`distilbert-base-cased`, SpaceCy 小模型比较──记录数据泄漏──数据泄漏)

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(Daha Fazla Okumak)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360)Klasik BiLSTM-CRF 论文。
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805)Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction: Introduction is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is is
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)- ...`Doc.ents`和 `Span`Çeşitli özelliklerin pratik referansı
- [seqeval](https://github.com/chakki-works/seqeval)Doğru bir gösterge defteri, her zaman kullanıyorum.
