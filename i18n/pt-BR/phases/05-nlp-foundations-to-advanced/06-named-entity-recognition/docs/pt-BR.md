# 命名实体识别(Nome Identificação da entidade)

> Deixar o nome para fora. Ouvir-se-á facilmente, até encontrar um limite obscuro.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(O problema)

Apple processou o Google por seu acordo de pesquisa de iPhone nos EUA.(Apple 就其在美国的 iPhone 搜索交易起诉 Google。) 有五个实体:Apple(ORG)  Google(ORG) 、iPhone(PRODUCT) 搜索协议(也许算一个) 、US(GPE) ✿

NER é a base de cada linha de água (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (estruturação)), (estruturação) (estruturação) (estruturação) (estruturação) (estruturação) (), em português) (), (), (), em português) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês) (do grego).) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês) (do inglês)

Este curso vai de "tradicional" (Regulamento, HMM, CRF) para "moderno" (BiLSTM-CRF, Re-transformador) para "tradicional" (BLSTM-CRF, Re-transformador).

## 概念(O conceito)

**BIO 标注（BIO tagging）**Ou BILOU 将实体提取转化为序列标注 (sequence labeling)`B-TYPE`(实体开始)`I-TYPE`(não é um organismo)`O`(实体外部)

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

Dois elementos:`New B-GPE`- Não.`York I-GPE`- Não.`City I-GPE`◊ compreender o modelo de BIO pode-se fazer qualquer transcurso.

架构演进如下:

- **基于规则（Rule-based）。**O número de pessoas que estão em situação de risco de morte é de aproximadamente R$ 1,00 (cerca de R$ 1,00), mas não há nenhuma resposta para o novo estudo.
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(Emission probability), bem como a probabilidade de transferência entre os marcadores(Transition probability), usando Viterbi 解码, em treinamento em dados de marcadores。
- **条件随机场（Conditional Random Field，CRF）。**类似HMM,但属于判别式 (判别式) 歧视性 (discriminativo) modelo, portanto, pode misturar qualquer característica, como palavraforma, grande escrita, vizinha palavra, até 2026 anos, ainda é a principal força do sistema de produção tradicional de baixo recurso.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**Usar características do nervo em vez de características do manual.
- **基于 Transformer（Transformer-based）。**加词元分类头(token-classification head)

```figure
ner-bio-tagging
```

## 动手实现(Construir)

### 步骤 1:BIO 标注辅助函数(BIO tagging assistentes)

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

### 步骤 2: características artesanas

Para a tradicional não-neural NER, as características são essenciais.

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

`word_shape("iPhone")` Retorno `xXxxxx`- Não .`word_shape("USA-2024")` Retorno `XXX-dddd`◊ grande estilo de escrita para palavras de nome especial tem um forte efeito de sugestão.

### 步骤 3:简单的规则与词典基线(Uma simples linha de base base baseada em regras + dicionário)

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

O seu nome é o nome de um grupo de pessoas que se encontram em uma área de interesse social.`Apple`É por isso que o modelo estatístico venceu.

### 步骤 4: CRF,示意而非完整实现 (o passo do CRF)

Não há base em probabilidade, usando 50 行代码 desde zero para implementar CRF não pode ajudar a entender.`sklearn-crfsuite`- Não .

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

`c1`Com`c2`É o L1 e o L2.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`O CRF é capaz de manter a BIO em uma união.

### 步骤 5:BiLSTM-CRF 增加了什么(O que um BiLSTM-CRF adiciona)

O sistema de aprendizagem é um sistema de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de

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

CRF 层使用 `torchcrf.CRF`(Pip instalar pytorch-crf) ⋅ Comparado com os recursos do manual, a elevação do CRF pode ser medida, mas a menos que você tenha milhares de sentenças de marcação, o benefício será menor do que o esperado ⋅

## 实际应用(Use It)

O espaço está disponível para fornecer a produção de NER.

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

Atenção .`iPhone`- Não .`ORG`Não é?`PRODUCT`,espaCy 小模型对产品实体的覆盖较弱──大模型(`en_core_web_lg`(pião, transformador)`en_core_web_trf`- Também tem de ser melhor.

Usando Face Abraçador  implementar baseada em BERT de NER:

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

`aggregation_strategy="simple"`Será continuada B-X、I-X 词元合并成一个跨度──不设置它, get word元级标签,需要自行合并──

### 基于LLM的NER:2026年的选择(基于LLM的NER)

Agora, zero amostra (Zero-shot) e pouco amostra (Few-shot) LLM NER em muitos campos já pode competir com modelos de micro-modular, marcando a falta de tempo é claramente melhor.

- **零样本提示（Zero-shot prompting）。**Para o LLM  fornecer exemplos de tipos e modelos de entornos, exigiu a saída de JSON, em novos domínios, e entre outros.
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**O mesmo modelo também se aplica ao campo da lei, finanças e ciências.
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**Cada vez que a raciocínio é adotada, a partir de pequenas sementes, a análise de amostras mais semelhantes é feita em tempo real.
- **按实体类型分解（Per-entity-type decomposition）。**Para o longo dos documentos, uma só vez de recorrência simultaneamente a todos os tipos, a taxa de recorrência aumentará e diminuirá com a duração.

截至2026年的生产建议: antes de recolher os dados do treinamento, primeiro fazer LLM 零样本基线──其F1 往往已经够用,以至于不必再微调──

### 传统 NER 仍然胜出的场景(Onde o NER clássico ainda vence)

Mesmo que haja LLM, as seguintes situações ainda se adaptam à tradição NER:

- O orçamento é de 50 minutos.
- Há milhares de amostras de marcação, e precisa de 98% + F1
- 领域本体(Ontologia)稳定,预训练 CRF ou BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((onde ela cai em pedaços)

- **领域偏移（Domain shift）。**Em CoNLL, o NER de treinamento é usado em contratos legais, o desempenho é diferente do que o de um vocabulário especializado.
- **嵌套实体（Nested entities）。**Banco da América Torre  simultaneamente ORG 和 FASILITY── standar BIO 无法表示重叠跨度,需要嵌套 NER,即多轮或基于跨度的模型──
- **长实体（Long entities）。**United States Federal Deposit Insurance Corporation. 词元级模型有时会把它拆开. 使用`aggregation_strategy`Ou depois de processado.
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,通用模型不了解──可从Scispacy 和 BioBERT 起步──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-ner-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。** realização `bio_to_spans`, é`spans_to_bio`Ao contrário do que se sabe, em 10 versículos, a verificação de um processo de transformação de uma concordância é feita em 10 versículos.
2. **中等。**Em CoNLL-2003 Inglês NER dados集上训练上述 sklearn-crfsuite CRF, usar `seqeval`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. **困难。**Em medicina, direito ou finanças, etc.`distilbert-base-cased`, Comparar com espaCy 小模型比较──记录数据泄漏(Data leakage)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(Ler mais)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): Classic BiLSTM-CRF 论文──
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805)Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introducececececececececececececece.
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)- Não .`Doc.ents`和 `Span`Referências práticas de diferentes atributos:
- [seqeval](https://github.com/chakki-works/seqeval)É verdade, sempre usá-lo.
