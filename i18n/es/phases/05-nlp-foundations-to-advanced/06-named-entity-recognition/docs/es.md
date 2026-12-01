# 命名实体识别(Nombre de la entidad Reconocimiento)

> En el caso de los Estados Unidos, el nombre de la empresa es "Special" y "Special" se puede utilizar en el caso de los Estados Unidos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(El problema)

Apple demandó a Google por su acuerdo de búsqueda de iPhone en los EE.UU. (Apple 就其在美国的 iPhone 搜索交易起诉 Google。) 有五个实体:Apple(ORG)  Google(ORG) 、iPhone(PRODUCT) 搜索协议(也许算一个) 、US(GPE) ✿

NER es la base de cada artículo estructurado (extracción estructurada) de flujo de agua.

Este curso se desarrolla desde el tradicional modo de vida (BLSTM-CRF, Bio to Transformer) hasta el actual modo de vida (BLSTM-CRF, Bio to Transformer).

## 概念(El concepto)

**BIO 标注（BIO tagging）**O BILOU 将实体提取转化为序列标注 (sequencia de etiquetado)`B-TYPE`(实体开始)`I-TYPE`(en el cuerpo interno) o `O`(实体外部)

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

Más palabras en el cuerpo`New B-GPE`¿Qué es esto?`York I-GPE`¿Qué es esto?`City I-GPE`◊ entender el modelo de BIO puede obtener cualquier longitud (español) ◊

架构演进如下:

- **基于规则（Rule-based）。**La información sobre el nuevo organismo se encuentra en el mercado de la información.
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(Emissión probabilidad), así como la probabilidad de transferencia entre los标签(Probabilidad de transición), usando Viterbi 解码, en entrenamiento sobre datos de los标签──
- **条件随机场（Conditional Random Field，CRF）。**类似HMM, pero pertenece a la definición de un modelo discriminativo, por lo que puede mezclar cualquier característica, como la forma de un término                                                                                                                                                                                                                                              
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**Usar las características del cerebro en lugar de las características de la mano.
- **基于 Transformer（Transformer-based）。**加词元分类头(Head de clasificación de tokens)

```figure
ner-bio-tagging
```

## 动手实现(Construirlo)

### 步骤 1:BIO 标注辅助函数(BIO etiquetado ayudantes)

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

### 步骤 2: características de la mano)

Para la tradicional no neuronal NER, la característica es clave.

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

`word_shape("iPhone")` regresar `xXxxxx`¿ Qué ?`word_shape("USA-2024")` regresar `XXX-dddd`◊ el modelo de escritura para los nombres especiales tiene un fuerte efecto de sugerencia.

### 步骤 3:简单的规则与词典基线(Una línea de base de diccionario basada en reglas simples)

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

