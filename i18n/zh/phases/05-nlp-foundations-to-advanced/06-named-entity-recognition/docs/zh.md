# 命名实体识别(名称实体识别)

> 让名字提取出来.听起来很容易,直到遇到模糊边界.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题问题问题

果诉谷歌关于其在美国的iPhone搜索交易起诉谷歌.(果就其在美国的iPhone搜索交易起诉谷歌.

简历解析、合规日志扫描、病历匿名化、搜索查询理解、聊天机器人回答的依据关联 (基层) 、法律合同提取──你不一定会看到它,但总是依赖它──

本课从传统路线 (规则,HMM,CRF) 走向现代路线 (BiLSTM-CRF,再到变压器) .

## 概念:概念

**BIO 标注（BIO tagging）**或 BILOU 将实体提取转化为序列标记 (序列标记) 问题──给每个词元标记`B-TYPE`现在,我还在做什么?`I-TYPE`实体内部`O`没有任何其他方法.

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

多词元实体串成链:`New B-GPE`,我知道.`York I-GPE`,我知道.`City I-GPE`△理解BIO的模型可以提取任意跨度 (跨度) △

架构演进如下:

- **基于规则（Rule-based）。**正则表达式加专名词典(Gazetteer)查找──已知实体精确率高,对新实体则完全没有覆盖────────────────────────────────────────────────────────────────────────────────────────
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率 (射概率),以及标签之间的转移概率 (转概率),使用Viterbi解码,在标注数据上训练――
- **条件随机场（Conditional Random Field，CRF）。**类似于HMM,但属于判别式 (差别式) 模型,因此可混合任意特征,如词形,大小写,近词――到2026年,它仍然是传统生产系统的主力――
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**用神经特征代替手工特征――LSTM 从两个方向读句,顶部CRF层约束标签序列一致性――
- **基于 Transformer（Transformer-based）。**加词元分类头 (加词元分类头) 微调BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(建立它)

### 步骤1:BIO标注辅助函数(BIO标签助手)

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

### 步骤 2:手工特征(手工特征)

对于传统非神经NER而言,特征是关键.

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

`word_shape("iPhone")`返回`xXxxxx`没有任何`word_shape("USA-2024")`返回`XXX-dddd`小写作模式对专名词具有很强的提示作用

### 步骤3:简单的规则与词典基线(一个简单的基于规则的词典基础)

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

生产专名词典包含来自维基百科和DBpedia 抓取的数百万条词条,覆盖不错,但消歧很差,例如区分公司 `Apple`这就是统计模型的胜利原因.

### 步骤4:CRF,示意而非完整实现

没有概率论基础,使用50行代码从零完整实现CRF不能帮助理解.`sklearn-crfsuite`其他:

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

`c1`与`c2`分别是L1和L2 正则化.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接`I-ORG`生物的存在是不可能的,因此不需要手写束,CRF就能维持生物的存在.

### 步骤5:BiLSTM-CRF 增加了什么(什么一个BiLSTM-CRF添加)

输入是词元嵌入(GloVe或快Text) ――LSTM 从左向右、从右向左读取,将拼音后的隐藏状态送入CRF 输出层。CRF 仍然负责标签序列一致性,LSTM则使用学习特征取代手工特征。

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

 CRF 层使用`torchcrf.CRF`由于光的光,光的光也会光.

## 实际应用 (使用它)

开箱即用地提供生产级 NER.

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

注意`iPhone`被标为`ORG`而不是`PRODUCT`空间小模型对产品实体的覆盖较弱――大模型`en_core_web_lg`更好,变压器模型`en_core_web_trf`现在还要做得更好.

用拥抱面孔实现基于BERT的NER:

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

`aggregation_strategy="simple"`将连续的B-X、I-X 词元合并成一个跨度──不设置它,得到的是词元级标签,需要自行合并──

### 基于LLM的NER:2026年的选择

现在,零样本 (零射) 和少样本 (少射) LLM NER 在许多领域已经能与微调模型竞争,标注稀缺时则明显更好――

- **零样本提示（Zero-shot prompting）。**提供实体类型列表和模式的示例,要求输出JSON──开箱可用,在新领域准确率中等──
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**将任务拆为候选提取 → 含义解释 → 判断 → 复查――多阶段而不是单一提示可以显著提高生物医学的NER准确率,同样的模式也适用于法律,金融和科学领域――
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**实际构建较少样本提示词. 在2026年基准上,相较静态提示,使GPT-4生物医学NER的F1提高了11-12%.
- **按实体类型分解（Per-entity-type decomposition）。**对于长档案,一次调用同时提取所有类型,召集率随着长度的增加而下降.

截至2026年,生产建议:收集训练数据之前,先做LLM零样本基线――其F1往往已经足够,以至于不必再微调――

### 传统NER 仍然胜出的场景(古典NER仍然在胜利的地方)

即使有LLM,以下情况仍然适应传统的NER:

- 延迟预算小于50ms.
- 需要98%的F1+
- 领域本体(奥托罗)稳定,预训练CRF或BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 (在它崩的地方)

- **领域偏移（Domain shift）。**在CNLL上训练的NER 用法律合同,表现比专名词典还差.应在你的领域调微.
- **嵌套实体（Nested entities）。**美国银行塔同时是ORG和便利性.标准BIO不能表示重叠跨度,需要嵌套NER,即多轮或基于跨度的模型.
- **长实体（Long entities）。**美国联邦存款保险公司. 词元级模型有时会拆开. 使用`aggregation_strategy`或后处理.
- **稀疏类型（Sparse types）。**医学 NER 标签如Drug_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(发送它)

保存为`outputs/skill-ner-picker.md`其他:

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

## 练习(练习)

1. **简单。**实现`bio_to_spans`其他`spans_to_bio`逆操作,在10个句子上验证往返转换一致性.
2. **中等。**在 2003 年的 NER 数据集上训练上述 sklearn-crfsuite CRF,使用 `seqeval`报告各实体类型F1,典型结果约为84个F1──
3. **困难。**在医学,法律或金融等领域专业的NER数据集上调`distilbert-base-cased`记录数据泄漏 (数据泄漏) 检查,写下令你意外发现.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(进一步阅读)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360)经典 BiLSTM-CRF论文
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805)介绍了后来成为标准的词元分类模式.
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)其他:`Doc.ents`和 `Span`其他类型的实用参考.
- [seqeval](https://github.com/chakki-works/seqeval)现在,我一直在使用它.
