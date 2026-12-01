---
id: research-agent-pipeline
title: 从零构建研究智能体流水线
code: RP
subtitle: 生成假设、检索论文、沙盒运行实验、统计评估结果并发布带引用的报告。
hue: 165
sources: phases/19-capstone-projects/05-autonomous-research-agent, phases/19-capstone-projects/50-hypothesis-generator, phases/19-capstone-projects/51-literature-retrieval, phases/19-capstone-projects/52-experiment-runner, phases/19-capstone-projects/53-result-evaluator, projects/research-report-agent
source_hash: e3bed71e0634229b
---

## 研究闭环架构
type: architecture
from: phases/19-capstone-projects/50-hypothesis-generator/docs/en.md, phases/19-capstone-projects/51-literature-retrieval/docs/en.md, phases/19-capstone-projects/52-experiment-runner/docs/en.md, phases/19-capstone-projects/53-result-evaluator/docs/en.md, phases/19-capstone-projects/05-autonomous-research-agent/docs/en.md

```arch
node | gen | 1,1 | HypothesisGenerator | 第 50 课、排序队列 | model
node | ret | 2,1 | RetrievalClient | 第 51 课、BM25 + 引用图 | store
node | run | 3,1 | ExperimentRunner | 第 52 课、子进程限额 | process
node | eval | 4,1 | Evaluator | 第 53 课、配对 t 检验 | process
node | seed | 1,2 | 种子提示词 | 温度爬坡 | client
node | tree | 2,2 | 树搜索 | 新颖度、质量、预算 | process
node | write | 3,2 | LaTeX Writer | 视觉审阅反馈 | model
node | rev | 4,2 | 评审集成 | 5 位裁判 | model
edge | seed | gen |
edge | gen | ret | 队头假设
edge | ret | run | 尚未定论
edge | run | eval | ExperimentResult
edge | eval | gen | 判定结论
edge | tree | write | 最优分支
edge | write | rev | 初稿
```

## 运行方式
type: command-table
span: 2
from: phases/19-capstone-projects/50-hypothesis-generator/code/main.py, phases/19-capstone-projects/51-literature-retrieval/code/main.py, phases/19-capstone-projects/52-experiment-runner/code/main.py, phases/19-capstone-projects/53-result-evaluator/code/main.py, phases/19-capstone-projects/05-autonomous-research-agent/code/main.py, phases/19-capstone-projects/05-autonomous-research-agent/docs/en.md, projects/research-report-agent/README.md, projects/research-report-agent/solution/run_report.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 第 50 至 53 课演示，输出 JSON |
| `python main.py` | 第 05 课树搜索，$30 预算上限 |
| `docker run --network=none --memory=8g --cpus=2 --pids-limit=256 --read-only` | 单个实验的隔离沙盒环境 |
| `run_report.py "<question>" --out out/ --code <dir>` | 输出报告、轨迹与证据 JSON |
| `run_report.py --eval heldout/questions.json` | 评估公开测试样例集 |
| `run_report.py "<question>" --model replay --cassette <file>` | 基于录制回复回放规划 |
| `run_report.py "<question>" --corpus <dir> --compare <old>/report.json` | 生成 `changes.json` 变更对比 |
| `project_test.py research-report-agent --stage <n> --path <dir>` | 评测指定阶段及之前所有阶段 |

## 代码中的循环调用
type: task-table
span: 2
from: phases/19-capstone-projects/50-hypothesis-generator/code/main.py, phases/19-capstone-projects/51-literature-retrieval/code/main.py, phases/19-capstone-projects/52-experiment-runner/code/main.py, phases/19-capstone-projects/53-result-evaluator/code/main.py

| 任务 | 代码 |
|---|---|
| 配置温度爬坡 | `GeneratorConfig(n_passes=4, t_min=0.2, t_max=1.1)` |
| 生成并排序假设 | `queue, logs = generator.run(seed_prompt)` |
| 构建文献检索器 | `build_client(RetrievalConfig(top_k_lexical=5, max_hops=2))` |
| 检索相关论文 | `result = client.search(query)` |
| 运行单个实验规约 | `ExperimentRunner().run(spec)` |
| 扫描单个超参数 | `AblationRunner(runner).sweep(base, "k", [4, 8, 16, 32])` |
| 指定评估指标 | `MetricSpec(name="perplexity", direction=LOWER, scale=LOG)` |
| 判定候选与基线差异 | `evaluator.evaluate(1, metric_spec, candidates, baselines)` |

