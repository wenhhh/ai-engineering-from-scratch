# 实体链接与消歧(实体链接与歧义)

> 没有链接,知识图谱就永远存在差异.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 24（共指消解 Coreference Resolution）
**Time:** 约 60 分钟

## 问题问题问题

句子写道:约旦击败了媒体.(约旦突破了紧逼防守.

- 马克尔·乔丹?
- 迈克尔·B.乔丹?
- 机器学习教授;没错,这种混确实存在机器学习论文中?)
- 约旦这个国家?
- 约旦?

实体链接: 实体链接: 实体链接,EL) 将每个提及解析为知识库中的唯一条目,知识库可以是维基数据,维基百科,DBpedia或你的领域知识库.

1. **候选生成（Candidate Generation）。**给定约旦,什么知识库条例合理?
2. **消歧（Disambiguation）。**结合上下文,哪个候选人才是正确的?

两步都可学习,有基准评估.

## 概念:概念

![实体链接流水线：提及 → 候选 → 消歧后的实体](../assets/entity-linking.svg)

**候选生成。**给定提及的表层形式Jordan,在别名索引中查找候选人──维基百科 别名字典覆盖大多数命名实体,例如JFK →约翰·F·肯尼迪、杰克林·肯尼迪、JFK机场、电影 JFK──典型索引为每个提及返回1030个候选人──

**消歧的三种方法。**

1. **先验 + 上下文（Prior + Context，Milne 与 Witten，2008）。**`P(entity | mention) × context-similarity(entity, text)`◎ 效果好,速度快,没有训练.
2. **基于嵌入（Embedding-Based，ESS / REL / Blink）。**编码提及及上下文,再编码每个候选人的描述,选择最大余弦相似度,是20202024年的默认方案.
3. **生成式（Generative，GENRE，2021；基于 LLM，2023 年起）。**逐词元解码实体的规范名称,约束到合法实体名称的前树(三),保证输出是有效知识库 ID。

**端到端与流水线（End-to-End / Pipeline）。**现代模型 (ELQ、BLINK、ExtEnd、GENRE) 一次运行NER、候选生成和消歧──生产中仍然以流水线为主,因为可以替换组件──

### 两项测量 (两项测量)

- **提及召回率（Mention Recall，候选生成）。**标准提及中,正确知识库条目出现在候选人名单中的比例,是整个流水线的基础限制.
- **消歧准确率 / F1（Disambiguation Accuracy）。**选人正确时,排名第一的结果有多大比例正确.

始终报告两者──候选人召回率80%──消歧确准率99% 的系统,整体也只是80%左右的流水线──

```figure
gx-entity-linking
```

## 动手实现(建立它)

### 步骤1:从维基百科重定向构建别名索引

```python
alias_to_entities = {
    "jordan": ["Q41421 (Michael Jordan)", "Q810 (Jordan, country)", "Q254110 (Michael B. Jordan)"],
    "paris":  ["Q90 (Paris, France)", "Q663094 (Paris, Texas)", "Q55411 (Paris Hilton)"],
    "apple":  ["Q312 (Apple Inc.)", "Q89 (apple, fruit)"],
}
```

维基百科 别名数据约有18万个 组别名 实体对对──从维基百科 转储 下载,并存为倒排索引──

### 步骤2:基于上下文消歧 (基于文本的歧义)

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

杰卡德重叠只是玩具方案. 换成嵌入式余弦相似度.`code/main.py`步骤 2

### 步骤3:基于嵌入 (色风格)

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

建立索引时,每个知识库实体只嵌入一次.

### 步骤 4:生成式实体链接(概念)

简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的内容: 简单的"

```python
prompt = f"""Text: {text}
Mention: {mention}
List the best Wikipedia title for this mention.
Respond with JSON: {{"title": "..."}}"""
```

结合允许列表 概述`choice`),这是2026年最简单的可上线实体链接流水线.

### 步骤5:在AIDA-CoNLL上评估

据悉,AIDA-CoNLL是标准实体链接基准,包含1,393篇 路透社文章、34k 个提及和维基百科实体──报告知识库内准确率`P@1`) 与知识库外的NIL检出率――

