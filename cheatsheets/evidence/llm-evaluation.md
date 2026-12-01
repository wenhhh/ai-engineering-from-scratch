# Evidence: cheatsheets/llm-evaluation.md

缩写: P10 = phases/10-llms-from-scratch/10-evaluation, P11 = phases/11-llm-engineering/10-evaluation, P05E = phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks, P05L = phases/05-nlp-foundations-to-advanced/28-long-context-evaluation, L27 = phases/19-capstone-projects/27-eval-harness-fixture-tasks, L41 = phases/19-capstone-projects/41-eval-pipeline, L49 = phases/19-capstone-projects/49-lm-eval-harness, L70 = phases/19-capstone-projects/70-task-spec-format, L71 = phases/19-capstone-projects/71-classical-metrics, L72 = phases/19-capstone-projects/72-code-exec-metric, L73 = phases/19-capstone-projects/73-perplexity-calibration, L74 = phases/19-capstone-projects/74-leaderboard-aggregation, L75 = phases/19-capstone-projects/75-end-to-end-eval-runner, d = docs/en.md, c = code/main.py.

## 端到端评测运行器 (architecture, 8 nodes, 9 edges)
- tasks.jsonl 与校验: L75/d:26, L70/c:192
- ModelAdapter generate(prompt, task): L75/d:50-53, L75/c:56-59
- post_process: L75/d:29, L70/c:241
- score 与 metric_name 分发: L75/d:30-31, L71/c:146
- run_candidate 子进程限时 3 秒: L75/d:32, L72/c:30, 151
- 每组 (model, task) 一条 EvalRun: L75/d:33, L74/d:36
- CalibrationReport 计算 ece 与 brier: L75/d:35-36, L73/c:189-199
- aggregate 输出 JSON + markdown: L75/d:37-39, L74/c:169, 241, 254
- 适配器置信度边: L75/d:35, L75/c:49-53

## 单条任务评分流程 (flow, 7 steps)
1. 渲染少样本与题目，中间留空行: L75/d:75, L70/d:90-99
2. 计时调用适配器获取文本与置信度: L75/d:76, 58-59
3. 按任务规则执行 post_process: L75/d:77, L70/d:63
4. 分发至 score 或 run_candidate: L75/d:78, 30-32
5. 记录 EvalRun: L75/d:79
6. 将 (confidence, correct) 写入校准缓冲: L75/d:80, L75/c:171-172
7. exact_match/accuracy/code_exec 需 1.0，分级指标需 >= 0.5: L75/d:82, L75/c:99-102

## 选型并运行指标 (task-table, 8)
- 算术 exact_match 加 strip_whitespace: L70/c:25-35, L70/d:42
- 选择题 exact_match 加 extract_letter: L70/c:36, L70/d:53, 108
- code_exec 加 extract_code_block: L70/c:37, L70/d:109
- 摘要 rouge_l 或 bleu_4: L70/c:39
- wilson_confidence_interval(successes, total, z=1.96): P11/code/eval_framework.py:183
- ELOTracker(k=32, initial_rating=1500): P10/d:215-216
- build_haystack(filler_text, needle, depth_ratio, total_tokens): P05L/d:60
- lm_eval --model hf --model_args pretrained=... --tasks mmlu: P10/d:426

## 评测框架 API 速查 (annotated-code, 9 lines)
- validate_file 返回 validated 与 errors，有错即拒绝运行: L70/c:192-194, L70/d:86
- score(metric_name, prediction, targets) 取多参考最优 F1: L71/c:146, L71/d:65, 123
- score_code_exec(prediction, assertions, timeout_s=DEFAULT_TIMEOUT_S) 返回 passed / total: L72/c:246, L72/d:41
- pass_at_k(n, c, k) 无偏估计量: L72/c:253, L72/d:80
- CalibrationReport.from_predictions(confidences, correct, bins=10) 返回 ece、brier、populated_bins: L73/c:189-199
- perplexity(neg_log_probs, token_counts) 计算 exp(total nll / tokens): L73/c:53, L73/d:29-32
- aggregate(runs, b=500, alpha=0.05) 计算均值、CI 与胜率: L74/c:169-173, L74/d:54
- render_markdown(rows) 生成可贴进 PR 的表格: L74/c:241, L75/d:104

