# 实体链接与消歧(Entity Linking & Disambiguation)

> O que é que é que é o Paris? O Paris Hilton? O Texas?

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 24（共指消解 Coreference Resolution）
**Time:** 约 60 分钟

## 问题(O problema)

O Jordão bateu a imprensa. Não vai ser o nome da Jordânia, muito bem. Mas, de que lado é a Jordânia?

- Michael Jordan?
- Michael B. Jordan?
- Michael I. Jordan ((Berkeley's Machine Learning Professor; não é verdade, esse mistério existe realmente no trabalho de Machine Learning)?
- Jordânia?
- Jordan (Hibéria)

实体链接(Entity Linking,EL) vai cada提及解析为知识库中的唯一条目,知识库可以是维基数据、维基百科、DBpedia或你的领域知识库──它有两个子任务:

1. **候选生成（Candidate Generation）。**- O que é que é que é bom?
2. **消歧（Disambiguation）。**结合上下文, qual dos candidatos é certo?

 dois passos são apropriados, têm uma avaliação de base

## 概念(O conceito)

![实体链接流水线：提及 → 候选 → 消歧后的实体](../assets/entity-linking.svg)

**候选生成。**给定提及的表层形式Jordan,在别名索引中查找候选人──Wikipedia 别名字典覆盖大多数命名实体,例如JFK → John F. Kennedy、Jacqueline Kennedy、JFK 机场、电影 JFK── típico índice para cada um de nós retornar 1030 个候选人──

**消歧的三种方法。**

1. **先验 + 上下文（Prior + Context，Milne 与 Witten，2008）。**`P(entity | mention) × context-similarity(entity, text)`◊ efeito bom ◊ velocidade rápida ◊ não há necessidade de treinamento ◊
2. **基于嵌入（Embedding-Based，ESS / REL / Blink）。**编码提及及上下文, 再编码每个候选人的描述, 编码提及及上下文, 再编码每个候选人的描述, 编码提及及上下文, 再编码每个候选人的描述, 编码提及及上下文, 再编码每个候选人的描述, 编码提及及及上下文, 再编码每个候选人的描述, 编码提及及及上下文, 再编码每个候选人的描述, 编码提及每候选人的描述, 编码提及每候选人的描述, 编码提及每候选人的描述, 编码提取最大余弦相似度, 编码提取最大余弦相似度, 编码提取最大余弦相似度, 编码编码编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编选 编选 编选 编选 编选 编选 编选 编选 编选 编选 编选 编选 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编
3. **生成式（Generative，GENRE，2021；基于 LLM，2023 年起）。**逐词元解码实体的规范名称,约束到合法实体名称的前树(Trie),保证输出是有效知识库 ID──

**端到端与流水线（End-to-End / Pipeline）。**Modelo moderno (ELQ、BLINK、ExtEnd、GENRE) uma vez executado NER、kandidatos, geradores e desmissos。

### 两项测量(As duas medidas)

- **提及召回率（Mention Recall，候选生成）。**标准提及中,正确知识库条目出现在候选人名单中的比例,是整个流水线的基础限制──
- **消歧准确率 / F1（Disambiguation Accuracy）。**Quando o candidato é correto, a maior parte dos resultados do ranking são corretos.

始终报告两者──候选召回率80%、消歧准确率99% 系统,整体也只是约80% 的流水线──

```figure
gx-entity-linking
```

## 动手实现(Construir)

### 步骤 1: da Wikipedia 重定向构建别名索引

```python
alias_to_entities = {
    "jordan": ["Q41421 (Michael Jordan)", "Q810 (Jordan, country)", "Q254110 (Michael B. Jordan)"],
    "paris":  ["Q90 (Paris, France)", "Q663094 (Paris, Texas)", "Q55411 (Paris Hilton)"],
    "apple":  ["Q312 (Apple Inc.)", "Q89 (apple, fruit)"],
}
```

Wikipedia 别名数据约有18M 组别名实体对── de Wikidata 转储下载,并存为倒排索引──

### 步骤 2: Baseada em 上下文消歧(Contexto-Based Disambiguation)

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

Jaccard 重叠只是玩具方案. Substituição para similaridade de fios embutidos.`code/main.py`O passo 2...

### 步骤 3: Baseado em emplacamento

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

 quando se estabelece um índice, cada base de conhecimento é inserida apenas uma vez. Quando se faz uma consulta, será mencionado o que se segue, com o que se faz um ponto de acréscimo, escolhendo o valor máximo.

### 步骤 4: gerar um corpo

GENRE 逐字符解码实体的维基百科 标题──约束解码(见第 20 课) assegurar apenas a produção de títulos legais,并与知识库支持的前树紧密集成──现代衍生方案是REL-GEN,以及使用结构化输出的LLM 提示式实体链接──

```python
prompt = f"""Text: {text}
Mention: {mention}
List the best Wikipedia title for this mention.
Respond with JSON: {{"title": "..."}}"""
```

结合允许列表                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `choice`), é o mais simples de 2026 anos disponível em linha física.

### 步骤 5: avaliação do AIDA-CoNLL

AIDA-CoNLL é um padrão de enlaces físicos baseado em 1.393 artigos.`P@1`) com o NIL 检出率

