# Evidence: cheatsheets/agent-failure-modes.md

缩写: A = phases/14-agent-engineering/25-multi-agent-debate, B = phases/14-agent-engineering/26-failure-modes-agentic, C = phases/14-agent-engineering/27-prompt-injection-defense, D = phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink, P = projects/agent-trace-debugger. d = docs/en.md, c = code/main.py.

## 症状、原因与修复 (troubleshooting, 8)
- 400 错误下声称成功即成功幻觉，需重测文件是否创建: B/d:59, 68, 122
- 幻觉调用触发四次 API 调用即级联错误，每步设自动验证门禁: B/d:55, 63
- 10 倍负载即重试风暴，需熔断器与单请求重试预算上限: D/d:86, 91
- 准确率渐衰即记忆投毒，需只追加日志、溯源与不可写验证器: D/d:99, 101
- 相同错误答案即单一文化坍缩: D/d:59. 多样化提示词或模型: A/d:66
- 两个智能体均自认评审者即角色歧义，需明确角色契约与验收测试: D/d:22, 27-28
- 智能体 A 结束而 B 仍在跑即状态漂移，需版本化共享状态与同步检查点: D/d:36, 39, 41
- 检索内容覆盖开发者提示词，全部视为不可信并引入 PVE: C/d:30, 44, 55

## 五类常见模式与检测器 (command-table, 8)
- detect_hallucinated_action 检测 KNOWN_TOOLS: B/c:34, 37-41
- detect_scope_creep 在无写入词时调用 write_file: B/c:44-52
- detect_cascading_errors 检测报错后 downstream_ops >= 2: B/c:55-66
- detect_context_loss 检测参数中出现 "do not": B/c:69-77
- detect_tool_misuse 检测必填参数是否为模式子集: B/c:80-95
- detect_success_hallucination 写入意图下声称成功但状态未变: B/c:98-105
- tag(trace) 遍历运行 DETECTORS: B/c:108-119
- python3 code/main.py 输出单条标签与汇总分布: B/d:90-94

## MAST 根因分类 (concepts, 6)
- 1642 条轨迹、7 个开源 MAS、41-86.7% 失败率: D/d:3
- 规范定义问题 41.77%，角色歧义、任务不明确、隐式成功标准: D/d:20-24
- 协同失败 36.94%，共享状态未同步、消息丢失、状态漂移: D/d:31-36
- 验证缺失 21.30%，声称成功但无人验证: D/d:43-46
- 验证缺失单次失效代价最高且静默失败: D/d:127
- categorize_incident 返回 spec、coord、verify 或 unknown: D/c:31-38

## 群体思维失效家族 (glossary, 6)
- 单一文化坍缩 correlated_errors: D/d:59, D/c:43-44
- 从众偏见 loudest peer 与 agreement_rate_spike: D/d:61, D/c:24, 45-46
- 心智理论缺失 coordination_drop_long_horizon: D/d:63, D/c:47-48
- 混合动机博弈 compromise_outputs: D/d:65, D/c:49-50
- 级联可靠性失效 retry_amplification: D/d:67, D/c:51-52
- STRATUS 检测、诊断、验证，1.5 倍提升: D/d:105-109

## 重试风暴 (flow, 5)
1. 支付服务 10% 请求失败: D/d:74
2. 每次重试发起新的订单-库存检查: D/d:76-78
3. 库存服务 2 倍负载并超时: D/d:80-82
4. 所有订单重试致 10 倍负载、集群宕机: D/d:84-88
5. 熔断器用缓存或默认值短路: D/d:91

## 熔断器与风暴模拟器 (annotated-code, 11 lines)
- CircuitBreaker 初始为 BreakerState.CLOSED: D/c:64-69
- allow() 在 OPEN 冷却期内返回 False: D/c:79-85
- record(ok) 错误率超阈值时打开熔断: D/c:87-98
- HALF_OPEN 成功关闭、失败重开: D/c:89-94
- DownstreamService base_failure_rate 0.1: D/c:104-105
- effective_rate 公式: D/c:110
- attempts_for_req < 4: D/c:125
- simulate_retry_storm(200, use_breaker=True, seed=0): D/c:168
- 返回 total_calls、successes、short_circuits: D/c:115, 138

## 默认值与关键数字 (defaults, 7)
- failure_threshold 0.5: D/c:66
- window_size 20: D/c:67
- open_cooldown_s 0.5 随后 HALF_OPEN: D/c:68, 81-82
- 生产环境打开阈值 5-10%: D/d:173
- CI 门禁 >=5% 轨迹: B/d:112
- 每次审计 ~1000 条轨迹: D/d:117
- 受限于开销辩论设为 N=3, R=2: A/d:30

## PVE：提示词-验证器-执行器 (architecture, 6 nodes, 6 edges)
- 用户消息来源 user_message: C/c:63, 127
- 检索内容含网页与记忆: C/d:29, C/c:144, 154
- 主模型提出 ToolCall: C/d:55, C/c:41-45
- 验证器做白名单与标记扫描: C/c:53-71
- 执行器运行已批准调用: C/d:77, C/c:74-82
- 拒绝响应建议尝试其他方案: C/d:57

## 辩论拓扑对比 (comparison, 6)
- 全连接互读所有同伴，星形边缘仅读中心: A/d:112-114
- N=5, R=3 提案数均为 15: A/d:40-41
- N=5, R=3 互评次数全连接 60 vs 星形 12: A/d:40-41
- 收敛坍缩 vs 中心失效: A/d:64-65
- 强制分歧轮次，轮换或多中心: A/d:64-65
- full_mesh_round、sparse_star_round: A/c:32, 43

## Agent Trace Debugger 实战项目 (task-table, 6)
- --init: P/README.md:12
- --stage 1 --strict: P/README.md:13
- node cli.ts --input ... --baseline ... --json trace.json: P/README.md:21, 33
- --format otlp: P/README.md:66
- parseTrace、validateTree、unionDuration、analyze、render: P/API.md:12-16
- wall_time_delta_ms、token_delta、error_delta: P/solution/cli.ts:30-34

## 追踪调试器错误排查 (troubleshooting, 7)
- invalid JSON line: P/solution/main.ts:27. 编号包含空行: P/stages/01-parse/docs/en.md:13
- invalid span line、end < start、负 tokens、ok/error 状态与有限时间戳: P/solution/main.ts:29-40
- duplicate span id: P/solution/main.ts:46
- span cycle: P/solution/main.ts:51
- missing parent: P/solution/main.ts:54
- child outside parent: P/solution/main.ts:59-60. 校准跨机器时钟: P/README.md:46
- format must be jsonl or otlp: P/solution/cli.ts:18-19

## 常见问题 (qa, 5)
- 只标记崩溃不够，多会产生合法外观输出: B/d:72
- 仅在末尾设护栏时模型已影响外部世界: C/d:64
- 慢失效代理信号为一致率、重试率与输出长度分布: D/d:138
- 并行子区间存在重叠需减去并集: P/project.json:87
- 墙钟维持 100 ms 而 Token 上升 200: P/README.md:38
