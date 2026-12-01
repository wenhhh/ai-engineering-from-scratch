# 关系抽取与知识图谱构建(استخراج العلاقات وتحديد المعرفة البناء)

> نير 找到实体,实体链接将它们定,关系抽取找到实体间的边缘──图知识图谱是节点、边及其来源的集合──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 25（实体链接 Entity Linking）
**Time:** 约 60 分钟

## مشكلة (المشكلة)

 المحللون يقرأون: Tim Cook أصبح الرئيس التنفيذي لشركة Apple في عام 2011

- `(Tim Cook, role, CEO)`
- `(Tim Cook, employer, Apple)`
- `(Tim Cook, start_date, 2011)`
- `(Apple, type, Organization)`

关系抽取(Relation Extraction,RE)将自由文本转为结构化三元组 `(subject, relation, object)` جمع المواد عبر اللغة يُحصل على مخططات المعرفة، و يُضاف على الاستفسارات، و يُحصل على أساس من التقديرات لـ RAG أو تحليل أو مراجعة الموافقة

سؤال عام 2026:LLM  جذّب علاقات إيجابية، حتى أكثر من إيجابية، ستخلق ثلاثة أجزاء لا تدعمها النصوص.

## مفهوم (المفهوم)

![文本 → 三元组 → 知识图谱](../assets/relation-extraction.svg)

**三元组形式（Triple Form）。**`(subject_entity, relation_type, object_entity)` العلاقة من封闭本体 ([[أونتولوجيا مغلقة]]) ، على سبيل المثال ويكيديتا 属性、FIBO、UMLS، أو من مجموعة مفتوحة، أي OpenIE 风格、不限定关系‬

**三种抽取方法。**

1. **基于规则或模式（Rule / Pattern-Based）。**Hearst 模式: X مثل Y → `(Y, isA, X)`, إضافة اليد إلى كتابة القواعد الصالحة.
2. **监督分类器（Supervised Classifier）。**给定句中两个实体提及,从固定集合预测关系──在TACRED、ACE、KBP 上训练,是20152022年标准──
3. **生成式 LLM（Generative LLM）。**提示模型输出三元组,开箱即用──需要来源,否则会编制看似合理的垃圾信息──

**AEVS（锚定—抽取—验证—补充，Anchor-Extraction-Verification-Supplement，2026）。**إطار التحليلات:

- **锚定（Anchor）。**识别所有实体片段和关系短语片段的精确位置──
- **抽取（Extract）。**生成链接到定片段的三元组──
- **验证（Verify）。**أن كل عنصر يتناسب مع النص المصدر، رفض دون دعم.
- **补充（Supplement）。**执行覆盖检查, ضمان عدم إفلاس أي 定段.

幻觉显著减少──计算更多,但可审计──

**开放与封闭的权衡（Open / Closed）。**

- **封闭本体。**قائمة خاصيات ثابتة، على سبيل المثال 11,000 أكثر من صفات ويكيديتا.
- **开放信息抽取（Open IE）。**أيّة صيغة قصيرة يمكن أن تكون علاقة.

استخدام المعلومات المفتوحة لاكتشافها، وإعادة تنظيم العلاقات إلى إغلاقها،

```figure
relation-triples
```

## 动手实现(بنيها)

### الخطوة 1: على أساس النموذج抽取(الامتزاج على أساس النموذج)

```python
PATTERNS = [
    (r"(?P<s>[A-Z]\w+) (?:is|was) (?:a|an|the) (?P<o>[A-Z]?\w+)", "isA"),
    (r"(?P<s>[A-Z]\w+) (?:is|was) born in (?P<o>\w+)", "bornIn"),
    (r"(?P<s>[A-Z]\w+) works? (?:at|for) (?P<o>[A-Z]\w+)", "worksAt"),
    (r"(?P<s>[A-Z]\w+) founded (?P<o>[A-Z]\w+)", "founded"),
]
```

完整玩具抽取器见 `code/main.py`هرسة 模式由于便于调试, لا يزال يستخدم في مجال تخصصي

### 步骤 2:监督序列到序列关系抽取(تدقيقات سيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكسيكس

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("Babelscape/rebel-large")
model = AutoModelForSeq2SeqLM.from_pretrained("Babelscape/rebel-large")

text = "Tim Cook was born in Alabama. He later became CEO of Apple."
encoded = tok(text, return_tensors="pt", truncation=True)
output = model.generate(**encoded, max_length=200)
decoded = tok.batch_decode(output, skip_special_tokens=False)
```

REBEL هو مقياس التابع على أساس BART: فإنه يخلق ثلاث مجموعات بدلا من المواد على الفئات.`<triplet>`.`<subj>`和 `<obj>`标记, لذلك على هذه العلامات تفصل  مثل ما يفعله المُحلّل في المُدّل`(subject, relation, object)`记录── انها على درجة متوسطة من البيانات المراقبة عن بعد، هي معيار مفتوحة

### الخطوة الثالثة: إختيار الـ LLM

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

سوف أعود كل جزء مع المستندات المصدرة`text[start:end] != triple_entity`نتيجة كل رفضها. هذا هو أقل شكل من مراحل تأكيد AEVS.

### الخطوة 4: إعادة التطبيق إلى إعادة التطبيق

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

عادة ما يبلغ 60 80 ٪ من العمل في مجال المشاريع، إذا كان هناك ميزانية احتياطية لها.

### الخطوة 5: قم بتشكيل المخططات الصغيرة

```python
triples = extract(text)
graph = {}
for s, r, o in triples:
    graph.setdefault(s, []).append((r, o))