Productos especializados en términos de género y género de género, incluyendo a Wikipedia y DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`Es por eso que el modelo estadístico ha ganado.

### 步骤 4: CRF,示意而非完整实现 (El paso de CRF)

 no hay base en la probabilidad, con 50 行代码 desde cero completa para lograr CRF no puede ayudar a entender.`sklearn-crfsuite`¿Qué es esto ?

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

`c1`Con`c2`Se dividen entre L1 y L2.`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`(CFR) es capaz de mantener la biología unitaria.

### Paso 5:BiLSTM-CRF 增加了什么(Qué añade un BiLSTM-CRF)

Los datos de la información se pueden encontrar en el código de acceso de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de cesión de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de la red de cesión de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de c c c c cencias de c c cesa de cesa de cesa de cesa de cesa de cesa de cesa de datos de cesa de datos de datos de datos de cesa de cesa de datos de cesa de cesa de cesa de cesa de cesa de cesa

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

CRF 层使用 `torchcrf.CRF`(Pip instalar pytorch-crf) ⋅ comparación de características manuales de CRF de la elevación se puede medir, pero a menos que usted tenga miles de artículos de señalización, de lo contrario el beneficio será menor que el esperado ⋅

## 实际应用(Use It)

El espacio                                                                                                                                                                                                                                                              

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

Atención .`iPhone`Fue seleccionado`ORG`En vez de`PRODUCT`,espaCy 小模型对产品实体的覆盖较弱──大模型(`en_core_web_lg`¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡`en_core_web_trf`¡También tiene que ser mejor!

Usando el rostro abrazado  realizar basado en BERT de NER:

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

`aggregation_strategy="simple"`Se puede obtener un etiquetado de la clase de palabras, se necesita un proceso de composición.

### 基于LLM的NER:2026年的选择(基于LLM的NER)

Ahora, el modelo de la NER en muchos campos ya puede competir con los modelos de la NER en muchos campos, marcando la escasez de tiempo, es evidente que es mejor.

- **零样本提示（Zero-shot prompting）。**Para el LLM  proporcionar ejemplos de tipos y modelos de entidades, exigiendo la producción de JSON── en el nuevo campo, entre otros.
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**La tarea de desmantelar para candidato 提取 → 含义解释 → 判断 → 复查──多阶段而非单一提示可显著提高生物医学 NER准确率, similar modelo también se aplica a la ley, las finanzas y el campo científico──
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**Cada vez que se utiliza la hipótesis, se busca la muestra más similar de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la GPT-4 en el año 2026 en aumento del año en el 11-12 por ciento.
- **按实体类型分解（Per-entity-type decomposition）。**Para el archivo largo, una sola consulta al mismo tiempo se extraen todos los tipos, la tasa de reclamo aumentará y disminuirá con la duración.

截至2026年的生产建议: antes de recoger datos de entrenamiento, primero hacer LLM 零样本基线──其F1 往往已经够用,以至于不必再微调──

### 传统 NER 仍然胜出的场景(Donde el NER clásico todavía gana)

Incluso con LLM, las siguientes situaciones siguen siendo tradicionales en el NER:

- 延迟预算小于50ms──
- Hay miles de muestras de etiquetado, y necesita 98% + F1
- 领域本体(Ontología)稳定,预训练 CRF o BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 ((donde se desmorona)

- **领域偏移（Domain shift）。**En CoNLL, el NER de entrenamiento superior se utiliza en contratos legales, el rendimiento es muy similar a los de la palabra.
- **嵌套实体（Nested entities）。**Bank of America Tower simultáneamente ORG y FACILITY 标准 BIO 无法表示重叠跨度, necesita嵌套 NER, es decir,多轮或基于跨度的模型
- **长实体（Long entities）。**United States Federal Deposit Insurance Corporation. 词元级模型有时会把它拆开.`aggregation_strategy`O después de procesar.
- **稀疏类型（Sparse types）。**医学 NER 标签如Drug_BRAND、ADVERSE_EVENT、DOSE, el modelo general no lo entiende──可从Scispacy 和 BioBERT 起步──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-ner-picker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `bio_to_spans`, es decir`spans_to_bio`En el contrario, en 10 frases, el proceso de verificación se vuelve a cambiar de acuerdo.
2. **中等。**En CoNLL-2003 Inglés NER datos集上训练上述 sklearn-crfsuite CRF, uso `seqeval`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. **困难。**En el ámbito de la medicina, la ley o las finanzas, los datos de NER se encuentran en el`distilbert-base-cased`, con espaCy 小模型比较──记录数据泄漏(Data leakage) Inspección, escribir para ordenar que se encuentren inesperados──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(Lea más)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360)El estudio de la C.E.P.
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805)Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción: Introducción de su su su su su su su trabajo en el uso de su trabajo en el uso de su trabajo en la es una parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)¿Qué es esto ?`Doc.ents`Y `Span`Referencias prácticas de diferentes tipos.
- [seqeval](https://github.com/chakki-works/seqeval)Es un buen ejemplo.
