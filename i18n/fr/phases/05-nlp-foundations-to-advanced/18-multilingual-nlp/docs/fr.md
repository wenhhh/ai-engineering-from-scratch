# 多语言自然语言处理 (PNL multilingue)

> Un modèle, 100 langues, dont la plupart n'ont pas de formation de tâches données.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(Le problème)

L'anglais a des milliards d'échantillons de balises, l'ouverture n'en compte que des milliers, le maitili n'existe pratiquement pas. Tout système de PNL pratique destiné aux utilisateurs mondiaux doit fonctionner dans les langues du langage long de la formation professionnelle.

Le modèle multilingue est utilisé pour former un modèle en plusieurs langues pour résoudre ce problème. Le partage indique que le modèle va permettre à la capacité de l'apprentissage de langues à haut niveau de se déplacer vers des langues à bas niveau.

Ce cours explique l'équilibre, le modèle classique, ainsi que la décision facile à échouer du groupe multilingue: choisir les langues d'origine du déplacement.

## 概念(Le concept)

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**Les modèles multilingues utilisés dans tous les textes de langue cible sont les mêmes: dans les langues concernées, les mêmes mots sont utilisés pour représenter les mêmes mots.`anti-`J'ai trouvé le même mot.

**共享表示（Shared Representation）。**Dans les différentes langues, les phrases qui sont en phase avec les phrases de construction de langage sont similaires à celles des phrases de construction de langage.

**零样本迁移（Zero-Shot Transfer）。**Dans une langue (en anglais) les étiquettes sont utilisées pour la mise en œuvre de modèles de données, sans avoir besoin de l'étiquette de langue cible.

**少样本微调（Few-Shot Fine-Tuning）。**加入 100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%──这是多语言NLP中性价格最高的单项手段──

## Les Modèles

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

## 源语言选择(La décision sur la langue source, 2026年研究)

La plupart des équipes utilisent l'anglais comme langue de référence.

La taille des bases de données linguistiques est plus prévisible que la qualité des déplacements. Pour les Slaves, les langues de référence sont généralement supérieures à l'anglais.**qWALS**La même chose se produit en 2026, en fonction des caractéristiques de la structure linguistique mondiale.**LANGRANK**(Lin 等, ACL 2019) est une méthode indépendante et plus ancienne, combinant la similitude linguistique, la taille et la relation des bases de données linguistiques, pour la classification des langues candidates.

Règles pratiques: si la langue cible existe un type proche de la langue proche de la langue proche, essayez d'abord de la moduler, puis de la comparer à l'anglais.

```figure
n5-crosslingual-bridge
```

## 动手实现(Cachez-le)

### 步骤 1:零样本跨语言分类(Classification interlinguistique à tirage au sort zéro)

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

Un modèle, trois langues, la même API, XLM-R, avec des techniques de formation NLI, peut être très bien déplacé vers des tâches de classe.

### 步骤 2:多语言嵌入空间 (Espace de mise en place multilingue)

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

互译文本在嵌入空间中距离接近,不同意义的英语句子距离更远―― c'est la raison pour laquelle le calcul des clusters et des similitudes peut fonctionner.

### 步骤 3:少样本微调策略(Quelques coups de stratégie d'ajustement fin)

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

Pour 100 à 500 langues cibles,`num_train_epochs=5`et `learning_rate=2e-5`Une meilleure apprentissage entraîne une dégradation du langage, ce qui ne permet qu'un traitement de la langue anglaise.

## Une évaluation qui fonctionne vraiment)

- **在留出集上逐语言评估准确率。**Ne regardez pas seulement la valeur globale, la valeur globale cache le long de la ligne.
- **与单语言基线比较。**Pour les langues dotées de données suffisantes, le modèle monolinguiste de formation à zéro est parfois supérieur au modèle multilinguiste.
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量其中差异──

## 实际应用(Utilisez-le)

2026:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

Si on considère les résultats, on est toujours en train de réduire le budget.

### 分词税:低资源语言问题(La taxe de Tokenization)

Le modèle multilingue permet à toutes les langues de partager un seul mot. Le matériel de formation de ce mot est basé sur l'anglais, le français, l'espagnol, le chinois et l'allemand. Pour les langues en dehors du groupe principal, trois coûts supplémentaires se superposent:

- **词元膨胀税（Fertility Tax）。**低资源语言每词会被切成远多于英语的词语──一句印地语可能需要等义英语句35倍的词语,消耗相应倍数的上下文窗口、训练效率和延迟──
- **变体恢复税（Variant Recovery Tax）。**Chaque erreur de caractères, de variations de sons, de variations de caractères uniques, ou de grandes variations de caractères, se transforme en une séquence de démarrage à froid sans lien dans l'espace de mise en place.
- **容量挤占税（Capacity Spillover Tax）。**Les deux types de coûts consomment sur la position, la profondeur de couche et la dimension d'intégration de la page. Le même modèle laisse la capacité de la logique réelle, systématiquement inférieure à la capacité acquise par le langage de haute ressource.

Les symptômes réels sont: le modèle s'entraîne normalement en hindi, la courbe de perte semble correcte, l'évaluation de la confusion est également raisonnable, mais la production et la production sont en train d'être malformées.**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法: choisir pleinement couvrir le langage objectif des mots,XLM-V 1M 词元词表就是直接修复; entraînement pré pré préen rester sur le texte objectif; pour le système de rédaction de réels longs-temps, utiliser le niveau de caractères (Byte-Level Fallback), par exemple SentencePiece `byte_fallback=True`Ou GPT-2 风格字节级 BPE, veiller à ce que tout ce qui est contenu ne soit pas OOV.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-multilingual-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Pour chaque langue, vous devez voir que le français est plus fort que l'indien, le français est encore possible, le français est moins stable.
2. **中等。**Utilisation `paraphrase-multilingual-MiniLM-L12-v2`, construit à travers un référentiel de langages mixtes sur une petite base de langages mixtes.
3. **困难。**Pour les tâches de classification de l'indien, les micro-modulations comparées aux langues d'origine en anglais et en hindi sont utilisées dans les deux programmes pour effectuer des micro-modulations de plus de 500 langues cibles.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读(Profondir la lecture)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116)Le projet de loi sur les droits de l'homme
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502): ouverture de l'analyse du chemin de l'étude de la migration linguistique
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672)Le projet de loi n°1 de la Commission
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):quALS / LANGRANK 源语言选择论文──