## 陷(陷)

- **NIL 处理。**某些提及不在知识库中,例如新出现的实体、未知人物──系统必须预测NIL,而不是猜错实体,并且必须单独测量──
- **提及边界错误（Mention Boundary Errors）。**美国银行标为银行,将降低实体链接召回率.
- **流行度偏差（Popularity Bias）。**训练后的系统过度预测 高频实体――机器学习论文中 迈克尔I.乔丹经常被链接到篮球运动员乔丹――
- **跨语言实体链接（Cross-Lingual EL）。**将中文提及映射到英语维基百科 实体,需要多语言编码器或翻译步骤.
- **知识库陈旧（KB Staleness）。**新公司,事件和人物不在去年的维基百科转储中.

## 实际应用 (使用它)

2026 年技术:

| 场景 | 选择 |
|-----------|------|
| 通用英语 + Wikipedia | BLINK 或 REL |
| 跨语言，知识库为 Wikipedia | mGENRE |
| 适合 LLM，每天提及量少 | 给 Claude/GPT-4 提供候选列表 + 约束 JSON |
| 医疗、法律等领域知识库 | 自定义 BERT，结合知识库感知检索，并在领域 AIDA 风格数据集上微调 |
| 极低延迟 | 仅精确匹配先验（Milne-Witten 基线） |
| 研究最佳水平 | GENRE / ExtEnD / 生成式 LLM-EL |

2026年生产模式:NER → 共指消解 → 对每个提及做实体链接 → 每个归类为一个规范实体――输出是文档中每个实体一个知识库ID,而不是每次提及一个――

## 交付成果(发送它)

保存为`outputs/skill-entity-linker.md`其他:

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

## 练习(练习)

1. **简单。**针对巴黎,约旦,果等10个不同意义提及,实现`code/main.py`预测 测量准确率
2. **中等。**用句子变压器编码50个歧义提及,并嵌入每个候选人描述──比较嵌入消歧与Jaccard 上下文重叠──
3. **困难。**构建1k实体领域知识库,例如公司员工和产品――端到端实现NER+实体链接,在100个留言句子中测量精确率和召回率――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 实体链接（Entity Linking，EL） | 链接到 Wikipedia | 将提及映射到唯一知识库条目。 |
| 候选生成（Candidate Generation） | 可能是谁？ | 为提及返回合理知识库条目的短名单。 |
| 消歧（Disambiguation） | 选对的那个 | 使用上下文为候选评分，选取胜者。 |
| 别名索引（Alias Index） | 查询表 | 从表层形式映射到候选实体。 |
| NIL | 不在知识库 | 显式预测没有匹配的知识库条目。 |
| KB | 知识库（Knowledge Base） | Wikidata、Wikipedia、DBpedia 或领域知识库。 |
| AIDA-CoNLL | 那个基准 | 带标准实体链接的 1,393 篇 Reuters 文章。 |

## 延伸阅读(进一步阅读)

- [Milne、Witten（2008）：学习与 Wikipedia 链接（Learning to Link with Wikipedia）](https://researchcommons.waikato.ac.nz/entities/publication/b9a0b520-abc5-47c5-a86a-da6c579893ab)基础的先验 + 上下文方法――
- [Wu 等（2020）：通过稠密实体检索进行零样本实体链接（Zero-shot Entity Linking with Dense Entity Retrieval，BLINK）](https://arxiv.org/abs/1911.03814)基于嵌入主力方法.
- [De Cao 等（2021）：自回归实体检索（Autoregressive Entity Retrieval，GENRE）](https://arxiv.org/abs/2010.00904)采用约束解码的生成式实体链接
- [Hoffart 等（2011）：文本命名实体的稳健消歧（Robust Disambiguation of Named Entities in Text，AIDA）](https://www.aclweb.org/anthology/D11-1072.pdf)基准论文:
- [REL：站在巨人肩膀上的实体链接器（An Entity Linker Standing on the Shoulders of Giants，2020）](https://arxiv.org/abs/2006.01969)开放生产技术
