# Evidence: cheatsheets/word-embeddings.md

缩写: P05 = phases/05-nlp-foundations-to-advanced. B = P05/02-bag-of-words-tfidf, W = P05/03-word-embeddings-word2vec, G = P05/04-glove-fasttext-subword. d = docs/en.md, c = code/main.py.

## 负采样跳字模型（Skip-gram） (architecture, 5 nodes, 4 edges)
- 词表维度 `one-hot(center)` 输入: W/d:29, 32
- 保留的中心词表 `W`: W/d:29, 32-34, 71
- 无非线性的 `d` 维隐藏层 `hidden`: W/d:29, 32
- 上下文词表 `W'`: W/d:32, 71
- 1 个正样本与 k 个负样本的 `sigmoid` 得分: W/d:37, 88, 100-101
- 点积 `W[center] · W'[context]`: W/d:88

## 单步训练：train_pair (flow, 6 steps)
1. 窗口内的 `skipgram_pairs`: W/c:22-29
2. 抽取 `k_neg` 负样本并剔除中心词与上下文词: W/c:70-71
3. `sigmoid(v_c @ u_pos)` 趋近 1，`sigmoid(u_negs @ v_c)` 趋近 0: W/c:48-49, W/d:114
4. `pos_err = sigmoid(...) - 1.0` 与 `neg_errs`: W/c:48-49
5. 用 `lr * err * v_c` 更新 `W_prime` 行向量: W/c:52-54
6. `W[c_idx] -= lr * grad_center`: W/c:51, 55

## 代码中的核心任务 (task-table, 8 rows)
- `bag_of_words(docs, vocab)`: B/c:21
- `l2_normalize(tfidf(bow))`: B/c:76
- `train(docs, dim=16, window=2, k_neg=5, epochs=100, lr=0.05, seed=0)`: W/d:119
- `analogy(vocab, W, "man", "king", "woman")`: W/d:160-162, 168
- `build_cooccurrence(docs, window=5)`: G/d:43
- `glove_train(vocab, pair_counts, dim=16, epochs=100, lr=0.05, x_max=100, alpha=0.75, seed=0)`: G/d:60
- `char_ngrams(word, n_min=3, n_max=6)`: G/d:89
- `learn_bpe(corpus, k_merges=10)` 与 `apply_bpe("lowest", merges)`: G/d:170-172

## 生产环境常用库 (annotated-code, 9 lines)
- `TfidfVectorizer` `fit_transform` 执行 IDF 加权与 L2 归一化: B/d:158-159, 163
- `Word2Vec(sentences, vector_size=100, window=5, min_count=1, sg=1, negative=5, workers=4, epochs=30)`: W/d:186-195
- `model.wv.most_similar("cat", topn=3)`: W/d:198
- `fasttext.util.download_model("en", if_exists="ignore")` 与 `fasttext.load_model("cc.en.300.bin")`: G/d:185-186
- `ft.get_word_vector("zoomerapproved")`: G/d:188
- `AutoTokenizer.from_pretrained("gpt2")` 与 `tok.tokenize("unbelievably tokenized")`: G/d:196-197
- `Ġ` 标记单词前导边界: G/d:204

## 核心公式 (concepts, 8 bullets)
- `TF-IDF = count/|d| · log(N/df)`: B/d:26-31
- 平滑 IDF `log((n+1)/(d+1)) + 1`，全文档共现词 IDF 为 1: B/c:40, B/d:98, 101
- 余弦为 L2 归一化向量点积，1 相同、0 正交: B/d:142, 260
- GloVe 拟合 `v_i · v_j + b_i + b_j ≈ log(X[i][j])`: G/d:24
- 小于 `x_max` 时权重 `(x/x_max)^alpha`，否则 1.0: G/d:70, 84
- `W + W_tilde` 求和胜过单表: G/d:81, 84
- FastText 词向量等于字符 n-gram 向量之和: G/d:26, 103
- BPE 词表共 `k + 256` 个词元: G/d:28

## 向量化器关键旋钮 (command-table, 6 rows)
- `ngram_range=(1, 2)`: B/d:169
- `min_df=2`: B/d:170
- `max_df=0.95`: B/d:171
- `stop_words="english"` 不适用于情感分析: B/d:172
- `sublinear_tf=True` 采用 `1 + log(tf)`: B/d:173
- `get_feature_names_out`: B/d:155, 242

## 实用提示 (tips, 5 bullets)
- 标注少于 500 条先做 TF-IDF 基线: B/d:234
- 少于约 5 万条标注可用 TF-IDF 加权嵌入: B/d:195, 214
- 不可只凭类比准确率评判词向量: W/d:243
- 直接下载开源预训练向量: W/d:201, G/d:181
- GPT / BERT / T5 分词器约 30k-100k 次合并: G/d:177

## 默认值与常见数值 (defaults, 8 rows)
- `vector_size` 100，常见 100-300: W/d:188, 256
- gensim 窗口 5，手写实现窗口 2: W/d:189, W/c:22
- `negative` 5 与 `k_neg=5`: W/d:192, W/c:58
- `sg` 1 为 Skip-gram，低频词效果更好: W/d:191, 27
- 初始化 `rng.normal(0, 0.1, size=(vocab_size, dim))`: W/d:79
- `x_max` 100，达到后权重取 1.0: G/d:60, 70
- `alpha` 0.75 抑制高频词对: G/d:60, 84
- 3 至 6 字符 n-gram 带 `<` 与 `>` 边界: G/d:90, 103

## 故障排查 (troubleshooting, 8 rows)
- "not good at all" 与 "excellent" 语义混淆: B/d:184-189；二元词组方案: B/d:169
- Zoomer-approved 未登录词问题及子词嵌入方案: B/d:191, W/d:220, G/d:16
- bank 多义词冲突需用上下文嵌入: W/d:216-218
- 未归一化时长度偏置长文档: B/d:142
- 情感任务中停用词含关键否定词: B/d:172, 234
- 范数小于 0.01 或大于 100 属训练缺陷: W/d:241
- 分词器与模型不匹配切勿混换: G/d:212, 235
- 10 万篇文档须保持稀疏格式: B/d:163

## 缩写词表 (glossary, 8 bullets)
- BoW 仅计词频并丢弃词序: B/d:22, 255
- TF 与 DF 定义: B/d:256-257
- IDF 压低全局常见词权重: B/d:258
- CBOW 由上下文预测中心词: W/d:25
- Skip-gram 由中心词预测上下文并成为默认: W/d:24, 27
- GloVe 全局向量与共现分解: G/d:24, W/d:203
- OOV 使 Word2Vec/GloVe 失效: G/d:253, W/d:261
- BPE 合并最高频相邻符号对: G/d:28, 252

## 常见问题 (qa, 5 bullets)
- TF-IDF 胜出场景为垃圾邮件、主题、日志、少数据、低延迟与可解释性: B/d:177-180
- 10 万词表全量 softmax 过慢，故转为二分类任务: W/d:37
- `king - man` 捕获“皇室”向量方向: W/d:172
- 拼写错误、新词与复杂构词场景选用 FastText: G/d:211
- 微调预训练 LLM 时不得自建分词器: G/d:237
