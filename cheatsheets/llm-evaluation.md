---
id: llm-evaluation
title: 大语言模型评测体系
code: EL
subtitle: 规范化任务定义、指标打分、细则裁判、置信度校准、区间排序与长上下文压力测试。
hue: 80
sources: phases/10-llms-from-scratch/10-evaluation, phases/11-llm-engineering/10-evaluation, phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation, phases/19-capstone-projects/27-eval-harness-fixture-tasks, phases/19-capstone-projects/41-eval-pipeline, phases/19-capstone-projects/49-lm-eval-harness, phases/19-capstone-projects/70-task-spec-format, phases/19-capstone-projects/71-classical-metrics, phases/19-capstone-projects/72-code-exec-metric, phases/19-capstone-projects/73-perplexity-calibration, phases/19-capstone-projects/74-leaderboard-aggregation, phases/19-capstone-projects/75-end-to-end-eval-runner
source_hash: f41ffc5fe2795abd
---

## 端到端评测运行器
type: architecture
from: phases/19-capstone-projects/75-end-to-end-eval-runner/docs/en.md, phases/19-capstone-projects/75-end-to-end-eval-runner/code/main.py, phases/19-capstone-projects/72-code-exec-metric/code/main.py

```arch
node | tasks | 1,1 | tasks.jsonl | validate_file
node | adapter | 2,1 | ModelAdapter | generate(prompt, task)
node | post | 3,1 | post_process | 每任务一条后处理规则
node | metric | 4,1 | score | 按 metric_name 分发
node | calib | 1,2 | CalibrationReport | ece, brier
node | board | 2,2 | aggregate | JSON 与 markdown
node | runs | 3,2 | EvalRun | 每模型每任务一条
node | exec | 4,2 | run_candidate | 子进程，限时 3 秒
edge | tasks | adapter | 渲染
edge | adapter | post | 文本
edge | post | metric |
edge | post | exec | code_exec
edge | metric | runs | 分数
edge | exec | runs | 分数
edge | adapter | calib | 置信度
edge | runs | board |
edge | calib | board | 报告
```

## 单条任务评分流程
type: flow
from: phases/19-capstone-projects/75-end-to-end-eval-runner/docs/en.md, phases/19-capstone-projects/75-end-to-end-eval-runner/code/main.py, phases/19-capstone-projects/70-task-spec-format/docs/en.md

1. **渲染提示词**: 先拼少样本示例，空一行后接当前题目。
2. **模型适配器**: `generate(prompt, task)` 返回文本与置信度，运行器同时计时。
3. **post_process**: 按任务指定的单一后处理规则清洗输出。
4. **分发打分**: 文本指标调用 `score`，代码执行调用 `run_candidate`。
5. **EvalRun**: 生成一条包含得分与指标名称的评测记录。
6. **校准缓冲区**: 追加 `(confidence, correct)` 观测对。
7. **正确性判定**: exact_match/accuracy/code_exec 需得 1 分，分级指标需达 0.5 分。

## 选型并运行指标
type: task-table
span: 2
from: phases/19-capstone-projects/70-task-spec-format/code/main.py, phases/19-capstone-projects/71-classical-metrics/code/main.py, phases/11-llm-engineering/10-evaluation/code/eval_framework.py, phases/10-llms-from-scratch/10-evaluation/docs/en.md, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/docs/en.md

| 任务 | 代码 |
|---|---|
| 算术题打分 | `"exact_match"` 配合 `"strip_whitespace"` |
| 单选/多选题打分 | `"exact_match"` 配合 `"extract_letter"` |
| 生成代码功能打分 | `"code_exec"` 配合 `"extract_code_block"` |
| 摘要生成打分 | `"rouge_l"` 或 `"bleu_4"` |
| 计算通过率置信区间 | `wilson_confidence_interval(successes, total, z=1.96)` |
| 按两两对战胜负排名 | `ELOTracker(k=32, initial_rating=1500)` |
| 构造大海捞针样本 | `build_haystack(filler_text, needle, depth_ratio, total_tokens)` |
| 运行公开标准基准 | `lm_eval --model hf --model_args pretrained=<model> --tasks mmlu` |