## - Não.

- **NIL 处理。**Algumas questões não estão presentes na base de conhecimento, por exemplo, os novos entes ∞ não conhecidos.
- **提及边界错误（Mention Boundary Errors）。**O NER 漏掉部分段, por exemplo, colocar o Banco da América   标为  银行, reduzirá a taxa de recarga dos links físicos.
- **流行度偏差（Popularity Bias）。**Training后的系统过度预测高频实体──机器学习论文中Michael I. Jordan经常被链接到篮球运动员Jordan──
- **跨语言实体链接（Cross-Lingual EL）。**将中文提及映射到英语维基百科 实体, necessita de um codificador de vários idiomas ou um passo de tradução.
- **知识库陈旧（KB Staleness）。**Novas empresas, eventos e figuras não estão na Wikipedia do ano passado.

## 实际应用(Use It)

Tecnologia de 2026:

| 场景 | 选择 |
|-----------|------|
| 通用英语 + Wikipedia | BLINK 或 REL |
| 跨语言，知识库为 Wikipedia | mGENRE |
| 适合 LLM，每天提及量少 | 给 Claude/GPT-4 提供候选列表 + 约束 JSON |
| 医疗、法律等领域知识库 | 自定义 BERT，结合知识库感知检索，并在领域 AIDA 风格数据集上微调 |
| 极低延迟 | 仅精确匹配先验（Milne-Witten 基线） |
| 研究最佳水平 | GENRE / ExtEnD / 生成式 LLM-EL |

2026  Produktionsmodus:NER → 共指消解 → 对每个提及做实体链接 → Cada 归并为一个规范实体――输出是文件中每个实体一个知识库 ID,而不是每次提及一个――

## 交付成果(Enviá-lo)

保存为 `outputs/skill-entity-linker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Para Paris, Jordânia, Apple, etc.`code/main.py`O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
2. **中等。**Us句子 Transformer 编码 50 个歧义提及,并嵌入每个候选人描述──比较嵌入消歧与Jaccard 上下文重叠──
3. **困难。**Construir uma base de conhecimentos de 1k de áreas físicas, tais como empregados e produtos da empresa.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 实体链接（Entity Linking，EL） | 链接到 Wikipedia | 将提及映射到唯一知识库条目。 |
| 候选生成（Candidate Generation） | 可能是谁？ | 为提及返回合理知识库条目的短名单。 |
| 消歧（Disambiguation） | 选对的那个 | 使用上下文为候选评分，选取胜者。 |
| 别名索引（Alias Index） | 查询表 | 从表层形式映射到候选实体。 |
| NIL | 不在知识库 | 显式预测没有匹配的知识库条目。 |
| KB | 知识库（Knowledge Base） | Wikidata、Wikipedia、DBpedia 或领域知识库。 |
| AIDA-CoNLL | 那个基准 | 带标准实体链接的 1,393 篇 Reuters 文章。 |

## 延伸阅读(Ler mais)

- [Milne、Witten（2008）：学习与 Wikipedia 链接（Learning to Link with Wikipedia）](https://researchcommons.waikato.ac.nz/entities/publication/b9a0b520-abc5-47c5-a86a-da6c579893ab):基础的先验 + 上下文方法──
- [Wu 等（2020）：通过稠密实体检索进行零样本实体链接（Zero-shot Entity Linking with Dense Entity Retrieval，BLINK）](https://arxiv.org/abs/1911.03814)Baseado no método de integração.
- [De Cao 等（2021）：自回归实体检索（Autoregressive Entity Retrieval，GENRE）](https://arxiv.org/abs/2010.00904)O que é o código de origem?
- [Hoffart 等（2011）：文本命名实体的稳健消歧（Robust Disambiguation of Named Entities in Text，AIDA）](https://www.aclweb.org/anthology/D11-1072.pdf)O que é o "prefeito"?
- [REL：站在巨人肩膀上的实体链接器（An Entity Linker Standing on the Shoulders of Giants，2020）](https://arxiv.org/abs/2006.01969): Open Production Technology (Técnica de produção aberta)