## 定义沙盒化实验规约
type: annotated-code
lang: python
from: phases/19-capstone-projects/52-experiment-runner/code/main.py, phases/19-capstone-projects/52-experiment-runner/docs/en.md

```python
base = ExperimentSpec(
    spec_id="demo_base", hypothesis_id=1,
    script_path=script,                       # 标准输出打印单行 json
    config={"k": 16, "steps": 4, "sleep_s": 0.0},
    seed=7,                                   # 作为 config["__seed"] 传入
    wall_timeout_s=15.0,                      # 硬超时，超时即强杀进程
    memory_cap_mb=256,                        # 软上限，轮询 RSS 内存
    metric_keys=["perplexity", "final_loss"],
)
runner = ExperimentRunner()
base_result = runner.run(base)                # 终态：ok、timeout、oom、crash
base_result.to_dict()                         # 指标、peak_rss_mb、stderr_tail
ablate(base, "k", [4, 8])                     # 生成 spec_id demo_base_k_4
```

## 报告智能体执行流程
type: flow
from: projects/research-report-agent/solution/report_agent/pipeline.py, projects/research-report-agent/solution/report_agent/critic.py, projects/research-report-agent/solution/report_agent/writer.py, projects/research-report-agent/solution/report_agent/planner.py, projects/research-report-agent/README.md

1. **index**: `BM25Index(documents)` 在 Rust 中完成 Markdown 语料排序。
2. **plan**: `plan_research` 将问题拆分为最多 4 个研究维度。
3. **gather**: `gather_snippets` 每个维度保留 3 条带偏移的片段。
4. **write**: `write_report` 组织带 `[S1]` 锚点标记的陈述句。
5. **verify**: `review` 为每句打分，`apply_verdicts` 剔除不合格句子。
6. **state**: `decide_state` 返回 completed、needs_review 或 failed。
7. **publish**: `write_outputs` 输出 report.html、report.json 与 trace.json。

## 评分与公式
type: concepts
from: phases/19-capstone-projects/50-hypothesis-generator/docs/en.md, phases/19-capstone-projects/51-literature-retrieval/docs/en.md, phases/19-capstone-projects/53-result-evaluator/docs/en.md, phases/19-capstone-projects/05-autonomous-research-agent/code/main.py, projects/research-report-agent/solution/report_agent/evaluate.py

- **余弦距离**: 单位向量上的 `1 - dot(a, b)`。
- **rank_score**: 0.4 新颖度 + 0.3 具体性 + 0.3 可测性。
- **final_score**: 0.5 归一化 BM25 + 0.3 图得分 + 0.2 时效性。
- **graph_score**: 词法直中计 1，1 跳计 0.6，2 跳计 0.3。
- **节点得分**: 新颖度 0.4 + 质量 0.5 + 预算权重 0.1。
- **相对提升**: 越低越优时计算 `(baseline - candidate) / abs(baseline)`。
- **配对 t 检验**: `t_stat = mean / sqrt(variance / n)`，自由度为 `n - 1`。
- **报告得分**: `100 x (0.4 精确率 + 0.3 召回率 + 0.3 事实准确性)`。

## 循环默认值
type: defaults
from: phases/19-capstone-projects/50-hypothesis-generator/code/main.py, phases/19-capstone-projects/51-literature-retrieval/code/main.py, phases/19-capstone-projects/52-experiment-runner/code/main.py, phases/19-capstone-projects/53-result-evaluator/code/main.py

