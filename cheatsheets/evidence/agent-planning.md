# Evidence: cheatsheets/agent-planning.md

缩写: L11 = phases/14-agent-engineering/11-planning-htn-and-evolutionary, L12 = phases/14-agent-engineering/12-anthropic-workflow-patterns, C24 = phases/19-capstone-projects/24-plan-execute-control-flow, L44 = phases/14-agent-engineering/44-plan-from-evidence. d = docs/en.md, c = code/main.py.

## 选择合适的规划器 (comparison, 5 rows)
- 决策主体：工程师掌控图 L12/d:25，符号层保证正确性 L11/d:51，评估器筛选 L11/d:136，模型掌控图 L12/d:26
- 确定性保证：步数有界 L12/d:49，可证明正确性 L11/d:78，最优方案 L11/d:22，无形式保证 L11/d:80
- 前置条件：穷举步骤 L12/d:48，算子模式 L11/d:86，可机检适应度 L11/d:79，回路内 LLM L11/d:80
- 适用场景：可预测与合规 L12/d:48-50，调度与策略约束 L11/d:78, 82，编译器优化 L11/d:79，开放式研究 L12/d:54
- LLM 职责：预定义代码路径 L12/d:25，LLM 兜底分解 L11/d:45-49，集成提出变异 L11/d:62，模型自主调度工具 L12/d:26

## 代码中的五种工作流模式 (task-table, 7)
- prompt_chain(input_text, llm, steps): L12/c:33，第 N 步输出作第 N+1 步输入 L12/d:109
- route(input_text, classifier, handlers): L12/c:45
- parallel_vote(prompt, llm, n=5) 与 most_common 多数票: L12/c:54-58
- orchestrator_workers(task, workers, synth): L12/c:68
- evaluator_optimizer(..., max_iter=5) 循环直至 PASS: L12/c:77-89
- handlers.get("default") 与 "escalate to human": L12/c:48, 120
- python3 code/main.py: L12/d:79

## 规划-执行（Plan-Execute）执行器 (flow, 8 steps)
1. planner(goal, history, None) 与 plan.commit: C24/c:126-127
2. step.start 与 step.end: C24/c:148, 151
3. history.append 与 cursor += 1: C24/c:152-153
4. step.error 与 last_error: C24/c:157-161
5. replans_used >= self.max_replans 返回 replan_budget: C24/c:163-168
6. planner(goal, history, last_error) 与 plan.draft: C24/c:172-173
7. plan.diff、cursor = 0、plan.commit: C24/c:182-185
8. session.complete goal_met: C24/c:187-189

## 证据计划执行波次 (architecture, 4 nodes, 4 edges)
- contract 与契约评审: L44/c:79
- implementation、unittest 验证与依赖 contract: L44/c:80
- docs、check_links.py 验证与依赖 contract: L44/c:81
- integration、验收门禁与依赖前两者: L44/c:82
- 三波次与执行顺序: L44/d:98, L44/d:41-49

## 运行可重规划智能体 (annotated-code, 10 lines)
- PlanExecuteAgent、make_deterministic_planner(fail_step_id=2, recovery="route_around")、max_steps=12、max_replans=5: C24/c:258-262
- executor 签名与 ToolFailure: C24/c:78, 81, 248
- agent.run("ship the report"): C24/c:263
- status completed 与 reason goal_met: C24/c:189
- revisions PlanDiff 列表: C24/c:60
- to_dict 字段 revision、removed、added、revised: C24/c:39-45
- Step(2, "transform", {"mode": "v2"}, "computed via fallback"): C24/c:222

## 带 LLM 兜底的 HTN 规划器 (annotated-code, 7 lines)
- Operator("open_editor", ...): L11/c:109
- Method("ship_change_m1", ...): L11/c:116-117
- HTNPlanner(operators=operators, methods=methods, llm=llm): L11/c:125
- planner.plan 返回列表或 None: L11/c:64-86, 129
- cached_methods: L11/c:62, 74-83
- 缓存命中时新增 0 次 LLM 调用: L11/c:140-144

## 规划核心术语 (concepts, 7)
- 算子（Operator）: L11/d:34
- 方法（Method）: L11/d:33
- ChatHTN: L11/d:135
- 适应度函数: L11/d:137
- 增强型 LLM: L12/d:108
- expected_outcome 未被强制校验: C24/d:47
- 重规划将脚本转为智能体: C24/d:33

## 默认值 (defaults, 6)
- max_steps 12: C24/c:106, C24/d:91
- max_replans 5: C24/c:107, C24/d:93
- max_depth 12: L11/c:65-67
- max_iter 5: L12/c:79
- n 5: L12/c:54
- generations 12，6 取前 3: L11/c:169, 174, 180, 186

## 故障与修复 (troubleshooting, 8)
- replan_budget、重复失效计划、last_error 绕过: C24/c:163-168, C24/d:93, 101
- step_budget、重规划增加步数: C24/c:140-145, C24/d:91，复用历史 C24/d:129
- no_plan、规划器返回 []: C24/c:174-179, C24/d:103
- dependency cycle among:: L44/c:59，隐含冲突 L44/d:113
- has no repository evidence: L44/c:30-31，仓库凭证 L44/d:104
- has no proof command: L44/c:32-33，明确完成证明 L44/d:105
- 缺乏模式导致 HTN 正确性崩溃: L11/d:86
- 问 LLM 代码是否更好无法收敛，需确定性快速评估器: L11/d:72, 87

## 常用命令 (command-table, 3)
- python3 code/main.py: L44/d:94, C24/c:8, L11/d:104
- python3 -m unittest discover code/tests -v: L44/d:95
- outputs/evidence-plan.json 状态 ready 或 blocked: L44/d:89, L44/c:70

## 常见问题 (qa, 4)
- 工作流还是智能体: L12/d:48, 54
- 限制重规划次数: C24/d:93
- ChatHTN 正确性: L11/d:51, 86
- 同波次并行、集成等待: L44/d:49, 98

## 实用提示 (tips, 5)
- 从直接调用 API 起步: L12/d:3. 先尝试 ReAct 或 ReWOO: L11/d:88
- 契约优先: L44/d:39
- 五项承诺: L44/d:29-35
- 显式输出计划差异而非静默重写: C24/d:87
- 将计划保存在工作目录旁: L44/d:72
