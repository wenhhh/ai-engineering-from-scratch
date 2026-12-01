# Evidence: cheatsheets/research-agent-writing.md

缩写: L54 = phases/19-capstone-projects/54-paper-writer, L55 = phases/19-capstone-projects/55-critic-loop, L56 = phases/19-capstone-projects/56-iteration-scheduler, L57 = phases/19-capstone-projects/57-end-to-end-research-demo. d = docs/en.md, c = code/main.py.

## 架构：端到端研究演示（8 个节点，8 条边）
- 种子假设 alpha、beta、gamma: L57/c:114-120
- 带 UCB 选择器的 IterationScheduler: L57/d:26, L56/d:44
- 3 个作为 asyncio 任务的并行槽位: L57/c:222-224, L56/d:74, 91
- 结果总线、每分支奖励以及回传调度器的 UCB 统计: L57/d:28-30, L56/d:39-40
- paper.trigger 传至 pick_best_branch 取最高平均奖励: L57/d:30-31, 88, L57/c:123-136
- MiniPaper 上的 CriticLoop 与五项评分: L57/d:92, L57/c:231-238
- mini_to_full_paper 送入 PaperWriter 输出 tex、bib、manifest: L57/d:98, L57/c:240-248
- 包含 stop_reason 的 DemoReport: L57/d:61-67, L57/c:94-101

## 运行课程示例（command-table，4 行）
- 第 54 课向临时目录写入 paper.tex、references.bib、manifest.json: L54/c:7, 233-235, 263-270
- 第 55 课打印循环结果与轨迹: L55/c:8, 372-373, 120-128
- 第 56 课打印 stop_reason、paper_triggers、branches: L56/c:9, 352-360
- 第 57 课打印 best_branch、critic_status、paper_sections: L57/c:10, 270-281

## 代码中的核心调用（task-table，8 行）
- read_experiment_manifest(experiments, out_dir): L54/c:188, 279
- render_latex(paper): L54/c:125
- PaperWriter(prose=prose).write(paper, out_dir): L54/c:216-260, 305-306
- make_deterministic_critic_pair(): L55/c:353-354, 366
- CriticLoop(critic=..., reviser=..., max_rounds=6, target_score=8.0): L55/c:367, L57/c:232-237
- make_deterministic_runner(base_rewards, noise=0.04, delay_ms=2.0, seed=seed): L57/c:216-221
- await sched.run(seed): L56/c:158, 344
- pick_best_branch(sched_report) 与 mini_to_full_paper(critic_result.paper, branch): L57/c:229, 240

## 声明论文骨架结构（annotated-code，14 行）
- Paper(title, authors=["Lab Bot"], abstract, sections, figures, bibliography): L54/c:63-70, 280-299
- Section(id="method", title="Method", cites=["jones2021"], figure_refs=[figs[0].id]): L54/c:287-288
- 标签 sec:<id> 与 fig:<id>: L54/c:45-47, 58-60, L54/d:50
- BibEntry(key="jones2021", entry_type="article", fields=...): L54/c:296-297
- MockProseGenerator(outlines=...): L54/c:300-304
- PaperWriter(prose=prose) 在写文件前执行门禁校验: L54/c:305, 226-231, L54/d:93-100

## 运行 UCB 调度器（annotated-code，14 行）
- Hypothesis(id="h-a-1", branch="branch-a"): L56/c:329-331
- make_deterministic_runner(base_rewards=..., seed=7, delay_ms=2.0): L56/c:335-338
- 奖励等于 base + N(0, noise): L56/c:303
- IterationScheduler(runner, slots=3, max_experiments=20, paper_threshold=0.7, prune_floor=0.25, prune_after_runs=3, expander=deterministic_expander): L56/c:339-343
- deterministic_expander 派生两个后续假设: L56/c:319-325
- asyncio.run(sched.run(seed)) 返回 SchedulerReport: L56/c:344, 348-349
- report.to_dict() 含 stop_reason、paper_triggers: L56/c:91-99, 345

## 评审轮次与停止规则（flow，7 步）
1. 五个维度 0 到 10 分: L55/c:18-24, 214-253, L55/d:32-36
2. 低于 8.0 的维度各给一条建议: L55/c:256-297
3. 五项均 >= target_score 以 target 终止: L55/c:154-155, 174-184, L55/d:70
4. 连续 2 轮平均提升在 plateau_epsilon 内给 plateau: L55/c:157-164, 193-199, L55/d:70
5. 修订器执行 expand-body、add-method-section: L55/c:300-350
6. 达到 max_rounds 状态为 stopped、原因 budget: L55/c:203-211
7. target 优先于 plateau 优先于 budget: L55/d:72

## 公式与评分规则（concepts，8 项）
- UCB1 均值 + c sqrt(ln(total_runs) / runs): L56/d:64-66, L56/c:106-111
- 未试分支返回 float("inf"): L56/c:107-108, L56/d:68
- 尝试 prune_after_runs 次后低于 prune_floor 剪枝: L56/c:229-235, L56/d:70
- 达到 paper_threshold 时每分支触发一次论文事件: L56/c:221-227, L56/d:95
- 清晰度 min(10.0, 3.0 + avg_body / 50.0): L55/c:220
- 证据度 min(10.0, 2.0 + 2.0 * fig_refs + 1.5 * cites): L55/c:231
- 按 originality_tag 取新颖度 9.0、6.0、3.0: L55/c:222-227
- 演示原创度 high >= 0.8，medium >= 0.6: L57/c:139-144, L57/d:92

## 循环默认值（defaults，8 行）
- max_rounds 5，低于 1 抛 ValueError: L55/c:138, 143-144
- 每个维度 target_score 8.0: L55/c:139, L55/d:70
- plateau_epsilon 0.1 与 plateau_window 2: L55/c:140-141
- slots 3: L56/c:120
- max_experiments 50 与 max_seconds 30.0: L56/c:121-122
- exploration_c sqrt(2): L56/c:123, L56/d:68
- paper_threshold 0.7 与 paper.trigger: L56/c:124, 225
- prune_floor 0.2 与 prune_after_runs 3: L56/c:125-126

## 错误与修复（troubleshooting，6 行）
- 引用未知文献键: L54/c:93-98
- 引用未知图表 ID: L54/c:99-103
- 无分支越过论文阈值时抛出 NoTriggerError 且不调用 writer: L57/c:128-129, L57/d:84
- 连续五轮持平判 budget 属于评审器漏洞: L55/d:120
- 被剪枝分支从队列移除并跳过: L56/c:149-150, 234-235
- 轨迹类型异常携带 repr(exc): L56/c:202-207

## 常见问题（qa，4 项）
- 先写骨架再填正文以提前校验: L54/d:26
- 评审器读取清单而不解析 LaTeX: L54/d:89
- 贪心不探索、均匀不利用: L56/d:26
- 演示调整 sys.path 导入前期课程: L57/d:41, L57/c:28-35