| 参数 | 默认值 | 说明 |
|---|---|---|
| `n_passes` | 6 | `t_min` 从 0.2 升到 `t_max` 1.2 |
| `novelty_threshold` | 0.25 | 低于此距离判定为重复假设 |
| BM25 `k1`、`b` | 1.5 | `b` 为 0.75 |
| `top_k_lexical` | 10 | 引文图游走的初始种子数 |
| `max_hops` | 2 | 超过 2 的值会被截断 |
| `wall_timeout_s` | 30.0 | `memory_cap_mb` 为 512 |
| `improvement_threshold` | 0.02 | 更小的变化视为噪声 |
| `significance_threshold` | 0.05 | 高于该 p 值视为噪声 |

## 报告智能体默认值
type: defaults
from: projects/research-report-agent/solution/report_agent/critic.py, projects/research-report-agent/solution/report_agent/evaluate.py, projects/research-report-agent/solution/report_agent/writer.py, projects/research-report-agent/solution/report_agent/planner.py, projects/research-report-agent/solution/run_report.py, projects/research-report-agent/README.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--model` | rules | 也可选 replay 或 live |
| 预算 `max_steps` | 50 | 触发 `BudgetExceeded` 记为失败 |
| 预算 `max_tokens` | 20000 | `estimate_tokens` 按 `len / 4` 估算 |
| `review` 阈值 | 0.6 | 保留句子所需的词重叠阈值 |
| `citation_precision` 阈值 | 0.8 | 比评审器更严格 |
| `max_facets` | 4 | 概览、机理、风险、时机 |
| `max_sentences` | 3 | 每个章节句数上限 |
| 参考得分 | 87.5 | 6 道公开问题满分 100 |

## 常见故障与修复
type: troubleshooting
from: phases/19-capstone-projects/50-hypothesis-generator/code/main.py, phases/19-capstone-projects/50-hypothesis-generator/docs/en.md, phases/19-capstone-projects/52-experiment-runner/docs/en.md, phases/19-capstone-projects/53-result-evaluator/docs/en.md, phases/19-capstone-projects/53-result-evaluator/code/main.py, phases/19-capstone-projects/05-autonomous-research-agent/code/main.py, projects/research-report-agent/solution/report_agent/critic.py, projects/research-report-agent/solution/report_agent/planner.py, projects/research-report-agent/README.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| 日志报错 `parse:no hypothesis block found` | 回复缺少带标签的结构块 | 将温度控制在 1.2 及以下 |
| 每一轮都记为 `duplicate` | 草稿共用大部分名词 | 拓宽种子提示词后重跑 |
| `terminal` 为 `crash` 但已有指标 | 脚本非零退出码 | 修复脚本；部分运行均视作失败 |
| 抛出 `PairingError` | 两组结果的随机种子列表不一致 | 用相同种子列表重跑实验臂 |
| 提升幅度大但判为 `noise` | 配对数少于 2，无有效 p 值 | 补充更多随机种子 |
| 节点触发 `loss_diverged` | 损失值超过 4.0 | 剪掉该分支，扩展其余分支 |
| 句子因名称或数字不在源文被删 | 替换了实体名或改动了数值 | 保持抽取式写作 |
| 规划 `source` 为 `rules-fallback` | 模型 JSON 无效或磁带未命中 | 检查规划备注，重录回放磁带 |

## 常见问题
type: qa
from: phases/19-capstone-projects/50-hypothesis-generator/docs/en.md, phases/19-capstone-projects/51-literature-retrieval/docs/en.md, phases/19-capstone-projects/52-experiment-runner/docs/en.md, phases/19-capstone-projects/53-result-evaluator/docs/en.md, projects/research-report-agent/stages/05-verify-every-claim/docs/en.md

- **为何要采用温度爬坡?** 后续轮次鼓励发散；低于 0.2 模型只会复述种子提示。
- **为何要沿引文图游走?** 能找回与查询用词不同但相关的论文。
- **为何限制最多两跳?** 三跳会导致候选集爆炸并严重跑题。
- **为何放入子进程运行?** 不可信实验代码绝不能拖垮编排器进程。
- **为何每次只扫一个旋钮?** 全因子组合扫描呈指数级膨胀。
- **为何采用配对检验?** 每个种子产出成对差值，噪声基线就是差值的标准误。
- **`needs_review` 算失败吗?** 不算。它精确标出了需要人工复核的位置。
