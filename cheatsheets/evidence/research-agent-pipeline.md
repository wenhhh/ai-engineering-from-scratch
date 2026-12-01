# Evidence: cheatsheets/research-agent-pipeline.md

缩写: L05 = phases/19-capstone-projects/05-autonomous-research-agent, L50 = phases/19-capstone-projects/50-hypothesis-generator, L51 = phases/19-capstone-projects/51-literature-retrieval, L52 = phases/19-capstone-projects/52-experiment-runner, L53 = phases/19-capstone-projects/53-result-evaluator, RRA = projects/research-report-agent, RA = RRA/solution/report_agent. d = docs/en.md, c = code/main.py.

## 研究闭环架构（architecture，8 个节点，7 条边）
- HypothesisGenerator 排序队列: L50/d:104, 110, 116
- RetrievalClient，BM25 加引用图: L51/d:21, 63, 113
- ExperimentRunner，带超时与内存上限的子进程: L52/d:12, 115
- Evaluator，配对 t 检验: L53/d:19, 124
- 种子提示词与温度爬坡: L50/d:52-53
- 按新颖度、质量与预算评分的树搜索: L05/d:19, 46
- 带视觉审阅反馈的 LaTeX Writer: L05/d:21, 49-52
- 5 位 LLM 裁判组成的评审集成: L05/d:55
- 队头进检索、未定论进运行器、结果进评估器、判定结论回流: L50/d:116, L53/d:130-143
- 最优分支送入写作器: L05/d:49

## 运行方式（command-table，8 行）
- 第 50 至 53 课 python3 code/main.py: L50/c:7, L51/c:7, L52/c:7, L53/c:8
- python main.py，$30 预算: L05/c:9, 182
- docker run --network=none --memory=8g --cpus=2 --pids-limit=256 --read-only: L05/d:84
- run_report.py "<question>" --out out/ --code: RRA/README.md:15-17, 20-22
- --eval heldout/questions.json: RRA/solution/run_report.py:5, 28-32
- --model replay --cassette: RRA/solution/run_report.py:38-44, 64-67, RRA/README.md:80
- --corpus 与 --compare 生成 changes.json: RRA/README.md:73-78, RRA/solution/run_report.py:73-80
- project_test.py --stage --path 重跑早期阶段: RRA/README.md:40-44

## 代码中的循环调用（task-table，8 行）
- GeneratorConfig(n_passes=4, t_min=0.2, t_max=1.1): L50/c:300
- queue, logs = generator.run(...): L50/c:221, 302
- build_client(RetrievalConfig(top_k_lexical=5, max_hops=2)): L51/c:400-402, 406
- client.search(query): L51/c:311, 407
- ExperimentRunner().run(spec): L52/c:182, 317-318
- AblationRunner(runner).sweep(base, "k", [4, 8, 16, 32]): L52/c:291-301, 319
- MetricSpec(name="perplexity", direction=LOWER, scale=LOG): L53/c:320
- evaluator.evaluate(1, metric_spec, candidates, baselines): L53/c:232-238, 322

## 定义沙盒化实验规约（annotated-code，14 行）
- ExperimentSpec 字段与演示值 demo_base、1、k 16、steps 4、sleep_s 0.0、seed 7、15.0、256、metric_keys: L52/c:30-38, 307-316
- 脚本打印单行 json: L52/d:37
- 种子通过 config["__seed"] 传递: L52/c:186, L52/d:87
- wall_timeout_s 硬限制，memory_cap_mb 软轮询: L52/d:32-33, 62-64
- runner = ExperimentRunner() 与 base_result = runner.run(base): L52/c:317-318
- 终态 ok、timeout、oom、crash: L52/d:102, L52/c:249-258
- base_result.to_dict() 含 metrics、peak_rss_mb、stderr_tail: L52/c:54-80, 321
- ablate spec_id 格式 f"{base.spec_id}_{knob}_{value}": L52/c:261-267