## 评测框架 API 速查
type: annotated-code
lang: python
from: phases/19-capstone-projects/70-task-spec-format/code/main.py, phases/19-capstone-projects/70-task-spec-format/docs/en.md, phases/19-capstone-projects/71-classical-metrics/code/main.py, phases/19-capstone-projects/72-code-exec-metric/code/main.py, phases/19-capstone-projects/73-perplexity-calibration/code/main.py, phases/19-capstone-projects/74-leaderboard-aggregation/code/main.py

```python
tasks, errors = validate_file("tasks.jsonl")     # 有错误时拒绝继续运行
s = score("f1", prediction, targets)             # 取多参考答案中的最高 F1
s = score_code_exec(prediction, assertions)      # 通过数/总断言，限时 3 秒
p = pass_at_k(n=10, c=3, k=5)                    # 无偏 pass@k 估计量
report = CalibrationReport.from_predictions(confidences, correct)
report.ece, report.brier, report.populated_bins  # 默认划分 bins=10 个分桶
ppl = perplexity(neg_log_probs, token_counts)    # exp(总 NLL / Token 总数)
rows = aggregate(runs, b=500, alpha=0.05)        # 均值、自助置信区间与胜率
print(render_markdown(rows))                     # 生成可直接贴进 PR 的表格
```

## 后处理清洗规则
type: command-table
from: phases/19-capstone-projects/70-task-spec-format/docs/en.md, phases/19-capstone-projects/70-task-spec-format/code/main.py

| 规则名 | 处理行为 |
|---|---|
| `none` | 原样返回输出字符串 |
| `strip_whitespace` | 去除首尾空白字符 |
| `lower` | 全部转为小写字母 |
| `extract_letter` | 提取首个 `[A-E]` 字母，用于选择题 |
| `extract_code_block` | 提取首个围栏代码块正文，用于编程题 |
| `extract_first_line` | 提取首个非空行，用于摘要或分类标签 |

## 核心公式
type: concepts
from: phases/10-llms-from-scratch/10-evaluation/docs/en.md, phases/19-capstone-projects/71-classical-metrics/docs/en.md, phases/19-capstone-projects/72-code-exec-metric/docs/en.md, phases/19-capstone-projects/73-perplexity-calibration/docs/en.md

- **困惑度**: $\mathrm{PPL} = \exp\left(-\frac{1}{N} \sum_i \log P(\text{token}_i \mid \text{上下文})\right)$
- **Token F1**: $\frac{2 P R}{P + R}$，其中 P 与 R 为预测与参考词元的重叠率。
- **BLEU-4**: 简短惩罚系数乘以 $p_1$ 到 $p_4$ 精确率的几何平均值。
- **简短惩罚**: $c \ge r$ 时取 1，否则为 $\exp(1 - r / c)$。
- **ROUGE-L**: 基于最长公共子序列（LCS）分别算参考召回与候选精确，再求 F1。
- **pass@k**: $n$ 次采样通过 $c$ 次时，公式为 $1 - \binom{n - c}{k} / \binom{n}{k}$。
- **ECE**: 各分桶内置信度与准确率之差，按分桶样本占比加权求和。
- **Brier 分数**: $\mathrm{mean}((p_i - y_i)^2)$，能惩罚 ECE 忽略的概率离散度。

## 样本量与统计置信度
type: command-table
from: phases/11-llm-engineering/10-evaluation/docs/en.md

| 90% 通过率下的用例数 | 95% 置信区间宽度与检出能力 |
|---|---|
| 50 | ±19 个百分点，无法检出 5% 的性能退化 |
| 100 | ±12 个百分点，勉强可用 |
| 200 | ±9 个百分点，具备实用区分度 |
| 500 | ±5 个百分点，可自信判定差异 |
| 1000 | ±3 个百分点，可做高精度对比 |

