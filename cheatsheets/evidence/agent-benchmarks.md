# Evidence: cheatsheets/agent-benchmarks.md

缩写: L19 = phases/14-agent-engineering/19-benchmarks-swebench-gaia, L20 = phases/14-agent-engineering/20-benchmarks-webarena-osworld, M24 = phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks, HB = projects/harness-bench, d = docs/en.md, c = code/main.py, S = HB/solution, St1 = projects/harness-bench/stages/01-load-unseen-benchmark-cases/docs/en.md, St2 = projects/harness-bench/stages/02-define-exactly-what-a-correct-answer-means/docs/en.md, St3 = projects/harness-bench/stages/03-run-a-harness-under-a-call-budget/docs/en.md, St4 = projects/harness-bench/stages/04-compare-runs-on-equal-denominators/docs/en.md.

## 单智能体基准测试横向对比 (comparison)
- 测试内容：代码补丁修复 L19/d:3，通用工具调用 L19/d:3，长程网页任务 L20/d:25，真实桌面任务 L20/d:39
- 数据规模：12 个 Python 仓库 2,294 个 Issue L19/d:32；466 题与 300 私有题 L19/d:53；4 应用 812 任务 L20/d:25；Ubuntu/Windows/macOS 369 任务 L20/d:39
- 智能体输入：修复前代码库与 Issue L19/d:33，网页与多模态 L19/d:55，自托管应用与工具 L20/d:25-26；1920×1080 截图 L20/d:41
- 评估方式：FAIL_TO_PASS 与 PASS_TO_PASS L19/d:35，基于 gym API 执行 L20/d:27；GAIA 与 OSWorld 评估器来源未提供
- 发布时最佳：SWE-agent 12.5% L19/d:37，GPT-4 配插件 15% L19/d:54，GPT-4 智能体 14.41% L20/d:28，最佳模型 12.24% L20/d:42
- 人类水平：92% L19/d:54，78.24% L20/d:28，72.36% L20/d:42
- 主要陷阱：数据污染 L19/d:43-49，与代码基准混淆 L19/d:58，固定应用版本过时 L20/d:62，GUI 定位 L20/d:46

## 多智能体基准测试横向对比 (comparison)
- 评测对象：MARBLE 拓扑 M24/d:22，COMMA 非对称信息 M24/d:36，MedAgentBoard 四类任务 M24/d:42，Pro 无污染且截断更晚 M24/d:56
- 评分方式：里程碑 KPI M24/d:22，智能体间协作 M24/d:36，多智能体 vs 单模型 vs 规则 M24/d:42；41 仓库 1865 题 M24/d:56
- 核心结论：研究场景图拓扑最佳 M24/d:26，相对随机基线吃力 M24/d:36，不占绝对优势 M24/d:44，~23% vs 70%+ M24/d:56
- 经验教训：认知规划约 3% M24/d:30，先测量再下结论 M24/d:38，过度工程化 M24/d:46，Verified 不再足以作证 M24/d:63

## 各基准适用场景 (tips)
- SWE-bench Verified 用于代码智能体并报告 Verified: L19/d:102
- SWE-bench Pro 作为防污染现实核验与当前门禁测试: M24/d:54, 63
- GAIA 私有排行榜划分集: L19/d:103
- AgentBench 跨 8 种环境评测: L19/d:62, 104
- WebArena Verified 自托管持续评估: L20/d:87
- OSWorld 在虚拟机集群中运行: L20/d:88
- MARBLE 同口径对比拓扑: M24/d:32
- AgentArch 论证每一层架构: M24/d:52
- 前 20 个任务的黄金轨迹: L20/d:90

## SWE-bench 门禁：run_task (flow)
1. 复制 state_before 与修复前计数: L19/c:35-37
2. 对副本应用补丁: L19/c:39
3. 修复后计数: L19/c:41-42
4. ftp_post 等于全部 FAIL_TO_PASS: L19/c:46, L19/d:125
5. ptp_broke 为 0: L19/c:45-46, L19/d:126
6. 判定 resolved: L19/c:46
7. 计算解决率: L19/c:113

