# Evidence: cheatsheets/autonomous-agents.md

缩写: L01 = phases/15-autonomous-systems/01-long-horizon-agents, L10 = phases/15-autonomous-systems/10-claude-code-permission-modes, L12 = phases/15-autonomous-systems/12-durable-execution, L13 = phases/15-autonomous-systems/13-cost-governors, L14 = phases/15-autonomous-systems/14-kill-switches-canaries, L15 = phases/15-autonomous-systems/15-propose-then-commit, L16 = phases/15-autonomous-systems/16-checkpoints-rollback, D = docs/en.md, C = code/main.py.

## 运维与控制常见任务 (task-table, 8)
- plan 模式先审阅: L10/D:24
- acceptEdits 自动批准编辑: L10/D:26
- max_budget_usd 与 max_turns: L13/D:48-49
- allowed_tools / disallowed_tools: L13/D:50
- kubectl delete pod 销毁容器: L14/D:31
- CircuitBreaker(threshold=5): L14/C:72
- 使用 EventLog(path) 与 workflow(log, query) 重放: L12/C:91, 147-151
- k = p.key() 幂等键: L15/C:34-37, 79

## 多层安全控制架构 (architecture, 8 nodes, 7 edges)
- 智能体循环轮次与工具调用: L13/D:22-26
- 权限模式阶梯 plan 至 bypassPermissions: L10/D:22-29
- 成本控制器多层上限栈: L13/D:20-33
- 急停开关在智能体可写范围外: L14/D:26, 35
- 熔断器关闭、打开、半开状态: L14/D:44-46
- 金丝雀令牌访问即告警: L14/D:57
- 提案存储提议、提交、验证: L15/D:22-31
- 按 thread_id 索引的事件日志: L12/D:27, 44
- 边 gov -> kill 越限触发: L13/D:33
- 边 perm -> gov（auto 需配预算）: L13/D:53
- 边 prop -> log 持久化: L15/D:41

## 提议、提交与验证流程 (flow, 7)
1. 提议记录元数据，状态 waiting: L15/D:22-28, L15/C:85
2. 审阅者必须是人: L15/D:29
3. checklist_approve 通过全部三项检查，状态 approved: L15/C:110-119
4. 前置条件检查 aborted-precondition: L16/C:94-97, L16/D:39
5. 副作用前先持久化意图: L16/C:102-120, L16/D:83
6. 回读验证并按需回滚: L16/C:122-128, L16/D:43-50
7. 终态直接返回已存结果: L16/C:80-92

## 持久化活动装饰器 (annotated-code, 14 lines)
- L12/C:51-66（省略第 57 与 63 行 print 语句）

## 成本控制器与熔断器 (annotated-code, 12 lines)
- Governor 字段 max_turns 200、max_budget_usd 50.0: L13/C:37-38
- 迭代、会话、速率检查: L13/C:96-103
- 急停开关检查: L14/C:79-82
- breaker.record 与中止: L14/C:85-90, 37-46

## 六种权限模式 (concepts, 6)
- plan 模式用户先批计划: L10/D:24
- default 模式高风险操作弹窗: L10/D:25
- acceptEdits 自动批准文件编辑: L10/D:26
- auto 模式分类器逐一审查动作: L10/D:27
- dontAsk 未批操作一律拒绝: L10/D:28
- bypassPermissions 仅限一次性容器: L10/D:29

## 模拟器默认参数 (defaults, 8)
- max_tokens_per_request 10_000: L13/C:36
- max_turns 200: L13/C:37
- max_budget_usd 50.0，越限中止: L13/C:38, L13/D:49
- velocity_usd_per_min 5.0: L13/C:39
- velocity_window_min 10.0: L13/C:40
- monthly_cap_usd 500.0: L13/C:41
- threshold 5: L14/C:33
- 半开探测默认 1 次，1 至 3 次: L14/D:46

## 各类上限各自拦截什么异常 (concepts, 6)
- 失控循环由速率限制拦截: L13/D:39
- 慢泄漏由每日上限拦截: L13/D:40
- 坏版本发布由周或月上限拦截: L13/D:41
- 合法激增由小时或天级上限记录: L13/D:42
- 慢性对抗漂移绕过统计检测器: L14/D:70
- 硬性上限拦住漂移: L14/D:72
- 安全动作组合无检测器能捕获: L14/D:80

## 故障排查 (8)
- 朴素 while True 重跑全部调用: L12/D:14-15
- 重放分歧需将随机/时钟注册为副作用: L12/D:108, 91
- 无幂等键导致重复执行: L15/D:35
- 无前置条件导致透支: L16/D:34-39
- 状态已提交但副作用丢失需回读验证: L16/C:107-115, L16/D:43-50
- 橡皮图章审批改用挑战-应答清单: L15/D:45-51
- 账单翻三倍需工具级配额与日增长告警: L13/D:61
- 检测器落入智能体可写范围: L14/D:81

## 术语表 (7)
- HITL: L15/D:1, L13/D:98
- METR 时程 50% 可靠率: L01/D:16
- Denial of Wallet: L13/D:12, 91
- thread_id: L12/D:106
- 租约: L16/D:30
- 爆炸半径: L15/D:100
- SAGA: L16/D:57, 118

## 常见问题 (5)
- 单步 99% 在 70 步后失败率近半: L01/D:72
- 多层上限栈的必要性: L13/D:37
- 持久化每次状态转移: L16/D:26
- 何时无需持久化执行: L12/D:63-64
- auto 模式的漏检范围: L10/D:54-55

## 实用提示 (6)
- 未设 max_budget_usd 不用 auto: L13/D:53
- 重大动作前检查急停开关: L14/D:36
- 仅人工显式恢复急停开关: L14/D:38
- 每个新工具配独立配额与告警: L13/D:61
- 不可逆写操作必走 HITL、只读不走: L15/D:57, 59
- 至少端到端演练一次回滚: L16/D:67
