# Evidence: cheatsheets/debate-and-roles.md

缩写: A = phases/16-multi-agent-and-swarms/07-society-of-mind-debate, B = phases/16-multi-agent-and-swarms/08-role-specialization, C = phases/14-agent-engineering/25-multi-agent-debate, D = phases/19-capstone-projects/10-multi-agent-software-team, E = projects/multi-agent-code-review-panel. d = docs/en.md, c = code/main.py.

## 辩论协议 (flow, 6 steps)
1. N 个智能体产生初始答案: A/d:22, C/d:25
2. 第 r = 2..R 轮读取其余智能体第 r-1 轮回答: A/d:23, C/d:26
3. 批判同伴并更新回答: C/d:26-27, A/d:23
4. 每轮重新注入原问题以防漂移: A/d:56
5. R 轮结束后多数表决: A/d:24, C/d:28
6. N 个智能体 × R 轮 = N·R 次上下文渐增的调用: A/d:57

## 辩论拓扑结构对比 (comparison, 7 rows)
- 阅读范围: C/d:112-114, C/c:37, 52-55
- full_mesh_round 与 sparse_star_round 函数: C/c:32, 43
- ops += len(peers) 与中心/边缘读写逻辑: C/c:39, 51, 56
- N=5, R=3 下 60 次与 12 次批判操作对比: C/d:40-41
- 15 份提案: C/d:40-41
- 趋同坍塌与中心节点失效: C/d:64-65
- 强制异议轮次、轮换中心节点或多中心: C/d:64-65

## 四个经典角色 (concepts, 7)
- Planner: B/d:20
- Executor: B/d:22
- Critic: B/d:24
- Verifier: B/d:26
- Critic 与 verifier 并非同一角色: B/d:28
- 沟通去幻觉，按角色名称直接发问: B/d:44-46
- Code = SOP(Team)，严格的输入/输出模式: B/d:40

## 代码中的角色流水线 (annotated-code, 8 lines)
- spec = planner(user_wish) 含 3 个测试: B/c:94, 44
- art = executor(spec) Artifact 保存代码字符串: B/c:96, 22-23
- crep = critic(spec, art) 检查 def、return、task name: B/c:98, 60-65
- vrep = verifier(spec, art): B/c:100
- exec(art.code, ns, ns): B/c:74
- fn = ns.get(spec.task_name) 找不到可调用对象则失败: B/c:77-79
- got = fn(*args) 与预期比对: B/c:83, 87-88
- if crep.approved and vrep.passed: B/c:102

## 软件研发团队架构 (architecture, 8 nodes, 7 edges)
- GitHub issue URL: D/d:28
- 架构师拆分任务与接口计划: D/d:31-32
- 任务看板文件或 Redis: D/d:35
- 编码员 A 到 D 配备独立 worktree 与 Daytona: D/d:39-42
- 合并协调器三路合并: D/d:46
- 评审者批准或要求修改: D/d:49, D/d:19
- 测试者洁净沙箱: D/d:83
- 测试通过后发起 PR: D/d:52
- 边标签 plan_request、subtask、diff_ready、review_needed、approved、test_passed: D/c:25-32, 119, 126, 136, 140, 146, 166

## 任务看板消息协议 (command-table, 8)
- plan_request 携带子任务 DAG: D/c:119-121, D/d:75
- subtask 将子任务及文件派发给编码员: D/c:126-127
- diff_ready 提交至 merge_coord: D/c:136
- review_needed 发给评审者: D/c:140-141
- review_feedback 退回编码员: D/c:150, D/d:81
- approved 传给测试者: D/c:146
- test_passed 通知 pr_opener: D/c:166
- test_failed 携堆栈退回编码员: D/c:169, D/d:83

## 代码评审面板 API (task-table, 7)
- validateFinding(raw, files): E/API.md:10
- aggregate(reviews, files, quorum = 2): E/API.md:11
- runPanel(reviewers, budget, timeoutMs = 1000): E/API.md:12
- evaluate(predicted, expected): E/API.md:13
- JSON.stringify([f.file, f.line, f.rule]): E/solution/main.ts:70
- node cli.ts --input samples/review.json: E/README.md:21
- --pr-report /path/review.json: E/README.md:63

## 法定人数与预算控制代码 (annotated-code, 7 lines)
- 重复评审员抛出异常: E/solution/main.ts:61
- seen.has(key) continue: E/solution/main.ts:71
- consensus 与 needs-review 状态: E/solution/main.ts:86
- 由 severities 集合判断 disagreement: E/solution/main.ts:87
- spent + r.cost > budget 时记为 budget-skipped: E/solution/main.ts:113-114
- 到达截止时间触发 controller.abort() 并记为 timeout: E/solution/main.ts:129, 137
- 零预测时 precision 记为 0: E/solution/main.ts:155

## 默认值与关键阈值 (defaults, 8)
- 辩论轮次上限 3: A/d:86
- 辩论智能体上限 5: A/d:87
- 出于成本选用 N=3, R=2: C/d:30
- 批判者与执行者最多修订 2 轮随后升级人工: B/d:105
- quorum 默认 "2": E/solution/cli.ts:10
- budget 默认 "3": E/solution/cli.ts:9
- timeout 默认 "1000": E/solution/cli.ts:11
- maxTurns = 12: D/code/ts/src/coordinator.ts:32

## 常见失效模式 (troubleshooting, 7)
- 谄媚级联，强制反方立场: A/d:55
- 话题漂移，每轮重注原问题: A/d:56
- 算力膨胀超 10 倍 CoT，设上限: A/d:57, A/d:86-87
- 提示词同质化: C/d:66
- 中心节点失效: C/d:65
- 纯 LLM 反模式，增设代码验证者: B/d:63
- 误放行率压在 5% 以下: D/d:124, D/d:144

## 需牢记的数字 (concepts, 6)
- 5 智能体 5 轮 = 25 次调用: A/d:57
- NLSOM 129: A/d:51
- MAST 1642 例，21.3%: B/d:50
- 10% 升至 70%，提升 7 倍: B/d:52
- 40 轮变 160 轮: D/d:23
- 评分权重分配: D/d:115-119

## 常见问答 (qa, 5)
- 相关性误差，辩论使其去相关: A/d:41
- 单增人数或轮次均遇平台期，协同提升显著: A/d:32-34
- 延迟、成本与简单查询不适用: C/d:51-53
- 共识衡量支持度而非真伪: E/README.md:46
- 按不同 reviewer id 计数而非报告条数: E/stages/02-agreement/docs/en.md:13

## 发布检查清单 (tips, 6)
- 至少两种不同的基座模型: A/d:88
- 记录每一轮日志: A/d:90
- 至少一个确定性验证者: B/d:101
- 先批判者后验证者: B/d:104
- 编码员启动后冻结计划: D/d:21
- 评审者不得批准自己产出的修改: D/d:21