## Harness Bench 流水线 (architecture)
- Cases JSON 含 ID、Prompt、Expected: HB/README.md:31, S/types.go:12-17
- Cases() 严格解码，上限 1000: S/stage1.go:10-26, S/main.go:31
- EvaluatePolicy() 在调用预算下运行 3 种策略: S/stage3.go:20-26, S/main.go:63-65
- Leaderboard() 同分母比较: S/stage4.go:9-44, St4:13
- 录制夹具 authored_fixture 与 NewModel: S/adapters.go:77, 90, S/main.go:46-51
- HTTPModel() 对话补全接口: S/adapters.go:109, HB/README.md:39
- Correct() 精确契约: S/stage2.go:5-9, St2:13
- 连线关系: S/main.go:27-72

## 运行课程与实践项目 (command-table)
- python3 code/main.py: L19/d:95, L20/d:80, M24/d:106
- project_test.py --init: HB/README.md:15, St1:40
- --stage 1 --path --strict: HB/README.md:16, St1:41
- --all --solution --strict: HB/README.md:17
- go run . --budget 2 --out /tmp/orchard-budget.json: St3:50
- go run . --cases --endpoint --model: HB/README.md:36
- --key-env: HB/README.md:39

## Python 精简框架指标 (annotated-code)
- resolved 判定规则: L19/c:46
- GAIA 得分与等级阈值: L19/c:63-68
- efficiency = steps / task.gold_steps: L20/c:136
- seen 与 held 差值 delta: M24/c:94
- 差值大于 0.1 设 contam_flag，以保留集为准: M24/c:95, 102
- vs_random，随机基线 0.15: M24/c:96, 59
- run_bench(sys, n_seen=40, n_held=160, seed=17): M24/c:93

## CLI 默认参数 (defaults)
- --cases fixtures/orchard-cases.json: S/main.go:13
- --recording fixtures/orchard-recording.json，指定 endpoint 时禁用录制: S/main.go:14-15
- --budget 4，最高 10000: S/main.go:20, 24
- --timeout 30s，最长 5 分钟: S/main.go:21, 24
- --temperature 0: S/main.go:18, HB/README.md:39
- --max-tokens 128: S/main.go:19, HB/README.md:39
- 用例上限 1000，文件上限 1 MiB: S/main.go:31, HB/README.md:31
- 10 秒超时，拒绝重定向和带查询参数的端点: HB/README.md:39

## 故障排查 (troubleshooting)
- 重复 ID 返回 ErrConflict: S/stage1.go:32-33, St1:21
- Expected 拼写错误报错，未知字段被拒绝: St1:33, S/stage1.go:15
- Leaderboard 在摘要或预算不匹配时返回 ErrConflict: S/stage4.go:28-30, St4:21
- 15 min 匹配 15 minutes 失败，需单独契约: St2:21
- budget-exhausted 后剩余用例仍留在分母中: S/stage3.go:26-27, St3:21, HB/README.md:45
- recording exhausted for requested prompt 需在 responses 中补齐精确提示词: S/adapters.go:99, HB/README.md:33
- SWE-bench 50% 到 SWE-bench+ 35% 应同时报告: L19/d:49
- 差值大于 0.1 标记 *，以保留集为准: M24/c:85, 95, 102

## 关键数值参考 (concepts)
- 32.67% 与 31.08%: L19/d:46
- 超过 94% 早于截断时间: L19/d:45
- 1.4-2.7x 步数: L20/d:52
- 564 条定位样本，将定位与规划分离: L20/d:51
- ~30-40 百分点差距: M24/d:63
- 超过约 4 个智能体产生协同税: M24/d:29
- Orchard 重放 1/3、2/3、3/3: HB/README.md:29
- 未评测项：成本、安全性、业务域、最差 1%: L19/d:68-71

## 结论核查清单 (qa)
- 基准与划分集，用错划分无效: M24/d:73
- 数据污染检查: M24/d:74
- 基线对比: M24/d:75
- 统计显著性: M24/d:76
- 成本披露与 P50/P75/P95: M24/d:78, L19/d:75
- 可比凭证 SHA-256 与预算: HB/README.md:43
- 错误重试不得读取预期答案: HB/README.md:45
