# 命名实体识别(Nommé Identification de l'entité)

> Pour les autres, il est facile de trouver un nom.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 03（词嵌入，Word Embeddings）
**Time:** ~75 分钟

## 问题(Le problème)

Apple a poursuivi Google pour son accord de recherche sur l'iPhone aux États-Unis.(Apple a déjà signé un accord sur l'iPhone aux États-Unis 搜索交易起诉 Google。) There are five entities:Apple(ORG)  Google(ORG) 、iPhone(PRODUCT)  un accord de recherche(maybe算一个) 、US(GPE)  bon nom de l'objet de la recherche  Identification de l'entité nommée, NER) Systèmes (系统) 提取全部实体并正确标签类型;差的系统会漏掉 iPhone,混作为水果的Apple和公司果,甚至将US标签为个体──

NER est la principale force de base de chaque article structurée (extraction structurée) de flux d'eau:简历解析、合规日志扫描、病历匿名化、搜索查询理解、聊天机器人回答的依据关联 (grounding) 、法律合同提取──

Le but de cette formation est de mettre en place des programmes de formation et de formation dans le domaine de la formation.

## 概念(Le concept)

**BIO 标注（BIO tagging）**Ou BILOU 将实体提取转化为序列标注(Sequence labeling)`B-TYPE`(实体开始)`I-TYPE`(en interne) ou `O`(实体外部)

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

Les mots suivants sont:`New B-GPE`- Je suis là.`York I-GPE`- Je suis là.`City I-GPE`◊ Comprendre le modèle de BIO peut être utilisé à travers toute la longueur de la langue.

架构演进如下:

- **基于规则（Rule-based）。**Il est également connu pour être un groupe de personnes qui ont des problèmes de santé et qui ont des problèmes de santé.
- **隐马尔可夫模型（Hidden Markov Model，HMM）。**建模给定标签时词元的发射概率(Emission probabilité), ainsi que la probabilité de transfert entre les étiquettes(Transition probabilité), en utilisant Viterbi 解码, dans le train sur les données des étiquettes。
- **条件随机场（Conditional Random Field，CRF）。**类似HMM, mais appartient au modèle de discrimination, de sorte qu'il peut mélanger des caractéristiques, telles que la forme du mot, la taille de la lettre, la proximité du mot.
- **双向 LSTM–条件随机场（BiLSTM-CRF）。**Utilisez les caractéristiques de la neurologie au lieu des caractéristiques manuelles.
- **基于 Transformer（Transformer-based）。**加词元分类头(Token-classification head)

```figure
ner-bio-tagging
```

## 动手实现(Cachez-le)

### 步骤 1:BIO 标注辅助函数(BIO étiquetage des aides)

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

### 步骤 2: caractéristiques artisanales

Pour les NER non-nébraux traditionnels, les caractéristiques sont essentielles.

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

`word_shape("iPhone")`Retour`xXxxxx`- Je suis désolé .`word_shape("USA-2024")`Retour`XXX-dddd`◊ mode de grande écriture pour les mots ayant un fort effet de suggestion.

### 步骤 3: Simple rules et vocabulary (une ligne de base simple basée sur des règles et un dictionnaire)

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

Produits spécialisés contenus dans Wikipédia et DBpedia 抓取的数百万条词条条,覆盖不错,但消歧很差,例如区分公司 `Apple`C'est la raison pour laquelle le modèle statistique a gagné.

### 步骤 4: CRF,示意而非完整实现 (La phase du CRF)

没有概率论基础,使用50行代码从零完整实现CRF不能帮助理解──改用 `sklearn-crfsuite`- Le numéro de la liste:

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

