# 实体链接与消歧(Entité liant et désambiguant)

> NER 找到了Paris── 实体链接判断它是法国巴黎,巴黎希尔顿,德克萨斯州巴黎,还是特洛伊王子巴黎?

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 24（共指消解 Coreference Resolution）
**Time:** 约 60 分钟

## 问题(Le problème)

La Jordanie a battu la presse. La Jordanie a franchi la ligne de défense.

- Michael Jordan est un joueur de basket ?
- Michael B. Jordan ?
- Michael I. Jordan (professeur d'apprentissage automatique à Berkeley; non, cette confusion existe réellement dans les articles d'apprentissage automatique)?
- La Jordanie ?
- Je suis un homme de la famille de Jordan.

L'entité Linking, EL) va chaque référence être résolue pour la seule article de la base de connaissances, la base de connaissances peut être Wikidata, Wikipédia, DBpedia ou votre domaine de connaissances.

1. **候选生成（Candidate Generation）。**Je vous en prie, Jordan, quelles sont les règles de base ?
2. **消歧（Disambiguation）。**Qui est le candidat correct ?

Les deux étapes sont apprises, avec une évaluation de base.

## 概念(Le concept)

![实体链接流水线：提及 → 候选 → 消歧后的实体](../assets/entity-linking.svg)

**候选生成。**给定提及的表层形式Jordan,在别名索引中查找候选人──Wikipedia 别名字典覆盖大多数命名实体,例如JFK → John F. Kennedy、Jacqueline Kennedy、JFK 机场、电影 JFK──typique索引为每个提及返回 1030个候选人──

**消歧的三种方法。**

1. **先验 + 上下文（Prior + Context，Milne 与 Witten，2008）。**`P(entity | mention) × context-similarity(entity, text)`◊ Effectivement, rapidement, sans entraînement.
2. **基于嵌入（Embedding-Based，ESS / REL / Blink）。**编码提及及上下文, reprendre le code de chaque candidat, choisir la plus grande similitude de résonance, est le schéma par défaut de 20202024
3. **生成式（Generative，GENRE，2021；基于 LLM，2023 年起）。**逐词元解码实体的规范名称,约束到合法实体名称的前树(Trie),保证输出是有效知识库 ID──

**端到端与流水线（End-to-End / Pipeline）。**现代模型 (ELQ、BLINK、ExtEnd、GENRE) une fois en cours de fonctionnement NER、候选生成和消歧── production est toujours basée sur des flux de courant, car on peut remplacer les composants──

### 两项测量(Les deux mesures)

- **提及召回率（Mention Recall，候选生成）。**标准提及中, les articles de la base de connaissances correct apparaissent dans la proportion de la liste des candidats, est la limite de base de l'ensemble de la ligne de flux.
- **消歧准确率 / F1（Disambiguation Accuracy）。**Lorsqu'un candidat est correct, la première place a une bonne proportion de résultats.

始终报告两者──候选人召回率80%、消歧准确率99%

```figure
gx-entity-linking
```

## 动手实现(Cachez-le)

### 步骤 1: à partir de Wikipedia 重定向构建别名索引

```python
alias_to_entities = {
    "jordan": ["Q41421 (Michael Jordan)", "Q810 (Jordan, country)", "Q254110 (Michael B. Jordan)"],
    "paris":  ["Q90 (Paris, France)", "Q663094 (Paris, Texas)", "Q55411 (Paris Hilton)"],
    "apple":  ["Q312 (Apple Inc.)", "Q89 (apple, fruit)"],
}
```

Wikipédia 别名数据约有18M 组别名实体对──从维基数据 转储下载,并存为倒排索引──

### 步骤 2: Basé sur le contexte (Discontribution basée sur le contexte)

```python
def disambiguate(mention, context, alias_index, entity_desc):
    candidates = alias_index.get(mention.lower(), [])
    if not candidates:
        return None, 0.0
    context_words = set(tokenize(context))
    best, best_score = None, -1
    for entity_id in candidates:
        desc_words = set(tokenize(entity_desc[entity_id]))
        union = len(context_words | desc_words)
        score = len(context_words & desc_words) / union if union else 0.0
        if score > best_score:
            best, best_score = entity_id, score
    return best, best_score
```

Jaccard 重叠只是玩具方案. Remplace par le résidu de la similarité de l'emballage.`code/main.py`Le deuxième étape.

### 步骤 3: Basé sur les emplacements

```python
from sentence_transformers import SentenceTransformer
encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

def embed_mention(text, mention_span):
    start, end = mention_span
    marked = f"{text[:start]} [MENTION] {text[start:end]} [/MENTION] {text[end:]}"
    return encoder.encode([marked], normalize_embeddings=True)[0]

def embed_entity(entity_id, description):
    return encoder.encode([f"{entity_id}: {description}"], normalize_embeddings=True)[0]
```

Lors de l'établissement d'un index, chaque élément de base de connaissances est inséré une seule fois.

### 步骤 4: Génération de corps

Génère 字符解码实体的维基百科 标题──约束解码(见第 20 课) assurer seulement la sortie de titres légitimes,并与知识库支持的前树紧密集成──现代衍生方案是REL-GEN,以及使用结构化输出的LLM 提示式实体链接──

```python
prompt = f"""Text: {text}
Mention: {mention}
List the best Wikipedia title for this mention.
Respond with JSON: {{"title": "..."}}"""
```

结合允许列表 `choice`), c'est le plus simple de 2026 en ligne.

### Étape 5: évaluation au niveau de l'AIDA-CoNLL

