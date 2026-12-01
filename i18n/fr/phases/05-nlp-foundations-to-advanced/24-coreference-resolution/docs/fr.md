# 共指消解(Résolution de référence)

> Elle lui a téléphoné. Il n'a pas répondu. Le médecin est en train de déjeuner.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 07（词性与句法分析 POS & Parsing）
**Time:** 约 60 分钟

## 问题(Le problème)

Il est facile d'écrire que la société  eux  les géants de la technologie de Cupertino  ou  les entreprises de l'emploi  sont difficiles  si ces thèmes ne sont pas résolus dans la même entité, NER 流水线                                                                                                                                                                                                                               

Il est lié à la surface de la NLP (NER, la phrase d'analyse) et à la tâche de la mise en œuvre de la langue (information extraire IE, la question et la réponse QA, le résumé, le schéma de connaissance KG).

Il est important en 2026:

- 摘要:CEO 宣布......与Tim Cook 宣布......相比,摘要应点明 CEO 姓名──
- 问答: 她给谁打电话? 需要解析她── Elle a besoin de répondre à la question.
- 信息抽取:知识图谱将PER1 创立 Apple和Jobs 创立 Apple列为独立条目是不正确的──
- Les différents articles sur le même événement sont rédigés à partir de plusieurs sources.

## 概念(Le concept)

![共指聚类：提及 → 实体](../assets/coref.svg)

**任务（Task）。**输入一篇文档,输出提及片段的聚类, chacun à la suite d'un corps

**提及类型（Mention Types）。**

- **命名实体（Named Entity）。**Tim Cook est un homme.
- **名词性提及（Nominal）。**Le PDG de cette entreprise
- **代词性提及（Pronominal）。**Il l'a fait.
- **同位语（Appositive）。**Tim Cook, PDG d'Apple, est en train de faire une réaction.

**架构（Architectures）。**

1. **规则方法（Rule-Based，Hobbs，1978）。**L'utilisation de la loi du langage, basée sur la loi, pour effectuer une déformation des mots, est une bonne base, sur les mots, il est étonnamment difficile de les dépasser.
2. **提及对分类器（Mention-Pair Classifier）。**Pour chaque référence$(m_i, m_j)$预测是否共指,再通过传递闭包聚类, est le standard de 2016
3. **提及排序（Mention-Ranking）。**Pour chaque épisode, sélectionnez les mots préliminaires, y compris les mots préliminaires, sélectionnez les mots les plus élevés.
4. **基于片段的端到端方法（Span-Based End-to-End，Lee 等，2017）。**Utilisation de Transformer 编码器,枚举长度上限内的所有候选片段,预测提及分数及各片段的先行词概率,再贪心聚类,是现代默认方案──
5. **生成式方法（Generative，2024 年起）。**提示 LLM:列出文本中每个代词及其前行词──简单情况表现良好,长文档和罕见指称对象仍困难──

**评估指标（Evaluation Metrics）。**Il existe cinq critères: MUC、B3、CEAF、BLANC、LEA, car aucun seul indicateur ne peut refléter complètement la qualité de la classe de concentration.

**已知难例（Known Hard Cases）。**

- 定指描述指向数页前引入的实体──
- 桥接照应(Bridging Anaphora), par exemple 车轮指向前所述的汽车──
- En chinois et en japonais, il est également utilisé dans les langues de la langue étrangère.
- 后指(Cataphora),代词出现在指称对象之前:当**她**Je suis là, Marie.

```figure
coref-links
```

## 动手实现(Cachez-le)

### 步骤 1: pré-entraînement (AllenNLP / spaCy-expérientiel)

```python
import spacy
nlp = spacy.load("en_coreference_web_trf")   # experimental model
doc = nlp("Apple announced new products. The company said it would ship them soon.")
for cluster in doc._.coref_clusters:
    print(cluster, "->", [m.text for m in cluster])
```

Dans le cadre de la recherche, vous pouvez obtenir:
-  1: [Apple, La société, il], à savoir Apple、该公司、它──
-  2: [nouveaux produits, eux],即新产品、它们──

### 步骤 2: Basé sur la règle

 dépend uniquement de la réalisation des normes `code/main.py`- Le numéro de la liste:

1. 提取提及:命名实体 (首字母大写片段) 代词 (代词) 字典查询 (字典查询) 定指描述 (the X) ⋅
2. Pour chaque mot, voir précédemment K 个提及, selon les facteurs suivants:
   - Sexualité et nombre
   - Pour les autres, il est nécessaire de prendre des mesures de sécurité.
   - 句法角色(偏好主语)
3. 链接分最高的先行词──

Il ne peut pas rivaliser avec les modèles neurologiques, mais il montre l'espace de recherche, ainsi que les décisions que le modèle doit prendre de bout en bout.

### Étape 3: Utilisation de la LLM

```python
prompt = f"""Text: {text}

List every pronoun and noun phrase that refers to a person or company.
Cluster them by what they refer to. Output JSON:
[{{"entity": "Apple", "mentions": ["Apple", "the company", "it"]}}, ...]
"""
```

Attention à deux types de défaillance. Tout d'abord, l'échec de la combinaison, par exemple, se fera à deux personnes différentes.

### 步骤 4: évaluation

标准 conll-2012 脚本计算 MUC、B3、CEAF-φ4 并报告平均值──内部评估可先在标签测试集上测量片段级精确率和召回率,再添提及链接 F1──

## Les pièges

- **单例膨胀（Singleton Explosion）。**Certains systèmes considèrent chaque épisode comme indépendant.
- **长上下文中的代词。**文档 dépasse 2000 词元时, l'effet descend environ 15 F1, il faut faire attention à la partition.
- **性别假设（Gender Assumptions）。**硬编码性别规则在非二元性别指称对象、组织,动物上失效──使用学习模型或中性评分──
- **LLM 在长文档上漂移。**单次API 调用不可靠聚类跨50多段落的提及──使用滑动窗加合并──

## 实际应用(Utilisez-le)

2026:

| 场景 | 选择 |
|-----------|------|
| 英语，单文档 | `en_coreference_web_trf`（spaCy-experimental）或 AllenNLP 神经共指 |
| 多语言 | 在 OntoNotes 或 Multilingual CoNLL 上训练的 SpanBERT / XLM-R |
| 跨文档事件共指 | 专用端到端模型（2025–2026 最佳水平） |
| 快速 LLM 基线 | GPT-4o / Claude + 结构化输出共指提示词 |
| 生产对话系统 | 规则回退 + 神经主模型 + 关键槽位人工复核 |

Le modèle d'intégration de 2026: d'abord la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de nouveau la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER, de la NER.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-coref-picker.md`- Le numéro de la liste:

```markdown
---
name: coref-picker
description: 选择共指消解方法、评估计划与集成策略。
version: 1.0.0
phase: 5
lesson: 24
tags: [nlp, coref, information-extraction]
---

给定用例（单文档 / 多文档、领域、语言），输出：

1. 方法（Approach）。规则、神经片段模型、LLM 提示或混合，用一句话说明理由。
2. 模型（Model）。如果采用神经方法，指出具体检查点。
3. 集成（Integration）。操作顺序：分词 → NER → 共指消解 → 下游任务。
4. 评估（Evaluation）。留出集 CoNLL F1（MUC、B³、CEAF-φ4 平均值），以及 20 篇文档的人工簇复核。

文档超过 2,000 词元且没有滑动窗口合并时，拒绝仅用 LLM 共指消解。拒绝没有提及级精确率与召回率报告的共指流水线。对将性别启发式系统部署在人口特征多样文本中的方案提出警示。
```

## 练习(Les exercices)

1. **简单。**Dans 5 个人工构建段落上运行 `code/main.py`Les données de référence sont les données de référence de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur
2. **中等。**Dans un article de presse, l'utilisation du modèle de pré-entraînement du système nerveux commun, comparer avec son propre système d'étiquette.
3. **困难。**构建共指增强 NER 流水线:先 NER,再通过共指合并──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提及（Mention） | 一次指称 | 指向实体的文本片段，如名称、代词、名词短语。 |
| 先行词（Antecedent） | “它”指什么 | 与后面提及共指的更早提及。 |
| 簇（Cluster） | 实体的各次提及 | 全部指向同一个现实实体的提及集合。 |
| 回指（Anaphora） | 向后回溯指称 | 后面的提及指向前面的提及，例如“他” → “John”。 |
| 后指（Cataphora） | 向前指称 | 前面的提及指向后面的提及，例如“当他到达时，John……”。 |
| 桥接（Bridging） | 隐含指称 | “我买了一辆车。车轮很差。”指的是那辆车的车轮。 |
| CoNLL F1 | 排行榜上的数字 | MUC、B³、CEAF-φ4 的 F1 分数平均值。 |

## 延伸阅读(Profondir la lecture)

- [Jurafsky 与 Martin，SLP3 第 26 章：共指消解与实体链接（Coreference Resolution and Entity Linking）](https://web.stanford.edu/~jurafsky/slp3/26.pdf): le chapitre de l'enseignement classique
- [Lee 等（2017）：端到端神经共指消解（End-to-end Neural Coreference Resolution）](https://arxiv.org/abs/1707.07045): basé sur la méthode de bout en bout de fragmentation
- [Joshi 等（2020）：SpanBERT](https://arxiv.org/abs/1907.10529): améliorer le pré-entraînement du communisme
- [Pradhan 等（2012）：CoNLL-2012 共享任务（Shared Task）](https://aclanthology.org/W12-4501/)Il est à la base.
- [Hobbs（1978）：代词指称消解（Resolving Pronoun References）](https://www.sciencedirect.com/science/article/pii/0024384178900064): règles méthodes thèse classique
