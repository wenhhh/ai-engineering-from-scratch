# Evidence: cheatsheets/text-processing-classic.md

缩写: T01 = phases/05-nlp-foundations-to-advanced/01-text-processing, T02 = phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf, T05 = phases/05-nlp-foundations-to-advanced/05-sentiment-analysis, T15 = phases/05-nlp-foundations-to-advanced/15-topic-modeling. d = docs/en.md, c = code/main.py.

## 经典文本处理流水线 (flow, 7 steps)
1. 分词并将标点保留为独立词元: T01/d:24, 49
2. 速度选词干，重语义带词性做词形还原: T01/d:30, 250
3. 否定作用域以 NOT_ 前缀标至标点: T05/d:130
4. 词袋矩阵：行是文档，列是词表: T02/d:22, 76
5. TF-IDF 压低常见词权重，L2 行归一化使余弦等价点积: T02/d:24, T02/d:142
6. 朴素贝叶斯作基线，逻辑回归用于生产: T05/d:233
7. 各类别精确率与召回率、宏平均 F1 与混淆矩阵: T05/d:164-167

## 代码中的任务函数 (task-table, 8)
- preprocess(text, pos_tagger=demo_pos_tagger): T01/c:48, 73
- stem_step_1a(word): T01/c:11
- lemmatize(word, pos) 带回退查表: T01/c:37-45
- bag_of_words 与 build_vocab: T02/c:12, 21
- l2_normalize(tfidf(bow)): T02/c:76
- apply_negation(tokens): T05/d:137
- train_nb(docs_by_class, vocab, alpha=1.0): T05/d:64
- collapsed_gibbs_lda(docs, n_topics=3, n_iters=300, seed=42): T15/c:99

## NLTK：分词、词干与词形还原 (annotated-code, 8 lines)
- nltk.download punkt_tab、wordnet、averaged_perceptron_tagger_eng: T01/d:145-147
- word_tokenize 处理缩写与 Unicode: T01/d:154, 173
- PorterStemmer().stem 完整五阶段: T01/d:155, 173
- pos_tag Penn Treebank 标注: T01/d:157, 173
- WordNetLemmatizer 配 nltk_pos_to_wordnet: T01/d:156, 170
- V->v、J->a、R->r 其余 n 映射: T01/d:160-167

## scikit-learn 情感分析基线 (annotated-code, 10 lines)
- Pipeline 配 TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, stop_words=None): T05/d:195-196
- LogisticRegression(C=1.0, max_iter=1000): T05/d:197
- pipe.fit 与 pipe.score: T05/d:199-200
- 保留否定词、二元词组、次线性词频在 SST-2 达 75%–85%: T05/d:203

## 向量化器关键旋钮 (command-table, 8)
- CountVectorizer(): T02/d:163
- TfidfVectorizer 附加 IDF 与 L2: T02/d:163
- ngram_range=(1, 2): T02/d:169
- min_df=2: T02/d:170
- max_df=0.95: T02/d:171
- stop_words="english" 不宜用于情感分析: T02/d:172
- sublinear_tf=True 用 1 + log(tf): T02/d:173
- get_feature_names_out(): T02/d:155

## 主题模型实现 (annotated-code, 10 lines)
- CountVectorizer(max_features, stop_words="english", min_df=2, max_df=0.9): T15/d:57-62
- LDA 需原始计数: T15/d:82
- X = cv.fit_transform(documents): T15/d:63
- LatentDirichletAllocation(n_components, random_state=42, max_iter=50, learning_method="online"): T15/d:64-69
- doc_topic = lda.fit_transform(X) 行和为 1: T15/d:30, 70
- BERTopic(embedding_model=..., min_topic_size=15) 默认 10: T15/d:89-91, 103
- topics, probs = topic_model.fit_transform(documents): T15/d:95
- get_topic_info 与 -1 离群桶: T15/d:96, 103

## 核心公式 (concepts, 8)
- TF-IDF 公式: T02/d:26-31
- 平滑 IDF log((n+1)/(d+1)) + 1，全文档词 IDF 为 1: T02/d:98, 101
- L2 行归一化防止长文档主导: T02/d:142
- 朴素贝叶斯对数先验加对数条件概率取最大: T05/d:82-90
- 拉普拉斯平滑 (counts + alpha) / (total + alpha * |V|): T05/d:75-77, 93
- 逻辑回归 sigmoid(X @ w + b) >= 0.5: T05/d:101-102, 121
- 宏平均 F1: T05/d:165
- c_v NPMI 余弦一致性: T15/d:109

## 默认参数 (defaults, 8)
- NB alpha 1.0 教学默认，0.01 常用: T05/d:93
- LR l2 0.01 起步调参: T05/d:105, 124
- epochs 500, lr 0.05: T05/d:105
- C 1.0 配 max_iter=1000: T05/d:197
- min_topic_size 默认 10，万篇以上取 50/100: T15/d:103
- 吉布斯 alpha 0.1、beta 0.01 须为正: T15/c:13, 16-17
- n_iters 200，演示 300: T15/c:13, 99
- 主题数 max(5, round(sqrt(n_docs)))，40,000 以下封顶 200: T15/d:156

## 故障排查 (troubleshooting, 8)
- 训练推理预处理不一致需打包进模型: T01/d:211
- 复现漂移需锁版本并冻结 20 句: T01/d:209
- ponies 变 poni 缺第 1b 步修复: T01/d:80
- watched 查表无 ed 规则，改用 WordNet 或 spaCy: T01/d:122
- 停用词删掉否定词，设 stop_words=None 加二元词: T02/d:172, T05/d:203
- 不平衡下微平均 F1 失真，报宏平均 F1 与 AUPRC: T05/d:170, 172
- LDA 垃圾主题靠 min_df 与 max_df 过滤: T15/d:158, T15/d:82
- -1 离群簇调 min_topic_size 并人工抽读: T15/d:158, T15/d:103, T15/d:111

## 技术选型问答 (qa, 6)
- 检索用词干、用户阅读用词形还原: T01/d:30
- NLTK 教学替换、spaCy 生产速度: T01/d:201-202
- TF-IDF 适合垃圾、日志、小数据与可解释性: T02/d:177-180
- 反讽、转折、方面与低资源用 Transformer: T05/d:207-210
- 长文档主题混合用 LDA，短文本用 BERTopic: T15/d:117-118
- 无 GPU 用 LDA 或 NMF: T15/d:119

## 实践提示 (tips, 3)
- 保持稀疏，10 万篇稠密矩阵放不下: T02/d:163
- 每类抽读 5 条误判样本: T05/d:168
- 在自己流水线上重跑基线: T05/d:216
