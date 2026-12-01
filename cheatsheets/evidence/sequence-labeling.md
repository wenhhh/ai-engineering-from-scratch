# Evidence: cheatsheets/sequence-labeling.md

缩写: N06 = phases/05-nlp-foundations-to-advanced/06-named-entity-recognition, N07 = phases/05-nlp-foundations-to-advanced/07-pos-tagging-parsing, N24 = phases/05-nlp-foundations-to-advanced/24-coreference-resolution, N25 = phases/05-nlp-foundations-to-advanced/25-entity-linking. d = docs/en.md, c = code/main.py.

## 信息抽取流水线 (architecture, 6 nodes, 5 edges)
- 顺序为 NER、共指、EL，每实体输出一个 KB id: N25/d:141, N24/d:122
- NER 将 BIO 词元标签转为跨度: N06/d:20, 37
- 共指输出指称聚类: N24/d:27
- 从别名索引生成 10-30 个候选: N25/d:22, 31
- 基于先验加语境或嵌入消歧: N25/d:35-36
- NIL 判定: N25/d:122, 182

## 核心概念 (concepts, 8)
- BIO 与 New B-GPE、York I-GPE 示例: N06/d:20, 37, 310
- BILOU 增设 L-X 与 U-X: N06/d:311
- HMM 为转移概率乘发射概率: N07/d:84, 87
- CRF 判别式、任意特征与合法序列: N06/d:43, 312
- 标签格上的 Viterbi 算法: N07/d:87, 247
- 依存句法每词一个中心词与关系标签: N07/d:31, 246
- 命名实体、名词性、代词与同位语四类指称: N24/d:29-34
- P(entity | mention) × context-similarity(entity, text): N25/d:35

## 基于规则的代词消解器 (flow, 6 steps)
1. extract_mentions 提取大写跨度、代词与 "the X": N24/d:77, N24/c:27
2. resolve 为每个代词收集前文 NE 与名词性候选: N24/c:89-94
3. agreement_score 数一致 +1、性别冲突 -2: N24/c:71-81
4. recency_score 越近得分越高: N24/c:84-86, N24/d:80
5. 最高总分链接先行词: N24/c:98, N24/d:82
6. 并查集生成簇: N24/c:103-120

## 代码中的任务函数 (task-table, 8)
- spans_to_bio(tokens, spans) 函数: N06/c:34
- bio_to_spans(tokens, labels) 函数: N06/c:43
- word_shape(word) 函数: N06/c:6
- rule_based_ner(tokens) 函数: N06/c:20
- predict_mft(tokens, word_best, default_tag) 函数: N07/c:27
- train_hmm(examples, alpha=0.01) 函数: N07/c:31
- viterbi(tokens, transitions, emissions, tags, vocab, alpha=0.01) 函数: N07/c:52
- disambiguate(mention, context, use_prior=True) 函数: N25/c:43

## CRF 与 Transformer NER (annotated-code, 9 lines)
- sklearn_crfsuite.CRF(algorithm="lbfgs", c1=0.1, c2=0.1, max_iterations=100, all_possible_transitions=True): N06/d:176
- c1 与 c2 为 L1/L2，学会 O 后不合法接 I-ORG: N06/d:181
- X_train = [to_features(s) ...] 与 crf.fit: N06/d:177-178
- CoNLL-2003 上约 84 F1: N06/d:302
- pipeline("ner", model="dslim/bert-base-NER", aggregation_strategy="simple"): N06/d:235
- aggregation_strategy 合并 B-X 与 I-X: N06/d:246
- print(ner(...)) 调用: N06/d:236

## spaCy：词性、句法、实体与共指簇 (annotated-code, 10 lines)
- spacy.load("en_core_web_sm") 与 nlp("The cats were running at 3pm."): N07/d:173-174
- token.tag_、token.pos_、token.dep_、token.head.text 与 Penn/UD/relation: N07/d:176, N07/d:195
- doc.ents、ent.text、ent.label_: N06/d:217-218
- 小模型中 iPhone 被标为 ORG: N06/d:228
- 实验性模型 spacy.load("en_coreference_web_trf"): N24/d:63
- 遍历 doc._.coref_clusters: N24/d:65-66

## 预期指标基准 (defaults, 8)
- Brown 语料 MFT 底线 ~85%: N07/d:77
- 二元 HMM ~93%，增益来自转移概率: N07/d:153
- CRF ~97%，BiLSTM-CRF 或 Transformer ~98%+: N07/d:157
- 标注员一致率 97%，超过 98% 过拟合: N07/d:159
- PTB 36 标签，UD 17 标签: N07/d:22, 243
- CoNLL-2012 共指 ~83 F1（MUC、B³、CEAF 均值）: N24/d:44
- 每个指称 10-30 个候选: N25/d:31
- 低于 50ms 时经典 NER 胜出: N06/d:263

## 故障排查 (troubleshooting, 8)
- 领域偏移需在目标领域微调: N06/d:270
- 嵌套实体改用跨度或多遍识别: N06/d:271
- 长实体拆分用 aggregation_strategy 或后处理: N06/d:272
- 词元级 F1 虚高，改用 seqeval 算实体级 F1: N06/d:294, 314
- 单例簇爆炸需同时查三项指标: N24/d:105
- 超过 2,000 词元掉 ~15 F1，滑动窗口加合并: N24/d:106, N24/d:108
- 流行度偏置，领域微调与 NIL 检查: N25/d:124, N25/d:165, N25/d:122
- 指称边界错误拉低 EL 召回: N25/d:123

## 技术选型问答 (qa, 5)
- 经典方法 <50ms、98%+ F1、本地部署；LLM 零样本起步: N06/d:263-266, N06/d:257
- PTB 英文遗留流水线，UD 多语言: N07/d:225
- spaCy、stanza、trankit 选择: N07/d:226
- BLINK 或 REL 与低延迟精确匹配先验: N25/d:134, 138
- LLM 共指仅适用简单情况，长文档易过度合并与漏召: N24/d:42, 97

## 术语缩写 (glossary, 7)
- NER 词条: N06/d:309
- CRF 词条: N06/d:312
- PTB / UD 词条: N07/d:22, 244-245
- EL 词条: N25/d:20, 178
- NIL 词条: N25/d:182
- CoNLL F1 词条: N24/d:164
- Cataphora 词条: N24/d:51, 162

## 实践提示 (tips, 4)
- 两项指标分开报，80% 召回上的 99% 只是 80% 流水线: N25/d:46
- 共指簇并入 NER 实体，每实体一个 KB id: N24/d:122, N25/d:141
- 约束 LLM 实体链接到合法 KB id: N25/d:165
- 抽查 20 条输出看名动兼类词 saw、book、can 歧义: N07/d:228