AIDA-CoNLL est un réseau de réseaux de données de référence, contenant 1 393 articles Reuters 文章、34k 个提及和 Wikipedia 实体──报告知识库内准确率(`P@1`) avec le taux de dépistage des NIL à l'extérieur de la base de connaissances.

## Les pièges

- **NIL 处理。**Certains états de l'information ne sont pas présents dans la base de connaissances, par exemple les entités nouvelles ̇ personnages inconnus ̇ Les systèmes doivent prédire le NIL, et non les entités supposées, et doivent être mesurés individuellement ̇
- **提及边界错误（Mention Boundary Errors）。**La banque américaine ne peut être utilisée que pour les frais de retrait.
- **流行度偏差（Popularity Bias）。**Training后的系统过度预测高频实体──机器学习论文中Michael I. Jordan经常被链接到篮球运动员约旦──
- **跨语言实体链接（Cross-Lingual EL）。**Pour le projet, le projet est en cours de réalisation.
- **知识库陈旧（KB Staleness）。**Les nouvelles entreprises, les événements et les personnages ne sont pas présents sur Wikipedia de l'année dernière.

## 实际应用(Utilisez-le)

2026:

| 场景 | 选择 |
|-----------|------|
| 通用英语 + Wikipedia | BLINK 或 REL |
| 跨语言，知识库为 Wikipedia | mGENRE |
| 适合 LLM，每天提及量少 | 给 Claude/GPT-4 提供候选列表 + 约束 JSON |
| 医疗、法律等领域知识库 | 自定义 BERT，结合知识库感知检索，并在领域 AIDA 风格数据集上微调 |
| 极低延迟 | 仅精确匹配先验（Milne-Witten 基线） |
| 研究最佳水平 | GENRE / ExtEnD / 生成式 LLM-EL |

2026 √ Production Mode:NER → 共指消解 → Pour chaque référence à un sujet lié → Chaque référence à un sujet spécifique √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 

## 交付成果(Envoyez-le)

保存为 `outputs/skill-entity-linker.md`- Le numéro de la liste:

```markdown
---
name: entity-linker
description: 设计实体链接流水线，包括知识库、候选生成器、消歧器与评估。
version: 1.0.0
phase: 5
lesson: 25
tags: [nlp, entity-linking, knowledge-graph]
---

给定用例（领域知识库、语言、处理量、延迟预算），输出：

1. 知识库（Knowledge Base）。Wikidata、Wikipedia 或自定义知识库，注明版本日期和刷新周期。
2. 候选生成器（Candidate Generator）。别名索引、嵌入或混合，给出目标提及 recall @ K。
3. 消歧器（Disambiguator）。先验 + 上下文、基于嵌入、生成式或 LLM 提示式。
4. NIL 策略。最高分阈值、分类器或显式 NIL 候选。
5. 评估（Evaluation）。留出集提及 recall @ 30、top-1 准确率和 NIL 检测 F1。

拒绝没有提及召回率基线的实体链接流水线；不知道候选生成是否找出正确实体，就无法评估消歧器。拒绝未将输出约束为有效知识库 ID 的 LLM 提示式实体链接流水线。对于流行度偏差影响少数实体（例如同名冲突），却没有进行领域微调的系统，提出警示。
```

## 练习(Les exercices)

1. **简单。**Pour les pays de l'Afrique du Sud, la Jordanie, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la Chine, la plupart des pays du monde, et même chose.`code/main.py`Les résultats de la recherche ont été obtenus en 1er janvier.
2. **中等。**Utilisation de la phrase Transformer 编码 50 个歧义提及,并嵌入每个候选人描述──比较嵌入消歧与Jaccard 上下文重叠──
3. **困难。**Construire une base de connaissances de 1k éléments physiques dans le domaine, par exemple les employés et les produits de la société.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 实体链接（Entity Linking，EL） | 链接到 Wikipedia | 将提及映射到唯一知识库条目。 |
| 候选生成（Candidate Generation） | 可能是谁？ | 为提及返回合理知识库条目的短名单。 |
| 消歧（Disambiguation） | 选对的那个 | 使用上下文为候选评分，选取胜者。 |
| 别名索引（Alias Index） | 查询表 | 从表层形式映射到候选实体。 |
| NIL | 不在知识库 | 显式预测没有匹配的知识库条目。 |
| KB | 知识库（Knowledge Base） | Wikidata、Wikipedia、DBpedia 或领域知识库。 |
| AIDA-CoNLL | 那个基准 | 带标准实体链接的 1,393 篇 Reuters 文章。 |

## 延伸阅读(Profondir la lecture)

- [Milne、Witten（2008）：学习与 Wikipedia 链接（Learning to Link with Wikipedia）](https://researchcommons.waikato.ac.nz/entities/publication/b9a0b520-abc5-47c5-a86a-da6c579893ab): base de pré-expérience + 上下文方法──
- [Wu 等（2020）：通过稠密实体检索进行零样本实体链接（Zero-shot Entity Linking with Dense Entity Retrieval，BLINK）](https://arxiv.org/abs/1911.03814): basé sur la méthode de main-d'œuvre de l'intégration
- [De Cao 等（2021）：自回归实体检索（Autoregressive Entity Retrieval，GENRE）](https://arxiv.org/abs/2010.00904): adoption de la génération de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de résolution de la résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution
- [Hoffart 等（2011）：文本命名实体的稳健消歧（Robust Disambiguation of Named Entities in Text，AIDA）](https://www.aclweb.org/anthology/D11-1072.pdf)Le thème de la réforme
- [REL：站在巨人肩膀上的实体链接器（An Entity Linker Standing on the Shoulders of Giants，2020）](https://arxiv.org/abs/2006.01969): ouverture à la production technique
