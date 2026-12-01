# 关系抽取与知识图谱构建(Relation Extraction & Knowledge Graph Construction)

> NER 找到实体,实体链接将它们定,关系抽取找到实体间的边缘──知识图谱是节点、边及其来源的集合──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 25（实体链接 Entity Linking）
**Time:** 约 60 分钟

## 问题(Le problème)

分析师读读:Tim Cook est devenu PDG d'Apple en 2011:

- `(Tim Cook, role, CEO)`
- `(Tim Cook, employer, Apple)`
- `(Tim Cook, start_date, 2011)`
- `(Apple, type, Organization)`

关系抽取(Relation Extraction,RE)将自由文本转为结构化三元组 `(subject, relation, object)` L'agrégation des différents langages est basée sur des schémas de connaissances, des enquêtes, des analyses ou des conclusions de l'Audit de la Conformité.

Question 2026: LLM  activement extraire des relations, même trop actives, produira des sources de trois groupes de phénomènes non soutenues par le texte.

## 概念(Le concept)

![文本 → 三元组 → 知识图谱](../assets/relation-extraction.svg)

**三元组形式（Triple Form）。**`(subject_entity, relation_type, object_entity)` Relation de la closed ontology, par exemple Wikidata 属性、FIBO、UMLS, ou de la collection ouverte, à savoir OpenIE 风格、不限定关系。

**三种抽取方法。**

1. **基于规则或模式（Rule / Pattern-Based）。**Hearst 模式: X comme Y → `(Y, isA, X)`Je suis un peu débile, mais je peux l'expliquer.
2. **监督分类器（Supervised Classifier）。**给定句中两个实体提及,从固定集合预测关系──在TACRED、ACE、KBP 上训练,是20152022年的标准──
3. **生成式 LLM（Generative LLM）。**提示模型输出三元组,开箱即用──需要来源,否则会编制看似合理的垃圾信息──

**AEVS（锚定—抽取—验证—补充，Anchor-Extraction-Verification-Supplement，2026）。**Les résultats de la recherche ont été obtenus en 2011 et en 2013 et ont été publiés en 2015.

- **锚定（Anchor）。**Identifier l'emplacement exact de tous les éléments et relations
- **抽取（Extract）。** 生成链接到 定片段的三元组──
- **验证（Verify）。**Pour chaque composant, il faut adapter le texte source, refuser le contenu non soutenu.
- **补充（Supplement）。**执行覆盖检查, faire en sorte de ne pas omettre aucun élément déterminé.

Il y a une réduction significative de la quantité de données, mais elle peut être vérifiée.

**开放与封闭的权衡（Open / Closed）。**

- **封闭本体。**Liste d'attributs fixes, par exemple 11 000 attributs de Wikidata.
- **开放信息抽取（Open IE）。**Toutes les formes de communication sont différentes.

Les schémas de connaissance de production sont généralement utilisés en combinaison: extraction d'informations ouvertes pour la découverte, réorganisation des relations normalisées à la conclusion de la nature, intégration des schémas principaux.

```figure
relation-triples
```

## 动手实现(Cachez-le)

### 步骤 1: Basé sur le modèle抽取(Extraction basée sur le modèle)

```python
PATTERNS = [
    (r"(?P<s>[A-Z]\w+) (?:is|was) (?:a|an|the) (?P<o>[A-Z]?\w+)", "isA"),
    (r"(?P<s>[A-Z]\w+) (?:is|was) born in (?P<o>\w+)", "bornIn"),
    (r"(?P<s>[A-Z]\w+) works? (?:at|for) (?P<o>[A-Z]\w+)", "worksAt"),
    (r"(?P<s>[A-Z]\w+) founded (?P<o>[A-Z]\w+)", "founded"),
]
```

完整玩具抽取器见                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     `code/main.py`Hearst 模式由于便于调试, est encore utilisé dans le domaine des flux d'eau spécialisés

