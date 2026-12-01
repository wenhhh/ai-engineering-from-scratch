# Naturel语言推断:文本含(Inference naturelle du langage  Entraînement textuel)

> t 含 h signifie que l'humanité a fini de lire t 会认为 h 为真──NLI's mission est de prévoir 含、矛盾或中立──表面平淡,但是生产系统的重要支──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(Le problème)

Tu as construit un résumé, il génère un résumé... comment savoir qu'il n'y a pas de fantôme ?

Vous avez construit un chatbot, il répond: " Oui ". Comment savoir si le test de l'article soutient cette réponse ?

Vous avez besoin de 10 000 articles de presse par sujet, mais pas de formation pour les étiquettes.

Il y a trois questions qui peuvent être résolues pour le naturel:`t`Et si vous le voulez`h`- Je suis désolé .`h`      `t`含、与其矛盾, ou 中立(无关)?

- **幻觉检查（Hallucination Check）：**`t`= 源文档,`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落,`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档,`h`= avec des étiquettes de langage naturel, par exemple 

Une tâche, trois usages de production.

## 概念(Le concept)

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`- Je suis là.`h`Il y a un seul chat sur le troupeau.
- **矛盾（Contradiction）。**`t`→`h`猫在子上与没有猫矛盾──
- **中立（Neutral）。**Les deux directions sont inconcevables.

**并非逻辑蕴含（Logical Entailment）。**Le NLI est un * naturel * langage de conclusion, juge le lecteur ordinaire va conclure quoi, et non une logique stricte. Dans le NLI, John a laissé son chien, John a un seul chien.

**数据集（Datasets）。**

- **SNLI**(2015)──570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**Il s'agit d'une formation standard de 2026 à l'échelle nationale.
- **ANLI**(2019)── contre-type NLI(NLI adversaire)── humains spécialement édités pour vaincre des échantillons de modèles existants, difficulté plus élevée──
- **DocNLI、ConTRoL**Les résultats de la recherche ont été obtenus en 2020 (en anglais seulement).

**架构（Architecture）。**Transformer 编码器(BERT、RoBERTa、DeBERTa) 读取 `[CLS] premise [SEP] hypothesis [SEP]`,将 `[CLS]`Expression de la douceur maximale de l'enseignement de trois catégories.

**通过 NLI 实现零样本。** Donner des documents et des étiquettes de candidature, transformer chaque étiquette en hypothèse, par exemple  ce passage sur le sport, calculer leur probabilité de contenu et choisir la valeur maximale.`zero-shot-classification`Le mécanisme de l'arrière-plan de la ligne de transport

```figure
nli-router
```

## 动手实现(Cachez-le)

### 步骤 1:运行预训练 NLI 模型

```python
from transformers import pipeline

nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)  # return all labels; replaces deprecated return_all_scores=True

premise = "The cat is sleeping on the couch."
hypothesis = "There is a cat in the room."

result = nli({"text": premise, "text_pair": hypothesis})[0]
print(result)
# [{'label': 'entailment', 'score': 0.97},
#  {'label': 'neutral', 'score': 0.02},
#  {'label': 'contradiction', 'score': 0.01}]
```

Produit NLI de l' ouverture de choix est `facebook/bart-large-mnli`et `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`◊ DéBERTa-v3 位居排行榜前列──

### 步骤 2:零样本分类(Classification de tir zéro)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是Cet exemple est sur {label}.,即这个样本关于 {label}──通过 `hypothesis_template`Définition: Il n'y a pas besoin de formation.

### 步骤 3: RAC 忠实性检查(Check de fidélité)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

C'est le cœur de la RAGAS: va générer des réponses décomposées en sujets atomiques, pour les besoins de chaque sujets examinés, le rapport est contenu en proportion.

### 步骤 4: démonstration de concepts de réalisation de NLI

 Exemple de jouets réalisés uniquement à l'aide de la bibliothèque standard `code/main.py`Il ne peut pas rivaliser avec Transformer 模型竞争, mais il montre la forme de tâche:`{entail, contradict, neutral}`Le haut de la ligne.

## Les pièges

- **仅假设捷径（Hypothesis-Only Shortcuts）。**Sur SNLI, le modèle ne regarde que pour supposer qu'il peut prévoir les étiquettes avec un taux d'exactitude d'environ 60%, car personne n'a jamais associé les mots négatifs aux étiquettes contradictoires.
- **词汇重叠启发式（Lexical Overlap Heuristic）。** Chaque sous-sequence est initiée à travers SNLI, mais échoue dans HANS/ANLI.
- **文档长度退化（Document-Length Degradation）。**句级 NLI 模型在文档长度前提上 F1 下降超过20点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。**Ce exemple concerne {label}{label}Le sujet est {label}等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**Le MNLI dans le monde entier est un modèle spécialisé en sciences et sciences.

## 实际应用(Utilisez-le)

2026:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

Le modèle général de 2026: NLI est un outil de connexion général de la compréhension du texte.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-nli-picker.md`- Le numéro de la liste:

```markdown
---
name: nli-picker
description: 为分类、忠实性或零样本任务选择 NLI 模型、标签模板和评估配置。
version: 1.0.0
phase: 5
lesson: 21
tags: [nlp, nli, zero-shot]
---

给定用例（忠实性检查、零样本分类、文档级推断），输出：

1. 模型（Model）。指出具体 NLI 检查点，并结合领域、长度、语言说明理由。
2. 模板（Template，零样本时）。标签自然语言表述模式及示例。
3. 阈值（Threshold）。决策规则中的蕴含概率截断值，依据校准说明理由。
4. 评估（Evaluation）。留出标注集准确率、仅假设基线、对抗子集。

没有 100 个标注样本的合理性检查，就拒绝上线零样本分类。拒绝将句级 NLI 模型用于文档长度前提。对任何“NLI 解决了幻觉”的主张提出警示：它能减少幻觉，不能消除幻觉。
```

## 练习(Les exercices)

1. **简单。**Les 20 types de construction de l'œuvre individuelle sont couverts par les trois catégories de présuppositions, de présuppositions, de labels et de fonctionnalités.`facebook/bart-large-mnli`, mesure le taux de précision. Ajouter que je n'ai pas mangé de gâteau avec ce que j'ai mangé de gâteau.
2. **中等。**Dans 100 nouvelles de l'AG, voir le tableau ci-dessous.`"This text is about {label}"`- Je suis là.`"The topic is {label}"`et `"{label}"`, rapport de changement de taux de précision
3. **困难。**Construire un inspecteur de fidélité RAG: décomposition de l'atome, réélaboration de l'élément de réaction de NLI ∙ évaluation sur les 50 réponses de RAG produites par des normes établies ci-dessous, mesure du taux de faux positivité et du taux de faux négatif des étiquettes artificielles ∙

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(Profondir la lecture)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326)Je suis un homme.
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426)Il y a beaucoup de choses à faire.
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599)Il y a aussi des gens qui ont des problèmes.
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161):将 NLI 用作分类器。
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 année NLI 主力模型。