## 代码默认值
type: defaults
from: phases/19-capstone-projects/72-code-exec-metric/code/main.py, phases/19-capstone-projects/70-task-spec-format/code/main.py, phases/19-capstone-projects/73-perplexity-calibration/code/main.py, phases/19-capstone-projects/73-perplexity-calibration/docs/en.md, phases/19-capstone-projects/74-leaderboard-aggregation/code/main.py, phases/19-capstone-projects/75-end-to-end-eval-runner/code/main.py, phases/10-llms-from-scratch/10-evaluation/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `DEFAULT_TIMEOUT_S` | 3.0 | 单任务超时秒数（`MAX_TIMEOUT_S` 为 30.0） |
| `OUTPUT_CAP_BYTES` | 256 * 1024 | 超出后结果记为 "output overflow" |
| `FEW_SHOT_MAX` | 8 | 每个任务至多包含的少样本示例数 |
| ECE `bins` | 10 | 论文横向对比惯例常取 15 |
| 自助采样 `b` | 500 | 底层辅助函数默认用 1000 |
| `alpha` | 0.05 | 对应 95% 百分位置信区间 |
| `max_workers` | 8 | `run_eval` 并发线程池大小 |
| ELO `k` | 32 | 初始评分 1500 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/73-perplexity-calibration/docs/en.md, phases/19-capstone-projects/41-eval-pipeline/docs/en.md, phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/docs/en.md, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/docs/en.md, phases/19-capstone-projects/74-leaderboard-aggregation/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 困惑度小于 1 | 适配器返回了 log p 而非 -log p | 取负号，函数本身也会拒绝负 NLL |
| 困惑度虚低、好得反常 | 把填充 Token 计入了分母 | 仅统计非填充（non-pad）有效 Token |
| LLM 裁判得分大量缺失 | 非法 JSON 产生 NaN 被均值忽略 | 将解析异常捕获为显式失败项 |
| 裁判给自家模型打高分 | 同源自我偏袒会虚高 10-20% | 换用不同模型家族担任裁判 |
| 成对裁判总是偏爱第一个答案 | 存在位置偏见（Position bias） | 随机打乱顺序并正反各跑一次 |
| 平均分 0.85 但用户频繁投诉 | 均值掩盖了 5% 的灾难性失败 | 单独检查底部分位最差样本 |
| 大海捞针全过但真实长文档翻车 | NIAH 仅测试单点表层检索 | 补充 RULER 或多跳推理评测 |
| 单一任务主导了榜单总均分 | 该任务分数在 [0, 100] 而非 [0, 1] | 统一归一化返回 [0, 1] 区间分数 |

## 缩略词
type: glossary
from: phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/docs/en.md, phases/19-capstone-projects/73-perplexity-calibration/docs/en.md, phases/10-llms-from-scratch/10-evaluation/docs/en.md, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/docs/en.md

- **EM**: 精确匹配（Exact Match），规范化后每题记 1 或 0。
- **ECE**: 期望校准误差，衡量预测置信度与实际准确率之间的差距。
- **MMLU**: 大规模多任务语言理解基准，覆盖 57 个学科共 15,908 题。
- **HumanEval**: 包含 164 道 Python 函数补全编程题。
- **SWE-bench**: 来自 12 个 Python 仓库的 2,294 个真实 GitHub Issue。
- **NIAH**: 大海捞针测试，在填充文本中埋入事实再提问检索。
- **MRCR**: 多轮指代消解长上下文测试，含 8、24 或 100 根「针」。
- **RAGAS**: 检索增强生成评估框架，包含四项核心 RAG 指标。

## 常见问题
type: qa
from: phases/11-llm-engineering/10-evaluation/docs/en.md, phases/19-capstone-projects/27-eval-harness-fixture-tasks/docs/en.md, phases/19-capstone-projects/74-leaderboard-aggregation/docs/en.md, phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/docs/en.md, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/docs/en.md

- **评测集至少需要多少条用例？** 支撑上线决策至少 200 条；对比相近模型需 500 条以上。
- **为什么有了 pass@k 还要汇报 pass@1？** pass@k 会掩盖模型「试二十次才蒙对一次」的低稳定性。
- **什么时候才能断言两个模型真有差异？** 当配对差异的自助法置信区间完全不包含 0 时。
- **什么时候可以信任一个 LLM 裁判？** 与人类标注的 Spearman 相关系数达到 0.7 及以上。
- **长上下文模型的真实有效长度是多少？** 有效推理长度通常只有标称窗口的 25% 到 50%。

## 实用技巧
type: tips
from: phases/11-llm-engineering/10-evaluation/docs/en.md, phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/docs/en.md, phases/19-capstone-projects/49-lm-eval-harness/docs/en.md, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/docs/en.md

- 将评分细则的每档分值锚定到可观测行为，可使裁判方差降低 30-40%。
- 锁定裁判模型名称及其具体快照版本号。
- 在排行榜中按文件哈希锁定任务集版本。
- 不要只对比总分，务必用 `--include-per-example` 逐题比对预测差异。
- 将评测用例与提示词示例、训练集严格物理隔离。
- 在 0、0.25、0.5、0.75 和 1.0 等不同深度位置全面测试大海捞针。
