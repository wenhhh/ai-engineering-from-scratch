---
id: sequence-labeling
title: 命名实体识别、词性标注与共指消解
code: NP
subtitle: BIO 标签、CRF 与 HMM 标注器、Viterbi 解码、依存句法、共指聚类及知识库实体链接。
hue: 160
sources: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing, phases/05-nlp-foundations-to-advanced/24-coreference-resolution, phases/05-nlp-foundations-to-advanced/25-entity-linking
source_hash: 7f926892a6b1f716
---

## 信息抽取流水线
type: architecture
from: phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md

```arch
node | text | 1,1 | 文档 | | client
node | ner | 2,1 | NER | BIO 词元转跨度 | model
node | coref | 3,1 | 共指 | 指代聚类 | model
node | cand | 3,2 | 候选生成 | 别名索引, 10-30 个 | store
node | dis | 2,2 | 消歧 | 先验加语境或嵌入 | process
node | kb | 1,2 | 实体 KB id | 无匹配则 NIL | store
edge | text | ner | 词元
edge | ner | coref | 指称
edge | coref | cand | 逐个指称
edge | cand | dis | 候选集
edge | dis | kb | Top-1
```

## 核心概念
type: concepts
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md

- **BIO**: `B-X` 表示开头，`I-X` 表示延续，`O` 表示外部；如 `New B-GPE`、`York I-GPE`。
- **BILOU**: 增设 `L-X`（结尾）与 `U-X`（单词实体），边界切分更清晰。
- **HMM**: $P = \prod_i P(t_i \mid t_{i-1}) \, P(w_i \mid t_i)$，即转移概率乘发射概率。
- **CRF**: 判别式模型，融合词形、大小写与邻近特征，强制输出合法标签序列。
- **Viterbi**: 动态规划算法，在标签格上求得分最高的标注序列。
- **依存句法**: 每个词有唯一中心词（Head）及对应的依存关系标签。
- **指称类型**: 命名实体、名词性指称、代词指称与同位语。
- **先验加语境**: `P(entity | mention) × context-similarity(entity, text)`。

## 基于规则的代词消解器
type: flow
from: phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/code/main.py

1. **extract_mentions**: 提取大写跨度、查表代词以及 `"the X"` 定指短语。
2. **resolve**: 对每个代词，收集此前出现的命名与名词性指称作为候选。
3. **agreement_score**: 数一致加 1 分；性别冲突扣 2 分。
4. **recency_score**: 距离更近的候选得分更高。
5. **resolve**: 将总分最高的候选与该代词链接。
6. **clusters**: 对所有链接边做并查集，得到每个实体的共指簇。

## 代码中的任务函数
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/code/main.py, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/code/main.py, phases/05-nlp-foundations-to-advanced/25-entity-linking/code/main.py

| 任务 | 代码 |
|---|---|
| 跨度转 BIO 标签 | `spans_to_bio(tokens, spans)` |
| BIO 标签转回跨度 | `bio_to_spans(tokens, labels)` |
| 提取大小写词形模式 | `word_shape(word)` |
| 词典规则 NER 基线 | `rule_based_ner(tokens)` |
| 最高频标签基线 | `predict_mft(tokens, word_best, default_tag)` |
| 训练二元 HMM | `train_hmm(examples, alpha=0.01)` |
| 解码最优标签序列 | `viterbi(tokens, transitions, emissions, tags, vocab, alpha=0.01)` |
| 链接指称到实体 | `disambiguate(mention, context, use_prior=True)` |

## CRF 与 Transformer NER
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md

```python
crf = sklearn_crfsuite.CRF(algorithm="lbfgs",
    c1=0.1, c2=0.1,                   # L1 与 L2 正则化系数
    max_iterations=100,
    all_possible_transitions=True)    # 学会 O 后面极少接 I-ORG
X_train = [to_features(s) for s in sentences_tokenized]
crf.fit(X_train, bio_labels_train)    # CoNLL-2003 上约 84 F1
ner = pipeline("ner", model="dslim/bert-base-NER",
               aggregation_strategy="simple")  # 将 B-X、I-X 合并为完整跨度
print(ner("Apple sued Google over its iPhone in the US."))
```

## spaCy：词性、句法、实体与共指簇
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md, phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md

