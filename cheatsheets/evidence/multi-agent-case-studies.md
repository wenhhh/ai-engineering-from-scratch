# Evidence: cheatsheets/multi-agent-case-studies.md

缩写: C = phases/16-multi-agent-and-swarms/25-case-studies-2026-sota, T = phases/19-capstone-projects/10-multi-agent-software-team, F = projects/distributed-eval-farm. d = docs/en.md, c = code/main.py, S = F/solution.

## 三大参考案例对比 (comparison, 7 rows)
- 拓扑结构：监督者-工作者、SOP 角色拆解、群体规模底座: C/c:25, 32, 39, C/d:3
- 核心成果：+90.2%、MacNet >1000 DAG、约 2.3M 账号: C/d:22, 44, 61
- 成本信号：15 倍词元、按角色预算、按交互计费: C/d:102
- 可借鉴模式：全新上下文子智能体、结构化交接、提示词注入威胁模型: C/c:26, 33, 41
- 验证机制：验证者、QA 工程师、网络内验证节点: C/d:100
- 实现框架对比: C/c:28, 35, 42
- 适用场景选型: C/d:107-109

## 共性设计模式 (concepts, 7)
- 编排器加工作节点: C/d:98
- 交接契约遵循模式定义: C/d:49, 99
- 验证作为一等公民角色: C/d:100
- 拓扑结构加基础设施扩展: C/d:101
- 1 个智能体 3-10 次工具调用对比 10+ 子智能体: C/d:29
- 彩虹部署策略: C/d:31, 159
- 将智能体档案与跨智能体消息视为不可信输入: C/d:75

## 将设计映射到参考案例 (annotated-code, 9 lines)
- map_to_case 判断 population 或 user_facing_network: C/c:58-60
- 判断 engineering 或 roles_distinct: C/c:61-62
- 研究类及默认返回 anthropic_research: C/c:63-67
- print_case(case_key): C/c:70-77, 107-108
- print_landscape() 遍历 FRAMEWORK_LANDSCAPE: C/c:47, 80-86, 110

## 软件团队构建流程 (flow, 8 steps)
1. 任务看板 JSONL 类型化消息与按标签订阅: T/d:73
2. 架构师发出含 DAG 与显式接口的 plan_request: T/d:75
3. 编码员为每个子任务创建 git worktree add 分支: T/d:77
4. 三方合并进入暂存分支: T/d:79
5. 审阅者不得批准自己编写的 diff 并返回 review_feedback: T/d:81
6. 测试员在干净沙箱运行测试并打回失败项: T/d:83
7. 按角色边界消息记录含负载大小与模型的 span: T/d:85
8. 交接失败直方图: T/d:89

## 评估农场架构 (architecture, 8 nodes, 7 edges)
- cases.json 包含 id、prompt、expected、response: F/README.md:40, F/API.md:7
- FNV-1a 哈希分片 Partition: F/API.md:27, F/stages/01-partition-stable-case-identities/docs/en.md:17
- 受 ledger.lock 保护的 farm.json: F/API.md:25, F/stages/02-fence-each-shard-lease/docs/en.md:19
- run 启动有界波次 Parallel 池: F/API.md:17, 27
- ClaimShard 加锁、加载、抢占并持久化: F/API.md:27
- WorkShard 在锁外执行精确匹配: F/API.md:27
- CompleteShard 加锁后重载并 Submit: F/API.md:27
- 报告覆盖率与回执: F/API.md:17, 29
- InitFarm 连线: F/API.md:27

## 评估农场命令 (command-table, 8)
- 在 solution 中执行 go build -o /tmp/eval-farm .: F/README.md:32-33
- init 子命令: F/API.md:15
- run 子命令: F/API.md:17
- worker 子命令: F/API.md:16
- status 子命令: F/API.md:18
- demo 子命令: F/API.md:19
- --crash-after-claim 退出码 86: F/API.md:23
- --all --solution --strict 评测: F/README.md:68

## 评估农场核心契约 (task-table, 7)
- Partition(ids []string, shards int): S/stage1.go:5
- h := fnv.New32a(): S/stage1.go:19
- Acquire(l, worker, now, ttl): S/stage2.go:5
- Submit(l, worker, version, now, result): S/stage3.go:3
- Parallel(ctx, ids, workers, run): S/stage4.go:9
- Lease 结构字段: S/types.go:9-16
- ErrInvalid, ErrConflict, ErrLimit 错误定义: S/types.go:5-7

## 租约与回执校验规则 (annotated-code, 10 lines)
- 已完成或有效租约冲突判定: S/stage2.go:9-10
- 更新 l.Until = now + ttl 与 l.Version++: S/stage2.go:13-14
- 先校验持有者与版本号: S/stage3.go:7
- 已完成租约仅接收相同结果: S/stage3.go:10-13
- 首次完成必须在到期前提交: S/stage3.go:16

## 默认值与上限 (defaults, 8)
- --shards 4，范围 1..1024: S/main.go:26, F/API.md:21
- --workers 2，范围 1..64: S/main.go:27, F/API.md:21
- --lease-ms 30000: S/main.go:30, F/API.md:23
- --now-ms -1 使用挂钟时间: S/main.go:29, F/API.md:23
- --delay-ms 0，范围 0..60000: S/main.go:31, F/API.md:23
- --store farm-data: S/main.go:24
- 4 MiB 整轮运行快照上限: F/README.md:73
- 1 MiB 单条结果上限: F/stages/03-accept-idempotent-completion-receipts/docs/en.md:19

## 典型失效模式 (troubleshooting, 8)
- 退出码 86 与租约到期后恢复: F/README.md:56, F/API.md:31
- complete:false 返回退出码 1，待过期后再运行: F/API.md:31, F/README.md:75
- 栅栏报错时快照保持不变: F/stages/04-run-a-bounded-local-worker-pool/docs/en.md:23
- 数据集变更以 1 退出，需更换存储目录: F/API.md:31, F/stages/01-partition-stable-case-identities/docs/en.md:21
- 规划过粗时明确接口定义: T/d:75, 89
- 审阅者误放行时注入 Bug 探针检测: T/d:89, 124
- 提示词注入在多智能体间传播: C/d:69, 75
- 缺少验证者引发幻觉，预算占 20-30%: C/d:32, 137

## 关键量化数据 (concepts, 6)
- 词元消耗解释 80% BrowseComp 方差: C/d:23
- MAST 失效率 41-86.7%: C/d:118
- 约 4 个月收获 247k 星标: C/d:77
- 50 个 SWE-bench Pro 议题对比单模型 Sonnet 4.7: T/d:87
- 评分细则权重分配: T/d:115-119
- 样例 4 条得 3/4 分，两波次 4 进程: F/README.md:40, 42

## 常见问题 (qa, 5)
- 每个子智能体拥有全新上下文窗口: C/d:23, 107
- 采用 SWE-bench Pro，因 Verified 已被污染: C/d:136
- 核心比较单位美元产出: T/d:23
- new/v2 完成后 old/v1 写入失败: F/stages/03-accept-idempotent-completion-receipts/docs/en.md:17
- 时刻 109 恢复发现未过期任务并返回 1: F/README.md:56