def neighbors(node, relation=None):
    return [(r, o) for r, o in graph.get(node, []) if relation is None or r == relation]


print(neighbors("Tim Cook", relation="P108"))    # -> [(P108, Apple)]
```

هذا كل وحدة أساسية من نظام RAG على أساس الخرائط المعرفة. يمكن أن تمر عبر RDF ثلاث مجموعة مخزنات.

## (مخدع)

- **关系抽取前先共指消解。**هو أطلق شركة آبل، المخرج يحتاج إلى معرفةهو هو من أولاً تنفيذ الإجراءات، انظر القسم 24 ‬
- **实体规范化（Entity Canonicalization）。**يجب أن يتم حل Apple Inc و Apple على نفس النقطة.
- **三元组幻觉（Hallucinated Triples）。**LLM 输出文本不支持的三元组,应强制片段验证──
- **关系规范化漂移。**开放信息抽取的关系不一致,例如出生于来自是......本地人──需要归归归规范 ID,否则图谱无法查询──
- **时间错误（Temporal Errors）。**تيم كوك هو الرئيس التنفيذي لشركة آبل,现在为真,2005年为假.`P580`و نهاية الوقت`P582`.
- **领域不匹配（Domain Mismatch）。**المسلح في ويكيبيديا على التدريبات.

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 场景 | 选择 |
|-----------|------|
| 快速生产、通用领域 | REBEL 或 LlamaPred，结合 Wikidata 规范化 |
| 生物医学、法律等专用领域 | SciREX 风格领域微调 + 自定义本体 |
| LLM 提示、需审计输出 | AEVS 流水线：锚定 → 抽取 → 验证 → 补充 |
| 大规模新闻信息抽取 | 模式与监督混合 |
| 从零构建知识图谱 | 开放信息抽取 + 人工规范化 |
| 时序知识图谱 | 带限定符抽取，包括起止时间和时间点 |

集成模式:NER → 共指消解 → 实体链接 → 关系抽取 → 本体映射 → 图谱加载── في كل مرحلة يمكن إعداد فحص الجودة──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-re-designer.md`:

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

## 练习(تمارين)

1. **简单。**في 5 قصص صحفية`code/main.py`معدل تحديد المعلومات
2. **中等。**في نفس العبارة باستخدام REBEL أو LLM الصغيرة، مقارنة ثلاث مجموعة.
3. **困难。**构建 AEVS 流水线: باستخدام LLM 抽取,再对照源文本验证片段──在 50 维基百科 风格句子上,测量验证前后的幻觉率──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 三元组（Triple） | 主体—关系—客体 | `(s, r, o)` 元组，知识图谱的原子单位。 |
| 开放信息抽取（Open IE） | 什么都抽取 | 开放词表的关系短语，召回高、精确率低。 |
| 封闭本体（Closed Ontology） | 固定模式 | 有界的关系类型集合，例如 Wikidata、UMLS、FIBO。 |
| 规范化（Canonicalization） | 全部统一 | 将表层名称和关系映射为规范 ID。 |
| AEVS | 有依据的抽取 | 锚定—抽取—验证—补充流水线（2026）。 |
| 来源追踪（Provenance） | 真实来源链接 | 每个三元组携带源文档 ID 与字符片段。 |
| 远程监督（Distant Supervision） | 低成本标签 | 将文本与现有知识图谱对齐，创建训练数据。 |

## 延伸阅读(تعالي القراءة)

- [Mintz 等（2009）：无标注数据的关系抽取远程监督（Distant supervision for relation extraction without labeled data）](https://www.aclweb.org/anthology/P09-1113.pdf):远程监督论文。
- [Huguet Cabot、Navigli（2021）：REBEL：通过端到端语言生成抽取关系（Relation Extraction By End-to-end Language generation）](https://aclanthology.org/2021.findings-emnlp.204.pdf):seq2seq 关系抽取主力──
- [Wadden 等（2019）：使用上下文化片段表示抽取实体、关系与事件（Entity, Relation, and Event Extraction with Contextualized Span Representations，DyGIE++）](https://arxiv.org/abs/1909.03546): معلومات مشتركة
- [AEVS：锚定—抽取—验证—补充框架（Anchor-Extraction-Verification-Supplement）](https://www.mdpi.com/2073-431X/15/3/178):2026 سنة幻觉缓解设计
- [Wikidata SPARQL 教程](https://www.wikidata.org/wiki/Wikidata:SPARQL_tutorial): 规范图谱查询