```python
nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running at 3pm.")
for token in doc:
    print(token.tag_, token.pos_, token.dep_, token.head.text)  # Penn、UD 与依存关系
for ent in doc.ents:
    print(f"{ent.text:20s} {ent.label_}")   # sm 模型中 iPhone 常标为 ORG
nlp = spacy.load("en_coreference_web_trf")   # 实验性共指模型
doc = nlp("<text>")                          # 用共指模型重新处理
for cluster in doc._.coref_clusters:
    print(cluster, "->", [m.text for m in cluster])
```

## 预期指标基准
type: defaults
from: phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md

| 指标项 | 默认参考值 | 说明 |
|---|---|---|
| Brown 语料最高频标签基线 | 约 85% | 所有词性标注器的底线 |
| Brown 语料二元 HMM | 约 93% | 提升来自状态转移概率 |
| 带特征工程的 CRF | 约 97% | BiLSTM-CRF 或 Transformer 可达 ~98%+ |
| PTB 人工标注一致率 | 97% | 超过 98% 多半是过拟合 |
| 词性标签集大小 | 36 | PTB 含 36 个标签，UD 含 17 个 |
| CoNLL-2012 共指 SOTA | 83 F1 | 约为 83 F1（MUC、B³ 与 CEAF 的均值） |
| 每个指称的候选数 | 10–30 | 来自别名索引 |
| 经典 NER 延迟优势线 | 50ms | 低于该延迟要求时经典 NER 胜出 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| CoNLL 模型在合同文本失效 | 领域偏移 | 使用目标领域样本微调 |
| ORG 与 FACILITY 互相嵌套重叠 | BIO 无法表达嵌套跨度 | 改用基于跨度或多遍扫描 NER |
| 长实体被拆成两段 | 仅按词元级标签输出 | 启用 `aggregation_strategy` 或后处理合并 |
| F1 分数虚高 | 计算了词元级 F1 | 改用 `seqeval` 计算实体级 F1 |
| 每个指称自成一簇 | 单例簇爆炸 | 同时核查 MUC、B³ 与 CEAF 指标 |
| 长文档共指性能骤降 | 超过 2,000 词元掉约 15 F1 | 采用滑动窗口加跨窗合并 |
| 错选成高知名实体 | 流行度先验偏置 | 做领域微调并检查 NIL 阈值 |
| 实体链接召回率下降 | 上游 NER 截断了跨度 | 先修正上游指称边界 |

## 技术选型问答
type: qa
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md

- **用经典 NER 还是 LLM？** 延迟低于 50ms、要求 98%+ F1 或本地部署选经典方法；否则先用 LLM 零样本基线。
- **选 PTB 还是 UD？** 纯英文遗留流水线选 PTB；多语言任务选 UD。
- **选哪个句法分析器？** 多数生产场景选 spaCy，多语言选 stanza，追求最高 UD 精度选 trankit。
- **选哪种实体链接方法？** 英文维基百科选 BLINK 或 REL；极低延迟选精确匹配加先验。
- **能否用 LLM 做共指消解？** 仅限简单文本；长文档中容易过度合并且漏掉指称。

## 术语缩写
type: glossary
from: phases/05-nlp-foundations-to-advanced/06-named-entity-recognition/docs/en.md, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md

- **NER**: 命名实体识别（Named Entity Recognition），为词元跨度标注实体类型。
- **CRF**: 条件随机场（Conditional Random Field），对标签转移关系建模。
- **PTB / UD**: Penn Treebank 与通用依存（Universal Dependencies）标签集。
- **EL**: 实体链接（Entity Linking），将指称映射到唯一知识库条目。
- **NIL**: 知识库中没有任何条目匹配该指称。
- **CoNLL F1**: MUC、B³ 与 CEAF-φ4 三项 F1 分数的平均值。
- **Cataphora**: 后指（前照应），代词出现在其所指先行词之前。

## 实践提示
type: tips
from: phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/24-coreference-resolution/docs/en.md, phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing/docs/en.md

- 分别汇报指称召回率与消歧准确率；80% 召回上做到 99% 准确，整体也只有 80%。
- 先将共指簇合并进 NER 实体，按实体而非按单个指称输出 KB id。
- 约束 LLM 实体链接只能从合法的 KB id 集合中选择。
- 抽取 20 条输出专门检查名动兼类词歧义（如 `saw`、`book`、`can`）。