`c1`Avec `c2`Les différences sont L1 et L2`all_possible_transitions=True`让模型学会非法序列(如 `O`后接 `I-ORG`Il est possible que des conditions de conservation des espèces soient réunies.

### 步骤 5:BiLSTM-CRF 增加了什么(Ce qu'une BiLSTM-CRF ajoute)

Les caractéristiques de l'écriture sont modifiées pour obtenir des informations. Les caractéristiques de l'écriture sont modifiées par le biais de l'écriture.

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

L'utilisation de la CRF`torchcrf.CRF`(Pip install pytorch-crf) ⋅ Comparé à la main caractéristiques de la CRF L'élévation de la CRF peut être mesurée, mais à moins que vous ayez des milliers de points de repère, sinon les bénéfices seront plus petits que prévu ⋅

## 实际应用(Utilisez-le)

L'espace est ouvert à la production de NER.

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

Attention !`iPhone`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `ORG`Au lieu de`PRODUCT`,spaceCy 小模型对产品实体的覆盖较弱──大模型(`en_core_web_lg`Je suis en train de faire une petite histoire.`en_core_web_trf`Il faut encore mieux.

Utiliser Face embrasée pour réaliser NER basé sur BERT:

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

`aggregation_strategy="simple"`Pour obtenir un label de classe de mots, il faut le faire à lui-même.

### 基于LLM的NER:2026年的选择(基于LLM的NER)

Aujourd'hui, le modèle n°0 est en compétition avec le modèle NER dans de nombreux domaines, le modèle NER est en compétition avec le modèle NER.

- **零样本提示（Zero-shot prompting）。**Pour le LLM  fournir des exemples de types et de modèles de corps, exiger la sortie de JSON ⋅ open box available, dans le nouveau domaine ⋅ accura­tion rate etc.
- **ZeroTuneBio 式提示（ZeroTuneBio-style prompting）。**Le déploiement de tâches pour les candidats à la présidence → 含义解释 → 判断 → 复查──多阶段而非单一提示可以显著提高生物医学 NER准确率, le même modèle s'applique également aux domaines juridique, financier et scientifique──
- **结合检索增强生成（RAG）的动态提示（Dynamic prompting）。**Chaque fois que la réflexion est régulièrement utilisée, le plus grand nombre de tests de test de la petite semence sont effectués en temps réel.
- **按实体类型分解（Per-entity-type decomposition）。**Pour les documents longs, une fois de réception tout type, le taux de réception augmentera et diminuera avec la durée. Pour chaque type d'entité, le coût de réception est plus élevé, mais le taux de précision est également nettement plus élevé.

截至2026年的生产建议:收集训练数据之前,先做 LLM 零样本基线――其F1 往往已经够用,以至于不必再微调――

### 传统 NER 仍然胜出的场景(Là où le NER classique gagne toujours)

Même avec un LLM, les situations suivantes sont toujours adaptées à la tradition NER:

- 延迟预算小于50ms──
- Il y a des milliers d'échantillons de marque, et il faut 98% + F1
- 领域本体(Ontologie)稳定,预训练 CRF ou BiLSTM 能有效迁移──
- 监管约束要求本地部署、非生成式模型──

### 失效场景 (où il tombe en panne)

- **领域偏移（Domain shift）。**En ce qui concerne les compétences en matière de formation, le NER est utilisé pour les contrats juridiques, la performance est différente de la spécialisation en matière de formation.
- **嵌套实体（Nested entities）。**Bank of America Tower simultanément ORG 和 FASILITY──standard BIO 无法表示重叠跨度, nécessite un emplacement NER, soit sur plusieurs routes ou basé sur un modèle de跨度──
- **长实体（Long entities）。**Corporation fédérale d'assurance dépôts des États-Unis. 词元级模型有时会把它拆开.使用 `aggregation_strategy`Ou après traitement.
- **稀疏类型（Sparse types）。**医学 NER 标签如 DRUG_BRAND、ADVERSE_EVENT、DOSE,

## 交付成果(Envoyez-le)

保存为 `outputs/skill-ner-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。** réaliser `bio_to_spans`, qui est`spans_to_bio`En revanche, dans 10 phrases, l'essai est effectué en fonction de la conversion de la cohérence.
2. **中等。**Dans le cadre de la formation en formation en 2003 en anglais, le CRF est utilisé dans le cadre de la formation en formation en 2003 en anglais.`seqeval` rapport de chaque type de F1, le résultat typique est d'environ 84 F1¬
3. **困难。**En médecine, en droit ou en finance, des données NER spécialisées sont mises à jour.`distilbert-base-cased`, avec espaCy 小模型比较──记录数据泄漏(Data leakage)

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 命名实体识别（NER） | 提取名称 | 为词元跨度标注类型，如 PERSON、ORG、GPE、DATE 等。 |
| BIO 标注（BIO） | 标注方案 | `B-X` 表示开始，`I-X` 表示延续，`O` 表示外部。 |
| BILOU 标注（BILOU） | 更好的 BIO | 增加 `L-X`（末尾）、`U-X`（单词元实体），使边界更清晰。 |
| 条件随机场（CRF） | 结构化分类器 | 不只建模发射，还建模标签之间的转移，约束有效序列。 |
| 嵌套 NER（Nested NER） | 重叠实体 | 一个跨度与其子跨度属于不同实体，BIO 无法表达。 |
| 实体级 F1（Entity-level F1） | 正确的 NER 指标 | 预测跨度必须精确匹配真实跨度；词元级 F1 会夸大准确性。 |

## 延伸阅读(Profondir la lecture)

- [Lample 等（2016）：命名实体识别的神经架构（Neural Architectures for Named Entity Recognition）](https://arxiv.org/abs/1603.01360): classique BiLSTM-CRF 论文。
- [Devlin 等（2018）：BERT，深度双向 Transformer 预训练（Pre-training of Deep Bidirectional Transformers）](https://arxiv.org/abs/1810.04805): Introduction: Il est devenu plus tard le modèle standard de la langue.
- [spaCy 语言特征：命名实体（Named entities）](https://spacy.io/usage/linguistic-features#named-entities)- Le numéro de la liste:`Doc.ents`et `Span`Les différents types de référence
- [seqeval](https://github.com/chakki-works/seqeval)Il est toujours utilisé.