## 报告智能体执行流程（flow，7 步）
1. index：BM25Index(documents)，由 Rust 负责排序: RA/pipeline.py:33-35, RRA/README.md:11
2. plan：plan_research，max_facets=4: RA/pipeline.py:36-38, RA/planner.py:116
3. gather：gather_snippets，per_facet=3: RA/pipeline.py:42-43, RA/writer.py:42
4. write：write_report，[S1] 标记: RA/pipeline.py:51-52, RA/citations.py:11
5. verify：review 与 apply_verdicts: RA/pipeline.py:56-59, RA/critic.py:96-154
6. state：decide_state 返回 completed、needs_review、failed: RA/pipeline.py:66, RA/critic.py:125-132
7. publish：write_outputs 生成 report.html、report.json、trace.json: RA/pipeline.py:78-82, RRA/README.md:20-22

## 评分与公式（concepts，8 项）
- 余弦距离 1 - dot(a, b): L50/d:74
- rank_score 权重 0.4、0.3、0.3: L50/d:80-88
- final_score 权重 0.5、0.3、0.2: L51/d:89-97
- graph_score 1、0.6、0.3: L51/d:95
- 节点得分 0.4 新颖度 + 0.5 质量 + 0.1 预算权重: L05/c:36-38
- lower_is_better 下的提升公式: L53/d:38-43
- t_stat = mean / sqrt(variance / n)，df = n - 1: L53/d:23-29
- 报告得分 100 x 加权均值 0.4、0.3、0.3: RA/evaluate.py:15, 39-43

## 循环默认值（defaults，8 行）
- n_passes 6，t_min 0.2，t_max 1.2: L50/c:146-148
- novelty_threshold 0.25，低于即拒绝: L50/c:149, 236-238
- BM25 k1 1.5，b 0.75: L51/c:53
- top_k_lexical 10 作为图游走种子: L51/c:208, 316-318
- max_hops 2，在 __post_init__ 中截断: L51/c:209, 214-216
- wall_timeout_s 30.0，memory_cap_mb 512: L52/c:36-37
- improvement_threshold 0.02，低于判噪声: L53/c:222, 289-293
- significance_threshold 0.05，高于判噪声: L53/c:223, 296-300

## 报告智能体默认值（defaults，8 行）
- --model 默认 rules，可选 replay 与 live: RRA/solution/run_report.py:38-43
- 预算 max_steps 50 与 BudgetExceeded: RA/critic.py:33, 40-41, RA/critic.py:126-127
- 预算 max_tokens 20000 与 estimate_tokens len // 4: RA/critic.py:33, 56-57
- review 阈值 0.6: RA/critic.py:96, 114
- citation_precision 阈值 0.8: RA/evaluate.py:46
- max_facets 4 与四个维度模板: RA/planner.py:19-32, 116
- 每节 max_sentences 3: RA/writer.py:81, 85
- 6 道公开问题参考得分 87.5 / 100: RRA/README.md:68

## 常见故障与修复（troubleshooting，8 行）
- parse:no hypothesis block found，高于 1.2 解析失败: L50/c:89, 232, L50/d:70
- duplicate 草稿共用多数名词，需拓宽种子提示: L50/c:237, L50/d:76, 106
- 非零退出即使带指标仍判 crash: L52/d:72
- 种子不匹配抛出 PairingError 需重跑: L53/d:90
- p_value 为 None（n < 2）时判 noise: L53/d:103, 115, L53/c:294-295
- loss_diverged 超过 4.0: L05/c:95-100
- 名称或数字不在源文，坚持抽取式写作: RA/critic.py:79-81, RRA/README.md:80
- 无效模型 JSON 或 CassetteMiss（KeyError）触发 rules-fallback: RA/planner.py:128-134, RA/model.py:16, 41-42

## 常见问题（qa，7 项）
- 温度爬坡原因，低于 0.2 复述种子: L50/d:21, 70
- 引文图能发现不同用词文献: L51/d:19
- 三跳会使结果爆炸: L51/d:83
- 不可信代码需子进程隔离: L52/d:19
- 每次只扫单一旋钮，全因子呈指数级: L52/d:83
- 配对检验，标准误即噪声下界: L53/d:19
- needs_review 不算失败: RRA/stages/05-verify-every-claim/docs/en.md:59
