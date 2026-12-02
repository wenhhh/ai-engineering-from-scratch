# 命名实体识别(Tình thức nhận dạng tên của thực thể)

> Hãy lấy tên ra. Hãy nghe nó dễ dàng, cho đến khi gặp mờ giới hạn.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(Vấn đề)

Apple kiện Google về thỏa thuận tìm kiếm iPhone của mình ở Mỹ.(Apple 就其在美国的iPhone 搜索交易起诉 Google。) Có năm thực thể:Apple(ORG)  Google(ORG) 、iPhone(PRODUCT)  tìm kiếm thỏa thuận(也许算一个) 、US(GPE) 

NER là cơ sở chính của mỗi dòng nước (structured extraction) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng theo cấu trúc) (được xây dựng) (được xây dựng) (được xây dựng) (được xây dựng) (được xây dựng) (được xây dựng) (được xây dựng) (được xây dựng) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ) (đ

本课从传统路线 (规则, HMM, CRF) 走向现代路线 (BiLSTM-CRF,再到变压器) ⋅ Mỗi bước đều giải quyết một số hạn chế cụ thể của bước trước, mô hình phát triển này chính là trọng tâm của bài học.

## 概念(The Concept)

**BIO 标注（BIO tagging）**hoặc BILOU sẽ thực thể提取转化为序列标注`B-TYPE`(实体开始)`I-TYPE`(trực thể nội bộ) hoặc `O`(实体外部)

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

多词元实体串成链:`New B-GPE``York I-GPE``City I-GPE`❖ hiểu mô hình của BIO có thể提取任意跨度 (Span) ❖

架构演进如下:

- **基于规则（Rule-based）。**正则表达式加专名词典(Gazetteer)查找──已知实体精确率高, đối với实体新则完全没有覆盖──
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(Thiếu dự suất phát thải), cũng như tỷ lệ chuyển đổi giữa các标签(Thiếu dự suất chuyển đổi), sử dụng Viterbi 解码, tập luyện trên dữ liệu nhãn.
- **条件随机场（Conditional Random Field，CRF）。**类似HMM, nhưng thuộc về mô hình phân biệt đối xử, do đó có thể hỗn hợp bất kỳ đặc điểm nào, như từ hình, viết lớn, viết gần.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**Sử dụng các đặc điểm thần kinh thay thế các đặc điểm thủ công.
- **基于 Transformer（Transformer-based）。**加词元分类头(Token-classification head) 微调 BERT,准确率最高,计算量也最大──

```figure
ner-bio-tagging
```

## 动手实现(Construit It)

### 步骤 1:BIO 标注辅助函数(BIO tagging helpers)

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

### 步骤 2: 手工特征(Các tính năng được chế tạo bằng tay)

Đối với các đặc điểm truyền thống không thần kinh NER, đặc điểm là quan trọng.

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

`word_shape("iPhone")` quay lại `xXxxxx`- Tôi không biết.`word_shape("USA-2024")` quay lại `XXX-dddd`◊ mô hình viết lớn đối với các từ đặc biệt có tác dụng gợi ý rất mạnh.

### 步骤 3:简单的规则与词典基线(Một quy tắc đơn giản dựa trên + từ điển cơ sở)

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

生产专名词典包含从维基百科 和 DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`Đó là lý do mà mô hình thống kê thắng.

### 步骤 4:CRF,示意而非完整实现 (Cước 4: CRF,示意而非完整实现)

Không có cơ sở thuyết概率, sử dụng 50 行 mã từ 0 hoàn toàn thực hiện CRF không thể giúp hiểu.`sklearn-crfsuite`- Có thể là:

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

`c1`Với`c2`分别是 L1 和 L2 正则化.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`(c) không có khả năng xảy ra, do đó không cần phải viết lách, CRF sẽ có thể duy trì BIO một sự kết hợp.

### 步骤 5:BiLSTM-CRF 增加了什么(Điều gì một BiLSTM-CRF thêm)

Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ: Trẻ:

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

CRF 层使用 `torchcrf.CRF`(pip cài đặt pytorch-crf) ⋅ tương tự so với các đặc điểm của CRF nâng cao có thể đo lường, nhưng trừ khi bạn có hàng ngàn câu đánh dấu, nếu không thì lợi nhuận sẽ so với dự kiến nhỏ ⋅

## 实际应用( Sử dụng nó)

Space 开箱即用地提供生产级 NER.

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

chú ý`iPhone`Được đánh dấu`ORG`Không phải`PRODUCT`,spaCy 小模型对产品实体的覆盖较弱──大模型(`en_core_web_lg`(更好,Transformer 模型)`en_core_web_trf`(Tại đây còn tốt hơn nữa)

用 Hugging Face 实现 dựa trên BERT của NER:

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

`aggregation_strategy="simple"`Sẽ nối tiếp từ B-X、I-X 词元合并 thành một跨度── không đặt nó, được là từ元级标签, cần tự làm theo

### 基于LLM的NER:2026年的选择(基于LLM的NER)

Hiện nay,零样本(Zero-shot) 和少样本(Few-shot) LLM NER trong nhiều lĩnh vực đã có thể cạnh tranh với mô hình nhỏ调, đánh dấu sự thiếu hụt thì rõ ràng tốt hơn.

- **零样本提示（Zero-shot prompting）。**Đối với LLM  cung cấp các mô hình và mô hình dạng thực thể, yêu cầu xuất JSON ⋅ mở hộp có thể sử dụng, trong lĩnh vực mới ⋅
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**Việc phân chia nhiệm vụ cho ứng cử viên 提取 → 含义解释 → 判断 → 复查──多阶段而不是单一提示可以显著提高生物医学 NER准确率, mô hình tương tự cũng áp dụng cho pháp luật, tài chính và khoa học.
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**Mỗi lần điều chỉnh, từ các giống nhỏ để phân tích tập trung các mẫu tương tự nhất, thực tế xây dựng ít mẫu gợi ý từ.
- **按实体类型分解（Per-entity-type decomposition）。**Đối với các tài liệu dài, một lần gọi cùng một lúc rút tất cả các loại, tỷ lệ quay lại sẽ tăng và giảm theo thời gian.

截至2026年的生产建议:收集训练数据之前,先做 LLM 零样本基线――其F1 往往已经够用,到不必再微调――

### 传统 NER 仍然胜出的场景(Trong đó NER cổ điển vẫn thắng)

Ngay cả khi có LLM, các tình huống sau đây vẫn phù hợp với truyền thống NER:

- 延迟预算小于50ms。
- Có hàng ngàn mẫu nhãn, và cần 98% F1+.
- 领域本体(Ontology)稳定,预训练 CRF hoặc BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((Là nơi nó rơi ra)

- **领域偏移（Domain shift）。**NER được đào tạo trên CoNLL sử dụng hợp đồng pháp lý, biểu hiện còn khác hơn chuyên đề từ điển.
- **嵌套实体（Nested entities）。**Bank of America Tower đồng thời là ORG và FASILITY。 tiêu chuẩn BIO 无法表示重叠跨度, cần嵌套 NER, tức là nhiều轮或基于跨度的模型──
- **长实体（Long entities）。**United States Federal Deposit Insurance Corporation. 词元级模型有时会把它拆开.`aggregation_strategy`Hoặc xử lý sau.
- **稀疏类型（Sparse types）。**医学 NER 标签如Drug_BRAND、ADVERSE_EVENT、DOSE, mô hình chung không hiểu──可从Scispacy 和 BioBERT 起步──

## 交付成果(Ship It)

保存为 `outputs/skill-ner-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**实现 `bio_to_spans`,即 `spans_to_bio`Trong 10 câu trên, chứng chỉ quay trở lại chuyển đổi sự đồng nhất.
2. **中等。**Trong CoNLL-2003 tiếng Anh NER 数据集上训练上述 sklearn-crfsuite CRF, sử dụng `seqeval` báo cáo các thực thể loại F1, kết quả điển hình là khoảng 84 F1。
3. **困难。**Trong lĩnh vực y học, luật hoặc tài chính như vậy chuyên về NER`distilbert-base-cased`, với không gian 小模型比较;;记录数据泄漏;;Data leakage) kiểm tra,写下令你意外的发现;;

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): Classic BiLSTM-CRF 论文。
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805):介绍了后来成为标准的词元分类模式──
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)- Có thể là:`Doc.ents`和 `Span`Các thuộc tính thực tế tham khảo:
- [seqeval](https://github.com/chakki-works/seqeval)Đúng là, luôn sử dụng nó.
