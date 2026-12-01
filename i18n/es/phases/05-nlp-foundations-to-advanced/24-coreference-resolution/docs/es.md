# 共指消解(Resolución de referencia)

>  ella le hizo un llamado. Él no lo respondió. Doctor está comiendo al mediodía. 3处指称涉及两个人,但没有人被点名.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 07（词性与句法分析 POS & Parsing）
**Time:** 约 60 分钟

## 问题(El problema)

Se trata de un artículo de 300 palabras en el que se extrae todo el contenido de Apple Inc. 文章写Apple时很容易,写该公司他们Cupertino的科技巨头或Jobs的公司时就难了.

共指消解将指向同一现实实体的所有表达链接为一个──它连接表层 NLP (NER,句法分析) 与下游语义任务 (信息抽取 IE,问答, QA,摘要,知识图谱 KG) ‖

La importancia de este proyecto en 2026:

- 摘要:CEO 宣布......与Tim Cook 宣布......相比,摘要应点明 CEO 姓名──
- ¿A quién le ha llamado?
- 信息抽取:知识图谱将PER1 创立 Apple和Jobs 创立 Apple列为独立条目是不正确的──
- Más información extraída: 合并不同文章中关于同一事件的提及,就是跨文档共指──

## 概念(El concepto)

![共指聚类：提及 → 实体](../assets/coref.svg)

**任务（Task）。**输入一篇文档,输出提及片段的聚类, cada uno de ellos se encuentra en una misma entidad.

**提及类型（Mention Types）。**

- **命名实体（Named Entity）。**Tim Cook es el único que me ha dado cuenta.
- **名词性提及（Nominal）。**El CEO de la compañía.
- **代词性提及（Pronominal）。**Él la ha hecho.
- **同位语（Appositive）。**Tim Cook, CEO de Apple, fue el primer en llegar a la ciudad.

**架构（Architectures）。**

1. **规则方法（Rule-Based，Hobbs，1978）。**Utilizando la norma de la lengua, la base de la frase es la base de la palabra, es muy buena, es sorprendentemente difícil de superar.
2. **提及对分类器（Mention-Pair Classifier）。**Para cada uno de los$(m_i, m_j)$预测是否共指,再通过传递闭包聚类, es el estándar de 2016
3. **提及排序（Mention-Ranking）。**Para cada uno de los dos, la clasificación de los primeros términos, incluidos los primeros términos, la selección de los primeros términos.
4. **基于片段的端到端方法（Span-Based End-to-End，Lee 等，2017）。**Usando un transformer, el código de tiempo, el número de palabras y la probabilidad de los primeros números de cada uno de los segmentos, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de tiempo de tiempo, el código de la cual se puede utilizar.
5. **生成式方法（Generative，2024 年起）。**提示 LLM:列出文本中每个代词及其前行词──简单情况表现良好,长文档和罕见指称对象仍困难──

**评估指标（Evaluation Metrics）。**Hay cinco tipos de indicadores:MUC、B3、CEAF、BLANC、LEA, ya que no hay un solo indicador que refleje totalmente la concentración de la calidad.

**已知难例（Known Hard Cases）。**

- 定指描述指向数页前引入的实体──
- 桥接照应(Bridging Anaphora), por ejemplo 车轮指向前所述的汽车──
- En el chino y japonés, el amor es un amor.
- 后指(Cataphora),代词出现在指称对象之前:当**她**Entré, Mary, me dijo que no.

```figure
coref-links
```

## 动手实现(Construirlo)

### 步骤 1:预训练神经共指模型 (en inglés)

```python
import spacy
nlp = spacy.load("en_coreference_web_trf")   # experimental model
doc = nlp("Apple announced new products. The company said it would ship them soon.")
for cluster in doc._.coref_clusters:
    print(cluster, "->", [m.text for m in cluster])
```

En el archivo de la mayor duración, puede obtener:
-  1: [Apple, La compañía, it], es decir Apple 、该公司、它──
-  2: [productos nuevos, ellos],即新产品、它们──

