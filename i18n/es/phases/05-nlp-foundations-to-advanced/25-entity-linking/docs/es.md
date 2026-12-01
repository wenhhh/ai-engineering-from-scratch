# 实体链接与消歧(Entidad vinculación y desambiguación)

> ¿Es el París, el París Hilton, el Texas, el París o el Príncipe de Troyes?

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 24（共指消解 Coreference Resolution）
**Time:** 约 60 分钟

## 问题(El problema)

句子写道: Jordania golpeó a la prensa. (Jordania 突破了紧逼防守──) NER Jordania 标标为个人,很好──但究竟是哪位约旦?

- ¿Michael Jordan es un jugador de baloncesto?
- ¿Michael B. Jordan? ¿Qué es eso?
- Michael I. Jordan (Berkeley) ¿Existe esta mezcla en el trabajo de aprendizaje automático?
- ¿Jordania es este país?
- ¿Jordania?

实体链接(Entity Linking,EL) se tratará de cada uno de los puntos de referencia para resolver en la base de conocimientos, la base de conocimientos puede ser Wikidata, Wikipedia, DBpedia o su área de conocimientos.

1. **候选生成（Candidate Generation）。**¿Qué conocimientos hay que tener?
2. **消歧（Disambiguation）。**¿Cuál es el candidato correcto?

 dos pasos se pueden aprender, tienen un nivel de evaluación  组合流水线已稳定十年, el cambio es la calidad de los desagregadores

## 概念(El concepto)

![实体链接流水线：提及 → 候选 → 消歧后的实体](../assets/entity-linking.svg)

**候选生成。**给定提及的表层形式Jordan,在别名索引中查找候选人──Wikipedia 别名字典覆盖大多数命名实体,例如JFK → John F. Kennedy、Jacqueline Kennedy、JFK 机场、电影 JFK── típico índice para cada uno de ellos es de regresar 1030 个候选人──

**消歧的三种方法。**

1. **先验 + 上下文（Prior + Context，Milne 与 Witten，2008）。**`P(entity | mention) × context-similarity(entity, text)`◊ Efecto bueno ◊ velocidad rápida ◊ No hay necesidad de entrenamiento ◊
2. **基于嵌入（Embedding-Based，ESS / REL / Blink）。**编码提及及上下文, volver a editar la descripción de cada candidato, seleccionar la mayor similitud de los demás cuerpos, es el esquema predeterminado para el año 20202024:
3. **生成式（Generative，GENRE，2021；基于 LLM，2023 年起）。**逐词元解码实体的规范名称,约束到合法实体名称的前树(Trie),保证输出是有效知识库 ID──

**端到端与流水线（End-to-End / Pipeline）。**现代模型 (ELQ、BLINK、ExtEnd、GENRE) una vez en el proceso de producción de NER、 candidatos, generaciones y desambiguaciones, en la producción todavía se basa en la corriente de agua, ya que se puede sustituir los componentes,

### 两项测量(Las dos mediciones)

- **提及召回率（Mention Recall，候选生成）。**En el caso de los candidatos, la proporción de los datos de la base de datos que aparecen en la lista de candidatos es la base de la línea de flujo de agua.
- **消歧准确率 / F1（Disambiguation Accuracy）。**Cuando el candidato es correcto, el resultado de la primera clasificación es en gran proporción correcto.

始终报告两者──候选人召回率80%、消歧准确率99% del sistema, el conjunto también es sólo de aproximadamente el 80% de la línea de flujo.

```figure
gx-entity-linking
```

## 动手实现(Construirlo)

### Paso 1: de Wikipedia 重定向构建别名索引

```python
alias_to_entities = {
    "jordan": ["Q41421 (Michael Jordan)", "Q810 (Jordan, country)", "Q254110 (Michael B. Jordan)"],
    "paris":  ["Q90 (Paris, France)", "Q663094 (Paris, Texas)", "Q55411 (Paris Hilton)"],
    "apple":  ["Q312 (Apple Inc.)", "Q89 (apple, fruit)"],
}
```

Wikipedia 别名数据约有18M 组别名实体对── de Wikidata 转储下载,并存为倒排索引──

### 步骤 2: Basado en el contexto (contexto-based Disambiguation)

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

Jaccard 重叠只是玩具方案. Se sustituye por el resemblanza de los cuerpos en el interior.`code/main.py`El paso 2...

### Paso 3: Basado en la configuración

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

 Cuando se establece una indicación, cada base de conocimientos se inserta sólo una vez. Cuando se hace una consulta, se abordará con la siguiente información, se realizará un punto de encuentro con el grupo de candidatos, se seleccionará el valor máximo.

### Paso 4: generación de un cuerpo

