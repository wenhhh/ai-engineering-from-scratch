# 关系抽取与知识图谱构建(Quý hệ khai thác & kiến thức đồ thị xây dựng)

> NER tìm vật thể, các vật thể liên kết sẽ xác định chúng, các mối quan hệ rút ra tìm thấy các bên trong vật thể.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 25（实体链接 Entity Linking）
**Time:** 约 60 分钟

## 问题(Vấn đề)

分析师读读:Tim Cook trở thành CEO của Apple vào năm 2011 có bốn sự thật:

- `(Tim Cook, role, CEO)`
- `(Tim Cook, employer, Apple)`
- `(Tim Cook, start_date, 2011)`
- `(Apple, type, Organization)`

关系抽取(Relation Extraction,RE)将自由文本转为结构化三元组 `(subject, relation, object)` Sự tập hợp các ngôn ngữ được thu thập theo bản đồ kiến thức, thêm các câu hỏi, được hỗ trợ theo các RAG, phân tích hoặc kiểm toán hợp pháp.

Câu hỏi năm 2026: LLM  tích cực thu hút mối quan hệ, thậm chí quá tích cực, sẽ tạo ra các mô hình hình 3元组 không được văn bản hỗ trợ.

## 概念(The Concept)

![文本 → 三元组 → 知识图谱](../assets/relation-extraction.svg)

**三元组形式（Triple Form）。**`(subject_entity, relation_type, object_entity)` liên quan đến từ封闭本体 (nghĩa là: Closed Ontology), ví dụ: Wikidata 属性、FIBO、UMLS, hoặc từ tập hợp mở, tức là OpenIE 风格、不限定关系。

**三种抽取方法。**

1. **基于规则或模式（Rule / Pattern-Based）。**Hearst 模式:X như Y → `(Y, isA, X)`, viết lại đúng quy tắc, nhưng rõ ràng và có thể giải thích.
2. **监督分类器（Supervised Classifier）。**给定句中两个实体提及, từ cố định集合预测关系──在 TACRED、ACE、KBP 上训练, là tiêu chuẩn của năm 20152022──
3. **生成式 LLM（Generative LLM）。**提示模型输出三元组,开箱即用──需要来源,否则会编制看似合理的垃圾信息──

**AEVS（锚定—抽取—验证—补充，Anchor-Extraction-Verification-Supplement，2026）。**Các hình ảnh hiện tại:

- **锚定（Anchor）。**识别所有实体片段和关系短语片段的精确位置──
- **抽取（Extract）。**生成链接到定片段的三元组──
- **验证（Verify）。**Để mỗi bộ ba thành phần phù hợp với văn bản nguồn, từ chối không hỗ trợ nội dung.
- **补充（Supplement）。**Thực hiện kiểm tra, đảm bảo không bỏ qua bất kỳ đoạn nào.

幻觉显著减少──计算更多,但可审计──

**开放与封闭的权衡（Open / Closed）。**

- **封闭本体。**Dưới đây là các danh sách thuộc tính cố định, ví dụ như 11,000 thuộc tính khác nhau của Wikidata.
- **开放信息抽取（Open IE）。**Bất cứ động từ nào cũng có thể trở thành mối quan hệ.

Các bản đồ kiến thức sản xuất thường sử dụng hỗn hợp: khai trương thông tin để tìm ra, tái định hình hóa các mối quan hệ thành bản chất đóng kín, hợp tác với bản đồ chủ nhân.

```figure
relation-triples
```

## 动手实现(Construit It)

### 步骤 1: dựa trên mô hình抽取(Phát Extraction dựa trên mô hình)

```python
PATTERNS = [
    (r"(?P<s>[A-Z]\w+) (?:is|was) (?:a|an|the) (?P<o>[A-Z]?\w+)", "isA"),
    (r"(?P<s>[A-Z]\w+) (?:is|was) born in (?P<o>\w+)", "bornIn"),
    (r"(?P<s>[A-Z]\w+) works? (?:at|for) (?P<o>[A-Z]\w+)", "worksAt"),
    (r"(?P<s>[A-Z]\w+) founded (?P<o>[A-Z]\w+)", "founded"),
]
```

完整玩具抽取器见                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     `code/main.py`❖Hearst 模式由于便于调试, vẫn được sử dụng trong lĩnh vực chuyên dụng流水线。

### 步骤 2:监督序列到序列关系抽取(Tám sát Xác quan Seq2Seq)

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("Babelscape/rebel-large")
model = AutoModelForSeq2SeqLM.from_pretrained("Babelscape/rebel-large")