### Paso 2: Basado en la regla de los nombres

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/main.py`¿Qué es esto ?

1. 提取提及:命名实体 (首字母大写片段) 代词 (代词) 字典查询 (字典查询) 定指描述 (the X) ⋅
2. Para cada palabra, ver antes K 个提及, según los siguientes factores:
   - Sexualidad y número
   - Nueva cercanía (más cerca)
   - 句法角色(偏好主语)
3. 链接得分最高的先行词──

No puede competir con los modelos neuronales, pero muestra el espacio de búsqueda, así como las decisiones que el modelo debe tomar de extremo a extremo.

### Paso 3: utilizar el LLM  realizar el proceso de

```python
prompt = f"""Text: {text}

List every pronoun and noun phrase that refers to a person or company.
Cluster them by what they refer to. Output JSON:
[{{"entity": "Apple", "mentions": ["Apple", "the company", "it"]}}, ...]
"""
```

Atención a dos tipos de fallas. Primero, LLM 过度合并, por ejemplo, se dirigirá a dos personas diferentes him和her合并.

### 步骤 4: evaluación

标准 conll-2012 脚本计算 MUC、B3、CEAF-φ4 并报告平均值──内部评估可先在标签测试集上测量片段级精确率和召回率,再添提及链接 F1──

## 陷(Trampas)

- **单例膨胀（Singleton Explosion）。**Algunos sistemas han puesto en práctica que cada uno de los indicadores es independiente.
- **长上下文中的代词。**文档超过2000 词元时,效果下降约15 F1,需谨慎分块──
- **性别假设（Gender Assumptions）。**硬编码性别规则在非二元性别指称对象,组织,动物上失效──使用学习模型或中性评分──
- **LLM 在长文档上漂移。**单次 API 调用不可靠聚类跨50多段落的提及──使用滑动窗加合并──

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 选择 |
|-----------|------|
| 英语，单文档 | `en_coreference_web_trf`（spaCy-experimental）或 AllenNLP 神经共指 |
| 多语言 | 在 OntoNotes 或 Multilingual CoNLL 上训练的 SpanBERT / XLM-R |
| 跨文档事件共指 | 专用端到端模型（2025–2026 最佳水平） |
| 快速 LLM 基线 | GPT-4o / Claude + 结构化输出共指提示词 |
| 生产对话系统 | 规则回退 + 神经主模型 + 关键槽位人工复核 |

El modelo de integración de 2026 años: primero se ejecuta NER, re-se ejecuta el conjunto de datos, se ejecutará el conjunto de datos  合并到 NER 实体――下游任务看到每一个实体,而不是提及一个实体――

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-coref-picker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En 5 个人工构建段落上运行 `code/main.py`En el caso de los datos de la información, el valor real de la información se puede calcular en el caso de los datos de la información.
2. **中等。**En el artículo de noticias, el modelo de preentrenamiento del neural común se compara con el propio marcado humano. ¿En qué fracaso?
3. **困难。**Construir un índice de aumento de la NER 流水线:先 NER,再通过共指合并── en 100 文章上测量对纯 NER的实体覆盖率提升──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提及（Mention） | 一次指称 | 指向实体的文本片段，如名称、代词、名词短语。 |
| 先行词（Antecedent） | “它”指什么 | 与后面提及共指的更早提及。 |
| 簇（Cluster） | 实体的各次提及 | 全部指向同一个现实实体的提及集合。 |
| 回指（Anaphora） | 向后回溯指称 | 后面的提及指向前面的提及，例如“他” → “John”。 |
| 后指（Cataphora） | 向前指称 | 前面的提及指向后面的提及，例如“当他到达时，John……”。 |
| 桥接（Bridging） | 隐含指称 | “我买了一辆车。车轮很差。”指的是那辆车的车轮。 |
| CoNLL F1 | 排行榜上的数字 | MUC、B³、CEAF-φ4 的 F1 分数平均值。 |

## 延伸阅读(Lea más)

- [Jurafsky 与 Martin，SLP3 第 26 章：共指消解与实体链接（Coreference Resolution and Entity Linking）](https://web.stanford.edu/~jurafsky/slp3/26.pdf): clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico: clásico:
- [Lee 等（2017）：端到端神经共指消解（End-to-end Neural Coreference Resolution）](https://arxiv.org/abs/1707.07045): Basado en el método de final a final de un fragmento.
- [Joshi 等（2020）：SpanBERT](https://arxiv.org/abs/1907.10529)El desarrollo de la formación profesional en el campo de la formación profesional
- [Pradhan 等（2012）：CoNLL-2012 共享任务（Shared Task）](https://aclanthology.org/W12-4501/)La base de la información.
- [Hobbs（1978）：代词指称消解（Resolving Pronoun References）](https://www.sciencedirect.com/science/article/pii/0024384178900064)El artículo de la Comisión de Asuntos Exteriores de la Unión Europea