Género 字符解码实体的维基百科标题──约束解码(见第 20 课) asegurar que sólo se produzcan títulos legales,并与知识库支持的前树紧密集成──现代衍生方案是REL-GEN,以及使用结构化输出的LLM 提示式实体链接──

```python
prompt = f"""Text: {text}
Mention: {mention}
List the best Wikipedia title for this mention.
Respond with JSON: {{"title": "..."}}"""
```

结合允许列表                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `choice`), es el más simple de 2026 años en línea.

### Paso 5: evaluación de la AIDA-CoNLL

AIDA-CoNLL es el estándar de la base de enlaces de los organismos, que contiene 1.393 artículos Reuters 文章、34k 个提及和 Wikipedia 实体──报告知识库内准确率(`P@1`) con la tasa de inspección de NIL fuera de la base de conocimientos.

## 陷(Trampas)

- **NIL 处理。**Algunos puntos no están en la base de conocimientos, por ejemplo, los nuevos entes ∞ personajes desconocidos.
- **提及边界错误（Mention Boundary Errors）。**Por ejemplo, el Banco de América sólo se etiqueta como Banco, reducirá la tasa de recarga de los enlaces físicos.
- **流行度偏差（Popularity Bias）。** Michael I. Jordan se encuentra en contacto con Jordan
- **跨语言实体链接（Cross-Lingual EL）。**Se necesita un codificador de varios idiomas o un paso de traducción.
- **知识库陈旧（KB Staleness）。**Nueva empresa, eventos y personajes no están en Wikipedia 转储中.

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 选择 |
|-----------|------|
| 通用英语 + Wikipedia | BLINK 或 REL |
| 跨语言，知识库为 Wikipedia | mGENRE |
| 适合 LLM，每天提及量少 | 给 Claude/GPT-4 提供候选列表 + 约束 JSON |
| 医疗、法律等领域知识库 | 自定义 BERT，结合知识库感知检索，并在领域 AIDA 风格数据集上微调 |
| 极低延迟 | 仅精确匹配先验（Milne-Witten 基线） |
| 研究最佳水平 | GENRE / ExtEnD / 生成式 LLM-EL |

2026 años de producción:NER → 共指消解 → 对每个提及做实体链接 → Cada 归并为一个规范实体──输出是文件中每个实体一个知识库ID,而不是每次提及一个──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-entity-linker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En el caso de París, Jordania, Apple, etc.`code/main.py`La información de la información sobre el uso de los datos de datos de la empresa es de la información de la empresa.
2. **中等。**Us句子 Transformer 编码 50 个歧义提及,并嵌入每个候选人描述──比较嵌入消歧与Jaccard 上下文重叠──
3. **困难。**Construir una base de conocimientos en el ámbito de 1k materiales, por ejemplo, empleados y productos de la empresa.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 实体链接（Entity Linking，EL） | 链接到 Wikipedia | 将提及映射到唯一知识库条目。 |
| 候选生成（Candidate Generation） | 可能是谁？ | 为提及返回合理知识库条目的短名单。 |
| 消歧（Disambiguation） | 选对的那个 | 使用上下文为候选评分，选取胜者。 |
| 别名索引（Alias Index） | 查询表 | 从表层形式映射到候选实体。 |
| NIL | 不在知识库 | 显式预测没有匹配的知识库条目。 |
| KB | 知识库（Knowledge Base） | Wikidata、Wikipedia、DBpedia 或领域知识库。 |
| AIDA-CoNLL | 那个基准 | 带标准实体链接的 1,393 篇 Reuters 文章。 |

## 延伸阅读(Lea más)

- [Milne、Witten（2008）：学习与 Wikipedia 链接（Learning to Link with Wikipedia）](https://researchcommons.waikato.ac.nz/entities/publication/b9a0b520-abc5-47c5-a86a-da6c579893ab):基础的先验 + 上下文方法──
- [Wu 等（2020）：通过稠密实体检索进行零样本实体链接（Zero-shot Entity Linking with Dense Entity Retrieval，BLINK）](https://arxiv.org/abs/1911.03814): basado en el método de la capacidad de la instalación
- [De Cao 等（2021）：自回归实体检索（Autoregressive Entity Retrieval，GENRE）](https://arxiv.org/abs/2010.00904)La aplicación de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de
- [Hoffart 等（2011）：文本命名实体的稳健消歧（Robust Disambiguation of Named Entities in Text，AIDA）](https://www.aclweb.org/anthology/D11-1072.pdf)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la Unión Europea.
- [REL：站在巨人肩膀上的实体链接器（An Entity Linker Standing on the Shoulders of Giants，2020）](https://arxiv.org/abs/2006.01969): Open Production Technology ──