### 步骤 2:监督序列到序列关系抽取(Extraction de relations de séquence supervisée)

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("Babelscape/rebel-large")
model = AutoModelForSeq2SeqLM.from_pretrained("Babelscape/rebel-large")

text = "Tim Cook was born in Alabama. He later became CEO of Apple."
encoded = tok(text, return_tensors="pt", truncation=True)
output = model.generate(**encoded, max_length=200)
decoded = tok.batch_decode(output, skip_special_tokens=False)
```

REBEL est un extracteur de relations basé sur BART: il génère trois groupes plutôt que des éléments à des catégories.`<triplet>`- Je suis là.`<subj>`et `<obj>`标记, donc selon ces signes décomposés  comme le résolveur dans le modèle card fait) `(subject, relation, object)`Il est également utilisé dans les données de surveillance à distance.

### 步骤 3: Prendre une formation en LLM

```python
prompt = f"""Extract (subject, relation, object) triples from the text.
For each triple, include the exact character span in the source text.

Text: {text}

Output JSON:
[{{"subject": {{"text": "...", "span": [start, end]}},
   "relation": "...",
   "object": {{"text": "...", "span": [start, end]}}}}, ...]

Only include triples fully supported by the text. No inference beyond what is stated.
"""
```

Retourner chaque fragment avec l'examen du texte source.`text[start:end] != triple_entity`Les résultats sont refusés. C'est la forme la plus faible des étapes d'authentification AEVS.

### 步骤 4:规范化到封闭本体 (canonisation)

```python
RELATION_MAP = {
    "is the CEO of": "P169",       # "chief executive officer"
    "was born in":   "P19",         # "place of birth"
    "founded":        "P112",       # "founded by" (inverted subject/object)
    "works at":       "P108",       # "employer"
}


def canonicalize(relation):
    rel_low = relation.lower().strip()
    if rel_low in RELATION_MAP:
        return RELATION_MAP[rel_low]
    return None   # drop unmapped open relations or route to manual review
```

La réglementation occupe habituellement 60 à 80% du travail de construction, en vue de son budget de réserve.

### Étape 5: Construire un petit schéma et faire une enquête

```python
triples = extract(text)
graph = {}
for s, r, o in triples:
    graph.setdefault(s, []).append((r, o))


def neighbors(node, relation=None):
    return [(r, o) for r, o in graph.get(node, []) if relation is None or r == relation]


print(neighbors("Tim Cook", relation="P108"))    # -> [(P108, Apple)]
```

C'est une unité de base de chaque système RAG basé sur le graphique de connaissances.

## Les pièges

- **关系抽取前先共指消解。**Il a fondé Apple, l'extracteur doit savoir qui il est.
- **实体规范化（Entity Canonicalization）。**Apple Inc和Apple doivent être résolus en un même point.
- **三元组幻觉（Hallucinated Triples）。**LLM 输出文本不支持的三元组,应强制片段验证──
- **关系规范化漂移。**开放信息抽取的关系不一致, par exemple 出生于来自是......本地人──需要归并到规范ID,否则图谱无法查询──
- **时间错误（Temporal Errors）。**Tim Cook est le PDG d'Apple, actuellement pour vrai, 2005年为假.`P580`Et le temps de la fin`P582`Il y a une autre.
- **领域不匹配（Domain Mismatch）。**REBEL dans Wikipédia                                                                                                                                                                                                                                                            

## 实际应用(Utilisez-le)

2026:

| 场景 | 选择 |
|-----------|------|
| 快速生产、通用领域 | REBEL 或 LlamaPred，结合 Wikidata 规范化 |
| 生物医学、法律等专用领域 | SciREX 风格领域微调 + 自定义本体 |
| LLM 提示、需审计输出 | AEVS 流水线：锚定 → 抽取 → 验证 → 补充 |
| 大规模新闻信息抽取 | 模式与监督混合 |
| 从零构建知识图谱 | 开放信息抽取 + 人工规范化 |
| 时序知识图谱 | 带限定符抽取，包括起止时间和时间点 |

集成模式:NER → 共指消解 → 实体链接 → 关系抽取 → 本体映射 → 图谱加载──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-re-designer.md`- Le numéro de la liste:

```markdown
---
name: re-designer
description: 设计带来源追踪与规范化的关系抽取流水线。
version: 1.0.0
phase: 5
lesson: 26
tags: [nlp, relation-extraction, knowledge-graph]
---

给定语料库（领域、语言、处理量）和下游用途（KG-RAG、分析、合规），输出：

1. 抽取器（Extractor）。模式、监督、LLM 或 AEVS 混合方案，结合精确率与召回率目标说明理由。
2. 本体（Ontology）。封闭属性列表（Wikidata / 领域），或附带规范化步骤的开放信息抽取。
3. 来源追踪（Provenance）。每个三元组携带源字符片段与文档 ID，这是审计的硬性要求。
4. 合并策略（Merge Strategy）。规范实体 ID + 关系 ID + 时间限定符，以及去重策略。
5. 评估（Evaluation）。在 200 个人工标注三元组上测量精确率与召回率，并在 LLM 抽取样本上测量幻觉率。

拒绝没有片段验证（来源追踪）的 LLM 关系抽取流水线。拒绝将未经规范化的开放信息抽取结果流入生产图谱。对雇主、配偶、职位等有时间范围的关系缺少时间限定符的流水线提出警示。
```

## 练习(Les exercices)

1. **简单。**Dans 5 articles de presse`code/main.py`Le taux de précision des contrôles artificiels
2. **中等。**Dans la même phrase, utilisez REBEL ou LLLM, comparer trois groupes.
3. **困难。**Construire AEVS 流水线: utiliser LLM 抽取,再对照源文本验证片段──在 50 维基百科 风格句子上,测量验证前后的幻觉率──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 三元组（Triple） | 主体—关系—客体 | `(s, r, o)` 元组，知识图谱的原子单位。 |
| 开放信息抽取（Open IE） | 什么都抽取 | 开放词表的关系短语，召回高、精确率低。 |
| 封闭本体（Closed Ontology） | 固定模式 | 有界的关系类型集合，例如 Wikidata、UMLS、FIBO。 |
| 规范化（Canonicalization） | 全部统一 | 将表层名称和关系映射为规范 ID。 |
| AEVS | 有依据的抽取 | 锚定—抽取—验证—补充流水线（2026）。 |
| 来源追踪（Provenance） | 真实来源链接 | 每个三元组携带源文档 ID 与字符片段。 |
| 远程监督（Distant Supervision） | 低成本标签 | 将文本与现有知识图谱对齐，创建训练数据。 |

## 延伸阅读(Profondir la lecture)

- [Mintz 等（2009）：无标注数据的关系抽取远程监督（Distant supervision for relation extraction without labeled data）](https://www.aclweb.org/anthology/P09-1113.pdf)Il est également un des principaux acteurs de la société.
- [Huguet Cabot、Navigli（2021）：REBEL：通过端到端语言生成抽取关系（Relation Extraction By End-to-end Language generation）](https://aclanthology.org/2021.findings-emnlp.204.pdf)Le rapport est en cours de révision.
- [Wadden 等（2019）：使用上下文化片段表示抽取实体、关系与事件（Entity, Relation, and Event Extraction with Contextualized Span Representations，DyGIE++）](https://arxiv.org/abs/1909.03546)Le rapport de l'Union européenne sur les droits de l'homme
- [AEVS：锚定—抽取—验证—补充框架（Anchor-Extraction-Verification-Supplement）](https://www.mdpi.com/2073-431X/15/3/178):2026 année de création
- [Wikidata SPARQL 教程](https://www.wikidata.org/wiki/Wikidata:SPARQL_tutorial)Le code de conduite est le code de conduite.