## 后处理清洗规则 (command-table, 6)
- none 原样返回字符串: L70/d:105, L70/c:26
- strip_whitespace: L70/d:106, L70/c:27
- lower: L70/d:107, L70/c:28
- extract_letter [A-E] 用于选择题: L70/d:108, L70/c:29
- extract_code_block 用于代码题: L70/d:109, L70/c:30
- extract_first_line 用于摘要或分类: L70/d:110, L70/c:31

## 核心公式 (concepts, 8)
- 困惑度公式: P10/d:71
- Token F1 公式: L71/d:51, 59-61
- BLEU-4 由 p_1..p_4 几何平均加简短惩罚: L71/d:71, 85
- 简短惩罚公式: L71/d:82
- ROUGE-L 基于 LCS 算召回与精确再求 F1: L71/d:93
- pass@k 公式: L72/d:83
- ECE 分桶加权误差: L73/d:39-47
- Brier mean((p_i - y_i)^2) 惩罚离散度: L73/d:56-58

## 样本量与统计置信度 (command-table, 5)
- 50 用例 ±19 点，无法检出 5% 退化: P11/d:162
- 100 用例 ±12 点，勉强: P11/d:163
- 200 用例 ±9 点，可以: P11/d:164
- 500 用例 ±5 点，自信: P11/d:165
- 1000 用例 ±3 点，精确: P11/d:166

## 代码默认值 (defaults, 8)
- DEFAULT_TIMEOUT_S 3.0，MAX_TIMEOUT_S 30.0: L72/c:30-31
- OUTPUT_CAP_BYTES 256 * 1024，"output overflow": L72/c:32, L72/d:76
- FEW_SHOT_MAX 8: L70/c:42, L70/d:61
- ECE bins 10，对比惯例 15: L73/c:189, L73/d:50
- bootstrap b 500，底层辅助 1000: L74/c:102, 171, L74/d:102
- alpha 0.05: L74/c:172, L74/d:102
- max_workers 8: L75/c:141, L75/d:67
- ELO k 32，初始 1500: P10/d:216

## 故障排查 (troubleshooting, 8)
- 困惑度低于 1 源于 log p 与 -log p 符号反了: L73/d:35
- 填充 Token 计入分母: L41/d:47
- 非法 JSON 生成 NaN 被均值丢弃: P05E/d:37
- 同源自我偏袒虚高 10-20%: P05E/d:173
- 位置偏见需随机顺序跑双向: P05E/d:174
- 均值 0.85 掩盖 5% 灾难样本，查底部分位: P05E/d:175
- 仅测 NIAH 不够，补充 RULER 或多跳测试: P05L/d:133
- [0, 100] 量纲任务主导均分: L74/d:58

## 缩略词 (glossary, 8)
- EM 每题 1.0 或 0.0: L71/d:47, P05E/d:14
- ECE 期望校准误差: L73/d:39
- MMLU 15,908 题、57 学科: P10/d:503
- HumanEval 164 题: P10/d:504
- SWE-bench 2,294 题、12 仓库: P10/d:505
- NIAH 大海捞针: P05L/d:26, 189
- MRCR 8、24、100 根针: P05L/d:32
- RAGAS 四项 RAG 指标: P05E/d:20

## 常见问题 (qa, 5)
- 决策需 200 例，相近系统需 500+: P11/d:168
- pass@k 掩盖二十次蒙对一次: L27/d:90-92
- 配对自助置信区间不含零: L74/d:100
- Spearman 相关系数 0.7: P05E/d:51
- 有效推理长度约为标称的 25-50%: P05L/d:47

## 实用技巧 (tips, 6)
- 行为锚定细则降 30-40% 方差: P11/d:104
- 冻结裁判模型与版本: P05E/d:38
- 按哈希锁定任务文件: L49/d:166
- 对比预测差异 --include-per-example: L49/d:132, 167, L49/c:478
- 评测集与提示词、训练集严格隔离: P11/d:199
- 测试深度 0、0.25、0.5、0.75、1.0: P05L/d:134