text = "Tim Cook was born in Alabama. He later became CEO of Apple."
encoded = tok(text, return_tensors="pt", truncation=True)
output = model.generate(**encoded, max_length=200)
decoded = tok.batch_decode(output, skip_special_tokens=False)
```

REBEL là một bộ sưu tập liên quan dựa trên BART: nó tạo ra ba nhóm thay vì đối với vật thể đối với phân loại.`<triplet>``<subj>`和 `<obj>`标记, do đó theo những dấu hiệu này phân chia như các máy phân tích trong mô hình bài làm) là có thể nhận được `(subject, relation, object)`Nó được điều chỉnh trên dữ liệu giám sát từ xa, là tiêu chuẩn mở quyền trọng lực.

### Bước 3: Tạo ra một chương trình LLM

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

Sẽ trả lại mỗi đoạn phim với nguồn văn bản kiểm tra.`text[start:end] != triple_entity`Kết quả đều bị từ chối. Đây là hình thức tối thiểu của các bước xác nhận AEVS.

### 步骤 4: quy định hóa đến đóng đóng trong chính xác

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

Quy định thường chiếm 60~80% công việc xây dựng, để dành ngân sách cho nó.

### Bước 5: xây dựng mô hình nhỏ và truy vấn

```python
triples = extract(text)
graph = {}
for s, r, o in triples:
    graph.setdefault(s, []).append((r, o))


def neighbors(node, relation=None):
    return [(r, o) for r, o in graph.get(node, []) if relation is None or r == relation]


print(neighbors("Tim Cook", relation="P108"))    # -> [(P108, Apple)]
```

Đây là mỗi đơn vị cơ bản của hệ thống RAG dựa trên bản đồ kiến thức. Có thể thông qua RDF.

## 陷(Thân thủng)

- **关系抽取前先共指消解。** Ông ấy đã thành lập Apple, máy rút cần biết  ông ấy là ai.
- **实体规范化（Entity Canonicalization）。**Apple Inc和Apple phải được giải quyết cho cùng một phần.
- **三元组幻觉（Hallucinated Triples）。**LLM 输出文本不支持的三元组,应强制片段验证.
- **关系规范化漂移。**开放信息抽取的关系不一致, ví dụ: 出生于来自是......本地人──需要归归归规范ID,否则图谱无法查询──
- **时间错误（Temporal Errors）。**Tim Cook là CEO của Apple, hiện tại为真,2005年为假.`P580`Và kết thúc thời gian `P582`
- **领域不匹配（Domain Mismatch）。**REBEL trên Wikipedia 上训练──法律、医学和科学文本往往需要领域微调关系抽取模型──

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 场景 | 选择 |
|-----------|------|
| 快速生产、通用领域 | REBEL 或 LlamaPred，结合 Wikidata 规范化 |
| 生物医学、法律等专用领域 | SciREX 风格领域微调 + 自定义本体 |
| LLM 提示、需审计输出 | AEVS 流水线：锚定 → 抽取 → 验证 → 补充 |
| 大规模新闻信息抽取 | 模式与监督混合 |
| 从零构建知识图谱 | 开放信息抽取 + 人工规范化 |
| 时序知识图谱 | 带限定符抽取，包括起止时间和时间点 |

集成模式:NER → 共指消解 → 实体链接 → 关系抽取 → 本体映射 → 图谱加载──每一段都可设定质量检查──

## 交付成果(Ship It)

保存为 `outputs/skill-re-designer.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong 5 câu chuyện trên mạng`code/main.py`Trung ương mô hình máy rút, kiểm tra nhân tạo tỉ lệ xác định
2. **中等。**Trong cùng một câu sử dụng REBEL hoặc LLM nhỏ, so sánh 3 nhóm.
3. **困难。**构建 AEVS 流水线: dùng LLM 抽取,再对照源文本验证片段── 在 50 个 Wikipedia 风格句子上,测量验证前后的幻觉率──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 三元组（Triple） | 主体—关系—客体 | `(s, r, o)` 元组，知识图谱的原子单位。 |
| 开放信息抽取（Open IE） | 什么都抽取 | 开放词表的关系短语，召回高、精确率低。 |
| 封闭本体（Closed Ontology） | 固定模式 | 有界的关系类型集合，例如 Wikidata、UMLS、FIBO。 |
| 规范化（Canonicalization） | 全部统一 | 将表层名称和关系映射为规范 ID。 |
| AEVS | 有依据的抽取 | 锚定—抽取—验证—补充流水线（2026）。 |
| 来源追踪（Provenance） | 真实来源链接 | 每个三元组携带源文档 ID 与字符片段。 |
| 远程监督（Distant Supervision） | 低成本标签 | 将文本与现有知识图谱对齐，创建训练数据。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Mintz 等（2009）：无标注数据的关系抽取远程监督（Distant supervision for relation extraction without labeled data）](https://www.aclweb.org/anthology/P09-1113.pdf):远程监督论文──
- [Huguet Cabot、Navigli（2021）：REBEL：通过端到端语言生成抽取关系（Relation Extraction By End-to-end Language generation）](https://aclanthology.org/2021.findings-emnlp.204.pdf):seq2seq 关系抽取主力──
- [Wadden 等（2019）：使用上下文化片段表示抽取实体、关系与事件（Entity, Relation, and Event Extraction with Contextualized Span Representations，DyGIE++）](https://arxiv.org/abs/1909.03546): tập hợp thông tin rút lấy:
- [AEVS：锚定—抽取—验证—补充框架（Anchor-Extraction-Verification-Supplement）](https://www.mdpi.com/2073-431X/15/3/178):2026 幻觉缓解设计
- [Wikidata SPARQL 教程](https://www.wikidata.org/wiki/Wikidata:SPARQL_tutorial): quy định quy mô truy vấn
