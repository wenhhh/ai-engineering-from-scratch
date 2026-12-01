# Evidence: cheatsheets/summarization-qa-nli.md

缩写: P05 = phases/05-nlp-foundations-to-advanced. S = P05/12-text-summarization, Q = P05/13-question-answering, M = P05/18-multilingual-nlp, N = P05/21-nli-textual-entailment. d = docs/en.md, c = code/main.py.

## 带 NLI 门禁的有据问答 (architecture, 6 nodes, 5 edges)
- 问题输入: Q/d:28
- 检索器取 Top-k 段落: Q/d:28
- 阅读器抽取跨度或 LLM 生成答案: Q/d:26-30, 167
- NLI 校验上下文是否蕴含答案，非蕴含即编造: N/d:21, 92-101
- 语料库支持 BM25、稠密或混合检索: Q/d:145, 168
- 输出答案或拒绝回答: Q/d:106, 121

## TextRank 分步流程 (flow, 5 steps)
1. sentence_split 按 . ! ? 切分，n <= top_k 时全部返回: S/c:6-7, 22-24
2. similarity = 重叠词数 / (log(len1+1) + log(len2+1)): S/c:10-17
3. new_scores 为 1 - damping 加阻尼加权邻居得分: S/c:33-39
4. 低于 epsilon 或达 iterations 轮停止: S/c:20, 33, 40-42
5. 取 Top-k 并恢复文档原序: S/c:45-47

## 代码中的任务函数 (task-table, 8 rows)
- textrank(text, top_k=3, damping=0.85, iterations=50, epsilon=1e-4): S/d:58
- pipeline("summarization", model="facebook/bart-large-cnn"): S/d:95
- summarizer(article, max_length=120, min_length=60, do_sample=False): S/d:99
- rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True): S/d:110
- pipeline("question-answering", model="deepset/roberta-base-squad2"): Q/d:43
- 传入 handle_impossible_answer=True: Q/d:59
- exact_match(pred, gold) 与 token_f1(pred, gold): Q/c:16, 20
- zs(text, candidate_labels=labels): N/d:84

## NLI 与忠实度校验 (annotated-code, 10 lines)
- nli text-classification 流水线，facebook/bart-large-mnli，top_k=None: N/d:60-62
- nli({"text": premise, "text_pair": hypothesis})[0]: N/d:67
- zero-shot-classification 流水线: N/d:79
- zs 调用输出按得分排序: N/d:84-87
- is_faithful 函数体: N/d:95-98

## SQuAD 文本归一化 (annotated-code, 9 lines)
- normalize 去除冠词与标点: Q/c:9-13
- exact_match("June 29th, 2007", "June 29, 2007") 为 0，token_f1 为 0.67: Q/c:67, Q/d:115
- "29 June 2007" 得 EM 0、F1 1.00: Q/c:68
- refusal_from_score(top_retrieval_score, threshold=0.3): Q/c:34-35

## 评估指标体系 (concepts, 8 bullets)
- ROUGE-1、ROUGE-2 一元与二元重叠: S/d:28
- ROUGE-L 最长公共子序列，40 良、50 优: S/d:28
- EM 归一化后严格匹配否则 0: Q/d:115
- Token F1 部分得分 2PR/(P+R): Q/d:115, Q/c:29-31
- BERTScore 上下文嵌入相似度并与 ROUGE 并报: S/d:121, 127
- G-Eval 思维链 LLM 裁判约 80% 一致: S/d:124-125
- 实体级 F1 标记仅见于摘要的实体: S/d:144
- RAGAS 四个维度: Q/d:126-131

## 常见问答 (qa, 5 bullets)
- 抽取式更稳妥，生成式须查事实性: S/d:146
- 零样本转 NLI 假设取最高蕴含: N/d:47
- 源语言优先选高资源近亲如印地语: M/d:48-50
- 分语种准确率避免均值掩盖长尾: M/d:143
- RAGAS 无参考四维评分: Q/d:126, 133

## 实践提示 (tips, 6 bullets)
- 开启 ROUGE 词干还原区分 running 与 run: S/d:115
- 汇报 ROUGE-L、BERTScore、G-Eval 并用 50–100 人工样本校准: S/d:127
- 要求仅用上下文并明确拒答: Q/d:106, 111
- 检查 QA 返回的 score 字段: Q/d:59
- 零样本前先做 100 条人工核验: N/d:151
- 分块 Map-Reduce 而非截断: S/d:183

## 故障排查 (troubleshooting, 8 rows)
- 实体替换 "John Smith" / "John Brown" 需查实体: S/d:135, 144
- 数值漂移 "25,000" / "25 million" 用抽取式或事实验证: S/d:136, 146
- 忽略空答案得分致返回跨度，设 handle_impossible_answer=True: Q/d:59
- 检索漏召回导致阅读器失分，单测检索召回: Q/d:122
- 仅假设基线靠 not/never 达 ~60%，引入 ANLI: N/d:109-110, 42
- 单句 NLI 在文档上掉 20+ F1，改用 DocNLI 模型: N/d:111
- 模板波动 10+ 分，调优 hypothesis_template: N/d:90, 112
- 印地语词元膨胀 3–5x，查 fertility 与 byte_fallback=True: M/d:167, 171, 173

## 默认值与关键数字 (defaults, 8 rows)
- damping 0.85 默认值: S/d:88, S/c:20
- iterations 50、epsilon 1e-4 提前停止: S/c:20, 40
- max_length 120 配 min_length=60: S/d:99
- 拒答 threshold 0.3: Q/c:34, Q/d:178
- is_faithful 阈值 0.5: N/d:95, 98
- 少样本 100–500 条达英文 95–98%: M/d:28
- learning_rate 2e-5，更高易破坏对齐: M/d:131, 139
- 100–500 条样本用 num_train_epochs 5: M/d:130, 139

## 术语缩写 (glossary, 8 bullets)
- ROUGE 全称与 N-gram/LCS 重叠: S/d:28, 198
- SQuAD 全称与 EM + F1: Q/d:188
- NLI 三分类定义: N/d:18, 164
- RTE 早期名称: N/d:165
- MultiNLI 433k 对 10 文体标准语料: N/d:41
- ANLI 对抗数据集: N/d:42
- XLM-R 100 语种，Base 270M、Large 550M: M/d:35, 214
- NLLB 200 语种含 55 低资源: M/d:38, 215

## 模型选型清单 (command-table, 8 rows)
- facebook/bart-large-cnn 英文新闻 3–5 句: S/d:154
- google/pegasus-pubmed 科学论文: S/d:155
- philschmid/bart-large-cnn-samsum 对话: S/d:157
- deepset/roberta-base-squad2 段落抽答案: Q/d:143
- facebook/bart-large-mnli 轻量零样本: N/d:123
- cross-encoder/nli-deberta-v3-base 快速/边缘 NLI: N/d:122
- joeddav/xlm-roberta-large-xnli 多语言零样本: M/d:155, 85
- facebook/nllb-200-distilled-600M 200 语种翻译: M/d:157
